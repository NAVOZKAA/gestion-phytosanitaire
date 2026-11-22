<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alerte extends Model
{
    protected $fillable = [
        'culture_id',
        'maladie_id',
        'titre',
        'message',
        'type',
        'niveau_urgence',
        'date_alerte',
        'lue',
        'application_traitement_id',
        'utilisateur_id'
    ];

    public function culture(): BelongsTo
    {
        return $this->belongsTo(Culture::class);
    }

    public function maladie(): BelongsTo
    {
        return $this->belongsTo(Maladie::class);
    }

    public function applicationTraitement(): BelongsTo
    {
        return $this->belongsTo(ApplicationTraitement::class);
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }
}
