"use client";

import { useState } from "react";

const YEARS = [
  { year: "2024", value: 502300, x: 26, color: "rgba(138,130,150,0.5)" },
  { year: "2025", value: 548900, x: 122, color: "rgba(123,163,221,0.55)" },
  { year: "2026", value: 612400, x: 218, color: "rgba(201,106,79,0.55)" },
];
const MAX_H = 110;
const MAX_VAL = Math.max(...YEARS.map((y) => y.value));

export function PrehledYearChart() {
  const [activeYears, setActiveYears] = useState<Record<string, boolean>>({ "2026": true, "2025": true, "2024": false });

  return (
    <div className="card">
      <h3>Porovnání let</h3>
      <p style={{ fontSize: 11.5, color: "var(--ink-faint)", margin: "-6px 0 10px" }}>
        Zatím ukázková data — naplní se skutečnými čísly, až bude appka běžet déle a bude mít historii za víc let.
      </p>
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
  );
}
