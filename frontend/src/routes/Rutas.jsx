import { Navigate, Route, Routes } from "react-router-dom";
import { RutaPrivada } from "./RutaPrivada";
import { LoginPagina } from "../pages/LoginPagina";
import { RegistroPagina } from "../pages/RegistroPagina";
import { DashboardPagina } from "../pages/DashboardPagina";
import { InversionesPagina } from "../pages/InversionesPagina";
import { InversionDetallePagina } from "../pages/InversionDetallePagina";
import { PerfilPagina } from "../pages/PerfilPagina";
import { SolicitarRecuperacionPagina } from "../pages/SolicitarRecuperacionPagina";
import { RestablecerPasswordPagina } from "../pages/RestablecerPasswordPagina";
import { AdminUsuariosPagina } from "../pages/AdminUsuariosPagina";

export function Rutas() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPagina />} />
      <Route path="/registro" element={<RegistroPagina />} />
      <Route path="/recuperar-password" element={<SolicitarRecuperacionPagina />} />
      <Route path="/restablecer-password" element={<RestablecerPasswordPagina />} />
      <Route element={<RutaPrivada />}>
        <Route path="/dashboard" element={<DashboardPagina />} />
        <Route path="/inversiones" element={<InversionesPagina />} />
        <Route path="/inversiones/:id" element={<InversionDetallePagina />} />
        <Route path="/perfil" element={<PerfilPagina />} />
        <Route path="/admin/usuarios" element={<AdminUsuariosPagina />} />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
