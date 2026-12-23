import type { ReactNode } from "react";
import { Shell, shellMetadata, shellViewport } from "@/app/shell";

export const metadata = shellMetadata("en");
export const viewport = shellViewport;

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}
