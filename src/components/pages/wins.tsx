"use client";

import Image from "next/image";
import { useMemo, type CSSProperties } from "react";
import type { results } from "@/content/esports";
import type { PhotoWords } from "@/content/roll";
import { Block } from "../lit";
import { usePhotos } from "../roll/lightbox";
import { T, useSay } from "../site";

type Result = (typeof results)[number];

const shapeOf = ({ photos: [first, second] }: Result) => (!first ? "type" : second ? "pair" : first.height > first.width ? "tall" : "wide");

/** Results with the photos that go with them, whole and as large as they can be. All of them open in one viewer. */
export function Wins({ rows, words }: { rows: Result[]; words: PhotoWords }) {
  const say = useSay();
  // The viewer starts over when its list changes, so it has to stay the same one.
  const list = useMemo(() => rows.flatMap((r) => r.photos), [rows]);
  const photos = usePhotos(list, words);
  return (
    <div className="wins">
      {rows.map((r) => (
        <article key={r.event} className="win" data-shape={shapeOf(r)}>
          <div className="win-text">
            {/* The rank stays on one line, as big as its length allows. */}
            <h3 className="win-rank" style={{ "--len": say(r.rank).length } as CSSProperties}>
              <T v={r.rank} />
            </h3>
            <div>
              <p className="win-event">{r.event}</p>
              <p>
                <T v={r.when} />
              </p>
              <p className="win-what">
                <T v={r.what} />
              </p>
              <p>
                <T v={r.detail} />
              </p>
            </div>
          </div>
          {r.photos.length ? (
            <div className="win-photos">
              {r.photos.map((photo) => (
                <div key={photo.src} className="win-photo" data-scrub="cover" style={{ "--r": (photo.width / photo.height).toFixed(3) } as CSSProperties}>
                  <div className="scrub">
                    <Block tilt={4}>
                      <button type="button" {...photos.bind(list.indexOf(photo))}>
                        <Image src={photo.src} width={photo.width} height={photo.height} alt={say(photo.alt)} sizes={`(max-width: 760px) 100vw, ${photo.width > photo.height ? 58 : 36}vw`} />
                      </button>
                    </Block>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </article>
      ))}
      {photos.view}
    </div>
  );
}
