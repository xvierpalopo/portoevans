"use client";

import Image from "next/image";
import { useState } from "react";
import type { Media } from "@/content/schema";
import { Loop } from "./loop";
import { PlayIcon } from "./play-icon";

type Props = { media: Media; sizes: string; priority?: boolean; className?: string; ratio?: string };

/** Poster first, then a muted loop that only plays while it is on screen. */
export function Plate({ media, sizes, priority = false, className = "", ratio }: Props) {
  const [playing, setPlaying] = useState(false);
  const [wanted, setWanted] = useState<boolean | null>(null);

  return (
    <div className={`relative overflow-hidden bg-blue ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      <Image src={media.poster} alt={media.alt} fill sizes={sizes} preload={priority} className="object-cover" />
      {media.video ? (
        <>
          <Loop src={media.video} small={media.videoSmall} poster={media.poster} play={wanted} onPlayingChange={setPlaying} />
          <button
            type="button"
            onClick={() => setWanted(!playing)}
            aria-label={playing ? "Pause clip" : "Play clip"}
            className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-frame bg-ink/75 text-paper"
          >
            <PlayIcon playing={playing} />
          </button>
        </>
      ) : null}
    </div>
  );
}
