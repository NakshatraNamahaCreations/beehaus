import { BackToTop } from "@/components/BackToTop";
import { ContentProvider } from "@/components/ContentProvider";
import { ScrollProgress, WhatsAppButton } from "@/components/Extras";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Preloader } from "@/components/Preloader";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getContent } from "@/lib/server/content";

/** Public website chrome: intro screen, smooth scrolling, header, footer and floating buttons. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  // Suites, add-ons, gallery, contact details and policies as saved in the admin panel
  const content = await getContent();
  return (
    <ContentProvider value={{ ...content, allAddons: content.addons }}>
      <Preloader />
      <SmoothScroll />
      <ScrollProgress />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer content={content} />
      <BackToTop />
      <WhatsAppButton />
    </ContentProvider>
  );
}
