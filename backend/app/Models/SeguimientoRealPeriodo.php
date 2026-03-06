<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SeguimientoRealPeriodo extends Model
{
    protected $table = 'seguimientos_reales_periodos';

    protected $fillable = [
        'inversion_id','periodo','ingreso_alquiler_real','otros_ingresos_reales','gasto_comunidad_real',
        'gasto_ibi_basuras_real','gasto_seguro_hogar_real','gasto_seguro_impago_real','cuota_hipoteca_real',
        'gasto_mantenimiento_real','gasto_reforma_real','otros_gastos_reales','ocupado','comentario',
    ];

    protected $casts = [
        'periodo' => 'date',
        'ingreso_alquiler_real' => 'decimal:2',
        'otros_ingresos_reales' => 'decimal:2',
        'gasto_comunidad_real' => 'decimal:2',
        'gasto_ibi_basuras_real' => 'decimal:2',
        'gasto_seguro_hogar_real' => 'decimal:2',
        'gasto_seguro_impago_real' => 'decimal:2',
        'cuota_hipoteca_real' => 'decimal:2',
        'gasto_mantenimiento_real' => 'decimal:2',
        'gasto_reforma_real' => 'decimal:2',
        'otros_gastos_reales' => 'decimal:2',
        'ocupado' => 'boolean',
    ];

    public function inversion(): BelongsTo
    {
        return $this->belongsTo(Inversion::class);
    }
}
