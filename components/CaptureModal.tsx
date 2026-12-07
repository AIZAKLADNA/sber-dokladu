"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Step = "type" | "loading" | "review";

const PHOTO_SVG = (
  <svg width="100%" height="120" viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice">
    <rect width="200" height="140" fill="#efe3d6" />
    <rect x="34" y="12" width="132" height="116" rx="4" fill="#fffaf4" stroke="#d6cabb" />
    <rect x="52" y="30" width="96" height="8" rx="2" fill="#c29e7e" />
    <rect x="52" y="50" width="70" height="5" rx="2" fill="#e3d7c8" />
    <rect x="52" y="64" width="80" height="5" rx="2" fill="#e3d7c8" />
    <rect x="52" y="90" width="96" height="8" rx="2" fill="#903917" />
  </svg>
);

function IsdocBox() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, background: "var(--purple-pale)" }}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.6">
        <path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" />
        <path d="M9.5 15l2 2 3-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--purple)" }}>faktura-2026114.isdoc</div>
        <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>Načteno přímo ze souboru</div>
      </div>
    </div>
  );
}

export function CaptureModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("type");
  const [docType, setDocType] = useState<"faktura" | "uctenka">("faktura");
  const [isIsdoc, setIsIsdoc] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("Rozpoznávám údaje z fotky…");

  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isdocRef = useRef<HTMLInputElement>(null);

  function reset() {
    setStep("type");
  }

  function handleClose() {
    onClose();
    reset();
  }

  function startProcessing(label: string, isdoc: boolean) {
    setLoadingLabel(label);
    setIsIsdoc(isdoc);
    setStep("loading");
    setTimeout(() => setStep("review"), isdoc ? 500 : 1200);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, isdoc: boolean) {
    if (e.target.files && e.target.files.length > 0) {
      startProcessing(isdoc ? "Načítám ISDOC soubor…" : "Rozpoznávám údaje z fotky…", isdoc);
    }
    e.target.value = "";
  }

  function handleConfirm() {
    handleClose();
    router.push("/");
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
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => handleFileChange(e, false)} />
            <input ref={fileRef} type="file" accept="image/*,.pdf" hidden onChange={(e) => handleFileChange(e, false)} />
            <input ref={isdocRef} type="file" accept=".isdoc,.xml" hidden onChange={(e) => handleFileChange(e, true)} />
          </div>
        )}

        {step === "loading" && (
          <div className="loading-box">
            <div className="spinner" />
            <p>{loadingLabel}</p>
          </div>
        )}

        {step === "review" && (
          <div>
            <div className="capture-head">
              <span>Kontrola dokladu</span>
              <button className="sheet-close" onClick={handleClose}>✕</button>
            </div>

            <div className="ocr-note">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="1.8"><path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z" /></svg>
              <span>
                {isIsdoc
                  ? "Načteno přímo z ISDOC souboru — údaje jsou přesné, stačí jen zkontrolovat středisko."
                  : "Vyplněno automaticky z fotky — zkontroluj a uprav, co nesedí."}
              </span>
            </div>

            <div style={{ borderRadius: 10, overflow: "hidden", marginBottom: 12, border: "1px solid var(--card-border)" }}>
              {isIsdoc ? <IsdocBox /> : PHOTO_SVG}
            </div>

            <div className="review-grid">
              <div className="review-field full"><label>Dodavatel</label><input defaultValue="Papírnictví Krejčí s.r.o." /></div>
              <div className="review-field"><label>Číslo dokladu</label><input defaultValue="2026-114" /></div>
              <div className="review-field"><label>Datum vystavení</label><input defaultValue="14. 11. 2026" /></div>
              <div className="review-field"><label>Splatnost</label><input defaultValue="28. 11. 2026" /></div>
              <div className="review-field">
                <label>Sazba DPH</label>
                <select><option>21 %</option><option>12 %</option><option>0 %</option></select>
              </div>
              <div className="review-field"><label>Bez DPH</label><input defaultValue="2 049,59 Kč" /></div>
              <div className="review-field"><label>DPH</label><input defaultValue="430,41 Kč" /></div>
              <div className="review-field full"><label>Celkem</label><input defaultValue="2 480 Kč" /></div>
              <div className="review-field full">
                <label>Středisko</label>
                <select><option>Administrativa</option><option>Výroba</option><option>Prodejna</option><option>Marketing</option></select>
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
