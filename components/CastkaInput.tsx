"use client";

import { useEffect, useRef, useState } from "react";
import { parseCastku } from "@/lib/format";

/**
 * Textové pole pro částku, které si drží vlastní rozepsaný text, dokud se píše -
 * obyčejný <input value={cislo}> by po každém znaku (hned po napsání čárky)
 * přepsal text zpátky na zformátované číslo a čárku by nešlo dopsat.
 *
 * lastPushed hlídá, jestli se `value` změnilo kvůli nám (naše vlastní psaní)
 * nebo zvenku (např. doplnění částky z další přidané strany dokladu) -
 * jen ve druhém případě se má rozepsaný text přepsat.
 */
export function CastkaInput({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  const [text, setText] = useState(value == null ? "" : String(value).replace(".", ","));
  const lastPushed = useRef(value);

  useEffect(() => {
    if (value === lastPushed.current) return;
    lastPushed.current = value;
    setText(value == null ? "" : String(value).replace(".", ","));
  }, [value]);

  return (
    <input
      inputMode="decimal"
      value={text}
      onChange={(e) => {
        const t = e.target.value;
        setText(t);
        const parsed = parseCastku(t);
        lastPushed.current = parsed;
        onChange(parsed);
      }}
    />
  );
}
