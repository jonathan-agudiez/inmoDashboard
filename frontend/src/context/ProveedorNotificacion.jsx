import { createContext, useMemo, useState } from "react";

export const ContextoNotificacion = createContext(null);

export function ProveedorNotificacion({ children }) {
  const [mensajes, setMensajes] = useState([]);

  function mostrar(texto, tipo = "info") {
    const id = Date.now() + Math.random();
    setMensajes((prev) => [...prev, { id, texto, tipo }]);
    setTimeout(() => {
      setMensajes((prev) => prev.filter((m) => m.id !== id));
    }, 3000);
  }

  const value = useMemo(() => ({ mensajes, mostrar }), [mensajes]);

  return (
    <ContextoNotificacion.Provider value={value}>
      {children}
    </ContextoNotificacion.Provider>
  );
}
