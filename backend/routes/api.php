<?php

use App\Http\Controllers\AdminUsuarioController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InversionController;
use App\Http\Controllers\PerfilController;
use App\Http\Controllers\PasswordRecoveryController;
use App\Http\Controllers\SeguimientoRealController;
use App\Http\Middleware\BearerTokenMiddleware;
use App\Http\Middleware\RoleMiddleware;
use App\Http\Responses\MiRespuesta;
use Illuminate\Support\Facades\Route;

Route::get('/ping', function () {
    return MiRespuesta::ok(['api' => 'InmoDashboard']);
});

// Auth (sin CSRF): estilo profesor (Bearer token)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::post('/forgot-password', [PasswordRecoveryController::class, 'forgotPassword'])
    ->middleware(['throttle:5,1']);
Route::post('/reset-password', [PasswordRecoveryController::class, 'resetPassword'])
    ->middleware(['throttle:5,1']);

Route::middleware(BearerTokenMiddleware::class)->group(function () {
    Route::get('/sesion', [AuthController::class, 'sesion']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard/resumen', [DashboardController::class, 'resumen']);

    Route::get('/perfil', [PerfilController::class, 'show']);
    Route::put('/perfil', [PerfilController::class, 'update']);
    Route::put('/perfil/password', [PerfilController::class, 'updatePassword']);
    Route::post('/perfil/avatar', [PerfilController::class, 'updateAvatar']);
    Route::delete('/perfil/avatar', [PerfilController::class, 'deleteAvatar']);
    Route::delete('/perfil', [PerfilController::class, 'deleteAccount']);

    Route::get('/inversiones', [InversionController::class, 'index']);
    Route::post('/inversiones', [InversionController::class, 'store']);
    Route::get('/inversiones/{inversion}', [InversionController::class, 'show']);
    Route::put('/inversiones/{inversion}', [InversionController::class, 'update']);
    Route::delete('/inversiones/{inversion}', [InversionController::class, 'destroy']);

    Route::get('/inversiones/{inversion}/seguimientos', [SeguimientoRealController::class, 'index']);
    Route::post('/inversiones/{inversion}/seguimientos', [SeguimientoRealController::class, 'store']);

    Route::middleware(RoleMiddleware::class . ':admin')->prefix('admin')->group(function () {
        Route::get('/usuarios', [AdminUsuarioController::class, 'index']);
        Route::post('/usuarios', [AdminUsuarioController::class, 'store']);
        Route::get('/usuarios/{usuario}', [AdminUsuarioController::class, 'show']);
        Route::put('/usuarios/{usuario}', [AdminUsuarioController::class, 'update']);
        Route::delete('/usuarios/{usuario}', [AdminUsuarioController::class, 'destroy']);
    });
});
