import { useNotificacion } from "../../hooks/useNotificacion";

export function ToasterNotificaciones() {
  const { mensajes } = useNotificacion();

  return (
    <div className="fixed right-4 top-4 z-50 space-y-2">
      {mensajes.map((m) => (
        <div
          key={m.id}
          className="rounded-xl border border-white/10 bg-slate-900/90 px-4 py-3 text-sm text-white shadow-xl"
        >
          {m.texto}
        </div>
      ))}
    </div>
  );
}
