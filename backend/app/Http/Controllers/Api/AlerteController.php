<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alerte;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AlerteController extends Controller
{
    public function index(): JsonResponse
    {
        $alertes = Alerte::with([
            'culture',
            'maladie',
            'applicationTraitement',
            'utilisateur'
        ])->latest('date_alerte')->get();

        return response()->json($alertes);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'titre' => 'nullable|string|max:255',
            'culture_id' => 'nullable|exists:cultures,id',
            'maladie_id' => 'nullable|exists:maladies,id',
            'message' => 'required|string',
            'type' => 'nullable|in:Manuelle,Automatique',
            'niveau_urgence' => 'nullable|in:faible,moyen,eleve,critique',
            'date_detection' => 'nullable|date',
            'date_alerte' => 'nullable|date',
            'lue' => 'sometimes|boolean',
            'application_traitement_id' => 'nullable|exists:application_traitements,id',
            'utilisateur_id' => 'nullable|exists:users,id',
        ]);

        if (empty($validated['type'])) {
            $validated['type'] = 'Manuelle';
        }
        if (empty($validated['niveau_urgence'])) {
            $validated['niveau_urgence'] = 'moyen';
        }
        if (empty($validated['date_alerte'])) {
            $validated['date_alerte'] = $validated['date_detection'] ?? now()->toDateString();
        }
        if (empty($validated['titre'])) {
            $validated['titre'] = 'Alerte Sanitaire';
        }

        $alerte = Alerte::create($validated);

        return response()->json($alerte->load(['culture', 'maladie', 'utilisateur']), 201);
    }

    public function show(string $id): JsonResponse
    {
        $alerte = Alerte::with([
            'culture',
            'maladie',
            'applicationTraitement',
            'utilisateur'
        ])->findOrFail($id);

        return response()->json($alerte);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $alerte = Alerte::findOrFail($id);

        $validated = $request->validate([
            'titre' => 'sometimes|string|max:255',
            'culture_id' => 'nullable|exists:cultures,id',
            'maladie_id' => 'nullable|exists:maladies,id',
            'message' => 'sometimes|string',
            'type' => 'sometimes|in:Manuelle,Automatique',
            'niveau_urgence' => 'sometimes|in:faible,moyen,eleve,critique',
            'date_alerte' => 'sometimes|date',
            'date_detection' => 'sometimes|date',
            'lue' => 'sometimes|boolean',
        ]);

        if (isset($validated['date_detection']) && !isset($validated['date_alerte'])) {
            $validated['date_alerte'] = $validated['date_detection'];
        }

        $alerte->update($validated);

        return response()->json($alerte->load(['culture', 'maladie', 'utilisateur']));
    }

    public function destroy(string $id): JsonResponse
    {
        $alerte = Alerte::findOrFail($id);
        $alerte->delete();

        return response()->json(['message' => 'Alerte supprimée avec succès.']);
    }

    public function markAsRead(string $id): JsonResponse
    {
        $alerte = Alerte::findOrFail($id);
        $alerte->update(['lue' => true]);

        return response()->json($alerte);
    }
}
