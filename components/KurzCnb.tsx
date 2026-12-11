"use client";

import { useState } from "react";

export function KurzCnb({
  mena,
  datum,
  onNacteno,
}: {
  mena: string | null;
  datum: string | null;
  onNacteno: (kurz: number, mnozstvi: number) => void;
}) {
  const [stav, setStav] = useState<"idle" | "loading" | "error">("idle");
  const [chyba, setChyba] = useState("");

  async function nacist() {
    if (!mena || mena.toUpperCase() === "CZK" || !datum) return;
    setStav("loading");
    setChyba("");
    try {
      const res = await fetch(`/api/cnb-kurz?mena=${encodeURIComponent(mena)}&datum=${datum}`);
      const json = await res.json();
      if (!res.ok) {
        setStav("error");
        setChyba(json.error || "Nepodařilo se načíst kurz.");
        return;
      }
      onNacteno(json.kurz, json.mnozstvi);
      setStav("idle");
    } catch {
      setStav("error");
      setChyba("Nepodařilo se načíst kurz.");
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <button
        type="button"
        className="icon-btn"
        style={{ width: "auto", borderRadius: 8, padding: "7px 11px", fontSize: 12, fontWeight: 700, alignSelf: "flex-start" }}
        onClick={nacist}
        disabled={!mena || mena.toUpperCase() === "CZK" || !datum || stav === "loading"}
      >
        {stav === "loading" ? "Načítám…" : "Načíst kurz ČNB"}
      </button>
      {stav === "error" && <p style={{ fontSize: 11.5, color: "var(--brick)", margin: 0 }}>{chyba}</p>}
    </div>
  );
}
