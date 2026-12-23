"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { T, useSay } from "@/components/site";
import type { ring } from "@/content/demos";
import { jpegToPdf } from "@/lib/pdf";
import { tick, useMedia } from "@/lib/use-media";

const SOURCE = { jpg: "/assets/demo/kapurung.jpg", cut: "/assets/demo/kapurung-cut.webp", webp: "/assets/demo/kapurung.webp", width: 1280, height: 720 };
const jobs = ["cut", "small", "png", "webp", "pdf"] as const;
type Job = (typeof jobs)[number];
type Result = { job: Job; name: string; before: number; after: number; url: string };

const OUTER = 124;
const INNER = 46;
const TURN = (Math.PI * 2) / jobs.length;
const size = (bytes: number) => (bytes > 999_500 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`);

/** One slice of the ring as an SVG path, with a little air between neighbours. */
function wedge(i: number) {
  const from = i * TURN - TURN / 2 + 0.035;
  const to = i * TURN + TURN / 2 - 0.035;
  const at = (r: number, a: number) => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
  return `M${at(OUTER, from)}A${OUTER} ${OUTER} 0 0 1 ${at(OUTER, to)}L${at(INNER, to - 0.03)}A${INNER} ${INNER} 0 0 0 ${at(INNER, from + 0.03)}Z`;
}
const wedges = jobs.map((_, i) => wedge(i));

async function convert(job: Job): Promise<Result> {
  const load = (src: string) =>
    fetch(src).then((response) => {
      if (!response.ok) throw new Error(`${src}: ${response.status}`);
      return response.blob();
    });
  const source = await load(SOURCE.jpg);
  const done = (blob: Blob, name: string) => ({ job, name, before: source.size, after: blob.size, url: URL.createObjectURL(blob) });
  if (job === "cut") return done(await load(SOURCE.cut), "kapurung-cut.webp");
  if (job === "pdf") return done(jpegToPdf(await source.arrayBuffer(), SOURCE.width, SOURCE.height), "kapurung.pdf");

  const canvas = document.createElement("canvas");
  canvas.width = SOURCE.width;
  canvas.height = SOURCE.height;
  canvas.getContext("2d")!.drawImage(await createImageBitmap(source), 0, 0);
  const encode = (type: string, quality?: number) =>
    new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode"))), type, quality));
  if (job === "small") return done(await encode("image/jpeg", 0.5), "kapurung-small.jpg");
  if (job === "png") return done(await encode("image/png"), "kapurung.png");
  const webp = await encode("image/webp", 0.8);
  // Safari can’t write WebP, so it gets a copy that was encoded beforehand.
  return done(webp.type === "image/webp" ? webp : await load(SOURCE.webp), "kapurung.webp");
}

/** PutaranFile in miniature. Drag the photo and a ring opens under it, or tap it and pick a slice. */
export function Ring({ words }: { words: typeof ring }) {
  const say = useSay();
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
  const k = useMedia("(min-width: 900px)") ? 1.35 : 1;
  const names: Record<Job, string> = { cut: say(words.cut), small: say(words.small), png: "PNG", webp: "WebP", pdf: "PDF" };

  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);

  function open(x: number, y: number) {
    const box = stage.current!.getBoundingClientRect();
    const edge = OUTER * k + 8;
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
    return (Math.round(Math.atan2(dx, -dy) / TURN) + jobs.length) % jobs.length;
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

  const stop = () => {
    drag.current = null;
    setCarrying(false);
    if (file.current) file.current.style.transform = "";
  };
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
    file.current!.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(.55)`;
    const next = sliceAt(event.clientX, event.clientY);
    if (next !== over) {
      if (next !== null) tick();
      setOver(next);
    }
  };
  const up = (event: PointerEvent<HTMLButtonElement>) => {
    const moved = drag.current?.moved;
    stop();
    if (!moved) return;
    dropped.current = event.timeStamp;
    if (over === null) setRing(null);
    else void run(jobs[over]!);
  };

  const hint = failed ? say(words.failed) : over !== null ? say(words.drop).replace("{n}", names[jobs[over]!]) : say(ring ? words.pick : words.start);

  return (
    <div className="demo">
      <div ref={stage} className="donut" data-open={ring ? "" : undefined} data-carrying={carrying ? "" : undefined}>
        {result ? (
          <div className="ring-result">
            <div className="ring-picture" data-job={result.job}>
              <Image src={result.job === "cut" ? SOURCE.cut : SOURCE.jpg} alt="" width={SOURCE.width} height={SOURCE.height} sizes="420px" />
            </div>
            <p aria-live="polite">
              <strong>{result.name}</strong>
              <br />
              {say(words.sizes).replace("{a}", size(result.before)).replace("{b}", size(result.after))}
            </p>
            <div className="row">
              <a href={result.url} download={result.name} className="btn">
                <T v={words.save} />
              </a>
              <button type="button" className="btn btn-line" onClick={() => setResult(null)}>
                <T v={words.again} />
              </button>
            </div>
          </div>
        ) : (
          <>
            <button
              ref={file}
              type="button"
              className="ring-file"
              aria-label={say(words.open)}
              aria-expanded={ring !== null}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={() => {
                stop();
                setRing(null);
                setOver(null);
              }}
              onClick={(event) => {
                if (ring || event.timeStamp - dropped.current < 120) return;
                const box = stage.current!.getBoundingClientRect();
                open(box.left + box.width / 2, box.top + box.height / 2);
              }}
            >
              <Image src={SOURCE.jpg} alt="" width={SOURCE.width} height={SOURCE.height} sizes="260px" draggable={false} />
              <span>kapurung.jpg</span>
            </button>
            <p className="ring-hint" aria-live="polite">
              {hint}
            </p>
          </>
        )}
        {ring ? (
          <div className="ring-wheel" style={{ left: ring.x, top: ring.y, "--size": `${OUTER * 2 * k}px` } as CSSProperties}>
            <svg viewBox={`${-OUTER} ${-OUTER} ${OUTER * 2} ${OUTER * 2}`} aria-hidden="true">
              {wedges.map((d, i) => (
                <path key={d} d={d} data-over={i === over || undefined} />
              ))}
            </svg>
            {jobs.map((job, i) => {
              const r = (OUTER + INNER) / 2 + 2;
              return (
                <button
                  key={job}
                  type="button"
                  data-over={i === over || undefined}
                  style={{ left: (OUTER + Math.sin(i * TURN) * r) * k, top: (OUTER - Math.cos(i * TURN) * r) * k }}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setOver(i)}
                  onPointerLeave={(event) => event.pointerType === "mouse" && setOver(null)}
                  onClick={() => void run(job)}
                >
                  {names[job]}
                </button>
              );
            })}
            <button type="button" className="ring-close" aria-label={say(words.close)} onClick={() => (setRing(null), setOver(null))}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>
      <p className="note">
        <T v={words.note} />
      </p>
    </div>
  );
}
