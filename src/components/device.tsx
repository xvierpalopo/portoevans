"use client";

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { Both } from "@/content/both";
import { T } from "./site";
import "./device.css";

export type DeviceKind = "laptop" | "phone" | "screen";

type Props = {
  kind: DeviceKind;
  /** Width divided by height of what is on the screen. The screen takes this shape, so nothing is cropped. */
  ratio?: number;
  className?: string;
  children: ReactNode;
};

/** A laptop, a phone or a display, drawn in flat colours and standing in real perspective. */
export const Device = ({ kind, ratio = kind === "phone" ? 420 / 909 : 1.6, className = "", children }: Props) => (
  <span className={`device ${className}`} data-kind={kind} style={{ "--ratio": ratio.toFixed(4) } as CSSProperties}>
    <span className="device-scene">
      <span className="device-body">
        <span className="device-lid">
          <span className="device-screen" data-screen>
            {children}
          </span>
          {kind === "screen" ? null : <i className="device-eye" aria-hidden="true" />}
        </span>
        {kind === "laptop" ? <LaptopBase /> : kind === "screen" ? <i className="device-foot" aria-hidden="true" /> : null}
      </span>
      <i className="device-shade" aria-hidden="true" />
    </span>
  </span>
);

/** Widths of the keys in each row, in keys. Every row adds up to 14.5. */
const KEYS = [
  Array(14).fill(14.5 / 14),
  [...Array(13).fill(1), 1.5],
  [1.5, ...Array(13).fill(1)],
  [1.8, ...Array(11).fill(1), 1.7],
  [2.3, ...Array(10).fill(1), 2.2],
  [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1],
] as number[][];
const UNIT = 49;
const deck = KEYS.map((row, r) => {
  let x = 0;
  const y = 40 + r * 47;
  return row
    .map((w) => {
      const from = 54.75 + x * UNIT + 5;
      x += w;
      const width = w * UNIT - 10;
      const height = r ? 33 : 18;
      return `M${from.toFixed(1)} ${r ? y - 13 : y + 1}h${width.toFixed(1)}v${height}h-${width.toFixed(1)}z`;
    })
    .join("");
}).join("");

/** The half with the keyboard, hinged to the bottom of the lid. */
export const LaptopBase = () => (
  <span className="device-base" aria-hidden="true">
    <span className="device-deck">
      <svg viewBox="0 0 820 560" preserveAspectRatio="none">
        <rect width="820" height="560" rx="22" className="device-top" />
        <rect x="46" y="30" width="728" height="290" rx="12" className="device-well" />
        <path d={deck} className="device-keys" />
        <rect x="255" y="342" width="310" height="196" rx="12" className="device-pad" />
      </svg>
      <span className="device-front" />
    </span>
  </span>
);

/** Things inside lean towards the pointer. Each one that should carries data-lean. */
export function Lean({ children, className }: { children: ReactNode; className?: string }) {
  const last = useRef<HTMLElement | null>(null);
  const rest = () => {
    last.current?.style.removeProperty("--mx");
    last.current?.style.removeProperty("--my");
    last.current = null;
  };
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = (event.target as Element).closest<HTMLElement>("[data-lean]");
    if (el !== last.current) rest();
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((event.clientX - left) / width - 0.5).toFixed(3));
    el.style.setProperty("--my", ((event.clientY - top) / height - 0.5).toFixed(3));
    last.current = el;
  };
  return (
    <div className={className} onPointerMove={follow} onPointerLeave={rest}>
      {children}
    </div>
  );
}

/** The recording and the thing to play with, one at a time, on the same machine. */
export function Takes({ recording, demo, words }: { recording: ReactNode; demo: ReactNode; words: { recording: Both; try: Both } }) {
  const [play, setPlay] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const choose = (mode: boolean) => {
    setPlay(mode);
    const video = stage.current?.querySelector("video");
    if (mode) video?.pause();
    else void video?.play().catch(() => {});
  };
  return (
    <div className="takes">
      <div role="group" className="takes-pick">
        {[false, true].map((mode) => (
          <button key={String(mode)} type="button" aria-pressed={play === mode} onClick={() => choose(mode)}>
            <T v={mode ? words.try : words.recording} />
          </button>
        ))}
      </div>
      <div ref={stage} className="takes-stage">
        <div inert={play} data-on={!play || undefined}>
          {recording}
        </div>
        <div inert={!play} data-on={play || undefined}>
          {demo}
        </div>
      </div>
    </div>
  );
}
