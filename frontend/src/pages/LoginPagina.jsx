import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSesion } from "../hooks/useSesion";
import { useNotificacion } from "../hooks/useNotificacion";

export function LoginPagina() {
  const navigate = useNavigate();
  const { login } = useSesion();
  const { mostrar } = useNotificacion();

  const [form, setForm] = useState({ email: "", password: "" });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function enviar(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      await login(form.email, form.password);
      mostrar("Sesión iniciada correctamente", "ok");
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/40 p-4">
      <form onSubmit={enviar} className="card-glass w-full max-w-md p-6">
        <h1 className="text-2xl font-semibold text-white">InmoDashboard</h1>
        <p className="mt-1 text-sm text-slate-400">Acceso con sesión Laravel (sin bearer)</p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Email</label>
            <input className="input-base" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">Contraseña</label>
            <input className="input-base" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>

          <div className="-mt-1 flex items-center justify-between gap-3 text-sm">
            <Link to="/registro" className="text-teal-300 hover:text-teal-200">Crear cuenta</Link>
            <Link to="/recuperar-password" className="text-slate-300 hover:text-white">¿Has olvidado tu contraseña?</Link>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</div>
          ) : null}

          <button className="btn-primario w-full" disabled={cargando}>
            {cargando ? "Entrando..." : "Entrar"}
          </button>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300">
            <p className="font-medium text-white">Usuarios demo</p>
            <p className="mt-1">admin@inmo.test / 12345678</p>
            <p>user@inmo.test / 12345678</p>
          </div>
        </div>
      </form>
    </div>
  );
}
