import { useContext } from "react";
import { ContextoSesion } from "../context/ProveedorSesion";

export function useSesion() {
  return useContext(ContextoSesion);
}
