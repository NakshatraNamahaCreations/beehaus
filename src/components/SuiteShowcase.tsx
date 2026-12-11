"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { didone } from "@/lib/fonts";
import { formatINR } from "@/lib/site";
import { useContent } from "./ContentProvider";


const ease = [0.76, 0, 0.24, 1] as const;
const soft = [0.22, 1, 0.36, 1] as const;
const DURATION = 6500; // ms per slide

// Which part of each signature photo to keep in the tall centre frame (used while the suite keeps that photo)
const photos: Record<string, { src: string; focus: string }> = {
  tulum: { src: "/images/tulum-pebble-spa.png", focus: "58% 60%" },
  riviera: { src: "/images/riviera-glow-bedroom.png", focus: "42% 55%" },
  sakura: { src: "/images/sakura-card.jpg", focus: "45% 60%" },
  santorini: { src: "/images/santorini-citrus-spa.png", focus: "50% 45%" },
};


const pad = (n: number) => String(n).padStart(2, "0");

/** Split panel (charcoal + warm white) with a framed centre photo, oversized serif title and autoplaying suites. */
export function SuiteShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const { suites } = useContent();
  // The first four suites with a photo, as set in the admin panel
  const slides = suites
    .filter((x) => x.image)
    .slice(0, 4)
    .map((x) => ({ ...x, photo: x.image!, focus: photos[x.slug]?.src === x.image ? photos[x.slug].focus : "50% 50%" }));
  const s = slides[i % Math.max(slides.length, 1)];
  const go = (d: number) => setI((n) => (n + d + slides.length) % slides.length);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (!inView || paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), DURATION);
    return () => clearTimeout(t);
  }, [i, inView, paused, slides.length]);

  if (!s) return null;

  return (
    <section className="bg-ink py-16 sm:py-28">
      {/* Section label above the panel */}
      <div className="mx-auto mb-7 flex max-w-[1400px] items-end justify-between gap-6 px-5 sm:px-10">
        <div>
          <p className="eyebrow !text-honey-light">Signature suites</p>
          <h2 className={`${didone.className} mt-3 text-[2.15rem] leading-[1.1] text-cream sm:text-5xl`}>
            Four worlds, <em className="text-honey-light">made for two</em>
          </h2>
        </div>
        <Link href="/rooms" className="hidden text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-honey-light hover:text-cream sm:block">
          All suites →
        </Link>
      </div>

      <div
        ref={ref}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative mx-auto max-w-[1400px] overflow-hidden lg:aspect-[16/9]"
      >
        {/* Two halves slide in from each side */}
        <motion.div
          className="absolute inset-y-0 left-0 hidden w-1/2 bg-[#1d1c1a] lg:block"
          initial={{ x: "-100%" }}
          animate={inView ? { x: 0 } : undefined}
          transition={{ duration: 1.3, ease }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_30%,rgba(200,163,90,0.14),transparent_60%)]" />
        </motion.div>
        <motion.div
          className="absolute inset-y-0 right-0 hidden w-1/2 bg-[#faf6ef] lg:block"
          initial={{ x: "100%" }}
          animate={inView ? { x: 0 } : undefined}
          transition={{ duration: 1.3, ease }}
        />

        <div className="relative grid grid-cols-1 lg:absolute lg:inset-0 lg:block">
          {/* Top-left: numbered suite menu */}
          <motion.nav
            className="border-b border-cream/10 lg:absolute lg:left-[3.5%] lg:top-[7%] lg:border-0 lg:p-0"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 0.9, ease: soft }}
          >
            <ul className="flex justify-between gap-4 overflow-x-auto px-5 sm:justify-start sm:gap-6 [scrollbar-width:none] sm:px-10 lg:block lg:space-y-3.5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
              {slides.map((x, n) => (
                <li key={x.slug}>
                  <button
                    onClick={() => setI(n)}
                    className={`group relative flex items-center gap-2 whitespace-nowrap py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.1em] sm:text-[0.72rem] sm:tracking-[0.14em] lg:gap-3 lg:tracking-[0.14em] lg:py-0 lg:text-[0.78rem] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-honey-light after:transition-transform after:duration-500 lg:after:hidden ${n === i ? "after:scale-x-100" : "after:scale-x-0"}`}
                  >
                    <span className={`text-[0.65rem] transition-colors duration-500 ${n === i ? "text-honey-light" : "text-cream/35"}`}>{pad(n + 1)}</span>
                    <span
                      className={`hidden h-px bg-honey-light transition-all duration-500 lg:block ${n === i ? "w-6" : "w-0 group-hover:w-3"}`}
                    />
                    <span className={`transition-colors duration-500 ${n === i ? "text-cream" : "text-cream/50 group-hover:text-cream/85"}`}>
                      {x.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.nav>

          {/* Centre photo with an offset gold frame; wipes to the next suite */}
          <div
            className="relative mx-5 mt-6 sm:mx-10 lg:absolute lg:left-[28.4%] lg:top-[12.2%] lg:m-0 lg:h-[75.6%] lg:w-[34.3%]"
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setPaused(true); }}
            onTouchEnd={(e) => {
              const start = touchX.current;
              touchX.current = null;
              setPaused(false);
              if (start === null) return;
              const dx = e.changedTouches[0].clientX - start;
              if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            }}
          >
            <motion.span
              aria-hidden
              className="absolute -inset-3 hidden border border-honey/50 lg:block"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={inView ? { opacity: 1, scale: 1 } : undefined}
              transition={{ duration: 1.2, delay: 1.1, ease: soft }}
            />
            <motion.div
              className="relative aspect-[4/5] overflow-hidden bg-espresso lg:aspect-auto lg:h-full"
              initial={{ clipPath: "inset(50% 50% 50% 50%)" }}
              animate={inView ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
              transition={{ duration: 1.4, delay: 0.4, ease }}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={s.slug}
                  className="absolute inset-0"
                  initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={{ opacity: 1 }}
                  transition={{ duration: 1.2, ease }}
                >
                  <motion.div
                    className="relative h-full w-full"
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.8, ease: soft }}
                  >
                    <Image
                      src={s.photo}
                      alt={`${s.name} suite`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 34vw"
                      className="object-cover"
                      style={{ objectPosition: s.focus }}
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent lg:from-ink/35 lg:via-transparent" />

              {/* Phones: counter, arrows and title sit inside the photo */}
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 lg:hidden">
                <span className={`${didone.className} rounded-full bg-ink/45 px-3 py-1 text-sm text-cream backdrop-blur-sm`}>
                  <span className="text-honey-light">{pad(i + 1)}</span>
                  <span className="text-cream/60"> / {pad(slides.length)}</span>
                </span>
                <span className="flex gap-2">
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      onClick={() => go(d)}
                      aria-label={d === 1 ? "Next suite" : "Previous suite"}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-ink/45 text-cream backdrop-blur-sm"
                    >
                      {d === 1 ? "→" : "←"}
                    </button>
                  ))}
                </span>
              </div>
              <div className={`${didone.className} pointer-events-none absolute inset-x-0 bottom-0 p-5 text-white lg:hidden`}>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={s.slug}
                    className="text-[2.6rem] leading-[1] [text-shadow:0_4px_30px_rgba(0,0,0,0.4)]"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10, transition: { duration: 0.3 } }}
                    transition={{ duration: 0.8, delay: 0.3, ease: soft }}
                  >
                    {s.name} <em className="text-honey-light">Suite</em>
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Oversized serif title crossing over the photo */}
          <div
            className={`${didone.className} pointer-events-none absolute z-10 hidden leading-[0.92] text-white [text-shadow:0_4px_40px_rgba(0,0,0,0.35)] lg:block lg:left-[12.5%] lg:top-[34%] lg:text-[clamp(3.6rem,7.4vw,7rem)]`}
          >
            <AnimatePresence mode="wait">
              <motion.div key={s.slug} initial="hidden" animate={inView ? "show" : "hidden"} exit="exit">
                {[s.name, "Suite"].map((line, n) => (
                  <span key={line} className="block overflow-hidden pb-[0.08em]">
                    <motion.span
                      className={`block ${n === 1 ? "italic text-honey-light" : ""}`}
                      variants={{
                        hidden: { y: "105%" },
                        show: { y: "0%", transition: { duration: 1.1, delay: 0.7 + n * 0.12, ease } },
                        exit: { y: "-105%", transition: { duration: 0.6, delay: n * 0.06, ease } },
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom-left: big counter, progress line and arrows */}
          <motion.div
            className="hidden items-end gap-6 lg:absolute lg:bottom-[7%] lg:left-[3.5%] lg:flex"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : undefined}
            transition={{ duration: 1, delay: 1.2 }}
          >
            <div>
              <p className={`${didone.className} text-cream`}>
                <span className="text-6xl leading-none text-honey-light">{pad(i + 1)}</span>
                <span className="ml-2 text-xl text-cream/40">/ {pad(slides.length)}</span>
              </p>
              <span className="relative mt-4 block h-px w-40 overflow-hidden bg-cream/15">
                {inView && (
                  <motion.span
                    key={`${i}-${paused}`}
                    className="absolute inset-0 origin-left bg-honey-light"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: paused ? 0 : 1 }}
                    transition={{ duration: paused ? 0.2 : DURATION / 1000, ease: "linear" }}
                  />
                )}
              </span>
            </div>
            <div className="flex gap-2">
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  onClick={() => go(d)}
                  aria-label={d === 1 ? "Next suite" : "Previous suite"}
                  className="flex h-11 w-11 items-center justify-center border border-cream/25 text-cream transition-colors duration-500 hover:border-honey-light hover:bg-honey-light hover:text-ink"
                >
                  {d === 1 ? "→" : "←"}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Right: suite details */}
          <div className="mx-5 bg-[#faf6ef] px-6 pb-6 pt-7 sm:mx-10 lg:absolute lg:mx-0 lg:bottom-[9%] lg:left-[67.5%] lg:w-[28%] lg:bg-transparent lg:p-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={s.slug}
                initial={{ opacity: 0, y: 24 }}
                animate={inView ? { opacity: 1, y: 0 } : undefined}
                exit={{ opacity: 0, y: -16, transition: { duration: 0.4 } }}
                transition={{ duration: 0.9, delay: 0.9, ease: soft }}
              >
                <p className="eyebrow">The {s.name} experience</p>
                <h3 className={`${didone.className} mt-3 text-[1.9rem] leading-[1.05] text-espresso lg:text-[2.1rem]`}>{s.theme}</h3>
                <p className="mt-4 text-[0.85rem] leading-[1.75] text-bark">{s.description}</p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {s.features.slice(0, 3).map((f) => (
                    <li key={f} className="border border-espresso/15 px-3 py-1.5 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-espresso/80">
                      {f}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex items-baseline gap-2 border-t border-espresso/10 pt-5">
                  <span className={`${didone.className} text-[2rem] text-espresso lg:text-4xl`}>{formatINR(s.price)}</span>
                  <span className="text-xs text-bark">/ night + {s.gst}% GST</span>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <Link
                    href={`/booking?suite=${s.slug}`}
                    className="group relative inline-flex flex-1 justify-center overflow-hidden whitespace-nowrap bg-espresso px-6 py-4 sm:flex-none sm:px-8 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-cream transition-colors duration-500 hover:text-ink"
                  >
                    <span className="absolute inset-0 translate-y-full bg-[#d9b36c] transition-transform duration-500 ease-[var(--ease-lux)] group-hover:translate-y-0" />
                    <span className="relative">Book this suite</span>
                  </Link>
                  <Link
                    href={`/rooms/${s.slug}`}
                    className="group relative text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-espresso"
                  >
                    View details
                    <span className="absolute -bottom-1 left-0 h-px w-full origin-left bg-honey-deep transition-transform duration-500 group-hover:scale-x-50" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Mobile: dots */}
          <div className="mx-5 flex justify-center gap-3 bg-[#faf6ef] pb-7 sm:mx-10 lg:hidden">
            {slides.map((x, n) => (
              <button
                key={x.slug}
                onClick={() => setI(n)}
                aria-label={`Show ${x.name} suite`}
                className={`h-2 rounded-full transition-all duration-500 ${n === i ? "w-8 bg-honey-deep" : "w-2 bg-espresso/20"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
