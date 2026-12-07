function InboxRow({ vendor, meta, amount }: { vendor: string; meta: string; amount: string }) {
  return (
    <div className="inbox-row">
      <span className="dot" />
      <div className="info">
        <div className="vendor">{vendor}</div>
        <div className="meta">{meta}</div>
      </div>
      <span className="amount">{amount}</span>
      <button className="approve-btn">Schválit</button>
    </div>
  );
}

export default function InboxPage() {
  return (
    <>
      <h1 className="big-title">Čeká na vyřízení</h1>
      <div className="page-head" style={{ marginBottom: 14 }}>
        <p>7 položek čeká na tvé schválení</p>
      </div>
      <div className="card">
        <InboxRow vendor="Papírnictví Krejčí s.r.o." meta="Faktura · 14. 11. · rozpoznáno z fotky" amount="2 480 Kč" />
        <InboxRow vendor="Obaly Vrba s.r.o." meta="Faktura · 13. 11. · rozpoznáno z fotky" amount="4 960 Kč" />
        <InboxRow vendor="Globus, k.s." meta="Účtenka · 15. 11. · rozpoznáno z fotky" amount="587 Kč" />
      </div>
    </>
  );
}
