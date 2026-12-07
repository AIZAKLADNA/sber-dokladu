"use client";

import { useState } from "react";
import { FilterChips } from "@/components/FilterChips";

const PERIODS = [
  { value: "mesic", label: "Tento měsíc" },
  { value: "minuly", label: "Minulý měsíc" },
  { value: "rok", label: "Tento rok" },
];

export default function NakladyPage() {
  const [period, setPeriod] = useState("mesic");

  return (
    <>
      <h1 className="big-title">Náklady</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <FilterChips options={PERIODS} active={period} onChange={setPeriod} />

        <div className="kpi-row">
          <div className="kpi blue"><div className="top"><span className="label">Přijato</span><span className="count">14</span></div><span className="value">58 420 Kč</span></div>
          <div className="kpi green"><div className="top"><span className="label">Zaplaceno</span><span className="count">11</span></div><span className="value">41 760 Kč</span></div>
          <div className="kpi yellow"><div className="top"><span className="label">Čeká na platbu</span><span className="count">1</span></div><span className="value">6 150 Kč</span></div>
          <div className="kpi brick"><div className="top"><span className="label">Po splatnosti</span><span className="count">2</span></div><span className="value">10 510 Kč</span></div>
        </div>

        <div className="card">
          <h3>Náklady · DPH</h3>
          <div className="split-row"><span className="k">Celkem s DPH</span><span className="v">58 420 Kč</span></div>
          <div className="split-row"><span className="k">Bez DPH</span><span className="v">48 430 Kč</span></div>
          <div className="split-row"><span className="k">DPH</span><span className="v">9 990 Kč</span></div>
        </div>
      </div>
    </>
  );
}
