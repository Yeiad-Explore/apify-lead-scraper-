"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS = {
  dashboard: (
    <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" fill="none" strokeWidth="2" stroke="currentColor" />
      <path d="m20 20-3.5-3.5" fill="none" strokeWidth="2" stroke="currentColor" strokeLinecap="round" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" fill="none" strokeWidth="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 3v5h5" fill="none" strokeWidth="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 7v5l3.5 2" fill="none" strokeWidth="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  building: (
    <>
      <rect x="4" y="3" width="10" height="18" rx="1" fill="none" strokeWidth="2" stroke="currentColor" />
      <path d="M14 9h5a1 1 0 0 1 1 1v11" fill="none" strokeWidth="2" stroke="currentColor" strokeLinecap="round" />
      <path d="M8 7h2M8 11h2M8 15h2M2 21h20" fill="none" strokeWidth="2" stroke="currentColor" strokeLinecap="round" />
    </>
  ),
} as const;

const NAV = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/search", label: "New Search", icon: "search" },
  { href: "/searches", label: "All Searches", icon: "history" },
  { href: "/businesses", label: "All Businesses", icon: "building" },
] as const;

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 z-40 h-screen shrink-0 p-4 pr-0">
      <nav
        aria-label="Main navigation"
        className="glass flex h-full w-16 flex-col overflow-hidden lg:w-60"
      >
        <Link
          href="/"
          className="flex items-center gap-3 border-b border-white/10 px-4 py-5 lg:px-5"
        >
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent-gradient font-display text-sm font-bold text-[#0B0F19]"
          >
            L
          </span>
          <span className="hidden font-display text-lg font-semibold tracking-tight lg:block">
            Lead<span className="gradient-text">Scope</span>
          </span>
        </Link>

        <ul className="flex flex-1 flex-col gap-1 p-2 lg:p-3">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href) &&
                  // /search must not match /searches
                  (pathname.length === item.href.length ||
                    pathname[item.href.length] === "/");
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  title={item.label}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-200 lg:px-3.5 ${
                    active
                      ? "bg-white/10 text-ink"
                      : "text-ink-dim hover:bg-white/5 hover:text-ink"
                  }`}
                >
                  <span className="relative grid h-6 w-6 shrink-0 place-items-center">
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute -left-3 hidden h-5 w-0.5 rounded-full bg-accent-gradient lg:block"
                      />
                    )}
                    <svg
                      viewBox="0 0 24 24"
                      className={`h-5 w-5 ${active ? "text-accent-blue" : "fill-current"}`}
                      fill={item.icon === "dashboard" ? "currentColor" : "none"}
                      aria-hidden="true"
                    >
                      {ICONS[item.icon]}
                    </svg>
                  </span>
                  <span className="hidden lg:block">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden border-t border-white/10 px-5 py-4 lg:block">
          <p className="font-mono text-[11px] text-ink-faint">
            maps → n8n → supabase
          </p>
        </div>
      </nav>
    </aside>
  );
}
