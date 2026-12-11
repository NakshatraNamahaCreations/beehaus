"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "../ui";
import { api } from "./shared";

const I = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

const groups: { title: string; items: { href: string; label: string; icon: ReactNode }[] }[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: <I><rect x="4" y="4" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" /></I> },
    ],
  },
  {
    title: "Guests",
    items: [
      { href: "/admin/bookings", label: "Bookings", icon: <I><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></I> },
      { href: "/admin/availability", label: "Availability", icon: <I><rect x="3.5" y="3.5" width="17" height="17" rx="2" /><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17" /></I> },
      { href: "/admin/calendar", label: "Calendar", icon: <I><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2" /></I> },
    ],
  },
  {
    title: "Website content",
    items: [
      { href: "/admin/suites", label: "Suites", icon: <I><path d="M3 18V8M3 14h18v4M21 14v-2.5A2.5 2.5 0 0 0 18.5 9H10v5" /><circle cx="6.5" cy="11" r="1.6" /></I> },
      { href: "/admin/addons", label: "Add-ons", icon: <I><path d="M12 3.5l1.6 4.4 4.4 1.6-4.4 1.6L12 15.5l-1.6-4.4L6 9.5l4.4-1.6zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></I> },
      { href: "/admin/gallery", label: "Gallery", icon: <I><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m20.5 16-5-5-9 8.5" /></I> },
      { href: "/admin/settings", label: "Contact & policies", icon: <I><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" /></I> },
    ],
  },
];

/** Live date and time in India, for the top bar. */
function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  if (!now) return null;
  const opts = { timeZone: "Asia/Kolkata" } as const;
  return (
    <div className="hidden items-center gap-3 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-600 shadow-sm md:flex">
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#b8924a]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M3.5 9.5h17M8 3v4M16 3v4" strokeLinecap="round" />
      </svg>
      {now.toLocaleDateString("en-IN", { ...opts, weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      <span className="h-4 w-px bg-stone-200" />
      <span className="font-semibold tabular-nums text-stone-900">{now.toLocaleTimeString("en-IN", { ...opts, hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
    </div>
  );
}

/** Admin chrome: checks the login, then shows the sidebar, the top bar and the page. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname.startsWith("/admin/login");
  const [admin, setAdmin] = useState<{ name: string; email: string } | null>(null);
  const [menu, setMenu] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  useEffect(() => {
    if (isLogin) return;
    api<{ name: string; email: string }>("/api/admin/me")
      .then(setAdmin)
      .catch(() => router.replace("/admin/login"));
  }, [isLogin, router]);

  if (isLogin) return <>{children}</>;
  if (!admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500">
        <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-[#b8924a]" />
        Loading admin…
      </div>
    );
  }

  const signOut = async () => {
    await api("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
  };

  const initials = (admin.name || admin.email)
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  const linkCls = (active: boolean) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
      active ? "bg-[#d9b36c]/15 text-[#f0d9a8] ring-1 ring-inset ring-[#d9b36c]/40" : "text-stone-300 hover:bg-white/5 hover:text-white"
    }`;

  const sidebar = (
    <nav className="flex h-full flex-col overflow-y-auto bg-[#161513] px-4 py-6">
      <Link href="/admin" className="block px-2" onClick={() => setMenu(false)}>
        <Logo className="h-9 w-auto" />
        <span className="mt-1 block text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-[#d9b36c]/70">Admin panel</span>
      </Link>
      <div className="mt-8 space-y-6">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-stone-500">{g.title}</p>
            <ul className="mt-2 space-y-1">
              {g.items.map((n) => {
                const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
                return (
                  <li key={n.href}>
                    <Link href={n.href} onClick={() => setMenu(false)} className={linkCls(active)}>
                      {n.icon}
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <a href="/" target="_blank" className={linkCls(false)}>
          <I><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z" /></I>
          View website
        </a>
        <button onClick={signOut} className={`${linkCls(false)} w-full text-left`}>
          <I><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l4-4-4-4M14 12H4" /></I>
          Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-stone-100 font-sans text-stone-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{sidebar}</aside>
      {/* Mobile top bar + slide-in menu */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-[#161513] px-4 py-3 lg:hidden" style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}>
        <Logo className="h-7 w-auto" />
        <button onClick={() => setMenu(true)} className="rounded-lg px-3 py-1.5 text-sm text-white ring-1 ring-white/20">
          Menu
        </button>
      </div>
      {menu && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMenu(false)}>
          <div className="h-full w-72 max-w-[85vw] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {sidebar}
          </div>
        </div>
      )}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-8 sm:py-8">
          {/* Top bar: date and time, signed-in admin */}
          <div className="mb-6 hidden items-center justify-between gap-4 lg:flex">
            <Clock />
            <div className="relative ml-auto">
              <button
                onClick={() => setUserMenu((v) => !v)}
                className="flex items-center gap-3 rounded-full border border-stone-200 bg-white py-1.5 pl-1.5 pr-4 text-left shadow-sm transition hover:border-[#d9b36c]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1c1b19] text-xs font-semibold text-[#d9b36c]">{initials}</span>
                <span className="hidden sm:block">
                  <span className="block text-sm font-semibold leading-tight">{admin.name || "Admin"}</span>
                  <span className="block text-xs text-stone-500">Administrator</span>
                </span>
                <span className="text-xs text-stone-400">▾</span>
              </button>
              {userMenu && (
                <div className="absolute right-0 z-20 mt-2 w-60 rounded-xl border border-stone-200 bg-white p-2 shadow-lg" onMouseLeave={() => setUserMenu(false)}>
                  <p className="truncate px-3 py-2 text-xs text-stone-500">{admin.email}</p>
                  <button onClick={signOut} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-stone-100">
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
