"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { addDays, todayIST } from "@/lib/dates";
import { useContent } from "./ContentProvider";

const ease = [0.22, 1, 0.36, 1] as const;

// ── Icons ──
const Pin = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
const Calendar = ({ out }: { out?: boolean }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" strokeLinecap="round" />
    {out ? <path d="M10 14.5h5m0 0-2-2m2 2-2 2" strokeLinecap="round" /> : <path d="M15 14.5h-5m0 0 2-2m-2 2 2 2" strokeLinecap="round" />}
  </svg>
);
const People = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 19.5c.6-3.3 3-5 6-5s5.4 1.7 6 5" strokeLinecap="round" />
    <path d="M15.5 5.2a3 3 0 0 1 0 5.6M17.5 14.8c1.8.6 3 2.1 3.5 4.7" strokeLinecap="round" />
  </svg>
);
const Chevron = () => (
  <svg viewBox="0 0 12 12" className="h-3 w-3 text-bark" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
    <path d="M2.5 4.5 6 8l3.5-3.5" />
  </svg>
);

/** "2026-12-12" → "Sat, 12 Dec" (parsed as a local date, so no time-zone shift). */
function pretty(v: string) {
  if (!v) return "";
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function nightsBetween(a: string, b: string) {
  if (!a || !b) return 0;
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  const n = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  return n > 0 ? n : 0;
}

/** One field: gold icon in a ring, small label, large value. The real control sits invisibly on top. */
function Field({
  icon,
  label,
  value,
  placeholder,
  children,
  index,
  edge,
  delay,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  placeholder: string;
  children: ReactNode;
  index: number;
  edge: string;
  delay: number;
}) {
  return (
    <motion.label
      className={`group/field relative flex cursor-pointer items-center gap-3.5 border-espresso/10 px-4 py-4 transition-colors duration-500 hover:bg-sand/60 sm:px-6 sm:py-5 ${edge}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: delay + 0.15 + index * 0.08, ease }}
    >
      <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-honey/40 text-honey-deep transition-colors duration-500 group-hover/field:border-honey group-hover/field:bg-honey group-hover/field:text-white group-focus-within/field:border-honey group-focus-within/field:bg-honey group-focus-within/field:text-white sm:flex">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-honey-deep">{label}</span>
        <span className={`mt-1 flex items-center justify-between gap-2 text-[0.95rem] font-medium ${value ? "text-espresso" : "text-bark/70"}`}>
          <span className="truncate">{value || placeholder}</span>
          <Chevron />
        </span>
      </span>
      {children}
      {/* gold line that draws in on focus */}
      <span className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-honey transition-transform duration-500 group-focus-within/field:scale-x-100" />
    </motion.label>
  );
}

/** `delay`: seconds to wait before the entrance animation (to follow the hero). */
export function BookingBar({ delay = 0 }: { delay?: number }) {
  const { locations } = useContent();
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [guests, setGuests] = useState("2");
  const nights = nightsBetween(checkin, checkout);
  // Earliest allowed day for each picker, read when it opens (the page is pre-built, so not at render).
  // Past days are greyed out; check-out is at least one night after check-in.
  const checkinMin = () => todayIST();
  const checkoutMin = () => addDays(checkin || todayIST(), 1);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (location) q.set("location", location);
    if (checkin) q.set("checkin", checkin);
    if (checkout) q.set("checkout", checkout);
    q.set("guests", guests);
    router.push(`/booking?${q.toString()}`);
  };

  // Invisible native control covering the whole field (keeps keyboard & mobile pickers)
  const overlay = "absolute inset-0 h-full w-full cursor-pointer opacity-0";
  const setMin = (min: () => string) => (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.min = min();
  };
  const openPicker = (min: () => string) => (e: React.MouseEvent<HTMLInputElement>) => {
    e.currentTarget.min = min();
    try {
      e.currentTarget.showPicker?.();
    } catch {
      /* older browsers: focusing the input is enough */
    }
  };
  const locName = locations.find((l) => l.id === location)?.name ?? "";

  return (
    <div className="relative">
      <form
        onSubmit={submit}
        className="relative grid grid-cols-2 overflow-hidden border border-white bg-white/95 shadow-[0_30px_80px_-20px_rgba(17,17,16,0.45)] backdrop-blur-xl lg:grid-cols-[1.25fr_1fr_1fr_1fr_auto]"
      >
        {/* Gold hairline across the top */}
        <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-honey to-transparent" />

        <Field icon={<Pin />} label="Location" value={locName} placeholder="All locations" index={0} edge="col-span-2 lg:col-span-1" delay={delay}>
          <select value={location} onChange={(e) => setLocation(e.target.value)} className={overlay} aria-label="Location">
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </Field>

        <Field icon={<Calendar />} label="Check-in" value={pretty(checkin)} placeholder="Add date" index={1} edge="border-t lg:border-l lg:border-t-0" delay={delay}>
          <input
            type="date"
            value={checkin}
            onFocus={setMin(checkinMin)}
            onClick={openPicker(checkinMin)}
            onChange={(e) => {
              setCheckin(e.target.value);
              if (checkout && e.target.value >= checkout) setCheckout("");
            }}
            className={overlay}
            aria-label="Check-in date"
          />
        </Field>

        <Field icon={<Calendar out />} label="Check-out" value={pretty(checkout)} placeholder="Add date" index={2} edge="border-l border-t lg:border-t-0" delay={delay}>
          <input
            type="date"
            value={checkout}
            onFocus={setMin(checkoutMin)}
            onClick={openPicker(checkoutMin)}
            onChange={(e) => setCheckout(e.target.value)}
            className={overlay}
            aria-label="Check-out date"
          />
        </Field>

        <Field icon={<People />} label="Guests" value={`${guests} Guest${guests === "1" ? "" : "s"}`} placeholder="" index={3} edge="border-t lg:border-l lg:border-t-0" delay={delay}>
          <select value={guests} onChange={(e) => setGuests(e.target.value)} className={overlay} aria-label="Guests">
            {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n} Guest{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </Field>

        <motion.button
          type="submit"
          className="shine group relative flex items-center justify-center gap-3 overflow-hidden whitespace-nowrap bg-gradient-to-br from-[#e2c68e] via-[#d4b06a] to-[#b8924a] px-3 py-5 text-[0.64rem] font-semibold uppercase tracking-[0.12em] min-[380px]:px-5 min-[380px]:text-[0.7rem] min-[380px]:tracking-[0.2em] text-ink transition-[filter] duration-500 hover:brightness-110 sm:px-10 sm:tracking-[0.24em]"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: delay + 0.5, ease }}
          whileTap={{ scale: 0.98 }}
        >
          <svg viewBox="0 0 24 24" className="relative h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" strokeLinecap="round" />
          </svg>
          <span className="relative">Check Availability</span>
        </motion.button>
      </form>

      {/* Nights summary pops up once both dates are chosen */}
      <AnimatePresence>
        {nights > 0 && (
          <motion.span
            className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-ink px-4 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-honey-light shadow-lg"
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ duration: 0.4, ease }}
          >
            {nights} night{nights > 1 ? "s" : ""} · {guests} guest{guests === "1" ? "" : "s"}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
