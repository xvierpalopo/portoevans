import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/en"].map((page) => ({ url: `${siteUrl}${page}` }));
}
