import { getSupabase } from "@/lib/supabase";
import { formatCastka, formatDenMesic } from "@/lib/format";
import { keZpracovani, nezaplaceneFaktury, nutnoZaplatit, prijateDnes, sum, type KpiDoklad } from "@/lib/kpi";
import { PrehledYearChart } from "@/components/PrehledYearChart";

export const dynamic = "force-dynamic";

async function getAll(): Promise<KpiDoklad[]> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("doklady")
      .select("id, typ, dodavatel, datum_vystaveni, splatnost, celkem, zaklad_bez_dph, dph, zaplaceno, stav");
    if (error) throw error;
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function PrehledPage() {
  const rows = await getAll();

  const nezaplacene = nezaplaceneFaktury(rows);
  const nutno = nutnoZaplatit(rows);
  const fakturyDnes = prijateDnes(rows, "faktura");
  const uctenkyDnes = prijateDnes(rows, "uctenka");
  const zpracovani = keZpracovani(rows);

  const nezaplaceneSerazene = [...nezaplacene].sort((a, b) =>
    (a.splatnost || "").localeCompare(b.splatnost || "")
  );

  return (
    <>
      <h1 className="big-title">Přehled</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="kpi-row">
          <div className="kpi brick">
            <div className="top"><span className="label">Nezaplacené faktury</span><span className="count">{nezaplacene.length}</span></div>
            <span className="value">{formatCastka(sum(nezaplacene, "celkem"))}</span>
          </div>
          <div className="kpi brick" data-tooltip="3+ měsíce po splatnosti — riziko vrácení uplatněného DPH">
            <div className="top"><span className="label">Nutno zaplatit</span><span className="count">{nutno.length}</span></div>
            <span className="value">{formatCastka(sum(nutno, "celkem"))}</span>
          </div>
          <div className="kpi blue">
            <div className="top"><span className="label">Přijaté faktury dnes</span><span className="count">{fakturyDnes.length}</span></div>
            <span className="value">{formatCastka(sum(fakturyDnes, "celkem"))}</span>
          </div>
          <div className="kpi pink">
            <div className="top"><span className="label">Přijaté účtenky dnes</span><span className="count">{uctenkyDnes.length}</span></div>
            <span className="value">{formatCastka(sum(uctenkyDnes, "celkem"))}</span>
          </div>
          <div className="kpi yellow">
            <div className="top"><span className="label">Ke zpracování</span><span className="count">{zpracovani.length}</span></div>
            <span className="value">celkem položek</span>
          </div>
        </div>

        <div className="card">
          <h3>Nezaplacené faktury</h3>
          {nezaplaceneSerazene.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: 0 }}>Žádné nezaplacené faktury.</p>
          ) : (
            <div className="due-table">
              <div className="due-head"><span>Splatnost</span><span>Dodavatel</span><span>Částka</span></div>
              {nezaplaceneSerazene.map((r) => (
                <div className="due-row" key={r.id}>
                  <span className="d-date">{formatDenMesic(r.splatnost)}</span>
                  <span className="d-vendor">{r.dodavatel || "Neznámý dodavatel"}</span>
                  <span className="d-amt">{formatCastka(r.celkem)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <PrehledYearChart />
      </div>
    </>
  );
}
