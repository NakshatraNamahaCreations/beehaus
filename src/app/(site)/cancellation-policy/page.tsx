import type { Metadata } from "next";
import { RevealItem, Stagger } from "@/components/motion";
import { Container, PageHero } from "@/components/ui";
import { getContent } from "@/lib/server/content";

export const metadata: Metadata = { title: "Cancellation & refunds" };

export default async function CancellationPage() {
  const { cancellation: sections, site } = await getContent(); // edited in the admin panel
  return (
    <>
      <PageHero eyebrow="Policies" before="Cancellation &" accent="refunds" intro="Plans change. Here's how cancellations and refunds work." image="/images/sakura-lounge-1.jpg" />
      <section className="py-24 sm:py-32">
        <Container className="max-w-3xl">
          <Stagger className="space-y-12" gap={0.08}>
            {sections.map((s) => (
              <RevealItem key={s.title} className="border-b border-espresso/10 pb-10">
                <h2 className="display text-2xl">{s.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-bark">{s.text}</p>
              </RevealItem>
            ))}
          </Stagger>
          <p className="mt-14 border-t border-espresso/10 pt-8 text-sm text-bark">
            To cancel or change a booking, call{" "}
            <a href={site.phoneHref} className="text-honey-deep underline">{site.phone}</a> or email{" "}
            <a href={`mailto:${site.email}`} className="text-honey-deep underline">{site.email}</a>.
          </p>
        </Container>
      </section>
    </>
  );
}
