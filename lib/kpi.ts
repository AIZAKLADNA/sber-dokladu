export type KpiDoklad = {
  id: string;
  typ: "faktura" | "uctenka";
  dodavatel: string | null;
  datum_vystaveni: string | null;
  splatnost: string | null;
  celkem: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  zaplaceno: boolean;
  stav: "ke_kontrole" | "zpracovano" | "vyexportovano";
};

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function monthsAgoStr(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d.toISOString().slice(0, 10);
}

export function sum(rows: KpiDoklad[], field: "celkem" | "zaklad_bez_dph" | "dph"): number {
  return rows.reduce((acc, r) => acc + (r[field] ?? 0), 0);
}

export function filterPeriod(rows: KpiDoklad[], period: "mesic" | "minuly" | "rok"): KpiDoklad[] {
  const now = new Date();
  return rows.filter((r) => {
    if (!r.datum_vystaveni) return false;
    const d = new Date(r.datum_vystaveni);
    if (period === "rok") return d.getFullYear() === now.getFullYear();
    if (period === "mesic") return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return d.getFullYear() === prev.getFullYear() && d.getMonth() === prev.getMonth();
  });
}

export function nezaplaceneFaktury(rows: KpiDoklad[]): KpiDoklad[] {
  return rows.filter((r) => r.typ === "faktura" && !r.zaplaceno);
}

export function nutnoZaplatit(rows: KpiDoklad[]): KpiDoklad[] {
  const hranice = monthsAgoStr(3);
  return rows.filter((r) => !r.zaplaceno && r.splatnost != null && r.splatnost <= hranice);
}

export function prijateDnes(rows: KpiDoklad[], typ: "faktura" | "uctenka"): KpiDoklad[] {
  const t = todayStr();
  return rows.filter((r) => r.typ === typ && r.datum_vystaveni === t);
}

export function keZpracovani(rows: KpiDoklad[]): KpiDoklad[] {
  return rows.filter((r) => r.stav === "ke_kontrole");
}
