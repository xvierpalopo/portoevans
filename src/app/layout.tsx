import type { Metadata, Viewport } from "next";
import { Archivo, STIX_Two_Text } from "next/font/google";
import type { ReactNode } from "react";
import { RevealObserver } from "@/components/reveal-observer";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const stix = STIX_Two_Text({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-stix" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name}, AI student and filmmaker`, template: `%s · ${site.name}` },
  description: site.description,
  authors: [{ name: site.fullName }],
  openGraph: { type: "website", siteName: site.name, title: site.name, description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#16324a", colorScheme: "light" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${stix.variable}`}>
      <body>
        <a
          href="#content"
          className="btn fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0"
        >
          Skip to content
        </a>
        {children}
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  );
}
