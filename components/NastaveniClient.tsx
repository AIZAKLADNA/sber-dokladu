"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Stredisko = { id: string; nazev: string; pohoda_kod: string | null };
type Mapa = { dodavatel: string; stredisko: string };

export function NastaveniClient({
  strediska,
  mapa,
  dodavatele,
}: {
  strediska: Stredisko[];
  mapa: Mapa[];
  dodavatele: string[];
}) {
  const router = useRouter();
  const [nazev, setNazev] = useState("");
  const [kod, setKod] = useState("");
  const [saving, setSaving] = useState(false);
  const [mapaLocal, setMapaLocal] = useState<Record<string, string>>(
    Object.fromEntries(mapa.map((m) => [m.dodavatel, m.stredisko]))
  );

  async function pridatStredisko() {
    if (!nazev.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/strediska", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nazev, pohoda_kod: kod }),
      });
      if (res.ok) {
        setNazev("");
        setKod("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function smazatStredisko(id: string) {
    await fetch(`/api/strediska/${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function zmenitStredisko(dodavatel: string, stredisko: string) {
    setMapaLocal((m) => ({ ...m, [dodavatel]: stredisko }));
    await fetch("/api/dodavatele-stredisko", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dodavatel, stredisko }),
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="card">
        <h3>Střediska</h3>
        <p style={{ fontSize: 12.5, color: "var(--ink-faint)", margin: "2px 0 0" }}>
          Zkratka je volitelná — vyplň ji stejnou, jakou má odpovídající předkontace v Pohodě, ať se export
          spáruje správně.
        </p>

        {strediska.length > 0 && (
          <div className="settings-list">
            {strediska.map((s) => (
              <div className="settings-row" key={s.id}>
                <span className="nazev">{s.nazev}</span>
                <span className="kod">{s.pohoda_kod || "—"}</span>
                <button className="settings-del" aria-label="Smazat" onClick={() => smazatStredisko(s.id)}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="settings-form">
          <div className="review-field">
            <label>Název střediska</label>
            <input value={nazev} onChange={(e) => setNazev(e.target.value)} placeholder="např. Výroba" />
          </div>
          <div className="review-field">
            <label>Zkratka předkontace v Pohodě</label>
            <input value={kod} onChange={(e) => setKod(e.target.value)} placeholder="volitelné" />
          </div>
          <div className="settings-actions">
            <button className="primary" disabled={saving || !nazev.trim()} onClick={pridatStredisko}>
              Přidat
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Dodavatelé</h3>
        <p style={{ fontSize: 12.5, color: "var(--ink-faint)", margin: "2px 0 0" }}>
          Jednou přiřazené středisko se u dodavatele zapamatuje napořád — nové doklady od něj se pak
          přiřadí automaticky.
        </p>

        {dodavatele.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: "10px 0 0" }}>Zatím žádní dodavatelé.</p>
        ) : (
          <div className="settings-dodavatele">
            {dodavatele.map((d) => (
              <div className="settings-dod-row" key={d}>
                <span className="nazev">{d}</span>
                <select value={mapaLocal[d] ?? ""} onChange={(e) => zmenitStredisko(d, e.target.value)}>
                  <option value="">Nezařazeno</option>
                  {strediska.map((s) => (
                    <option key={s.id} value={s.nazev}>
                      {s.nazev}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
