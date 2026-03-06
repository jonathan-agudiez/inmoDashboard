<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@inmo.test'],
            [
                'name' => 'Admin',
                'username' => 'admin',
                'password' => Hash::make('12345678'),
                'role' => User::ROLE_ADMIN,
            ]
        );

        User::updateOrCreate(
            ['email' => 'user@inmo.test'],
            [
                'name' => 'Usuario Demo',
                'username' => 'usuario.demo',
                'password' => Hash::make('12345678'),
                'role' => User::ROLE_USUARIO,
            ]
        );
    }
}
