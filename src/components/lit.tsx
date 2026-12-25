"use client";

import { useEffect, useRef, type ComponentProps, type CSSProperties, type ElementType, type ReactNode, type RefObject } from "react";
import { feels, springs } from "@/lib/spring";
import { toneStyle } from "@/lib/tones";
import { REDUCED } from "@/lib/use-media";

type LitProps = { tone: string; as?: ElementType; lamp?: [x: string, y: string]; children: ReactNode } & Omit<ComponentProps<"section">, "ref">;

/** A band of the page that stands in its own light. The look is in lit.css. */
export const Lit = ({ tone, as: Tag = "section", lamp, className = "", style, children, ...rest }: LitProps) => (
  <Tag className={`lit ${className}`} style={{ ...toneStyle(tone), ...(lamp ? { "--lx": lamp[0], "--ly": lamp[1] } : null), ...style } as CSSProperties} {...rest}>
    {children}
  </Tag>
);

/** Leans a block towards the mouse and slides the lamp’s reflection over it. Fingers don’t hover, so phones skip it. */
export function useTilt<E extends HTMLElement>(ref: RefObject<E | null>, reach = 5) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia(REDUCED).matches) return;
    const s = springs({ x: [0, feels.tilt], y: [0, feels.tilt] }, ({ x, y }) => {
      el.style.setProperty("--ty", (x * reach).toFixed(3));
      el.style.setProperty("--tx", (-y * reach).toFixed(3));
      el.style.setProperty("--gx", (x * -34).toFixed(2));
      el.style.setProperty("--gy", (y * -34).toFixed(2));
    });
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      s.to({ x: ((e.clientX - box.left) / box.width) * 2 - 1, y: ((e.clientY - box.top) / box.height) * 2 - 1 });
    };
    const leave = () => s.to({ x: 0, y: 0 });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      s.stop();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref, reach]);
}

/** Anything flat and real, mounted behind acrylic. */
export function Block({ tilt = 5, className = "", children, ...rest }: { tilt?: number; children: ReactNode } & Omit<ComponentProps<"div">, "ref">) {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref, tilt);
  return (
    <div ref={ref} className={`block tilt ${className}`} {...rest}>
      {children}
    </div>
  );
}
