"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Step = "type" | "loading" | "review" | "error";

type Doklad = {
  id: string;
  dodavatel: string | null;
  cislo_dokladu: string | null;
  datum_vystaveni: string | null;
  splatnost: string | null;
  sazba_dph: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  celkem: number | null;
  stredisko: string | null;
  zdroj: "foto" | "soubor" | "isdoc";
  drive_file_url: string | null;
  thumbnail_url: string | null;
};

function PhotoPlaceholder({ url }: { url: string | null }) {
  const content = (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, background: "var(--purple-pale)" }}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.6">
        <path d="M4 7h3l2-3h6l2 3h3v12H4z" strokeLinejoin="round" />
        <circle cx="12" cy="13" r="3.2" />
      </svg>
      <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--purple)" }}>
        {url ? "Náhled zatím není k dispozici — otevřít na Disku" : "Náhled zatím není k dispozici"}
      </span>
    </div>
  );
  return url ? <a href={url} target="_blank" rel="noreferrer">{content}</a> : content;
}

function IsdocBox({ url }: { url: string | null }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, background: "var(--purple-pale)" }}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.6">
        <path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" />
        <path d="M9.5 15l2 2 3-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--purple)" }}>ISDOC soubor</div>
        <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>
          {url ? <a href={url} target="_blank" rel="noreferrer">Otevřít na Disku</a> : "Načteno přímo ze souboru"}
        </div>
      </div>
    </div>
  );
}

export function CaptureModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("type");
  const [docType, setDocType] = useState<"faktura" | "uctenka">("faktura");
  const [loadingLabel, setLoadingLabel] = useState("Rozpoznávám údaje z fotky…");
  const [errorMsg, setErrorMsg] = useState("");
  const [doklad, setDoklad] = useState<Doklad | null>(null);

  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isdocRef = useRef<HTMLInputElement>(null);

  function reset() {
    setStep("type");
    setDoklad(null);
    setErrorMsg("");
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

            <div style={{ borderRadius: 10, overflow: "hidden", marginBottom: 12, border: "1px solid var(--card-border)" }}>
              {doklad.zdroj === "isdoc" ? (
                <IsdocBox url={doklad.drive_file_url} />
              ) : doklad.thumbnail_url ? (
                <a href={doklad.drive_file_url ?? undefined} target="_blank" rel="noreferrer">
                  <img src={doklad.thumbnail_url} alt="Náhled dokladu" style={{ width: "100%", display: "block" }} />
                </a>
              ) : (
                <PhotoPlaceholder url={doklad.drive_file_url} />
              )}
            </div>

            <div className="review-grid">
              <div className="review-field full">
                <label>Dodavatel</label>
                <input value={doklad.dodavatel ?? ""} onChange={(e) => updateField("dodavatel", e.target.value)} />
              </div>
              <div className="review-field">
                <label>Číslo dokladu</label>
                <input value={doklad.cislo_dokladu ?? ""} onChange={(e) => updateField("cislo_dokladu", e.target.value)} />
              </div>
              <div className="review-field">
                <label>Datum vystavení</label>
                <input value={doklad.datum_vystaveni ?? ""} onChange={(e) => updateField("datum_vystaveni", e.target.value)} />
              </div>
              <div className="review-field">
                <label>Splatnost</label>
                <input value={doklad.splatnost ?? ""} onChange={(e) => updateField("splatnost", e.target.value)} />
              </div>
              <div className="review-field">
                <label>Sazba DPH</label>
                <input value={doklad.sazba_dph ?? ""} onChange={(e) => updateField("sazba_dph", Number(e.target.value) || null)} />
              </div>
              <div className="review-field">
                <label>Bez DPH</label>
                <input value={doklad.zaklad_bez_dph ?? ""} onChange={(e) => updateField("zaklad_bez_dph", Number(e.target.value) || null)} />
              </div>
              <div className="review-field">
                <label>DPH</label>
                <input value={doklad.dph ?? ""} onChange={(e) => updateField("dph", Number(e.target.value) || null)} />
              </div>
              <div className="review-field full">
                <label>Celkem</label>
                <input value={doklad.celkem ?? ""} onChange={(e) => updateField("celkem", Number(e.target.value) || null)} />
              </div>
              <div className="review-field full">
                <label>Středisko</label>
                <select value={doklad.stredisko ?? ""} onChange={(e) => updateField("stredisko", e.target.value)}>
                  <option value="">Nezařazeno</option>
                  <option>Administrativa</option>
                  <option>Výroba</option>
                  <option>Prodejna</option>
                  <option>Marketing</option>
                </select>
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
