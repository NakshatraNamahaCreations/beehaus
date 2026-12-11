"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

type Item = { src: string; label: string; tall?: boolean };

/** Pinned section whose photo strip slides sideways as you scroll down. */
export function HorizontalGallery({ items }: { items: Item[] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-72%"]);
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <>
    {/* Phones: a plain swipeable row (pinned scroll feels sticky on touch) */}
    <section className="bg-ivory py-20 md:hidden">
      <div className="mb-8 flex items-end justify-between gap-4 px-5">
        <div>
          <p className="eyebrow mb-4">Inside the house</p>
          <h2 className="display text-3xl uppercase tracking-[0.01em]">
            Moments in <em className="accent-script text-honey-deep">light</em>
          </h2>
        </div>
      </div>
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((it, i) => (
          <figure key={it.src} className="w-[78vw] max-w-[340px] shrink-0 snap-start">
            <div className={`relative aspect-[4/5] overflow-hidden ${i % 3 === 1 ? "arch" : ""}`}>
              <Image src={it.src} alt={it.label} fill sizes="80vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.28em] text-bark">
              <span className="font-serif text-base italic normal-case tracking-normal text-honey-deep">
                {String(i + 1).padStart(2, "0")}
              </span>
              {it.label}
            </figcaption>
          </figure>
        ))}
        <span aria-hidden className="w-1 shrink-0" />
      </div>
      <div className="mt-8 px-5">
        <Link href="/gallery" className="text-[0.65rem] uppercase tracking-[0.3em] text-honey-deep">
          Full gallery →
        </Link>
      </div>
    </section>

    <section ref={ref} className="relative hidden h-[230vh] bg-ivory md:block">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-10 flex w-full max-w-[1400px] items-end justify-between gap-6 px-5 sm:px-10">
          <div>
            <p className="eyebrow mb-4">Inside the house</p>
            <h2 className="display text-3xl uppercase tracking-[0.01em] sm:text-5xl">
              Moments in <em className="accent-script text-honey-deep">light</em>
            </h2>
          </div>
          <Link href="/gallery" className="hidden text-[0.65rem] uppercase tracking-[0.3em] text-honey-deep hover:text-espresso sm:block">
            Full gallery →
          </Link>
        </div>
        <motion.div style={{ x }} className="flex w-max items-center gap-6 pl-5 sm:gap-10 sm:pl-10">
          {items.map((it, i) => (
            <figure key={it.src} className="group shrink-0">
              <div
                className={`relative overflow-hidden ${
                  it.tall ? "h-[55vh] w-[38vh]" : "h-[42vh] w-[60vh]"
                } ${i % 3 === 1 ? "arch" : ""}`}
              >
                <Image
                  src={it.src}
                  alt={it.label}
                  fill
                  sizes="(max-width: 768px) 85vw, 50vw"
                  className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-lux)] group-hover:scale-110"
                />
              </div>
              <figcaption className="mt-4 flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.3em] text-bark">
                <span className="font-serif text-base italic normal-case tracking-normal text-honey-deep">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {it.label}
              </figcaption>
            </figure>
          ))}
        </motion.div>
        <div className="mx-auto mt-12 w-full max-w-[1400px] px-5 sm:px-10">
          <div className="h-px w-full bg-espresso/10">
            <motion.div className="h-px origin-left bg-honey-deep" style={{ scaleX: progress }} />
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
