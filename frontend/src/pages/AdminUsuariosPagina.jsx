import { useEffect, useMemo, useState } from "react";
import { ModalConfirmacion } from "../components/ui/ModalConfirmacion";
import { adminUsuariosService } from "../services/adminUsuariosService";
import { useSesion } from "../hooks/useSesion";

const FORM_INICIAL = {
  id: null,
  name: "",
  username: "",
  email: "",
  role: "usuario",
  password: "",
  password_confirmation: "",
};

export function AdminUsuariosPagina() {
  const { usuario } = useSesion();
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState(null);

  const esEdicion = !!form.id;

  async function cargarUsuarios() {
    setCargando(true);
    setError("");
    try {
      const res = await adminUsuariosService.listar(busqueda.trim());
      setUsuarios(res.usuarios || []);
    } catch (e) {
      setError(e?.message || "No se han podido cargar los usuarios.");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarUsuarios();
  }, []);

  function abrirCrear() {
    setMensaje("");
    setError("");
    setForm(FORM_INICIAL);
    setMostrarFormulario(true);
  }

  function abrirEditar(item) {
    setMensaje("");
    setError("");
    setForm({ ...FORM_INICIAL, ...item, password: "", password_confirmation: "" });
    setMostrarFormulario(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setMensaje("");
    setError("");

    if (!esEdicion || form.password || form.password_confirmation) {
      if (form.password !== form.password_confirmation) {
        setError("La confirmación de contraseña no coincide.");
        return;
      }
      if (!esEdicion && form.password.length < 8) {
        setError("La contraseña debe tener al menos 8 caracteres.");
        return;
      }
    }

    setGuardando(true);
    try {
      const payload = {
        name: form.name.trim(),
        username: (form.username || "").trim(),
        email: form.email.trim(),
        role: form.role,
        ...(form.password ? { password: form.password, password_confirmation: form.password_confirmation } : {}),
      };

      if (esEdicion) {
        await adminUsuariosService.actualizar(form.id, payload);
        setMensaje("Usuario actualizado correctamente.");
      } else {
        await adminUsuariosService.crear(payload);
        setMensaje("Usuario creado correctamente.");
      }

      setMostrarFormulario(false);
      setForm(FORM_INICIAL);
      await cargarUsuarios();
    } catch (e2) {
      setError(e2?.data?.message || e2.message || "No se ha podido guardar el usuario.");
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarEliminar() {
    if (!usuarioAEliminar) return;
    setMensaje("");
    setError("");
    try {
      await adminUsuariosService.eliminar(usuarioAEliminar.id);
      setMensaje("Usuario eliminado correctamente.");
      setUsuarioAEliminar(null);
      await cargarUsuarios();
    } catch (e) {
      setError(e?.data?.message || e.message || "No se ha podido eliminar el usuario.");
      setUsuarioAEliminar(null);
    }
  }

  const textoResumen = useMemo(() => {
    const total = usuarios.length;
    const admins = usuarios.filter((u) => u.role === "admin").length;
    return `${total} usuarios · ${admins} admin`;
  }, [usuarios]);

  if (usuario?.role !== "admin") {
    return (
      <div className="card-glass p-5">
        <h2 className="text-lg font-semibold text-white">Administración de usuarios</h2>
        <p className="mt-2 text-sm text-red-300">No tienes permisos de administrador para acceder a esta sección.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="card-glass p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Panel de usuarios (Admin)</h2>
            <p className="mt-1 text-sm text-slate-400">CRUD de usuarios para la demo del profesor: crear, editar, borrar y gestionar roles.</p>
          </div>
          <button type="button" className="btn-primario inline-flex items-center gap-2" onClick={abrirCrear}><IconoPlusUsuarios /> <span>Nuevo usuario</span></button>
        </div>
      </div>

      <div className="card-glass p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            className="input-base max-w-md"
            placeholder="Buscar por nombre, usuario o email"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <button type="button" className="btn-secundario" onClick={cargarUsuarios}>Buscar</button>
          <span className="text-sm text-slate-400">{textoResumen}</span>
        </div>

        {mensaje ? <p className="mt-3 text-sm text-emerald-300">{mensaje}</p> : null}
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-slate-300">
                <th className="px-2 py-2">ID</th>
                <th className="px-2 py-2">Nombre</th>
                <th className="px-2 py-2">Usuario</th>
                <th className="px-2 py-2">Email</th>
                <th className="px-2 py-2">Rol</th>
                <th className="px-2 py-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td className="px-2 py-3 text-slate-400" colSpan={6}>Cargando usuarios...</td></tr>
              ) : usuarios.length === 0 ? (
                <tr><td className="px-2 py-3 text-slate-400" colSpan={6}>No hay usuarios.</td></tr>
              ) : usuarios.map((item) => (
                <tr key={item.id} className="border-b border-white/5 text-slate-200">
                  <td className="px-2 py-2">{item.id}</td>
                  <td className="px-2 py-2">{item.name}</td>
                  <td className="px-2 py-2">{item.username || "-"}</td>
                  <td className="px-2 py-2">{item.email}</td>
                  <td className="px-2 py-2">{item.role === "admin" ? "admin" : "usuario"}</td>
                  <td className="px-2 py-2">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="btn-icono" onClick={() => abrirEditar(item)} title="Editar" aria-label="Editar"><IconoLapiz /></button>
                      <button type="button" className="btn-icono-danger" onClick={() => setUsuarioAEliminar(item)} title="Eliminar" aria-label="Eliminar"><IconoPapelera /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {mostrarFormulario ? (
        <div className="card-glass p-4">
          <h3 className="text-base font-semibold text-white">{esEdicion ? "Editar usuario" : "Crear usuario"}</h3>
          <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={guardar}>
            <Campo label="Nombre" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Campo label="Usuario" name="username" value={form.username || ""} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            <Campo label="Email" type="email" className="md:col-span-2" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />

            <label>
              <span className="mb-1 block text-sm font-medium text-slate-200">Rol</span>
              <select className="input-base" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="usuario">usuario</option>
                <option value="admin">admin</option>
              </select>
            </label>
            <div className="hidden md:block" />

            <Campo label={esEdicion ? "Nueva contraseña (opcional)" : "Contraseña"} type="password" name="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!esEdicion} />
            <Campo label={esEdicion ? "Confirmar nueva contraseña" : "Confirmar contraseña"} type="password" name="password_confirmation" minLength={8} value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} required={!esEdicion} />

            <div className="md:col-span-2 flex flex-wrap gap-2">
              <button type="submit" className="btn-primario" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button>
              <button type="button" className="btn-secundario" onClick={() => setMostrarFormulario(false)}>Cancelar</button>
            </div>
          </form>
        </div>
      ) : null}

      <ModalConfirmacion
        visible={!!usuarioAEliminar}
        titulo="Eliminar usuario"
        mensaje={usuarioAEliminar ? `¿Seguro que quieres eliminar a ${usuarioAEliminar.email}?` : "¿Seguro?"}
        textoConfirmar="Eliminar"
        onCancelar={() => setUsuarioAEliminar(null)}
        onConfirmar={confirmarEliminar}
      />
    </div>
  );
}

function Campo({ label, className = "", ...props }) {
  return (
    <label className={className}>
      <span className="mb-1 block text-sm font-medium text-slate-200">{label}</span>
      <input className="input-base" {...props} />
    </label>
  );
}


function IconoLapiz() { return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a2.25 2.25 0 1 1 3.182 3.182L10.582 17.13a4.5 4.5 0 0 1-1.897 1.13L6 19l.74-2.685a4.5 4.5 0 0 1 1.13-1.897L16.862 4.487Z" /></svg>; }
function IconoPapelera() { return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673A2.25 2.25 0 0 1 15.916 21.75H8.084A2.25 2.25 0 0 1 5.84 19.673L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3A2.25 2.25 0 0 0 8.25 5.25v.143" /></svg>; }
function IconoPlusUsuarios() { return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v6m3-3h-6M15.75 18a6.75 6.75 0 1 0-13.5 0" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 8.25a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /></svg>; }
