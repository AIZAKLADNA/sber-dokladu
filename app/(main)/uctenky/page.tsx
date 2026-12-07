"use client";

import { useState } from "react";
import { FilterChips } from "@/components/FilterChips";
import { MonthAccordion } from "@/components/MonthAccordion";
import { DocRow } from "@/components/DocRow";

const FILTERS = [
  { value: "vse", label: "Vše" },
  { value: "kontrola", label: "Ke kontrole" },
  { value: "zpracovano", label: "Zpracováno" },
  { value: "export", label: "Vyexportováno" },
];

export default function UctenkyPage() {
  const [filter, setFilter] = useState("vse");

  return (
    <div className="flex flex-col gap-3.5">
      <FilterChips options={FILTERS} active={filter} onChange={setFilter} />

      <MonthAccordion title="Listopad 2026" defaultOpen>
        <DocRow vendor="Globus, k.s." date="15. 11." amount="587 Kč" status="pending" kind="uctenka" />
        <DocRow vendor="OMV ČR s.r.o." date="9. 11." amount="1 240 Kč" status="done" kind="uctenka" />
      </MonthAccordion>

      <MonthAccordion title="Říjen 2026">
        <DocRow vendor="Billa, spol. s r.o." date="22. 10." amount="349 Kč" status="exported" kind="uctenka" />
      </MonthAccordion>
    </div>
  );
}
