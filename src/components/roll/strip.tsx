"use client";

import Image from "next/image";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Arrow } from "@/components/media";
import { T, useSay } from "@/components/site";
import type { PhotoWords, Print } from "@/content/roll";
import { REDUCED, useMedia } from "@/lib/use-media";
import { usePhotos } from "./lightbox";
import { layTable } from "./table";

/** The photos, and one line about the one that stands in the light. */
export function Strip({ prints, words }: { prints: Print[]; words: PhotoWords }) {
  const say = useSay();
  const view = useRef<HTMLDivElement>(null);
  const table = useRef<ReturnType<typeof layTable>>(null);
  const [now, setNow] = useState(0);
  /** Photos up to this one are loaded. It stays ahead of where the roll is going. */
  const [ahead, setAhead] = useState(-1);
  const still = useMedia(REDUCED);
  const photos = usePhotos(prints, words, (i) => table.current?.jump(i));

  useLayoutEffect(() => {
    // `still` is always false for the first moment after loading, so ask the browser too.
    if (still || window.matchMedia(REDUCED).matches) return;
    const it = layTable(view.current!, { current: setNow, reach: (i) => setAhead((far) => Math.max(far, i + 4)) });
    table.current = it;
    return () => {
      table.current = null;
      it.destroy();
    };
  }, [still]);

  return (
    <>
      <div ref={view} className="roll-view">
        <div className="roll-lamp" aria-hidden="true" />
        <ul>
          {prints.map((print, i) => (
            <Card key={print.src} print={print} on={still || i === now} soon={!still && i <= ahead} {...photos.bind(i)} />
          ))}
        </ul>
      </div>
      <div className="wrap roll-foot">
        <p className="h2" aria-live="polite">
          <small>
            <T v={prints[now]!.group} />
          </small>
          <span key={now}>
            <T v={prints[now]!.caption} />
          </span>
        </p>
        <button type="button" className="btn btn-line btn-round" onClick={() => table.current?.step(-1)} aria-label={say(words.previous)} aria-disabled={now === 0}>
          <Arrow to="left" />
        </button>
        <button type="button" className="btn btn-line btn-round" onClick={() => table.current?.step(1)} aria-label={say(words.next)} aria-disabled={now === prints.length - 1}>
          <Arrow />
        </button>
      </div>
      {photos.view}
    </>
  );
}

type CardProps = { print: Print; on: boolean; soon: boolean; "data-photo": string; "aria-haspopup": "dialog"; onClick: (e: MouseEvent<HTMLElement>) => void };

const Card = memo(function Card({ print, on, soon, ...bind }: CardProps) {
  const say = useSay();
  const { src, width, height, alt, caption, tint, top, tall, layer, starts } = print;
  const r = width / height;
  const img = useRef<HTMLImageElement>(null);
  const show = useCallback(() => {
    const el = img.current;
    // Decoded first, so a photo never costs a frame while the roll is moving.
    void el
      ?.decode()
      .catch(() => {})
      .then(() => el.setAttribute("data-in", ""));
  }, []);
  useEffect(() => {
    if (img.current?.complete) show();
  }, [show]);
  return (
    <li data-layer={layer} data-starts={starts || undefined} style={{ "--r": r, "--y": top, "--tall": tall, "--tint": tint } as CSSProperties}>
      <span className="print-shadow" aria-hidden="true" />
      <button type="button" className="print" tabIndex={on ? 0 : -1} {...bind}>
        <Image
          ref={img}
          src={src}
          width={width}
          height={height}
          alt={say(alt)}
          sizes={`(max-width: 760px) ${Math.round(106 * tall * r)}vw, ${Math.round(640 * tall * r)}px`}
          loading={soon ? "eager" : "lazy"}
          draggable={false}
          onLoad={show}
        />
        <span className="print-shade" aria-hidden="true" />
        <span className="print-gloss" aria-hidden="true" />
      </button>
      <p className="print-say">
        <T v={caption} />
      </p>
    </li>
  );
});
