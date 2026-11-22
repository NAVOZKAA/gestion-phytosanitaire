<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('alertes', function (Blueprint $table) {
            $table->foreignId('culture_id')->nullable()->after('id')->constrained('cultures')->nullOnDelete();
            $table->foreignId('maladie_id')->nullable()->after('culture_id')->constrained('maladies')->nullOnDelete();
            $table->string('niveau_urgence')->default('moyen')->after('type');
        });
    }

    public function down(): void
    {
        Schema::table('alertes', function (Blueprint $table) {
            $table->dropForeign(['culture_id']);
            $table->dropForeign(['maladie_id']);
            $table->dropColumn(['culture_id', 'maladie_id', 'niveau_urgence']);
        });
    }
};
