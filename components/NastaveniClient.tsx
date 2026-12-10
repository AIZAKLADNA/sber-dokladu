"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePredkontace } from "@/lib/usePredkontace";

type Stredisko = { id: string; nazev: string; pohoda_kod: string | null; poznamka: string | null };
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
  const predkontaceFaktura = usePredkontace("faktura");
  const predkontaceUctenka = usePredkontace("uctenka");
  const [nazev, setNazev] = useState("");
  const [kod, setKod] = useState("");
  const [poznamka, setPoznamka] = useState("");
  const [saving, setSaving] = useState(false);
  const [poznamky, setPoznamky] = useState<Record<string, string>>(
    Object.fromEntries(strediska.map((s) => [s.id, s.poznamka ?? ""]))
  );
  const [nazvy, setNazvy] = useState<Record<string, string>>(
    Object.fromEntries(strediska.map((s) => [s.id, s.nazev]))
  );
  const [kody, setKody] = useState<Record<string, string>>(
    Object.fromEntries(strediska.map((s) => [s.id, s.pohoda_kod ?? ""]))
  );
  const [editId, setEditId] = useState<string | null>(null);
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
        body: JSON.stringify({ nazev, pohoda_kod: kod, poznamka }),
      });
      if (res.ok) {
        setNazev("");
        setKod("");
        setPoznamka("");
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

  async function ulozitPoznamku(id: string, text: string) {
    await fetch(`/api/strediska/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ poznamka: text || null }),
    });
  }

  async function ulozitNazevKod(id: string) {
    await fetch(`/api/strediska/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nazev: nazvy[id], pohoda_kod: kody[id] || null }),
    });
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
          spáruje správně. Poznámka je jen pro tebe.
        </p>

        {strediska.length > 0 && (
          <div className="settings-list">
            <div className="settings-head">
              <span>Název</span>
              <span>Poznámka</span>
              <span>Zkratka</span>
              <span />
            </div>
            {strediska.map((s) => {
              const editing = editId === s.id;
              return (
                <div className="settings-row" key={s.id}>
                  {editing ? (
                    <input
                      className="nazev"
                      value={nazvy[s.id] ?? ""}
                      onChange={(e) => setNazvy((n) => ({ ...n, [s.id]: e.target.value }))}
                    />
                  ) : (
                    <span className="nazev">{s.nazev}</span>
                  )}
                  <input
                    className="poznamka"
                    value={poznamky[s.id] ?? ""}
                    placeholder="poznámka…"
                    onChange={(e) => setPoznamky((p) => ({ ...p, [s.id]: e.target.value }))}
                    onBlur={(e) => ulozitPoznamku(s.id, e.target.value)}
                  />
                  {editing ? (
                    <select
                      className="nazev"
                      value={kody[s.id] ?? ""}
                      onChange={(e) => setKody((k) => ({ ...k, [s.id]: e.target.value }))}
                    >
                      <option value="">Bez zkratky</option>
                      <optgroup label="Faktury">
                        {predkontaceFaktura.map((p) => (
                          <option key={p.id} value={p.zkratka}>
                            {p.popis}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Účtenky">
                        {predkontaceUctenka.map((p) => (
                          <option key={p.id} value={p.zkratka}>
                            {p.popis}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  ) : (
                    <span className="kod">{s.pohoda_kod || "—"}</span>
                  )}
                  <div className="settings-row-actions">
                    <button
                      className={`settings-edit ${editing ? "active" : ""}`}
                      aria-label="Upravit"
                      onClick={() => {
                        if (editing) {
                          ulozitNazevKod(s.id);
                          setEditId(null);
                        } else {
                          setEditId(s.id);
                        }
                      }}
                    >
                      {editing ? (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                    <button className="settings-del" aria-label="Smazat" onClick={() => smazatStredisko(s.id)}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="settings-form">
          <div className="review-field">
            <label>Název střediska</label>
            <input value={nazev} onChange={(e) => setNazev(e.target.value)} placeholder="např. Výroba" />
          </div>
          <div className="review-field">
            <label>Poznámka</label>
            <input value={poznamka} onChange={(e) => setPoznamka(e.target.value)} placeholder="volitelné" />
          </div>
          <div className="review-field">
            <label>Zkratka předkontace v Pohodě</label>
            <select value={kod} onChange={(e) => setKod(e.target.value)}>
              <option value="">Bez zkratky</option>
              <optgroup label="Faktury">
                {predkontaceFaktura.map((p) => (
                  <option key={p.id} value={p.zkratka}>
                    {p.popis}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Účtenky">
                {predkontaceUctenka.map((p) => (
                  <option key={p.id} value={p.zkratka}>
                    {p.popis}
                  </option>
                ))}
              </optgroup>
            </select>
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
            <div className="settings-dod-head">
              <span>Název</span>
              <span>Středisko</span>
            </div>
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
