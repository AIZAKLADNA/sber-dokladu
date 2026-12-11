"use client";

import { parseUcet } from "@/lib/pohoda";

export function UcetVarovani({ cisloUctu }: { cisloUctu: string | null }) {
  if (!cisloUctu || !cisloUctu.trim()) {
    return (
      <p style={{ fontSize: 11.5, color: "var(--brick)", margin: "4px 0 0" }}>
        ⚠ Chybí číslo účtu dodavatele — doplň ho v Nastavení u dodavatele, ať se příště vyplní samo.
      </p>
    );
  }
  if (!parseUcet(cisloUctu)) {
    return (
      <p style={{ fontSize: 11.5, color: "var(--brick)", margin: "4px 0 0" }}>
        ⚠ Nesedí formát — očekává se „123456789/0100". V tomhle tvaru se účet do Pohody nepošle.
      </p>
    );
  }
  return null;
}
