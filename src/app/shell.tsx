import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import type { ReactNode } from "react";
import { YELLOW, copy, type Lang } from "@/content/objects";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });

export const shellViewport: Viewport = { themeColor: YELLOW, colorScheme: "light", viewportFit: "cover" };

export const shellMetadata = (lang: Lang): Metadata => ({
  metadataBase: new URL(siteUrl),
  title: copy.title[lang],
  description: copy.description[lang],
  authors: [{ name: "Evans Kano" }],
  alternates: { canonical: lang === "id" ? "/" : "/en", languages: { id: "/", en: "/en" } },
  openGraph: { type: "website", siteName: "Evans Kano", title: copy.title[lang], description: copy.description[lang], locale: lang === "id" ? "id_ID" : "en_US" },
});

export const Shell = ({ lang, children }: { lang: Lang; children: ReactNode }) => (
  <html lang={lang} className={interTight.variable}>
    <body>{children}</body>
  </html>
);
