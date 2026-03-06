<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use App\Support\Mappers\UserMapper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Sesión (API por token): si el token es válido, devuelve el usuario.
     */
    public function sesion(Request $request)
    {
        $user = $request->user();

        return $this->ok([
            'message' => $user ? 'Sesión válida' : 'Sesión no iniciada',
            'autenticado' => (bool) $user,
            'user' => $user ? UserMapper::basic($user) : null,
        ]);
    }

    public function register(RegisterRequest $request)
    {
        $datos = $request->validated();

        $user = User::create([
            'name' => trim($datos['name']),
            'username' => isset($datos['username']) && $datos['username'] !== '' ? trim($datos['username']) : null,
            'email' => trim($datos['email']),
            'password' => $datos['password'],
            'role' => User::ROLE_USUARIO,
        ]);

        $token = $user->crearToken('frontend');

        return $this->created([
            'message' => 'Usuario creado correctamente',
            'user' => UserMapper::basic($user),
            'token' => $token,
        ]);
    }

    public function login(LoginRequest $request)
    {
        $credenciales = $request->validated();

        $user = User::where('email', $credenciales['email'])->first();
        if (!$user || !Hash::check($credenciales['password'], $user->password)) {
            return $this->fail('No se ha podido autenticar el usuario.', 403);
        }

        $token = $user->crearToken('frontend');

        return $this->ok([
            'message' => 'Usuario autenticado correctamente',
            'user' => UserMapper::basic($user),
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $plain = $request->bearerToken();
        if ($plain) {
            $hash = hash('sha256', $plain);
            $request->user()?->apiTokens()->where('token', $hash)->delete();
        }

        return $this->ok(['message' => 'Sesión cerrada correctamente']);
    }
}
