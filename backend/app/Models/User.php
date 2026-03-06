<?php

namespace App\Models;

use App\Models\ApiToken;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;

class User extends Authenticatable
{
    use HasFactory;
    use Notifiable;

    public const ROLE_ADMIN = 'admin';
    public const ROLE_USUARIO = 'usuario';

    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'role',
        'avatar_path',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    public function inversiones(): HasMany
    {
        return $this->hasMany(Inversion::class);
    }

    public function apiTokens(): HasMany
    {
        return $this->hasMany(ApiToken::class);
    }

    /**
     * Crea un token Bearer (devuelve el token en claro y guarda el hash).
     */
    public function crearToken(string $name = 'frontend'): string
    {
        $plain = Str::random(64);
        $this->apiTokens()->create([
            'name' => $name,
            'token' => hash('sha256', $plain),
        ]);

        return $plain;
    }

    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    public function scopeAdmins($query)
    {
        return $query->where('role', self::ROLE_ADMIN);
    }
}
