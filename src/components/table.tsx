"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Both } from "@/content/both";
import type { tools } from "@/content/tools";
import { Flick } from "@/lib/spring";
import { hold } from "@/lib/ready";
import { REDUCED, tick } from "@/lib/use-media";
import { sfx } from "./head/sfx";
import { T, useSay } from "./site";
import type { Desk } from "./studio/desk";

export type Tool = (typeof tools)["groups"][number]["items"][number];
type Body = { el: HTMLElement; hx: number; hy: number; w: number; h: number; x: number; y: number; vx: number; vy: number; turn: number; spin: number; mass: number };

/** The same feel as the objects on the first screen: a soft pull home, a little give when it arrives. */
const PULL = 74;
const DRAG = 9.5;
const STEP = 1 / 120;
/** After a throw things knock into each other for this many seconds. Then they slip past, so nobody blocks the way home. */
const ROUGH = 0.75;

/** What a tile carries: its logo. */
export const Chip = ({ item }: { item: Tool }) =>
  item.logo ? (
    <img src={item.logo} alt="" width={320} height={320} decoding="async" draggable={false} />
  ) : item.icon ? (
    <svg>
      <use href={`/assets/icons/tools.svg#${item.icon}`} />
    </svg>
  ) : (
    // The same break as on the tile in the scene.
    <b>{item.mark ?? (item.name.length > 6 ? `${item.name.slice(0, 4)}\u200b${item.name.slice(4)}` : item.name)}</b>
  );

/** The desk without WebGL, on plain elements. Pick a tile up, throw it, knock the others out of the way. They all go back to their places. */
function Table({ items, onPick }: { items: Tool[]; onPick: (index: number) => void }) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const table = list.current!;
    if (window.matchMedia(REDUCED).matches) return;
    const chips = [...table.querySelectorAll<HTMLElement>(".piece")];
    let bodies: Body[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let left = 0;
    let rough = 0;
    let held: { body: Body; id: number; dx: number; dy: number; flick: Flick; moved: boolean } | null = null;

    // Offsets don’t count transforms, so a chip in the air still knows where it lives.
    const measure = () => {
      width = table.clientWidth;
      height = table.clientHeight;
      bodies = chips.map((el, i) => {
        const old = bodies[i];
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        return { el, hx: el.offsetLeft + w / 2, hy: el.offsetTop + h / 2, w, h, x: old?.x ?? 0, y: old?.y ?? 0, vx: old?.vx ?? 0, vy: old?.vy ?? 0, turn: old?.turn ?? 0, spin: old?.spin ?? 0, mass: w > h * 1.4 ? 2.4 : 1 };
      });
    };

    const collide = (a: Body, b: Body) => {
      const dx = b.hx + b.x - a.hx - a.x;
      const dy = b.hy + b.y - a.hy - a.y;
      const ox = (a.w + b.w) / 2 - Math.abs(dx);
      const oy = (a.h + b.h) / 2 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) return;
      const nx = ox < oy ? Math.sign(dx) || 1 : 0;
      const ny = nx ? 0 : Math.sign(dy) || 1;
      const deep = nx ? ox : oy;
      // A chip in the hand moves the others and isn’t moved by them.
      const wa = held?.body === a ? 0 : 1 / a.mass;
      const wb = held?.body === b ? 0 : 1 / b.mass;
      const sum = wa + wb;
      if (!sum) return;
      const push = (deep * 0.42 * rough) / sum;
      a.x -= nx * push * wa;
      a.y -= ny * push * wa;
      b.x += nx * push * wb;
      b.y += ny * push * wb;
      const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (closing >= 0) return;
      const hit = (-1.35 * closing * rough) / sum;
      a.vx -= nx * hit * wa;
      a.vy -= ny * hit * wa;
      b.vx += nx * hit * wb;
      b.vy += ny * hit * wb;
      // Off-centre knocks make it turn.
      if (closing < -260) sfx.tick(Math.min(1, -closing / 1800));
      const twist = (nx ? dy : -dx) * hit * 0.006;
      a.spin -= twist * wa;
      b.spin += twist * wb;
    };

    const run = (ms: number) => {
      left = Math.min(left + (last ? (ms - last) / 1000 : 1 / 60), 0.05);
      last = ms;
      for (; left >= STEP; left -= STEP) {
        for (const b of bodies) {
          if (held?.body !== b) {
            b.vx += (-b.x * PULL - b.vx * DRAG) * STEP;
            b.vy += (-b.y * PULL - b.vy * DRAG) * STEP;
            b.x += b.vx * STEP;
            b.y += b.vy * STEP;
            // The edges of the table.
            const cx = b.hx + b.x;
            const cy = b.hy + b.y;
            if (cx < b.w / 2 || cx > width - b.w / 2) {
              b.x = (cx < b.w / 2 ? b.w / 2 : width - b.w / 2) - b.hx;
              b.vx *= -0.55;
            }
            if (cy < b.h / 2 || cy > height - b.h / 2) {
              b.y = (cy < b.h / 2 ? b.h / 2 : height - b.h / 2) - b.hy;
              b.vy *= -0.55;
            }
          }
          b.spin += (-b.turn * 90 - b.spin * 9) * STEP;
          b.turn += b.spin * STEP;
        }
        rough = held?.moved ? 1 : Math.max(0, rough - STEP / ROUGH);
        if (rough) for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) collide(bodies[i]!, bodies[j]!);
      }
      let busy = Boolean(held);
      for (const b of bodies) {
        const still = Math.abs(b.x) < 0.2 && Math.abs(b.y) < 0.2 && Math.abs(b.vx) + Math.abs(b.vy) < 6 && Math.abs(b.turn) < 0.1 && Math.abs(b.spin) < 2;
        if (still && held?.body !== b) {
          if (b.el.style.transform) b.el.style.transform = "";
          b.x = b.y = b.vx = b.vy = b.turn = b.spin = 0;
        } else {
          busy = true;
          b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.turn.toFixed(2)}deg)`;
        }
      }
      if (busy) frame = requestAnimationFrame(run);
      else frame = last = left = 0;
    };
    const wake = () => void (frame ||= requestAnimationFrame(run));

    const down = (event: PointerEvent) => {
      const chip = (event.target as Element).closest<HTMLElement>(".piece");
      if (!chip || held || !event.isPrimary || event.button) return;
      const body = bodies[chips.indexOf(chip)]!;
      held = { body, id: event.pointerId, dx: event.clientX - body.x, dy: event.clientY - body.y, flick: new Flick(), moved: false };
      held.flick.add(event);
      chip.dataset.held = "";
      onPick(chips.indexOf(chip));
    };
    const move = (event: PointerEvent) => {
      if (!held || event.pointerId !== held.id) return;
      const { body, flick } = held;
      flick.add(event);
      const x = event.clientX - held.dx;
      const y = event.clientY - held.dy;
      if (!held.moved) {
        if (Math.hypot(x - body.x, y - body.y) < 4) return;
        held.moved = true;
        body.el.setPointerCapture(held.id);
        tick();
        sfx.grab();
      }
      body.spin += (x - body.x) * 0.9;
      body.vx = (x - body.x) * 60;
      body.vy = (y - body.y) * 60;
      body.x = x;
      body.y = y;
      wake();
    };
    const up = (event: PointerEvent) => {
      if (!held || event.pointerId !== held.id) return;
      const { body, flick, moved } = held;
      held = null;
      delete body.el.dataset.held;
      flick.add(event);
      const speed = moved ? flick.speed(event.timeStamp) : { x: 0, y: -260 };
      const most = 3200;
      body.vx = Math.max(-most, Math.min(most, speed.x * 1.15));
      body.vy = Math.max(-most, Math.min(most, speed.y * 1.15));
      body.spin += body.vx * 0.05;
      if (Math.hypot(body.vx, body.vy) > 900) sfx.throw();
      else sfx.drop();
      wake();
    };
    // The page took the finger for scrolling.
    const lose = (event: PointerEvent) => {
      if (!held || event.pointerId !== held.id) return;
      delete held.body.el.dataset.held;
      held = null;
      wake();
    };

    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(table);
    table.addEventListener("pointerdown", down);
    table.addEventListener("pointermove", move);
    table.addEventListener("pointerup", up);
    table.addEventListener("pointercancel", lose);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      table.removeEventListener("pointerdown", down);
      table.removeEventListener("pointermove", move);
      table.removeEventListener("pointerup", up);
      table.removeEventListener("pointercancel", lose);
      for (const el of chips) el.style.transform = "";
    };
  }, [onPick]);

  return (
    <div ref={list} className="bench" aria-hidden="true">
      {items.map((item, i) => (
        <span key={item.name} className="piece" data-thing={item.thing} style={{ "--face": item.face, "--ink": item.ink } as CSSProperties}>
          <Chip item={item} />
        </span>
      ))}
    </div>
  );
}

/**
 * The desk at the top of the page, seen from above. The tiles lie around the title. Tap one and the line underneath
 * says what it is for; the list further down says the same for everyone who can’t see or reach them.
 */
export function Bench({ items, hint, tidy }: { items: Tool[]; hint: Both; tidy: Both }) {
  const say = useSay();
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const engine = useRef<Desk | null>(null);
  const [state, setState] = useState<"" | "ready" | "plain">("");
  const [shown, setShown] = useState<number | null>(null);
  const [messy, setMessy] = useState(false);
  const pick = useCallback((index: number) => setShown(index), []);

  useEffect(() => {
    let gone = false;
    const head = root.current!.closest("header")!;
    // A new one every time: a canvas gives out only one context, and this effect can run twice.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    top.current!.append(canvas);
    void hold(
      import("./studio/desk")
        .then(({ mountDesk }) => {
          if (gone) return null;
          return mountDesk({
            canvas,
            pin: head,
            words: { title: head.querySelector("h1")!, lead: head.querySelector<HTMLElement>(".lead")! },
            foot: foot.current!,
            pieces: items,
            still: window.matchMedia(REDUCED).matches,
            onPick: pick,
            onMess: setMessy,
          });
        })
        .then((made) => {
          if (gone || !made) return made?.destroy();
          engine.current = made;
          setState("ready");
        })
        .catch((error: unknown) => {
          console.info("The desk is drawn flat on this device.", error);
          if (!gone) setState("plain");
        }),
    );
    return () => {
      gone = true;
      engine.current?.destroy();
      engine.current = null;
      canvas.remove();
    };
  }, [items, pick]);

  const tool = shown === null ? null : items[shown]!;
  return (
    <div ref={root} className="desk" data-state={state || undefined}>
      <div ref={top} className="desk-top" />
      {state === "plain" ? <Table items={items} onPick={pick} /> : null}
      <div ref={foot} className="desk-foot wrap">
        <p aria-hidden="true">
          {tool ? (
            <span key={tool.name}>
              <strong>{tool.name}</strong> {say(tool.use)}
            </span>
          ) : (
            say(hint)
          )}
        </p>
        <button
          type="button"
          className="btn btn-key"
          data-on={messy || undefined}
          tabIndex={messy ? 0 : -1}
          onClick={() => {
            engine.current?.tidy();
            sfx.slide(-1);
          }}
        >
          <T v={tidy} />
        </button>
      </div>
    </div>
  );
}
