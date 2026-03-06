import { createContext, useEffect, useState } from "react";
import { sesionService } from "../services/sesionService";
import { clienteHttp } from "../services/clienteHttp";
import { normalizarAvatarUsuario } from "../utils/usuario";

export const ContextoSesion = createContext(null);

export function ProveedorSesion({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  async function refrescarSesion() {
    setCargandoSesion(true);
    try {
      const data = await sesionService.obtenerSesion();
      setUsuario(data.autenticado ? normalizarAvatarUsuario(data.user) : null);
    } catch {
      setUsuario(null);
      clienteHttp.token.guardar(null);
    } finally {
      setCargandoSesion(false);
    }
  }

  async function register(datos) {
    const data = await sesionService.register(datos);
    if (data.token) {
      clienteHttp.token.guardar(data.token);
    }
    setUsuario(normalizarAvatarUsuario(data.user));
    return data;
  }

  async function login(email, password) {
    const data = await sesionService.login({ email, password });
    if (data.token) {
      clienteHttp.token.guardar(data.token);
    }
    setUsuario(normalizarAvatarUsuario(data.user));
    return data;
  }

  async function logout() {
    await sesionService.logout();
    setUsuario(null);
    clienteHttp.token.guardar(null);
  }

  function actualizarUsuario(usuarioActualizado) {
    setUsuario(normalizarAvatarUsuario(usuarioActualizado));
  }

  async function eliminarCuenta(password) {
    const data = await sesionService.eliminarCuenta({ password });
    setUsuario(null);
    clienteHttp.token.guardar(null);
    return data;
  }

  useEffect(() => {
    // Si hay token, comprobamos sesión. Si no, no molestamos al backend.
    if (clienteHttp.token.obtener()) {
      refrescarSesion();
      return;
    }
    setCargandoSesion(false);
  }, []);

  return (
    <ContextoSesion.Provider
      value={{
        usuario,
        cargandoSesion,
        refrescarSesion,
        register,
        login,
        logout,
        actualizarUsuario,
        eliminarCuenta,
      }}
    >
      {children}
    </ContextoSesion.Provider>
  );
}
