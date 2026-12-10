export function formatCastka(v: number | null | undefined): string {
  if (v == null) return "–";
  return new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(v);
}

/** Krátký formát "14. 11." pro datum v řádcích tabulek. */
export function formatDenMesic(v: string | null | undefined): string {
  if (!v) return "–";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return v;
  return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric" }).format(d);
}
