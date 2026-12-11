import Image from "next/image";
import Link from "next/link";
import { didone } from "@/lib/fonts";
import { formatINR, occasions, type Addon, type Suite } from "@/lib/site";
import { Parallax, Reveal, RevealImage, RevealItem, SplitText, Stagger } from "./motion";
import { Button, Container, Heading, RotatingBadge } from "./ui";

/** Arched suite card: photo with an arch top, gold outline on hover, centred serif details. */
export function SuiteCard({ suite, index, locationName }: { suite: Suite; index: number; locationName: string }) {
  return (
    <article className="group flex flex-col">
      <div className="relative">
        {/* Gold arch outline that appears behind the photo on hover */}
        <span
          aria-hidden
          className="arch absolute inset-0 translate-x-0 translate-y-0 border border-honey opacity-0 transition-all duration-700 ease-[var(--ease-lux)] group-hover:-translate-y-3 group-hover:translate-x-3 group-hover:opacity-100"
        />
        <Link href={`/rooms/${suite.slug}`} className="arch relative block aspect-[3/4] overflow-hidden bg-sand">
          {suite.image && (
            <Image
              src={suite.image}
              alt={`${suite.name} suite`}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-lux)] group-hover:scale-110"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
          <span className="absolute left-1/2 top-[14%] flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-cream/50 text-[0.7rem] font-semibold text-cream backdrop-blur-sm">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-ivory/90 px-4 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-espresso backdrop-blur">
            {locationName}
          </span>
          <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 scale-50 items-center justify-center rounded-full bg-[#d9b36c] text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink opacity-0 transition-all duration-700 ease-[var(--ease-lux)] group-hover:scale-100 group-hover:opacity-100">
            View
          </span>
        </Link>
      </div>
      <div className="flex flex-1 flex-col items-center pt-7 text-center">
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.32em] text-honey-deep">{suite.theme}</p>
        <h3 className={`${didone.className} mt-2 text-[2.1rem] leading-none text-espresso`}>
          {suite.name}
        </h3>
        <p className="mt-3 text-[0.8rem] text-bark">{suite.features.slice(0, 3).join("  ·  ")}</p>
        <div className="mt-5 flex w-full items-center justify-between border-t border-espresso/10 pt-4">
          <p className="text-left">
            <span className={`${didone.className} text-2xl text-espresso`}>{formatINR(suite.price)}</span>
            <span className="text-[0.7rem] text-bark"> / night</span>
          </p>
          <Link
            href={`/booking?suite=${suite.slug}`}
            className="group/book inline-flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-honey-deep transition-colors hover:text-espresso"
          >
            Book
            <span className="transition-transform duration-500 group-hover/book:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Large editorial row: image on one side, story on the other. */
export function SuiteFeature({ suite, index, locationName }: { suite: Suite; index: number; locationName: string }) {
  const flip = index % 2 === 1;
  const second = suite.gallery?.[0];
  return (
    <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
      <div className={`relative lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
        <RevealImage
          src={suite.image!}
          alt={`${suite.name} suite`}
          className="aspect-[4/5] sm:aspect-[5/4]"
          sizes="(max-width: 1024px) 100vw, 58vw"
          direction={flip ? "right" : "left"}
        />
        {second && (
          <Parallax offset={60} className={`absolute -bottom-16 hidden w-[38%] lg:block ${flip ? "-left-12" : "-right-12"}`}>
            <RevealImage src={second} alt={`${suite.name} detail`} className="arch aspect-[3/4] ring-8 ring-ivory" sizes="20vw" parallax={4} />
          </Parallax>
        )}
      </div>
      <div className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
        <Reveal>
          <span className="display text-outline text-[5.5rem] leading-none text-honey sm:text-[7rem]">
            {String(index + 1).padStart(2, "0")}
          </span>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow mt-2">{suite.theme} · {locationName}</p>
        </Reveal>
        <SplitText parts={[{ text: suite.name }]} className="display mt-4 text-5xl sm:text-6xl" />
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-bark">{suite.description}</p>
        </Reveal>
        <Stagger className="mt-8 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 text-sm" gap={0.08}>
          {suite.features.map((f) => (
            <RevealItem key={f} className="flex items-center gap-3 border-b border-espresso/10 pb-3">
              <span className="h-1.5 w-1.5 rotate-45 bg-honey" />
              {f}
            </RevealItem>
          ))}
        </Stagger>
        <Reveal delay={0.3} className="mt-10 flex flex-wrap items-center gap-6">
          <p>
            <span className="font-serif text-4xl">{formatINR(suite.price)}</span>
            <span className="text-sm text-bark"> /night + {suite.gst}% GST</span>
          </p>
        </Reveal>
        <Reveal delay={0.4} className="mt-8 flex flex-wrap gap-3">
          <Button href={`/booking?suite=${suite.slug}`}>Reserve</Button>
          <Button href={`/rooms/${suite.slug}`} variant="outline">Discover</Button>
        </Reveal>
      </div>
    </article>
  );
}

function MarqueeRow({ items, reverse, muted }: { items: string[]; reverse?: boolean; muted?: boolean }) {
  const list = [...items, ...items, ...items];
  return (
    <div className="flex overflow-hidden">
      <div className={`flex shrink-0 ${reverse ? "marquee-reverse" : "marquee"}`}>
        {[...list, ...list].map((t, i) => (
          <span
            key={i}
            className={`flex items-center gap-12 whitespace-nowrap px-6 uppercase ${
              muted
                ? "text-sm font-medium tracking-[0.5em] text-cream/45"
                : "display text-3xl tracking-[0.08em] text-cream sm:text-5xl"
            }`}
          >
            {t}
            <svg viewBox="0 0 20 22" className={`shrink-0 text-honey ${muted ? "h-2.5 w-2.5" : "h-4 w-4"}`} aria-hidden>
              <path d="M10 1l9 5v10l-9 5-9-5V6z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  return (
    <section aria-label="What we offer" className="space-y-7 overflow-hidden border-y border-honey/20 bg-ink py-14 text-cream">
      <MarqueeRow items={occasions.features} />
      <MarqueeRow items={occasions.moments} reverse muted />
    </section>
  );
}

export function Addons({ addons }: { addons: Addon[] }) {
  if (!addons.length) return null;
  return (
    <section>
    <div className="relative overflow-hidden bg-ink py-24 text-cream sm:py-32">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <Heading eyebrow="Add-ons" before="Make it an" accent="occasion." light />
          <Reveal delay={0.2}>
            <p className="max-w-md text-lg leading-relaxed text-cream/70 lg:justify-self-end">
              Our team decorates your suite in-house before you arrive. By the time you open the
              door, the celebration has already begun.
            </p>
          </Reveal>
        </div>
        <Stagger className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" gap={0.15}>
          {addons.map((a, i) => (
            <RevealItem key={a.slug}>
              <Link href={`/booking?addon=${a.slug}`} className="group relative block aspect-[3/4.4] overflow-hidden">
                {a.image && (
                  <Image
                    src={a.image}
                    alt={a.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-lux)] group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
                <span className="absolute left-6 top-6 flex h-9 w-9 items-center justify-center rounded-full bg-honey text-xs font-semibold text-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="absolute inset-x-6 bottom-6">
                  <h3 className="display text-2xl">{a.name}</h3>
                  <div className="grid grid-rows-[0fr] transition-all duration-700 ease-[var(--ease-lux)] group-hover:grid-rows-[1fr]">
                    <p className="overflow-hidden text-sm leading-relaxed text-cream/75">
                      <span className="block pt-3">{a.description}</span>
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-cream/20 pt-4 text-sm">
                    <span>
                      <span className="font-serif text-2xl">{formatINR(a.price)}</span>
                      <span className="text-cream/60"> + {a.gst}% GST</span>
                    </span>
                    <span className="text-[0.6rem] uppercase tracking-[0.25em] text-honey-light">Add →</span>
                  </div>
                </div>
              </Link>
            </RevealItem>
          ))}
        </Stagger>
        <Reveal className="mt-8">
          <p className="text-xs uppercase tracking-[0.25em] text-cream/50">Celebration decor available at JP Nagar 7th Phase</p>
        </Reveal>
      </Container>
    </div>
    </section>
  );
}

export function CtaBand({
  eyebrow = "Reserve tonight",
  before = "Your perfect",
  accent = "escape awaits",
  button = "Reserve Your Suite",
  image = "/images/santorini-pool-2.jpg",
}: {
  eyebrow?: string;
  before?: string;
  accent?: string;
  button?: string;
  image?: string;
}) {
  return (
    <section>
    <div className="relative overflow-hidden bg-ink">
      <Parallax offset={120} className="absolute -inset-y-40 inset-x-0">
        <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
      </Parallax>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/40 to-ink/65" />
      <Container className="relative flex min-h-[85svh] flex-col items-center justify-center py-32 text-center">
        <Heading eyebrow={eyebrow} before={before} accent={accent} light size="xl" className="[&>div]:justify-center" />
        <Reveal delay={0.5}>
          <Button href="/booking" variant="gold" className="mt-14">
            {button}
          </Button>
        </Reveal>
      </Container>
      <div className="absolute bottom-8 right-8 hidden text-cream md:block">
        <RotatingBadge text="Reserve tonight · Bee Haus · For two · " />
      </div>
    </div>
    </section>
  );
}
