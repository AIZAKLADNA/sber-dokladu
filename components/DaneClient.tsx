"use client";

import { useEffect, useState } from "react";
import { MonthNav } from "@/components/MonthNav";
import { CastkaInput } from "@/components/CastkaInput";
import { formatCastka } from "@/lib/format";
import { monthYearCs } from "@/lib/date";

type Souhrn = {
  prijateDph: number;
  prijateCelkem: number;
  vydane: { zaklad_bez_dph: number | null; dph: number | null; celkem: number | null; poznamka: string | null };
};

export function DaneClient() {
  const dnes = new Date();
  const [rok, setRok] = useState(dnes.getFullYear());
  const [mesic, setMesic] = useState(dnes.getMonth() + 1);
  const [souhrn, setSouhrn] = useState<Souhrn | null>(null);
  const [loading, setLoading] = useState(true);
  const [vydaneZaklad, setVydaneZaklad] = useState<number | null>(null);
  const [vydaneDph, setVydaneDph] = useState<number | null>(null);
  const [vydaneCelkem, setVydaneCelkem] = useState<number | null>(null);
  const [poznamka, setPoznamka] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/dane-souhrn?rok=${rok}&mesic=${mesic}`)
      .then((r) => r.json())
      .then((data: Souhrn) => {
        if (cancelled) return;
        setSouhrn(data);
        setVydaneZaklad(data.vydane.zaklad_bez_dph);
        setVydaneDph(data.vydane.dph);
        setVydaneCelkem(data.vydane.celkem);
        setPoznamka(data.vydane.poznamka ?? "");
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [rok, mesic]);

  function zmenitMesic(delta: number) {
    const d = new Date(rok, mesic - 1 + delta, 1);
    setRok(d.getFullYear());
    setMesic(d.getMonth() + 1);
  }

  async function ulozit(patch: Partial<{ zaklad_bez_dph: number | null; dph: number | null; celkem: number | null; poznamka: string }>) {
    const dataKUlozeni = {
      zaklad_bez_dph: vydaneZaklad,
      dph: vydaneDph,
      celkem: vydaneCelkem,
      poznamka,
      ...patch,
    };
    await fetch("/api/vydane-fa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rok, mesic, ...dataKUlozeni }),
    });
  }

  const prijateDph = souhrn?.prijateDph ?? 0;
  const kOdvodu = (vydaneDph ?? 0) - prijateDph;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <MonthNav
        label={monthYearCs(new Date(rok, mesic - 1, 1))}
        onPrev={() => zmenitMesic(-1)}
        onNext={() => zmenitMesic(1)}
        prevDisabled={false}
        nextDisabled={false}
      />

      <div className="card">
        <h3>Vydané faktury (ručně)</h3>
        <p style={{ fontSize: 12.5, color: "var(--ink-faint)", margin: "2px 0 0" }}>
          Dokud appka není napojená na Shoptet, zadej sem celkovou částku vydaných faktur za tenhle měsíc —
          stačí pro dopočet DPH níž.
        </p>
        <div className="review-grid" style={{ marginTop: 10 }}>
          <div className="review-field">
            <label>Základ bez DPH</label>
            <CastkaInput
              value={vydaneZaklad}
              onChange={(v) => {
                setVydaneZaklad(v);
                ulozit({ zaklad_bez_dph: v });
              }}
            />
          </div>
          <div className="review-field">
            <label>DPH</label>
            <CastkaInput
              value={vydaneDph}
              onChange={(v) => {
                setVydaneDph(v);
                ulozit({ dph: v });
              }}
            />
          </div>
          <div className="review-field full">
            <label>Celkem</label>
            <CastkaInput
              value={vydaneCelkem}
              onChange={(v) => {
                setVydaneCelkem(v);
                ulozit({ celkem: v });
              }}
            />
          </div>
          <div className="review-field full">
            <label>Poznámka</label>
            <input
              value={poznamka}
              onChange={(e) => setPoznamka(e.target.value)}
              onBlur={() => ulozit({})}
              placeholder="volitelné"
            />
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Dopočet DPH</h3>
        {loading ? (
          <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: 0 }}>Načítám…</p>
        ) : (
          <div className="split-row-list">
            <div className="split-row">
              <span className="k">DPH na výstupu (vydané faktury)</span>
              <span className="v">{formatCastka(vydaneDph ?? 0)}</span>
            </div>
            <div className="split-row">
              <span className="k">DPH na vstupu (přijaté doklady v appce)</span>
              <span className="v">{formatCastka(prijateDph)}</span>
            </div>
            <div className="split-row" style={{ borderTop: "1px solid var(--line)", paddingTop: 8, marginTop: 4 }}>
              <span className="k" style={{ fontWeight: 800 }}>
                {kOdvodu >= 0 ? "K odvodu finančnímu úřadu" : "Nadměrný odpočet"}
              </span>
              <span className="v" style={{ fontWeight: 800, color: kOdvodu >= 0 ? "var(--brick)" : "var(--green)" }}>
                {formatCastka(Math.abs(kOdvodu))}
              </span>
            </div>
          </div>
        )}
        <p style={{ fontSize: 11, color: "var(--ink-faint)", margin: "10px 0 0" }}>
          Jen orientační dopočet (DPH na výstupu mínus DPH na vstupu) — nepočítá např. krácení nároku u
          3 měsíce neuhrazených přijatých dokladů ani jiné výjimky.
        </p>
      </div>
    </div>
  );
}
