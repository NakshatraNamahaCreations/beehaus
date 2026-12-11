import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { DrawLine, Parallax, Reveal, RevealImage, RevealItem, ScrollWords, SplitText, Stagger } from "@/components/motion";
import { CtaBand } from "@/components/Sections";
import { Button, Container } from "@/components/ui";
import { didone } from "@/lib/fonts";
import { getContent } from "@/lib/server/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `The story behind ${site.name}, a boutique retreat in Bangalore built for two.`,
};

// ── Icons for the promises ──
const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
);
const promises = [
  {
    title: "Romance first",
    text: "Every decision, from the lighting to the linen, is made with two people in mind.",
    icon: icon(<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />),
  },
  {
    title: "Obsessive detail",
    text: "Towels folded just so, candles ready to light, water drawn at the right temperature.",
    icon: icon(<><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /><circle cx="12" cy="12" r="3" /></>),
  },
  {
    title: "Absolute privacy",
    text: "Private suites, discreet check-in and no shared spaces you need to pass through.",
    icon: icon(<><rect x="5" y="10.5" width="14" height="10" rx="1.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>),
  },
  {
    title: "Quiet care",
    text: "Every suite is cleaned, lit and readied for you before you arrive.",
    icon: icon(<><path d="M4 11h16v9H4zM12 11v9M3 7.5h18V11H3z" /><path d="M12 7.5C10 3.5 6.5 4.5 7.5 7.5M12 7.5c2-4 5.5-3 4.5 0" /></>),
  },
];

const stepsFor = (checkIn: string) => [
  { title: "Choose your suite", text: "Four themed suites and three family homes across JP Nagar and Banashankari." },
  { title: "Tell us the occasion", text: "Birthday, anniversary, proposal or simply time away. Share it on WhatsApp." },
  { title: "We get it ready", text: "Your suite is cleaned, lit and waiting, so it's ready the moment you walk in." },
  { title: "Arrive & unwind", text: `Check in from ${checkIn}, slip into your private jacuzzi and let the evening unfold.` },
];

const mosaic = [
  { src: "/images/tulum-pebble-spa.png", alt: "Tulum jacuzzi", cls: "col-span-2 row-span-2" },
  { src: "/images/sakura-card.jpg", alt: "Sakura suite", cls: "" },
  { src: "/images/riviera-glow-bedroom.png", alt: "Riviera bedroom", cls: "" },
  { src: "/images/santorini-citrus-spa.png", alt: "Santorini plunge pool", cls: "col-span-2" },
];

export default async function AboutPage() {
  const steps = stepsFor((await getContent()).site.checkIn); // check-in time from the admin panel
  return (
    <>
      {/* ── Hero ── */}
      <section className="relative flex min-h-[82svh] items-end overflow-hidden bg-ink text-cream">
        <div className="kenburns absolute inset-0">
          <Image src="/images/about-hero.jpg" alt="A Bee Haus plunge pool suite" fill priority sizes="100vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-ink/40" />
        <div aria-hidden className="pointer-events-none absolute inset-x-4 bottom-4 top-24 border border-cream/15 sm:inset-x-6 sm:bottom-6 sm:top-28">
          {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"].map((c) => (
            <span key={c} className={`absolute -m-px h-6 w-6 border-honey-light ${c}`} />
          ))}
        </div>
        <Container className="relative pb-24 pt-44 sm:pb-28">
          <Reveal immediate y={12} delay={0.2} className="mb-6 flex items-center gap-4">
            <span className="eyebrow !text-honey-light">Our story</span>
            <DrawLine className="w-16" />
          </Reveal>
          <SplitText
            as="h1"
            immediate
            delay={0.3}
            parts={[{ text: "A house built" }, { text: "for two", accent: true }]}
            className={`${didone.className} max-w-4xl text-5xl leading-[1.04] sm:text-7xl lg:text-[6rem]`}
            accentClass="italic text-honey-light"
          />
          <Reveal immediate delay={0.8} y={20}>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-cream/80">
              A boutique retreat for romantic stays, anniversaries and weekend escapes, without leaving the city.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* ── Story ── */}
      <section className="overflow-hidden bg-ivory py-24 sm:py-32">
        <Container className="grid items-center gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow">How it began</p>
              <h2 className={`${didone.className} mt-4 text-4xl leading-[1.05] text-espresso sm:text-6xl`}>
                Like a bee <em className="text-honey-deep">to honey</em>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-9 space-y-5 text-[1.05rem] leading-relaxed text-bark">
                <p>
                  {/* Drop cap: the first letter, large and gold */}
                  <span className={`${didone.className} float-left mr-3 mt-1 text-[4.4rem] leading-[0.8] text-honey-deep`}>{site.name[0]}</span>
                  {site.name.slice(1)} began with a simple wish: a place close to home that felt far away. After stays in jungle
                  hideaways near Tulum and quiet villas in Bali, we kept asking why Bangalore didn&apos;t have somewhere like
                  that, made only for couples.
                </p>
                <p>
                  So we built it. Each suite tells its own story, from Boho Chic to Aegean Grandeur, and each has its own
                  private water ritual waiting at the end of the day.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.25} className="mt-10 flex items-center gap-5 border-t border-espresso/10 pt-8">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-honey/50 text-honey-deep">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                  <path d="M12 2.5 20 7v10l-8 4.5L4 17V7z" />
                  <path d="M12 8v8M8.5 10l7 4M15.5 10l-7 4" strokeLinecap="round" />
                </svg>
              </span>
              <p className={`${didone.className} text-2xl italic text-espresso`}>With love, the {site.name} family</p>
            </Reveal>
          </div>

          {/* Layered photos */}
          <div className="relative lg:col-span-7">
            <div className="grid grid-cols-12 gap-5">
              <div className="relative col-span-7">
                <span aria-hidden className="absolute -left-4 -top-4 hidden h-full w-full border border-honey/50 sm:block" />
                <RevealImage src="/images/riviera-glow-bedroom.png" alt="Riviera bedroom" className="relative aspect-[3/4]" sizes="35vw" direction="left" />
              </div>
              <div className="col-span-5 pt-28">
                <Parallax offset={60}>
                  <RevealImage src="/images/tulum-pebble-spa.png" alt="Tulum jacuzzi" className="arch aspect-[3/4.4]" sizes="25vw" direction="right" />
                </Parallax>
              </div>
            </div>
            <Reveal delay={0.4} className="absolute -bottom-6 left-6 bg-ink px-7 py-5 text-cream shadow-2xl sm:left-10">
              <p className={`${didone.className} text-4xl text-honey-light`}>7</p>
              <p className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-cream/70">Suites &amp; homes, 2 locations</p>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ── Philosophy ── */}
      <section className="relative overflow-hidden bg-ink py-28 text-cream sm:py-40">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,163,90,0.14),transparent_60%)]" />
        <Container className="relative max-w-5xl text-center">
          <Reveal className="flex flex-col items-center">
            <span className={`${didone.className} text-[7rem] leading-[0.5] text-honey/70`}>&ldquo;</span>
            <span className="eyebrow mt-6 !text-honey-light">Our philosophy</span>
          </Reveal>
          <ScrollWords
            className={`${didone.className} mt-10 text-3xl leading-[1.3] sm:text-5xl`}
            text="Luxury should be felt, not counted. Like a hive, the house runs on small, careful work: warm light, soft textures, quiet service and the space to be fully present with each other."
          />
          <Reveal delay={0.2} className="mt-12 flex items-center justify-center gap-4">
            <span className="h-px w-12 bg-honey/60" />
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-honey-light">{site.name}</span>
            <span className="h-px w-12 bg-honey/60" />
          </Reveal>
        </Container>
      </section>

      {/* ── Four promises ── */}
      <section className="bg-ivory py-24 sm:py-32">
        <Container>
          <Reveal className="mx-auto mb-16 max-w-2xl text-center">
            <p className="eyebrow">What guides us</p>
            <h2 className={`${didone.className} mt-4 text-4xl text-espresso sm:text-6xl`}>
              Four <em className="text-honey-deep">promises</em>
            </h2>
          </Reveal>
          <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" gap={0.12}>
            {promises.map((p, i) => (
              <RevealItem key={p.title} className="group relative overflow-hidden border border-espresso/10 bg-white p-9">
                <span className="absolute inset-x-0 bottom-0 h-0 bg-ink transition-all duration-700 ease-[var(--ease-lux)] group-hover:h-full" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-honey/50 text-honey-deep transition-colors duration-700 group-hover:border-honey group-hover:bg-honey group-hover:text-ink">
                      {p.icon}
                    </span>
                    <span className={`${didone.className} text-4xl text-espresso/10 transition-colors duration-700 group-hover:text-cream/15`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className={`${didone.className} mt-10 text-3xl text-espresso transition-colors duration-700 group-hover:text-cream`}>{p.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-bark transition-colors duration-700 group-hover:text-cream/70">{p.text}</p>
                </div>
              </RevealItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* ── How a stay works ── */}
      <section className="bg-sand py-24 sm:py-32">
        <Container>
          <div className="mb-16 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <Reveal>
              <p className="eyebrow">Your stay, step by step</p>
              <h2 className={`${didone.className} mt-4 text-4xl text-espresso sm:text-6xl`}>
                How it <em className="text-honey-deep">works</em>
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <Button href="/booking">Start planning</Button>
            </Reveal>
          </div>
          <div className="relative">
            <DrawLine className="absolute left-0 right-0 top-7 hidden lg:block" />
            <Stagger className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10" gap={0.15}>
              {steps.map((s, i) => (
                <RevealItem key={s.title} className="relative">
                  <span className={`${didone.className} relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-ink text-xl text-honey-light ring-8 ring-sand`}>
                    {i + 1}
                  </span>
                  <h3 className={`${didone.className} mt-7 text-2xl text-espresso`}>{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-bark">{s.text}</p>
                </RevealItem>
              ))}
            </Stagger>
          </div>
        </Container>
      </section>

      {/* ── Photo mosaic ── */}
      <section className="bg-ivory py-24 sm:py-32">
        <Container>
          <Reveal className="mb-12 text-center">
            <p className="eyebrow">Inside the house</p>
            <h2 className={`${didone.className} mt-4 text-4xl text-espresso sm:text-5xl`}>
              Spaces made for <em className="text-honey-deep">slow evenings</em>
            </h2>
          </Reveal>
          <div className="grid auto-rows-[180px] grid-cols-2 gap-4 sm:auto-rows-[220px] lg:grid-cols-4 lg:auto-rows-[260px]">
            {mosaic.map((m, i) => (
              <RevealImage
                key={m.src}
                src={m.src}
                alt={m.alt}
                className={`h-full ${m.cls}`}
                sizes="(max-width: 1024px) 100vw, 50vw"
                direction={i % 2 ? "right" : "left"}
              />
            ))}
          </div>
          <Reveal className="mt-14 flex flex-wrap justify-center gap-4">
            <Button href="/rooms">Explore the suites</Button>
            <Button href="/gallery" variant="outline">View gallery</Button>
          </Reveal>
        </Container>
      </section>

      <CtaBand eyebrow="Your chapter" before="Ready to begin" accent="your story?" image="/images/santorini-citrus-spa.png" />
    </>
  );
}
