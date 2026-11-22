<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Traitement;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TraitementController extends Controller
{
    public function index(): JsonResponse
    {
        $traitements = Traitement::all()->map(function ($t) {
            return [
                'id' => $t->id,
                'nom' => $t->nom,
                'nom_commercial' => $t->nom,
                'description' => $t->description,
                'produit' => $t->produit,
                'matiere_active' => $t->produit,
                'dosage' => $t->dosage,
                'dose_recommandee' => $t->dosage,
                'delai_avant_recolte' => $t->delai_avant_recolte ?? 7,
                'created_at' => $t->created_at ? $t->created_at->format('Y-m-d') : null,
            ];
        });

        return response()->json($traitements);
    }

    public function store(Request $request): JsonResponse
    {
        $nom = $request->input('nom_commercial') ?? $request->input('nom');
        $produit = $request->input('matiere_active') ?? $request->input('produit');
        $dosage = $request->input('dose_recommandee') ?? $request->input('dosage');
        $dar = $request->input('delai_avant_recolte') ?? 7;
        $description = $request->input('description') ?? '';

        $traitement = Traitement::create([
            'nom' => $nom,
            'produit' => $produit,
            'dosage' => $dosage,
            'delai_avant_recolte' => $dar,
            'description' => $description,
        ]);

        return response()->json([
            'id' => $traitement->id,
            'nom' => $traitement->nom,
            'nom_commercial' => $traitement->nom,
            'produit' => $traitement->produit,
            'matiere_active' => $traitement->produit,
            'dosage' => $traitement->dosage,
            'dose_recommandee' => $traitement->dosage,
            'delai_avant_recolte' => $traitement->delai_avant_recolte,
            'description' => $traitement->description,
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $t = Traitement::findOrFail($id);
        return response()->json([
            'id' => $t->id,
            'nom' => $t->nom,
            'nom_commercial' => $t->nom,
            'produit' => $t->produit,
            'matiere_active' => $t->produit,
            'dosage' => $t->dosage,
            'dose_recommandee' => $t->dosage,
            'delai_avant_recolte' => $t->delai_avant_recolte ?? 7,
            'description' => $t->description,
        ]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $traitement = Traitement::findOrFail($id);

        $nom = $request->input('nom_commercial') ?? $request->input('nom') ?? $traitement->nom;
        $produit = $request->input('matiere_active') ?? $request->input('produit') ?? $traitement->produit;
        $dosage = $request->input('dose_recommandee') ?? $request->input('dosage') ?? $traitement->dosage;
        $dar = $request->input('delai_avant_recolte') ?? $traitement->delai_avant_recolte ?? 7;
        $description = $request->input('description') ?? $traitement->description;

        $traitement->update([
            'nom' => $nom,
            'produit' => $produit,
            'dosage' => $dosage,
            'delai_avant_recolte' => $dar,
            'description' => $description,
        ]);

        return response()->json([
            'id' => $traitement->id,
            'nom' => $traitement->nom,
            'nom_commercial' => $traitement->nom,
            'produit' => $traitement->produit,
            'matiere_active' => $traitement->produit,
            'dosage' => $traitement->dosage,
            'dose_recommandee' => $traitement->dosage,
            'delai_avant_recolte' => $traitement->delai_avant_recolte,
            'description' => $traitement->description,
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $traitement = Traitement::findOrFail($id);
        $traitement->delete();

        return response()->json(['message' => 'Traitement supprimé avec succès.']);
    }
}
