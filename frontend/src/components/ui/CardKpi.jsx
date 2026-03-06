import { formatoEuro, formatoPorcentaje } from "../../utils/formato";

export function CardKpi({ titulo, valor, tipo = "texto" }) {
  let texto = valor;
  if (tipo === "euro") texto = formatoEuro(valor);
  if (tipo === "porcentaje") texto = formatoPorcentaje(valor);

  return (
    <div className="card-glass p-4">
      <p className="text-xs uppercase tracking-wide text-slate-400">{titulo}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{texto}</p>
    </div>
  );
}
