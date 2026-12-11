"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { LocationId } from "@/lib/site";
import { useContent } from "./ContentProvider";
import { SuiteCard } from "./Sections";

type Filter = "all" | LocationId;
const ease = [0.22, 1, 0.36, 1] as const;

/** Suites in a snap-scrolling row, with location tabs, arrows and a progress line. */
export function SuiteCarousel() {
  const { locations, suites, getLocation } = useContent();
  const track = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  const shown = filter === "all" ? suites : suites.filter((s) => s.location === filter);
  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All suites", count: suites.length },
    ...locations.map((l) => ({ id: l.id, label: l.name, count: suites.filter((s) => s.location === l.id).length })),
  ];

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 1);
      setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [filter]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 400) + 32), behavior: "smooth" });
  };

  const pick = (f: Filter) => {
    setFilter(f);
    track.current?.scrollTo({ left: 0 });
  };

  const arrow = (dir: 1 | -1, disabled: boolean) => (
    <button
      onClick={() => go(dir)}
      disabled={disabled}
      aria-label={dir === 1 ? "Next suites" : "Previous suites"}
      className="flex h-14 w-14 items-center justify-center rounded-full border border-espresso/25 text-lg transition-colors duration-500 hover:border-espresso hover:bg-espresso hover:text-cream disabled:pointer-events-none disabled:opacity-30"
    >
      {dir === 1 ? "→" : "←"}
    </button>
  );

  return (
    <div>
      {/* Location tabs */}
      <div className="mb-14 flex flex-wrap justify-center gap-x-8 gap-y-3 border-b border-espresso/10" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={filter === t.id}
            onClick={() => pick(t.id)}
            className={`relative pb-4 text-[0.7rem] font-semibold uppercase tracking-[0.24em] transition-colors duration-500 ${
              filter === t.id ? "text-espresso" : "text-bark/70 hover:text-espresso"
            }`}
          >
            {t.label} <span className="text-honey-deep">({t.count})</span>
            {filter === t.id && (
              <motion.span layoutId="suite-tab" className="absolute inset-x-0 -bottom-px h-[2px] bg-honey-deep" transition={{ duration: 0.5, ease }} />
            )}
          </button>
        ))}
      </div>

      <div
        ref={track}
        data-lenis-prevent-horizontal
        className="-mx-5 flex snap-x snap-mandatory scroll-pl-5 gap-8 overflow-x-auto scroll-smooth px-5 pb-4 pt-4 sm:scroll-pl-10 [scrollbar-width:none] sm:-mx-10 sm:px-10 [&::-webkit-scrollbar]:hidden"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((s, n) => (
            <motion.div
              key={s.slug}
              data-card
              layout
              className="w-[78vw] shrink-0 snap-start sm:w-[44vw] lg:w-[calc((100%-4rem)/3.4)]"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.7, delay: n * 0.06, ease }}
            >
              <SuiteCard suite={s} index={suites.indexOf(s)} locationName={getLocation(s.location).name} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-12 flex items-center gap-8">
        <div className="h-px flex-1 bg-espresso/10">
          <div className="h-px origin-left bg-honey-deep transition-transform duration-300" style={{ transform: `scaleX(${Math.max(0.1, progress)})` }} />
        </div>
        <div className="flex gap-3">
          {arrow(-1, edges.start)}
          {arrow(1, edges.end)}
        </div>
      </div>
    </div>
  );
}
