import type { Metadata } from "next";
import { Missing } from "@/components/lost";
import { Shell, shellMetadata, shellViewport } from "./shell";

export const metadata: Metadata = { ...shellMetadata, title: "404, Evans Kano" };
export const viewport = shellViewport;

/** One document for every address that doesn’t exist. `lost` lets it answer in the language of that address. */
export default function NotFound() {
  return (
    <Shell lang="id" lost>
      <Missing />
    </Shell>
  );
}
