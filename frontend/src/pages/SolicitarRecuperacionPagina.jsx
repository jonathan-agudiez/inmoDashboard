import { useState } from "react";
import { Link } from "react-router-dom";
import { sesionService } from "../services/sesionService";

export function SolicitarRecuperacionPagina() {
  const [email, setEmail] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  async function enviar(e) {
    e.preventDefault();
    setCargando(true);
    setError("");
    setMensaje("");

    try {
      const res = await sesionService.solicitarRecuperacion(email);
      setMensaje("Si el correo existe, recibirás un email con instrucciones.");
    } catch (err) {
      setError(err.message || "No se pudo procesar la solicitud");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/40 p-4">
      <form onSubmit={enviar} className="card-glass w-full max-w-md p-6">
        <h1 className="text-2xl font-semibold text-white">Recuperar contraseña</h1>
        <p className="mt-1 text-sm text-slate-400">
          Introduce tu email y te enviaremos un enlace para restablecer la contraseña.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Email</label>
            <input
              className="input-base"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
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
            {cargando ? "Enviando..." : "Enviar enlace"}
          </button>

          <Link to="/login" className="block text-center text-sm text-slate-300 hover:text-white">
            Volver al inicio de sesión
          </Link>
        </div>
      </form>
    </div>
  );
}
