import { Navigate, Outlet } from "react-router-dom";
import { useSesion } from "../hooks/useSesion";
import { LayoutPrivado } from "../components/layout/LayoutPrivado";

export function RutaPrivada() {
  const { usuario, cargandoSesion } = useSesion();

  if (cargandoSesion) {
    return <div className="grid min-h-screen place-items-center bg-slate-950 text-white">Cargando sesión...</div>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  return (
    <LayoutPrivado>
      <Outlet />
    </LayoutPrivado>
  );
}
