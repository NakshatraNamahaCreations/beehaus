"use client";

import { apiUrl } from "@/lib/api-base";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { nightsBetween, prettyDate } from "@/lib/dates";
import { quote } from "@/lib/pricing";
import { formatINR } from "@/lib/site";
import { useContent } from "./ContentProvider";
import { AvailabilityPicker } from "./AvailabilityPicker";

type Confirmation = { ref: string; total: number };

/**
 * Booking request form: pick a suite, choose free dates on the live calendar, and send.
 * The request is saved (status "pending") so the admin panel sees it, then the guest can
 * send the details on WhatsApp. If the server can't be reached, it falls back to WhatsApp.
 */
export function BookingForm() {
  const params = useSearchParams();
  const { getLocation, locations, site, suites } = useContent();
  const initialSuite = suites.some((s) => s.slug === params.get("suite")) ? (params.get("suite") as string) : "";
  const initialLocation = params.get("location") ?? (initialSuite ? suites.find((s) => s.slug === initialSuite)?.location ?? "" : "");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState(initialLocation);
  const [suite, setSuite] = useState(initialSuite);
  const [checkin, setCheckin] = useState(params.get("checkin") ?? "");
  const [checkout, setCheckout] = useState(params.get("checkout") ?? "");
  const [guests, setGuests] = useState(params.get("guests") ?? "2");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Confirmation | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const suiteOptions = location ? suites.filter((s) => s.location === location) : suites;
  const chosen = suites.find((s) => s.slug === suite);
  const maxGuests = chosen?.guests ?? 8;

  const nights = checkin && checkout ? Math.max(0, nightsBetween(checkin, checkout)) : 0;
  const estimate = chosen && nights ? quote(chosen, nights) : null; // cheap, no memo needed

  const whatsappText = (ref?: string) =>
    [
      `Hi ${site.name}, I'd like to book a stay.${ref ? ` My booking reference is ${ref}.` : ""}`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Suite: ${chosen ? `${chosen.name} (${getLocation(chosen.location).name})` : "-"}`,
      `Check-in: ${checkin ? prettyDate(checkin) : "-"}`,
      `Check-out: ${checkout ? prettyDate(checkout) : "-"}`,
      `Guests: ${guests}`,
      notes ? `Notes: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  const whatsappUrl = (ref?: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(whatsappText(ref))}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!chosen) return setError("Please choose a suite.");
    if (!checkin || !checkout) return setError("Please choose your check-in and check-out dates on the calendar.");
    setBusy(true);
    try {
      const res = await fetch(apiUrl("/api/bookings"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suite, checkIn: checkin, checkOut: checkout, guests: Number(guests), name, phone, email, notes }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201) {
        setDone({ ref: data.ref, total: data.amount?.total ?? estimate?.total ?? 0 });
      } else if (res.status === 409) {
        setError(data.error ?? "Those dates were just taken. Please choose other dates.");
        setCheckin("");
        setCheckout("");
        setRefreshKey((k) => k + 1);
      } else if (res.status === 400) {
        setError(data.error ?? "Please check your details.");
      } else {
        // Server/database unavailable: never lose the request, send it on WhatsApp instead
        window.open(whatsappUrl(), "_blank");
        setError("We couldn't save your request online, so it has opened in WhatsApp instead. Just press send.");
      }
    } catch {
      window.open(whatsappUrl(), "_blank");
      setError("You seem to be offline, so your request has opened in WhatsApp instead.");
    } finally {
      setBusy(false);
    }
  };

  const field = "mt-2 w-full border-b border-espresso/25 bg-transparent py-2.5 text-espresso outline-none transition-colors focus:border-honey-deep";
  const label = "block text-[0.68rem] uppercase tracking-[0.2em] text-bark";

  // ── Confirmation screen ──
  if (done && chosen) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-2xl border-t-2 border-honey bg-white p-10 text-center shadow-[0_30px_80px_-35px_rgba(17,17,16,0.4)] sm:p-14"
      >
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-honey text-2xl text-ink">✓</span>
        <p className="eyebrow mt-6">Request received</p>
        <h2 className="mt-3 font-serif text-4xl">Thank you, {name.split(" ")[0]}</h2>
        <p className="mt-4 text-bark">
          Your {chosen.name} suite is held for <strong className="text-espresso">{prettyDate(checkin)}</strong> to{" "}
          <strong className="text-espresso">{prettyDate(checkout)}</strong> while we confirm it with you.
        </p>
        <div className="mx-auto mt-8 inline-flex flex-col items-center border border-espresso/15 px-10 py-5">
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-bark">Booking reference</span>
          <span className="mt-1 font-mono text-3xl font-semibold tracking-wider text-espresso">{done.ref}</span>
          <span className="mt-2 text-sm text-bark">Estimated total {formatINR(done.total)}</span>
        </div>
        <p className="mt-8 text-sm text-bark">Send the details to us on WhatsApp to confirm and arrange payment.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={whatsappUrl(done.ref)}
            target="_blank"
            rel="noopener noreferrer"
            className="shine relative inline-flex overflow-hidden bg-[#25D366] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white"
          >
            Send on WhatsApp
          </a>
          <a href={site.phoneHref} className="inline-flex items-center border border-espresso/25 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-espresso hover:bg-espresso hover:text-cream">
            Call {site.phone}
          </a>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
      <div className="grid gap-8 sm:grid-cols-2">
        <label>
          <span className={label}>Location</span>
          <select
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              if (chosen && e.target.value && chosen.location !== e.target.value) {
                setSuite("");
                setCheckin("");
                setCheckout("");
              }
            }}
            className={field}
          >
            <option value="">Any location</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className={label}>Suite</span>
          <select
            required
            value={suite}
            onChange={(e) => {
              setSuite(e.target.value);
              setCheckin("");
              setCheckout("");
              const next = suites.find((s) => s.slug === e.target.value);
              if (next && Number(guests) > next.guests) setGuests(String(next.guests));
            }}
            className={field}
          >
            <option value="">Choose a suite</option>
            {suiteOptions.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name} · {formatINR(s.price)}/night
              </option>
            ))}
          </select>
        </label>

        {/* Live availability */}
        <div className="sm:col-span-2">
          <span className={label}>Your dates</span>
          <div className="mt-3">
            <AvailabilityPicker
              suite={suite}
              checkIn={checkin}
              checkOut={checkout}
              refreshKey={refreshKey}
              onChange={(a, b) => {
                setCheckin(a);
                setCheckout(b);
                setError("");
              }}
            />
          </div>
        </div>

        <label>
          <span className={label}>Your name</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={field} autoComplete="name" />
        </label>
        <label>
          <span className={label}>Phone</span>
          <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} autoComplete="tel" />
        </label>
        <label>
          <span className={label}>Email (optional)</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} autoComplete="email" />
        </label>
        <label>
          <span className={label}>Guests</span>
          <select value={guests} onChange={(e) => setGuests(e.target.value)} className={field}>
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n} Guest{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-2">
          <span className={label}>Anything we should know?</span>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={field} placeholder="The occasion, arrival time, surprises…" />
        </label>
      </div>

      <aside className="h-fit border-t-2 border-honey bg-espresso p-8 text-cream shadow-2xl shadow-espresso/20 lg:sticky lg:top-28">
        <p className="eyebrow !text-honey-light">Your stay</p>
        <h2 className="mt-3 font-serif text-3xl">{chosen ? chosen.name : "Choose a suite"}</h2>
        {chosen && <p className="text-sm italic text-cream/60">{chosen.theme} · {getLocation(chosen.location).name}</p>}
        <dl className="mt-6 space-y-3 border-t border-cream/15 pt-6 text-sm">
          <div className="flex justify-between"><dt className="text-cream/60">Check-in</dt><dd>{checkin ? prettyDate(checkin, false) : "-"}</dd></div>
          <div className="flex justify-between"><dt className="text-cream/60">Check-out</dt><dd>{checkout ? prettyDate(checkout, false) : "-"}</dd></div>
          <div className="flex justify-between"><dt className="text-cream/60">Nights</dt><dd>{nights || "-"}</dd></div>
          {estimate && chosen && (
            <>
              <div className="flex justify-between"><dt className="text-cream/60">Stay</dt><dd>{formatINR(estimate.stay)}</dd></div>
              <div className="flex justify-between"><dt className="text-cream/60">GST ({chosen.gst}%)</dt><dd>{formatINR(estimate.stayGst)}</dd></div>
              <div className="flex justify-between border-t border-cream/15 pt-3 font-serif text-xl">
                <dt>Estimated total</dt><dd>{formatINR(estimate.total)}</dd>
              </div>
            </>
          )}
        </dl>
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 border-l-2 border-honey bg-cream/10 px-4 py-3 text-sm text-cream"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
        <button
          type="submit"
          disabled={busy}
          className="shine relative mt-8 w-full overflow-hidden bg-[#d9b36c] py-4 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-cream disabled:opacity-60"
        >
          {busy ? "Sending…" : "Send booking request"}
        </button>
        <p className="mt-4 text-xs leading-relaxed text-cream/60">
          Your dates are held while we confirm with you on WhatsApp. No payment is taken online.
          Prefer to call? <a href={site.phoneHref} className="text-honey-light underline">{site.phone}</a>
        </p>
      </aside>
    </form>
  );
}
