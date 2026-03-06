import { useContext } from "react";
import { ContextoNotificacion } from "../context/ProveedorNotificacion";

export function useNotificacion() {
  return useContext(ContextoNotificacion);
}
