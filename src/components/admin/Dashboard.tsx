"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { prettyDate } from "@/lib/dates";
import { SuitesOverview } from "./SuitesOverview";
import { api, Card, StatusBadge, useAdminContent, type BookingRow } from "./shared";

type ListResponse = {
  bookings: BookingRow[];
  counts: Record<string, number>;
  today: { date: string; arrivals: number; departures: number };
};

/** Admin → Dashboard: today at a glance, what needs attention, and the suites on the website. */
export function Dashboard() {
  const { suiteName } = useAdminContent();
  const [data, setData] = useState<ListResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<ListResponse>("/api/admin/bookings?when=upcoming")
      .then(setData)
      .catch((e) => setError((e as Error).message));
  }, []);

  const c = data?.counts ?? {};
  const live = data?.bookings.filter((b) => b.status !== "cancelled") ?? [];
  const pending = live.filter((b) => b.status === "pending").slice(0, 6);
  const next = live.filter((b) => b.status === "confirmed" || b.status === "pending").slice(0, 6);

  const stats = [
    { label: "Arriving today", value: data?.today.arrivals, tone: "text-[#b8924a]", href: "/admin/bookings" },
    { label: "Leaving today", value: data?.today.departures, tone: "text-sky-700", href: "/admin/bookings" },
    { label: "Pending requests", value: c.pending ?? 0, tone: "text-amber-700", href: "/admin/bookings" },
    { label: "Confirmed upcoming", value: c.confirmed ?? 0, tone: "text-emerald-700", href: "/admin/bookings" },
  ];

  const list = (rows: BookingRow[], empty: string) =>
    rows.length === 0 ? (
      <p className="px-6 py-8 text-center text-sm text-stone-500">{empty}</p>
    ) : (
      <ul className="divide-y divide-stone-100">
        {rows.map((b) => (
          <li key={b.id}>
            <Link href={`/admin/bookings?q=${b.ref}`} className="flex items-center justify-between gap-4 px-6 py-3.5 transition hover:bg-stone-50">
              <span className="min-w-0">
                <span className="block truncate font-medium">{b.name}</span>
                <span className="block truncate text-sm text-stone-500">
                  {suiteName(b.suite)} · {prettyDate(b.checkIn, false)} → {prettyDate(b.checkOut, false)}
                </span>
              </span>
              <StatusBadge status={b.status} />
            </Link>
          </li>
        ))}
      </ul>
    );

  return (
    <div>
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8924a]">Overview</p>
        <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Dashboard</h1>
      </header>

      {error && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="h-full p-5 transition hover:border-[#d9b36c]">
              <p className="text-xs font-medium text-stone-500">{s.label}</p>
              <p className={`mt-2 text-3xl font-semibold ${s.tone}`}>{data ? s.value : "–"}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
            <h2 className="font-semibold">Next arrivals</h2>
            <Link href="/admin/bookings" className="text-sm font-medium text-[#b8924a] hover:text-[#8f6f33]">All bookings</Link>
          </div>
          {data ? list(next, "No upcoming stays yet.") : <p className="px-6 py-8 text-sm text-stone-500">Loading…</p>}
        </Card>
        <Card>
          <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
            <h2 className="font-semibold">Requests waiting for you</h2>
            <Link href="/admin/availability" className="text-sm font-medium text-[#b8924a] hover:text-[#8f6f33]">Check availability</Link>
          </div>
          {data ? list(pending, "No pending requests. You're all caught up.") : <p className="px-6 py-8 text-sm text-stone-500">Loading…</p>}
        </Card>
      </div>

      <SuitesOverview />
    </div>
  );
}
