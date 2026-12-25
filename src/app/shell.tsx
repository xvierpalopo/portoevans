import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import type { ReactNode } from "react";
import { SiteProvider } from "@/components/site";
import { Song } from "@/components/song";
import type { Both, Lang } from "@/content/both";
import { YELLOW, copy } from "@/content/objects";
import { site } from "@/content/site";
import { hidden, pathFor, type Place } from "@/lib/routes";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";
import "./pages.css";
import "./lit.css";
import "@/components/demos/demos.css";

const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });

export const shellViewport: Viewport = { themeColor: YELLOW, colorScheme: "light", viewportFit: "cover" };

export const shellMetadata: Metadata = { metadataBase: new URL(siteUrl), authors: [{ name: "Evans Kano" }] };

const share = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "Evans Kano as a cartoon in a yellow jacket, with a glass ring, a dugong charm, a trophy and other objects circling his head",
};

/** Title, description, share image and the link between the two language versions of one page. */
export function pageMetadata(lang: Lang, to: Place, title: Both, description: Both, slug?: string): Metadata {
  const words = { title: title[lang], description: description[lang] };
  return {
    ...words,
    alternates: { canonical: pathFor(to, lang, slug), languages: { id: pathFor(to, "id", slug), en: pathFor(to, "en", slug), "x-default": pathFor(to, "id", slug) } },
    openGraph: { ...words, type: "website", siteName: "Evans Kano", url: pathFor(to, lang, slug), locale: lang === "id" ? "id_ID" : "en_US", images: [share] },
    twitter: { ...words, card: "summary_large_image", images: [share] },
  };
}

const { ask, withSong, noSong, menu, close, outside, play, pause, wait, slow, retry, back, missing, broken } = site;

export const Shell = ({ lang, lost, children }: { lang: Lang; lost?: boolean; children: ReactNode }) => (
  // Named here, so React keeps the whole page in a page change and not only the parts it tracks.
  <html lang={lang} className={interTight.variable} style={{ viewTransitionName: "root" }}>
    <body>
      <SiteProvider first={lang} lost={lost} nav={site.nav.filter(({ to }) => !hidden.has(to))} links={site.links} email={site.email} words={{ ask, withSong, noSong, menu, close, outside, play, pause, wait, slow, retry, back, missing, broken, sound: copy.sound }}>
        {children}
        <Song {...site.song} />
      </SiteProvider>
    </body>
  </html>
);
