import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { inversionService } from "../services/inversionService";
import { formatoEuro, formatoPorcentaje } from "../utils/formato";
import { useNotificacion } from "../hooks/useNotificacion";
import { ModalConfirmacion } from "../components/ui/ModalConfirmacion";

const ESTADOS = ["analisis", "alquilado", "vacio", "vendido", "descartado"];
const TIPOS = ["piso", "casa", "local", "garaje", "oficina", "otro"];

const FORM_INICIAL = {
  referencia: "",
  direccion: "",
  ciudad: "",
  provincia: "",
  codigo_postal: "",
  tipo_inmueble: "piso",
  estado: "analisis",
  superficie_util_m2: "",
  notas: "",
  precio_compra: "",
  itp_pct: 10,
  comision_agencia: 0,
  gasto_notaria: 0,
  gasto_registro: 0,
  gasto_hipoteca_pre_alquiler: 0,
  gasto_reforma_inicial: 0,
  gasto_apertura_gestoria: 0,
  gasto_tasacion: 0,
  usa_financiacion: true,
  porcentaje_financiacion_sobre_precio: 80,
  importe_prestamo: "",
  tipo_financiacion: "hipoteca",
  cuota_mensual: "",
  seguro_vida_anual: 0,
  interes_nominal_pct: "",
  plazo_meses: "",
  alquiler_bruto_mensual_estimado: "",
  gasto_comunidad_anual: 0,
  gasto_ibi_basuras_anual: 0,
  seguro_hogar_anual: 0,
  seguro_impago_anual: 0,
  otros_gastos_anuales: 0,
  vacancia_pct: 0,
};

export function InversionesPagina() {
  const { mostrar } = useNotificacion();
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [inversiones, setInversiones] = useState([]);
  const [buscar, setBuscar] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [confirmacion, setConfirmacion] = useState({ visible: false, inversion: null });

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    try {
      setCargando(true);
      setError("");
      const res = await inversionService.listar();
      setInversiones(res?.inversiones || []);
    } catch (e) {
      setError(e.message || "No se pudieron cargar las inversiones");
    } finally {
      setCargando(false);
    }
  }

  const listaFiltrada = useMemo(() => {
    const texto = buscar.trim().toLowerCase();
    if (!texto) return inversiones;
    return inversiones.filter((i) =>
      [i.referencia, i.ciudad, i.direccion, i.tipo_inmueble, i.estado]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(texto)
    );
  }, [buscar, inversiones]);

  function abrirCrear() {
    setEditandoId(null);
    setForm({ ...FORM_INICIAL });
    setMostrarFormulario(true);
  }

  function abrirEditar(inv) {
    const c = inv.analisis_compra || {};
    const f = inv.analisis_financiacion || {};
    const e = inv.analisis_explotacion || {};
    setEditandoId(inv.id);
    setForm({
      referencia: inv.referencia || "",
      direccion: inv.direccion || "",
      ciudad: inv.ciudad || "",
      provincia: inv.provincia || "",
      codigo_postal: inv.codigo_postal || "",
      tipo_inmueble: inv.tipo_inmueble || "piso",
      estado: inv.estado || "analisis",
      superficie_util_m2: inv.superficie_util_m2 ?? "",
      notas: inv.notas || "",
      precio_compra: c.precio_compra ?? "",
      itp_pct: c.itp_pct ?? 10,
      comision_agencia: c.comision_agencia ?? 0,
      gasto_notaria: c.gasto_notaria ?? 0,
      gasto_registro: c.gasto_registro ?? 0,
      gasto_hipoteca_pre_alquiler: c.gasto_hipoteca_pre_alquiler ?? 0,
      gasto_reforma_inicial: c.gasto_reforma_inicial ?? 0,
      gasto_apertura_gestoria: c.gasto_apertura_gestoria ?? 0,
      gasto_tasacion: c.gasto_tasacion ?? 0,
      usa_financiacion: Boolean(f.usa_financiacion),
      porcentaje_financiacion_sobre_precio: f.porcentaje_financiacion_sobre_precio ?? "",
      importe_prestamo: f.importe_prestamo ?? "",
      tipo_financiacion: f.tipo_financiacion || "hipoteca",
      cuota_mensual: f.cuota_mensual ?? "",
      seguro_vida_anual: f.seguro_vida_anual ?? 0,
      interes_nominal_pct: f.interes_nominal_pct ?? "",
      plazo_meses: f.plazo_meses ?? "",
      alquiler_bruto_mensual_estimado: e.alquiler_bruto_mensual_estimado ?? "",
      gasto_comunidad_anual: e.gasto_comunidad_anual ?? 0,
      gasto_ibi_basuras_anual: e.gasto_ibi_basuras_anual ?? 0,
      seguro_hogar_anual: e.seguro_hogar_anual ?? 0,
      seguro_impago_anual: e.seguro_impago_anual ?? 0,
      otros_gastos_anuales: e.otros_gastos_anuales ?? 0,
      vacancia_pct: e.vacancia_pct ?? 0,
    });
    setMostrarFormulario(true);
  }

  function cambiarCampo(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  function numero(value, fallback = 0) {
    if (value === "" || value === null || value === undefined) return fallback;
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function construirPayload() {
    return {
      referencia: form.referencia.trim().slice(0, 20),
      direccion: form.direccion.trim() || null,
      ciudad: form.ciudad.trim(),
      provincia: form.provincia.trim() || null,
      codigo_postal: form.codigo_postal.trim() || null,
      tipo_inmueble: form.tipo_inmueble,
      estado: form.estado,
      superficie_util_m2: form.superficie_util_m2 ? parseInt(form.superficie_util_m2, 10) : null,
      notas: form.notas.trim() || null,

      precio_compra: numero(form.precio_compra),
      itp_pct: numero(form.itp_pct),
      comision_agencia: numero(form.comision_agencia),
      gasto_notaria: numero(form.gasto_notaria),
      gasto_registro: numero(form.gasto_registro),
      gasto_hipoteca_pre_alquiler: numero(form.gasto_hipoteca_pre_alquiler),
      gasto_reforma_inicial: numero(form.gasto_reforma_inicial),
      gasto_apertura_gestoria: numero(form.gasto_apertura_gestoria),
      gasto_tasacion: numero(form.gasto_tasacion),

      usa_financiacion: Boolean(form.usa_financiacion),
      porcentaje_financiacion_sobre_precio: form.usa_financiacion && form.porcentaje_financiacion_sobre_precio !== "" ? numero(form.porcentaje_financiacion_sobre_precio) : null,
      importe_prestamo: form.usa_financiacion && form.importe_prestamo !== "" ? numero(form.importe_prestamo) : null,
      tipo_financiacion: form.usa_financiacion ? form.tipo_financiacion : null,
      cuota_mensual: form.usa_financiacion ? numero(form.cuota_mensual) : 0,
      seguro_vida_anual: form.usa_financiacion ? numero(form.seguro_vida_anual) : 0,
      interes_nominal_pct: form.usa_financiacion && form.interes_nominal_pct !== "" ? numero(form.interes_nominal_pct) : null,
      plazo_meses: form.usa_financiacion && form.plazo_meses !== "" ? parseInt(form.plazo_meses, 10) : null,

      alquiler_bruto_mensual_estimado: numero(form.alquiler_bruto_mensual_estimado),
      gasto_comunidad_anual: numero(form.gasto_comunidad_anual),
      gasto_ibi_basuras_anual: numero(form.gasto_ibi_basuras_anual),
      seguro_hogar_anual: numero(form.seguro_hogar_anual),
      seguro_impago_anual: numero(form.seguro_impago_anual),
      otros_gastos_anuales: numero(form.otros_gastos_anuales),
      vacancia_pct: numero(form.vacancia_pct),
    };
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      const payload = construirPayload();
      if (editandoId) {
        await inversionService.actualizar(editandoId, payload);
        mostrar("Inmueble actualizado");
      } else {
        await inversionService.crear(payload);
        mostrar("Inmueble creado");
      }
      setMostrarFormulario(false);
      await cargar();
    } catch (e2) {
      mostrar(e2.message || "No se pudo guardar");
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarEliminar() {
    if (!confirmacion.inversion) return;
    try {
      await inversionService.eliminar(confirmacion.inversion.id);
      mostrar("Inmueble eliminado");
      setConfirmacion({ visible: false, inversion: null });
      await cargar();
    } catch (e) {
      mostrar(e.message || "No se pudo eliminar");
    }
  }

  return (
    <div className="space-y-4">
      <div className="card-glass p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-white">Inmuebles y casos de inversión</h1>
            <p className="text-sm text-slate-400">Gestión orientada al Excel real: compra, financiación, explotación y seguimiento.</p>
          </div>
          <div className="flex gap-2">
            <input
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              placeholder="Buscar por referencia, ciudad..."
              className="w-full lg:w-72 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
            />
            <button type="button" onClick={abrirCrear} className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-300">Nuevo caso</button>
          </div>
        </div>
      </div>

      {error && <div className="card-glass p-4 text-red-300">{error}</div>}
      {cargando && <div className="card-glass p-4 text-slate-300">Cargando inversiones...</div>}

      {mostrarFormulario && (
        <form onSubmit={guardar} className="card-glass p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-semibold">{editandoId ? "Editar caso" : "Nuevo caso"}</h2>
            <button type="button" onClick={() => setMostrarFormulario(false)} className="text-sm text-slate-300 hover:text-white">Cerrar</button>
          </div>

          <Bloque titulo="1. Datos del inmueble">
            <GridCampos>
              <Campo label="Referencia*"><input name="referencia" maxLength={20} value={form.referencia} onChange={cambiarCampo} required className="input-base" /><p className="mt-1 text-[11px] text-slate-500">Máximo 20 caracteres.</p></Campo>
              <Campo label="Ciudad*"><input name="ciudad" value={form.ciudad} onChange={cambiarCampo} required className="input-base" /></Campo>
              <Campo label="Dirección"><input name="direccion" value={form.direccion} onChange={cambiarCampo} className="input-base" /></Campo>
              <Campo label="Provincia"><input name="provincia" value={form.provincia} onChange={cambiarCampo} className="input-base" /></Campo>
              <Campo label="Código postal"><input name="codigo_postal" value={form.codigo_postal} onChange={cambiarCampo} className="input-base" /></Campo>
              <Campo label="Tipo inmueble"><select name="tipo_inmueble" value={form.tipo_inmueble} onChange={cambiarCampo} className="input-base">{TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}</select></Campo>
              <Campo label="Estado"><select name="estado" value={form.estado} onChange={cambiarCampo} className="input-base">{ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}</select></Campo>
              <Campo label="Superficie útil m²"><input name="superficie_util_m2" type="number" min="1" value={form.superficie_util_m2} onChange={cambiarCampo} className="input-base" /></Campo>
            </GridCampos>
            <Campo label="Notas"><textarea name="notas" value={form.notas} onChange={cambiarCampo} rows="2" className="input-base" /></Campo>
          </Bloque>

          <Bloque titulo="2. Compra (coste de entrada)">
            <GridCampos>
              {[
                ["precio_compra", "Precio compra*"],
                ["itp_pct", "ITP %"],
                ["comision_agencia", "Comisión agencia"],
                ["gasto_notaria", "Notaría"],
                ["gasto_registro", "Registro"],
                ["gasto_hipoteca_pre_alquiler", "Gastos hipoteca pre-alquiler"],
                ["gasto_reforma_inicial", "Reforma inicial"],
                ["gasto_apertura_gestoria", "Apertura/Gestoría"],
                ["gasto_tasacion", "Tasación"],
              ].map(([name, label]) => (
                <Campo key={name} label={label}><input name={name} type="number" step="0.01" min="0" value={form[name]} onChange={cambiarCampo} className="input-base" required={name === "precio_compra"} /></Campo>
              ))}
            </GridCampos>
          </Bloque>

          <Bloque titulo="3. Financiación">
            <label className="flex items-center gap-2 text-sm text-slate-200 mb-2">
              <input name="usa_financiacion" type="checkbox" checked={form.usa_financiacion} onChange={cambiarCampo} /> Usar financiación
            </label>
            <GridCampos>
              <Campo label="% financiación sobre precio"><input name="porcentaje_financiacion_sobre_precio" type="number" step="0.01" min="0" max="100" value={form.porcentaje_financiacion_sobre_precio} onChange={cambiarCampo} className="input-base" disabled={!form.usa_financiacion} /></Campo>
              <Campo label="Importe préstamo (opcional)"><input name="importe_prestamo" type="number" step="0.01" min="0" value={form.importe_prestamo} onChange={cambiarCampo} className="input-base" disabled={!form.usa_financiacion} /></Campo>
              <Campo label="Tipo financiación"><select name="tipo_financiacion" value={form.tipo_financiacion} onChange={cambiarCampo} className="input-base" disabled={!form.usa_financiacion}><option value="hipoteca">hipoteca</option><option value="prestamo">prestamo</option><option value="mixto">mixto</option></select></Campo>
              <Campo label="Cuota mensual"><input name="cuota_mensual" type="number" step="0.01" min="0" value={form.cuota_mensual} onChange={cambiarCampo} className="input-base" disabled={!form.usa_financiacion} /></Campo>
              <Campo label="Seguro vida anual"><input name="seguro_vida_anual" type="number" step="0.01" min="0" value={form.seguro_vida_anual} onChange={cambiarCampo} className="input-base" disabled={!form.usa_financiacion} /></Campo>
              <Campo label="Interés nominal %"><input name="interes_nominal_pct" type="number" step="0.01" min="0" value={form.interes_nominal_pct} onChange={cambiarCampo} className="input-base" disabled={!form.usa_financiacion} /></Campo>
              <Campo label="Plazo (meses)"><input name="plazo_meses" type="number" min="1" value={form.plazo_meses} onChange={cambiarCampo} className="input-base" disabled={!form.usa_financiacion} /></Campo>
            </GridCampos>
          </Bloque>

          <Bloque titulo="4. Explotación (alquiler y gastos anuales)">
            <GridCampos>
              <Campo label="Alquiler bruto mensual*"><input name="alquiler_bruto_mensual_estimado" type="number" step="0.01" min="0" value={form.alquiler_bruto_mensual_estimado} onChange={cambiarCampo} className="input-base" required /></Campo>
              <Campo label="Vacancia %"><input name="vacancia_pct" type="number" step="0.01" min="0" max="100" value={form.vacancia_pct} onChange={cambiarCampo} className="input-base" /></Campo>
              <Campo label="Comunidad anual"><input name="gasto_comunidad_anual" type="number" step="0.01" min="0" value={form.gasto_comunidad_anual} onChange={cambiarCampo} className="input-base" /></Campo>
              <Campo label="IBI + basuras anual"><input name="gasto_ibi_basuras_anual" type="number" step="0.01" min="0" value={form.gasto_ibi_basuras_anual} onChange={cambiarCampo} className="input-base" /></Campo>
              <Campo label="Seguro hogar anual"><input name="seguro_hogar_anual" type="number" step="0.01" min="0" value={form.seguro_hogar_anual} onChange={cambiarCampo} className="input-base" /></Campo>
              <Campo label="Seguro impago anual"><input name="seguro_impago_anual" type="number" step="0.01" min="0" value={form.seguro_impago_anual} onChange={cambiarCampo} className="input-base" /></Campo>
              <Campo label="Otros gastos anuales"><input name="otros_gastos_anuales" type="number" step="0.01" min="0" value={form.otros_gastos_anuales} onChange={cambiarCampo} className="input-base" /></Campo>
            </GridCampos>
          </Bloque>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMostrarFormulario(false)} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">Cancelar</button>
            <button type="submit" disabled={guardando} className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950 disabled:opacity-50">{guardando ? "Guardando..." : "Guardar"}</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {listaFiltrada.map((inv) => {
          const r = inv.resumen_excel || {};
          return (
            <article key={inv.id} className="card-glass p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-white font-semibold">{inv.referencia}</h3>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">ID #{inv.id}</span>
                  </div>
                  <p className="text-sm text-slate-400">{inv.ciudad} · {inv.tipo_inmueble}</p>
                  <p className="text-xs text-slate-500">{inv.direccion || "Sin dirección"}</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-200">{inv.estado}</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <Dato label="Precio total compra" valor={formatoEuro(r.precio_total_compra)} />
                <Dato label="Capital propio" valor={formatoEuro(r.capital_propio_estimado)} />
                <Dato label="Caja neta mensual" valor={formatoEuro(r.alquiler_neto_objetivo_mensual)} />
                <Dato label="Rentabilidad neta" valor={formatoPorcentaje(r.rentabilidad_neta_pct)} />
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="text-xs text-slate-400">Objetivo real: gestionar caja y decidir si mantener/comprar.</div>
                <div className="flex gap-2">
                  <Link className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200 hover:bg-white/10" to={`/inversiones/${inv.id}`}>Ver detalle</Link>
                  <button className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200 hover:bg-white/10" onClick={() => abrirEditar(inv)}>Editar</button>
                  <button className="rounded-lg border border-red-300/20 bg-red-400/10 px-3 py-1.5 text-sm text-red-200 hover:bg-red-400/20" onClick={() => setConfirmacion({ visible: true, inversion: inv })}>Eliminar</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!cargando && listaFiltrada.length === 0 && (
        <div className="card-glass p-6 text-center text-slate-300">No hay casos que coincidan con la búsqueda.</div>
      )}

      <ModalConfirmacion
        visible={confirmacion.visible}
        titulo="Eliminar caso de inversión"
        mensaje={confirmacion.inversion ? `Se eliminará "${confirmacion.inversion.referencia}" y su seguimiento asociado.` : ""}
        textoConfirmar="Eliminar"
        onCancelar={() => setConfirmacion({ visible: false, inversion: null })}
        onConfirmar={confirmarEliminar}
      />
    </div>
  );
}

function Bloque({ titulo, children }) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-3">
      <h3 className="text-sm font-semibold text-white">{titulo}</h3>
      {children}
    </section>
  );
}

function GridCampos({ children }) {
  return <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

function Campo({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">{label}</span>
      {children}
    </label>
  );
}

function Dato({ label, valor }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-white">{valor}</p>
    </div>
  );
}
