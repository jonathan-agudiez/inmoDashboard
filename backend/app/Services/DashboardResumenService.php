<?php

namespace App\Services;

use App\Models\Inversion;
use App\Models\SeguimientoRealPeriodo;
use App\Models\User;

class DashboardResumenService
{
    public function __construct(private InversionCalculadoraService $calc) {}

    public function generar(User $user): array
    {
        $q = Inversion::with(['compra', 'financiacion', 'explotacion']);
        if (!$user->hasRole(User::ROLE_ADMIN)) {
            $q->where('user_id', $user->id);
        }

        $inversiones = $q->get();
        $ids = $inversiones->pluck('id');
        $seguimientos = SeguimientoRealPeriodo::whereIn('inversion_id', $ids)->orderBy('periodo')->get();

        $resumenes = $inversiones->map(function ($inv) {
            return ['inv' => $inv, 'r' => $this->calc->resumen($inv)];
        });

        $objetivoPorInversion = $resumenes->mapWithKeys(fn($x) => [$x['inv']->id => (float) $x['r']['alquiler_neto_objetivo_mensual']]);

        $carteraActiva = $resumenes->filter(fn($x) => in_array($x['inv']->estado, [Inversion::ESTADO_ALQUILADO, Inversion::ESTADO_VACIO], true));
        $pipeline = $resumenes->filter(fn($x) => $x['inv']->estado === Inversion::ESTADO_ANALISIS);

        $capitalActivo = $carteraActiva->sum(fn($x) => (float) $x['r']['capital_propio_estimado']);
        $noiAnual = $carteraActiva->sum(fn($x) => (float) $x['r']['noi_estimado']);
        $cashflowAnual = $carteraActiva->sum(fn($x) => (float) $x['r']['cashflow_anual_estimado']);
        $cashflowMensual = $cashflowAnual / 12;

        $rentabilidadMedia = $carteraActiva->count() > 0
            ? $carteraActiva->avg(fn($x) => (float) $x['r']['rentabilidad_neta_pct'])
            : 0;

        $recuperables = $carteraActiva->filter(fn($x) => $x['r']['meses_recuperacion'] !== null);
        $mesesRecuperacionMedia = $recuperables->count() > 0
            ? $recuperables->avg(fn($x) => (float) $x['r']['meses_recuperacion'])
            : 0;

        $tendenciaSeguimiento = $seguimientos->take(-12)->map(function ($s) use ($objetivoPorInversion) {
            $ing = (float) $s->ingreso_alquiler_real + (float) $s->otros_ingresos_reales;
            $gas = (float) $s->gasto_comunidad_real + (float) $s->gasto_ibi_basuras_real + (float) $s->gasto_seguro_hogar_real
                + (float) $s->gasto_seguro_impago_real + (float) $s->cuota_hipoteca_real + (float) $s->gasto_mantenimiento_real
                + (float) $s->gasto_reforma_real + (float) $s->otros_gastos_reales;
            $flujo = $ing - $gas;
            $objetivo = (float) ($objetivoPorInversion[$s->inversion_id] ?? 0);

            return [
                'etiqueta' => $s->periodo->format('m/Y'),
                'ingresos_totales_mes' => round($ing, 2),
                'gastos_totales_mes' => round($gas, 2),
                'flujo_neto_mes' => round($flujo, 2),
                'desviacion_vs_objetivo_neto' => round($flujo - $objetivo, 2),
            ];
        })->values()->all();

        $rankingRentabilidad = $resumenes
            ->sortByDesc(fn($x) => (float) $x['r']['rentabilidad_neta_pct'])
            ->take(8)
            ->map(fn($x) => [
                'etiqueta' => $x['inv']->referencia,
                'rentabilidad_neta_pct' => round((float) $x['r']['rentabilidad_neta_pct'], 2),
                'cashflow_anual_estimado' => round((float) $x['r']['cashflow_anual_estimado'], 2),
            ])->values()->all();

        $rankingCaja = $carteraActiva
            ->sortBy(fn($x) => (float) $x['r']['cashflow_anual_estimado'])
            ->take(8)
            ->map(fn($x) => [
                'etiqueta' => $x['inv']->referencia,
                'cashflow_anual_estimado' => round((float) $x['r']['cashflow_anual_estimado'], 2),
            ])->values()->all();

        $estados = $inversiones->groupBy('estado')
            ->map(fn($g, $k) => ['estado' => $k, 'total' => $g->count()])
            ->values()->all();

        $prioridades = $resumenes->map(function ($x) use ($seguimientos) {
            $inv = $x['inv'];
            $r = $x['r'];
            $segInv = $seguimientos->where('inversion_id', $inv->id);

            $motivos = [];
            $nivel = 0;

            if (in_array($inv->estado, [Inversion::ESTADO_ALQUILADO, Inversion::ESTADO_VACIO], true) && $segInv->count() === 0) {
                $motivos[] = 'Inmueble en cartera sin seguimiento mensual';
                $nivel += 3;
            }
            if ((float) $r['cashflow_anual_estimado'] < 0) {
                $motivos[] = 'Caja neta anual estimada negativa';
                $nivel += 3;
            }
            if ((float) $r['rentabilidad_neta_pct'] < 4) {
                $motivos[] = 'Rentabilidad neta inferior al 4%';
                $nivel += 2;
            }
            if (empty($inv->superficie_util_m2)) {
                $motivos[] = 'Falta superficie útil';
                $nivel += 1;
            }

            if (!$motivos) {
                return null;
            }

            return [
                'id' => $inv->id,
                'referencia' => $inv->referencia,
                'ciudad' => $inv->ciudad,
                'estado' => $inv->estado,
                'prioridad' => $nivel >= 5 ? 'alta' : 'media',
                'nivel' => $nivel,
                'motivos' => $motivos,
                'cashflow_anual_estimado' => round((float) $r['cashflow_anual_estimado'], 2),
                'rentabilidad_neta_pct' => round((float) $r['rentabilidad_neta_pct'], 2),
                'updated_at' => (string) $inv->updated_at,
            ];
        })->filter()->sortByDesc('nivel')->take(8)->values()->all();

        $desviacionesPorInversion = $seguimientos->groupBy('inversion_id')->map(function ($grupo, $inversionId) use ($objetivoPorInversion) {
            $objetivo = (float) ($objetivoPorInversion[$inversionId] ?? 0);

            $desvs = $grupo->map(function ($s) use ($objetivo) {
                $ing = (float) $s->ingreso_alquiler_real + (float) $s->otros_ingresos_reales;
                $gas = (float) $s->gasto_comunidad_real + (float) $s->gasto_ibi_basuras_real + (float) $s->gasto_seguro_hogar_real
                    + (float) $s->gasto_seguro_impago_real + (float) $s->cuota_hipoteca_real + (float) $s->gasto_mantenimiento_real
                    + (float) $s->gasto_reforma_real + (float) $s->otros_gastos_reales;
                return ($ing - $gas) - $objetivo;
            });

            return [
                'media' => round((float) $desvs->avg(), 2),
                'acumulada' => round((float) $desvs->sum(), 2),
            ];
        });

        $dashboard = [
            'kpis_principales' => [
                'cartera' => [
                    'inmuebles_cartera' => $carteraActiva->count(),
                    'capital_propio_comprometido' => round($capitalActivo, 2),
                    'noi_anual_cartera' => round($noiAnual, 2),
                    'cashflow_anual_cartera' => round($cashflowAnual, 2),
                    'caja_neta_mensual_cartera' => round($cashflowMensual, 2),
                    'rentabilidad_neta_media_pct' => round((float) $rentabilidadMedia, 2),
                    'meses_recuperacion_media' => round((float) $mesesRecuperacionMedia, 2),
                ],
                'pipeline_compra' => [
                    'inmuebles_en_analisis' => $pipeline->count(),
                    'casos_recomendables_6pct' => $pipeline->filter(fn($x) => (float) $x['r']['rentabilidad_neta_pct'] >= 6)->count(),
                    'casos_a_revisar_menos_4pct' => $pipeline->filter(fn($x) => (float) $x['r']['rentabilidad_neta_pct'] < 4)->count(),
                    'capital_potencial_recomendable' => round($pipeline->filter(fn($x) => (float) $x['r']['rentabilidad_neta_pct'] >= 6)->sum(fn($x) => (float) $x['r']['capital_propio_estimado']), 2),
                ],
                'seguimiento_real' => [
                    'seguimientos_cargados' => $seguimientos->count(),
                    'inmuebles_con_seguimiento' => $seguimientos->pluck('inversion_id')->unique()->count(),
                    'capex_real_acumulado' => round((float) $seguimientos->sum('gasto_reforma_real'), 2),
                    'desviacion_media_vs_objetivo' => round((float) $desviacionesPorInversion->avg('media'), 2),
                    'desviacion_acumulada_vs_objetivo' => round((float) $desviacionesPorInversion->sum('acumulada'), 2),
                ],
            ],
            'alertas' => [
                'inmuebles_con_caja_negativa' => $carteraActiva->filter(fn($x) => (float) $x['r']['cashflow_anual_estimado'] < 0)->count(),
                'inmuebles_sin_seguimiento' => $carteraActiva->filter(fn($x) => $seguimientos->where('inversion_id', $x['inv']->id)->count() === 0)->count(),
                'inmuebles_vacios' => $carteraActiva->filter(fn($x) => $x['inv']->estado === Inversion::ESTADO_VACIO)->count(),
            ],
            'graficas' => [
                'tendencia_seguimiento' => $tendenciaSeguimiento,
                'ranking_rentabilidad' => $rankingRentabilidad,
                'ranking_caja' => $rankingCaja,
                'distribucion_estados' => $estados,
                'pipeline_embudo' => [
                    ['etiqueta' => 'Total casos', 'total' => $inversiones->count()],
                    ['etiqueta' => 'En análisis', 'total' => $pipeline->count()],
                    ['etiqueta' => 'Recomendables >=6%', 'total' => $pipeline->filter(fn($x) => (float) $x['r']['rentabilidad_neta_pct'] >= 6)->count()],
                    ['etiqueta' => 'Cartera activa', 'total' => $carteraActiva->count()],
                ],
            ],
            'tablas' => [
                'prioridades' => $prioridades,
                'ultimas_actualizadas' => $inversiones->sortByDesc('updated_at')->take(8)->values()->all(),
            ],
        ];

        return ['dashboard' => $dashboard];
    }
}
