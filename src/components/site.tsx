"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import type { Both, Lang } from "@/content/both";
import { inLang, pathFor, type Place } from "@/lib/routes";
import { resumeSound } from "@/lib/sound";
import { Arrivals } from "./arrivals";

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

type GoProps = Omit<ComponentProps<typeof Link>, "href"> & { to: Place; slug?: string; hash?: string };
export function Go({ to, slug, hash = "", onClick, ...rest }: GoProps) {
  const { lang } = useSite();
  return (
    <Link
      href={pathFor(to, lang, slug) + hash}
      {...rest}
      // Opening one project carries its name over to the next page. The mark tells the stylesheet which name.
      transitionTypes={[slug ? "into" : "across"]}
      onClick={(event) => {
        document.querySelectorAll("[data-going]").forEach((el) => el.removeAttribute("data-going"));
        event.currentTarget.toggleAttribute("data-going", Boolean(slug));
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
