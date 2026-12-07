"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Dashboard" },
  { href: "/faktury", label: "Faktury" },
  { href: "/uctenky", label: "Účtenky" },
  { href: "/hodiny", label: "Hodiny" },
  { href: "/report", label: "Report" },
];

export function TabNav() {
  const pathname = usePathname();

  return (
    <nav className="glass-card flex gap-1 overflow-x-auto rounded-lg p-1">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`tab-link ${pathname === tab.href ? "active" : ""}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
