import type { ReactNode } from "react";
import type { Media } from "@/content/schema";
import { mediaCredit } from "@/lib/media-credit";
import { Plate } from "./plate";

type Props = { media: Media; sizes: string; ratio?: string; caption?: ReactNode; className?: string };

export function MediaFigure({ media, sizes, ratio = "1144 / 720", caption, className }: Props) {
  const credit = mediaCredit(media);
  return (
    <figure className={className}>
      <div data-reveal="frame">
        <Plate media={media} sizes={sizes} ratio={ratio} className="rounded-frame" />
      </div>
      {caption || credit ? (
        <figcaption className="t-small quiet mt-3">
          {caption}
          {caption && credit ? ". " : null}
          {credit}
        </figcaption>
      ) : null}
    </figure>
  );
}
