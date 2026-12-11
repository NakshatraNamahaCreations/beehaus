"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useState } from "react";
import { useContent } from "./ContentProvider";

/** Thin gold line at the very top that fills as you scroll the page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-honey-deep via-honey-light to-honey"
      style={{ scaleX }}
    />
  );
}

/** Floating WhatsApp button with a pulsing ring; appears once you scroll past the hero. */
export function WhatsAppButton() {
  const { site } = useContent();
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 500));
  return (
    <AnimatePresence>
      {show && (
    <motion.a
      key="whatsapp"
      href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi ${site.name}, I'd like to check availability.`)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="float-btn group fixed bottom-5 right-5 z-[70] flex items-center sm:bottom-7 sm:right-7"
      initial={{ opacity: 0, scale: 0.5, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.5, y: 30 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
    >
      <span className="mr-3 hidden translate-x-2 whitespace-nowrap rounded-full bg-ink/90 px-4 py-2 text-xs font-medium text-cream opacity-0 shadow-xl backdrop-blur transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        Chat with us
      </span>
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-ink/30">
        <span className="ping-ring absolute inset-0 rounded-full bg-[#25D366]" />
        <svg viewBox="0 0 32 32" className="relative h-7 w-7" fill="currentColor" aria-hidden>
          <path d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.3.65 4.45 1.8 6.3L4 29l7.96-1.75a12.1 12.1 0 0 0 4.08.7C22.68 27.95 28 22.6 28 16S22.68 3 16.04 3Zm0 22.6c-1.3 0-2.58-.24-3.76-.7l-.27-.1-4.72 1.04 1.06-4.55-.18-.29a9.6 9.6 0 0 1-1.5-5.03c0-5.3 4.33-9.62 9.37-9.62s9.6 4.32 9.6 9.62-4.3 9.63-9.6 9.63Zm5.27-7.2c-.29-.14-1.7-.83-1.96-.93-.26-.1-.46-.14-.65.14-.19.29-.75.93-.92 1.12-.17.19-.34.21-.63.07a7.9 7.9 0 0 1-2.32-1.43 8.7 8.7 0 0 1-1.6-2c-.17-.29-.02-.44.12-.58.13-.13.29-.34.43-.5.14-.17.19-.29.29-.48.1-.19.05-.36-.02-.5-.07-.15-.65-1.57-.9-2.15-.23-.56-.47-.48-.65-.49h-.55c-.19 0-.5.07-.77.36-.26.29-1 1-1 2.42s1.03 2.81 1.17 3c.14.19 2.02 3.08 4.9 4.32.68.3 1.22.47 1.63.6.69.22 1.31.19 1.8.11.55-.08 1.7-.7 1.94-1.37.24-.67.24-1.25.17-1.37-.07-.12-.26-.19-.55-.33Z" />
        </svg>
      </span>
    </motion.a>
      )}
    </AnimatePresence>
  );
}

// Fixed (not random) values so server and browser render the same particles.
const PARTICLES = [
  { l: 6, s: 6, d: 14, delay: 0, dx: 30, o: 0.7 },
  { l: 14, s: 4, d: 11, delay: 3, dx: -20, o: 0.6 },
  { l: 22, s: 8, d: 16, delay: 6, dx: 40, o: 0.5 },
  { l: 31, s: 5, d: 12, delay: 1.5, dx: -30, o: 0.8 },
  { l: 40, s: 3, d: 10, delay: 7, dx: 15, o: 0.6 },
  { l: 48, s: 7, d: 15, delay: 4, dx: -40, o: 0.5 },
  { l: 57, s: 4, d: 13, delay: 9, dx: 25, o: 0.7 },
  { l: 65, s: 6, d: 17, delay: 2, dx: -15, o: 0.6 },
  { l: 73, s: 9, d: 18, delay: 5, dx: 35, o: 0.4 },
  { l: 81, s: 4, d: 12, delay: 8, dx: -25, o: 0.7 },
  { l: 88, s: 6, d: 14, delay: 0.8, dx: 20, o: 0.6 },
  { l: 95, s: 3, d: 11, delay: 6.5, dx: -35, o: 0.8 },
  { l: 36, s: 10, d: 20, delay: 10, dx: 50, o: 0.35 },
  { l: 69, s: 5, d: 13, delay: 11, dx: -10, o: 0.7 },
];

/** Soft golden "honey" lights drifting upward. Decorative only. */
export function HoneyParticles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="particle"
          style={
            {
              left: `${p.l}%`,
              width: p.s * 2,
              height: p.s * 2,
              "--d": `${p.d}s`,
              "--delay": `${p.delay}s`,
              "--dx": `${p.dx}px`,
              "--o": p.o,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
