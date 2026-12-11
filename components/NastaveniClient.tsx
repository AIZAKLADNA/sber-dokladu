"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePredkontace } from "@/lib/usePredkontace";

type Stredisko = { id: string; nazev: string; pohoda_kod: string | null; poznamka: string | null };
type DodavatelUdaje = {
  dodavatel: string;
  stredisko: string | null;
  cislo_uctu: string | null;
  ulice: string | null;
  mesto: string | null;
  psc: string | null;
};

export function NastaveniClient({
  strediska,
  udaje,
  dodavatele,
}: {
  strediska: Stredisko[];
  udaje: DodavatelUdaje[];
  dodavatele: string[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"strediska" | "dodavatele" | "predkontace">("strediska");
  const [predkontaceFaktura, nacistPredkontaceFaktura] = usePredkontace("faktura");
  const [predkontaceUctenka, nacistPredkontaceUctenka] = usePredkontace("uctenka");
  const [predAgenda, setPredAgenda] = useState<"faktura" | "uctenka">("faktura");
  const [predZkratka, setPredZkratka] = useState("");
  const [predPopis, setPredPopis] = useState("");
  const [predSaving, setPredSaving] = useState(false);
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
    Object.fromEntries(udaje.map((u) => [u.dodavatel, u.stredisko ?? ""]))
  );
  const udajeMapa = Object.fromEntries(udaje.map((u) => [u.dodavatel, u]));
  const [dodDetail, setDodDetail] = useState<Record<string, { cislo_uctu: string; ulice: string; mesto: string; psc: string }>>(
    Object.fromEntries(
      dodavatele.map((d) => {
        const u = udajeMapa[d];
        return [d, { cislo_uctu: u?.cislo_uctu ?? "", ulice: u?.ulice ?? "", mesto: u?.mesto ?? "", psc: u?.psc ?? "" }];
      })
    )
  );
  const [rozbaleno, setRozbaleno] = useState<string | null>(null);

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

  async function ulozitDetailDodavatele(dodavatel: string) {
    const d = dodDetail[dodavatel];
    await fetch("/api/dodavatele-stredisko", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dodavatel, ...d }),
    });
  }

  async function pridatPredkontaci() {
    if (!predZkratka.trim() || !predPopis.trim()) return;
    setPredSaving(true);
    try {
      const res = await fetch("/api/predkontace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agenda: predAgenda, zkratka: predZkratka, popis: predPopis }),
      });
      if (res.ok) {
        setPredZkratka("");
        setPredPopis("");
        predAgenda === "faktura" ? nacistPredkontaceFaktura() : nacistPredkontaceUctenka();
      }
    } finally {
      setPredSaving(false);
    }
  }

  async function smazatPredkontaci(id: string, agenda: "faktura" | "uctenka") {
    await fetch(`/api/predkontace/${id}`, { method: "DELETE" });
    agenda === "faktura" ? nacistPredkontaceFaktura() : nacistPredkontaceUctenka();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="type-row" style={{ marginBottom: 0 }}>
        <button className={`type-chip ${tab === "strediska" ? "active" : ""}`} onClick={() => setTab("strediska")}>
          Střediska
        </button>
        <button className={`type-chip ${tab === "dodavatele" ? "active" : ""}`} onClick={() => setTab("dodavatele")}>
          Dodavatelé
        </button>
        <button className={`type-chip ${tab === "predkontace" ? "active" : ""}`} onClick={() => setTab("predkontace")}>
          Předkontace
        </button>
      </div>

      {tab === "strediska" && (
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
      )}

      {tab === "dodavatele" && (
      <div className="card">
        <h3>Dodavatelé</h3>
        <p style={{ fontSize: 12.5, color: "var(--ink-faint)", margin: "2px 0 0" }}>
          Jednou přiřazené středisko se u dodavatele zapamatuje napořád — nové doklady od něj se pak
          přiřadí automaticky. Tužkou doplníš číslo účtu a adresu, ať je nemusíš dohledávat pokaždé znovu.
        </p>

        {dodavatele.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: "10px 0 0" }}>Zatím žádní dodavatelé.</p>
        ) : (
          <div className="settings-dodavatele">
            <div className="settings-dod-head">
              <span>Název</span>
              <span>Středisko</span>
              <span />
            </div>
            {dodavatele.map((d) => {
              const otevreno = rozbaleno === d;
              return (
                <div className="settings-dod-item" key={d}>
                  <div className="settings-dod-row">
                    <span className="nazev">{d}</span>
                    <select value={mapaLocal[d] ?? ""} onChange={(e) => zmenitStredisko(d, e.target.value)}>
                      <option value="">Nezařazeno</option>
                      {strediska.map((s) => (
                        <option key={s.id} value={s.nazev}>
                          {s.nazev}
                        </option>
                      ))}
                    </select>
                    <button
                      className={`settings-edit ${otevreno ? "active" : ""}`}
                      aria-label="Účet a adresa"
                      onClick={() => setRozbaleno(otevreno ? null : d)}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                  {otevreno && (
                    <div className="settings-dod-detail">
                      <div className="review-field">
                        <label>Číslo účtu</label>
                        <input
                          value={dodDetail[d]?.cislo_uctu ?? ""}
                          placeholder="123456789/0100"
                          onChange={(e) => setDodDetail((m) => ({ ...m, [d]: { ...m[d], cislo_uctu: e.target.value } }))}
                          onBlur={() => ulozitDetailDodavatele(d)}
                        />
                      </div>
                      <div className="review-field">
                        <label>Ulice</label>
                        <input
                          value={dodDetail[d]?.ulice ?? ""}
                          onChange={(e) => setDodDetail((m) => ({ ...m, [d]: { ...m[d], ulice: e.target.value } }))}
                          onBlur={() => ulozitDetailDodavatele(d)}
                        />
                      </div>
                      <div className="review-field">
                        <label>Město</label>
                        <input
                          value={dodDetail[d]?.mesto ?? ""}
                          onChange={(e) => setDodDetail((m) => ({ ...m, [d]: { ...m[d], mesto: e.target.value } }))}
                          onBlur={() => ulozitDetailDodavatele(d)}
                        />
                      </div>
                      <div className="review-field">
                        <label>PSČ</label>
                        <input
                          value={dodDetail[d]?.psc ?? ""}
                          onChange={(e) => setDodDetail((m) => ({ ...m, [d]: { ...m[d], psc: e.target.value } }))}
                          onBlur={() => ulozitDetailDodavatele(d)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {tab === "predkontace" && (
      <div className="card">
        <h3>Předkontace</h3>
        <p style={{ fontSize: 12.5, color: "var(--ink-faint)", margin: "2px 0 0" }}>
          Seznam zkratek pro export do Pohody, zvlášť pro faktury a účtenky. Klidně smaž ty, co nikdy
          nepoužíváš.
        </p>

        {(predkontaceFaktura.length > 0 || predkontaceUctenka.length > 0) && (
          <div className="settings-list">
            <div className="pred-head">
              <span>Agenda</span>
              <span>Zkratka</span>
              <span>Popis</span>
              <span />
            </div>
            {predkontaceFaktura.map((p) => (
              <div className="pred-row" key={p.id}>
                <span className="kod">Faktura</span>
                <span className="kod">{p.zkratka}</span>
                <span className="nazev">{p.popis}</span>
                <button className="settings-del" aria-label="Smazat" onClick={() => smazatPredkontaci(p.id, "faktura")}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            ))}
            {predkontaceUctenka.map((p) => (
              <div className="pred-row" key={p.id}>
                <span className="kod">Účtenka</span>
                <span className="kod">{p.zkratka}</span>
                <span className="nazev">{p.popis}</span>
                <button className="settings-del" aria-label="Smazat" onClick={() => smazatPredkontaci(p.id, "uctenka")}>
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
            <label>Agenda</label>
            <select value={predAgenda} onChange={(e) => setPredAgenda(e.target.value as "faktura" | "uctenka")}>
              <option value="faktura">Faktura</option>
              <option value="uctenka">Účtenka</option>
            </select>
          </div>
          <div className="review-field">
            <label>Zkratka v Pohodě</label>
            <input value={predZkratka} onChange={(e) => setPredZkratka(e.target.value)} placeholder="např. PHM" />
          </div>
          <div className="review-field">
            <label>Popis</label>
            <input value={predPopis} onChange={(e) => setPredPopis(e.target.value)} placeholder="např. Pohonné hmoty" />
          </div>
          <div className="settings-actions">
            <button className="primary" disabled={predSaving || !predZkratka.trim() || !predPopis.trim()} onClick={pridatPredkontaci}>
              Přidat
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
