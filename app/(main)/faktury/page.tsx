"use client";

import { useState } from "react";
import { FilterChips } from "@/components/FilterChips";
import { MonthAccordion } from "@/components/MonthAccordion";
import { DocRow } from "@/components/DocRow";
import { DetailSheet, type DokladDetail } from "@/components/DetailSheet";

const FILTERS = [
  { value: "vse", label: "Vše" },
  { value: "kontrola", label: "Ke kontrole" },
  { value: "zpracovano", label: "Zpracováno" },
  { value: "export", label: "Vyexportováno" },
  { value: "nezaplaceno", label: "Nezaplaceno" },
];

const SAMPLE_DETAIL: DokladDetail = {
  dodavatel: "Papírnictví Krejčí s.r.o.",
  cislo: "2026-114",
  datum: "14. 11. 2026",
  splatnost: "28. 11. 2026",
  sazba: "21 %",
  bezDph: "2 049,59 Kč",
  dph: "430,41 Kč",
  celkem: "2 480 Kč",
  stredisko: "Administrativa",
};

export default function FakturyPage() {
  const [filter, setFilter] = useState("vse");
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3.5">
      <FilterChips options={FILTERS} active={filter} onChange={setFilter} />

      <MonthAccordion title="Listopad 2026" defaultOpen>
        <DocRow vendor="Papírnictví Krejčí s.r.o." date="14. 11." amount="2 480 Kč" status="pending" onClick={() => setSheetOpen(true)} />
        <DocRow vendor="Obaly Vrba s.r.o." date="13. 11." amount="4 960 Kč" status="pending" />
        <DocRow vendor="ČEZ Prodej, a.s." date="11. 11." amount="6 150 Kč" status="done" unpaid />
      </MonthAccordion>

      <MonthAccordion title="Říjen 2026">
        <DocRow vendor="Česká pošta, s.p." date="6. 10." amount="1 290 Kč" status="exported" />
        <DocRow vendor="Google Ireland Ltd." date="3. 10." amount="890 Kč" status="exported" />
      </MonthAccordion>

      <DetailSheet open={sheetOpen} onClose={() => setSheetOpen(false)} doklad={SAMPLE_DETAIL} />
    </div>
  );
}
