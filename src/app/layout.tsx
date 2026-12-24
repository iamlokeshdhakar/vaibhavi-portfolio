import { MotionConfig } from "motion/react";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { Crossing } from "@/components/page-link";
import { WorldCanvas } from "@/components/world-canvas";
import { draft, site } from "@/content/site";
import { MODE_SCRIPT } from "@/lib/mode";
import "./globals.css";

const title = `${site.name}, UI/UX designer`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: site.name, title, description: site.description, images: [{ url: "/share.png", width: 1200, height: 630, alt: "A red thread that turns from a tangle into a phone" }] },
  twitter: { card: "summary_large_image" },
  // A draft must not be found by search engines.
  robots: draft ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#2a0509", colorScheme: "dark" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: "UI/UX Designer",
  worksFor: { "@type": "Organization", name: "Axy" },
  address: { "@type": "PostalAddress", addressLocality: "Pimpri-Chinchwad", addressCountry: "IN" },
  knowsLanguage: ["en", "hi"],
  url: site.url,
  sameAs: [site.linkedin],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="fixed top-3 left-3 z-100 -translate-y-28 rounded-full bg-bone px-5 py-3 font-medium text-night focus:translate-y-0">
          Skip to the content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <MotionConfig reducedMotion="user">
          <Crossing>
            <WorldCanvas />
            <Header />
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
          </Crossing>
        </MotionConfig>
      </body>
    </html>
  );
}
