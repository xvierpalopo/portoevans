"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loop } from "@/components/loop";
import { PHONE, REDUCED, useMedia } from "@/lib/use-media";
import type { HeroCard, HeroEngine } from "./engine";
import "./hero.css";

type Props = { cards: (HeroCard & { kind: string; alt: string })[]; children: React.ReactNode };

const span = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));

/**
 * One list of links, three ways to show it. Phones get a swipeable deck and never
 * download Three.js. Larger screens get a ribbon that lands on a grid of the same
 * links. Reduced motion and missing WebGL get the grid on its own.
 */
export function Hero({ cards, children }: Props) {
  const router = useRouter();
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLUListElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const phone = useMedia(PHONE);
  const reduced = useMedia(REDUCED);
  const [front, setFront] = useState(0);

  useEffect(() => {
    // Read the queries here as well: during hydration the hook still says false.
    if (window.matchMedia(PHONE).matches || window.matchMedia(REDUCED).matches) return;
    const track = trackRef.current!;
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const label = labelRef.current!;
    const items = [...sheetRef.current!.querySelectorAll<HTMLElement>("li")];
    const slots = items.map((item) => item.querySelector<HTMLElement>("[data-slot]")!);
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
      try {
        const { mountHero } = await import("./engine");
        await document.fonts.ready;
        if (cancelled) return;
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

    void start();
    return () => {
      cancelled = true;
      stop();
      delete track.dataset.engine;
    };
  }, [cards, router, phone, reduced]);

  /** On a phone the card in the middle of the deck is the one that plays. */
  useEffect(() => {
    if (!phone) return;
    const deck = sheetRef.current!;
    const items = [...deck.children];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setFront(items.indexOf(entry.target));
      },
      { root: deck, threshold: 0.7 },
    );
    for (const item of items) io.observe(item);
    return () => io.disconnect();
  }, [phone]);

  const turn = (step: number) => {
    const deck = sheetRef.current!;
    const next = deck.children[Math.min(cards.length - 1, Math.max(0, front + step))] as HTMLElement;
    deck.scrollTo({ left: next.offsetLeft - deck.offsetLeft, behavior: reduced ? "instant" : "smooth" });
  };

  /** Keyboard users land on the contact sheet instead of an invisible link. */
  const showSheet = () => {
    const track = trackRef.current!;
    if (track.dataset.engine !== "on" || stageRef.current!.dataset.act === "sheet") return;
    window.scrollTo({ top: track.offsetTop + track.offsetHeight - window.innerHeight, behavior: "instant" });
  };

  return (
    <section ref={trackRef} className="hero" aria-label="Introduction and projects">
      <div ref={stageRef} className="hero-stage on-paper" data-act="open">
        {children}
        <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
        <div className="hero-sheet wrap">
          <h2 className="t-2 hero-sheet-title">Eight projects, first semester</h2>
          <ul ref={sheetRef} className="hero-grid" onFocus={showSheet}>
            {cards.map((card, i) => (
              <li key={card.slug}>
                <Link href={`/work/${card.slug}`} className="hero-card">
                  <span data-slot className="hero-slot">
                    <Image src={card.poster} alt={card.alt} fill sizes="(max-width: 760px) 84vw, 23vw" preload={i === 0} />
                    {phone && card.video && Math.abs(i - front) < 2 ? (
                      <Loop src={card.video} poster={card.poster} play={i === front} />
                    ) : null}
                  </span>
                  <span className="hero-caption">
                    <span className="font-semibold">{card.title}</span>
                    <span className="quiet">{card.kind}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="hero-deck">
            <p  aria-live="polite">
              {front + 1} of {cards.length}
            </p>
            <div className="flex gap-2">
              {[-1, 1].map((step) => (
                <button
                  key={step}
                  type="button"
                  className="chip"
                  aria-label={step < 0 ? "Previous project" : "Next project"}
                  disabled={step < 0 ? front === 0 : front === cards.length - 1}
                  onClick={() => turn(step)}
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d={step < 0 ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div ref={labelRef} className="hero-label" aria-hidden="true" />
      </div>
    </section>
  );
}
