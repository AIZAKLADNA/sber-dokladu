import { getSupabase } from "@/lib/supabase";
import { ApproveButton } from "@/components/ApproveButton";

export const dynamic = "force-dynamic";

type DokladRow = {
  id: string;
  typ: "faktura" | "uctenka";
  dodavatel: string | null;
  datum_vystaveni: string | null;
  celkem: number | null;
  zdroj: string;
};

function formatCastka(v: number | null) {
  if (v == null) return "–";
  return new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(v);
}

function formatDatum(v: string | null) {
  if (!v) return "–";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return v;
  return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric" }).format(d);
}

async function getPending(): Promise<DokladRow[]> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("doklady")
      .select("id, typ, dodavatel, datum_vystaveni, celkem, zdroj")
      .eq("stav", "ke_kontrole")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  } catch {
    // Supabase ještě nemusí mít tabulku založenou (viz schema.sql) –
    // appka ať se v tom případě nezhroutí, jen ukáže prázdný seznam.
    return [];
  }
}

const ZDROJ_LABEL: Record<string, string> = {
  foto: "rozpoznáno z fotky",
  soubor: "rozpoznáno ze souboru",
  isdoc: "načteno z ISDOC",
  rucne: "zadáno ručně",
};

export default async function InboxPage() {
  const rows = await getPending();

  return (
    <>
      <h1 className="big-title">Čeká na vyřízení</h1>
      <div className="page-head" style={{ marginBottom: 14 }}>
        <p>{rows.length} {rows.length === 1 ? "položka čeká" : "položek čeká"} na tvé schválení</p>
      </div>
      <div className="card">
        {rows.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: 0 }}>
            Žádné doklady ke schválení — nový přidáš tlačítkem „Nahrát doklad".
          </p>
        )}
        {rows.map((r) => (
          <div className="inbox-row" key={r.id}>
            <span className="dot" />
            <div className="info">
              <div className="vendor">{r.dodavatel || "Neznámý dodavatel"}</div>
              <div className="meta">
                {r.typ === "faktura" ? "Faktura" : "Účtenka"} · {formatDatum(r.datum_vystaveni)} ·{" "}
                {ZDROJ_LABEL[r.zdroj] ?? r.zdroj}
              </div>
            </div>
            <span className="amount">{formatCastka(r.celkem)}</span>
            <ApproveButton id={r.id} />
          </div>
        ))}
      </div>
    </>
  );
}
