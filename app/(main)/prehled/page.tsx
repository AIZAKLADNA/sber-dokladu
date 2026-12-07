"use client";

import { useState } from "react";
import { FilterChips } from "@/components/FilterChips";

const PERIODS = [
  { value: "mesic", label: "Tento měsíc" },
  { value: "minuly", label: "Minulý měsíc" },
  { value: "rok", label: "Tento rok" },
];

const YEARS = [
  { year: "2024", value: 502300, x: 26, color: "rgba(138,130,150,0.5)" },
  { year: "2025", value: 548900, x: 122, color: "rgba(123,163,221,0.55)" },
  { year: "2026", value: 612400, x: 218, color: "rgba(201,106,79,0.55)" },
];
const MAX_H = 110;
const MAX_VAL = Math.max(...YEARS.map((y) => y.value));

export default function PrehledPage() {
  const [period, setPeriod] = useState("mesic");
  const [activeYears, setActiveYears] = useState<Record<string, boolean>>({ "2026": true, "2025": true, "2024": false });

  return (
    <>
      <h1 className="big-title">Přehled</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <FilterChips options={PERIODS} active={period} onChange={setPeriod} />

        <div className="kpi-row">
          <div className="kpi brick">
            <div className="top"><span className="label">Nezaplacené faktury</span><span className="count">2</span></div>
            <span className="value">16 660 Kč</span>
          </div>
          <div className="kpi brick" data-tooltip="3+ měsíce po splatnosti — riziko vrácení uplatněného DPH">
            <div className="top"><span className="label">Nutno zaplatit</span><span className="count">1</span></div>
            <span className="value">10 510 Kč</span>
          </div>
          <div className="kpi blue">
            <div className="top"><span className="label">Přijaté faktury dnes</span><span className="count">1</span></div>
            <span className="value">2 480 Kč</span>
          </div>
          <div className="kpi pink">
            <div className="top"><span className="label">Přijaté účtenky dnes</span><span className="count">2</span></div>
            <span className="value">1 827 Kč</span>
          </div>
          <div className="kpi yellow">
            <div className="top"><span className="label">Ke zpracování</span><span className="count">7</span></div>
            <span className="value">celkem položek</span>
          </div>
        </div>

        <div className="card">
          <h3>Nezaplacené faktury</h3>
          <div className="due-table">
            <div className="due-head"><span>Splatnost</span><span>Dodavatel</span><span>Částka</span></div>
            <div className="due-row">
              <span className="d-date">25. 11.</span>
              <span className="d-vendor">ČEZ Prodej, a.s.</span>
              <span className="d-amt">6 150 Kč</span>
            </div>
            <div className="due-row">
              <span className="d-date">27. 11.</span>
              <span className="d-vendor">Obaly Vrba s.r.o.</span>
              <span className="d-amt">10 510 Kč</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3>Porovnání let</h3>
          <div className="year-chip-row">
            {YEARS.map((y) => (
              <button
                key={y.year}
                className={`chip ${activeYears[y.year] ? "active" : ""}`}
                onClick={() => setActiveYears((prev) => ({ ...prev, [y.year]: !prev[y.year] }))}
              >
                {y.year}
              </button>
            ))}
          </div>
          <svg width="100%" height="150" viewBox="0 0 300 150" preserveAspectRatio="xMidYMid meet">
            {YEARS.map((y) => {
              const h = Math.round((y.value / MAX_VAL) * MAX_H);
              const top = 126 - h;
              const cx = y.x + 28;
              return (
                <g key={y.year} className={`ybar ${activeYears[y.year] ? "" : "dim"}`}>
                  <rect x={y.x} y={top} width={56} height={h} rx={6} fill={y.color} />
                  <text x={cx} y={top - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink)">
                    {y.value.toLocaleString("cs-CZ")} Kč
                  </text>
                  <text x={cx} y={142} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-faint)">
                    {y.year}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </>
  );
}
