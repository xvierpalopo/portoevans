"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

/**
 * The menu is Lumi Lite’s notch. It hangs from the top edge on a computer and sits at the bottom of a
 * phone, under the thumb. Folded, it shows two eyes and the section you are in. It also runs the house
 * lights: a section marked data-lights="down" dims the page around it.
 */
export function Notch() {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [folded, setFolded] = useState(false);
  const page = site.nav.find((item) => item.href === pathname)?.label ?? (pathname === "/" ? site.name : "Work");
  const [section, setSection] = useState<{ path: string; label: string } | null>(null);
  const label = section?.path === pathname ? section.label : page;

  useEffect(() => {
    const lights = document.documentElement.dataset;
    const crossing = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) crossing.add(target);
          else crossing.delete(target);
        }
        const current = [...crossing].at(-1) as HTMLElement | undefined;
        setSection(current?.dataset.notch ? { path: pathname, label: current.dataset.notch } : null);
        lights.lights = current?.dataset.lights ?? "up";
      },
      // One line across the middle of the screen decides.
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const el of document.querySelectorAll("[data-notch], [data-lights='down']")) io.observe(el);
    return () => {
      io.disconnect();
      delete lights.lights;
    };
  }, [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    let rest = 0;
    const look = (x: number, y: number) => {
      root.current?.style.setProperty("--look-x", `${x}px`);
      root.current?.style.setProperty("--look-y", `${y}px`);
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setFolded(y > last && y > 160);
      setOpen(false);
      look(0, y > last ? 3 : -3);
      last = y;
      window.clearTimeout(rest);
      rest = window.setTimeout(() => look(0, 0), 500);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      look((event.clientX / window.innerWidth - 0.5) * 7, Math.min(3, event.clientY / 120));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.clearTimeout(rest);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      root.current?.querySelector<HTMLElement>(".notch-bar")?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={root} className="notch" data-open={open || undefined} data-folded={folded || undefined}>
      <div id="notch-menu" className="notch-menu">
        <Link href="/" onClick={close} className="notch-name">
          {site.name}
        </Link>{" "}
        <nav aria-label="Main">
          <ul>
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={close} aria-current={pathname === item.href ? "page" : undefined}>
                  {item.label}
                </Link>{" "}
              </li>
            ))}
          </ul>
        </nav>
        <a href={`mailto:${site.email}`} onClick={close} className="notch-mail">
          Email me
        </a>
      </div>
      <button type="button" className="notch-bar" aria-expanded={open} aria-controls="notch-menu" onClick={() => setOpen(!open)}>
        <span className="notch-eyes" aria-hidden="true">
          <i />
          <i />
        </span>
        <span className="sr-only">Menu, now at </span>
        <span className="notch-label">{label}</span>
        <svg viewBox="0 0 24 24" className="notch-mark" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M5 9h14" />
          <path d="M5 15h14" />
        </svg>
      </button>
    </header>
  );
}
