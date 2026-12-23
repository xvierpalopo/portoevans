import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Media } from "@/content/schema";

/** Fingerprints of the stock files. Overwrite a file and its credit line goes away on the next build. */
const STOCK: Record<string, { sha256: string; credit: string }> = {
  "/assets/placeholders/camera-reel.mp4": {
    sha256: "7400b1c039e1a4c401fdb8ff1aaf5299924b74caa4484dba0bfa3efda950a7c2",
    credit: "Clip from Pexels",
  },
  "/assets/placeholders/uses-desk.webp": {
    sha256: "15bc536a62affcce633c7772177a88b98045d8affbd953a505f750d6b8c24286",
    credit: "Photo from Unsplash",
  },
  "/assets/placeholders/uses-camera.webp": {
    sha256: "567ce63482d06c0a3ed16ef68e8ce15e4d8d19fac90b44f59e5a7d7000e8111d",
    credit: "Photo from Unsplash",
  },
  "/assets/placeholders/now-writing.webp": {
    sha256: "c8ca99fee9713e00f3d1420acf5229ecb36d3b896f93f9971404cefd38ba63d3",
    credit: "Photo from Unsplash",
  },
};

export function mediaCredit(media: Media): string | undefined {
  if (media.origin === "generated") return "Studio clip generated with Google Flow";
  if (media.origin === "capture") return undefined;
  const file = media.video ?? media.poster;
  const known = STOCK[file];
  if (!known) return undefined;
  const bytes = readFileSync(path.join(process.cwd(), "public", file));
  return createHash("sha256").update(bytes).digest("hex") === known.sha256 ? known.credit : undefined;
}
