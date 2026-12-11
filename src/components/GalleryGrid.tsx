"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { GalleryCategory } from "@/lib/site";
import { useContent } from "./ContentProvider";

const tabs: ("All" | GalleryCategory)[] = ["All", "Suites", "Spaces", "Romantic Setups"];
const ease = [0.22, 1, 0.36, 1] as const;

export function GalleryGrid() {
  const { gallery } = useContent();
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [open, setOpen] = useState<number | null>(null);
  const items = tab === "All" ? gallery : gallery.filter((g) => g.category === tab);

  const step = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  const current = open !== null ? items[open] : null;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className="relative border border-espresso/15 px-6 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] transition-colors"
          >
            {tab === t && (
              <motion.span layoutId="gallery-tab" className="absolute inset-0 bg-espresso" transition={{ duration: 0.6, ease }} />
            )}
            <span className={`relative ${tab === t ? "text-cream" : "text-bark hover:text-espresso"}`}>{t}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {items.map((g, i) => (
            <motion.figure
              key={g.image}
              layout
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.9, delay: (i % 6) * 0.06, ease }}
              className="mb-5 break-inside-avoid"
            >
              <button
                onClick={() => setOpen(i)}
                className={`group relative block w-full overflow-hidden ${g.tall ? "aspect-[3/4]" : "aspect-[4/3]"}`}
                aria-label={`Open ${g.label}`}
              >
                <Image
                  src={g.image}
                  alt={g.label}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-lux)] group-hover:scale-110"
                />
                <span className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-ink/70 to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <span className="font-serif text-2xl italic text-cream">{g.label}</span>
                  <span className="text-[0.6rem] uppercase tracking-[0.3em] text-honey-light">{g.category}</span>
                </span>
              </button>
            </motion.figure>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {current && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95 p-4 backdrop-blur-sm sm:p-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              key={current.image}
              className="relative h-full w-full"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease }}
            >
              <Image src={current.image} alt={current.label} fill sizes="100vw" className="object-contain" />
            </motion.div>
            <p className="absolute bottom-6 left-1/2 -translate-x-1/2 font-serif text-xl italic text-cream">
              {current.label} <span className="ml-3 font-sans text-xs not-italic text-cream/50">{open! + 1} / {items.length}</span>
            </p>
            <button onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-4 top-1/2 -translate-y-1/2 p-4 text-3xl text-cream/70 hover:text-honey" aria-label="Previous">←</button>
            <button onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-4 top-1/2 -translate-y-1/2 p-4 text-3xl text-cream/70 hover:text-honey" aria-label="Next">→</button>
            <button onClick={() => setOpen(null)} className="absolute right-6 top-6 text-[0.65rem] uppercase tracking-[0.3em] text-cream/70 hover:text-honey" aria-label="Close">Close ✕</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
