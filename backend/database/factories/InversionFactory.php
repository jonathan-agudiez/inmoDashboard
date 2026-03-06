<?php

namespace Database\Factories;

use App\Models\Inversion;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class InversionFactory extends Factory
{
    protected $model = Inversion::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'referencia' => 'Activo ' . fake()->city(),
            'direccion' => fake()->streetAddress(),
            'ciudad' => fake()->city(),
            'provincia' => fake()->randomElement(['Alicante', 'Valencia', 'Murcia']),
            'codigo_postal' => fake()->postcode(),
            'tipo_inmueble' => fake()->randomElement(['piso', 'estudio', 'local']),
            'superficie_util_m2' => fake()->numberBetween(35, 140),
            'estado' => fake()->randomElement(Inversion::ESTADOS_VALIDOS),
            'notas' => null,
        ];
    }
}
