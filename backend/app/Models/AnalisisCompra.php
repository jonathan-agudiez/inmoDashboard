<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class AnalisisCompra extends Model {
    protected $table='analisis_compra';
    protected $fillable=['inversion_id','precio_compra','itp_pct','comision_agencia','gasto_notaria','gasto_registro','gasto_hipoteca_pre_alquiler','gasto_reforma_inicial','gasto_apertura_gestoria','gasto_tasacion','fecha_analisis'];
    protected $casts=['precio_compra'=>'decimal:2','itp_pct'=>'decimal:2','comision_agencia'=>'decimal:2','gasto_notaria'=>'decimal:2','gasto_registro'=>'decimal:2','gasto_hipoteca_pre_alquiler'=>'decimal:2','gasto_reforma_inicial'=>'decimal:2','gasto_apertura_gestoria'=>'decimal:2','gasto_tasacion'=>'decimal:2','fecha_analisis'=>'date'];
    public function inversion(): BelongsTo { return $this->belongsTo(Inversion::class); }
}
