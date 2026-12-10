"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type FullDoklad = {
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
  zaplaceno: boolean;
  zdroj: string;
  drive_file_url: string | null;
  thumbnail_url: string | null;
};

export function DokladDetailModal({ id, onClose }: { id: string; onClose: () => void }) {
  const router = useRouter();
  const [doklad, setDoklad] = useState<FullDoklad | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/doklady/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        if (json.error) setError(json.error);
        else setDoklad(json.doklad);
      })
      .catch(() => !cancelled && setError("Nepodařilo se načíst doklad."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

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
            <div style={{ borderRadius: 10, overflow: "hidden", marginBottom: 12, border: "1px solid var(--card-border)" }}>
              {doklad.zdroj === "isdoc" ? (
                <a href={doklad.drive_file_url ?? undefined} target="_blank" rel="noreferrer">
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, background: "var(--purple-pale)" }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.6"><path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" /></svg>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--purple)" }}>Otevřít ISDOC na Disku</span>
                  </div>
                </a>
              ) : doklad.thumbnail_url ? (
                <a href={doklad.drive_file_url ?? undefined} target="_blank" rel="noreferrer">
                  <img src={doklad.thumbnail_url} alt="Náhled dokladu" style={{ width: "100%", display: "block" }} />
                </a>
              ) : (
                (() => {
                  const content = (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, background: "var(--purple-pale)" }}>
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="1.6">
                        <path d="M4 7h3l2-3h6l2 3h3v12H4z" strokeLinejoin="round" />
                        <circle cx="12" cy="13" r="3.2" />
                      </svg>
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--purple)" }}>
                        {doklad.drive_file_url ? "Náhled zatím není k dispozici — otevřít na Disku" : "Náhled zatím není k dispozici"}
                      </span>
                    </div>
                  );
                  return doklad.drive_file_url ? (
                    <a href={doklad.drive_file_url} target="_blank" rel="noreferrer">{content}</a>
                  ) : content;
                })()
              )}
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
              <button className="ghost" onClick={onClose}>Zpět</button>
              <button className="primary" onClick={handleSave} disabled={saving}>
                {saving ? "Ukládám…" : "Uložit"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
