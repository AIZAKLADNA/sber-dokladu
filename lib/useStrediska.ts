"use client";

import { useEffect, useState } from "react";

export type Stredisko = { id: string; nazev: string };

export function useStrediska(): Stredisko[] {
  const [strediska, setStrediska] = useState<Stredisko[]>([]);

  useEffect(() => {
    fetch("/api/strediska")
      .then((r) => r.json())
      .then((data) => setStrediska(data.strediska ?? []))
      .catch(() => setStrediska([]));
  }, []);

  return strediska;
}
