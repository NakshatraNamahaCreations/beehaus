import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { CtaBand } from "@/components/Sections";
import { DrawLine, Reveal, RevealItem, SplitText, Stagger } from "@/components/motion";
import { Container } from "@/components/ui";
import { didone } from "@/lib/fonts";
import { getContent } from "@/lib/server/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Call, WhatsApp or visit ${site.name} in JP Nagar 7th Phase and Banashankari 5th Stage, Bangalore.`,
};


// ── Icons ──
const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" strokeLinejoin="round" />
  </svg>
);
const ChatIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <path d="M4 19.5 5.3 15A8 8 0 1 1 9 18.7L4 19.5Z" strokeLinejoin="round" />
    <path d="M9 10.5h6M9 13.5h4" strokeLinecap="round" />
  </svg>
);
const MailIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="1.5" />
    <path d="m3.5 6 8.5 7 8.5-7" strokeLinejoin="round" />
  </svg>
);
const PinIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

export default async function ContactPage() {
  // Contact details as saved in the admin panel
  const { site, locations, suites } = await getContent();
  const whatsapp = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi ${site.name}, I'd like to plan a stay.`)}`;
  
  const channels = [
    { icon: <PhoneIcon />, label: "Call us", value: site.phone, note: "Tap to call", href: site.phoneHref },
    { icon: <ChatIcon />, label: "WhatsApp", value: "Chat with us", note: "Quickest way to plan a stay", href: whatsapp, external: true },
    { icon: <MailIcon />, label: "Email", value: site.email, note: "Write to us anytime", href: `mailto:${site.email}` },
  ];

  const details = [
    { label: "Check-in", value: `From ${site.checkIn}` },
    { label: "Check-out", value: `Until ${site.checkOut}` },
    { label: "Arrivals", value: site.arrivals.replace(/^Check-in\s*/i, "") || "2:00 PM – 10:00 PM" },
  ];
  return (
    <>
      {/* ── Hero ── */}
      <section className="relative bg-ivory pb-28 sm:pb-24">
        <div className="relative flex min-h-[78svh] items-center overflow-hidden bg-ink text-cream">
          <div className="kenburns absolute inset-0">
            <Image src="/images/riviera-glow-bedroom.png" alt="A softly lit Bee Haus bedroom" fill priority sizes="100vw" className="object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/55 to-ink/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
          {/* Thin frame with gold corners, below the header */}
          <div aria-hidden className="pointer-events-none absolute inset-x-4 bottom-4 top-24 border border-cream/15 sm:inset-x-6 sm:bottom-6 sm:top-28">
            {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"].map((c) => (
              <span key={c} className={`absolute -m-px h-6 w-6 border-honey-light ${c}`} />
            ))}
          </div>

          <Container className="relative pb-28 pt-40 sm:pb-32">
            <Reveal immediate y={12} delay={0.2} className="mb-6 flex items-center gap-4">
              <span className="eyebrow !text-honey-light">Contact &amp; enquiries</span>
              <DrawLine className="w-16" />
            </Reveal>
            <SplitText
              as="h1"
              immediate
              delay={0.3}
              parts={[{ text: "Let's plan something", br: true }, { text: "special", accent: true }]}
              className={`${didone.className} max-w-3xl text-5xl leading-[1.05] sm:text-6xl lg:text-[5.4rem]`}
              accentClass="italic text-honey-light"
            />
            <Reveal immediate delay={0.8} y={20}>
              <p className="mt-7 max-w-md text-lg leading-relaxed text-cream/80">
                Tell us about your occasion and we&apos;ll help you find the right suite and dates for your stay.
              </p>
            </Reveal>
            <Reveal immediate delay={1} y={20} className="mt-9 flex flex-wrap gap-3">
              <a
                href={site.phoneHref}
                className="shine group relative inline-flex items-center gap-3 overflow-hidden bg-[#d9b36c] px-8 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-honey-light"
              >
                <PhoneIcon /> Call {site.phone}
              </a>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-3 overflow-hidden border border-cream/60 px-8 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cream backdrop-blur-sm transition-colors duration-500 hover:text-ink"
              >
                <span className="absolute inset-0 translate-y-full bg-cream transition-transform duration-500 ease-[var(--ease-lux)] group-hover:translate-y-0" />
                <span className="relative"><ChatIcon /></span>
                <span className="relative">WhatsApp us</span>
              </a>
            </Reveal>
          </Container>
        </div>

        {/* Contact cards overlapping the hero */}
        <Container className="relative z-10 -mt-20">
          <Stagger className="grid grid-cols-1 gap-px bg-espresso/10 shadow-[0_30px_80px_-25px_rgba(17,17,16,0.4)] md:grid-cols-3" gap={0.1}>
            {channels.map((c) => (
              <RevealItem key={c.label}>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group relative flex h-full items-center gap-4 overflow-hidden bg-white p-5 transition sm:gap-5 sm:p-7-colors duration-500 hover:bg-ink"
                >
                  <span className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-honey transition-transform duration-700 group-hover:scale-x-100" />
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-honey/40 sm:h-14 sm:w-14 text-honey-deep transition-colors duration-500 group-hover:border-honey group-hover:bg-honey group-hover:text-ink">
                    {c.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-honey-deep group-hover:text-honey-light">{c.label}</span>
                    <span className="mt-1 block truncate text-[0.95rem] font-medium text-espresso sm:text-lg transition-colors duration-500 group-hover:text-cream">{c.value}</span>
                    <span className="mt-0.5 block text-xs text-bark transition-colors duration-500 group-hover:text-cream/60">{c.note}</span>
                  </span>
                  <span className="text-lg text-honey-deep transition-transform duration-500 group-hover:translate-x-1 sm:text-xl group-hover:text-honey-light">→</span>
                </a>
              </RevealItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* ── Enquiry form + useful details ── */}
      <section className="bg-ivory py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div>
            <Reveal>
              <p className="eyebrow">Plan your stay</p>
              <h2 className={`${didone.className} mt-4 text-4xl leading-[1.08] text-espresso sm:text-5xl`}>
                Tell us what <em className="text-honey-deep">you&apos;re celebrating</em>
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-bark">
                Share a few details and we&apos;ll come back with the right suite and ideas to make it unforgettable.
                Your message opens in WhatsApp, ready to send.
              </p>
            </Reveal>

            <Reveal delay={0.15} className="mt-10 bg-ink p-8 text-cream">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-honey-light">Good to know</p>
              <dl className="mt-5 divide-y divide-cream/10">
                {details.map((d) => (
                  <div key={d.label} className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="text-sm text-cream/60">{d.label}</dt>
                    <dd className={`${didone.className} text-right text-lg`}>{d.value}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/house-rules" className="mt-5 inline-block text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-honey-light hover:text-cream">
                House rules →
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="relative border border-espresso/10 bg-white p-8 shadow-[0_30px_70px_-35px_rgba(17,17,16,0.35)] sm:p-12">
            <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-honey to-transparent" />
            <p className={`${didone.className} text-3xl text-espresso`}>Send an enquiry</p>
            <p className="mb-8 mt-2 text-sm text-bark">Your name and phone number are all we need to get started.</p>
            <EnquiryForm />
          </Reveal>
        </Container>
      </section>

      {/* ── Locations ── */}
      <section className="bg-sand py-20 sm:py-28">
        <Container>
          <Reveal className="mx-auto mb-14 max-w-2xl text-center">
            <p className="eyebrow">{locations.length} homes in Bangalore</p>
            <h2 className={`${didone.className} mt-4 text-4xl text-espresso sm:text-5xl`}>
              Find <em className="text-honey-deep">your way to us</em>
            </h2>
          </Reveal>

          <Stagger className="grid gap-8 lg:grid-cols-2" gap={0.15}>
            {locations.map((l, n) => {
              const here = suites.filter((s) => s.location === l.id);
              return (
                <RevealItem key={l.id} className="group overflow-hidden bg-white shadow-[0_25px_60px_-35px_rgba(17,17,16,0.4)]">
                  <div className="relative">
                    <iframe
                      src={l.embedUrl}
                      title={`${site.name} ${l.name} map`}
                      className="aspect-[16/9] w-full border-0 grayscale-[45%] sepia-[25%] transition-[filter] duration-700 group-hover:grayscale-0 group-hover:sepia-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                    <span className="pointer-events-none absolute left-5 top-5 bg-ink/90 px-4 py-2 text-[0.6rem] font-semibold uppercase tracking-[0.25em] text-honey-light">
                      Home {String(n + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="p-8">
                    <h3 className={`${didone.className} text-3xl text-espresso`}>{l.name}</h3>
                    <p className="mt-2 flex items-center gap-2 text-bark">
                      <span className="text-honey-deep"><PinIcon /></span>
                      {l.address}
                    </p>

                    <div className="mt-6 flex items-center gap-4 border-t border-espresso/10 pt-6">
                      <div className="flex -space-x-3">
                        {here.slice(0, 4).map((s) => (
                          <span key={s.slug} className="relative h-11 w-11 overflow-hidden rounded-full ring-2 ring-white">
                            {s.image && <Image src={s.image} alt={s.name} fill sizes="44px" className="object-cover" />}
                          </span>
                        ))}
                      </div>
                      <p className="text-sm text-bark">
                        <span className="font-medium text-espresso">{here.length} suites</span> · {here.map((s) => s.name.replace(" Flat", "")).join(", ")}
                      </p>
                    </div>

                    <div className="mt-7 flex flex-wrap gap-3">
                      <a
                        href={l.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/btn relative inline-flex items-center gap-2 overflow-hidden bg-espresso px-7 py-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-cream transition-colors duration-500 hover:text-ink"
                      >
                        <span className="absolute inset-0 translate-y-full bg-[#d9b36c] transition-transform duration-500 group-hover/btn:translate-y-0" />
                        <span className="relative">Get directions</span>
                      </a>
                      <Link
                        href={`/rooms#${l.id}`}
                        className="inline-flex items-center border border-espresso/25 px-7 py-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-espresso transition-colors duration-500 hover:border-espresso hover:bg-espresso hover:text-cream"
                      >
                        View suites
                      </Link>
                    </div>
                  </div>
                </RevealItem>
              );
            })}
          </Stagger>
        </Container>
      </section>

      <CtaBand eyebrow="Reserve tonight" before="Your perfect" accent="escape awaits" />
    </>
  );
}
