import { monthYearCs } from "@/lib/date";

export function TopBar() {
  return (
    <header className="glass-card flex items-center justify-between rounded-lg px-4 py-3">
      <div className="flex items-center gap-2 text-[15.5px] font-extrabold text-[var(--p-brown)]">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="var(--p-rust)" strokeWidth="1.7">
          <path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" />
          <path d="M9 8h6M9 11.5h6M9 15h4" strokeLinecap="round" />
        </svg>
        Sběr dokladů
      </div>
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-[var(--p-brown)]/[0.06] px-3 py-1 text-xs font-semibold text-[var(--p-brown)]/70">
          {monthYearCs(new Date())}
        </span>
        <form action="/api/logout" method="POST">
          <button type="submit" className="text-xs font-medium text-[var(--p-brown)]/40 hover:text-[var(--p-brown)]/70">
            Odhlásit
          </button>
        </form>
      </div>
    </header>
  );
}
