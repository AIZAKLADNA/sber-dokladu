import { monthYearCs } from "@/lib/date";
import { formatCastka, formatDenMesic } from "@/lib/format";
import type { DocStatus } from "@/components/DocRow";

export type DokladRow = {
  id: string;
  dodavatel: string | null;
  datum_vystaveni: string | null;
  splatnost: string | null;
  celkem: number | null;
  stav: "ke_kontrole" | "zpracovano" | "vyexportovano";
  zaplaceno: boolean;
  created_at: string;
};

export type DocRowView = {
  id: string;
  vendor: string;
  due: string;
  amount: string;
  status: DocStatus;
  unpaid: boolean;
};

export type MonthGroup = { label: string; rok: number; mesic: number; rows: DocRowView[] };

const STAV_TO_STATUS: Record<DokladRow["stav"], DocStatus> = {
  ke_kontrole: "pending",
  zpracovano: "done",
  vyexportovano: "exported",
};

export function toRowView(r: DokladRow): DocRowView {
  return {
    id: r.id,
    vendor: r.dodavatel || "Neznámý dodavatel",
    due: formatDenMesic(r.splatnost || r.datum_vystaveni),
    amount: formatCastka(r.celkem),
    status: STAV_TO_STATUS[r.stav],
    unpaid: !r.zaplaceno,
  };
}

/** Seskupí doklady podle měsíce vystavení (nebo nahrání, pokud datum chybí), od nejnovějšího. */
export function groupByMonth(rows: DokladRow[]): MonthGroup[] {
  const buckets = new Map<string, { date: Date; rows: DokladRow[] }>();

  for (const r of rows) {
    const raw = r.datum_vystaveni || r.created_at;
    const d = new Date(raw);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!buckets.has(key)) buckets.set(key, { date: new Date(d.getFullYear(), d.getMonth(), 1), rows: [] });
    buckets.get(key)!.rows.push(r);
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .map((b) => ({
      label: monthYearCs(b.date),
      rok: b.date.getFullYear(),
      mesic: b.date.getMonth() + 1,
      rows: b.rows
        .sort((a, c) => (c.datum_vystaveni || c.created_at).localeCompare(a.datum_vystaveni || a.created_at))
        .map(toRowView),
    }));
}
