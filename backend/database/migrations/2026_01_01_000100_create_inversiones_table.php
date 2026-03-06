<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('inversiones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('referencia', 20);
            $table->string('direccion', 180)->nullable();
            $table->string('ciudad', 100);
            $table->string('provincia', 100)->nullable();
            $table->string('codigo_postal', 12)->nullable();
            $table->string('tipo_inmueble', 40)->default('piso');
            $table->unsignedSmallInteger('superficie_util_m2')->nullable();
            $table->string('estado', 30)->default('analisis');
            $table->text('notas')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'referencia']);
            $table->index(['user_id', 'estado']);
            $table->index(['user_id', 'ciudad']);
            $table->index(['user_id', 'updated_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inversiones');
    }
};
