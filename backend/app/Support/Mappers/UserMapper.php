<?php

namespace App\Support\Mappers;

use App\Models\User;

class UserMapper
{
    public static function basic(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role,
            'avatar_path' => $user->avatar_path,
        ];
    }

    public static function admin(User $user): array
    {
        $data = self::basic($user);
        $data['created_at'] = $user->created_at ? $user->created_at->toDateTimeString() : null;

        return $data;
    }
}
