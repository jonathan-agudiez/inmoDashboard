<?php

namespace App\Policies;

use App\Models\Inversion;
use App\Models\User;

class InversionPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, [User::ROLE_ADMIN, User::ROLE_USUARIO], true);
    }

    public function view(User $user, Inversion $inversion): bool
    {
        return $user->hasRole(User::ROLE_ADMIN) || (int) $inversion->user_id === (int) $user->id;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [User::ROLE_ADMIN, User::ROLE_USUARIO], true);
    }

    public function update(User $user, Inversion $inversion): bool
    {
        return $this->view($user, $inversion);
    }

    public function delete(User $user, Inversion $inversion): bool
    {
        return $this->view($user, $inversion);
    }
}
