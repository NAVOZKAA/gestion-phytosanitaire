<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Ajouter le DAR (délai avant récolte) sur la table traitements
        Schema::table('traitements', function (Blueprint $table) {
            if (!Schema::hasColumn('traitements', 'delai_avant_recolte')) {
                $table->integer('delai_avant_recolte')->default(7)->after('dosage');
            }
        });

        // 2. Ajouter l'état du contrôle post-traitement sur application_traitements
        Schema::table('application_traitements', function (Blueprint $table) {
            if (!Schema::hasColumn('application_traitements', 'controle_valide')) {
                $table->boolean('controle_valide')->default(false)->after('resultat');
            }
        });
    }

    public function down(): void
    {
        Schema::table('traitements', function (Blueprint $table) {
            if (Schema::hasColumn('traitements', 'delai_avant_recolte')) {
                $table->dropColumn('delai_avant_recolte');
            }
        });

        Schema::table('application_traitements', function (Blueprint $table) {
            if (Schema::hasColumn('application_traitements', 'controle_valide')) {
                $table->dropColumn('controle_valide');
            }
        });
    }
};
