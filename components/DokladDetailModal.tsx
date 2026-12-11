"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStrediska } from "@/lib/useStrediska";
import { usePredkontace } from "@/lib/usePredkontace";
import { AresKontrola } from "@/components/AresKontrola";
import { mergeDalsiStrana } from "@/lib/mergeDalsiStrana";
import { CastkaInput } from "@/components/CastkaInput";
import { UcetVarovani } from "@/components/UcetVarovani";
import { KurzCnb } from "@/components/KurzCnb";

type Priloha = { id: string; drive_file_url: string; poradi: number };

type FullDoklad = {
  id: string;
  typ: "faktura" | "uctenka";
  dodavatel: string | null;
  ico: string | null;
  dic: string | null;
  cislo_uctu: string | null;
  ulice: string | null;
  mesto: string | null;
  psc: string | null;
  cislo_dokladu: string | null;
  datum_vystaveni: string | null;
  splatnost: string | null;
  sazba_dph: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  celkem: number | null;
  stredisko: string | null;
  predkontace_kod: string | null;
  uctenka_zpusob: "zavazek" | "pokladna" | null;
  forma_uhrady: string | null;
  popis: string | null;
  mena: string | null;
  kurz: number | null;
  mnozstvi_meny: number | null;
  zaplaceno: boolean;
  stav: string;
  zdroj: string;
  drive_file_url: string | null;
  thumbnail_url: string | null;
};

export function DokladDetailModal({ id, onClose }: { id: string; onClose: () => void }) {
  const router = useRouter();
  const strediska = useStrediska();
  const [doklad, setDoklad] = useState<FullDoklad | null>(null);
  const [prilohy, setPrilohy] = useState<Priloha[]>([]);
  const [predkontace] = usePredkontace(doklad?.typ === "uctenka" ? "uctenka" : "faktura");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [nahravamStranu, setNahravamStranu] = useState(false);
  const [mazani, setMazani] = useState(false);
  const [error, setError] = useState("");
  const strankaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/doklady/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        if (json.error) setError(json.error);
        else {
          setDoklad(json.doklad);
          setPrilohy(json.prilohy ?? []);
        }
      })
      .catch(() => !cancelled && setError("Nepodařilo se načíst doklad."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function pridatStranu(file: File) {
    setNahravamStranu(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/doklady/${id}/prilohy`, { method: "POST", body: formData });
      const json = await res.json();
      if (json.priloha) setPrilohy((p) => [...p, json.priloha]);
      if (json.extracted) {
        setDoklad((d) => (d ? { ...d, ...mergeDalsiStrana(d, json.extracted) } : d));
      }
    } finally {
      setNahravamStranu(false);
    }
  }

  function updateField<K extends keyof FullDoklad>(key: K, value: FullDoklad[K]) {
    setDoklad((d) => (d ? { ...d, [key]: value } : d));
  }

  async function handleSave() {
    if (!doklad) return;
    setSaving(true);
    try {
      await fetch(`/api/doklady/${doklad.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doklad),
      });
      onClose();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove() {
    if (!doklad) return;
    setSaving(true);
    try {
      await fetch(`/api/doklady/${doklad.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doklad),
      });
      await fetch(`/api/doklady/${doklad.id}/schvalit`, { method: "POST" });
      onClose();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!doklad) return;
    if (!window.confirm("Opravdu smazat tenhle doklad? Nejde to vzít zpět.")) return;
    setMazani(true);
    try {
      await fetch(`/api/doklady/${doklad.id}`, { method: "DELETE" });
      onClose();
      router.refresh();
    } finally {
      setMazani(false);
    }
  }

  return (
    <div
      className="capture-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="capture-sheet">
        <div className="capture-handle" />
        <div className="capture-head">
          <span>Doklad</span>
          <button className="sheet-close" onClick={onClose}>✕</button>
        </div>

        {loading && (
          <div className="loading-box">
            <div className="spinner" />
            <p>Načítám…</p>
          </div>
        )}

        {!loading && error && <p style={{ fontSize: 13, color: "var(--brick)" }}>{error}</p>}

        {!loading && doklad && (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 12 }}>
              <a href={doklad.drive_file_url ?? undefined} target="_blank" rel="noreferrer">
                <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 13px", background: "var(--purple-pale)", borderRadius: 10 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.8">
                    <circle cx="10.5" cy="10.5" r="6.5" />
                    <path d="M15.5 15.5L20 20" strokeLinecap="round" />
                  </svg>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--purple)" }}>
                    {prilohy.length > 0 ? "Náhled dokladu — strana 1" : "Náhled dokladu"}
                  </span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="2" style={{ marginLeft: "auto" }}>
                    <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </a>
              {prilohy.map((p, i) => (
                <a href={p.drive_file_url} target="_blank" rel="noreferrer" key={p.id}>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 13px", background: "var(--purple-pale)", borderRadius: 10 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.8">
                      <circle cx="10.5" cy="10.5" r="6.5" />
                      <path d="M15.5 15.5L20 20" strokeLinecap="round" />
                    </svg>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--purple)" }}>Strana {i + 2}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="2" style={{ marginLeft: "auto" }}>
                      <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </a>
              ))}
              <input
                ref={strankaRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void pridatStranu(file);
                }}
              />
              <button
                type="button"
                className="icon-btn"
                style={{ width: "auto", borderRadius: 10, padding: "9px 13px", gap: 8, fontSize: 12.5, fontWeight: 700 }}
                onClick={() => strankaRef.current?.click()}
                disabled={nahravamStranu}
              >
                {nahravamStranu ? "Nahrávám…" : "+ Přidat další stranu"}
              </button>
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>
              <input
                type="checkbox"
                checked={doklad.zaplaceno}
                onChange={(e) => updateField("zaplaceno", e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
              Zaplaceno
            </label>

            <div className="review-grid">
              <div className="review-field full">
                <label>Dodavatel</label>
                <input value={doklad.dodavatel ?? ""} onChange={(e) => updateField("dodavatel", e.target.value)} />
              </div>
              <div className="review-field">
                <label>IČO</label>
                <input value={doklad.ico ?? ""} onChange={(e) => updateField("ico", e.target.value)} />
              </div>
              <div className="review-field">
                <label>DIČ</label>
                <input value={doklad.dic ?? ""} onChange={(e) => updateField("dic", e.target.value)} />
              </div>
              <AresKontrola
                ico={doklad.ico}
                dic={doklad.dic}
                onPouzit={({ dodavatel, dic, ulice, mesto, psc }) => {
                  updateField("dodavatel", dodavatel);
                  updateField("dic", dic);
                  updateField("ulice", ulice);
                  updateField("mesto", mesto);
                  updateField("psc", psc);
                }}
              />
              <div className="review-field full">
                <label>Ulice</label>
                <input value={doklad.ulice ?? ""} onChange={(e) => updateField("ulice", e.target.value)} />
              </div>
              <div className="review-field">
                <label>Město</label>
                <input value={doklad.mesto ?? ""} onChange={(e) => updateField("mesto", e.target.value)} />
              </div>
              <div className="review-field">
                <label>PSČ</label>
                <input value={doklad.psc ?? ""} onChange={(e) => updateField("psc", e.target.value)} />
              </div>
              <div className="review-field full">
                <label>Číslo účtu dodavatele</label>
                <input
                  value={doklad.cislo_uctu ?? ""}
                  onChange={(e) => updateField("cislo_uctu", e.target.value)}
                  placeholder="123456789/0100"
                />
                {(doklad.typ === "faktura" || doklad.uctenka_zpusob !== "pokladna") && (
                  doklad.mena && doklad.mena !== "CZK" ? (
                    <p style={{ fontSize: 11.5, color: "var(--ink-faint)", margin: "4px 0 0" }}>
                      Zahraniční účet (IBAN) se do Pohody neposílá — zůstane jen tady pro tvoji potřebu.
                    </p>
                  ) : (
                    <UcetVarovani cisloUctu={doklad.cislo_uctu} />
                  )
                )}
              </div>
              <div className="review-field">
                <label>Číslo dokladu</label>
                <input value={doklad.cislo_dokladu ?? ""} onChange={(e) => updateField("cislo_dokladu", e.target.value)} />
              </div>
              <div className="review-field">
                <label>Datum vystavení</label>
                <input type="date" value={doklad.datum_vystaveni ?? ""} onChange={(e) => updateField("datum_vystaveni", e.target.value)} />
              </div>
              {doklad.typ === "faktura" && (
                <div className="review-field">
                  <label>Splatnost</label>
                  <input type="date" value={doklad.splatnost ?? ""} onChange={(e) => updateField("splatnost", e.target.value)} />
                </div>
              )}
              <div className="review-field">
                <label>Sazba DPH</label>
                <CastkaInput value={doklad.sazba_dph} onChange={(v) => updateField("sazba_dph", v)} />
              </div>
              <div className="review-field">
                <label>Bez DPH</label>
                <CastkaInput value={doklad.zaklad_bez_dph} onChange={(v) => updateField("zaklad_bez_dph", v)} />
              </div>
              <div className="review-field">
                <label>DPH</label>
                <CastkaInput value={doklad.dph} onChange={(v) => updateField("dph", v)} />
              </div>
              <div className="review-field full">
                <label>Celkem</label>
                <CastkaInput value={doklad.celkem} onChange={(v) => updateField("celkem", v)} />
              </div>
              <div className="review-field">
                <label>Měna</label>
                <input
                  value={doklad.mena ?? ""}
                  onChange={(e) => updateField("mena", e.target.value.toUpperCase() || null)}
                  placeholder="CZK"
                />
              </div>
              {doklad.mena && doklad.mena !== "CZK" && (
                <>
                  <div className="review-field">
                    <label>Kurz (Kč za {doklad.mnozstvi_meny || 1} {doklad.mena})</label>
                    <CastkaInput value={doklad.kurz} onChange={(v) => updateField("kurz", v)} />
                  </div>
                  <div className="review-field full">
                    <KurzCnb
                      mena={doklad.mena}
                      datum={doklad.datum_vystaveni}
                      onNacteno={(kurz, mnozstvi) => {
                        updateField("kurz", kurz);
                        updateField("mnozstvi_meny", mnozstvi);
                      }}
                    />
                    <p style={{ fontSize: 11, color: "var(--ink-faint)", margin: "4px 0 0" }}>
                      Částky výše (Bez DPH/DPH/Celkem) zadávej v {doklad.mena}, jak jsou na dokladu — appka je
                      pro Pohodu sama přepočítá na Kč podle kurzu.
                    </p>
                  </div>
                </>
              )}
              <div className="review-field full">
                <label>Středisko</label>
                <select value={doklad.stredisko ?? ""} onChange={(e) => updateField("stredisko", e.target.value)}>
                  <option value="">Nezařazeno</option>
                  {strediska.map((s) => (
                    <option key={s.id} value={s.nazev}>
                      {s.nazev}
                    </option>
                  ))}
                </select>
              </div>
              <div className="review-field full">
                <label>Předkontace</label>
                <select
                  value={doklad.predkontace_kod ?? ""}
                  onChange={(e) => updateField("predkontace_kod", e.target.value || null)}
                >
                  <option value="">Nevybráno</option>
                  {predkontace.map((p) => (
                    <option key={p.id} value={p.zkratka}>
                      {p.popis}
                    </option>
                  ))}
                </select>
              </div>
              {doklad.typ === "uctenka" && (
                <div className="review-field full">
                  <label>Kam účtenka patří</label>
                  <select
                    value={doklad.uctenka_zpusob ?? "zavazek"}
                    onChange={(e) => updateField("uctenka_zpusob", e.target.value as "zavazek" | "pokladna")}
                  >
                    <option value="zavazek">Ostatní závazky</option>
                    <option value="pokladna">Pokladna (placeno hotově hned)</option>
                  </select>
                </div>
              )}
              {(doklad.typ === "faktura" || doklad.uctenka_zpusob !== "pokladna") && (
                <div className="review-field full">
                  <label>Forma úhrady</label>
                  <select
                    value={doklad.forma_uhrady ?? "draft"}
                    onChange={(e) => updateField("forma_uhrady", e.target.value)}
                  >
                    <option value="draft">Příkazem (bankovní převod)</option>
                    <option value="cash">Hotově</option>
                    <option value="creditcard">Kartou</option>
                    <option value="postal">Poštovní poukázkou</option>
                    <option value="cheque">Šekem</option>
                    <option value="encashment">Inkasem</option>
                    <option value="compensation">Zápočtem</option>
                  </select>
                </div>
              )}
              <div className="review-field full">
                <label>Text k dokladu</label>
                <input
                  value={doklad.popis ?? ""}
                  onChange={(e) => updateField("popis", e.target.value)}
                  placeholder="čeho se doklad týká (nepovinné)"
                />
              </div>
            </div>

            <div className="capture-actions">
              <button className="ghost" onClick={onClose}>Zpět</button>
              <button className="primary" onClick={handleSave} disabled={saving}>
                {saving ? "Ukládám…" : "Uložit"}
              </button>
              {doklad.stav === "ke_kontrole" && (
                <button className="primary" style={{ background: "var(--green)" }} onClick={handleApprove} disabled={saving}>
                  {saving ? "…" : "Schválit"}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleDelete}
              disabled={mazani}
              style={{
                display: "block", margin: "12px auto 0", background: "none", border: "none",
                color: "var(--brick)", fontSize: 12.5, fontWeight: 700, cursor: "pointer",
              }}
            >
              {mazani ? "Mažu…" : "Smazat doklad"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
