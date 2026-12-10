import { getSupabase } from "@/lib/supabase";
import { formatCastka } from "@/lib/format";

export const dynamic = "force-dynamic";

type Souhrn = { dodavatel: string; celkem: number; stredisko: string };

async function getDodavatele(): Promise<Souhrn[]> {
  try {
    const supabase = getSupabase();
    const [{ data: doklady, error: e1 }, { data: stredisko, error: e2 }] = await Promise.all([
      supabase.from("doklady").select("dodavatel, celkem"),
      supabase.from("dodavatele_stredisko").select("dodavatel, stredisko"),
    ]);
    if (e1) throw e1;
    if (e2) throw e2;

    const strediskoMap = new Map((stredisko ?? []).map((s) => [s.dodavatel, s.stredisko]));
    const totals = new Map<string, number>();
    for (const d of doklady ?? []) {
      const name = d.dodavatel || "Neznámý dodavatel";
      totals.set(name, (totals.get(name) ?? 0) + (d.celkem ?? 0));
    }

    return Array.from(totals.entries())
      .map(([dodavatel, celkem]) => ({
        dodavatel,
        celkem,
        stredisko: strediskoMap.get(dodavatel) ?? "Nezařazeno",
      }))
      .sort((a, b) => b.celkem - a.celkem);
  } catch {
    return [];
  }
}

const RANK_CLASS = ["r1", "r2", "r3", "r4", "r5"];

export default async function DodavateletPage() {
  const all = await getDodavatele();
  const top5 = all.slice(0, 5);

  return (
    <>
      <h1 className="big-title">Dodavatelé</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="page-head"><p>Přehled podle objemu, celé období</p></div>

        <div className="card">
          <h3>Top 5 dodavatelů</h3>
          {top5.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: 0 }}>Zatím žádní dodavatelé.</p>
          ) : (
            <>
              <div className="supplier-head"><span className="ph" /><span className="name">Dodavatel</span><span>Celkem</span></div>
              {top5.map((s, idx) => (
                <div className="supplier-row" key={s.dodavatel}>
                  <span className={`rank ${RANK_CLASS[idx]}`}>{idx + 1}</span>
                  <span className="name">{s.dodavatel}</span>
                  <span className="total">{formatCastka(s.celkem)}</span>
                </div>
              ))}
            </>
          )}
        </div>

        {all.length > 0 && (
          <div className="card">
            <h3>Všichni dodavatelé</h3>
            <div className="due-table suppliers">
              <div className="due-head"><span>Středisko</span><span>Dodavatel</span><span>Celkem</span></div>
              {all.map((r) => (
                <div className="due-row" key={r.dodavatel}>
                  <span
                    className="stredisko"
                    style={r.stredisko === "Nezařazeno" ? { color: "var(--ink-faint)", background: "rgba(58,42,77,0.06)" } : undefined}
                  >
                    {r.stredisko}
                  </span>
                  <span className="d-vendor">{r.dodavatel}</span>
                  <span className="d-amt">{formatCastka(r.celkem)}</span>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 11.5, color: "var(--ink-faint)", margin: "10px 0 0" }}>
              Středisko se přiřazuje v Nastavení — jednou nastavené se dodavatel zapamatuje napořád.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
