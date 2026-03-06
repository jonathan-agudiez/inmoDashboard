export function formatoEuro(valor) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(Number(valor || 0));
}

export function formatoPorcentaje(valor) {
  return `${Number(valor || 0).toFixed(2)} %`;
}
