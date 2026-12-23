import type { Media } from "@/content/schema";
import { mediaCredit } from "@/lib/media-credit";
import { Plate } from "./plate";

type Props = { media: Media; sizes: string; ratio?: string; caption?: string; className?: string };

export function MediaFigure({ media, sizes, ratio, caption, className }: Props) {
  const note = [caption, mediaCredit(media)].filter(Boolean).join(". ");
  return (
    <figure className={className}>
      <div data-reveal="frame">
        <Plate media={media} sizes={sizes} ratio={ratio} />
      </div>
      {note ? <figcaption className="mt-3 text-[0.9375rem] leading-snug opacity-85">{note}</figcaption> : null}
    </figure>
  );
}
