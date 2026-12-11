import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { site } from "@/lib/site";

// Body and interface
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. ones adding data-* attributes)
    // modify <html> before React loads; this ignores those harmless attribute differences.
    <html lang="en" className={`${poppins.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        {/* Site chrome (header, footer, intro…) lives in (site)/layout.tsx; the admin panel has its own */}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
