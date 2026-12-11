import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingForm } from "@/components/BookingForm";
import { Container, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Book your stay",
  description: "Choose your suite and dates, and send us a booking request.",
};

export default function BookingPage() {
  return (
    <>
      <PageHero
        eyebrow="Booking"
        before="Reserve your"
        accent="suite."
        intro="Choose your suite and dates. We'll confirm availability with you on WhatsApp."
        image="/images/santorini-pool-2.jpg"
      />
      <section className="py-24 sm:py-32">
        <Container>
          <Suspense fallback={<div className="h-[600px] animate-pulse bg-sand/50" />}>
            <BookingForm />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
