"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { nightsBetween, prettyDate } from "@/lib/dates";
import { quote } from "@/lib/pricing";
import {
  api,
  btnGhost,
  btnPrimary,
  Card,
  inputCls,
  inr,
  labelCls,
  Modal,
  STATUS,
  StatusBadge,
  useAdminContent,
  type BookingRow,
  type Status,
} from "./shared";

type ListResponse = {
  bookings: BookingRow[];
  counts: Partial<Record<Status, number>>;
  today: { date: string; arrivals: number; departures: number };
};

/** The next step(s) an admin can take from each status. */
const ACTIONS: Record<Status, { to: Status; label: string; tone: "primary" | "ghost" | "danger" }[]> = {
  pending: [
    { to: "confirmed", label: "Confirm", tone: "primary" },
    { to: "cancelled", label: "Cancel", tone: "danger" },
  ],
  confirmed: [
    { to: "checked_in", label: "Check in", tone: "primary" },
    { to: "cancelled", label: "Cancel", tone: "danger" },
  ],
  checked_in: [{ to: "checked_out", label: "Check out", tone: "primary" }],
  checked_out: [],
  cancelled: [{ to: "pending", label: "Re-open", tone: "ghost" }],
};

const toneCls = {
  primary: "bg-[#1c1b19] text-white hover:bg-[#b8924a]",
  ghost: "border border-stone-300 text-stone-700 hover:bg-stone-50",
  danger: "border border-rose-200 text-rose-700 hover:bg-rose-50",
};

export function Bookings() {
  const { suiteName, suiteOptions } = useAdminContent();
  const params = useSearchParams();
  const [data, setData] = useState<ListResponse | null>(null);
  const [error, setError] = useState("");
  const [when, setWhen] = useState("upcoming");
  const [status, setStatus] = useState("");
  const [suite, setSuite] = useState("");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [open, setOpen] = useState<BookingRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    const sp = new URLSearchParams({ when });
    if (status) sp.set("status", status);
    if (suite) sp.set("suite", suite);
    if (q.trim()) sp.set("q", q.trim());
    try {
      setData(await api<ListResponse>(`/api/admin/bookings?${sp}`));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [when, status, suite, q]);

  useEffect(() => {
    const t = setTimeout(load, 250); // small debounce for the search box
    return () => clearTimeout(t);
  }, [load]);

  const setBookingStatus = async (b: BookingRow, to: Status) => {
    if (to === "cancelled" && !confirm(`Cancel booking ${b.ref} for ${b.name}? This frees the nights for others.`)) return;
    setBusyId(b.id);
    try {
      await api(`/api/admin/bookings/${b.id}`, { method: "PATCH", body: JSON.stringify({ status: to }) });
      await load();
      setOpen((o) => (o && o.id === b.id ? { ...o, status: to } : o));
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusyId("");
    }
  };

  const c = data?.counts ?? {};
  const stats = [
    { label: "Arriving today", value: data?.today.arrivals ?? "-", tone: "text-[#b8924a]" },
    { label: "Leaving today", value: data?.today.departures ?? "-", tone: "text-sky-700" },
    { label: "Pending requests", value: c.pending ?? 0, tone: "text-amber-700", click: () => { setWhen("upcoming"); setStatus("pending"); } },
    { label: "Confirmed upcoming", value: c.confirmed ?? 0, tone: "text-emerald-700", click: () => { setWhen("upcoming"); setStatus("confirmed"); } },
  ];

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8924a]">{data ? prettyDate(data.today.date) : "Today"}</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Bookings</h1>
        </div>
        <button onClick={() => setCreating(true)} className={btnPrimary}>
          + New booking
        </button>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className={`p-5 ${s.click ? "cursor-pointer transition hover:border-[#d9b36c]" : ""}`}>
            <button className="w-full text-left" onClick={s.click} disabled={!s.click}>
              <p className="text-xs font-medium text-stone-500">{s.label}</p>
              <p className={`mt-2 text-3xl font-semibold ${s.tone}`}>{s.value}</p>
            </button>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="mt-6 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg bg-stone-100 p-1">
            {[
              ["upcoming", "Upcoming"],
              ["past", "Past"],
              ["all", "All"],
            ].map(([v, l]) => (
              <button
                key={v}
                onClick={() => setWhen(v)}
                className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${when === v ? "bg-white shadow-sm" : "text-stone-500 hover:text-stone-800"}`}
              >
                {l}
              </button>
            ))}
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls.replace("w-full", "w-auto")} aria-label="Status">
            <option value="">All statuses</option>
            {(Object.keys(STATUS) as Status[]).map((s) => (
              <option key={s} value={s}>{STATUS[s].label}</option>
            ))}
          </select>
          <select value={suite} onChange={(e) => setSuite(e.target.value)} className={inputCls.replace("w-full", "w-auto")} aria-label="Suite">
            <option value="">All suites</option>
            {suiteOptions.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone or BH- reference"
            className={`${inputCls.replace("w-full", "")} w-full flex-1 sm:w-auto sm:min-w-[220px]`}
            aria-label="Search"
          />
        </div>
      </Card>

      {error && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {/* Phones: one card per booking */}
      <div className="mt-4 space-y-3 md:hidden">
        {!data && <Card className="px-5 py-10 text-center text-sm text-stone-400">Loading bookings…</Card>}
        {data?.bookings.length === 0 && <Card className="px-5 py-10 text-center text-sm text-stone-400">No bookings match these filters.</Card>}
        {data?.bookings.map((b) => (
          <Card key={b.id} className="p-4">
            <button onClick={() => setOpen(b)} className="block w-full text-left">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-stone-900">{b.name}</p>
                  <p className="text-xs text-stone-500">{b.phone}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
              <p className="mt-3 text-sm font-medium text-stone-800">{suiteName(b.suite)}</p>
              <p className="text-sm text-stone-600">
                {prettyDate(b.checkIn, false)} → {prettyDate(b.checkOut, false)}
                <span className="text-stone-400"> · {b.nights} night{b.nights > 1 ? "s" : ""} · {b.guests} guest{b.guests > 1 ? "s" : ""}</span>
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
                <span className="font-mono text-xs font-semibold text-stone-500">
                  {b.ref}
                  {b.source === "admin" && <span className="ml-1.5 rounded bg-stone-100 px-1.5 py-0.5 font-sans text-[0.6rem] text-stone-500">admin</span>}
                </span>
                <span className="font-semibold">{inr(b.amount?.total)}</span>
              </div>
            </button>
            {ACTIONS[b.status].length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {ACTIONS[b.status].map((a) => (
                  <button
                    key={a.to}
                    disabled={busyId === b.id}
                    onClick={() => setBookingStatus(b, a.to)}
                    className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${toneCls[a.tone]}`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card className="mt-4 hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Ref</th>
                <th className="px-5 py-3 font-semibold">Guest</th>
                <th className="px-5 py-3 font-semibold">Suite</th>
                <th className="px-5 py-3 font-semibold">Stay</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {!data && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-stone-400">Loading bookings…</td>
                </tr>
              )}
              {data?.bookings.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-stone-400">No bookings match these filters.</td>
                </tr>
              )}
              {data?.bookings.map((b) => (
                <tr key={b.id} className="cursor-pointer transition hover:bg-[#faf6ef]" onClick={() => setOpen(b)}>
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-stone-600">
                    {b.ref}
                    {b.source === "admin" && <span className="ml-1.5 rounded bg-stone-100 px-1.5 py-0.5 font-sans text-[0.6rem] text-stone-500">admin</span>}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-stone-900">{b.name}</p>
                    <p className="text-xs text-stone-500">{b.phone}</p>
                  </td>
                  <td className="px-5 py-4">{suiteName(b.suite)}</td>
                  <td className="px-5 py-4">
                    <p>{prettyDate(b.checkIn, false)} → {prettyDate(b.checkOut, false)}</p>
                    <p className="text-xs text-stone-500">{b.nights} night{b.nights > 1 ? "s" : ""} · {b.guests} guest{b.guests > 1 ? "s" : ""}</p>
                  </td>
                  <td className="px-5 py-4 font-medium">{inr(b.amount?.total)}</td>
                  <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                      {ACTIONS[b.status].map((a) => (
                        <button
                          key={a.to}
                          disabled={busyId === b.id}
                          onClick={() => setBookingStatus(b, a.to)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${toneCls[a.tone]}`}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* key: a fresh panel (and notes field) for each booking opened */}
      {open && <BookingDetail key={open.id} booking={open} onClose={() => setOpen(null)} onStatus={setBookingStatus} onSaved={load} busy={!!busyId} />}
      <NewBooking open={creating} onClose={() => setCreating(false)} onCreated={() => { setCreating(false); load(); }} />
    </div>
  );
}

function BookingDetail({
  booking: b,
  onClose,
  onStatus,
  onSaved,
  busy,
}: {
  booking: BookingRow;
  onClose: () => void;
  onStatus: (b: BookingRow, to: Status) => void;
  onSaved: () => void;
  busy: boolean;
}) {
  const { suiteName, addons: allAddons, site } = useAdminContent();
  const [notes, setNotes] = useState(b.adminNotes ?? "");
  const [saved, setSaved] = useState(false);

  const saveNotes = async () => {
    await api(`/api/admin/bookings/${b.id}`, { method: "PATCH", body: JSON.stringify({ adminNotes: notes }) });
    setSaved(true);
    onSaved();
  };
  const wa = `https://wa.me/${b.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(
    `Hi ${b.name}, this is ${site.name} about your booking ${b.ref} (${suiteName(b.suite)}, ${prettyDate(b.checkIn, false)} – ${prettyDate(b.checkOut, false)}).`,
  )}`;
  const row = (k: string, v: React.ReactNode) => (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <dt className="text-stone-500">{k}</dt>
      <dd className="text-right font-medium text-stone-900">{v}</dd>
    </div>
  );

  return (
    <Modal open onClose={onClose} title={`Booking ${b.ref}`}>
      <div className="flex items-center justify-between">
        <StatusBadge status={b.status} />
        <span className="text-xs text-stone-400">Received {new Date(b.createdAt).toLocaleString("en-IN")} · {b.source === "admin" ? "added by admin" : "from website"}</span>
      </div>

      <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-stone-500">Guest</h3>
      <dl className="mt-1 divide-y divide-stone-100">
        {row("Name", b.name)}
        {row("Phone", <a className="text-[#9a7836] underline" href={`tel:${b.phone}`}>{b.phone}</a>)}
        {b.email && row("Email", <a className="text-[#9a7836] underline" href={`mailto:${b.email}`}>{b.email}</a>)}
        {row("Guests", b.guests)}
      </dl>
      <div className="mt-3 flex gap-2">
        <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btnGhost} flex-1`}>WhatsApp guest</a>
        <a href={`tel:${b.phone}`} className={`${btnGhost} flex-1`}>Call guest</a>
      </div>

      <h3 className="mt-8 text-xs font-semibold uppercase tracking-wider text-stone-500">Stay</h3>
      <dl className="mt-1 divide-y divide-stone-100">
        {row("Suite", suiteName(b.suite))}
        {row("Check-in", prettyDate(b.checkIn))}
        {row("Check-out", prettyDate(b.checkOut))}
        {row("Nights", b.nights)}
        {b.addons.length > 0 && row("Add-ons", b.addons.map((a) => allAddons.find((x) => x.slug === a)?.name ?? a).join(", "))}
      </dl>

      {b.amount && (
        <>
          <h3 className="mt-8 text-xs font-semibold uppercase tracking-wider text-stone-500">Amount</h3>
          <dl className="mt-1 divide-y divide-stone-100">
            {row("Stay", inr(b.amount.stay))}
            {row("GST", inr(b.amount.stayGst))}
            {b.amount.addons > 0 && row("Add-ons incl. GST", inr(b.amount.addons))}
            {row("Total", <span className="text-base">{inr(b.amount.total)}</span>)}
          </dl>
        </>
      )}

      {b.notes && (
        <>
          <h3 className="mt-8 text-xs font-semibold uppercase tracking-wider text-stone-500">Guest note</h3>
          <p className="mt-2 rounded-lg bg-[#faf6ef] p-3 text-sm text-stone-700">{b.notes}</p>
        </>
      )}

      <h3 className="mt-8 text-xs font-semibold uppercase tracking-wider text-stone-500">Internal notes</h3>
      <textarea
        rows={3}
        value={notes}
        onChange={(e) => { setNotes(e.target.value); setSaved(false); }}
        className={`${inputCls} mt-2`}
        placeholder="Payment received, special requests, decor details…"
      />
      <div className="mt-2 flex items-center gap-3">
        <button onClick={saveNotes} className={btnGhost}>Save notes</button>
        {saved && <span className="text-sm text-emerald-700">Saved ✓</span>}
      </div>

      {ACTIONS[b.status].length > 0 && (
        <div className="mt-8 flex gap-2 border-t border-stone-200 pt-6">
          {ACTIONS[b.status].map((a) => (
            <button
              key={a.to}
              disabled={busy}
              onClick={() => onStatus(b, a.to)}
              className={`flex-1 rounded-lg px-4 py-3 text-sm font-semibold transition disabled:opacity-50 ${toneCls[a.tone]}`}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}

function NewBooking({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const { getSuite, suiteOptions, addons: allAddons } = useAdminContent();
  const empty = { suite: "", checkIn: "", checkOut: "", guests: "2", name: "", phone: "", email: "", notes: "" };
  const [f, setF] = useState(empty);
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const suite = getSuite(f.suite);
  const nights = f.checkIn && f.checkOut ? nightsBetween(f.checkIn, f.checkOut) : 0;
  const price = suite && nights > 0 ? quote(suite, nights, suite.location === "jp-nagar" ? picked : [], allAddons) : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/bookings", { method: "POST", body: JSON.stringify({ ...f, addons: picked }) });
      setF(empty);
      setPicked([]);
      onCreated();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New booking">
      <p className="mb-6 text-sm text-stone-500">For phone, WhatsApp or walk-in guests. It&apos;s saved as confirmed and blocks the nights immediately.</p>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className={labelCls}>Suite</span>
          <select required value={f.suite} onChange={set("suite")} className={inputCls}>
            <option value="">Choose a suite</option>
            {suiteOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        <label>
          <span className={labelCls}>Check-in</span>
          <input type="date" required value={f.checkIn} onChange={set("checkIn")} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>Check-out</span>
          <input type="date" required min={f.checkIn || undefined} value={f.checkOut} onChange={set("checkOut")} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>Guest name</span>
          <input required value={f.name} onChange={set("name")} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>Phone</span>
          <input required type="tel" value={f.phone} onChange={set("phone")} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>Guests</span>
          <input required type="number" min={1} max={suite?.guests ?? 8} value={f.guests} onChange={set("guests")} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>Email (optional)</span>
          <input type="email" value={f.email} onChange={set("email")} className={inputCls} />
        </label>
        {suite?.location === "jp-nagar" && (
          <fieldset className="sm:col-span-2">
            <span className={labelCls}>Celebration add-ons</span>
            <div className="flex flex-wrap gap-2">
              {allAddons.map((a) => (
                <label key={a.slug} className={`cursor-pointer rounded-lg border px-3 py-2 text-sm ${picked.includes(a.slug) ? "border-[#b8924a] bg-[#faf6ef]" : "border-stone-300"}`}>
                  <input
                    type="checkbox"
                    className="mr-2 accent-[#b8924a]"
                    checked={picked.includes(a.slug)}
                    onChange={() => setPicked((p) => (p.includes(a.slug) ? p.filter((x) => x !== a.slug) : [...p, a.slug]))}
                  />
                  {a.name}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <label className="sm:col-span-2">
          <span className={labelCls}>Notes</span>
          <textarea rows={2} value={f.notes} onChange={set("notes")} className={inputCls} />
        </label>
        {price && (
          <div className="rounded-lg bg-[#faf6ef] p-4 text-sm sm:col-span-2">
            {nights} night{nights > 1 ? "s" : ""} · Stay {inr(price.stay)} + GST {inr(price.stayGst)}
            {price.addons > 0 && <> + add-ons {inr(price.addons)}</>} = <strong>{inr(price.total)}</strong>
          </div>
        )}
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">{error}</p>}
        <div className="flex gap-3 sm:col-span-2">
          <button type="button" onClick={onClose} className={`${btnGhost} flex-1`}>Cancel</button>
          <button type="submit" disabled={busy} className={`${btnPrimary} flex-1`}>{busy ? "Saving…" : "Save booking"}</button>
        </div>
      </form>
    </Modal>
  );
}
