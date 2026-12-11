"use client";

import { useCallback, useEffect, useState } from "react";

export type Predkontace = { id: string; zkratka: string; popis: string };

export function usePredkontace(agenda: "faktura" | "uctenka"): [Predkontace[], () => void] {
  const [data, setData] = useState<Predkontace[]>([]);

  const nacist = useCallback(() => {
    fetch(`/api/predkontace?agenda=${agenda}`)
      .then((r) => r.json())
      .then((d) => setData(d.predkontace ?? []))
      .catch(() => setData([]));
  }, [agenda]);

  useEffect(() => {
    nacist();
  }, [nacist]);

  return [data, nacist];
}
