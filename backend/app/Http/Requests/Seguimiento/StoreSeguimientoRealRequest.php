<?php
namespace App\Http\Requests\Seguimiento;
use Illuminate\Foundation\Http\FormRequest;

class StoreSeguimientoRealRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'periodo' => ['required', 'date'],
            'ingreso_alquiler_real' => ['nullable', 'numeric', 'min:0'],
            'otros_ingresos_reales' => ['nullable', 'numeric', 'min:0'],
            'gasto_comunidad_real' => ['nullable', 'numeric', 'min:0'],
            'gasto_ibi_basuras_real' => ['nullable', 'numeric', 'min:0'],
            'gasto_seguro_hogar_real' => ['nullable', 'numeric', 'min:0'],
            'gasto_seguro_impago_real' => ['nullable', 'numeric', 'min:0'],
            'cuota_hipoteca_real' => ['nullable', 'numeric', 'min:0'],
            'gasto_mantenimiento_real' => ['nullable', 'numeric', 'min:0'],
            'gasto_reforma_real' => ['nullable', 'numeric', 'min:0'],
            'otros_gastos_reales' => ['nullable', 'numeric', 'min:0'],
            'ocupado' => ['nullable', 'boolean'],
            'comentario' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
