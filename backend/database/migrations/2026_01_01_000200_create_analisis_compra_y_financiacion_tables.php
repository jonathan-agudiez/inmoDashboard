<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('analisis_compra', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inversion_id')->constrained('inversiones')->cascadeOnDelete();
            $table->decimal('precio_compra', 12, 2)->default(0);
            $table->decimal('itp_pct', 5, 2)->default(10);
            $table->decimal('comision_agencia', 12, 2)->default(0);
            $table->decimal('gasto_notaria', 12, 2)->default(0);
            $table->decimal('gasto_registro', 12, 2)->default(0);
            $table->decimal('gasto_hipoteca_pre_alquiler', 12, 2)->default(0);
            $table->decimal('gasto_reforma_inicial', 12, 2)->default(0);
            $table->decimal('gasto_apertura_gestoria', 12, 2)->default(0);
            $table->decimal('gasto_tasacion', 12, 2)->default(0);
            $table->date('fecha_analisis')->nullable();
            $table->timestamps();
            $table->unique('inversion_id');
        });

        Schema::create('analisis_financiacion', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inversion_id')->constrained('inversiones')->cascadeOnDelete();
            $table->boolean('usa_financiacion')->default(false);
            $table->decimal('porcentaje_financiacion_sobre_precio', 5, 2)->nullable();
            $table->decimal('importe_prestamo', 12, 2)->nullable();
            $table->string('tipo_financiacion', 30)->nullable();
            $table->decimal('cuota_mensual', 12, 2)->default(0);
            $table->decimal('seguro_vida_anual', 12, 2)->default(0);
            $table->decimal('interes_nominal_pct', 5, 2)->nullable();
            $table->unsignedSmallInteger('plazo_meses')->nullable();
            $table->timestamps();
            $table->unique('inversion_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('analisis_financiacion');
        Schema::dropIfExists('analisis_compra');
    }
};
