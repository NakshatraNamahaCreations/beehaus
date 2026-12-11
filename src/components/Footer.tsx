import Link from "next/link";
import type { Content } from "@/lib/content";
import { Reveal } from "./motion";
import { Button, Container, Logo } from "./ui";

const explore = [
  { href: "/", label: "Home" },
  { href: "/rooms", label: "Suites" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/booking", label: "Booking" },
  { href: "/house-rules", label: "House rules" },
  { href: "/cancellation-policy", label: "Cancellation & refunds" },
];

const linkCls =
  "relative inline-block after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-honey after:transition-transform after:duration-500 hover:text-cream hover:after:origin-left hover:after:scale-x-100";

export function Footer({ content }: { content: Content }) {
  const { locations, site } = content;
  return (
    <footer className="relative overflow-hidden border-t border-honey/20 bg-ink text-cream/65">
      <Container className="grid gap-14 pb-16 pt-28 md:grid-cols-2 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <Logo className="-ml-3 h-16 w-auto" />
          <p className="mt-6 max-w-xs leading-relaxed">
            Themed suites and private water rituals for two, tucked away in
            South Bangalore.
          </p>
          <Button href="/booking" variant="gold" className="mt-8">
            Book your stay
          </Button>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-2">
          <p className="eyebrow !text-honey mb-6">Explore</p>
          <ul className="space-y-3 text-sm">
            {explore.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className={linkCls}>{e.label}</Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.2} className="lg:col-span-3">
          <p className="eyebrow !text-honey mb-6">Find us</p>
          <ul className="space-y-7 text-sm">
            {locations.map((l) => (
              <li key={l.id}>
                <p className="font-serif text-xl text-cream">{l.name}</p>
                <p className="mt-1">{l.address}</p>
                <a href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className={`mt-2 text-honey ${linkCls}`}>
                  Get directions
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.3} className="lg:col-span-3">
          <p className="eyebrow !text-honey mb-6">Talk to us</p>
          <ul className="space-y-3 text-sm">
            <li><a href={site.phoneHref} className={`font-serif text-2xl text-cream ${linkCls}`}>{site.phone}</a></li>
            <li>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className={linkCls}>
                WhatsApp us
              </a>
            </li>
            <li><a href={`mailto:${site.email}`} className={linkCls}>{site.email}</a></li>
            <li>
              <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className={linkCls}>
                Instagram {site.instagram.handle}
              </a>
            </li>
          </ul>
          <p className="mt-6 text-sm">{site.arrivals}</p>
        </Reveal>
      </Container>


      <div className="relative border-t border-cream/10">
        <Container className="flex flex-col gap-2 pb-24 pt-7 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between sm:py-7 sm:pr-28">
          <p>
            © 2026 {site.name}. Crafted with love in Bangalore.
            <span className="mx-2 text-cream/20">|</span>
            <Link href="/admin" className="inline-flex items-center gap-1.5 hover:text-honey" rel="nofollow">
              <svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <rect x="4" y="9" width="12" height="8" rx="1.5" />
                <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
              </svg>
              Admin login
            </Link>
          </p>
          <p>
            Designed &amp; developed by{" "}
            <a href={site.credit.url} target="_blank" rel="noopener noreferrer" className="hover:text-honey">
              {site.credit.name}
            </a>
          </p>
        </Container>
      </div>
    </footer>
  );
}
