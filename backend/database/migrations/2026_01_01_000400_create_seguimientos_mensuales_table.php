<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('seguimientos_reales_periodos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inversion_id')->constrained('inversiones')->cascadeOnDelete();
            $table->date('periodo');
            $table->decimal('ingreso_alquiler_real', 12, 2)->default(0);
            $table->decimal('otros_ingresos_reales', 12, 2)->default(0);
            $table->decimal('gasto_comunidad_real', 12, 2)->default(0);
            $table->decimal('gasto_ibi_basuras_real', 12, 2)->default(0);
            $table->decimal('gasto_seguro_hogar_real', 12, 2)->default(0);
            $table->decimal('gasto_seguro_impago_real', 12, 2)->default(0);
            $table->decimal('cuota_hipoteca_real', 12, 2)->default(0);
            $table->decimal('gasto_mantenimiento_real', 12, 2)->default(0);
            $table->decimal('gasto_reforma_real', 12, 2)->default(0);
            $table->decimal('otros_gastos_reales', 12, 2)->default(0);
            $table->boolean('ocupado')->default(true);
            $table->text('comentario')->nullable();
            $table->timestamps();

            $table->unique(['inversion_id', 'periodo']);
            $table->index(['periodo']);
            $table->index(['inversion_id', 'periodo']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seguimientos_reales_periodos');
    }
};
