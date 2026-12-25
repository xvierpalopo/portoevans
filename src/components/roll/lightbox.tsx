"use client";

import Image from "next/image";
import { useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Arrow } from "@/components/media";
import { T, useSay } from "@/components/site";
import type { Both } from "@/content/both";
import type { PhotoWords } from "@/content/roll";
import { fly } from "./flight";
import "./lightbox.css";

export type Shot = { src: string; width: number; height: number; alt: Both; caption?: Both };

/**
 * Lets any list of photos open to full size, straight out of its place on the page:
 *   const photos = usePhotos(list, words);
 *   list.map((p, i) => <button key={p.src} type="button" {...photos.bind(i)}><Image … /></button>)
 *   {photos.view}
 * `words` is `photoWords` from content/roll.ts. `onTurn` hears which photo is showing, for a page that has to bring
 * it into view before the photo flies home.
 */
export function usePhotos(list: readonly Shot[], words: PhotoWords, onTurn?: (i: number) => void) {
  const id = useId();
  const [start, setStart] = useState<number | null>(null);
  const open = useCallback((e: MouseEvent<HTMLElement>) => setStart(Number(e.currentTarget.dataset.photo!.split("/")[1])), []);
  return {
    bind: (i: number) => ({ "data-photo": `${id}/${i}`, "aria-haspopup": "dialog" as const, onClick: open }),
    view: start === null ? null : <Lightbox id={id} list={list} words={words} start={start} onTurn={onTurn} onGone={() => setStart(null)} />,
  };
}

const place = (id: string, i: number) => document.querySelector<HTMLElement>(`[data-photo="${CSS.escape(`${id}/${i}`)}"]`);

type Props = { id: string; list: readonly Shot[]; words: PhotoWords; start: number; onTurn?: (i: number) => void; onGone: () => void };

function Lightbox({ id, list, words, start, onTurn, onGone }: Props) {
  const say = useSay();
  const label = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const flight = useRef<ReturnType<typeof fly>>(null);
  const [at, setAt] = useState(start);
  const gone = useEffectEvent(onGone);
  const turned = useEffectEvent((i: number) => {
    setAt(i);
    onTurn?.(i);
  });

  useLayoutEffect(() => {
    const it = fly({ dialog: dialog.current!, count: list.length, source: (i) => place(id, i), turn: (i) => turned(i), gone: () => gone() }, start);
    flight.current = it;
    return it.destroy;
  }, [id, list, start]);
  // Slides that were just made still lie on top of each other.
  useLayoutEffect(() => flight.current?.place(), [at]);

  const { caption, alt } = list[at]!;
  return (
    <dialog ref={dialog} className="photos" aria-labelledby={label}>
      <div className="photos-top">
        <p className="photos-count" aria-hidden="true">
          {at + 1} / {list.length}
        </p>
        <button type="button" className="btn btn-line btn-round" data-sound="none" onClick={() => flight.current?.close()} aria-label={say(words.close)}>
          <Cross />
        </button>
      </div>
      <div className="photos-strip">
        {list.map((shot, i) => (Math.abs(i - at) > 2 ? null : <Slide key={shot.src} shot={shot} i={i} on={i === at} id={id} />))}
      </div>
      <div className="photos-foot">
        <p id={label} className="h3" aria-live="polite">
          <T v={caption ?? alt} />
        </p>
        <button type="button" className="btn btn-line btn-round" data-sound="none" onClick={() => flight.current?.page(-1)} aria-label={say(words.previous)} aria-disabled={at === 0}>
          <Arrow to="left" />
        </button>
        <button type="button" className="btn btn-line btn-round" data-sound="none" onClick={() => flight.current?.page(1)} aria-label={say(words.next)} aria-disabled={at === list.length - 1}>
          <Arrow />
        </button>
      </div>
    </dialog>
  );
}

function Slide({ shot, i, on, id }: { shot: Shot; i: number; on: boolean; id: string }) {
  const say = useSay();
  const { src, width, height, alt } = shot;
  // The picture that is on the page already stands in until the sharp one has arrived.
  const [small] = useState(() => {
    const from = place(id, i);
    return (from instanceof HTMLImageElement ? from : from?.querySelector("img"))?.currentSrc;
  });
  const big = useRef<HTMLImageElement>(null);
  const show = () => {
    const el = big.current;
    void el
      ?.decode()
      .catch(() => {})
      .then(() => el.setAttribute("data-in", ""));
  };
  useEffect(() => {
    if (big.current?.complete) show();
  }, []);
  return (
    <div className="photos-slide" data-slide={i} aria-hidden={!on}>
      <div className="photos-photo" style={{ "--r": width / height, "--full": `${width}px` } as CSSProperties}>
        {small ? <img src={small} alt="" draggable={false} /> : null}
        <Image ref={big} src={src} width={width} height={height} alt={say(alt)} sizes={`(max-width: 760px) 100vw, ${Math.round((84 * width) / height)}vh`} loading="eager" draggable={false} onLoad={show} />
      </div>
    </div>
  );
}

const Cross = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="m3.5 3.5 9 9m0-9-9 9" />
  </svg>
);
