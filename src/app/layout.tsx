import type { Metadata } from "next";
import { Cormorant_Garamond, Figtree, Newsreader } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteReveal } from "@/components/layout/SiteReveal";
import { CopyGuard } from "@/components/layout/CopyGuard";
import { DEVICE_PROFILE_SCRIPT, REVEAL_BOOT_SCRIPT } from "@/components/layout/boot-scripts";
import { JsonLd } from "@/components/ui/JsonLd";
import { site } from "@/content/site";
import { SITE_URL as siteUrl } from "@/lib/siteUrl";
import { ORGANIZATION_ID } from "@/lib/structuredData";
import "./globals.css";

const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
/** The logo's typeface (STHENARA wordmark), for display headlines in the logo's style (home Statement). */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});


export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Sthenara: cabin stays in the Philippines", template: "%s · Sthenara" },
  description: "Stay in a Sthenara cabin, on a hand-picked site in the Philippines.",
  // "./" resolves against each page's own path, so every page gets its own canonical.
  alternates: { canonical: "./" },
  // Title and description fall back to each page's own; the image is app/opengraph-image.tsx.
  openGraph: { type: "website", siteName: site.brand.name, url: "./", locale: "en_PH" },
  twitter: { card: "summary_large_image" },
};

/** Organization structured data: the name only, no sample facts. */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: site.brand.name,
  url: siteUrl,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${figtree.variable} ${cormorant.variable}`}
      // data-device and the reveal class are set by the boot scripts before hydration, so the server HTML cannot match.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: DEVICE_PROFILE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: REVEAL_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <JsonLd data={organizationJsonLd} />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <SiteReveal />
        <CopyGuard />
      </body>
    </html>
  );
}
