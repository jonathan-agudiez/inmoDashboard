<?php

namespace App\Services;

use App\Models\Inversion;

class InversionCalculadoraService
{
    public function resumen(Inversion $i): array
    {
        $i->loadMissing(['compra','financiacion','explotacion']);
        $c = $i->compra;
        $f = $i->financiacion;
        $e = $i->explotacion;

        $precioCompra = (float) ($c->precio_compra ?? 0);
        $itpPct = (float) ($c->itp_pct ?? 0);
        $itpEuros = $precioCompra * ($itpPct / 100);

        $gastosCompraExtras = (float) ($c->comision_agencia ?? 0)
            + (float) ($c->gasto_notaria ?? 0)
            + (float) ($c->gasto_registro ?? 0)
            + (float) ($c->gasto_hipoteca_pre_alquiler ?? 0)
            + (float) ($c->gasto_reforma_inicial ?? 0)
            + (float) ($c->gasto_apertura_gestoria ?? 0)
            + (float) ($c->gasto_tasacion ?? 0);

        $precioTotalCompra = $precioCompra + $itpEuros + $gastosCompraExtras;

        $usaFin = (bool) ($f->usa_financiacion ?? false);
        $importePrestamo = 0.0;
        if ($usaFin) {
            $importeInformado = (float) ($f->importe_prestamo ?? 0);
            if ($importeInformado > 0) {
                $importePrestamo = $importeInformado;
            } else {
                $importePrestamo = $precioCompra * ((float) ($f->porcentaje_financiacion_sobre_precio ?? 0) / 100);
            }
        }

        $capitalPropio = max(0, $precioTotalCompra - $importePrestamo);

        $alquilerBrutoMensual = (float) ($e->alquiler_bruto_mensual_estimado ?? 0);
        $alquilerBrutoAnual = $alquilerBrutoMensual * 12;
        $vacanciaPct = (float) ($e->vacancia_pct ?? 0);
        $vacanciaEuros = $alquilerBrutoAnual * ($vacanciaPct / 100);
        $ingresosEfectivosAnual = $alquilerBrutoAnual - $vacanciaEuros;

        $gastosNoHipoteca = (float) ($e->gasto_comunidad_anual ?? 0)
            + (float) ($e->gasto_ibi_basuras_anual ?? 0)
            + (float) ($e->seguro_hogar_anual ?? 0)
            + (float) ($e->seguro_impago_anual ?? 0)
            + (float) ($e->otros_gastos_anuales ?? 0)
            + (float) ($f->seguro_vida_anual ?? 0);

        $cuotaHipotecaAnual = ((float) ($f->cuota_mensual ?? 0)) * 12;
        $gastosAnualesTotal = $gastosNoHipoteca + $cuotaHipotecaAnual;

        $noi = $ingresosEfectivosAnual - $gastosNoHipoteca;
        $cashflowAnual = $ingresosEfectivosAnual - $gastosAnualesTotal;
        $alquilerNetoMensual = $cashflowAnual / 12;

        $rentBruta = $precioTotalCompra > 0 ? ($alquilerBrutoAnual / $precioTotalCompra) * 100 : 0;
        $rentNeta = $precioTotalCompra > 0 ? ($cashflowAnual / $precioTotalCompra) * 100 : 0;
        $roe = $capitalPropio > 0 ? ($cashflowAnual / $capitalPropio) * 100 : 0;
        $mesesRecuperacion = $alquilerNetoMensual > 0 ? ($capitalPropio / $alquilerNetoMensual) : null;
        $aniosRecuperacion = $mesesRecuperacion !== null ? ($mesesRecuperacion / 12) : null;

        return [
            'precio_compra' => $this->r2($precioCompra),
            'itp_pct' => $this->r2($itpPct),
            'itp_euros' => $this->r2($itpEuros),
            'gastos_compra_extras' => $this->r2($gastosCompraExtras),
            'precio_total_compra' => $this->r2($precioTotalCompra),

            'usa_financiacion' => $usaFin,
            'porcentaje_financiacion_sobre_precio' => $this->r2((float) ($f->porcentaje_financiacion_sobre_precio ?? 0)),
            'importe_prestamo' => $this->r2($importePrestamo),
            'cuota_mensual' => $this->r2((float) ($f->cuota_mensual ?? 0)),
            'interes_nominal_pct' => $this->r2((float) ($f->interes_nominal_pct ?? 0)),
            'capital_propio_estimado' => $this->r2($capitalPropio),

            'alquiler_bruto_mensual_estimado' => $this->r2($alquilerBrutoMensual),
            'alquiler_bruto_anual' => $this->r2($alquilerBrutoAnual),
            'vacancia_pct' => $this->r2($vacanciaPct),
            'vacancia_euros_anual' => $this->r2($vacanciaEuros),
            'ingresos_efectivos_anual' => $this->r2($ingresosEfectivosAnual),

            'gastos_anuales_no_hipoteca' => $this->r2($gastosNoHipoteca),
            'gastos_anuales_estimados_total' => $this->r2($gastosAnualesTotal),
            'noi_estimado' => $this->r2($noi),
            'cashflow_anual_estimado' => $this->r2($cashflowAnual),
            'alquiler_neto_objetivo_mensual' => $this->r2($alquilerNetoMensual),

            'rentabilidad_bruta_pct' => $this->r2($rentBruta),
            'rentabilidad_neta_pct' => $this->r2($rentNeta),
            'roe_estimado_pct' => $this->r2($roe),
            'ley_120' => $this->r2($alquilerBrutoMensual * 120),
            'meses_recuperacion' => $mesesRecuperacion === null ? null : $this->r2($mesesRecuperacion),
            'anios_recuperacion' => $aniosRecuperacion === null ? null : $this->r2($aniosRecuperacion),
        ];
    }

    public function calcularObjetivoMensualNeto(Inversion $i): float
    {
        return (float) ($this->resumen($i)['alquiler_neto_objetivo_mensual'] ?? 0);
    }

    public function r2($v): float
    {
        return round((float) ($v ?? 0), 2);
    }
}
