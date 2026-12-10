"use client";

import { useMemo, useState } from "react";
import { FilterChips } from "@/components/FilterChips";
import { formatCastka } from "@/lib/format";
import { filterPeriod, sum, type KpiDoklad } from "@/lib/kpi";

const PERIODS = [
  { value: "mesic", label: "Tento měsíc" },
  { value: "minuly", label: "Minulý měsíc" },
  { value: "rok", label: "Tento rok" },
];

export function NakladyClient({ rows }: { rows: KpiDoklad[] }) {
  const [period, setPeriod] = useState<"mesic" | "minuly" | "rok">("mesic");

  const scoped = useMemo(() => filterPeriod(rows, period), [rows, period]);
  const zaplacene = scoped.filter((r) => r.zaplaceno);
  const nezaplacene = scoped.filter((r) => !r.zaplaceno);
  const today = new Date().toISOString().slice(0, 10);
  const poSplatnosti = nezaplacene.filter((r) => r.splatnost != null && r.splatnost < today);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <FilterChips options={PERIODS} active={period} onChange={(v) => setPeriod(v as typeof period)} />

      <div className="kpi-row">
        <div className="kpi blue">
          <div className="top"><span className="label">Přijato</span><span className="count">{scoped.length}</span></div>
          <span className="value">{formatCastka(sum(scoped, "celkem"))}</span>
        </div>
        <div className="kpi green">
          <div className="top"><span className="label">Zaplaceno</span><span className="count">{zaplacene.length}</span></div>
          <span className="value">{formatCastka(sum(zaplacene, "celkem"))}</span>
        </div>
        <div className="kpi yellow">
          <div className="top"><span className="label">Čeká na platbu</span><span className="count">{nezaplacene.length}</span></div>
          <span className="value">{formatCastka(sum(nezaplacene, "celkem"))}</span>
        </div>
        <div className="kpi brick">
          <div className="top"><span className="label">Po splatnosti</span><span className="count">{poSplatnosti.length}</span></div>
          <span className="value">{formatCastka(sum(poSplatnosti, "celkem"))}</span>
        </div>
      </div>

      <div className="card">
        <h3>Náklady · DPH</h3>
        <div className="split-row"><span className="k">Celkem s DPH</span><span className="v">{formatCastka(sum(scoped, "celkem"))}</span></div>
        <div className="split-row"><span className="k">Bez DPH</span><span className="v">{formatCastka(sum(scoped, "zaklad_bez_dph"))}</span></div>
        <div className="split-row"><span className="k">DPH</span><span className="v">{formatCastka(sum(scoped, "dph"))}</span></div>
      </div>
    </div>
  );
}
