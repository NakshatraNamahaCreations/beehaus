import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { DrawLine, Reveal, SplitText, type Part } from "./motion";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1400px] px-5 sm:px-10 ${className}`}>{children}</div>;
}

/** Section heading: eyebrow with a drawn gold rule, and a word-by-word reveal. */
export function Heading({
  eyebrow,
  before,
  accent,
  after,
  as = "h2",
  className = "",
  light,
  size = "lg",
}: {
  eyebrow?: string;
  before?: string;
  accent?: string;
  after?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  light?: boolean;
  size?: "md" | "lg" | "xl";
}) {
  const parts: Part[] = [];
  if (before) parts.push({ text: before });
  if (accent) parts.push({ text: accent, accent: true });
  if (after) parts.push({ text: after });
  const sizes = {
    md: "text-2xl sm:text-3xl",
    lg: "text-3xl sm:text-4xl lg:text-[3.1rem]",
    xl: "text-4xl sm:text-5xl lg:text-[4rem]",
  }[size];
  return (
    <div className={className}>
      {eyebrow && (
        <Reveal y={12} className="mb-6 flex items-center gap-4">
          <span className={`eyebrow ${light ? "!text-honey-light" : ""}`}>{eyebrow}</span>
          <DrawLine className="w-16" />
        </Reveal>
      )}
      <SplitText
        as={as}
        parts={parts}
        className={`display uppercase leading-[1.12] tracking-[0.01em] ${sizes} ${light ? "text-cream" : "text-espresso"}`}
        accentClass={`accent-script ${light ? "text-honey-light" : "text-honey-deep"}`}
      />
    </div>
  );
}

/** Sharp-cornered luxury button: colour fill rises on hover and the arrow slides in. */
export function Button({
  href,
  children,
  variant = "solid",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "light" | "gold";
  className?: string;
}) {
  const styles = {
    solid: { base: "bg-espresso text-cream border-espresso", fill: "bg-honey", hover: "hover:text-ink" },
    outline: { base: "border-espresso text-espresso", fill: "bg-espresso", hover: "hover:text-cream" },
    light: { base: "border-cream/70 text-cream", fill: "bg-cream", hover: "hover:text-ink" },
    gold: { base: "bg-[#d9b36c] text-ink border-[#d9b36c]", fill: "bg-cream", hover: "hover:text-ink" },
  }[variant];
  const external = href.startsWith("http");
  const cls = `group relative inline-flex items-center justify-center overflow-hidden border px-9 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.25em] transition-colors duration-500 ${styles.base} ${styles.hover} ${className}`;
  const inner = (
    <>
      <span className={`absolute inset-0 translate-y-[101%] transition-transform duration-500 ease-[var(--ease-lux)] group-hover:translate-y-0 ${styles.fill}`} />
      <span className="relative inline-flex items-center gap-2">
        {children}
        <span className="inline-block w-0 overflow-hidden transition-all duration-500 ease-[var(--ease-lux)] group-hover:w-4">→</span>
      </span>
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/** The Bee Haus gold wordmark (gradient gold, transparent background). */
export function Logo({
  className = "h-11 w-auto",
  priority,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/logo/BEEHAUS Gold Luxury Logo.png"
      alt="Bee Haus"
      width={635}
      height={161}
      unoptimized
      priority={priority}
      className={className}
    />
  );
}

/** Slowly rotating circular text badge with the bee at its centre. */
export function RotatingBadge({
  text = "Book your escape · Bee Haus · Bangalore · ",
  href = "/booking",
  className = "",
}: {
  text?: string;
  href?: string;
  className?: string;
}) {
  const id = "badge-" + text.replace(/[^a-z]/gi, "").slice(0, 24);
  return (
    <Link href={href} className={`group relative block h-36 w-36 ${className}`} aria-label="Book your stay">
      <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 h-full w-full">
        <defs>
          <path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className="fill-current text-[14px] font-semibold uppercase">
          {/* 2πr for r=78, so the phrase wraps the circle exactly once */}
          <textPath href={`#${id}`} textLength="488" lengthAdjust="spacing">{text}</textPath>
        </text>
      </svg>
      <span className="absolute inset-[30%] flex items-center justify-center rounded-full bg-honey text-ink transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-110">
        <BeeMark className="h-9 w-9" />
      </span>
    </Link>
  );
}

/** Full-bleed photo header with a slow zoom and animated headline. */
export function PageHero({
  eyebrow,
  before,
  accent,
  after,
  intro,
  image,
}: {
  eyebrow: string;
  before?: string;
  accent?: string;
  after?: string;
  intro?: string;
  image: string;
}) {
  const parts: Part[] = [];
  if (before) parts.push({ text: before });
  if (accent) parts.push({ text: accent, accent: true });
  if (after) parts.push({ text: after });
  return (
    <section>
    <div className="relative flex min-h-[72svh] items-end overflow-hidden bg-ink pb-20 pt-44">
      <div className="kenburns absolute inset-0">
        <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/40" />
      <Container className="relative">
        <Reveal immediate y={12} delay={0.2} className="mb-6 flex items-center gap-4">
          <span className="eyebrow !text-honey-light">{eyebrow}</span>
          <DrawLine className="w-16" />
        </Reveal>
        <SplitText
          as="h1"
          immediate
          delay={0.3}
          parts={parts}
          className="display max-w-5xl text-4xl uppercase leading-[1.1] tracking-[0.01em] text-cream sm:text-5xl lg:text-[4.4rem]"
          accentClass="accent-script text-honey-light"
        />
        {intro && (
          <Reveal immediate delay={0.8} y={20}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-cream/80">{intro}</p>
          </Reveal>
        )}
      </Container>
    </div>
    </section>
  );
}

export function BeeMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 2l12 7v14l-12 7-12-7V9z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <ellipse cx="16" cy="17.5" rx="3.6" ry="5.4" fill="currentColor" />
      <path d="M12.6 16h6.8M12.6 19h6.8" stroke="var(--color-ink)" strokeWidth="1" />
      <ellipse cx="12" cy="12" rx="3.4" ry="2" fill="none" stroke="currentColor" strokeWidth="1" transform="rotate(-28 12 12)" />
      <ellipse cx="20" cy="12" rx="3.4" ry="2" fill="none" stroke="currentColor" strokeWidth="1" transform="rotate(28 20 12)" />
    </svg>
  );
}
