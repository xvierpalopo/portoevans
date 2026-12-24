"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import type { Both, Lang } from "@/content/both";
import { inLang, pathFor, places, type Place } from "@/lib/routes";
import { resumeSound } from "@/lib/sound";
import { Arrivals } from "./arrivals";
import { sfx } from "./head/sfx";
import { Scrub } from "./scrub";

type Words = { menu: Both; close: Both; outside: Both; play: Both; pause: Both; sound: { on: Both; off: Both } };
type Site = { lang: Lang; swap: () => void; nav: { to: Place; label: Both }[]; links: { label: string; href: string }[]; email: string; words: Words };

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
export function SiteProvider({ first, children, ...rest }: Omit<Site, "lang" | "swap"> & { first: Lang; children: ReactNode }) {
  const [lang, setLang] = useState(first);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => resumeSound(".bar-sound"), []);
  const { nav, links, email, words } = rest;
  const value = useMemo<Site>(
    () => ({
      lang,
      nav,
      links,
      email,
      words,
      swap() {
        const next = lang === "id" ? "en" : "id";
        window.history.replaceState(null, "", inLang(window.location.pathname, next) + window.location.hash);
        setLang(next);
      },
    }),
    [lang, nav, links, email, words],
  );
  return (
    <Context value={value}>
      {children}
      <Arrivals />
      <Scrub />
    </Context>
  );
}

/** One string, in both languages. */
export const T = ({ v }: { v: Both }) => whole(useSay()(v));

/** Keeps the tab title in the visitor’s language after a switch. */
export function Title({ v }: { v: Both }) {
  const title = useSay()(v);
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
  // A project that is still small inside its device: the whole device screen, not just the demo on it.
  const device = link.closest(".dive")?.querySelector(".dive-in")?.getBoundingClientRect();
  const small = device && device.width < W * 0.96 ? device : null;
  const box = small ?? (screen ?? link).getBoundingClientRect();
  let { x, y, w, h } = spot ?? { x: box.x, y: box.y, w: box.width, h: small ? (small.width * H) / W : box.height };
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
  const { lang } = useSite();
  const pathname = usePathname();
  const way = heading(pathname, to, slug);
  return (
    <Link
      href={pathFor(to, lang, slug) + hash}
      {...rest}
      transitionTypes={[way]}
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
