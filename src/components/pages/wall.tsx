import type { CSSProperties } from "react";
import { Photo } from "@/components/media";
import type { Photograph } from "@/content/both";

type Picture = Omit<Photograph, "caption"> & Partial<Pick<Photograph, "caption">>;

/** Photos side by side at one height. Each gets the width its own proportions ask for, so none is cropped. Phones swipe through them. */
export const Wall = ({ photos }: { photos: Picture[] }) => (
  <ul className="wall">
    {photos.map((photo) => (
      <li key={photo.src} style={{ "--r": (photo.width / photo.height).toFixed(3) } as CSSProperties}>
        <Photo {...photo} sizes={`(max-width: 760px) ${photo.width > photo.height ? 90 : 55}vw, ${photo.width > photo.height ? 50 : 30}vw`} />
      </li>
    ))}
  </ul>
);
