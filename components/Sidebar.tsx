"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CaptureModal } from "@/components/CaptureModal";

const NAV = [
  { href: "/", label: "Čeká na vyřízení", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 5h16v10l-3 4H7l-3-4z" strokeLinejoin="round" /><path d="M4 11h4l1.5 2h5L16 11h4" strokeLinejoin="round" /></svg>
  ) },
  { href: "/prehled", label: "Přehled", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
  ) },
  { href: "/faktury", label: "Faktury", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" /><path d="M9 8h6M9 12h6M9 16h4" strokeLinecap="round" /></svg>
  ) },
  { href: "/uctenky", label: "Účtenky", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 3h10v16l-2.5-1.5L12 19l-2.5-1.5L7 19z" strokeLinejoin="round" /><path d="M9.5 8h5M9.5 11h5" strokeLinecap="round" /></svg>
  ) },
  { href: "/naklady", label: "Náklady", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5v9M9.5 9.5h4a1.8 1.8 0 010 3.6h-3a1.8 1.8 0 000 3.6h4.3" strokeLinecap="round" /></svg>
  ) },
  { href: "/banka", label: "Banka", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 10l9-6 9 6" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 10v9M10 10v9M14 10v9M19 10v9" strokeLinecap="round" /><path d="M3 19h18" strokeLinecap="round" /></svg>
  ) },
  { href: "/dane", label: "Daně a odvody", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" /><path d="M9.5 15l5-6M10 10h.01M14 14h.01" strokeLinecap="round" /></svg>
  ) },
  { href: "/dodavatele", label: "Dodavatelé", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" strokeLinecap="round" /><circle cx="17.5" cy="9" r="2.3" /><path d="M15.5 20c.2-2.4 1.9-4.3 4.2-4.8" strokeLinecap="round" /></svg>
  ) },
  { href: "/nastaveni", label: "Nastavení", icon: (
    <svg className="ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3" /><path d="M19.4 13.5a7.9 7.9 0 000-3l2-1.3-2-3.4-2.3.8a8 8 0 00-2.6-1.5L14 2.5h-4l-.5 2.6a8 8 0 00-2.6 1.5l-2.3-.8-2 3.4 2 1.3a7.9 7.9 0 000 3l-2 1.3 2 3.4 2.3-.8a8 8 0 002.6 1.5l.5 2.6h4l.5-2.6a8 8 0 002.6-1.5l2.3.8 2-3.4z" strokeLinejoin="round" /></svg>
  ) },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const [captureOpen, setCaptureOpen] = useState(false);

  return (
    <>
      <div className={`sidebar-backdrop ${open ? "open" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand-row">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h9l3 3v15H6z" strokeLinejoin="round" /><path d="M9 8h6M9 11.5h6M9 15h4" strokeLinecap="round" /></svg>
          SBĚR DOKLADŮ
        </div>

        <button className="upload-btn" onClick={() => setCaptureOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 5v14M5 12h14" strokeLinecap="round" /></svg>
          NAHRÁT DOKLAD
        </button>

        <nav className="nav">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href ? "active" : ""}`}
              onClick={onClose}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-export">
          <span className="lbl">Poslední export</span>
          <div className="row"><span className="et">Pohoda XML</span><span className="ed">3. 11. · říjen</span></div>
          <div className="row"><span className="et">Přehled (Excel)</span><span className="ed">1. 11. · říjen</span></div>
        </div>

        <div className="user-row">
          <span className="circle">VP</span>
          <div>
            <div className="name">Veronika</div>
            <div className="role">Majitelka</div>
          </div>
        </div>
      </aside>

      <CaptureModal open={captureOpen} onClose={() => setCaptureOpen(false)} />
    </>
  );
}
