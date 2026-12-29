import type { NextConfig } from "next";
import path from "node:path";

const config: NextConfig = {
  turbopack: { root: path.resolve(".") },
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [{ pathname: "/assets/**" }],
    // Stills for the match reel. The videos themselves are embedded, never copied.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**", search: "" }],
  },
  poweredByHeader: false,
  agentRules: false,
  // Two root layouts, one per language, so the 404 page needs its own document.
  experimental: { agentUpgrade: false, globalNotFound: true },
  // The competitions page used to be called Esports.
  async redirects() {
    return [
      { source: "/esports", destination: "/lomba", permanent: true },
      { source: "/en/esports", destination: "/en/competitions", permanent: true },
    ];
  },
  async headers() {
    // File names stay the same when media is swapped, so cache for an hour and refresh in the background.
    return [
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default config;
