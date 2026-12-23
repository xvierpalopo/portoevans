"use client";

import Link from "next/link";
import { useRef } from "react";
import { site } from "@/content/site";

/** Sits on top of the first section of a page and inherits its text colour. */
export function SiteHeader() {
  const menu = useRef<HTMLElement>(null);

  return (
    <header className="wrap relative z-20 flex h-[76px] items-center justify-between gap-6">
      <Link href="/" className="text-lg font-bold [font-stretch:112%]">
        {site.name}
      </Link>

      <nav aria-label="Main" className="hidden md:block">
        <ul className="flex gap-8">
          {site.nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="nav-link py-3">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <button type="button" popoverTarget="site-menu" className="-mr-3 px-3 py-3 font-semibold md:hidden">
        Menu
      </button>
      <nav
        ref={menu}
        id="site-menu"
        popover="auto"
        aria-label="Menu"
        className="site-menu on-backdrop"
      >
        <ul>
          {site.nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} onClick={() => menu.current?.hidePopover()} className="display block py-3 text-5xl">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <button type="button" popoverTarget="site-menu" popoverTargetAction="hide" className="btn btn-butter">
          Close
        </button>
      </nav>
    </header>
  );
}
