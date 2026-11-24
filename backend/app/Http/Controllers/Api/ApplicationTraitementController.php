<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ApplicationTraitement;
use App\Models\Alerte;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ApplicationTraitementController extends Controller
{
    public function index(): JsonResponse
    {
        $applications = ApplicationTraitement::with([
            'culture',
            'maladie',
            'traitement',
            'utilisateur'
        ])->orderByDesc('date_application')->get();

        return response()->json($applications);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'culture_id' => 'required|exists:cultures,id',
            'maladie_id' => 'nullable|exists:maladies,id',
            'traitement_id' => 'required|exists:traitements,id',
            'utilisateur_id' => 'nullable|exists:users,id',
            'date_application' => 'required|date',
            'date_suivi' => 'nullable|date',
            'observations' => 'nullable|string',
            'dose_reelle' => 'nullable|string',
            'remarques' => 'nullable|string',
            'resultat' => 'nullable|string|max:255',
        ]);

        if (empty($validated['maladie_id'])) {
            $validated['maladie_id'] = 1;
        }

        if (empty($validated['observations']) && !empty($validated['remarques'])) {
            $validated['observations'] = $validated['remarques'];
        }

        if (empty($validated['utilisateur_id'])) {
            $validated['utilisateur_id'] = 1;
        }

        $application = ApplicationTraitement::create($validated);

        return response()->json(
            $application->load(['culture', 'maladie', 'traitement', 'utilisateur']),
            201
        );
    }

    public function show(string $id): JsonResponse
    {
        $application = ApplicationTraitement::with([
            'culture',
            'maladie',
            'traitement',
            'utilisateur'
        ])->findOrFail($id);

        return response()->json($application);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $application = ApplicationTraitement::findOrFail($id);

        $validated = $request->validate([
            'culture_id' => 'sometimes|exists:cultures,id',
            'maladie_id' => 'nullable|exists:maladies,id',
            'traitement_id' => 'sometimes|exists:traitements,id',
            'date_application' => 'sometimes|date',
            'date_suivi' => 'nullable|date',
            'observations' => 'nullable|string',
            'dose_reelle' => 'nullable|string',
            'remarques' => 'nullable|string',
            'resultat' => 'nullable|string|max:255',
            'controle_valide' => 'sometimes|boolean',
        ]);

        if (isset($validated['remarques']) && !isset($validated['observations'])) {
            $validated['observations'] = $validated['remarques'];
        }

        $application->update($validated);

        return response()->json(
            $application->load(['culture', 'maladie', 'traitement', 'utilisateur'])
        );
    }

    public function destroy(string $id): JsonResponse
    {
        $application = ApplicationTraitement::findOrFail($id);
        $application->delete();

        return response()->json(['message' => 'Application supprimée avec succès.']);
    }

    // Endpoint spécial pour valider le contrôle post-traitement avec remarques & résultat
    public function validerControle(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'resultat' => 'required|in:efficace,partiel,inefficace',
            'remarques' => 'nullable|string',
        ]);

        [$application, $alerteCreee, $wasUpdated] = DB::transaction(function () use ($id, $validated) {
            $application = ApplicationTraitement::with(['culture', 'maladie', 'traitement'])
                ->lockForUpdate()
                ->findOrFail($id);

            $dar = $application->traitement?->delai_avant_recolte ?: 7;
            $dateControle = Carbon::parse($application->date_application)->addDays($dar);
            if ($dateControle->isFuture()) {
                abort(422, 'Le contrôle ne peut être validé qu’à partir du ' . $dateControle->format('d/m/Y') . '.');
            }

            $wasUpdated = (bool) $application->controle_valide;
            $application->controle_valide = true;
            $application->resultat = $validated['resultat'];
            $application->controle_remarques = $validated['remarques'];
            $application->save();

            $alerteCreee = false;
            if (in_array($validated['resultat'], ['inefficace', 'partiel'], true)) {
                $alerte = Alerte::firstOrNew([
                    'application_traitement_id' => $application->id,
                    'type' => 'Automatique',
                ]);
                $alerte->fill([
                    'culture_id' => $application->culture_id,
                    'maladie_id' => $application->maladie_id,
                    'titre' => 'Échec / Efficacité partielle du traitement (' . ($application->traitement ? $application->traitement->nom : 'Traitement') . ')',
                    'message' => 'Le contrôle a révélé une persistance du pathogène. Remarque: ' . ($validated['remarques'] ?: 'Traitement inefficace, intervention corrective requise.') . '. Prévoir une alternative chimique ou biologique.',
                    'niveau_urgence' => $validated['resultat'] === 'inefficace' ? 'critique' : 'eleve',
                    'date_alerte' => now()->toDateString(),
                    'lue' => false,
                    'utilisateur_id' => $application->utilisateur_id ?: 1,
                ]);
                $alerteCreee = !$alerte->exists;
                $alerte->save();
            } else {
                Alerte::where('application_traitement_id', $application->id)
                    ->where('type', 'Automatique')
                    ->update(['lue' => true]);
            }

            return [$application->load(['culture', 'maladie', 'traitement', 'utilisateur']), $alerteCreee, $wasUpdated];
        });

        return response()->json([
            'message' => $wasUpdated ? 'Résultat du contrôle mis à jour avec succès.' : 'Contrôle validé avec succès.',
            'application' => $application,
            'alerte_creee' => $alerteCreee,
            'controle_modifie' => $wasUpdated,
        ]);
    }
}
