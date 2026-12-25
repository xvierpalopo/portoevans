import type { MetadataRoute } from "next";
import { works } from "@/content/work";
import { hidden, pathFor, places } from "@/lib/routes";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...places.filter((to) => !hidden.has(to)).map((to) => ({ to, slug: undefined })), ...works.map(({ slug }) => ({ to: "work" as const, slug }))];
  return pages.flatMap(({ to, slug }) => {
    const [id, en] = (["id", "en"] as const).map((lang) => siteUrl + pathFor(to, lang, slug).replace(/^\/$/, "")) as [string, string];
    return [id, en].map((url) => ({ url, alternates: { languages: { id, en } } }));
  });
}
