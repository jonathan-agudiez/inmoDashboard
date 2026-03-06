<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(User::ROLE_ADMIN);
    }

    public function view(User $user, User $usuario): bool
    {
        return $user->hasRole(User::ROLE_ADMIN);
    }

    public function create(User $user): bool
    {
        return $user->hasRole(User::ROLE_ADMIN);
    }

    public function update(User $user, User $usuario): bool
    {
        return $user->hasRole(User::ROLE_ADMIN);
    }

    public function delete(User $user, User $usuario): bool
    {
        return $user->hasRole(User::ROLE_ADMIN);
    }
}
