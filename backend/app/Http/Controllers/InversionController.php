<?php

namespace App\Http\Controllers;

use App\Http\Requests\Inversion\StoreInversionRequest;
use App\Http\Requests\Inversion\UpdateInversionRequest;
use App\Models\AnalisisCompra;
use App\Models\AnalisisExplotacion;
use App\Models\AnalisisFinanciacion;
use App\Models\Inversion;
use App\Services\InversionCalculadoraService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class InversionController extends Controller
{
    public function __construct(private InversionCalculadoraService $calculadora) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Inversion::class);

        $limit = max(1, min(100, (int) $request->query('limit', 50)));
        $q = Inversion::query()->with(['compra', 'financiacion', 'explotacion']);

        if (!Auth::user()->hasRole('admin')) {
            $q->delUsuario(Auth::id());
        }

        if ($request->filled('buscar')) {
            $b = trim((string) $request->query('buscar'));
            $q->where(fn($s) => $s->where('referencia', 'like', "%$b%")
                ->orWhere('ciudad', 'like', "%$b%")
                ->orWhere('direccion', 'like', "%$b%")); 
        }

        $p = $q->orderByDesc('updated_at')->paginate($limit)->appends($request->query());

        return $this->ok([
            'inversiones' => collect($p->items())->map(fn($i) => $this->serializarInversion($i))->values(),
            'paginacion' => [
                'total' => $p->total(),
                'por_pagina' => $p->perPage(),
                'pagina_actual' => $p->currentPage(),
                'ultima_pagina' => $p->lastPage(),
            ],
        ]);
    }

    public function show(Inversion $inversion)
    {
        $this->authorize('view', $inversion);
        $inversion->load(['compra', 'financiacion', 'explotacion', 'seguimientos']);

        $out = $this->serializarInversion($inversion);
        $objetivoMensual = $this->calculadora->calcularObjetivoMensualNeto($inversion);

        $out['seguimientos'] = $inversion->seguimientos->map(function ($s) use ($objetivoMensual) {
            $ingresos = (float) $s->ingreso_alquiler_real + (float) $s->otros_ingresos_reales;
            $gastos = (float) $s->gasto_comunidad_real + (float) $s->gasto_ibi_basuras_real + (float) $s->gasto_seguro_hogar_real
                + (float) $s->gasto_seguro_impago_real + (float) $s->cuota_hipoteca_real + (float) $s->gasto_mantenimiento_real
                + (float) $s->gasto_reforma_real + (float) $s->otros_gastos_reales;
            $flujo = $ingresos - $gastos;

            return [
                'id' => $s->id,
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
                'objetivo_neto_mensual' => $this->calculadora->r2($objetivoMensual),
                'desviacion_vs_objetivo_neto' => $this->calculadora->r2($flujo - $objetivoMensual),
                'ocupado' => (bool) $s->ocupado,
                'comentario' => $s->comentario,
            ];
        })->values();

        return $this->ok(['inversion' => $out]);
    }

    public function store(StoreInversionRequest $request)
    {
        $this->authorize('create', Inversion::class);
        $inv = DB::transaction(fn() => $this->guardarDesdePayload(new Inversion(), $request->validated()));
        return $this->created(['inversion' => $this->serializarInversion($inv)]);
    }

    public function update(UpdateInversionRequest $request, Inversion $inversion)
    {
        $this->authorize('update', $inversion);
        $inv = DB::transaction(fn() => $this->guardarDesdePayload($inversion, $request->validated()));
        return $this->ok(['inversion' => $this->serializarInversion($inv)]);
    }

    public function destroy(Inversion $inversion)
    {
        $this->authorize('delete', $inversion);
        $inversion->delete();
        return $this->ok([]);
    }

    private function guardarDesdePayload(Inversion $inversion, array $d): Inversion
    {
        $inversion->fill([
            'referencia' => $d['referencia'],
            'direccion' => $d['direccion'] ?? null,
            'ciudad' => $d['ciudad'],
            'provincia' => $d['provincia'] ?? null,
            'codigo_postal' => $d['codigo_postal'] ?? null,
            'tipo_inmueble' => $d['tipo_inmueble'],
            'superficie_util_m2' => $d['superficie_util_m2'] ?? null,
            'estado' => $d['estado'] ?? Inversion::ESTADO_ANALISIS,
            'notas' => $d['notas'] ?? null,
        ]);

        if (!$inversion->exists) {
            $inversion->user_id = Auth::id();
        }
        $inversion->save();

        AnalisisCompra::updateOrCreate(['inversion_id' => $inversion->id], [
            'precio_compra' => $d['precio_compra'],
            'itp_pct' => $d['itp_pct'] ?? 10,
            'comision_agencia' => $d['comision_agencia'] ?? 0,
            'gasto_notaria' => $d['gasto_notaria'] ?? 0,
            'gasto_registro' => $d['gasto_registro'] ?? 0,
            'gasto_hipoteca_pre_alquiler' => $d['gasto_hipoteca_pre_alquiler'] ?? 0,
            'gasto_reforma_inicial' => $d['gasto_reforma_inicial'] ?? 0,
            'gasto_apertura_gestoria' => $d['gasto_apertura_gestoria'] ?? 0,
            'gasto_tasacion' => $d['gasto_tasacion'] ?? 0,
        ]);

        $usa = (bool) ($d['usa_financiacion'] ?? false);
        AnalisisFinanciacion::updateOrCreate(['inversion_id' => $inversion->id], [
            'usa_financiacion' => $usa,
            'porcentaje_financiacion_sobre_precio' => $usa ? ($d['porcentaje_financiacion_sobre_precio'] ?? null) : null,
            'importe_prestamo' => $usa ? ($d['importe_prestamo'] ?? null) : null,
            'tipo_financiacion' => $usa ? ($d['tipo_financiacion'] ?? 'hipoteca') : null,
            'cuota_mensual' => $usa ? (float) ($d['cuota_mensual'] ?? 0) : 0,
            'seguro_vida_anual' => $usa ? (float) ($d['seguro_vida_anual'] ?? 0) : 0,
            'interes_nominal_pct' => $usa ? ($d['interes_nominal_pct'] ?? null) : null,
            'plazo_meses' => $usa ? ($d['plazo_meses'] ?? null) : null,
        ]);

        AnalisisExplotacion::updateOrCreate(['inversion_id' => $inversion->id], [
            'alquiler_bruto_mensual_estimado' => $d['alquiler_bruto_mensual_estimado'],
            'gasto_comunidad_anual' => $d['gasto_comunidad_anual'] ?? 0,
            'gasto_ibi_basuras_anual' => $d['gasto_ibi_basuras_anual'] ?? 0,
            'seguro_hogar_anual' => $d['seguro_hogar_anual'] ?? 0,
            'seguro_impago_anual' => $d['seguro_impago_anual'] ?? 0,
            'otros_gastos_anuales' => $d['otros_gastos_anuales'] ?? 0,
            'vacancia_pct' => $d['vacancia_pct'] ?? 0,
        ]);

        return $inversion->fresh(['compra', 'financiacion', 'explotacion']);
    }

    private function serializarInversion(Inversion $i): array
    {
        return [
            'id' => $i->id,
            'user_id' => $i->user_id,
            'referencia' => $i->referencia,
            'direccion' => $i->direccion,
            'ciudad' => $i->ciudad,
            'provincia' => $i->provincia,
            'codigo_postal' => $i->codigo_postal,
            'tipo_inmueble' => $i->tipo_inmueble,
            'estado' => $i->estado,
            'superficie_util_m2' => $i->superficie_util_m2,
            'notas' => $i->notas,
            'created_at' => (string) $i->created_at,
            'updated_at' => (string) $i->updated_at,
            'analisis_compra' => $i->compra,
            'analisis_financiacion' => $i->financiacion,
            'analisis_explotacion' => $i->explotacion,
            'resumen_excel' => $this->calculadora->resumen($i),
        ];
    }
}
