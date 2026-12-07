const TOP5 = [
  { rank: "r1", name: "Obaly Vrba s.r.o.", total: "24 600 Kč" },
  { rank: "r2", name: "ČEZ Prodej, a.s.", total: "18 900 Kč" },
  { rank: "r3", name: "Papírnictví Krejčí s.r.o.", total: "7 440 Kč" },
  { rank: "r4", name: "Google Ireland Ltd.", total: "3 560 Kč" },
  { rank: "r5", name: "Česká pošta, s.p.", total: "1 290 Kč" },
];

const ALL = [
  { stredisko: "Výroba", vendor: "Obaly Vrba s.r.o.", total: "24 600 Kč" },
  { stredisko: "Administrativa", vendor: "ČEZ Prodej, a.s.", total: "18 900 Kč" },
  { stredisko: "Administrativa", vendor: "Papírnictví Krejčí s.r.o.", total: "7 440 Kč" },
  { stredisko: "Marketing", vendor: "Google Ireland Ltd.", total: "3 560 Kč" },
  { stredisko: "Prodejna", vendor: "Česká pošta, s.p.", total: "1 290 Kč" },
  { stredisko: "Nezařazeno", vendor: "Globus, k.s.", total: "587 Kč" },
];

export default function DodavateletPage() {
  return (
    <>
      <h1 className="big-title">Dodavatelé</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="page-head"><p>Přehled podle objemu · listopad 2026</p></div>

        <div className="card">
          <h3>Top 5 dodavatelů</h3>
          <div className="supplier-head"><span className="ph" /><span className="name">Dodavatel</span><span>Celkem</span></div>
          {TOP5.map((s) => (
            <div className="supplier-row" key={s.name}>
              <span className={`rank ${s.rank}`}>{s.rank.slice(1)}</span>
              <span className="name">{s.name}</span>
              <span className="total">{s.total}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3>Všichni dodavatelé</h3>
          <div className="due-table suppliers">
            <div className="due-head"><span>Středisko</span><span>Dodavatel</span><span>Celkem (rok)</span></div>
            {ALL.map((r) => (
              <div className="due-row" key={r.vendor}>
                <span
                  className="stredisko"
                  style={
                    r.stredisko === "Nezařazeno"
                      ? { color: "var(--ink-faint)", background: "rgba(58,42,77,0.06)" }
                      : undefined
                  }
                >
                  {r.stredisko}
                </span>
                <span className="d-vendor">{r.vendor}</span>
                <span className="d-amt">{r.total}</span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11.5, color: "var(--ink-faint)", margin: "10px 0 0" }}>
            Středisko se přiřazuje v Nastavení — jednou nastavené se dodavatel zapamatuje napořád.
          </p>
        </div>
      </div>
    </>
  );
}
