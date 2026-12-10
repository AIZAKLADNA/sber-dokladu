import { monthYearCs } from "@/lib/date";
import { formatCastka, formatDenMesic } from "@/lib/format";
import type { DocStatus } from "@/components/DocRow";

export type DokladRow = {
  id: string;
  dodavatel: string | null;
  cislo_dokladu: string | null;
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
  cisloDokladu: string | null;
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
    cisloDokladu: r.cislo_dokladu,
    due: formatDenMesic(r.datum_vystaveni),
    amount: formatCastka(r.celkem),
    status: STAV_TO_STATUS[r.stav],
    unpaid: !r.zaplaceno,
  };
}

/**
 * Seskupí doklady podle měsíce vystavení, od nejnovějšího. Doklady bez
 * vyplněného data vystavení se NEŘADÍ podle data nahrání (to by je potichu
 * nacpalo do aktuálního měsíce) - mají vlastní skupinu "Bez data vystavení"
 * úplně nahoře, ať je vidět, že je potřeba je doplnit.
 */
export function groupByMonth(rows: DokladRow[]): MonthGroup[] {
  const bezData: DokladRow[] = [];
  const buckets = new Map<string, { date: Date; rows: DokladRow[] }>();

  for (const r of rows) {
    if (!r.datum_vystaveni) {
      bezData.push(r);
      continue;
    }
    const d = new Date(r.datum_vystaveni);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!buckets.has(key)) buckets.set(key, { date: new Date(d.getFullYear(), d.getMonth(), 1), rows: [] });
    buckets.get(key)!.rows.push(r);
  }

  const mesice: MonthGroup[] = Array.from(buckets.values())
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .map((b) => ({
      label: monthYearCs(b.date),
      rok: b.date.getFullYear(),
      mesic: b.date.getMonth() + 1,
      rows: b.rows
        .sort((a, c) => (c.datum_vystaveni || c.created_at).localeCompare(a.datum_vystaveni || a.created_at))
        .map(toRowView),
    }));

  if (bezData.length === 0) return mesice;

  const skupinaBezData: MonthGroup = {
    label: "Bez data vystavení",
    rok: 0,
    mesic: 0,
    rows: bezData
      .sort((a, c) => c.created_at.localeCompare(a.created_at))
      .map(toRowView),
  };

  return [skupinaBezData, ...mesice];
}
