"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { LocationId } from "@/lib/site";
import { useContent } from "./ContentProvider";
import { SuiteCard } from "./Sections";

type Filter = "all" | LocationId;
const ease = [0.22, 1, 0.36, 1] as const;

export function RoomsBrowser() {
  const { locations, suites, getLocation } = useContent();
  const [filter, setFilter] = useState<Filter>("all");

  // Support links like /rooms#jp-nagar from the header dropdown
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      if (locations.some((l) => l.id === h)) setFilter(h as LocationId);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [locations]);

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All suites", count: suites.length },
    ...locations.map((l) => ({
      id: l.id,
      label: l.name,
      count: suites.filter((s) => s.location === l.id).length,
    })),
  ];

  const shown = filter === "all" ? suites : suites.filter((s) => s.location === filter);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={filter === t.id}
            onClick={() => {
              setFilter(t.id);
              history.replaceState(null, "", t.id === "all" ? "/rooms" : `/rooms#${t.id}`);
            }}
            className="relative border border-espresso/15 px-6 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em]"
          >
            {filter === t.id && (
              <motion.span layoutId="rooms-tab" className="absolute inset-0 bg-espresso" transition={{ duration: 0.6, ease }} />
            )}
            <span className={`relative transition-colors ${filter === t.id ? "text-cream" : "text-bark hover:text-espresso"}`}>
              {t.label} <span className="opacity-60">({t.count})</span>
            </span>
          </button>
        ))}
      </div>
      <motion.div layout className="mt-16 grid gap-x-8 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((s, i) => (
            <motion.div
              key={s.slug}
              layout
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.9, delay: (i % 3) * 0.1, ease }}
            >
              <SuiteCard suite={s} index={suites.indexOf(s)} locationName={getLocation(s.location).name} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
