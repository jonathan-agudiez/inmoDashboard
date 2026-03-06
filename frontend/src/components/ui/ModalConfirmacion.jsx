export function ModalConfirmacion({
  visible,
  titulo = "Confirmar acción",
  mensaje = "¿Seguro?",
  textoConfirmar = "Confirmar",
  onCancelar,
  onConfirmar,
}) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/60 p-4">
      <div className="card-glass w-full max-w-md p-5">
        <h3 className="text-lg font-semibold text-white">{titulo}</h3>
        <p className="mt-2 text-sm text-slate-300">{mensaje}</p>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-secundario" onClick={onCancelar}>Cancelar</button>
          <button className="btn-primario" onClick={onConfirmar}>{textoConfirmar}</button>
        </div>
      </div>
    </div>
  );
}
