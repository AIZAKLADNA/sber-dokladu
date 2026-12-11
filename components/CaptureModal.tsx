"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStrediska } from "@/lib/useStrediska";
import { usePredkontace } from "@/lib/usePredkontace";
import { AresKontrola } from "@/components/AresKontrola";
import { mergeDalsiStrana } from "@/lib/mergeDalsiStrana";
import { CastkaInput } from "@/components/CastkaInput";
import { formatCastka, formatDenMesic } from "@/lib/format";
import { UcetVarovani } from "@/components/UcetVarovani";
import { KurzCnb } from "@/components/KurzCnb";

type Step = "type" | "loading" | "review" | "error";

type Priloha = { id: string; drive_file_url: string; poradi: number };

type MoznaDuplicita = {
  id: string;
  drive_file_url: string | null;
  datum_vystaveni: string | null;
  celkem: number | null;
  stav: string;
};

type Doklad = {
  id: string;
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
  zdroj: "foto" | "soubor" | "isdoc";
  drive_file_url: string | null;
  thumbnail_url: string | null;
};

function NahledOdkaz({ url }: { url: string | null }) {
  const row = (
    <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 13px", background: "var(--purple-pale)", borderRadius: 10 }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.8">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.5 15.5L20 20" strokeLinecap="round" />
      </svg>
      <span style={{ fontSize: 13, fontWeight: 700, color: "var(--purple)" }}>Náhled dokladu</span>
      {url && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="2" style={{ marginLeft: "auto" }}>
          <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
  return url ? <a href={url} target="_blank" rel="noreferrer">{row}</a> : row;
}

export function CaptureModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const strediska = useStrediska();
  const [step, setStep] = useState<Step>("type");
  const [docType, setDocType] = useState<"faktura" | "uctenka">("faktura");
  const [predkontace] = usePredkontace(docType);
  const [loadingLabel, setLoadingLabel] = useState("Rozpoznávám údaje z fotky…");
  const [errorMsg, setErrorMsg] = useState("");
  const [doklad, setDoklad] = useState<Doklad | null>(null);
  const [prilohy, setPrilohy] = useState<Priloha[]>([]);
  const [nahravamStranu, setNahravamStranu] = useState(false);
  const [duplicita, setDuplicita] = useState<MoznaDuplicita | null>(null);
  const [mazaniDuplicity, setMazaniDuplicity] = useState(false);

  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isdocRef = useRef<HTMLInputElement>(null);
  const strankaRef = useRef<HTMLInputElement>(null);

  function reset() {
    setStep("type");
    setDoklad(null);
    setPrilohy([]);
    setDuplicita(null);
    setErrorMsg("");
  }

  async function smazatDuplicitu() {
    if (!doklad) return;
    setMazaniDuplicity(true);
    try {
      await fetch(`/api/doklady/${doklad.id}`, { method: "DELETE" });
      handleClose();
      router.refresh();
    } finally {
      setMazaniDuplicity(false);
    }
  }

  async function pridatStranu(file: File) {
    if (!doklad) return;
    setNahravamStranu(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/doklady/${doklad.id}/prilohy`, { method: "POST", body: formData });
      const json = await res.json();
      if (json.priloha) setPrilohy((p) => [...p, json.priloha]);
      if (json.extracted) {
        setDoklad((d) => (d ? { ...d, ...mergeDalsiStrana(d, json.extracted) } : d));
      }
    } finally {
      setNahravamStranu(false);
    }
  }

  function handleClose() {
    onClose();
    reset();
  }

  async function handleImageFile(file: File, zdroj: "foto" | "soubor") {
    setLoadingLabel("Rozpoznávám údaje z fotky…");
    setStep("loading");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("typ", docType);
      fd.append("zdroj", zdroj);
      const res = await fetch("/api/doklady/extract", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Rozpoznání se nezdařilo.");
      setDoklad(json.doklad);
      setDuplicita(json.duplicita ?? null);
      setStep("review");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Nastala chyba.");
      setStep("error");
    }
  }

  async function handleIsdocFile(file: File) {
    setLoadingLabel("Načítám ISDOC soubor…");
    setStep("loading");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/doklady/isdoc", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Načtení ISDOC se nezdařilo.");
      setDoklad(json.doklad);
      setDuplicita(json.duplicita ?? null);
      setStep("review");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Nastala chyba.");
      setStep("error");
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, kind: "foto" | "soubor" | "isdoc") {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (kind === "isdoc") void handleIsdocFile(file);
    else void handleImageFile(file, kind);
  }

  async function handleConfirm() {
    if (!doklad) return;
    try {
      await fetch(`/api/doklady/${doklad.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doklad),
      });
    } catch {
      // i při selhání uložení oprav appku nezastavujeme – doklad už existuje,
      // jen se opraví případně znovu v Čeká na vyřízení
    }
    handleClose();
    router.push("/");
    router.refresh();
  }

  function updateField<K extends keyof Doklad>(key: K, value: Doklad[K]) {
    setDoklad((d) => (d ? { ...d, [key]: value } : d));
  }

  if (!open) return null;

  return (
    <div
      className="capture-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="capture-sheet">
        <div className="capture-handle" />

        {step === "type" && (
          <div>
            <div className="capture-head">
              <span>Nahrát doklad</span>
              <button className="sheet-close" onClick={handleClose}>✕</button>
            </div>
            <div className="type-row">
              <button className={`type-chip ${docType === "faktura" ? "active" : ""}`} onClick={() => setDocType("faktura")}>Faktura</button>
              <button className={`type-chip ${docType === "uctenka" ? "active" : ""}`} onClick={() => setDocType("uctenka")}>Účtenka</button>
            </div>
            <div className="capture-options">
              <button className="capture-opt" onClick={() => cameraRef.current?.click()}>
                <span className="ic-wrap">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h3l2-3h6l2 3h3v12H4z" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.3" /></svg>
                </span>
                Vyfotit
              </button>
              <button className="capture-opt" onClick={() => fileRef.current?.click()}>
                <span className="ic-wrap">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M4 16l5-5 4 4 3-3 4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                Vybrat soubor
              </button>
              <button className="capture-opt isdoc" onClick={() => isdocRef.current?.click()}>
                <span className="ic-wrap">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" /><path d="M9.5 15l2 2 3-4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                Nahrát ISDOC
              </button>
            </div>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => handleFileChange(e, "foto")} />
            <input ref={fileRef} type="file" accept="image/*,.pdf" hidden onChange={(e) => handleFileChange(e, "soubor")} />
            <input ref={isdocRef} type="file" accept=".isdoc,.xml" hidden onChange={(e) => handleFileChange(e, "isdoc")} />
          </div>
        )}

        {step === "loading" && (
          <div className="loading-box">
            <div className="spinner" />
            <p>{loadingLabel}</p>
          </div>
        )}

        {step === "error" && (
          <div>
            <div className="capture-head">
              <span>Nepovedlo se</span>
              <button className="sheet-close" onClick={handleClose}>✕</button>
            </div>
            <p style={{ fontSize: 13, color: "var(--ink-soft)" }}>{errorMsg}</p>
            <div className="capture-actions">
              <button className="ghost" onClick={handleClose}>Zavřít</button>
              <button className="primary" onClick={() => setStep("type")}>Zkusit znovu</button>
            </div>
          </div>
        )}

        {step === "review" && doklad && (
          <div>
            <div className="capture-head">
              <span>Kontrola dokladu</span>
              <button className="sheet-close" onClick={handleClose}>✕</button>
            </div>

            <div className="ocr-note">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="1.8"><path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z" /></svg>
              <span>
                {doklad.zdroj === "isdoc"
                  ? "Načteno přímo z ISDOC souboru — údaje by měly být přesné, stačí jen zkontrolovat středisko."
                  : "Vyplněno automaticky z fotky — zkontroluj a uprav, co nesedí."}
              </span>
            </div>

            {duplicita && (
              <div style={{ background: "rgba(201,106,79,0.12)", border: "1px solid rgba(201,106,79,0.3)", borderRadius: 10, padding: "11px 13px", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--brick)" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v5M12 16h.01" strokeLinecap="round" />
                  </svg>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--brick)" }}>
                    Možná duplicita — od tohohle dodavatele s tímhle číslem už jeden doklad máš
                  </span>
                </div>
                <p style={{ fontSize: 12, color: "var(--ink-soft)", margin: "0 0 8px" }}>
                  {formatDenMesic(duplicita.datum_vystaveni)} · {formatCastka(duplicita.celkem)}
                  {duplicita.stav === "vyexportovano" ? " · už vyexportováno do Pohody" : ""}
                </p>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  {duplicita.drive_file_url && (
                    <a href={duplicita.drive_file_url} target="_blank" rel="noreferrer" style={{ fontSize: 12, fontWeight: 700, color: "var(--purple)" }}>
                      Zobrazit ten původní
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={smazatDuplicitu}
                    disabled={mazaniDuplicity}
                    style={{ background: "none", border: "none", color: "var(--brick)", fontSize: 12, fontWeight: 700, cursor: "pointer", padding: 0 }}
                  >
                    {mazaniDuplicity ? "Mažu…" : "Je to duplicita, smazat tenhle nový"}
                  </button>
                </div>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 12 }}>
              <NahledOdkaz url={doklad.drive_file_url} />
              {prilohy.map((p, i) => (
                <a href={p.drive_file_url} target="_blank" rel="noreferrer" key={p.id}>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 13px", background: "var(--purple-pale)", borderRadius: 10 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.8">
                      <circle cx="10.5" cy="10.5" r="6.5" />
                      <path d="M15.5 15.5L20 20" strokeLinecap="round" />
                    </svg>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--purple)" }}>Strana {i + 2}</span>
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
                {(docType === "faktura" || doklad.uctenka_zpusob !== "pokladna") && (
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
              {docType === "faktura" && (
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
              {docType === "uctenka" && (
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
              {(docType === "faktura" || doklad.uctenka_zpusob !== "pokladna") && (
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
              <button className="ghost" onClick={() => setStep("type")}>Zpět</button>
              <button className="primary" onClick={handleConfirm}>Potvrdit doklad</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
