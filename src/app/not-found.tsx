import { Button, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="flex min-h-screen items-center bg-ink py-48 text-center text-cream">
      <Container>
        <p className="eyebrow">404</p>
        <h1 className="display mt-4 text-5xl sm:text-7xl">
          This room is <em className="accent-script text-honey-light">empty.</em>
        </h1>
        <Button href="/" variant="gold" className="mt-12">Back home</Button>
      </Container>
    </section>
  );
}
