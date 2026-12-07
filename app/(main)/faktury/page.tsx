"use client";

import { useState } from "react";
import { FilterChips } from "@/components/FilterChips";
import { MonthNav } from "@/components/MonthNav";
import { DocRow, DocsHead, type DocStatus } from "@/components/DocRow";

const FILTERS = [
  { value: "vse", label: "Vše" },
  { value: "kontrola", label: "Ke kontrole" },
  { value: "zpracovano", label: "Zpracováno" },
  { value: "export", label: "Vyexportováno" },
  { value: "nezaplaceno", label: "Nezaplaceno" },
];

type Row = { vendor: string; due: string; amount: string; status: DocStatus; unpaid?: boolean };
type Month = { label: string; rows: Row[] };

const MONTHS: Month[] = [
  {
    label: "Listopad 2026",
    rows: [
      { vendor: "Papírnictví Krejčí s.r.o.", due: "28. 11.", amount: "2 480 Kč", status: "pending" },
      { vendor: "ČEZ Prodej, a.s.", due: "25. 11.", amount: "6 150 Kč", status: "done", unpaid: true },
    ],
  },
  {
    label: "Říjen 2026",
    rows: [{ vendor: "Google Ireland Ltd.", due: "17. 10.", amount: "890 Kč", status: "exported" }],
  },
];

export default function FakturyPage() {
  const [filter, setFilter] = useState("vse");
  const [i, setI] = useState(0);
  const month = MONTHS[i];

  return (
    <>
      <h1 className="big-title">Faktury</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <FilterChips options={FILTERS} active={filter} onChange={setFilter} />

        <MonthNav
          label={month.label}
          onPrev={() => setI((v) => Math.min(v + 1, MONTHS.length - 1))}
          onNext={() => setI((v) => Math.max(v - 1, 0))}
          prevDisabled={i >= MONTHS.length - 1}
          nextDisabled={i <= 0}
          actions={
            <>
              <button className="icon-btn primary" aria-label="Pohoda XML" data-tooltip="Pohoda XML">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v12" strokeLinecap="round" /><path d="M8 11l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 18h16" strokeLinecap="round" /></svg>
              </button>
              <button className="icon-btn" aria-label="Přehled PDF" data-tooltip="Přehled PDF" onClick={() => window.print()}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 9V3h12v6" strokeLinecap="round" strokeLinejoin="round" /><rect x="4" y="9" width="16" height="8" rx="1.5" /><path d="M6 14h12v7H6z" /></svg>
              </button>
            </>
          }
        />

        <div className="card">
          <DocsHead />
          <div>
            {month.rows.map((r, idx) => (
              <DocRow key={idx} {...r} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
