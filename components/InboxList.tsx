"use client";

import { useState } from "react";
import { ApproveButton } from "@/components/ApproveButton";
import { DokladDetailModal } from "@/components/DokladDetailModal";
import { formatCastka, formatDenMesic } from "@/lib/format";

type DokladRow = {
  id: string;
  typ: "faktura" | "uctenka";
  dodavatel: string | null;
  datum_vystaveni: string | null;
  celkem: number | null;
  zdroj: string;
};

const ZDROJ_LABEL: Record<string, string> = {
  foto: "rozpoznáno z fotky",
  soubor: "rozpoznáno ze souboru",
  isdoc: "načteno z ISDOC",
  rucne: "zadáno ručně",
};

export function InboxList({ rows }: { rows: DokladRow[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      {rows.map((r) => (
        <div className="inbox-row" key={r.id} onClick={() => setOpenId(r.id)} style={{ cursor: "pointer" }}>
          <span className="dot" />
          <div className="info">
            <div className="vendor">{r.dodavatel || "Neznámý dodavatel"}</div>
            <div className="meta">
              {r.typ === "faktura" ? "Faktura" : "Účtenka"} · {formatDenMesic(r.datum_vystaveni)} ·{" "}
              {ZDROJ_LABEL[r.zdroj] ?? r.zdroj}
            </div>
          </div>
          <span className="amount">{formatCastka(r.celkem)}</span>
          <div onClick={(e) => e.stopPropagation()}>
            <ApproveButton id={r.id} />
          </div>
        </div>
      ))}

      {openId && <DokladDetailModal id={openId} onClose={() => setOpenId(null)} />}
    </>
  );
}
