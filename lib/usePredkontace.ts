"use client";

import { useEffect, useState } from "react";

export type Predkontace = { id: string; zkratka: string; popis: string };

export function usePredkontace(agenda: "faktura" | "uctenka"): Predkontace[] {
  const [data, setData] = useState<Predkontace[]>([]);

  useEffect(() => {
    fetch(`/api/predkontace?agenda=${agenda}`)
      .then((r) => r.json())
      .then((d) => setData(d.predkontace ?? []))
      .catch(() => setData([]));
  }, [agenda]);

  return data;
}
