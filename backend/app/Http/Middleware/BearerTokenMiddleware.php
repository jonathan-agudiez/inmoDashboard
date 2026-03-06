<?php

namespace App\Http\Middleware;

use App\Http\Responses\MiRespuesta;
use App\Models\ApiToken;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class BearerTokenMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $plain = $request->bearerToken();
        if (!$plain) {
            return MiRespuesta::fail('No autenticado.', 401);
        }

        $hash = hash('sha256', $plain);
        $token = ApiToken::with('user')->where('token', $hash)->first();

        if (!$token || !$token->user) {
            return MiRespuesta::fail('No autenticado.', 401);
        }

        if ($token->expires_at && $token->expires_at->isPast()) {
            $token->delete();
            return MiRespuesta::fail('Token caducado.', 401);
        }

        // Inyectar usuario en Auth y en el Request (sin cookies / sin sesión)
        Auth::setUser($token->user);
        $request->setUserResolver(fn () => $token->user);

        $token->last_used_at = now();
        $token->save();

        return $next($request);
    }
}
