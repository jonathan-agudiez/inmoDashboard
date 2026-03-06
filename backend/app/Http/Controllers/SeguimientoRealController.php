<?php

namespace App\Http\Controllers;

use App\Http\Requests\Seguimiento\StoreSeguimientoRealRequest;
use App\Models\Inversion;
use App\Models\SeguimientoRealPeriodo;
use App\Services\InversionCalculadoraService;
use Carbon\Carbon;

class SeguimientoRealController extends Controller
{
    public function __construct(private InversionCalculadoraService $calculadora) {}

    public function index(Inversion $inversion)
    {
        $this->authorize('view', $inversion);

        return $this->ok([
            'seguimientos' => $inversion->seguimientos()->orderByDesc('periodo')->get()
                ->map(fn($s) => $this->serializar($s, $inversion))->values(),
        ]);
    }

    public function store(StoreSeguimientoRealRequest $request, Inversion $inversion)
    {
        $this->authorize('update', $inversion);
        $d = $request->validated();
        $periodo = Carbon::parse($d['periodo'])->startOfMonth()->toDateString();

        $s = SeguimientoRealPeriodo::updateOrCreate(
            ['inversion_id' => $inversion->id, 'periodo' => $periodo],
            [
                'ingreso_alquiler_real' => (float) ($d['ingreso_alquiler_real'] ?? 0),
                'otros_ingresos_reales' => (float) ($d['otros_ingresos_reales'] ?? 0),
                'gasto_comunidad_real' => (float) ($d['gasto_comunidad_real'] ?? 0),
                'gasto_ibi_basuras_real' => (float) ($d['gasto_ibi_basuras_real'] ?? 0),
                'gasto_seguro_hogar_real' => (float) ($d['gasto_seguro_hogar_real'] ?? 0),
                'gasto_seguro_impago_real' => (float) ($d['gasto_seguro_impago_real'] ?? 0),
                'cuota_hipoteca_real' => (float) ($d['cuota_hipoteca_real'] ?? 0),
                'gasto_mantenimiento_real' => (float) ($d['gasto_mantenimiento_real'] ?? 0),
                'gasto_reforma_real' => (float) ($d['gasto_reforma_real'] ?? 0),
                'otros_gastos_reales' => (float) ($d['otros_gastos_reales'] ?? 0),
                'ocupado' => (bool) ($d['ocupado'] ?? true),
                'comentario' => $d['comentario'] ?? null,
            ]
        );

        return $this->ok(['seguimiento' => $this->serializar($s, $inversion)]);
    }

    private function serializar(SeguimientoRealPeriodo $s, Inversion $inversion): array
    {
        $objetivo = $this->calculadora->calcularObjetivoMensualNeto($inversion);
        $ingresos = (float) $s->ingreso_alquiler_real + (float) $s->otros_ingresos_reales;
        $gastos = (float) $s->gasto_comunidad_real + (float) $s->gasto_ibi_basuras_real + (float) $s->gasto_seguro_hogar_real
            + (float) $s->gasto_seguro_impago_real + (float) $s->cuota_hipoteca_real + (float) $s->gasto_mantenimiento_real
            + (float) $s->gasto_reforma_real + (float) $s->otros_gastos_reales;
        $flujo = $ingresos - $gastos;

        return [
            'id' => $s->id,
            'inversion_id' => $s->inversion_id,
            'periodo' => $s->periodo->toDateString(),
            'ingreso_alquiler_real' => (float) $s->ingreso_alquiler_real,
            'otros_ingresos_reales' => (float) $s->otros_ingresos_reales,
            'gasto_comunidad_real' => (float) $s->gasto_comunidad_real,
            'gasto_ibi_basuras_real' => (float) $s->gasto_ibi_basuras_real,
            'gasto_seguro_hogar_real' => (float) $s->gasto_seguro_hogar_real,
            'gasto_seguro_impago_real' => (float) $s->gasto_seguro_impago_real,
            'cuota_hipoteca_real' => (float) $s->cuota_hipoteca_real,
            'gasto_mantenimiento_real' => (float) $s->gasto_mantenimiento_real,
            'gasto_reforma_real' => (float) $s->gasto_reforma_real,
            'otros_gastos_reales' => (float) $s->otros_gastos_reales,
            'ingresos_totales_mes' => $this->calculadora->r2($ingresos),
            'gastos_totales_mes' => $this->calculadora->r2($gastos),
            'flujo_neto_mes' => $this->calculadora->r2($flujo),
            'objetivo_neto_mensual' => $this->calculadora->r2($objetivo),
            'desviacion_vs_objetivo_neto' => $this->calculadora->r2($flujo - $objetivo),
            'ocupado' => (bool) $s->ocupado,
            'comentario' => $s->comentario,
        ];
    }
}
