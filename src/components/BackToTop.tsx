"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { scrollToTop } from "./SmoothScroll";

/**
 * Floating "Back to top" icon, stacked just above the WhatsApp button.
 * Appears after scrolling; its gold ring fills to show how far down the page you are.
 */
export function BackToTop() {
  const { scrollY, scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 500));

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          key="back-to-top"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="float-btn-top group fixed bottom-[5.5rem] right-5 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-ink/90 text-honey-light shadow-xl shadow-ink/30 backdrop-blur-md transition-colors duration-500 hover:bg-honey hover:text-ink sm:bottom-[6.25rem] sm:right-7"
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
        >
          {/* Scroll-progress ring */}
          <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="28" cy="28" r="26" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
            <motion.circle
              cx="28"
              cy="28"
              r="26"
              fill="none"
              stroke="#e2c68e"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{ pathLength: scrollYProgress }}
            />
          </svg>
          {/* Arrow slides up and out on hover, a new one slides in from below */}
          <span className="relative h-5 w-5 overflow-hidden">
            <svg viewBox="0 0 20 20" className="absolute inset-0 h-5 w-5 transition-transform duration-500 ease-[var(--ease-lux)] group-hover:-translate-y-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <svg viewBox="0 0 20 20" className="absolute inset-0 h-5 w-5 translate-y-6 transition-transform duration-500 ease-[var(--ease-lux)] group-hover:translate-y-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
