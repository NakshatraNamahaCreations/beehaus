import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Reveal, RevealImage, RevealItem, SplitText, Stagger } from "@/components/motion";
import { CtaBand, SuiteCard } from "@/components/Sections";
import { Button, Container } from "@/components/ui";
import { findLocation } from "@/lib/content";
import { getContent } from "@/lib/server/content";
import { formatINR } from "@/lib/site";

export async function generateStaticParams() {
  const { suites } = await getContent();
  return suites.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/rooms/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const suite = (await getContent()).suites.find((s) => s.slug === slug);
  return suite ? { title: `${suite.name} Suite`, description: suite.short } : {};
}

export default function SuitePage({ params }: PageProps<"/rooms/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink" />}>
      <SuiteDetail params={params} />
    </Suspense>
  );
}

async function SuiteDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getContent();
  const { policies, site, suites } = content;
  // Only suites shown on the website (hidden ones are managed in the admin panel)
  const suite = suites.find((s) => s.slug === slug);
  if (!suite) notFound();
  const loc = findLocation(content, suite.location);
  const others = suites.filter((s) => s.slug !== suite.slug && s.location === suite.location).slice(0, 3);
  const photos = suite.gallery ?? [];

  return (
    <>
      {/* Cinematic hero */}
      <section>
      <div className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink text-cream">
        <div className="kenburns absolute inset-0">
          {suite.image && <Image src={suite.image} alt={`${suite.name} suite`} fill priority sizes="100vw" className="object-cover" />}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-ink/40" />
        <Container className="relative pb-20 pt-44">
          <Reveal immediate y={10} delay={0.2}>
            <Link href="/rooms" className="text-[0.65rem] uppercase tracking-[0.3em] text-cream/70 hover:text-honey-light">
              ← All suites
            </Link>
          </Reveal>
          <Reveal immediate y={10} delay={0.3}>
            <p className="eyebrow mt-10 !text-honey-light">{suite.theme} · {loc.name}</p>
          </Reveal>
          <SplitText as="h1" immediate delay={0.4} parts={[{ text: suite.name }]} className="display mt-4 text-5xl uppercase tracking-[0.02em] sm:text-7xl lg:text-[6rem]" />
          <Reveal immediate delay={0.9} className="mt-10 flex flex-wrap items-end gap-x-12 gap-y-6">
            <p>
              <span className="font-serif text-5xl">{formatINR(suite.price)}</span>
              <span className="text-cream/60"> /night + {suite.gst}% GST</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href={`/booking?suite=${suite.slug}`} variant="gold">Reserve this suite</Button>
              <Button
                href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi ${site.name}, I have a question about the ${suite.name} suite.`)}`}
                variant="light"
              >
                Ask on WhatsApp
              </Button>
            </div>
          </Reveal>
        </Container>
      </div>
      </section>

      {/* Phones: price and reserve button always within thumb reach */}
      <div className="mobile-book-bar fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-honey/25 bg-ink/95 px-5 py-3 text-cream backdrop-blur-md md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <p className="min-w-0 leading-tight">
          <span className="block truncate text-[0.6rem] uppercase tracking-[0.25em] text-honey-light">{suite.name}</span>
          <span className="font-serif text-xl">{formatINR(suite.price)}</span>
          <span className="text-xs text-cream/60"> /night</span>
        </p>
        <Link
          href={`/booking?suite=${suite.slug}`}
          className="shrink-0 bg-[#d9b36c] px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-ink"
        >
          Reserve
        </Link>
      </div>

      {/* Story + features */}
      <section className="py-32 sm:py-40">
        <Container className="grid gap-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal className="mb-8 flex items-center gap-4">
              <span className="eyebrow">The suite</span>
            </Reveal>
            <SplitText parts={[{ text: suite.short }]} className="display text-3xl leading-[1.15] sm:text-[2.8rem]" />
            <Reveal delay={0.2}>
              <p className="mt-10 max-w-2xl text-lg leading-relaxed text-bark">{suite.description}</p>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <Stagger className="border-t border-espresso/10" gap={0.08}>
              {[...suite.features, `Up to ${suite.guests} guests`].map((f, i) => (
                <RevealItem key={f} className="flex items-center justify-between border-b border-espresso/10 py-5">
                  <span className="font-serif text-2xl">{f}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-xs font-semibold text-honey-deep">{String(i + 1).padStart(2, "0")}</span>
                </RevealItem>
              ))}
            </Stagger>
            <Reveal delay={0.3}>
              <a href={loc.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block text-sm text-honey-deep hover:text-espresso">
                {loc.address} · Get directions →
              </a>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Photo story */}
      {photos.length > 0 && (
        <section className="pb-32">
          <Container className="grid grid-cols-12 gap-4 sm:gap-6">
            {photos.map((src, i) => {
              const layout = [
                "col-span-12 sm:col-span-8 aspect-[16/10]",
                "col-span-12 sm:col-span-4 aspect-[3/4] arch sm:mt-24",
                "col-span-6 sm:col-span-5 aspect-[4/5]",
                "col-span-6 sm:col-span-7 aspect-[4/3] sm:mt-16",
                "col-span-12 sm:col-span-6 aspect-[4/3]",
                "col-span-12 sm:col-span-6 aspect-[4/3] sm:mt-20",
              ][i % 6];
              return (
                <RevealImage
                  key={src}
                  src={src}
                  alt={`${suite.name} photo ${i + 1}`}
                  className={layout}
                  sizes="(max-width: 640px) 100vw, 60vw"
                  direction={i % 2 ? "right" : "left"}
                />
              );
            })}
          </Container>
        </section>
      )}

      {/* Policies */}
      <section>
        <div className="bg-sand py-24">
        <Container>
          <Reveal className="mb-12 flex items-center gap-4">
            <span className="eyebrow">Good to know</span>
          </Reveal>
          <Stagger className="grid gap-10 sm:grid-cols-3 lg:grid-cols-5" gap={0.08}>
            {policies.map((p) => (
              <RevealItem key={p.label}>
                <p className="text-[0.62rem] uppercase tracking-[0.3em] text-bark">{p.label}</p>
                <p className="mt-2 font-serif text-2xl">{p.value}</p>
              </RevealItem>
            ))}
          </Stagger>
        </Container>
        </div>
      </section>

      {others.length > 0 && (
        <section className="py-32">
          <Container>
            <h2 className="display text-4xl sm:text-5xl">
              More at <em className="accent-script text-honey-deep">{loc.name}</em>
            </h2>
            <Stagger className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3" gap={0.12}>
              {others.map((s) => (
                <RevealItem key={s.slug}>
                  <SuiteCard suite={s} index={suites.indexOf(s)} locationName={loc.name} />
                </RevealItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}
      <CtaBand image={photos[1] ?? suite.image} />
    </>
  );
}
