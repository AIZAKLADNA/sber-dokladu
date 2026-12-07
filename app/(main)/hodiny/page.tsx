"use client";

import { useState } from "react";
import { MonthAccordion } from "@/components/MonthAccordion";

const PEOPLE = [
  { id: "vp", name: "Veronika", initials: "VP" },
  { id: "jk", name: "Jana", initials: "JK" },
  { id: "pn", name: "Petra", initials: "PN" },
];

function HourRow({ day, hours }: { day: string; hours: string }) {
  return (
    <div className="flex items-center justify-between border-t border-[var(--p-brown)]/10 py-1.5 text-[12.8px] first:border-t-0">
      <span className="font-semibold text-[var(--p-brown)]">{day}</span>
      <span className="font-bold text-[var(--p-brown)]" style={{ fontVariantNumeric: "tabular-nums" }}>
        {hours}
      </span>
    </div>
  );
}

export default function HodinyPage() {
  const [person, setPerson] = useState("vp");

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex gap-2.5 overflow-x-auto py-0.5">
        {PEOPLE.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPerson(p.id)}
            className="flex shrink-0 flex-col items-center gap-1"
          >
            <span
              className="flex h-[42px] w-[42px] items-center justify-center rounded-full text-sm font-extrabold text-[var(--p-brown)]"
              style={{
                background: person === p.id ? "var(--p-cream)" : "rgba(255,255,255,0.78)",
                border: person === p.id ? "1.5px solid var(--p-rust)" : "1.5px solid transparent",
              }}
            >
              {p.initials}
            </span>
            <span className="text-[10.5px] font-semibold text-[var(--p-brown)]/60">{p.name}</span>
          </button>
        ))}
        <button type="button" className="flex shrink-0 flex-col items-center gap-1">
          <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full border-[1.5px] border-dashed border-[var(--p-brown)]/40 text-[var(--p-brown)]/40">
            +
          </span>
          <span className="text-[10.5px] font-semibold text-[var(--p-brown)]/60">Přidat</span>
        </button>
      </div>

      <MonthAccordion title="Listopad 2026" right={<span className="text-[12.5px] font-bold text-[var(--p-rust)]" style={{ fontVariantNumeric: "tabular-nums" }}>142,5 h</span>} defaultOpen>
        <HourRow day="Po 17. 11." hours="8,5 h" />
        <HourRow day="Út 18. 11." hours="7 h" />
        <HourRow day="St 19. 11." hours="–" />
        <HourRow day="Čt 20. 11." hours="9 h" />
        <HourRow day="Pá 21. 11." hours="6 h" />
      </MonthAccordion>

      <MonthAccordion title="Říjen 2026" right={<span className="text-[12.5px] font-bold text-[var(--p-rust)]" style={{ fontVariantNumeric: "tabular-nums" }}>156 h</span>}>
        <HourRow day="Pá 30. 10." hours="8 h" />
        <HourRow day="Čt 29. 10." hours="7,5 h" />
      </MonthAccordion>
    </div>
  );
}
