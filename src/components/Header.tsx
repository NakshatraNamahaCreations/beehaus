"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useContent } from "./ContentProvider";
import { Logo } from "./ui";

const ease = [0.76, 0, 0.24, 1] as const;

const nav = [
  { href: "/rooms", label: "Suites" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const { locations, site } = useContent();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  // Menu belongs to the page it was opened on, so it closes on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 400 && y > prev && !open);
  });

  // Every page opens on a dark photo hero, so the header starts light.
  const light = !open;

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{ y: hidden ? "-140%" : "0%" }}
        transition={{ duration: 0.6, ease }}
      >
        <div
          className={`flex w-full items-center justify-between px-5 transition-all duration-700 ease-[var(--ease-lux)] sm:px-10 ${
            scrolled && !open
              ? "h-[72px] border-b border-honey/20 bg-ink/85 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.6)] backdrop-blur-xl"
              : "h-24"
          } ${light ? "text-cream" : "text-espresso"}`}
        >
          <Link
            href="/"
            aria-label={`${site.name} home`}
            className={`relative z-10 -ml-3 block transition-all duration-700 ease-[var(--ease-lux)] ${
              scrolled && !open ? "h-10 w-[166px]" : "h-12 w-[199px] sm:h-14 sm:w-[232px]"
            }`}
          >
            <Logo priority className="absolute inset-y-0 left-0 h-full w-auto" />
          </Link>

          <nav className="hidden items-center gap-9 text-[0.7rem] font-semibold uppercase tracking-[0.22em] lg:flex">
            <div className="group relative">
              <Link href="/rooms" className="relative py-8">
                Suites
                <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </Link>
              <div className="pointer-events-none absolute left-1/2 top-full w-64 -translate-x-1/2 translate-y-3 border-t-2 border-honey bg-ivory py-4 text-espresso opacity-0 shadow-2xl shadow-espresso/10 transition duration-500 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
                <Link href="/rooms" className="block px-6 py-2.5 transition-colors hover:text-honey-deep">All suites</Link>
                {locations.map((l) => (
                  <Link key={l.id} href={`/rooms#${l.id}`} className="block px-6 py-2.5 transition-colors hover:text-honey-deep">
                    {l.name}
                  </Link>
                ))}
              </div>
            </div>
            {nav.slice(1).map((n) => (
              <Link key={n.href} href={n.href} className="group relative">
                {n.label}
                <span
                  className={`absolute -bottom-1 left-0 h-px w-full bg-current transition-transform duration-500 ${
                    pathname === n.href ? "scale-x-100" : "origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100"
                  }`}
                />
              </Link>
            ))}
            <Link
              href="/booking"
              className={`group relative overflow-hidden border px-7 py-3.5 transition-colors duration-500 ${
                light ? "border-cream/50 bg-cream/10 backdrop-blur-md hover:text-ink" : "border-espresso bg-espresso text-cream hover:text-ink"
              }`}
            >
              <span
                className="absolute inset-0 translate-y-full bg-honey-light transition-transform duration-500 ease-[var(--ease-lux)] group-hover:translate-y-0"
              />
              <span className="relative">Book Now</span>
            </Link>
          </nav>

          <button
            className="relative z-10 flex h-11 w-11 flex-col items-center justify-center gap-[7px] lg:hidden"
            onClick={() => setOpenOn(open ? null : pathname)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <span className={`h-px w-7 bg-current transition duration-500 ${open ? "translate-y-[4px] rotate-45" : ""}`} />
            <span className={`h-px w-7 bg-current transition duration-500 ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-between bg-ivory px-6 pb-10 pt-32 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease }}
          >
            <nav className="space-y-2">
              {[{ href: "/", label: "Home" }, ...nav, { href: "/booking", label: "Book Now" }].map((n, i) => (
                <div key={n.href} className="overflow-hidden">
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.8, delay: 0.25 + i * 0.06, ease }}
                  >
                    <Link href={n.href} className="flex items-baseline gap-4 font-serif text-5xl tracking-tight">
                      <span className="font-sans text-xs text-honey-deep">0{i + 1}</span>
                      {n.label}
                    </Link>
                  </motion.div>
                </div>
              ))}
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="space-y-1 text-sm text-bark"
            >
              <a href={site.phoneHref} className="block">{site.phone}</a>
              <a href={`mailto:${site.email}`} className="block">{site.email}</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
