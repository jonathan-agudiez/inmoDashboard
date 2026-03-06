<?php

namespace App\Http\Requests\Perfil;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePerfilRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->user()?->id;

        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'username' => ['nullable', 'string', 'min:3', 'max:30', 'regex:/^[A-Za-z0-9_.-]+$/', 'unique:users,username,' . $id],
            'email' => ['required', 'email', 'max:150', 'unique:users,email,' . $id],
        ];
    }

    public function messages(): array
    {
        return [
            'username.regex' => 'El nombre de usuario solo puede contener letras, números, punto, guion y guion bajo.',
        ];
    }
}
