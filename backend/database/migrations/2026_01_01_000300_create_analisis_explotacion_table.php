<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('analisis_explotacion', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inversion_id')->constrained('inversiones')->cascadeOnDelete();
            $table->decimal('alquiler_bruto_mensual_estimado', 12, 2)->default(0);
            $table->decimal('gasto_comunidad_anual', 12, 2)->default(0);
            $table->decimal('gasto_ibi_basuras_anual', 12, 2)->default(0);
            $table->decimal('seguro_hogar_anual', 12, 2)->default(0);
            $table->decimal('seguro_impago_anual', 12, 2)->default(0);
            $table->decimal('otros_gastos_anuales', 12, 2)->default(0);
            $table->decimal('vacancia_pct', 5, 2)->default(0);
            $table->date('fecha_estimacion')->nullable();
            $table->timestamps();
            $table->unique('inversion_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('analisis_explotacion');
    }
};
