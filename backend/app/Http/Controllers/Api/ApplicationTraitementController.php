<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ValiderControleRequest;
use App\Models\ApplicationTraitement;
use App\Services\ControleTraitementService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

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

    // Endpoint spécial pour valider le contrôle post-traitement (délégué à la couche Service)
    public function validerControle(
        ValiderControleRequest $request,
        string $id,
        ControleTraitementService $controleService
    ): JsonResponse {
        $result = $controleService->validerControle($id, $request->validated());

        return response()->json($result);
    }
}
