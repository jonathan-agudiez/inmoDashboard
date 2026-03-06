import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSesion } from "../hooks/useSesion";
import { useNotificacion } from "../hooks/useNotificacion";

export function RegistroPagina() {
  const navigate = useNavigate();
  const { register } = useSesion();
  const { mostrar } = useNotificacion();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  function onChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function enviar(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.password_confirmation) {
      setError("La confirmación de contraseña no coincide.");
      return;
    }

    setCargando(true);
    try {
      await register({
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      mostrar("Cuenta creada e inicio de sesión realizado", "ok");
      navigate("/dashboard");
    } catch (e2) {
      setError(e2?.data?.message || e2.message || "No se ha podido crear la cuenta.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/40 p-4">
      <form onSubmit={enviar} className="card-glass w-full max-w-lg p-6">
        <h1 className="text-2xl font-semibold text-white">Crear cuenta</h1>
        <p className="mt-1 text-sm text-slate-400">Registro de usuario para demo del profesor (sesión Laravel)</p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Campo label="Nombre" name="name" value={form.name} onChange={onChange} required />
          <Campo label="Usuario" name="username" value={form.username} onChange={onChange} />
          <Campo label="Email" name="email" type="email" className="md:col-span-2" value={form.email} onChange={onChange} required />
          <Campo label="Contraseña" name="password" type="password" minLength={8} value={form.password} onChange={onChange} required />
          <Campo label="Confirmar contraseña" name="password_confirmation" type="password" minLength={8} value={form.password_confirmation} onChange={onChange} required />
        </div>

        {error ? <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</div> : null}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button className="btn-primario" disabled={cargando}>{cargando ? "Creando..." : "Registrarme"}</button>
          <Link to="/login" className="text-sm text-slate-300 hover:text-white">Volver a login</Link>
        </div>
      </form>
    </div>
  );
}

function Campo({ label, className = "", ...props }) {
  return (
    <label className={className}>
      <span className="mb-1 block text-sm text-slate-300">{label}</span>
      <input className="input-base" autoComplete="off" {...props} />
    </label>
  );
}
