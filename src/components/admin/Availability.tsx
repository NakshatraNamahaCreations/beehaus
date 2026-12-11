"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addDays, prettyDate, todayIST } from "@/lib/dates";
import { PageHead, Thumb } from "./content-ui";
import { api, btnGhost, Card, inputCls, inr, labelCls, STATUS, useAdminContent, type Status } from "./shared";

type Clash = { kind: "booking" | "block"; label: string; from: string; to: string; status?: Status };
type Row = { slug: string; name: string; location: string; price: number; hidden: boolean; image?: string; free: boolean; clashes: Clash[] };
type Result = { from: string; to: string; nights: number; suites: Row[] };

/** Admin → Availability: which suites are free for a stay, and what is in the way for the rest. */
export function Availability() {
  const { getLocation } = useAdminContent();
  const today = todayIST();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDays(today, 1));
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!from || !to || to <= from) return;
    let stale = false;
    api<Result>(`/api/admin/availability?from=${from}&to=${to}`)
      .then((d) => {
        if (stale) return;
        setData(d);
        setError("");
      })
      .catch((e) => !stale && setError((e as Error).message));
    return () => {
      stale = true;
    };
  }, [from, to]);

  const quick = (start: string, nights: number) => {
    setFrom(start);
    setTo(addDays(start, nights));
  };
  const friday = (() => {
    const [y, m, d] = today.split("-").map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return addDays(today, (5 - dow + 7) % 7);
  })();

  const free = data?.suites.filter((s) => s.free) ?? [];
  const taken = data?.suites.filter((s) => !s.free) ?? [];

  return (
    <div>
      <PageHead eyebrow="Guests" title="Availability" intro="Check which suites are free for a stay before you confirm a booking or reply to a guest." />

      <Card className="mt-6 flex flex-wrap items-end gap-4 p-5">
        <label>
          <span className={labelCls}>Check-in</span>
          <input
            type="date"
            value={from}
            onChange={(e) => {
              const v = e.target.value;
              setFrom(v);
              if (v && to <= v) setTo(addDays(v, 1));
            }}
            className={inputCls}
          />
        </label>
        <label>
          <span className={labelCls}>Check-out</span>
          <input type="date" value={to} min={from ? addDays(from, 1) : undefined} onChange={(e) => setTo(e.target.value)} className={inputCls} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className={btnGhost} onClick={() => quick(today, 1)}>Tonight</button>
          <button className={btnGhost} onClick={() => quick(addDays(today, 1), 1)}>Tomorrow</button>
          <button className={btnGhost} onClick={() => quick(friday, 2)}>This weekend</button>
        </div>
        {data && (
          <p className="ml-auto text-sm text-stone-500">
            {prettyDate(data.from)} → {prettyDate(data.to)} · {data.nights} night{data.nights === 1 ? "" : "s"}
          </p>
        )}
      </Card>

      {error && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {data && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Free ({free.length})
            </h2>
            <div className="space-y-3">
              {free.length === 0 && <p className="text-sm text-stone-500">Nothing is free for the whole stay.</p>}
              {free.map((s) => (
                <Card key={s.slug} className="flex items-center gap-4 p-3">
                  <Thumb src={s.image} className="h-16 w-20 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {s.name} {s.hidden && <span className="text-xs font-normal text-stone-400">(hidden on website)</span>}
                    </p>
                    <p className="text-sm text-stone-500">{getLocation(s.location as never).name}</p>
                  </div>
                  <p className="text-right text-sm">
                    <span className="block font-semibold">{inr(s.price * data.nights)}</span>
                    <span className="text-xs text-stone-500">+ GST</span>
                  </p>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /> Not free ({taken.length})
            </h2>
            <div className="space-y-3">
              {taken.length === 0 && <p className="text-sm text-stone-500">Every suite is free for these dates.</p>}
              {taken.map((s) => (
                <Card key={s.slug} className="p-3">
                  <div className="flex items-center gap-4">
                    <Thumb src={s.image} className="h-16 w-20 shrink-0 rounded-lg opacity-70" />
                    <div>
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-sm text-stone-500">{getLocation(s.location as never).name}</p>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1.5 border-t border-stone-100 pt-3 text-sm">
                    {s.clashes.map((c, i) => (
                      <li key={i} className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          {c.kind === "booking" ? (
                            <Link href={`/admin/bookings?q=${encodeURIComponent(c.label.match(/\((.+)\)$/)?.[1] ?? c.label)}`} className="font-medium text-stone-800 hover:text-[#b8924a]">
                              {c.label}
                            </Link>
                          ) : (
                            <span className="font-medium text-stone-800">Blocked: {c.label}</span>
                          )}
                          <span className="text-stone-500"> · {prettyDate(c.from, false)} → {prettyDate(c.to, false)}</span>
                        </span>
                        {c.status ? (
                          <span className={`rounded-full px-2 py-0.5 text-[0.68rem] font-semibold ring-1 ring-inset ${STATUS[c.status].badge}`}>{STATUS[c.status].label}</span>
                        ) : (
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[0.68rem] font-semibold text-stone-600 ring-1 ring-inset ring-stone-200">Blocked</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
