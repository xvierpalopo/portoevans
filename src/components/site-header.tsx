"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { site } from "@/content/site";

/** Fixed, and out of the way while you scroll down. It comes back as soon as you scroll up. */
export function SiteHeader() {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      header.current?.toggleAttribute("data-hidden", y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => menu.current?.hidePopover();

  return (
    <>
      <header ref={header} className="site-header">
        <div className="wrap flex h-[var(--header)] items-center justify-between gap-6">
          <Link href="/" className="-my-2 py-2 text-lg font-semibold tracking-[-0.02em]">
            {site.name}
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-8">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="nav-link" aria-current={pathname === item.href ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button type="button" popoverTarget="site-menu" className="-mr-3 min-h-12 px-3 font-semibold md:hidden">
            Menu
          </button>
        </div>
      </header>

      <nav ref={menu} id="site-menu" popover="auto" aria-label="Menu" className="site-menu on-ink">
        <ul>
          {site.nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} onClick={close} className="t-2" aria-current={pathname === item.href ? "page" : undefined}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <a href={`mailto:${site.email}`} className="!flex !min-h-12 !border-0 btn btn-butter">
            Email me
          </a>
          <button type="button" onClick={close} className="btn btn-line">
            Close
          </button>
        </div>
      </nav>
    </>
  );
}
