<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class AnalisisFinanciacion extends Model {
    protected $table='analisis_financiacion';
    protected $fillable=['inversion_id','usa_financiacion','porcentaje_financiacion_sobre_precio','importe_prestamo','tipo_financiacion','cuota_mensual','seguro_vida_anual','interes_nominal_pct','plazo_meses'];
    protected $casts=['usa_financiacion'=>'boolean','porcentaje_financiacion_sobre_precio'=>'decimal:2','importe_prestamo'=>'decimal:2','cuota_mensual'=>'decimal:2','seguro_vida_anual'=>'decimal:2','interes_nominal_pct'=>'decimal:2','plazo_meses'=>'integer'];
    public function inversion(): BelongsTo { return $this->belongsTo(Inversion::class); }
}
