<?php

namespace Database\Seeders;

use App\Models\Inversion;
use App\Models\SeguimientoRealPeriodo;
use App\Services\InversionCalculadoraService;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class SeguimientoRealDemoSeeder extends Seeder
{
    public function run(): void
    {
        $calculadora = app(InversionCalculadoraService::class);

        $perfiles = [
            'PETRER-STUDIO-03' => 'estable_sin_hipoteca',
            'ALI-SANBLAS-06' => 'estable_con_hipoteca',
            'ELCHE-ALTABIX-04' => 'vacio_recolocacion',
            'ELDA-CENTRO-01' => 'analisis',
            'ALI-FLORIDA-02' => 'analisis',
            'ELCHE-LOCAL-05' => 'analisis',
        ];

        foreach ($perfiles as $referencia => $perfil) {
            $inversion = Inversion::where('referencia', $referencia)->first();
            if (!$inversion) {
                continue;
            }

            SeguimientoRealPeriodo::where('inversion_id', $inversion->id)->delete();

            if ($perfil === 'analisis') {
                continue;
            }

            $this->crearSeguimientos($inversion, $perfil, $calculadora);
        }
    }

    private function crearSeguimientos(Inversion $inversion, string $perfil, InversionCalculadoraService $calculadora): void
    {
        $ingresoBase = (float) optional($inversion->explotacion)->alquiler_bruto_mensual_estimado;
        $cuotaHipoteca = (float) optional($inversion->financiacion)->cuota_mensual;

        $base = match ($perfil) {
            'estable_sin_hipoteca' => [
                [1, $ingresoBase, 0, 30, 0, 0, 0, 0, true, 'Mes normal'],
                [2, $ingresoBase, 0, 25, 0, 0, 0, 0, true, 'Mes normal'],
                [3, $ingresoBase, 0, 40, 0, 0, 0, 145, true, 'Cargo seguro hogar anual'],
                [4, $ingresoBase, 0, 35, 0, 0, 0, 0, true, 'Mes normal'],
                [5, $ingresoBase, 0, 50, 0, 0, 0, 0, true, 'Pequeña reparación'],
                [6, $ingresoBase, 0, 28, 0, 0, 240, 0, true, 'IBI+basuras anual'],
                [7, $ingresoBase, 0, 32, 0, 0, 0, 0, true, 'Mes normal'],
                [8, $ingresoBase, 0, 30, 0, 0, 0, 170, true, 'Seguro impago anual'],
            ],
            'estable_con_hipoteca' => [
                [1, $ingresoBase, 0, 45, 50, 0, 0, 0, true, 'Comunidad mensual'],
                [2, $ingresoBase, 0, 45, 50, 0, 0, 0, true, 'Comunidad mensual'],
                [3, $ingresoBase, 0, 60, 50, 0, 0, 220, true, 'Seguro hogar anual'],
                [4, $ingresoBase, 0, 45, 50, 0, 0, 0, true, 'Mes normal'],
                [5, $ingresoBase, 0, 90, 50, 180, 0, 0, true, 'Avería electrodoméstico'],
                [6, $ingresoBase, 0, 45, 50, 0, 410, 0, true, 'IBI+basuras anual'],
                [7, $ingresoBase, 0, 45, 50, 0, 0, 250, true, 'Seguro impago anual'],
                [8, $ingresoBase, 0, 45, 50, 0, 0, 0, true, 'Mes normal'],
            ],
            'vacio_recolocacion' => [
                [1, $ingresoBase, 0, 45, 60, 0, 0, 0, true, 'Último mes con inquilino'],
                [2, $ingresoBase, 0, 45, 60, 0, 0, 0, true, 'Mes normal'],
                [3, 0, 0, 55, 60, 240, 0, 0, false, 'Piso vacío + reparación'],
                [4, 0, 0, 55, 60, 0, 0, 0, false, 'Vacío. Publicación y visitas'],
                [5, $ingresoBase, 0, 70, 60, 0, 0, 210, true, 'Nuevo inquilino + seguro impago'],
                [6, $ingresoBase, 0, 45, 60, 0, 300, 0, true, 'IBI+basuras anual'],
                [7, $ingresoBase, 0, 45, 60, 0, 0, 180, true, 'Seguro hogar anual'],
                [8, $ingresoBase, 0, 50, 60, 0, 0, 0, true, 'Estabilizado'],
            ],
            default => [],
        };

        foreach ($base as [$mes, $ingresoAlquiler, $otrosIngresos, $gastoMant, $gastoComunidad, $gastoReforma, $gastoIbi, $otrosGastos, $ocupado, $comentario]) {
            $periodo = Carbon::create(2026, (int) $mes, 1)->startOfMonth()->toDateString();

            SeguimientoRealPeriodo::updateOrCreate(
                ['inversion_id' => $inversion->id, 'periodo' => $periodo],
                [
                    'ingreso_alquiler_real' => $calculadora->r2($ingresoAlquiler),
                    'otros_ingresos_reales' => $calculadora->r2($otrosIngresos),
                    'gasto_comunidad_real' => $calculadora->r2($gastoComunidad),
                    'gasto_ibi_basuras_real' => $calculadora->r2($gastoIbi),
                    'gasto_seguro_hogar_real' => 0,
                    'gasto_seguro_impago_real' => 0,
                    'cuota_hipoteca_real' => $calculadora->r2($cuotaHipoteca),
                    'gasto_mantenimiento_real' => $calculadora->r2($gastoMant),
                    'gasto_reforma_real' => $calculadora->r2($gastoReforma),
                    'otros_gastos_reales' => $calculadora->r2($otrosGastos),
                    'ocupado' => (bool) $ocupado,
                    'comentario' => $comentario,
                ]
            );
        }
    }
}
