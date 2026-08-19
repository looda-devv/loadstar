"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const links = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/outages", label: "Outages", exact: true },
  { href: "/dashboard/zones", label: "Critical Zones" },
  { href: "/dashboard/assets", label: "Power Assets" },
  { href: "/dashboard/reports", label: "Reports" },
];

export default function Sidebar({ orgName }: { orgName: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 border-r border-grid-line bg-grid-panel min-h-screen flex flex-col">
      <div className="p-4 border-b border-grid-line">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-signal flex items-center justify-center text-grid font-display font-bold text-lg">
            L
          </div>
          <span className="font-display font-bold tracking-wide">LOADSTAR</span>
        </div>
        <p className="text-xs font-mono text-mist-faint mt-2 truncate">{orgName}</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-md px-3 py-2 text-sm font-semibold transition ${
                active ? "bg-grid-raised text-signal" : "text-mist-dim hover:bg-grid-raised hover:text-mist"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-grid-line">
        <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-ghost w-full text-left px-3 py-2">
          Log out
        </button>
      </div>
    </aside>
  );
}
