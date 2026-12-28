"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ADMIN_NAV } from "@/lib/admin-nav";
import { BRAND } from "@/lib/branding";

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        const base = "flex items-center gap-3 rounded-md px-3 py-2 text-sm";
        if (!item.ready) {
          return (
            <span key={item.key} className={`${base} cursor-not-allowed text-muted/50`} title="Segera hadir">
              <Icon className="h-4 w-4" aria-hidden /> {item.label}
            </span>
          );
        }
        return (
          <Link
            key={item.key}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`${base} ${active ? "bg-accent/10 text-accent" : "text-fg hover:bg-line/50"}`}
          >
            <Icon className="h-4 w-4" aria-hidden /> {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div>
      <span className="font-mono text-sm font-semibold tracking-wider text-accent">{BRAND.name}</span>
      <p className="text-xs text-muted">Admin</p>
    </div>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 md:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka navigasi"
          className="rounded-md border border-line p-2 text-fg"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 border-r border-line bg-surface p-4">
            <div className="mb-6 flex items-center justify-between">
              <Brand />
              <button type="button" onClick={() => setOpen(false)} aria-label="Tutup navigasi" className="rounded-md border border-line p-2 text-fg">
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface p-4 md:block">
        <div className="mb-6">
          <Brand />
        </div>
        <NavList />
      </aside>
    </>
  );
}
