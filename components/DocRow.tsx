export type DocStatus = "pending" | "done" | "exported";

const STATUS_LABEL: Record<DocStatus, string> = {
  pending: "ke kontrole",
  done: "zpracováno",
  exported: "v Pohodě",
};

const STATUS_CLASS: Record<DocStatus, string> = {
  pending: "pill-pending",
  done: "pill-done",
  exported: "pill-exported",
};

export function DocRow({
  vendor,
  date,
  amount,
  status,
  unpaid,
  kind = "faktura",
  onClick,
}: {
  vendor: string;
  date: string;
  amount: string;
  status: DocStatus;
  unpaid?: boolean;
  kind?: "faktura" | "uctenka";
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="flex items-center gap-2.5 border-t border-[var(--p-brown)]/10 py-2.5 first:border-t-0"
      style={onClick ? { cursor: "pointer" } : undefined}
    >
      {kind === "faktura" ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-[var(--p-brown)]/40">
          <path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" />
          <path d="M9 8h6M9 12h6M9 16h4" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-[var(--p-brown)]/40">
          <path d="M7 3h10v16l-2.5-1.5L12 19l-2.5-1.5L7 19z" strokeLinejoin="round" />
          <path d="M9.5 8h5M9.5 11h5" strokeLinecap="round" />
        </svg>
      )}
      <div className="flex min-w-0 flex-1 items-baseline gap-1.5">
        <span className="truncate text-[13px] font-bold text-[var(--p-brown)]">{vendor}</span>
        <span className="shrink-0 text-[11px] text-[var(--p-brown)]/40">{date}</span>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <span className="text-[13px] font-bold text-[var(--p-brown)]" style={{ fontVariantNumeric: "tabular-nums" }}>
          {amount}
        </span>
        <span className={`pill ${STATUS_CLASS[status]}`}>{STATUS_LABEL[status]}</span>
        {unpaid && <span className="pill pill-unpaid">nezaplaceno</span>}
      </div>
    </div>
  );
}
