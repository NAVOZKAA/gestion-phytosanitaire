<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('application_traitements', function (Blueprint $table) {
            if (!Schema::hasColumn('application_traitements', 'controle_remarques')) {
                $table->text('controle_remarques')->nullable()->after('controle_valide');
            }
        });
    }

    public function down(): void
    {
        Schema::table('application_traitements', function (Blueprint $table) {
            if (Schema::hasColumn('application_traitements', 'controle_remarques')) {
                $table->dropColumn('controle_remarques');
            }
        });
    }
};
