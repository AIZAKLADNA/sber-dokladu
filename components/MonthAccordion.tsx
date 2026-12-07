"use client";

import { useState } from "react";

export function MonthAccordion({
  title,
  right,
  defaultOpen = false,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`glass-card month-acc overflow-hidden rounded-lg ${open ? "open" : ""}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3"
      >
        <span className="text-[13.5px] font-bold text-[var(--p-brown)]">{title}</span>
        <span className="flex items-center gap-2">
          {right}
          <svg
            className="chev text-[var(--p-brown)]/40"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      {open && <div className="px-4 pb-2.5">{children}</div>}
    </div>
  );
}
