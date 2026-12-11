"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

let active: Lenis | null = null;

/** Smoothly scroll to the top, using the smooth scroller when it is running. */
export function scrollToTop() {
  if (active) active.scrollTo(0, { duration: 1.6 });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

/** Buttery inertial scrolling site-wide. Disabled for reduced-motion users. */
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.09, autoRaf: true });
    lenis.current = l;
    active = l;
    return () => {
      l.destroy();
      lenis.current = null;
      active = null;
    };
  }, []);

  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
