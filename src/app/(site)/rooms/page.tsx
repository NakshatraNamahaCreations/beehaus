import type { Metadata } from "next";
import Link from "next/link";
import { RoomsBrowser } from "@/components/RoomsBrowser";
import { CtaBand } from "@/components/Sections";
import { Container, Heading, PageHero } from "@/components/ui";
import { getContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Suites",
  description: "Themed suites with private jacuzzis and a plunge pool, plus family flats, across two homes in Bangalore.",
};

export default async function RoomsPage() {
  const { locations, policies } = await getContent();
  return (
    <>
      <PageHero
        eyebrow="Rooms & Suites"
        before="Our"
        accent="sanctuaries."
        intro={`Themed suites and homes across ${locations.length} locations in South Bangalore, each with its own character and many with their own private water ritual.`}
        image="/images/sakura-jacuzzi-1.jpg"
      />
      <section className="py-20">
        <Container>
          <RoomsBrowser />
        </Container>
      </section>

      <section className="bg-sand/60 py-24">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <Heading eyebrow="Good to know" before="House" accent="policies" />
          <div>
            <dl className="divide-y divide-espresso/10 border-y border-espresso/10">
              {policies.map((p) => (
                <div key={p.label} className="flex justify-between gap-6 py-4">
                  <dt className="text-xs uppercase tracking-[0.2em] text-bark">{p.label}</dt>
                  <dd className="text-right">{p.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex gap-6 text-sm">
              <Link href="/house-rules" className="text-honey-deep hover:underline">House rules →</Link>
              <Link href="/cancellation-policy" className="text-honey-deep hover:underline">Cancellation &amp; refund policy →</Link>
            </div>
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  );
}
