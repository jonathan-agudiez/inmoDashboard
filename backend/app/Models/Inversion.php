<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Inversion extends Model
{
    use HasFactory;

    public const ESTADO_ANALISIS = 'analisis';
    public const ESTADO_ALQUILADO = 'alquilado';
    public const ESTADO_VACIO = 'vacio';
    public const ESTADO_VENDIDO = 'vendido';
    public const ESTADO_DESCARTADO = 'descartado';

    public const ESTADOS_VALIDOS = [
        self::ESTADO_ANALISIS,
        self::ESTADO_ALQUILADO,
        self::ESTADO_VACIO,
        self::ESTADO_VENDIDO,
        self::ESTADO_DESCARTADO,
    ];

    protected $table = 'inversiones';

    protected $fillable = [
        'user_id','referencia','direccion','ciudad','provincia','codigo_postal','tipo_inmueble','superficie_util_m2','estado','notas',
    ];

    protected $casts = [
        'superficie_util_m2' => 'integer',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function compra(): HasOne { return $this->hasOne(AnalisisCompra::class); }
    public function financiacion(): HasOne { return $this->hasOne(AnalisisFinanciacion::class); }
    public function explotacion(): HasOne { return $this->hasOne(AnalisisExplotacion::class); }
    public function seguimientos(): HasMany { return $this->hasMany(SeguimientoRealPeriodo::class)->orderByDesc('periodo'); }

    public function scopeDelUsuario($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }
}
