<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ValiderControleRequest extends FormRequest
{
    /**
     * Détermine si l'utilisateur est autorisé à effectuer cette requête.
     */
    public function authorize(): bool
    {
        return true; // Peut être branché sur les Policies Laravel ($this->user()->can('valider', ...))
    }

    /**
     * Règles de validation HTTP des données entrantes.
     */
    public function rules(): array
    {
        return [
            'resultat' => 'required|in:efficace,partiel,inefficace',
            'remarques' => 'nullable|string|max:1000',
        ];
    }

    /**
     * Messages d'erreur personnalisés.
     */
    public function messages(): array
    {
        return [
            'resultat.required' => 'Le résultat du contrôle agronomique est obligatoire.',
            'resultat.in' => 'Le résultat doit être l’une des valeurs suivantes : efficace, partiel ou inefficace.',
            'remarques.max' => 'Les remarques ne peuvent pas dépasser 1000 caractères.',
        ];
    }
}
