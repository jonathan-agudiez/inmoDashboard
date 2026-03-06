import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { sesionService } from "../services/sesionService";

export function RestablecerPasswordPagina() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ password: "", password_confirmation: "" });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const token = useMemo(() => params.get("token") || "", [params]);
  const email = useMemo(() => params.get("email") || "", [params]);

  async function enviar(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!token || !email) {
      setError("El enlace de recuperación no es válido.");
      return;
    }

    setCargando(true);
    try {
      const res = await sesionService.restablecerPassword({
        token,
        email,
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      setMensaje("Contraseña actualizada correctamente.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.message || "No se pudo restablecer la contraseña");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/40 p-4">
      <form onSubmit={enviar} className="card-glass w-full max-w-md p-6">
        <h1 className="text-2xl font-semibold text-white">Restablecer contraseña</h1>
        <p className="mt-1 text-sm text-slate-400">Correo: {email || "(no encontrado en el enlace)"}</p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Nueva contraseña</label>
            <input
              className="input-base"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={8}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">Confirmar contraseña</label>
            <input
              className="input-base"
              type="password"
              value={form.password_confirmation}
              onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
              required
              minLength={8}
            />
          </div>

          {mensaje ? (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
              {mensaje}
            </div>
          ) : null}

          {error ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </div>
          ) : null}

          <button className="btn-primario w-full" disabled={cargando}>
            {cargando ? "Guardando..." : "Guardar nueva contraseña"}
          </button>

          <Link to="/login" className="block text-center text-sm text-slate-300 hover:text-white">
            Volver al inicio de sesión
          </Link>
        </div>
      </form>
    </div>
  );
}
