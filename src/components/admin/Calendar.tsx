"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { addDays, nightsBetween, prettyDate, todayIST } from "@/lib/dates";
import { api, btnGhost, btnPrimary, Card, inputCls, labelCls, Modal, STATUS, useAdminContent, type Status } from "./shared";

type CalBooking = { id: string; ref: string; suite: string; checkIn: string; checkOut: string; name: string; status: Status; guests: number };
type CalBlock = { id: string; suite: string; from: string; to: string; reason: string };
type CalData = { from: string; to: string; lastDay: string; bookings: CalBooking[]; blocks: CalBlock[] };

const DAY_W = 44; // px per night column
const NAME_W = 190; // px for the suite name column (desktop)
const NAME_W_PHONE = 118;
const PHONE_MQ = "(max-width: 639px)";
const subscribePhone = (cb: () => void) => {
  const mq = window.matchMedia(PHONE_MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const monthLabel = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
};
const shiftMonth = (m: string, by: number) => {
  const [y, mo] = m.split("-").map(Number);
  const d = new Date(Date.UTC(y, mo - 1 + by, 1));
  return d.toISOString().slice(0, 7);
};

export function Calendar() {
  const phone = useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE_MQ).matches, () => false);
  const nameW = phone ? NAME_W_PHONE : NAME_W;
  const { suites, getLocation, suiteOptions } = useAdminContent();
  const router = useRouter();
  const today = todayIST();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [data, setData] = useState<CalData | null>(null);
  const [error, setError] = useState("");
  const [blockDraft, setBlockDraft] = useState<{ suite: string; from: string; to: string; reason: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Bump `version` to reload the current month after a change
  const [version, setVersion] = useState(0);
  const load = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let stale = false;
    api<CalData>(`/api/admin/calendar?month=${month}`)
      .then((d) => {
        if (!stale) {
          setData(d);
          setError("");
        }
      })
      .catch((e) => !stale && setError((e as Error).message));
    return () => {
      stale = true;
    };
  }, [month, version]);

  const days = useMemo(() => {
    if (!data) return [];
    const out: string[] = [];
    for (let d = data.from; d < data.to; d = addDays(d, 1)) out.push(d);
    return out;
  }, [data]);

  // Which nights are taken per suite (to know where an admin can start a block)
  const taken = useMemo(() => {
    const m = new Map<string, Set<string>>();
    if (!data) return m;
    const add = (s: string, from: string, to: string) => {
      const set = m.get(s) ?? new Set<string>();
      for (let d = from; d < to; d = addDays(d, 1)) set.add(d);
      m.set(s, set);
    };
    data.bookings.filter((b) => b.status !== "checked_out").forEach((b) => add(b.suite, b.checkIn, b.checkOut));
    data.blocks.forEach((b) => add(b.suite, b.from, b.to));
    return m;
  }, [data]);

  /** Position of a stay inside the visible month, in columns. */
  const span = (from: string, to: string) => {
    if (!data) return null;
    const start = from < data.from ? data.from : from;
    const end = to > data.to ? data.to : to;
    if (end <= start) return null;
    return { left: nightsBetween(data.from, start), width: nightsBetween(start, end), cutStart: from < data.from, cutEnd: to > data.to };
  };

  const saveBlock = async () => {
    if (!blockDraft) return;
    setSaving(true);
    try {
      await api("/api/admin/blocks", { method: "POST", body: JSON.stringify(blockDraft) });
      setBlockDraft(null);
      load();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const removeBlock = async (b: CalBlock) => {
    if (!confirm(`Re-open ${suiteOptions.find((s) => s.value === b.suite)?.label} from ${prettyDate(b.from, false)} to ${prettyDate(b.to, false)}?`)) return;
    try {
      await api(`/api/admin/blocks/${b.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  // Occupancy for the month: booked or blocked nights ÷ all suite-nights
  const occupancy = useMemo(() => {
    if (!data || !days.length) return 0;
    let used = 0;
    taken.forEach((set) => set.forEach((d) => d >= data.from && d < data.to && used++));
    return Math.round((used / (days.length * suites.length)) * 100);
  }, [data, days, taken, suites.length]);

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8924a]">Availability</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Calendar</h1>
        </div>
        <button
          onClick={() => setBlockDraft({ suite: "", from: today, to: addDays(today, 1), reason: "Maintenance" })}
          className={btnPrimary}
        >
          Block dates
        </button>
      </header>

      <Card className="mt-6 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button onClick={() => setMonth(shiftMonth(month, -1))} className={btnGhost} aria-label="Previous month">←</button>
            <h2 className="flex-1 text-center text-base font-semibold sm:min-w-[180px] sm:flex-none sm:text-lg">{monthLabel(month)}</h2>
            <button onClick={() => setMonth(shiftMonth(month, 1))} className={btnGhost} aria-label="Next month">→</button>
            <button onClick={() => setMonth(today.slice(0, 7))} className={`${btnGhost} sm:ml-2`}>Today</button>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-600">
            {(["pending", "confirmed", "checked_in", "checked_out"] as Status[]).map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <span className={`h-3 w-3 rounded ${STATUS[s].bar}`} /> {STATUS[s].label}
              </span>
            ))}
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[repeating-linear-gradient(45deg,#a8a29e_0_3px,#e7e5e4_3px_6px)]" /> Blocked
            </span>
            <span className="rounded-full bg-[#faf6ef] px-3 py-1 font-semibold text-[#9a7836]">{occupancy}% occupied</span>
          </div>
        </div>
      </Card>

      {error && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <Card className="mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <div style={{ width: nameW + days.length * DAY_W }}>
            {/* Day header */}
            <div className="sticky top-0 z-20 flex border-b border-stone-200 bg-stone-50">
              <div className="sticky left-0 z-10 shrink-0 border-r border-stone-200 bg-stone-50 px-3 py-3 text-xs font-semibold sm:px-4 uppercase tracking-wider text-stone-500" style={{ width: nameW }}>
                Suite
              </div>
              {days.map((d) => {
                const dt = new Date(d + "T00:00:00");
                const weekend = dt.getDay() === 0 || dt.getDay() === 6;
                return (
                  <div
                    key={d}
                    className={`shrink-0 border-r border-stone-100 py-2 text-center ${d === today ? "bg-[#d9b36c]/25" : weekend ? "bg-stone-100/70" : ""}`}
                    style={{ width: DAY_W }}
                  >
                    <p className="text-[0.6rem] uppercase text-stone-400">{dt.toLocaleDateString("en-IN", { weekday: "narrow" })}</p>
                    <p className={`text-sm font-semibold ${d === today ? "text-[#9a7836]" : "text-stone-700"}`}>{dt.getDate()}</p>
                  </div>
                );
              })}
            </div>

            {/* One row per suite */}
            {!data && <p className="px-4 py-12 text-center text-sm text-stone-400">Loading calendar…</p>}
            {data &&
              suites.map((s) => (
                <div key={s.slug} className="relative flex border-b border-stone-100" style={{ height: 58 }}>
                  <div className="sticky left-0 z-10 flex shrink-0 flex-col justify-center border-r border-stone-200 bg-white px-3 sm:px-4" style={{ width: nameW }}>
                    <p className="truncate text-[0.8rem] font-semibold text-stone-900 sm:text-sm">{s.name}</p>
                    <p className="text-[0.68rem] text-stone-400">{getLocation(s.location).short}</p>
                  </div>
                  {/* Clickable empty nights */}
                  {days.map((d) => {
                    const busy = taken.get(s.slug)?.has(d);
                    const past = d < today;
                    return (
                      <button
                        key={d}
                        disabled={busy || past}
                        title={busy ? "" : past ? "" : `Block ${s.name} from ${prettyDate(d, false)}`}
                        onClick={() => setBlockDraft({ suite: s.slug, from: d, to: addDays(d, 1), reason: "Maintenance" })}
                        className={`shrink-0 border-r border-stone-100 transition ${d === today ? "bg-[#d9b36c]/10" : ""} ${
                          !busy && !past ? "hover:bg-[#faf6ef]" : ""
                        } ${past ? "bg-stone-50/80" : ""}`}
                        style={{ width: DAY_W }}
                      />
                    );
                  })}
                  {/* Booking bars */}
                  {data.bookings
                    .filter((b) => b.suite === s.slug)
                    .map((b) => {
                      const p = span(b.checkIn, b.checkOut);
                      if (!p) return null;
                      return (
                        <button
                          key={b.id}
                          onClick={() => router.push(`/admin/bookings?q=${b.ref}`)}
                          title={`${b.ref} · ${b.name} · ${STATUS[b.status].label}`}
                          className={`absolute top-2.5 flex h-9 items-center overflow-hidden px-2.5 text-left text-xs font-semibold shadow-sm transition hover:brightness-110 ${STATUS[b.status].bar} ${
                            p.cutStart ? "rounded-l-none" : "rounded-l-lg"
                          } ${p.cutEnd ? "rounded-r-none" : "rounded-r-lg"}`}
                          style={{ left: nameW + p.left * DAY_W + 2, width: p.width * DAY_W - 4 }}
                        >
                          <span className="truncate">{b.name} · {b.guests}p</span>
                        </button>
                      );
                    })}
                  {/* Blocks */}
                  {data.blocks
                    .filter((b) => b.suite === s.slug)
                    .map((b) => {
                      const p = span(b.from, b.to);
                      if (!p) return null;
                      return (
                        <button
                          key={b.id}
                          onClick={() => removeBlock(b)}
                          title={`${b.reason}: click to re-open`}
                          className="absolute top-2.5 flex h-9 items-center overflow-hidden rounded-lg bg-[repeating-linear-gradient(45deg,#d6d3d1_0_6px,#f5f5f4_6px_12px)] px-2.5 text-xs font-semibold text-stone-700 ring-1 ring-stone-300 transition hover:ring-rose-300"
                          style={{ left: nameW + p.left * DAY_W + 2, width: p.width * DAY_W - 4 }}
                        >
                          <span className="truncate">⛔ {b.reason}</span>
                        </button>
                      );
                    })}
                </div>
              ))}
          </div>
        </div>
      </Card>
      <p className="mt-3 text-xs text-stone-500">
        Tip: click an empty night to block it, click a booking to open it, click a striped block to re-open those nights.
      </p>

      <Modal open={!!blockDraft} onClose={() => setBlockDraft(null)} title="Block dates">
        {blockDraft && (
          <div className="grid gap-4">
            <p className="text-sm text-stone-500">Blocked nights can&apos;t be booked from the website. Use it for maintenance, deep cleaning or private use.</p>
            <label>
              <span className={labelCls}>Suite</span>
              <select value={blockDraft.suite} onChange={(e) => setBlockDraft({ ...blockDraft, suite: e.target.value })} className={inputCls}>
                <option value="">Choose a suite</option>
                {suiteOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label>
                <span className={labelCls}>First night</span>
                <input type="date" value={blockDraft.from} onChange={(e) => setBlockDraft({ ...blockDraft, from: e.target.value })} className={inputCls} />
              </label>
              <label>
                <span className={labelCls}>Open again on</span>
                <input type="date" min={addDays(blockDraft.from, 1)} value={blockDraft.to} onChange={(e) => setBlockDraft({ ...blockDraft, to: e.target.value })} className={inputCls} />
              </label>
            </div>
            <label>
              <span className={labelCls}>Reason</span>
              <input value={blockDraft.reason} onChange={(e) => setBlockDraft({ ...blockDraft, reason: e.target.value })} className={inputCls} placeholder="Maintenance" />
            </label>
            {blockDraft.from && blockDraft.to > blockDraft.from && (
              <p className="rounded-lg bg-[#faf6ef] p-3 text-sm text-stone-700">
                Blocks {nightsBetween(blockDraft.from, blockDraft.to)} night{nightsBetween(blockDraft.from, blockDraft.to) > 1 ? "s" : ""}: {prettyDate(blockDraft.from, false)} to {prettyDate(addDays(blockDraft.to, -1), false)}.
              </p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setBlockDraft(null)} className={`${btnGhost} flex-1`}>Cancel</button>
              <button onClick={saveBlock} disabled={saving || !blockDraft.suite} className={`${btnPrimary} flex-1`}>
                {saving ? "Saving…" : "Block dates"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
