"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  IconBolt,
  IconClose,
  IconGauge,
  IconGenerator,
  IconLogout,
  IconMenu,
  IconReport,
  IconShield,
} from "@/components/ui/Icons";

const links = [
  { href: "/dashboard", label: "Overview", exact: true, Icon: IconGauge },
  { href: "/dashboard/outages", label: "Outages", Icon: IconBolt },
  { href: "/dashboard/zones", label: "Critical Zones", Icon: IconShield },
  { href: "/dashboard/assets", label: "Power Assets", Icon: IconGenerator },
  { href: "/dashboard/reports", label: "Reports", Icon: IconReport },
];

function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <span className="group relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-signal font-display text-lg font-bold text-grid">
        L
      </span>
      <span className="font-display font-bold tracking-wide">LOADSTAR</span>
    </span>
  );
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {links.map(({ href, label, exact, Icon }, i) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`group relative flex animate-fade-up items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition-all duration-200 ${
              active
                ? "bg-grid-raised text-signal"
                : "text-mist-dim hover:translate-x-0.5 hover:bg-grid-raised/60 hover:text-mist"
            }`}
            style={{ animationDelay: `${i * 45}ms` }}
          >
            {/* Accent rail marking the current section. */}
            <span
              className={`absolute left-0 top-1/2 w-0.5 -translate-y-1/2 rounded-r bg-signal transition-all duration-300 ${
                active ? "h-6 opacity-100" : "h-0 opacity-0"
              }`}
            />
            <Icon className={`h-4 w-4 shrink-0 transition-transform duration-200 ${active ? "" : "group-hover:scale-110"}`} />
            {label}
          </Link>
        );
      })}
    </>
  );
}

export default function Sidebar({
  orgName,
  userName,
  userRole,
}: {
  orgName: string;
  userName?: string | null;
  userRole?: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the drawer whenever the route changes, so a tap-through doesn't leave it hanging.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const footer = (
    <div className="border-t border-grid-line p-3">
      {userName && (
        <div className="mb-2 flex items-center gap-2.5 rounded-md px-2 py-1.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-grid-line bg-grid-raised font-display text-xs font-bold text-signal">
            {userName.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-mist">{userName}</span>
            <span className="block truncate font-mono text-[10px] uppercase tracking-wide text-mist-faint">
              {userRole}
            </span>
          </span>
        </div>
      )}
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="btn-ghost w-full justify-start rounded-md px-3 py-2 hover:bg-grid-raised"
      >
        <IconLogout className="h-4 w-4" />
        Log out
      </button>
    </div>
  );

  return (
    <>
      {/* --- Mobile top bar --- */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-grid-line bg-grid/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link href="/dashboard">
          <Wordmark />
        </Link>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={open}
          className="icon-btn"
        >
          <IconMenu />
        </button>
      </header>

      {/* --- Mobile drawer --- */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-grid/80 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 animate-slide-in-left flex-col border-r border-grid-line bg-grid-panel shadow-lift">
            <div className="flex items-center justify-between border-b border-grid-line p-4">
              <div>
                <Wordmark />
                <p className="mt-2 truncate font-mono text-xs text-mist-faint">{orgName}</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close navigation menu" className="icon-btn">
                <IconClose />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
            </nav>
            {footer}
          </aside>
        </div>
      )}

      {/* --- Desktop rail --- */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-grid-line bg-grid-panel/80 backdrop-blur-sm lg:flex">
        <div className="border-b border-grid-line p-4">
          <Link href="/dashboard">
            <Wordmark />
          </Link>
          <p className="mt-2 truncate font-mono text-xs text-mist-faint" title={orgName}>
            {orgName}
          </p>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          <NavLinks pathname={pathname} />
        </nav>
        {footer}
      </aside>
    </>
  );
}
