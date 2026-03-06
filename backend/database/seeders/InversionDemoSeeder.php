<?php

namespace Database\Seeders;

use App\Models\Inversion;
use App\Models\User;
use Illuminate\Database\Seeder;

class InversionDemoSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@inmo.test')->firstOrFail();
        $user = User::where('email', 'user@inmo.test')->firstOrFail();

        $items = [
            [
                'owner_id' => $user->id,
                'referencia' => 'ELDA-CENTRO-01',
                'direccion' => 'C/ Nueva 18, 2ºB',
                'ciudad' => 'Elda',
                'provincia' => 'Alicante',
                'codigo_postal' => '03600',
                'tipo_inmueble' => 'piso',
                'estado' => Inversion::ESTADO_ANALISIS,
                'superficie_util_m2' => 82,
                'notas' => 'Oportunidad para compra con ligera reforma de cocina y pintado.',
                'compra' => ['precio_compra' => 95000,'itp_pct' => 10,'comision_agencia' => 0,'gasto_notaria' => 650,'gasto_registro' => 420,'gasto_hipoteca_pre_alquiler' => 250,'gasto_reforma_inicial' => 2500,'gasto_apertura_gestoria' => 380,'gasto_tasacion' => 350],
                'financiacion' => ['usa_financiacion' => true,'porcentaje_financiacion_sobre_precio' => 73.68,'importe_prestamo' => 70000,'tipo_financiacion' => 'hipoteca','cuota_mensual' => 365,'seguro_vida_anual' => 120,'interes_nominal_pct' => 3.50,'plazo_meses' => 300],
                'explotacion' => ['alquiler_bruto_mensual_estimado' => 650,'gasto_comunidad_anual' => 480,'gasto_ibi_basuras_anual' => 330,'seguro_hogar_anual' => 190,'seguro_impago_anual' => 220,'otros_gastos_anuales' => 580,'vacancia_pct' => 5],
            ],
            [
                'owner_id' => $user->id,
                'referencia' => 'ALI-FLORIDA-02',
                'direccion' => 'Av. Orihuela 54, 4º',
                'ciudad' => 'Alicante',
                'provincia' => 'Alicante',
                'codigo_postal' => '03007',
                'tipo_inmueble' => 'piso',
                'estado' => Inversion::ESTADO_ANALISIS,
                'superficie_util_m2' => 95,
                'notas' => 'Caso ajustado de caja. Interesa por zona y potencial de subida de renta.',
                'compra' => ['precio_compra' => 140000,'itp_pct' => 10,'comision_agencia' => 0,'gasto_notaria' => 780,'gasto_registro' => 520,'gasto_hipoteca_pre_alquiler' => 300,'gasto_reforma_inicial' => 6000,'gasto_apertura_gestoria' => 450,'gasto_tasacion' => 390],
                'financiacion' => ['usa_financiacion' => true,'porcentaje_financiacion_sobre_precio' => 78.57,'importe_prestamo' => 110000,'tipo_financiacion' => 'hipoteca','cuota_mensual' => 620,'seguro_vida_anual' => 160,'interes_nominal_pct' => 5.20,'plazo_meses' => 360],
                'explotacion' => ['alquiler_bruto_mensual_estimado' => 890,'gasto_comunidad_anual' => 720,'gasto_ibi_basuras_anual' => 420,'seguro_hogar_anual' => 210,'seguro_impago_anual' => 230,'otros_gastos_anuales' => 760,'vacancia_pct' => 8],
            ],
            [
                'owner_id' => $user->id,
                'referencia' => 'PETRER-STUDIO-03',
                'direccion' => 'C/ País Valencià 9, 1º',
                'ciudad' => 'Petrer',
                'provincia' => 'Alicante',
                'codigo_postal' => '03610',
                'tipo_inmueble' => 'estudio',
                'estado' => Inversion::ESTADO_ALQUILADO,
                'superficie_util_m2' => 48,
                'notas' => 'Activo muy estable. Perfil de inquilino de larga duración.',
                'compra' => ['precio_compra' => 69000,'itp_pct' => 10,'comision_agencia' => 0,'gasto_notaria' => 520,'gasto_registro' => 350,'gasto_hipoteca_pre_alquiler' => 0,'gasto_reforma_inicial' => 1200,'gasto_apertura_gestoria' => 0,'gasto_tasacion' => 0],
                'financiacion' => ['usa_financiacion' => false,'porcentaje_financiacion_sobre_precio' => null,'importe_prestamo' => null,'tipo_financiacion' => null,'cuota_mensual' => 0,'seguro_vida_anual' => 0,'interes_nominal_pct' => null,'plazo_meses' => null],
                'explotacion' => ['alquiler_bruto_mensual_estimado' => 520,'gasto_comunidad_anual' => 360,'gasto_ibi_basuras_anual' => 240,'seguro_hogar_anual' => 145,'seguro_impago_anual' => 170,'otros_gastos_anuales' => 285,'vacancia_pct' => 4],
            ],
            [
                'owner_id' => $user->id,
                'referencia' => 'ELCHE-ALTABIX-04',
                'direccion' => 'C/ Jose Romero Lopez 12',
                'ciudad' => 'Elche',
                'provincia' => 'Alicante',
                'codigo_postal' => '03202',
                'tipo_inmueble' => 'piso',
                'estado' => Inversion::ESTADO_VACIO,
                'superficie_util_m2' => 76,
                'notas' => 'Vacío temporal por cambio de inquilino. Recién pintado y anunciado.',
                'compra' => ['precio_compra' => 118000,'itp_pct' => 10,'comision_agencia' => 0,'gasto_notaria' => 700,'gasto_registro' => 470,'gasto_hipoteca_pre_alquiler' => 260,'gasto_reforma_inicial' => 1800,'gasto_apertura_gestoria' => 420,'gasto_tasacion' => 360],
                'financiacion' => ['usa_financiacion' => true,'porcentaje_financiacion_sobre_precio' => 67.80,'importe_prestamo' => 80000,'tipo_financiacion' => 'hipoteca','cuota_mensual' => 430,'seguro_vida_anual' => 110,'interes_nominal_pct' => 3.90,'plazo_meses' => 300],
                'explotacion' => ['alquiler_bruto_mensual_estimado' => 700,'gasto_comunidad_anual' => 540,'gasto_ibi_basuras_anual' => 300,'seguro_hogar_anual' => 180,'seguro_impago_anual' => 210,'otros_gastos_anuales' => 350,'vacancia_pct' => 10],
            ],
            [
                'owner_id' => $admin->id,
                'referencia' => 'ELCHE-LOCAL-05',
                'direccion' => 'C/ Reina Victoria 31',
                'ciudad' => 'Elche',
                'provincia' => 'Alicante',
                'codigo_postal' => '03201',
                'tipo_inmueble' => 'local',
                'estado' => Inversion::ESTADO_ANALISIS,
                'superficie_util_m2' => 110,
                'notas' => 'Local en zona de paso. Caso de estudio para diversificar cartera.',
                'compra' => ['precio_compra' => 180000,'itp_pct' => 10,'comision_agencia' => 0,'gasto_notaria' => 900,'gasto_registro' => 580,'gasto_hipoteca_pre_alquiler' => 350,'gasto_reforma_inicial' => 3000,'gasto_apertura_gestoria' => 450,'gasto_tasacion' => 420],
                'financiacion' => ['usa_financiacion' => true,'porcentaje_financiacion_sobre_precio' => 55.56,'importe_prestamo' => 100000,'tipo_financiacion' => 'hipoteca','cuota_mensual' => 540,'seguro_vida_anual' => 140,'interes_nominal_pct' => 4.10,'plazo_meses' => 240],
                'explotacion' => ['alquiler_bruto_mensual_estimado' => 1100,'gasto_comunidad_anual' => 300,'gasto_ibi_basuras_anual' => 520,'seguro_hogar_anual' => 260,'seguro_impago_anual' => 0,'otros_gastos_anuales' => 780,'vacancia_pct' => 8],
            ],
            [
                'owner_id' => $admin->id,
                'referencia' => 'ALI-SANBLAS-06',
                'direccion' => 'C/ Foglietti 22, 3ºA',
                'ciudad' => 'Alicante',
                'provincia' => 'Alicante',
                'codigo_postal' => '03007',
                'tipo_inmueble' => 'piso',
                'estado' => Inversion::ESTADO_ALQUILADO,
                'superficie_util_m2' => 88,
                'notas' => 'Piso reformado parcialmente. Buen equilibrio entre caja y estabilidad.',
                'compra' => ['precio_compra' => 165000,'itp_pct' => 10,'comision_agencia' => 0,'gasto_notaria' => 820,'gasto_registro' => 540,'gasto_hipoteca_pre_alquiler' => 320,'gasto_reforma_inicial' => 4200,'gasto_apertura_gestoria' => 470,'gasto_tasacion' => 400],
                'financiacion' => ['usa_financiacion' => true,'porcentaje_financiacion_sobre_precio' => 72.73,'importe_prestamo' => 120000,'tipo_financiacion' => 'hipoteca','cuota_mensual' => 665,'seguro_vida_anual' => 155,'interes_nominal_pct' => 4.30,'plazo_meses' => 360],
                'explotacion' => ['alquiler_bruto_mensual_estimado' => 950,'gasto_comunidad_anual' => 600,'gasto_ibi_basuras_anual' => 410,'seguro_hogar_anual' => 220,'seguro_impago_anual' => 250,'otros_gastos_anuales' => 420,'vacancia_pct' => 3],
            ],
        ];

        foreach ($items as $fila) {
            $ownerId = (int) $fila['owner_id'];
            $compra = $fila['compra'];
            $financiacion = $fila['financiacion'];
            $explotacion = $fila['explotacion'];
            unset($fila['owner_id'], $fila['compra'], $fila['financiacion'], $fila['explotacion']);

            $inversion = Inversion::updateOrCreate(
                ['user_id' => $ownerId, 'referencia' => $fila['referencia']],
                array_merge($fila, ['user_id' => $ownerId])
            );

            $inversion->compra()->updateOrCreate(['inversion_id' => $inversion->id], $compra);
            $inversion->financiacion()->updateOrCreate(['inversion_id' => $inversion->id], $financiacion);
            $inversion->explotacion()->updateOrCreate(['inversion_id' => $inversion->id], $explotacion);
        }
    }
}
