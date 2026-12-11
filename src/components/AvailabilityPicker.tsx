"use client";

import { apiUrl } from "@/lib/api-base";
import { useEffect, useMemo, useState } from "react";
import { addDays, todayIST } from "@/lib/dates";

type Props = {
  suite: string;
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  /** Bump to force a re-fetch (e.g. after a booking clash). */
  refreshKey?: number;
};

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const monthStart = (d: string) => d.slice(0, 7) + "-01";
const shiftMonth = (first: string, by: number) => {
  const [y, m] = first.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 10);
};

/** Two-month range picker that greys out nights already booked or blocked for the suite. */
export function AvailabilityPicker({ suite, checkIn, checkOut, onChange, refreshKey = 0 }: Props) {
  const today = todayIST();
  const [first, setFirst] = useState(monthStart(checkIn || today));
  const [result, setResult] = useState<{ key: string; taken: Set<string>; failed: boolean } | null>(null);
  const [hover, setHover] = useState("");

  const key = `${suite}:${refreshKey}`;
  useEffect(() => {
    if (!suite) return;
    let stale = false;
    fetch(apiUrl(`/api/availability?suite=${encodeURIComponent(suite)}`), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { taken: string[] }) => !stale && setResult({ key, taken: new Set(d.taken), failed: false }))
      .catch(() => !stale && setResult({ key, taken: new Set(), failed: true }));
    return () => {
      stale = true;
    };
  }, [suite, key]);

  const loading = !result || result.key !== key;
  const taken = useMemo(() => (result && result.key === key ? result.taken : new Set<string>()), [result, key]);

  /** True if every night from a to b (exclusive) is free. */
  const rangeFree = (a: string, b: string) => {
    for (let d = a; d < b; d = addDays(d, 1)) if (taken.has(d)) return false;
    return true;
  };

  const pick = (d: string) => {
    if (checkIn && !checkOut && d > checkIn && rangeFree(checkIn, d)) {
      onChange(checkIn, d);
    } else if (!taken.has(d)) {
      onChange(d, "");
    }
  };

  const end = checkOut || (checkIn && hover > checkIn && rangeFree(checkIn, hover) ? hover : "");

  const month = (start: string) => {
    const [y, m] = start.split("-").map(Number);
    const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday-first
    const cells: (string | null)[] = [...Array(lead).fill(null)];
    for (let i = 1; i <= daysIn; i++) cells.push(`${start.slice(0, 8)}${String(i).padStart(2, "0")}`);
    return (
      <div key={start}>
        <p className="mb-3 text-center font-serif text-lg text-espresso">
          {new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </p>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {WEEK.map((w) => (
            <span key={w} className="pb-2 text-[0.62rem] font-semibold uppercase tracking-wider text-bark/70">{w}</span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={`e${i}`} />;
            const past = d < today;
            const isTaken = taken.has(d);
            // A taken night can still be someone's check-out morning
            const canCheckout = !!checkIn && !checkOut && d > checkIn && rangeFree(checkIn, d);
            const disabled = past || (isTaken && !canCheckout);
            const isStart = d === checkIn;
            const isEnd = d === end;
            const inRange = !!checkIn && !!end && d > checkIn && d < end;
            return (
              <button
                type="button"
                key={d}
                disabled={disabled}
                onClick={() => pick(d)}
                onMouseEnter={() => setHover(d)}
                aria-label={`${d}${isTaken ? " (booked)" : ""}`}
                className={`relative mx-auto flex h-10 w-full items-center justify-center text-sm transition-colors ${
                  isStart || isEnd
                    ? "bg-espresso font-semibold text-cream"
                    : inRange
                      ? "bg-honey/20 text-espresso"
                      : disabled
                        ? "cursor-not-allowed text-bark/30"
                        : "text-espresso hover:bg-honey/25"
                } ${isTaken && !isStart && !isEnd ? "line-through decoration-bark/40" : ""}`}
              >
                {Number(d.slice(8))}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  if (!suite) {
    return (
      <div className="flex min-h-[220px] items-center justify-center border border-dashed border-espresso/20 p-6 text-center text-sm text-bark">
        Choose a suite above to see which dates are free.
      </div>
    );
  }

  const canGoBack = first > monthStart(today);
  return (
    <div className="border border-espresso/10 bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setFirst(shiftMonth(first, -1))}
          disabled={!canGoBack}
          className="flex h-9 w-9 items-center justify-center border border-espresso/20 text-espresso transition hover:bg-espresso hover:text-cream disabled:opacity-30"
          aria-label="Previous month"
        >
          ←
        </button>
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-honey-deep">
          {loading ? "Checking availability…" : !checkIn ? "Select check-in" : !checkOut ? "Select check-out" : "Dates selected"}
        </p>
        <button
          type="button"
          onClick={() => setFirst(shiftMonth(first, 1))}
          className="flex h-9 w-9 items-center justify-center border border-espresso/20 text-espresso transition hover:bg-espresso hover:text-cream"
          aria-label="Next month"
        >
          →
        </button>
      </div>
      <div className={`grid gap-8 md:grid-cols-2 ${loading ? "opacity-50" : ""}`} onMouseLeave={() => setHover("")}>
        {month(first)}
        <div className="hidden md:block">{month(shiftMonth(first, 1))}</div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-espresso/10 pt-4 text-xs text-bark">
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 bg-espresso" /> Your stay</span>
          <span className="flex items-center gap-1.5"><span className="text-bark/40 line-through">12</span> Booked</span>
        </span>
        {(checkIn || checkOut) && (
          <button type="button" onClick={() => onChange("", "")} className="font-semibold uppercase tracking-[0.15em] text-honey-deep hover:text-espresso">
            Clear dates
          </button>
        )}
      </div>
      {result?.failed && result.key === key && (
        <p className="mt-3 text-xs text-bark">Live availability couldn&apos;t load right now. Pick your dates and we&apos;ll confirm on WhatsApp.</p>
      )}
    </div>
  );
}
