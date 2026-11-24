<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('application_traitements', function (Blueprint $table) {
            if (!Schema::hasColumn('application_traitements', 'dose_reelle')) {
                $table->string('dose_reelle')->nullable()->after('date_suivi');
            }
        });
    }

    public function down(): void
    {
        Schema::table('application_traitements', function (Blueprint $table) {
            if (Schema::hasColumn('application_traitements', 'dose_reelle')) {
                $table->dropColumn('dose_reelle');
            }
        });
    }
};
