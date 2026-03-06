import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  ComposedChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { CardKpi } from "../components/ui/CardKpi";
import { dashboardService } from "../services/dashboardService";
import { formatoEuro, formatoPorcentaje } from "../utils/formato";

const COLORES = ["#22c55e", "#06b6d4", "#f59e0b", "#64748b", "#ef4444"];

export function DashboardPagina() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    try {
      setError("");
      const res = await dashboardService.resumen();
      setData(res?.dashboard || null);
    } catch (e) {
      setError(e.message || "No se pudo cargar el dashboard");
    }
  }

  const resumen = data || {};
  const k = resumen.kpis_principales || {};
  const cartera = k.cartera || {};
  const pipeline = k.pipeline_compra || {};
  const seguimiento = k.seguimiento_real || {};
  const alertas = resumen.alertas || {};
  const graficas = resumen.graficas || {};
  const tablas = resumen.tablas || {};

  const heroKpis = useMemo(() => [
    { titulo: "Caja neta mensual cartera", valor: cartera.caja_neta_mensual_cartera, tipo: "euro" },
    { titulo: "Capital propio comprometido", valor: cartera.capital_propio_comprometido, tipo: "euro" },
    { titulo: "Rentabilidad neta media", valor: cartera.rentabilidad_neta_media_pct, tipo: "porcentaje" },
    { titulo: "Meses recuperación media", valor: cartera.meses_recuperacion_media },
  ], [cartera]);

  const prioridadCards = [
    {
      titulo: "Inmuebles con caja negativa",
      valor: alertas.inmuebles_con_caja_negativa || 0,
      descripcion: "Revisar alquiler, gastos o financiación.",
      tono: (alertas.inmuebles_con_caja_negativa || 0) > 0 ? "rojo" : "verde",
    },
    {
      titulo: "Inmuebles sin seguimiento",
      valor: alertas.inmuebles_sin_seguimiento || 0,
      descripcion: "Sin datos reales no puedes tomar decisiones.",
      tono: (alertas.inmuebles_sin_seguimiento || 0) > 0 ? "ambar" : "verde",
    },
    {
      titulo: "Inmuebles vacíos",
      valor: alertas.inmuebles_vacios || 0,
      descripcion: "Prioridad comercial para recuperar caja.",
      tono: (alertas.inmuebles_vacios || 0) > 0 ? "ambar" : "verde",
    },
  ];

  if (error) return <div className="card-glass p-4 text-red-300">Error: {error}</div>;
  if (!data) return <div className="card-glass p-4 text-slate-300">Cargando dashboard...</div>;

  return (
    <div className="space-y-4">
      <section className="card-glass p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Panel de control del propietario</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">Lo importante arriba: caja, capital y decisiones</h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-300">
              Este dashboard prioriza lo que necesitas para gestionar una cartera de alquileres y decidir nuevas compras:
              caja neta, capital propio, rentabilidad, seguimiento real y alertas accionables.
            </p>
          </div>
          <div className="grid min-w-[260px] grid-cols-2 gap-2 text-sm">
            <MiniDato label="Cartera activa" valor={cartera.inmuebles_cartera} />
            <MiniDato label="En análisis" valor={pipeline.inmuebles_en_analisis} />
            <MiniDato label="Seguimientos" valor={seguimiento.seguimientos_cargados} />
            <MiniDato label="Con seguimiento" valor={seguimiento.inmuebles_con_seguimiento} />
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {heroKpis.map((item) => (
          <CardKpi key={item.titulo} titulo={item.titulo} valor={item.valor} tipo={item.tipo} />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="card-glass p-4 xl:col-span-2">
          <Cabecera titulo="Seguimiento real vs objetivo" descripcion="Últimos registros mensuales: ingresos, gastos y desviación neta respecto al objetivo." />
          <div className="h-72 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={graficas.tendencia_seguimiento || []}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="etiqueta" stroke="rgba(148,163,184,0.8)" tick={{ fontSize: 12 }} />
                <YAxis stroke="rgba(148,163,184,0.8)" tick={{ fontSize: 12 }} />
                <Tooltip content={<TooltipMoneda />} />
                <Legend />
                <Bar dataKey="ingresos_totales_mes" name="Ingresos" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gastos_totales_mes" name="Gastos" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="desviacion_vs_objetivo_neto" name="Desviación vs objetivo" stroke="#38bdf8" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-glass p-4">
          <Cabecera titulo="Alertas de gestión" descripcion="Datos que exigen una acción inmediata o una revisión." />
          <div className="mt-3 space-y-3">
            {prioridadCards.map((a) => (
              <AlertaCard key={a.titulo} {...a} />
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="card-glass p-4">
          <Cabecera titulo="Embudo de pipeline" descripcion="Qué parte del trabajo de análisis se convierte en oportunidades." />
          <div className="mt-3 space-y-3">
            {(graficas.pipeline_embudo || []).map((fila, index, arr) => {
              const max = Math.max(1, ...arr.map((x) => Number(x.total || 0)));
              const ancho = Math.max(6, Math.round((Number(fila.total || 0) / max) * 100));
              return (
                <div key={`${fila.etiqueta}-${index}`}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-slate-300">{fila.etiqueta}</span>
                    <span className="text-white">{fila.total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5">
                    <div className="h-2 rounded-full bg-cyan-400" style={{ width: `${ancho}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <MiniDato label="Recomendables ≥6%" valor={pipeline.casos_recomendables_6pct} />
            <MiniDato label="A revisar <4%" valor={pipeline.casos_a_revisar_menos_4pct} />
            <MiniDato label="Capital potencial" valor={formatoEuro(pipeline.capital_potencial_recomendable)} className="col-span-2" />
          </div>
        </div>

        <div className="card-glass p-4">
          <Cabecera titulo="Distribución por estado" descripcion="Foto rápida del punto en el que está cada inmueble/caso." />
          <div className="mt-2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={graficas.distribucion_estados || []} dataKey="total" nameKey="estado" innerRadius={50} outerRadius={78} paddingAngle={2}>
                  {(graficas.distribucion_estados || []).map((_, i) => (
                    <Cell key={i} fill={COLORES[i % COLORES.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid gap-2 text-sm">
            {(graficas.distribucion_estados || []).map((fila, i) => (
              <div key={`${fila.estado}-${i}`} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORES[i % COLORES.length] }} />
                  <span className="text-slate-200">{fila.estado}</span>
                </div>
                <span className="text-white">{fila.total}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-glass p-4">
          <Cabecera titulo="Ranking por rentabilidad" descripcion="Top inmuebles/casos con mejor rentabilidad neta estimada." />
          <div className="mt-3 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(graficas.ranking_rentabilidad || []).slice(0, 6)} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis type="number" stroke="rgba(148,163,184,0.8)" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="etiqueta" width={130} stroke="rgba(148,163,184,0.8)" tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => `${Number(v || 0).toFixed(2)} %`} />
                <Bar dataKey="rentabilidad_neta_pct" name="Rentabilidad neta %" fill="#22c55e" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="card-glass p-4">
          <Cabecera titulo="Prioridades de trabajo" descripcion="Qué revisar primero para mejorar caja, control y calidad de decisión." />
          <div className="mt-3 space-y-2">
            {(tablas.prioridades || []).length === 0 ? (
              <p className="rounded-xl border border-emerald-300/20 bg-emerald-400/10 p-3 text-sm text-emerald-200">No hay prioridades críticas ahora mismo. Buen trabajo.</p>
            ) : (
              (tablas.prioridades || []).map((fila) => (
                <div key={fila.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-white">{fila.referencia}</p>
                      <p className="text-xs text-slate-400">{fila.ciudad} · {fila.estado}</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs border ${fila.prioridad === "alta" ? "border-red-300/30 bg-red-400/10 text-red-200" : "border-amber-300/30 bg-amber-400/10 text-amber-200"}`}>
                      {fila.prioridad}
                    </span>
                  </div>
                  <ul className="mt-2 list-disc pl-5 text-sm text-slate-300">
                    {(fila.motivos || []).map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <MiniDato label="Caja anual" valor={formatoEuro(fila.cashflow_anual_estimado)} compact />
                    <MiniDato label="Rent. neta" valor={formatoPorcentaje(fila.rentabilidad_neta_pct)} compact />
                  </div>
                  <div className="mt-2">
                    <Link to={`/inversiones/${fila.id}`} className="text-sm text-cyan-300 hover:text-cyan-200">Ver inmueble →</Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-glass p-4">
          <Cabecera titulo="Últimos inmuebles actualizados" descripcion="Acceso rápido para continuar análisis o seguimiento." />
          <div className="mt-3 space-y-2">
            {(tablas.ultimas_actualizadas || []).map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <div>
                  <p className="text-sm font-medium text-white">{inv.referencia}</p>
                  <p className="text-xs text-slate-400">{inv.ciudad} · {inv.estado}</p>
                </div>
                <Link to={`/inversiones/${inv.id}`} className="text-sm text-cyan-300 hover:text-cyan-200">Abrir</Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Cabecera({ titulo, descripcion }) {
  return (
    <div>
      <h2 className="text-white font-semibold">{titulo}</h2>
      <p className="text-sm text-slate-400">{descripcion}</p>
    </div>
  );
}

function MiniDato({ label, valor, compact = false, className = "" }) {
  return (
    <div className={`rounded-lg border border-white/10 bg-white/5 px-3 ${compact ? "py-2" : "py-3"} ${className}`}>
      <p className="text-[11px] uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`text-white ${compact ? "text-sm" : "text-base"}`}>{valor ?? 0}</p>
    </div>
  );
}

function AlertaCard({ titulo, valor, descripcion, tono }) {
  const estilos = {
    rojo: "border-red-300/20 bg-red-400/10 text-red-200",
    ambar: "border-amber-300/20 bg-amber-400/10 text-amber-200",
    verde: "border-emerald-300/20 bg-emerald-400/10 text-emerald-200",
  };
  return (
    <div className={`rounded-xl border p-3 ${estilos[tono] || estilos.ambar}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{titulo}</p>
        <p className="text-2xl font-semibold">{valor}</p>
      </div>
      <p className="mt-1 text-xs opacity-90">{descripcion}</p>
    </div>
  );
}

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
