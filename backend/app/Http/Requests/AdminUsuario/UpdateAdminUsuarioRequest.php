<?php

namespace App\Http\Requests\AdminUsuario;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAdminUsuarioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->hasRole(User::ROLE_ADMIN);
    }

    public function rules(): array
    {
        $usuario = $this->route('usuario');
        $id = $usuario ? $usuario->id : null;

        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'username' => ['nullable', 'string', 'min:3', 'max:30', 'regex:/^[A-Za-z0-9_.-]+$/', 'unique:users,username,' . $id],
            'email' => ['required', 'email', 'max:150', 'unique:users,email,' . $id],
            'role' => ['required', Rule::in([User::ROLE_ADMIN, User::ROLE_USUARIO])],
            'password' => ['nullable', 'string', 'min:8', 'max:72', 'confirmed'],
        ];
    }

    public function messages(): array
    {
        return [
            'username.regex' => 'El nombre de usuario solo puede contener letras, números, punto, guion y guion bajo.',
            'password.confirmed' => 'La confirmación de contraseña no coincide.',
        ];
    }
}
