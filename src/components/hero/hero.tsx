"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { HeroCard, HeroEngine } from "./engine";
import "./hero.css";

type Props = { cards: (HeroCard & { kind: string; alt: string })[]; children: React.ReactNode };

const span = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));

/**
 * The markup is a readable headline and a grid of links. When motion is allowed
 * and WebGL starts, the engine draws the same cards on a ribbon and lands them
 * on top of those links.
 */
export function Hero({ cards, children }: Props) {
  const router = useRouter();
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLUListElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current!;
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const label = labelRef.current!;
    const items = [...sheetRef.current!.querySelectorAll<HTMLElement>("li")];
    const slots = items.map((item) => item.querySelector<HTMLElement>("[data-slot]")!);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let engine: HeroEngine | null = null;
    let cancelled = false;

    const stop = () => {
      engine?.destroy();
      engine = null;
    };
    const fail = () => {
      stop();
      track.dataset.engine = "off";
    };

    async function start() {
      if (still.matches) return fail();
      try {
        const { mountHero } = await import("./engine");
        await document.fonts.ready;
        if (cancelled || still.matches) return;
        // Browsers without the live styles hide the canvas, so there is nothing to draw on.
        if (getComputedStyle(canvas).display === "none") return fail();
        track.dataset.engine = "on";
        engine = mountHero({
          canvas,
          stage,
          track,
          slots,
          cards,
          onFrame(p) {
            stage.style.setProperty("--run", String(span(p, 0.02, 0.42)));
            stage.style.setProperty("--intro", String(1 - span(p, 0.01, 0.09)));
            stage.dataset.act = p < 0.1 ? "open" : p < 0.64 ? "ribbon" : "sheet";
          },
          onLand: (i, landed) => items[i]?.toggleAttribute("data-landed", landed),
          onPoint(i, x, y) {
            label.toggleAttribute("data-on", i !== null);
            if (i !== null) label.textContent = stage.dataset.act === "sheet" ? "Open case study" : (cards[i]?.title ?? "");
            label.style.transform = `translate3d(${x + 18}px, ${y + 20}px, 0)`;
            stage.style.cursor = i === null ? "" : "pointer";
          },
          onOpen: (i) => router.push(`/work/${cards[i]!.slug}`),
          onFail: fail,
        });
      } catch {
        if (!cancelled) fail();
      }
    }

    const restart = () => {
      stop();
      delete track.dataset.engine;
      void start();
    };
    void start();
    still.addEventListener("change", restart);
    return () => {
      cancelled = true;
      still.removeEventListener("change", restart);
      stop();
    };
  }, [cards, router]);

  /** Keyboard users land on the contact sheet instead of an invisible link. */
  const showSheet = () => {
    const track = trackRef.current!;
    if (track.dataset.engine !== "on" || stageRef.current!.dataset.act === "sheet") return;
    window.scrollTo({ top: track.offsetTop + track.offsetHeight - window.innerHeight, behavior: "instant" });
  };

  return (
    <section ref={trackRef} className="hero" aria-label="Introduction and projects">
      <div ref={stageRef} className="hero-stage on-backdrop" data-act="open">
        {children}
        <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
        <div className="hero-sheet wrap">
          <h2 className="display hero-sheet-title">Eight projects, first semester</h2>
          <ul ref={sheetRef} className="hero-grid" onFocus={showSheet}>
            {cards.map((card) => (
              <li key={card.slug}>
                <Link href={`/work/${card.slug}`} className="hero-card">
                  <span data-slot className="hero-slot">
                    <Image src={card.poster} alt={card.alt} fill sizes="(max-width: 760px) 46vw, 23vw" />
                  </span>
                  <span className="hero-caption">
                    <span className="hero-caption-title">{card.title}</span>
                    <span className="hero-caption-kind">{card.kind}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div ref={labelRef} className="hero-label" aria-hidden="true" />
      </div>
    </section>
  );
}
