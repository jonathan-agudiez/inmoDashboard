<?php

namespace App\Http\Controllers;

use App\Http\Requests\Perfil\DeleteAccountPerfilRequest;
use App\Http\Requests\Perfil\UpdateAvatarPerfilRequest;
use App\Http\Requests\Perfil\UpdatePasswordPerfilRequest;
use App\Http\Requests\Perfil\UpdatePerfilRequest;
use App\Support\Mappers\UserMapper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PerfilController extends Controller
{
    public function show(Request $request)
    {
        return $this->ok(['perfil' => UserMapper::basic($request->user())]);
    }

    public function update(UpdatePerfilRequest $request)
    {
        $user = $request->user();
        $datos = $request->validated();

        $user->name = trim($datos['name']);
        $user->username = isset($datos['username']) && $datos['username'] !== '' ? trim($datos['username']) : null;
        $user->email = trim($datos['email']);
        $user->save();

        return $this->ok(['user' => UserMapper::basic($user)]);
    }

    public function updatePassword(UpdatePasswordPerfilRequest $request)
    {
        $user = $request->user();
        $datos = $request->validated();

        if (!Hash::check($datos['password_actual'], $user->password)) {
            return $this->fail('La contraseña actual no es correcta.', 422);
        }

        if ($datos['password_actual'] === $datos['password_nueva']) {
            return $this->fail('La nueva contraseña debe ser distinta a la actual.', 422);
        }

        $user->password = $datos['password_nueva'];
        $user->save();

        return $this->ok([]);
    }

    public function updateAvatar(UpdateAvatarPerfilRequest $request)
    {
        $user = $request->user();
        $file = $request->file('avatar');

        if (!$file) {
            return $this->fail('No se ha recibido imagen.', 422);
        }

        $this->deleteAvatarFile($user->avatar_path);

        $extension = strtolower($file->getClientOriginalExtension());
        if ($extension === '') {
            $extension = 'webp';
        }

        $filename = 'user_' . $user->id . '_' . time() . '.' . $extension;
        $stored = $file->storeAs('avatars', $filename, 'public');

        $user->avatar_path = $stored ? '/storage/' . ltrim($stored, '/') : null;
        $user->save();

        return $this->ok(['user' => UserMapper::basic($user)]);
    }

    public function deleteAvatar(Request $request)
    {
        $user = $request->user();
        $this->deleteAvatarFile($user->avatar_path);

        $user->avatar_path = null;
        $user->save();

        return $this->ok(['user' => UserMapper::basic($user)]);
    }

    public function deleteAccount(DeleteAccountPerfilRequest $request)
    {
        $user = $request->user();
        $datos = $request->validated();

        if (!Hash::check($datos['password'], $user->password)) {
            return $this->fail('La contraseña indicada no es correcta.', 422);
        }

        $this->deleteAvatarFile($user->avatar_path);

        // Borrar tokens activos (modo API Bearer)
        $user->apiTokens()->delete();

        $user->delete();

        return $this->ok([]);
    }

    private function deleteAvatarFile(?string $avatarPath): void
    {
        if (!$avatarPath) {
            return;
        }

        if (Str::startsWith($avatarPath, '/storage/')) {
            $relative = Str::replaceFirst('/storage/', '', $avatarPath);
            if (Storage::disk('public')->exists($relative)) {
                Storage::disk('public')->delete($relative);
            }
            return;
        }

        if (Str::startsWith($avatarPath, '/uploads/avatars/')) {
            $old = public_path(ltrim($avatarPath, '/'));
            if (is_file($old)) {
                @unlink($old);
            }
        }
    }
}
