import Link from "next/link";

function ActionRow({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="glass-card flex items-center gap-3 rounded-lg px-4 py-3.5 text-[var(--p-brown)] transition hover:-translate-y-0.5"
    >
      <span className="text-[var(--p-rust)]">{icon}</span>
      <span className="flex-1 text-sm font-bold">{label}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-[var(--p-brown)]/40">
        <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="px-0.5">
        <h1 className="text-[17px] font-extrabold text-[var(--p-brown)]">Ahoj, Veronika</h1>
        <p className="mt-0.5 text-[12.5px] text-[var(--p-brown)]/40">Co potřebuješ udělat?</p>
      </div>

      <div className="flex flex-col gap-2">
        <ActionRow
          href="/faktury"
          label="Vyfotit doklad"
          icon={
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 7h3l2-3h6l2 3h3v12H4z" strokeLinejoin="round" />
              <circle cx="12" cy="13" r="3.3" />
            </svg>
          }
        />
        <ActionRow
          href="/hodiny"
          label="Vyfotit časovku"
          icon={
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 8v4l3 2" strokeLinecap="round" />
            </svg>
          }
        />
        <ActionRow
          href="/report"
          label="Export"
          icon={
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M12 3v12" strokeLinecap="round" />
              <path d="M8 11l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 18h16" strokeLinecap="round" />
            </svg>
          }
        />
      </div>

      <Link
        href="/faktury?filtr=kontrola"
        className="glass-card flex items-center gap-3 rounded-lg px-4 py-3.5"
        style={{ background: "rgba(180, 121, 31, 0.22)", borderColor: "rgba(180, 121, 31, 0.4)" }}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="var(--pending)" strokeWidth="1.7">
          <path d="M4 5h16v10l-3 4H7l-3-4z" strokeLinejoin="round" />
          <path d="M4 11h4l1.5 2h5L16 11h4" strokeLinejoin="round" />
        </svg>
        <span className="flex-1 text-[13.5px] font-bold text-[var(--p-brown)]">Ke zpracování</span>
        <span className="rounded-full bg-[var(--pending)] px-2.5 py-0.5 text-xs font-bold text-white">3</span>
      </Link>

      <p className="px-0.5 text-[11.5px] text-[var(--p-brown)]/40">
        Zatím vizuální verze se vzorovými daty — focení a napojení na Disk přijde v dalším kroku.
      </p>
    </div>
  );
}
