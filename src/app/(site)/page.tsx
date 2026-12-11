import { HomeHero } from "@/components/HomeHero";
import { HorizontalGallery } from "@/components/HorizontalGallery";
import { Parallax, Reveal, RevealImage, ScrollWords } from "@/components/motion";
import { CtaBand, Marquee } from "@/components/Sections";
import { SuiteCarousel } from "@/components/SuiteCarousel";
import { didone } from "@/lib/fonts";
import { SuiteShowcase } from "@/components/SuiteShowcase";
import { Button, Container } from "@/components/ui";
import { site } from "@/lib/site";


const strip = [
  { src: "/images/tulum-jacuzzi-1.jpg", label: "Tulum jacuzzi", tall: true },
  { src: "/images/riviera-lounge-1.jpg", label: "Riviera lounge" },
  { src: "/images/sakura-jacuzzi-1.jpg", label: "Sakura bath", tall: true },
  { src: "/images/santorini-pool-1.jpg", label: "Santorini plunge pool" },
  { src: "/images/riviera-bedroom-1.jpg", label: "Riviera bedroom" },
  { src: "/images/sakura-wardrobe-1.jpg", label: "Sakura dressing room", tall: true },
  { src: "/images/santorini-pool-2.jpg", label: "Evening swim" },
];


export default function Home() {
  return (
    <>
      <HomeHero />

      {/* Intro statement */}
      <section id="intro" className="relative overflow-hidden py-24 sm:py-32">
        <Container className="grid items-center gap-16 lg:grid-cols-12">
          <div className="relative hidden lg:col-span-3 lg:block">
            <Parallax offset={60}>
              <RevealImage src="/images/riviera-lounge-1.jpg" alt="Riviera suite lounge" className="arch aspect-[3/4.4]" sizes="25vw" />
            </Parallax>
          </div>
          <div className="lg:col-span-6">
            <Reveal className="mb-10 flex items-center justify-center gap-4">
              <span className="eyebrow">A sanctuary for lovers</span>
            </Reveal>
            <ScrollWords
              className="display text-center text-3xl font-normal leading-[1.35] tracking-[-0.02em] sm:text-4xl lg:text-[2.4rem]"
              text={`Tucked away in South Bangalore, ${site.name} is a hideaway made for two. Every suite has its own theme and its own private water ritual. No lobbies, no crowds. Just your suite, your person, and time that belongs only to you.`}
            />
            <Reveal delay={0.2} className="mt-12 flex justify-center">
              <Button href="/about" variant="outline">Our story</Button>
            </Reveal>
          </div>
          <div className="relative hidden lg:col-span-3 lg:block">
            <Parallax offset={-60}>
              <RevealImage src="/images/sakura-jacuzzi-1.jpg" alt="Sakura suite jacuzzi" className="aspect-[3/4]" sizes="25vw" direction="right" />
            </Parallax>
          </div>
        </Container>
      </section>

      <SuiteShowcase />

      {/* All suites */}
      <section className="relative overflow-hidden bg-sand py-24 sm:py-32">
        {/* Soft gold glow behind the heading */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[900px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(200,163,90,0.16),transparent_65%)]" />
        <Container className="relative">
          <Reveal className="mx-auto mb-14 max-w-2xl text-center">
            <p className="eyebrow">Rooms &amp; Suites</p>
            <h2 className={`${didone.className} mt-4 text-5xl leading-[1.05] text-espresso sm:text-6xl lg:text-7xl`}>
              Our <em className="text-honey-deep">sanctuaries</em>
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-bark">
              Four themed suites with a sunken jacuzzi or private plunge pool, plus three family homes
              in Banashankari.
            </p>
          </Reveal>
          <SuiteCarousel />
          <Reveal className="mt-14 flex justify-center">
            <Button href="/rooms" variant="outline">Explore every suite</Button>
          </Reveal>
        </Container>
      </section>

      <Marquee />
      <HorizontalGallery items={strip} />

      <CtaBand />
    </>
  );
}
