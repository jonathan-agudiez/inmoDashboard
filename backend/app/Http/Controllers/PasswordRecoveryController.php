<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class PasswordRecoveryController extends Controller
{
    public function forgotPassword(ForgotPasswordRequest $request)
    {
        $datos = $request->validated();

        Password::sendResetLink(['email' => $datos['email']]);

        // Respuesta genérica para no revelar si el email existe.
        return $this->ok(['sent' => true]);
    }

    public function resetPassword(ResetPasswordRequest $request)
    {
        $datos = $request->validated();

        $status = Password::reset(
            $datos,
            function ($user, $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return $this->fail('El enlace no es válido o ha caducado. Solicita uno nuevo.', 422);
        }

        return $this->ok(['reset' => true]);
    }
}
