"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { todayIST } from "@/lib/dates";
import { useContent } from "./ContentProvider";

const occasions = ["Birthday", "Anniversary", "Honeymoon", "Proposal", "Romantic getaway", "Family stay", "Something else"];

/** Enquiry form that opens WhatsApp with everything pre-filled. */
export function EnquiryForm() {
  const { locations, site } = useContent();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [occasion, setOccasion] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      `Hi ${site.name}, I'd like to plan a stay.`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      occasion ? `Occasion: ${occasion}` : "",
      location ? `Location: ${locations.find((l) => l.id === location)?.name}` : "",
      date ? `Preferred date: ${date}` : "",
      message ? `Message: ${message}` : "",
    ].filter(Boolean);
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
    setSent(true);
  };

  const field =
    "peer w-full border-b border-espresso/20 bg-transparent pb-3 pt-6 text-[0.95rem] text-espresso outline-none transition-colors placeholder:text-transparent focus:border-honey-deep";
  // Floating label: sits in the field until you type or focus, then moves up
  const label =
    "pointer-events-none absolute left-0 top-6 text-[0.95rem] text-bark/70 transition-all duration-300 peer-focus:top-0 peer-focus:text-[0.62rem] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.22em] peer-focus:text-honey-deep peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[0.62rem] peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-[0.22em] peer-[:not(:placeholder-shown)]:text-honey-deep";
  const small = "block text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-honey-deep";
  const select = "mt-2 w-full cursor-pointer border-b border-espresso/20 bg-transparent pb-3 text-[0.95rem] text-espresso outline-none focus:border-honey-deep";

  return (
    <form onSubmit={submit} className="relative grid gap-x-8 gap-y-7 sm:grid-cols-2">
      <label className="relative">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={field} />
        <span className={label}>Your name</span>
      </label>
      <label className="relative">
        <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" className={field} />
        <span className={label}>Phone number</span>
      </label>

      <div className="sm:col-span-2">
        <span className={small}>What are you celebrating?</span>
        <div className="mt-3 flex flex-wrap gap-2">
          {occasions.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOccasion(o === occasion ? "" : o)}
              aria-pressed={occasion === o}
              className={`border px-4 py-2 text-[0.75rem] font-medium transition-colors duration-300 ${
                occasion === o ? "border-espresso bg-espresso text-cream" : "border-espresso/15 text-espresso/80 hover:border-honey-deep hover:text-honey-deep"
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>

      <label>
        <span className={small}>Location</span>
        <select value={location} onChange={(e) => setLocation(e.target.value)} className={select}>
          <option value="">Either location</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
      </label>
      <label>
        <span className={small}>Preferred date</span>
        <input
          type="date"
          // Grey out past days; read when the picker opens because this page is pre-built
          onFocus={(e) => (e.currentTarget.min = todayIST())}
          onClick={(e) => (e.currentTarget.min = todayIST())}
          value={date} onChange={(e) => setDate(e.target.value)} className={select} />
      </label>

      <label className="relative sm:col-span-2">
        <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us more" className={`${field} resize-none`} />
        <span className={label}>Tell us more (surprises, arrival time…)</span>
      </label>

      <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
        <button
          type="submit"
          className="shine group relative inline-flex items-center gap-3 overflow-hidden bg-espresso px-9 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-cream transition-colors duration-500 hover:text-ink"
        >
          <span className="absolute inset-0 translate-y-full bg-[#d9b36c] transition-transform duration-500 ease-[var(--ease-lux)] group-hover:translate-y-0" />
          <span className="relative">Send on WhatsApp</span>
          <span className="relative transition-transform duration-500 group-hover:translate-x-1">→</span>
        </button>
        <AnimatePresence>
          {sent && (
            <motion.p
              className="text-sm text-honey-deep"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
            >
              ✓ WhatsApp opened with your details. Just press send.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
