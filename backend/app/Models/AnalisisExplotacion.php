<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class AnalisisExplotacion extends Model {
    protected $table='analisis_explotacion';
    protected $fillable=['inversion_id','alquiler_bruto_mensual_estimado','gasto_comunidad_anual','gasto_ibi_basuras_anual','seguro_hogar_anual','seguro_impago_anual','otros_gastos_anuales','vacancia_pct','fecha_estimacion'];
    protected $casts=['alquiler_bruto_mensual_estimado'=>'decimal:2','gasto_comunidad_anual'=>'decimal:2','gasto_ibi_basuras_anual'=>'decimal:2','seguro_hogar_anual'=>'decimal:2','seguro_impago_anual'=>'decimal:2','otros_gastos_anuales'=>'decimal:2','vacancia_pct'=>'decimal:2','fecha_estimacion'=>'date'];
    public function inversion(): BelongsTo { return $this->belongsTo(Inversion::class); }
}
