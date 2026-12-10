"use client";

import { useMemo, useState } from "react";
import { FilterChips } from "@/components/FilterChips";
import { MonthNav } from "@/components/MonthNav";
import { DocRow, DocsHead } from "@/components/DocRow";
import { DokladDetailModal } from "@/components/DokladDetailModal";
import type { MonthGroup } from "@/lib/doklady";

const FAKTURY_FILTERS = [
  { value: "vse", label: "Vše" },
  { value: "ke_kontrole", label: "Ke kontrole" },
  { value: "zpracovano", label: "Zpracováno" },
  { value: "vyexportovano", label: "Vyexportováno" },
  { value: "nezaplaceno", label: "Nezaplaceno" },
];

export function DokladyBrowser({
  months,
  showPohodaExport,
  typ,
}: {
  months: MonthGroup[];
  showPohodaExport: boolean;
  typ?: "faktura" | "uctenka";
}) {
  const [filter, setFilter] = useState("vse");
  const [i, setI] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [hledani, setHledani] = useState("");

  const hledaniAktivni = hledani.trim().length > 0;

  const vysledkyHledani = useMemo(() => {
    if (!hledaniAktivni) return [];
    const q = hledani.trim().toLocaleLowerCase("cs");
    return months
      .flatMap((m) => m.rows)
      .filter(
        (r) => r.vendor.toLocaleLowerCase("cs").includes(q) || (r.cisloDokladu ?? "").toLocaleLowerCase("cs").includes(q)
      );
  }, [months, hledani, hledaniAktivni]);

  const month = months[i];
  const visibleRows = useMemo(() => {
    const zdroj = hledaniAktivni ? vysledkyHledani : month ? month.rows : [];
    if (filter === "vse") return zdroj;
    if (filter === "nezaplaceno") return zdroj.filter((r) => r.unpaid);
    return zdroj.filter((r) => r.status === (
      filter === "ke_kontrole" ? "pending" : filter === "zpracovano" ? "done" : "exported"
    ));
  }, [month, filter, hledaniAktivni, vysledkyHledani]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="search-row">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--ink-faint)" strokeWidth="2">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5L20 20" strokeLinecap="round" />
        </svg>
        <input
          value={hledani}
          onChange={(e) => setHledani(e.target.value)}
          placeholder="Hledat podle dodavatele nebo čísla dokladu…"
        />
        {hledaniAktivni && (
          <button type="button" className="search-clear" onClick={() => setHledani("")} aria-label="Zrušit hledání">
            ✕
          </button>
        )}
      </div>

      <FilterChips options={FAKTURY_FILTERS} active={filter} onChange={setFilter} />

      {months.length === 0 ? (
        <div className="card">
          <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: 0 }}>
            Zatím žádné doklady — přidáš je tlačítkem „Nahrát doklad".
          </p>
        </div>
      ) : (
        <>
          {hledaniAktivni ? (
            <div className="month-nav">
              <span className="month-nav-label">
                {vysledkyHledani.length} {vysledkyHledani.length === 1 ? "výsledek" : "výsledků"}
              </span>
            </div>
          ) : (
            <MonthNav
              label={month.label}
              onPrev={() => setI((v) => Math.min(v + 1, months.length - 1))}
              onNext={() => setI((v) => Math.max(v - 1, 0))}
              prevDisabled={i >= months.length - 1}
              nextDisabled={i <= 0}
              actions={
                <>
                  {showPohodaExport && typ === "uctenka" && (
                    <>
                      <a
                        className="icon-btn primary"
                        aria-label="Export - Ostatní závazky"
                        data-tooltip="Export - Ostatní závazky"
                        href={`/api/export/pohoda?rok=${month.rok}&mesic=${month.mesic}&typ=uctenka&zpusob=zavazek`}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v12" strokeLinecap="round" /><path d="M8 11l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 18h16" strokeLinecap="round" /></svg>
                      </a>
                      <a
                        className="icon-btn primary"
                        aria-label="Export - Pokladna"
                        data-tooltip="Export - Pokladna"
                        href={`/api/export/pohoda?rok=${month.rok}&mesic=${month.mesic}&typ=uctenka&zpusob=pokladna`}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="7" width="18" height="12" rx="1.5" /><path d="M3 10h18M8 15h3" strokeLinecap="round" /></svg>
                      </a>
                    </>
                  )}
                  {showPohodaExport && typ !== "uctenka" && (
                    <a
                      className="icon-btn primary"
                      aria-label="Pohoda XML"
                      data-tooltip="Pohoda XML"
                      href={`/api/export/pohoda?rok=${month.rok}&mesic=${month.mesic}&typ=${typ ?? "faktura"}`}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v12" strokeLinecap="round" /><path d="M8 11l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 18h16" strokeLinecap="round" /></svg>
                    </a>
                  )}
                  <button className="icon-btn" aria-label="Přehled PDF" data-tooltip="Přehled PDF" onClick={() => window.print()}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 9V3h12v6" strokeLinecap="round" strokeLinejoin="round" /><rect x="4" y="9" width="16" height="8" rx="1.5" /><path d="M6 14h12v7H6z" /></svg>
                  </button>
                </>
              }
            />
          )}
          <div className="card">
            <DocsHead />
            <div>
              {visibleRows.length === 0 ? (
                <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: "8px 0 0" }}>
                  {hledaniAktivni ? "Nic takového se nenašlo." : "V tomhle měsíci podle filtru nic není."}
                </p>
              ) : (
                visibleRows.map((r) => <DocRow key={r.id} {...r} onClick={() => setOpenId(r.id)} />)
              )}
            </div>
          </div>
        </>
      )}

      {openId && <DokladDetailModal id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
