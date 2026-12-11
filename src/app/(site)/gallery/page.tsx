import type { Metadata } from "next";
import { GalleryGrid } from "@/components/GalleryGrid";
import { CtaBand } from "@/components/Sections";
import { Container, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Suite interiors, quiet corners and romantic set-ups for birthdays, anniversaries and evenings in.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        before="Moments in"
        accent="light."
        intro="Suite interiors, quiet corners and the set-ups we create for birthdays, anniversaries and long evenings in."
        image="/images/gallery-hero.jpg"
      />
      <section className="py-20">
        <Container>
          <GalleryGrid />
        </Container>
      </section>
      <CtaBand eyebrow="Your turn" before="Seen enough to" accent="fall in love?" button="Book your suite" />
    </>
  );
}
