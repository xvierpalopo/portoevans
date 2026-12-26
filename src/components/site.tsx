"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import type { Both, Lang } from "@/content/both";
import { flushSync } from "react-dom";
import { inLang, pathFor, places, type Place } from "@/lib/routes";
import { arrived } from "@/lib/ready";
import { REDUCED } from "@/lib/use-media";
import { Arrivals } from "./arrivals";
import { Curtain, Waiting } from "./curtain";
import { sfx } from "./head/sfx";
import { Scrub } from "./scrub";

type Trouble = { tab: Both; title: Both; text: Both };
type Words = Record<"ask" | "withSong" | "noSong" | "menu" | "close" | "outside" | "play" | "pause" | "wait" | "slow" | "retry" | "back", Both> & { missing: Trouble; broken: Trouble; sound: { on: Both; off: Both } };
type Site = { lang: Lang; home: Lang; swap: (from?: HTMLElement) => void; leave: () => void; nav: { to: Place; label: Both }[]; links: { label: string; href: string }[]; email: string; words: Words };

const Context = createContext<Site | null>(null);
export const useSite = () => useContext(Context)!;
/** Picks the visitor’s language out of a pair. */
export const useSay = () => {
  const { lang } = useSite();
  return <V,>(pair: { id: V; en: V }) => pair[lang];
};

/** Keeps “sama-sama” on one line: a repeated word gets a hyphen that does not break. */
const whole = (text: string) => text.replace(/(?<!\p{L})(\p{L}{2,})-(?=\1)/giu, "$1\u2011");

/** Holds the language. Switching swaps the words in place and rewrites the address, without a reload. */
export function SiteProvider({ first, lost, children, ...rest }: Omit<Site, "lang" | "home" | "swap" | "leave"> & { first: Lang; lost?: boolean; children: ReactNode }) {
  const [lang, setLang] = useState(first);
  // One document answers for every missing address, so only the address can say which language was meant.
  useLayoutEffect(() => {
    if (lost && /^\/en(\/|$)/.test(window.location.pathname)) setLang("en");
  }, [lost]);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const pathname = usePathname();
  // Whoever arrives at the game is asked one question there. The song would be a second one, and the game has its own music.
  const [ask] = useState(!lost && pathname !== pathFor("arena", first));
  // After a switch the visitor stays in the document they arrived in, so a page can come in under its other address.
  useLayoutEffect(() => {
    const other = lang === "id" ? "en" : "id";
    const want = inLang(pathname, lang);
    if (want !== pathname && inLang(pathname, other) === pathname) window.history.replaceState(null, "", want + window.location.hash);
  }, [pathname, lang]);
  /** The page someone is trying to leave, once that takes long enough to notice. */
  const [leaving, setLeaving] = useState<string | null>(null);
  const late = useRef<ReturnType<typeof setTimeout>>(undefined);
  useLayoutEffect(() => {
    setLeaving(null);
    return () => clearTimeout(late.current);
  }, [pathname]);
  const leave = useCallback(() => {
    clearTimeout(late.current);
    late.current = setTimeout(() => setLeaving(pathname), 350);
  }, [pathname]);
  const { nav, links, email, words } = rest;
  const value = useMemo<Site>(
    () => ({
      lang,
      home: first,
      nav,
      links,
      email,
      words,
      leave,
      swap(from) {
        const next = lang === "id" ? "en" : "id";
        const turn = () => {
          window.history.replaceState(null, "", inLang(window.location.pathname, next) + window.location.hash);
          setLang(next);
        };
        // An open menu lies above everything a transition can show, so there the words simply change.
        if (!document.startViewTransition || window.matchMedia(REDUCED).matches || document.querySelector("dialog[open]")) return turn();
        const box = from?.getBoundingClientRect();
        if (box) {
          document.documentElement.style.setProperty("--lang-x", `${box.x + box.width / 2}px`);
          document.documentElement.style.setProperty("--lang-y", `${box.y + box.height / 2}px`);
        }
        const update = () => flushSync(turn);
        try {
          document.startViewTransition({ update, types: ["lang"] });
        } catch {
          // Older browsers take only the function.
          document.startViewTransition(update);
        }
      },
    }),
    [lang, first, nav, links, email, words, leave],
  );
  return (
    <Context value={value}>
      {children}
      <Arrivals />
      <Scrub />
      <Curtain ask={ask} />
      {leaving === pathname ? <Waiting /> : null}
    </Context>
  );
}

/** One string, in both languages. */
export const T = ({ v }: { v: Both }) => whole(useSay()(v));

/** Keeps the tab title in the visitor’s language after a switch, and tells the loading screen that a page is here. */
export function Title({ v }: { v: Both }) {
  const title = useSay()(v);
  useEffect(arrived, []);
  useEffect(() => {
    document.title = title;
  }, [title]);
  return null;
}

type Spot = { x: number; y: number; w: number; h: number };
type GoProps = Omit<ComponentProps<typeof Link>, "href"> & {
  to: Place;
  slug?: string;
  hash?: string;
  /** Where the camera should go in, when the thing being opened isn’t an element on the page. */
  spot?: () => Spot | null | undefined;
};
/** Which way the camera moves: into a screen, back out of it, or sideways to the next page. */
function heading(pathname: string, to: Place, slug?: string) {
  if (slug) return "into";
  const path = inLang(pathname, "id");
  if (path.startsWith(`${pathFor("work", "id")}/`) && (to === "work" || to === "home")) return "out";
  return places.indexOf(to) >= places.findLastIndex((place) => path.startsWith(pathFor(place, "id"))) ? "right" : "left";
}

/** Tells the stylesheet where the screen is that the camera flies into. The next page starts exactly there. */
function aim(link: HTMLElement, spot?: Spot | null) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const screen = link.querySelector("[data-screen]") ?? link.closest("section, li")?.querySelector("[data-screen]");
  const box = (screen ?? link).getBoundingClientRect();
  let { x, y, w, h } = spot ?? { x: box.x, y: box.y, w: box.width, h: box.height };
  // Only the part that can be seen, and never a sliver.
  const left = Math.max(0, x);
  const top = Math.max(0, y);
  w = Math.min(W, x + w) - left;
  h = Math.min(H, y + h) - top;
  if (w < 60 || h < 40) [x, y, w, h] = [W * 0.2, H * 0.2, W * 0.6, H * 0.6];
  else [x, y] = [left, top];
  const s = Math.max(w / W, h / H);
  const set = (name: string, value: string) => document.documentElement.style.setProperty(name, value);
  const px = (value: number) => `${value.toFixed(1)}px`;
  set("--zs", s.toFixed(4));
  set("--zo", (1 / s).toFixed(4));
  set("--zx", px(x + w / 2 - W / 2));
  set("--zy", px(y + h / 2 - H / 2));
  set("--zox", px(-(x + w / 2 - W / 2) / s));
  set("--zoy", px(-(y + h / 2 - H / 2) / s));
  set("--zcx", px((W - w / s) / 2));
  set("--zcy", px((H - h / s) / 2));
  set("--zr", px(18 / s));
}

export function Go({ to, slug, hash = "", spot, onClick, ...rest }: GoProps) {
  const { lang, home, leave } = useSite();
  const pathname = usePathname();
  const router = useRouter();
  const way = heading(pathname, to, slug);
  /*
   * Each language has its own document, and Next loads a new one when a link crosses over. Every page holds both
   * languages, so after a switch the link opens the same page on this side instead, and SiteProvider fixes the address.
   */
  const near = lang === home ? null : pathFor(to, home, slug) + hash;
  useEffect(() => {
    if (near) router.prefetch(near);
  }, [near, router]);
  return (
    <Link
      href={pathFor(to, lang, slug) + hash}
      {...rest}
      transitionTypes={[way]}
      prefetch={near ? false : undefined}
      onNavigate={(event) => {
        if (inLang(pathname, lang) !== pathFor(to, lang, slug)) leave();
        if (!near) return;
        event.preventDefault();
        router.push(near, { transitionTypes: [way] });
      }}
      onClick={(event) => {
        if (slug) aim(event.currentTarget, spot?.());
        if (way === "into") sfx.enter();
        else if (way === "out") sfx.leave();
        else sfx.slide(way === "right" ? 1 : -1);
        onClick?.(event);
      }}
    />
  );
}

/** A link that leaves this site. */
export function Out({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const { words } = useSite();
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="sr-only">
        {" "}
        (<T v={words.outside} />)
      </span>
    </a>
  );
}
