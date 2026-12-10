"use client";

import { useState } from "react";

type AresVysledek = {
  obchodniJmeno: string | null;
  dic: string | null;
  sidlo: string | null;
  ulice: string | null;
  mesto: string | null;
  psc: string | null;
};

export function AresKontrola({
  ico,
  dic,
  onPouzit,
}: {
  ico: string | null;
  dic: string | null;
  onPouzit: (data: { dodavatel: string; dic: string | null; ulice: string | null; mesto: string | null; psc: string | null }) => void;
}) {
  const [stav, setStav] = useState<"idle" | "loading" | "error" | "ok">("idle");
  const [vysledek, setVysledek] = useState<AresVysledek | null>(null);
  const [chyba, setChyba] = useState("");

  async function overit() {
    if (!ico) return;
    setStav("loading");
    setChyba("");
    try {
      const res = await fetch(`/api/ares/${encodeURIComponent(ico)}`);
      const json = await res.json();
      if (!res.ok) {
        setStav("error");
        setChyba(json.error || "Nepodařilo se ověřit.");
        return;
      }
      setVysledek(json);
      setStav("ok");
    } catch {
      setStav("error");
      setChyba("Nepodařilo se ověřit.");
    }
  }

  const shodaDic =
    vysledek?.dic && dic
      ? vysledek.dic.replace(/\s/g, "").toUpperCase() === dic.replace(/\s/g, "").toUpperCase()
      : null;

  return (
    <div className="review-field full" style={{ gap: 7 }}>
      <button
        type="button"
        className="icon-btn"
        style={{ width: "auto", borderRadius: 8, padding: "9px 13px", fontSize: 12.5, fontWeight: 700, alignSelf: "flex-start" }}
        onClick={overit}
        disabled={!ico || stav === "loading"}
      >
        {stav === "loading" ? "Ověřuju v ARESu…" : "Ověřit IČO/DIČ v ARESu"}
      </button>

      {stav === "error" && <p style={{ fontSize: 12, color: "var(--brick)", margin: 0 }}>{chyba}</p>}

      {stav === "ok" && vysledek && (
        <div style={{ fontSize: 12.5, background: "var(--purple-pale)", borderRadius: 8, padding: "9px 11px" }}>
          <div style={{ fontWeight: 700, color: "var(--ink)" }}>{vysledek.obchodniJmeno || "Nenalezeno"}</div>
          {vysledek.sidlo && (
            <div style={{ color: "var(--ink-faint)", marginTop: 2 }}>{vysledek.sidlo}</div>
          )}
          <div style={{ color: "var(--ink-faint)", marginTop: 2 }}>
            DIČ dle ARES: {vysledek.dic || "—"}
            {shodaDic === true && <span style={{ color: "var(--green)", fontWeight: 700 }}> ✓ sedí</span>}
            {shodaDic === false && <span style={{ color: "var(--brick)", fontWeight: 700 }}> ⚠ neshoduje se</span>}
          </div>
          <button
            type="button"
            onClick={() =>
              onPouzit({
                dodavatel: vysledek.obchodniJmeno ?? "",
                dic: vysledek.dic,
                ulice: vysledek.ulice,
                mesto: vysledek.mesto,
                psc: vysledek.psc,
              })
            }
            style={{ marginTop: 6, background: "none", border: "none", color: "var(--purple)", fontWeight: 700, fontSize: 12, cursor: "pointer", padding: 0 }}
          >
            Použít tyto údaje
          </button>
        </div>
      )}
    </div>
  );
}
