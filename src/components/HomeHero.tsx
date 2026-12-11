"use client";

import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { BookingBar } from "./BookingBar";
import { HoneyParticles } from "./Extras";
import { SplitText } from "./motion";

const ease = [0.22, 1, 0.36, 1] as const;
const D = 1.7; // start after the preloader lifts
const SLIDE_MS = 7000;

const slides = [
  { src: "/images/tulum-pebble-spa.png", suite: "Tulum Suite", note: "Boho chic · sunken jacuzzi" },
  { src: "/images/sakura-jacuzzi-2.jpg", suite: "Sakura Suite", note: "Blush & bloom · circular jacuzzi" },
  // `focus`: which part of the photo to keep in view when the wide banner crops it
  { src: "/images/santorini-citrus-spa.png", suite: "Santorini Suite", note: "Aegean grandeur · private plunge pool", focus: "50% 22%" },
  { src: "/images/riviera-glow-bedroom.png", suite: "Riviera Suite", note: "Mediterranean serenity", focus: "50% 45%" },
];

/**
 * Cinematic banner: cross-fading suite photos with a slow zoom, an inset frame,
 * centred title and buttons, a slide counter, a caption and the overlapping booking bar.
 */
export function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);

  // Scroll: photo drifts down, text drifts and fades
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "45%"]);
  const fade = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  // Mouse: photo shifts gently opposite the cursor for depth
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(useTransform(mx, [-1, 1], [14, -14]), { stiffness: 60, damping: 20 });
  const py = useSpring(useTransform(my, [-1, 1], [10, -10]), { stiffness: 60, damping: 20 });
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  // Autoplay (restarts the timer whenever the slide changes, including manual picks)
  useEffect(() => {
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), i === 0 ? SLIDE_MS + D * 1000 : SLIDE_MS);
    return () => clearTimeout(t);
  }, [i]);

  const slide = slides[i];

  return (
    <section ref={ref} className="relative bg-ivory pb-24 lg:pb-16">
      <div
        onMouseMove={onMove}
        className="relative flex min-h-[calc(100svh-6rem)] w-full flex-col items-center justify-center overflow-hidden bg-ink text-cream lg:h-[calc(100svh-4rem)] lg:min-h-[560px]"
      >
        {/* Slideshow */}
        <motion.div className="absolute inset-0" style={{ y: imgY }}>
          <motion.div
            className="absolute -inset-6"
            style={{ x: px, y: py }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.6, delay: D - 0.5 }}
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={slide.src}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.8, ease: "easeInOut" }}
              >
                <motion.div
                  className="relative h-full w-full"
                  initial={{ scale: 1.14 }}
                  animate={{ scale: 1.02 }}
                  transition={{ duration: SLIDE_MS / 1000 + 2, ease: "linear" }}
                >
                  <Image
                    src={slide.src}
                    alt={`${slide.suite} at ${site.name}`}
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    className="object-cover"
                    style={{ objectPosition: "focus" in slide ? slide.focus : "50% 50%" }}
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Shading only where text sits, so the photos stay vivid */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/25 to-ink/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_48%,rgba(17,17,16,0.45),transparent_75%)]" />
        <HoneyParticles />

        {/* Thin inset frame with gold corner marks */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-x-4 bottom-4 top-24 border border-cream/15 sm:inset-x-6 sm:bottom-6 sm:top-28"
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, delay: D + 0.2, ease }}
        >
          {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"].map((c) => (
            <span key={c} className={`absolute -m-px h-6 w-6 border-honey-light ${c}`} />
          ))}
        </motion.div>

        {/* Centred content */}
        <motion.div
          style={{ y: textY, opacity: fade }}
          className="relative mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-28 text-center lg:pb-16"
        >
          <motion.p
            className="flex items-center gap-4 text-[0.7rem] font-medium uppercase tracking-[0.45em] text-cream/85"
            initial={{ opacity: 0, letterSpacing: "0.8em" }}
            animate={{ opacity: 1, letterSpacing: "0.45em" }}
            transition={{ duration: 1.4, delay: D + 0.3, ease }}
          >
            <span className="hidden h-px w-10 bg-honey-light/70 sm:block" />
            Luxury suites &amp; romantic retreat
            <span className="hidden h-px w-10 bg-honey-light/70 sm:block" />
          </motion.p>

          <SplitText
            as="h1"
            immediate
            delay={D + 0.4}
            parts={[{ text: "Bangalore's most", br: true }, { text: "intimate", accent: true }, { text: "retreat" }]}
            className="display mt-6 text-[2.3rem] uppercase leading-[1.1] tracking-[0.03em] [text-shadow:0_2px_30px_rgba(0,0,0,0.35)] sm:text-6xl lg:text-[clamp(2.8rem,min(5.4vw,9vh),5rem)]"
            accentClass="accent-script text-honey-light"
          />

          <motion.p
            className="mx-auto mt-5 max-w-[22rem] text-[0.9rem] leading-relaxed text-cream/85 [text-shadow:0_1px_16px_rgba(0,0,0,0.35)] sm:mt-7 sm:max-w-xl sm:text-base"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: D + 1, ease }}
          >
            Private themed suites with sunken jacuzzis and plunge pools, made just for two.
          </motion.p>
        </motion.div>

        {/* Caption: which suite is on screen */}
        <div className="absolute bottom-20 left-10 hidden lg:block short:hidden xl:left-14">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.suite}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.7, ease }}
            >
              <p className="text-[0.62rem] uppercase tracking-[0.35em] text-honey-light">Now showing</p>
              <p className="display mt-2 text-lg uppercase tracking-[0.12em]">{slide.suite}</p>
              <p className="mt-1 text-xs text-cream/70">{slide.note}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* "Up next" preview card: thumbnail of the next suite; click to skip ahead */}
        <motion.button
          onClick={() => setI((i + 1) % slides.length)}
          aria-label={`Next: ${slides[(i + 1) % slides.length].suite}`}
          className="group absolute bottom-24 right-10 hidden w-[20rem] items-center gap-4 border border-cream/20 bg-ink/40 p-2.5 pr-4 text-left backdrop-blur-md transition-colors duration-500 hover:border-honey-light/60 hover:bg-ink/60 lg:flex short:hidden xl:right-14"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: D + 1.4, ease }}
        >
          <span className="relative h-16 w-24 shrink-0 overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.span
                key={slides[(i + 1) % slides.length].src}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.15 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease }}
              >
                <Image src={slides[(i + 1) % slides.length].src} alt="" fill sizes="96px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-honey-light">Up next</span>
            <span className="mt-1 block truncate text-[0.8rem] font-medium uppercase tracking-[0.1em] text-cream">
              {slides[(i + 1) % slides.length].suite}
            </span>
            <span className="relative mt-2.5 block h-px w-full overflow-hidden bg-cream/20">
              <motion.span
                key={`up-${i}`}
                className="absolute inset-0 origin-left bg-honey-light"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: (i === 0 ? SLIDE_MS + D * 1000 : SLIDE_MS) / 1000, ease: "linear" }}
              />
            </span>
          </span>
          <span className="text-cream/70 transition-transform duration-500 group-hover:translate-x-1">→</span>
        </motion.button>

        {/* Slide counter with progress lines */}
        <motion.div
          className="absolute right-10 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex xl:right-14"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: D + 1.3, ease }}
        >
          {slides.map((s, n) => (
            <button
              key={s.src}
              onClick={() => setI(n)}
              aria-label={`Show ${s.suite}`}
              className="group flex items-center gap-3 text-[0.7rem] font-medium tracking-[0.2em]"
            >
              <span className={`transition-colors duration-500 ${n === i ? "text-cream" : "text-cream/45 group-hover:text-cream/80"}`}>
                {String(n + 1).padStart(2, "0")}
              </span>
              <span className="relative h-px w-12 overflow-hidden bg-cream/25">
                {n === i && (
                  <motion.span
                    key={`bar-${i}`}
                    className="absolute inset-0 origin-left bg-honey-light"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: (i === 0 ? SLIDE_MS + D * 1000 : SLIDE_MS) / 1000, ease: "linear" }}
                  />
                )}
              </span>
            </button>
          ))}
        </motion.div>

        {/* Vertical "Book Now" tab on the left edge */}
        <motion.div
          className="absolute left-0 top-1/2 z-10 hidden -translate-y-1/2 sm:block"
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1, delay: D + 1.3, ease }}
        >
          <Link
            href="/booking"
            className="flex flex-col items-center gap-3 border border-l-0 border-honey/50 bg-ink/50 px-3 py-5 text-honey-light backdrop-blur-md transition-colors duration-500 hover:bg-honey hover:text-ink"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <rect x="3" y="4" width="14" height="13" rx="1.5" />
              <path d="M3 8h14M7 2v4M13 2v4" strokeLinecap="round" />
            </svg>
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.3em]" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
              Book Now
            </span>
          </Link>
        </motion.div>

        <span className="sr-only">{site.description}</span>
      </div>

      {/* Booking bar overlapping the banner's bottom edge */}
      <motion.div
        className="relative z-20 mx-auto -mt-16 w-full max-w-[1240px] px-4 sm:-mt-14 sm:px-10"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: D + 0.9, ease }}
      >
        <BookingBar delay={D + 0.9} />
      </motion.div>
    </section>
  );
}
