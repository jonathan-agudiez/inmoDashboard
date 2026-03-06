<?php

namespace App\Providers;

use App\Models\Inversion;
use App\Models\User;
use App\Policies\InversionPolicy;
use App\Policies\UserPolicy;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(Inversion::class, InversionPolicy::class);
        Gate::policy(User::class, UserPolicy::class);

        // Enlace del email de recuperación apuntando al frontend React.
        ResetPassword::createUrlUsing(function (object $user, string $token) {
            $frontendUrl = rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/');
            $email = urlencode($user->getEmailForPasswordReset());

            return $frontendUrl . '/restablecer-password?token=' . $token . '&email=' . $email;
        });
    }
}
