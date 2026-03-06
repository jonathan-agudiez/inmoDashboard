<?php
namespace App\Http\Requests\Inversion;
use Illuminate\Foundation\Http\FormRequest;

class StoreInversionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'referencia' => ['required', 'string', 'max:20'],
            'direccion' => ['nullable', 'string', 'max:180'],
            'ciudad' => ['required', 'string', 'max:100'],
            'provincia' => ['nullable', 'string', 'max:100'],
            'codigo_postal' => ['nullable', 'string', 'max:12'],
            'tipo_inmueble' => ['required', 'string', 'max:40'],
            'estado' => ['nullable', 'in:analisis,alquilado,vacio,vendido,descartado'],
            'superficie_util_m2' => ['nullable', 'integer', 'min:1', 'max:5000'],
            'notas' => ['nullable', 'string'],

            'precio_compra' => ['required', 'numeric', 'min:0'],
            'itp_pct' => ['nullable', 'numeric', 'min:0', 'max:30'],
            'comision_agencia' => ['nullable', 'numeric', 'min:0'],
            'gasto_notaria' => ['nullable', 'numeric', 'min:0'],
            'gasto_registro' => ['nullable', 'numeric', 'min:0'],
            'gasto_hipoteca_pre_alquiler' => ['nullable', 'numeric', 'min:0'],
            'gasto_reforma_inicial' => ['nullable', 'numeric', 'min:0'],
            'gasto_apertura_gestoria' => ['nullable', 'numeric', 'min:0'],
            'gasto_tasacion' => ['nullable', 'numeric', 'min:0'],

            'usa_financiacion' => ['nullable', 'boolean'],
            'porcentaje_financiacion_sobre_precio' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'importe_prestamo' => ['nullable', 'numeric', 'min:0'],
            'tipo_financiacion' => ['nullable', 'in:hipoteca,prestamo,mixto'],
            'cuota_mensual' => ['nullable', 'numeric', 'min:0'],
            'seguro_vida_anual' => ['nullable', 'numeric', 'min:0'],
            'interes_nominal_pct' => ['nullable', 'numeric', 'min:0', 'max:50'],
            'plazo_meses' => ['nullable', 'integer', 'min:1', 'max:600'],

            'alquiler_bruto_mensual_estimado' => ['required', 'numeric', 'min:0'],
            'gasto_comunidad_anual' => ['nullable', 'numeric', 'min:0'],
            'gasto_ibi_basuras_anual' => ['nullable', 'numeric', 'min:0'],
            'seguro_hogar_anual' => ['nullable', 'numeric', 'min:0'],
            'seguro_impago_anual' => ['nullable', 'numeric', 'min:0'],
            'otros_gastos_anuales' => ['nullable', 'numeric', 'min:0'],
            'vacancia_pct' => ['nullable', 'numeric', 'min:0', 'max:100'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $usaFin = filter_var($this->input('usa_financiacion', false), FILTER_VALIDATE_BOOL);
            if (!$usaFin) {
                return;
            }

            $tieneImporte = $this->filled('importe_prestamo') && (float) $this->input('importe_prestamo') > 0;
            $tienePct = $this->filled('porcentaje_financiacion_sobre_precio') && (float) $this->input('porcentaje_financiacion_sobre_precio') > 0;

            if (!$tieneImporte && !$tienePct) {
                $validator->errors()->add('importe_prestamo', 'Si usa financiación, indica importe_prestamo o porcentaje_financiacion_sobre_precio.');
            }
        });
    }
}
