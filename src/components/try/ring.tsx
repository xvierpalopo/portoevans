"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { jpegToPdf } from "@/lib/pdf";
import { tick, useMedia } from "@/lib/use-media";

const SOURCE = { jpg: "/assets/demo/portrait.jpg", cut: "/assets/demo/portrait-cut.webp", webp: "/assets/demo/portrait.webp", width: 800, height: 1000 };
const slices = [
  { id: "cut", label: "Remove BG" },
  { id: "small", label: "Compress" },
  { id: "png", label: "PNG" },
  { id: "webp", label: "WebP" },
  { id: "pdf", label: "PDF" },
] as const;
type Job = (typeof slices)[number]["id"];
type Result = { job: Job; name: string; before: number; after: number; url: string };

const OUTER = 124;
const INNER = 46;
const TURN = (Math.PI * 2) / slices.length;
const size = (bytes: number) => (bytes > 999_500 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`);

/** One slice of the ring as an SVG path, with a little air between neighbours. */
function wedge(i: number) {
  const from = i * TURN - TURN / 2 + 0.035;
  const to = i * TURN + TURN / 2 - 0.035;
  const at = (r: number, a: number) => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
  return `M${at(OUTER, from)}A${OUTER} ${OUTER} 0 0 1 ${at(OUTER, to)}L${at(INNER, to - 0.03)}A${INNER} ${INNER} 0 0 0 ${at(INNER, from + 0.03)}Z`;
}
const wedges = slices.map((_, i) => wedge(i));

async function convert(job: Job): Promise<Result> {
  const source = await fetch(SOURCE.jpg).then((response) => response.blob());
  const done = (blob: Blob, name: string) => ({ job, name, before: source.size, after: blob.size, url: URL.createObjectURL(blob) });
  if (job === "cut") return done(await fetch(SOURCE.cut).then((response) => response.blob()), "portrait-cut.webp");
  if (job === "pdf") return done(jpegToPdf(await source.arrayBuffer(), SOURCE.width, SOURCE.height), "portrait.pdf");

  const canvas = document.createElement("canvas");
  canvas.width = SOURCE.width;
  canvas.height = SOURCE.height;
  const picture = await createImageBitmap(source);
  canvas.getContext("2d")!.drawImage(picture, 0, 0);
  const encode = (type: string, quality?: number) =>
    new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode"))), type, quality),
    );
  if (job === "small") return done(await encode("image/jpeg", 0.5), "portrait-small.jpg");
  if (job === "png") return done(await encode("image/png"), "portrait.png");
  const webp = await encode("image/webp", 0.8);
  // Safari can’t write WebP, so it gets a copy that was encoded beforehand.
  return done(webp.type === "image/webp" ? webp : await fetch(SOURCE.webp).then((response) => response.blob()), "portrait.webp");
}

/** PutaranFile in miniature. Drag the photo and a ring opens under it, or tap it and pick a slice. */
export function Ring() {
  const stage = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  /** A drag also ends in a click, which must not open the ring again. */
  const dropped = useRef(-Infinity);
  const [ring, setRing] = useState<{ x: number; y: number } | null>(null);
  const [carrying, setCarrying] = useState(false);
  const [over, setOver] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [failed, setFailed] = useState(false);
  const url = result?.url;
  /** The stage is much larger beside the text than above it. */
  const k = useMedia("(min-width: 900px)") ? 1.4 : 1;

  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);

  function open(x: number, y: number) {
    const box = stage.current!.getBoundingClientRect();
    const edge = OUTER * k + 10;
    const clamp = (v: number, max: number) => Math.min(Math.max(v, edge), Math.max(edge, max - edge));
    setRing({ x: clamp(x - box.left, box.width), y: clamp(y - box.top, box.height) });
  }

  function sliceAt(x: number, y: number) {
    if (!ring) return null;
    const box = stage.current!.getBoundingClientRect();
    const dx = x - box.left - ring.x;
    const dy = y - box.top - ring.y;
    const distance = Math.hypot(dx, dy);
    if (distance < INNER * k * 0.8 || distance > OUTER * k + 70) return null;
    return (Math.round(Math.atan2(dx, -dy) / TURN) + slices.length) % slices.length;
  }

  function carry(x: number, y: number) {
    file.current!.style.transform = `translate3d(${x}px, ${y}px, 0) scale(.6)`;
  }

  async function run(job: Job) {
    setRing(null);
    setOver(null);
    setFailed(false);
    try {
      setResult(await convert(job));
    } catch {
      setFailed(true);
    }
  }

  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
  };
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const start = drag.current;
    if (!start || !event.isPrimary) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved) {
      if (Math.hypot(dx, dy) < 8) return;
      start.moved = true;
      setCarrying(true);
      // Opens a little above the thumb, so the slices stay visible.
      open(event.clientX, event.clientY - 90);
    }
    carry(dx, dy);
    const next = sliceAt(event.clientX, event.clientY);
    if (next !== over) {
      if (next !== null) tick();
      setOver(next);
    }
  };
  const up = (event: PointerEvent<HTMLButtonElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start?.moved) return;
    dropped.current = event.timeStamp;
    setCarrying(false);
    file.current!.style.transform = "";
    if (over === null) setRing(null);
    else void run(slices[over]!.id);
  };

  return (
    <div ref={stage} className="ring" data-open={ring ? "" : undefined} data-carrying={carrying ? "" : undefined}>
      {result ? (
        <div className="ring-result" data-job={result.job}>
          <div className="ring-picture">
            <Image src={SOURCE.jpg} alt="" fill sizes="240px" className="object-cover" />
            {result.job === "cut" ? (
              <span className="ring-cut">
                <Image src={SOURCE.cut} alt="Evans with the background removed" fill sizes="240px" className="object-cover" />
              </span>
            ) : null}
          </div>
          <p className="t-3 font-semibold" aria-live="polite">
            {result.name}
          </p>
          <p className="t-small">
            {size(result.before)} in, {size(result.after)} out
          </p>
          <div className="flex gap-2">
            <a href={result.url} download={result.name} className="btn">
              Save
            </a>
            <button type="button" className="btn btn-line" onClick={() => setResult(null)}>
              Again
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="ring-hint t-small" aria-live="polite">
            {failed ? "That didn’t work. Try another slice." : over !== null ? `Let go to run ${slices[over]!.label}` : ring ? "Pick a slice" : "Drag the photo"}
          </p>
          <svg viewBox={`${-OUTER} ${-OUTER} ${OUTER * 2} ${OUTER * 2}`} className="ring-ghost" width={OUTER * 2 * k} height={OUTER * 2 * k} aria-hidden="true">
            {wedges.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
          <button
            ref={file}
            type="button"
            className="ring-file"
            aria-label="portrait.jpg. Open the ring"
            aria-expanded={ring !== null}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => {
              drag.current = null;
              setCarrying(false);
              file.current!.style.transform = "";
              setRing(null);
              setOver(null);
            }}
            onClick={(event) => {
              if (ring || event.timeStamp - dropped.current < 120) return;
              const box = stage.current!.getBoundingClientRect();
              open(box.left + box.width / 2, box.top + box.height / 2 - 30);
            }}
          >
            <Image src={SOURCE.jpg} alt="" width={96} height={120} draggable={false} />
            <span className="t-small font-semibold">portrait.jpg</span>
          </button>
        </>
      )}
      {ring ? (
        <div className="ring-wheel" style={{ left: ring.x, top: ring.y, "--size": `${OUTER * 2 * k}px` } as CSSProperties}>
          <svg viewBox={`${-OUTER} ${-OUTER} ${OUTER * 2} ${OUTER * 2}`} width={OUTER * 2 * k} height={OUTER * 2 * k} aria-hidden="true">
            {wedges.map((d, i) => (
              <path key={d} d={d} data-over={i === over || undefined} />
            ))}
          </svg>
          {slices.map((slice, i) => {
            const r = (OUTER + INNER) / 2 + 2;
            return (
              <button
                key={slice.id}
                type="button"
                data-over={i === over || undefined}
                style={{ left: (OUTER + Math.sin(i * TURN) * r) * k, top: (OUTER - Math.cos(i * TURN) * r) * k }}
                onPointerEnter={(event) => event.pointerType === "mouse" && setOver(i)}
                onPointerLeave={(event) => event.pointerType === "mouse" && setOver(null)}
                onClick={() => void run(slice.id)}
              >
                {slice.label}
              </button>
            );
          })}
          <button type="button" className="ring-close" aria-label="Close the ring" onClick={() => (setRing(null), setOver(null))}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  );
}
