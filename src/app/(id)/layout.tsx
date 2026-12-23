import type { ReactNode } from "react";
import { Shell, shellMetadata, shellViewport } from "@/app/shell";

export const metadata = shellMetadata("id");
export const viewport = shellViewport;

export default function IndonesianLayout({ children }: { children: ReactNode }) {
  return <Shell lang="id">{children}</Shell>;
}
