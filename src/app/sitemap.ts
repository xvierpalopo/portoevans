import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/notes", "/honors", "/uses", "/now", ...projects.map((p) => `/work/${p.slug}`)];
  return pages.map((page) => ({ url: `${siteUrl}${page}` }));
}
