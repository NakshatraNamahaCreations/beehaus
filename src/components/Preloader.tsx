"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Logo } from "./ui";

const ease = [0.76, 0, 0.24, 1] as const;

/** Brief branded intro that lifts like a curtain on first load. */
export function Preloader() {
  const [done, setDone] = useState(false);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-ink text-cream"
          exit={{ y: "-100%", transition: { duration: 1.1, ease } }}
        >
          <motion.div
            initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.4 }}
            animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.15, ease }}
          >
            <Logo priority className="h-20 w-auto sm:h-28" />
          </motion.div>
          <motion.div
            className="mt-2 h-px w-40 origin-left bg-honey"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.3, delay: 0.4, ease }}
            onAnimationComplete={() => setDone(true)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
