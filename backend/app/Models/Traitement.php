<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Traitement extends Model
{
    protected $fillable = [
        'nom',
        'description',
        'produit',
        'dosage',
        'delai_avant_recolte',
    ];

    public function maladies(): BelongsToMany
    {
        return $this->belongsToMany(
            Maladie::class,
            'maladies_traitements',
            'traitement_id',
            'maladie_id'
        )->withTimestamps();
    }

    public function applications(): HasMany
    {
        return $this->hasMany(
            ApplicationTraitement::class,
            'traitement_id'
        );
    }
}
