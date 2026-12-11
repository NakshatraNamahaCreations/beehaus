import type { Metadata } from "next";
import { RevealItem, Stagger } from "@/components/motion";
import { Container, PageHero } from "@/components/ui";
import { getContent } from "@/lib/server/content";

export const metadata: Metadata = { title: "House rules" };

export default async function HouseRulesPage() {
  const { houseRules: rules } = await getContent(); // edited in the admin panel
  return (
    <>
      <PageHero eyebrow="Good to know" before="House" accent="rules" intro="A few simple guidelines so every stay feels calm, safe and private." image="/images/riviera-bedroom-1.jpg" />
      <section className="py-24 sm:py-32">
        <Container className="max-w-3xl">
          <Stagger className="space-y-6" gap={0.06}>
            {rules.map((r, i) => (
              <RevealItem key={i} className="flex gap-8 border-b border-espresso/10 pb-6">
                <span className="font-serif text-2xl italic text-honey-deep">{String(i + 1).padStart(2, "0")}</span>
                <p className="leading-relaxed text-bark">{r}</p>
              </RevealItem>
            ))}
          </Stagger>
        </Container>
      </section>
    </>
  );
}
