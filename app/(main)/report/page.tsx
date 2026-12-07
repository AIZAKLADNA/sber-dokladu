function OkIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" strokeWidth="2">
      <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PendingIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--pending)" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v4l3 2" strokeLinecap="round" />
    </svg>
  );
}

export default function ReportPage() {
  return (
    <div className="grid gap-2.5 md:grid-cols-2 md:items-start">
      <div className="glass-card col-span-2 flex flex-col gap-2.5 rounded-lg p-4">
        <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--p-brown)]/40">Náklady · listopad 2026</h3>
        <div>
          <div className="text-[11.5px] font-semibold text-[var(--p-brown)]/40">Celkem s DPH</div>
          <div className="text-[25px] font-extrabold text-[var(--p-brown)]" style={{ fontVariantNumeric: "tabular-nums" }}>
            58 420 Kč
          </div>
        </div>
        <div className="flex justify-between border-t border-[var(--p-brown)]/10 py-2 text-[13px]">
          <span className="font-semibold text-[var(--p-brown)]/70">Bez DPH</span>
          <span className="font-bold text-[var(--p-brown)]" style={{ fontVariantNumeric: "tabular-nums" }}>48 430 Kč</span>
        </div>
        <div className="flex justify-between border-t border-[var(--p-brown)]/10 py-2 text-[13px]">
          <span className="font-semibold text-[var(--p-brown)]/70">DPH</span>
          <span className="font-bold text-[var(--p-brown)]" style={{ fontVariantNumeric: "tabular-nums" }}>9 990 Kč</span>
        </div>
      </div>

      <div className="glass-card flex flex-col gap-1 rounded-lg p-4">
        <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[var(--p-brown)]/40">Úhrady · listopad 2026</h3>
        <div className="flex items-center justify-between border-t border-[var(--p-brown)]/10 py-2">
          <span className="flex items-center gap-1.5 text-[12.8px] font-semibold text-[var(--p-brown)]/70"><OkIcon />Zaplaceno</span>
          <span className="text-[13.5px] font-bold" style={{ fontVariantNumeric: "tabular-nums" }}>41 760 Kč</span>
        </div>
        <a
          href="/faktury?filtr=nezaplaceno"
          className="flex items-center justify-between border-t border-[var(--p-brown)]/10 py-2"
        >
          <span className="flex items-center gap-1.5 text-[12.8px] font-semibold text-[var(--p-brown)]/70"><PendingIcon />Nezaplaceno</span>
          <span className="text-[13.5px] font-bold" style={{ fontVariantNumeric: "tabular-nums" }}>16 660 Kč</span>
        </a>
      </div>

      <div className="glass-card flex flex-col gap-1 rounded-lg p-4">
        <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[var(--p-brown)]/40">Poslední export</h3>
        <div className="flex items-baseline justify-between py-2 text-[12.8px]">
          <span className="font-bold text-[var(--p-brown)]">Pohoda XML</span>
          <span className="text-[11.5px] text-[var(--p-brown)]/40">3. 11. 2026 · říjen</span>
        </div>
        <div className="flex items-baseline justify-between border-t border-[var(--p-brown)]/10 py-2 text-[12.8px]">
          <span className="font-bold text-[var(--p-brown)]">Přehled (Excel)</span>
          <span className="text-[11.5px] text-[var(--p-brown)]/40">1. 11. 2026 · říjen</span>
        </div>
      </div>
    </div>
  );
}
