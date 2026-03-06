import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  ReferenceLine,
} from "recharts";
import { inversionService } from "../services/inversionService";
import { formatoEuro, formatoPorcentaje } from "../utils/formato";
import { useNotificacion } from "../hooks/useNotificacion";

const FORM_SEG_INICIAL = {
  periodo: new Date().toISOString().slice(0, 7),
  ingreso_alquiler_real: "",
  otros_ingresos_reales: 0,
  gasto_comunidad_real: 0,
  gasto_ibi_basuras_real: 0,
  gasto_seguro_hogar_real: 0,
  gasto_seguro_impago_real: 0,
  cuota_hipoteca_real: 0,
  gasto_mantenimiento_real: 0,
  gasto_reforma_real: 0,
  otros_gastos_reales: 0,
  ocupado: true,
  comentario: "",
};

export function InversionDetallePagina() {
  const { id } = useParams();
  const { mostrar } = useNotificacion();
  const [detalle, setDetalle] = useState(null);
  const [error, setError] = useState("");
  const [guardandoSeguimiento, setGuardandoSeguimiento] = useState(false);
  const [formSeg, setFormSeg] = useState(FORM_SEG_INICIAL);
  const [seguimientoEditandoId, setSeguimientoEditandoId] = useState(null);

  useEffect(() => {
    cargar();
  }, [id]);

  async function cargar() {
    try {
      setError("");
      const res = await inversionService.detalle(id);
      setDetalle(res?.inversion || null);
    } catch (e) {
      setError(e.message || "No se pudo cargar el detalle");
    }
  }

  function cambiarSeg(e) {
    const { name, value, type, checked } = e.target;
    setFormSeg((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  function numero(v) {
    if (v === "" || v === null || v === undefined) return 0;
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function editarSeguimientoExistente(s) {
    setSeguimientoEditandoId(s.id);
    setFormSeg({
      periodo: String(s.periodo || "").slice(0, 7),
      ingreso_alquiler_real: Number(s.ingreso_alquiler_real || 0),
      otros_ingresos_reales: Number(s.otros_ingresos_reales || 0),
      gasto_comunidad_real: Number(s.gasto_comunidad_real || 0),
      gasto_ibi_basuras_real: Number(s.gasto_ibi_basuras_real || 0),
      gasto_seguro_hogar_real: Number(s.gasto_seguro_hogar_real || 0),
      gasto_seguro_impago_real: Number(s.gasto_seguro_impago_real || 0),
      cuota_hipoteca_real: Number(s.cuota_hipoteca_real || 0),
      gasto_mantenimiento_real: Number(s.gasto_mantenimiento_real || 0),
      gasto_reforma_real: Number(s.gasto_reforma_real || 0),
      otros_gastos_reales: Number(s.otros_gastos_reales || 0),
      ocupado: Boolean(s.ocupado),
      comentario: s.comentario || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function guardarSeguimiento(e) {
    e.preventDefault();
    setGuardandoSeguimiento(true);
    try {
      await inversionService.guardarSeguimiento(id, {
        ...formSeg,
        periodo: `${formSeg.periodo}-01`,
        ingreso_alquiler_real: numero(formSeg.ingreso_alquiler_real),
        otros_ingresos_reales: numero(formSeg.otros_ingresos_reales),
        gasto_comunidad_real: numero(formSeg.gasto_comunidad_real),
        gasto_ibi_basuras_real: numero(formSeg.gasto_ibi_basuras_real),
        gasto_seguro_hogar_real: numero(formSeg.gasto_seguro_hogar_real),
        gasto_seguro_impago_real: numero(formSeg.gasto_seguro_impago_real),
        cuota_hipoteca_real: numero(formSeg.cuota_hipoteca_real),
        gasto_mantenimiento_real: numero(formSeg.gasto_mantenimiento_real),
        gasto_reforma_real: numero(formSeg.gasto_reforma_real),
        otros_gastos_reales: numero(formSeg.otros_gastos_reales),
        ocupado: Boolean(formSeg.ocupado),
      });
      mostrar(seguimientoEditandoId ? "Seguimiento actualizado" : "Seguimiento guardado");
      setSeguimientoEditandoId(null);
      setFormSeg((prev) => ({ ...FORM_SEG_INICIAL, periodo: prev.periodo }));
      await cargar();
    } catch (e2) {
      mostrar(e2.message || "No se pudo guardar el seguimiento");
    } finally {
      setGuardandoSeguimiento(false);
    }
  }

  const r = detalle?.resumen_excel || {};
  const compra = detalle?.analisis_compra || {};
  const fin = detalle?.analisis_financiacion || {};
  const exp = detalle?.analisis_explotacion || {};
  const seguimientos = useMemo(() => [...(detalle?.seguimientos || [])].sort((a, b) => a.periodo.localeCompare(b.periodo)), [detalle]);

  const graficaSeguimiento = useMemo(() => seguimientos.map((s) => ({
    etiqueta: `${s.periodo.slice(5,7)}/${s.periodo.slice(0,4)}`,
    ingresos: Number(s.ingresos_totales_mes || 0),
    gastos: Number(s.gastos_totales_mes || 0),
    flujo: Number(s.flujo_neto_mes || 0),
    objetivo: Number(s.objetivo_neto_mensual || 0),
    desviacion: Number(s.desviacion_vs_objetivo_neto || 0),
  })), [seguimientos]);

  const resumenReal = useMemo(() => {
    const totalIngresos = seguimientos.reduce((acc, s) => acc + Number(s.ingresos_totales_mes || 0), 0);
    const totalGastos = seguimientos.reduce((acc, s) => acc + Number(s.gastos_totales_mes || 0), 0);
    const totalFlujo = seguimientos.reduce((acc, s) => acc + Number(s.flujo_neto_mes || 0), 0);
    const totalDesv = seguimientos.reduce((acc, s) => acc + Number(s.desviacion_vs_objetivo_neto || 0), 0);
    const meses = seguimientos.length;
    return {
      meses,
      totalIngresos,
      totalGastos,
      totalFlujo,
      desviacionAcumulada: totalDesv,
      desviacionMedia: meses > 0 ? totalDesv / meses : 0,
    };
  }, [seguimientos]);

  if (error) return <div className="card-glass p-4 text-red-300">Error: {error}</div>;
  if (!detalle) return <div className="card-glass p-4 text-slate-300">Cargando detalle...</div>;

  return (
    <div className="space-y-4">
      <section className="card-glass p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Ficha de inmueble</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">{detalle.referencia}</h1>
            <p className="mt-1 text-sm text-slate-300">{detalle.ciudad} · {detalle.tipo_inmueble} · {detalle.estado}</p>
            <p className="text-sm text-slate-500">{detalle.direccion || "Sin dirección"}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 min-w-[280px]">
            <MiniKpi titulo="Precio total compra" valor={formatoEuro(r.precio_total_compra)} />
            <MiniKpi titulo="Capital propio" valor={formatoEuro(r.capital_propio_estimado)} />
            <MiniKpi titulo="Caja neta mensual objetivo" valor={formatoEuro(r.alquiler_neto_objetivo_mensual)} />
            <MiniKpi titulo="Rentabilidad neta" valor={formatoPorcentaje(r.rentabilidad_neta_pct)} />
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="card-glass p-4 xl:col-span-2">
          <Cabecera titulo="Seguimiento mensual real" descripcion="Compara la realidad con el objetivo neto mensual para actuar a tiempo." />
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={graficaSeguimiento}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="etiqueta" stroke="rgba(148,163,184,0.8)" tick={{ fontSize: 12 }} />
                <YAxis stroke="rgba(148,163,184,0.8)" tick={{ fontSize: 12 }} />
                <Tooltip content={<TooltipMoneda />} />
                <Legend />
                <Line type="monotone" dataKey="flujo" name="Flujo neto real" stroke="#22c55e" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="objetivo" name="Objetivo neto" stroke="#38bdf8" strokeWidth={2} dot={false} />
                <ReferenceLine y={0} stroke="rgba(248,113,113,0.5)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-glass p-4">
          <Cabecera titulo="Resumen real cargado" descripcion="Lo que ya sabes por datos reales, no por estimación." />
          <div className="mt-3 space-y-2">
            <MiniKpi titulo="Meses cargados" valor={resumenReal.meses} />
            <MiniKpi titulo="Flujo neto acumulado" valor={formatoEuro(resumenReal.totalFlujo)} />
            <MiniKpi titulo="Desviación acumulada" valor={formatoEuro(resumenReal.desviacionAcumulada)} />
            <MiniKpi titulo="Desviación media" valor={formatoEuro(resumenReal.desviacionMedia)} />
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="card-glass p-4">
          <Cabecera titulo="Estructura estimada anual" descripcion="Qué explica la rentabilidad del inmueble según tu hipótesis actual." />
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { concepto: "Ingreso efectivo", valor: Number(r.ingresos_efectivos_anual || 0) },
                  { concepto: "Gastos sin hipoteca", valor: -Number(r.gastos_anuales_no_hipoteca || 0) },
                  { concepto: "Cuota hipoteca", valor: -(Number(fin.cuota_mensual || 0) * 12) },
                  { concepto: "Caja anual", valor: Number(r.cashflow_anual_estimado || 0) },
                ]}
              >
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="concepto" stroke="rgba(148,163,184,0.8)" tick={{ fontSize: 12 }} />
                <YAxis stroke="rgba(148,163,184,0.8)" tick={{ fontSize: 12 }} />
                <Tooltip content={<TooltipMoneda />} />
                <Bar dataKey="valor" radius={[4, 4, 0, 0]}>
                  {[0, 1, 2, 3].map((i) => <Cell key={i} fill={["#22c55e", "#f59e0b", "#f97316", "#38bdf8"][i % 4]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-glass p-4 space-y-4">
          <Cabecera titulo="Cálculos del Excel (resumen útil)" descripcion="Solo métricas con intención: entrada, caja, rentabilidad y recuperación." />
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Dato label="ITP €" valor={formatoEuro(r.itp_euros)} />
            <Dato label="Gastos compra extras" valor={formatoEuro(r.gastos_compra_extras)} />
            <Dato label="Préstamo" valor={formatoEuro(r.importe_prestamo)} />
            <Dato label="Cuota mensual" valor={formatoEuro(r.cuota_mensual)} />
            <Dato label="Alquiler bruto mensual" valor={formatoEuro(r.alquiler_bruto_mensual_estimado)} />
            <Dato label="Vacancia" valor={formatoPorcentaje(r.vacancia_pct)} />
            <Dato label="NOI estimado" valor={formatoEuro(r.noi_estimado)} />
            <Dato label="Caja anual estimada" valor={formatoEuro(r.cashflow_anual_estimado)} />
            <Dato label="Rentabilidad bruta" valor={formatoPorcentaje(r.rentabilidad_bruta_pct)} />
            <Dato label="ROE estimado" valor={formatoPorcentaje(r.roe_estimado_pct)} />
            <Dato label="Meses recuperación" valor={r.meses_recuperacion ?? "-"} />
            <Dato label="Años recuperación" valor={r.anios_recuperacion ?? "-"} />
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="card-glass p-4">
          <Cabecera titulo={seguimientoEditandoId ? "Editar seguimiento mensual" : "Registrar seguimiento mensual"} descripcion={seguimientoEditandoId ? "Estás editando un mes ya guardado. Al guardar, se actualizará ese periodo." : "Cada mes, registra ingresos y gastos para comparar con tu objetivo neto."} />
          <form onSubmit={guardarSeguimiento} className="mt-3 space-y-3">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              <Campo label="Periodo (mes)"><input type="month" name="periodo" value={formSeg.periodo} onChange={cambiarSeg} className="input-base" required /></Campo>
              <Campo label="Ingreso alquiler real"><input type="number" step="0.01" min="0" name="ingreso_alquiler_real" value={formSeg.ingreso_alquiler_real} onChange={cambiarSeg} className="input-base" required /></Campo>
              <Campo label="Otros ingresos"><input type="number" step="0.01" min="0" name="otros_ingresos_reales" value={formSeg.otros_ingresos_reales} onChange={cambiarSeg} className="input-base" /></Campo>
              <Campo label="Comunidad"><input type="number" step="0.01" min="0" name="gasto_comunidad_real" value={formSeg.gasto_comunidad_real} onChange={cambiarSeg} className="input-base" /></Campo>
              <Campo label="IBI + basuras"><input type="number" step="0.01" min="0" name="gasto_ibi_basuras_real" value={formSeg.gasto_ibi_basuras_real} onChange={cambiarSeg} className="input-base" /></Campo>
              <Campo label="Seguro hogar"><input type="number" step="0.01" min="0" name="gasto_seguro_hogar_real" value={formSeg.gasto_seguro_hogar_real} onChange={cambiarSeg} className="input-base" /></Campo>
              <Campo label="Seguro impago"><input type="number" step="0.01" min="0" name="gasto_seguro_impago_real" value={formSeg.gasto_seguro_impago_real} onChange={cambiarSeg} className="input-base" /></Campo>
              <Campo label="Cuota hipoteca"><input type="number" step="0.01" min="0" name="cuota_hipoteca_real" value={formSeg.cuota_hipoteca_real} onChange={cambiarSeg} className="input-base" /></Campo>
              <Campo label="Mantenimiento"><input type="number" step="0.01" min="0" name="gasto_mantenimiento_real" value={formSeg.gasto_mantenimiento_real} onChange={cambiarSeg} className="input-base" /></Campo>
              <Campo label="Reforma / Capex"><input type="number" step="0.01" min="0" name="gasto_reforma_real" value={formSeg.gasto_reforma_real} onChange={cambiarSeg} className="input-base" /></Campo>
              <Campo label="Otros gastos"><input type="number" step="0.01" min="0" name="otros_gastos_reales" value={formSeg.otros_gastos_reales} onChange={cambiarSeg} className="input-base" /></Campo>
              <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 self-end">
                <input type="checkbox" name="ocupado" checked={formSeg.ocupado} onChange={cambiarSeg} /> Mes ocupado
              </label>
            </div>
            <Campo label="Comentario"><textarea name="comentario" value={formSeg.comentario} onChange={cambiarSeg} rows="2" className="input-base" /></Campo>
            <div className="flex justify-end gap-2">
              {seguimientoEditandoId && (
                <button
                  type="button"
                  onClick={() => {
                    setSeguimientoEditandoId(null);
                    setFormSeg((prev) => ({ ...FORM_SEG_INICIAL, periodo: prev.periodo }));
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200"
                >
                  Cancelar edición
                </button>
              )}
              <button type="submit" disabled={guardandoSeguimiento} className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950 disabled:opacity-50">
                {guardandoSeguimiento ? "Guardando..." : seguimientoEditandoId ? "Actualizar seguimiento" : "Guardar seguimiento"}
              </button>
            </div>
          </form>
        </div>

        <div className="card-glass p-4">
          <Cabecera titulo="Histórico de seguimientos" descripcion="Últimos meses registrados, con foco en caja y desviación." />
          <div className="mt-3 max-h-[540px] overflow-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/5 text-slate-300 sticky top-0">
                <tr>
                  <Th>Periodo</Th>
                  <Th>Ingresos</Th>
                  <Th>Gastos</Th>
                  <Th>Flujo neto</Th>
                  <Th>Objetivo</Th>
                  <Th>Desviación</Th>
                  <Th>Acción</Th>
                </tr>
              </thead>
              <tbody>
                {seguimientos.length === 0 ? (
                  <tr><td colSpan="7" className="px-3 py-5 text-center text-slate-400">Todavía no hay seguimientos cargados.</td></tr>
                ) : seguimientos.slice().reverse().map((s) => (
                  <tr key={`${s.id}-${s.periodo}`} className="border-t border-white/5">
                    <Td>{s.periodo}</Td>
                    <Td>{formatoEuro(s.ingresos_totales_mes)}</Td>
                    <Td>{formatoEuro(s.gastos_totales_mes)}</Td>
                    <Td>{formatoEuro(s.flujo_neto_mes)}</Td>
                    <Td>{formatoEuro(s.objetivo_neto_mensual)}</Td>
                    <Td className={Number(s.desviacion_vs_objetivo_neto) < 0 ? "text-red-300" : "text-emerald-300"}>{formatoEuro(s.desviacion_vs_objetivo_neto)}</Td>
                    <Td>
                      <button
                        type="button"
                        onClick={() => editarSeguimientoExistente(s)}
                        className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-200 hover:bg-white/10"
                      >
                        Editar
                      </button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="card-glass p-4">
        <Cabecera titulo="Ficha técnica y parámetros" descripcion="Bloques de datos base (compra / financiación / explotación) con el mismo criterio del Excel." />
        <div className="mt-3 grid gap-4 xl:grid-cols-3 text-sm">
          <BloqueDatos titulo="Compra" datos={[
            ["Precio compra", formatoEuro(compra.precio_compra)],
            ["ITP %", formatoPorcentaje(compra.itp_pct)],
            ["Comisión agencia", formatoEuro(compra.comision_agencia)],
            ["Notaría", formatoEuro(compra.gasto_notaria)],
            ["Registro", formatoEuro(compra.gasto_registro)],
            ["Hipoteca pre-alquiler", formatoEuro(compra.gasto_hipoteca_pre_alquiler)],
            ["Reforma inicial", formatoEuro(compra.gasto_reforma_inicial)],
            ["Apertura/Gestoría", formatoEuro(compra.gasto_apertura_gestoria)],
            ["Tasación", formatoEuro(compra.gasto_tasacion)],
          ]} />
          <BloqueDatos titulo="Financiación" datos={[
            ["Usa financiación", fin.usa_financiacion ? "Sí" : "No"],
            ["Tipo", fin.tipo_financiacion || "-"],
            ["% financiación", fin.porcentaje_financiacion_sobre_precio != null ? formatoPorcentaje(fin.porcentaje_financiacion_sobre_precio) : "-"],
            ["Importe préstamo", formatoEuro(fin.importe_prestamo)],
            ["Cuota mensual", formatoEuro(fin.cuota_mensual)],
            ["Seguro vida anual", formatoEuro(fin.seguro_vida_anual)],
            ["Interés nominal", fin.interes_nominal_pct != null ? formatoPorcentaje(fin.interes_nominal_pct) : "-"],
            ["Plazo meses", fin.plazo_meses ?? "-"],
          ]} />
          <BloqueDatos titulo="Explotación" datos={[
            ["Alquiler bruto mensual", formatoEuro(exp.alquiler_bruto_mensual_estimado)],
            ["Comunidad anual", formatoEuro(exp.gasto_comunidad_anual)],
            ["IBI + basuras anual", formatoEuro(exp.gasto_ibi_basuras_anual)],
            ["Seguro hogar anual", formatoEuro(exp.seguro_hogar_anual)],
            ["Seguro impago anual", formatoEuro(exp.seguro_impago_anual)],
            ["Otros gastos anuales", formatoEuro(exp.otros_gastos_anuales)],
            ["Vacancia %", formatoPorcentaje(exp.vacancia_pct)],
          ]} />
        </div>
      </section>
    </div>
  );
}

function Cabecera({ titulo, descripcion }) {
  return (
    <div>
      <h2 className="font-semibold text-white">{titulo}</h2>
      <p className="text-sm text-slate-400">{descripcion}</p>
    </div>
  );
}
function MiniKpi({ titulo, valor }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <p className="text-[11px] uppercase tracking-wide text-slate-400">{titulo}</p>
      <p className="mt-1 text-sm font-semibold text-white">{valor}</p>
    </div>
  );
}
function Dato({ label, valor }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-white">{valor}</p>
    </div>
  );
}
function Campo({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">{label}</span>
      {children}
    </label>
  );
}
function Th({ children }) { return <th className="px-3 py-2 text-left text-xs uppercase tracking-wide">{children}</th>; }
function Td({ children, className = "" }) { return <td className={`px-3 py-2 text-slate-200 ${className}`}>{children}</td>; }
function TooltipMoneda({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-slate-950/95 p-3 text-xs shadow-xl">
      <p className="mb-2 text-slate-300">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center justify-between gap-3">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="text-white">{formatoEuro(p.value)}</span>
        </p>
      ))}
    </div>
  );
}
function BloqueDatos({ titulo, datos }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <h3 className="mb-2 font-medium text-white">{titulo}</h3>
      <div className="space-y-2">
        {datos.map(([label, valor]) => (
          <div key={label} className="flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-400">{label}</span>
            <span className="text-white text-right">{valor}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
