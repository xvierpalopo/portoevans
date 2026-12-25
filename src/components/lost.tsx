"use client";

import Image from "next/image";
import { useEffect } from "react";
import type { Both } from "@/content/both";
import { Bar } from "./bar";
import { Lit } from "./lit";
import { Go, T, Title, useSite } from "./site";

type Props = { tab: Both; title: Both; text: Both; mood: "hmm" | "oops"; retry?: () => void };

/** A page that isn’t there or didn’t work. Built like the footer, with him standing on the same line. */
function Lost({ tab, title, text, mood, retry }: Props) {
  const { nav, words } = useSite();
  return (
    <>
      <Title v={tab} />
      <Lit as="main" tone="home" className="lost">
        <Bar />
        <div className="wrap foot-grid">
          <h1 className="h0">
            <T v={title} />
          </h1>
          <div className="foot-say">
            <p className="lead">
              <T v={text} />
            </p>
            <div className="row">
              {retry ? (
                <button type="button" className="btn" onClick={retry}>
                  <T v={words.retry} />
                </button>
              ) : null}
              <Go className={retry ? "btn btn-line" : "btn"} to="home">
                <T v={words.back} />
              </Go>
            </div>
          </div>
          <nav className="foot-links" aria-label="Footer">
            <span className="foot-guest" aria-hidden="true">
              <Image src={`/assets/cast/vanvan-${mood}.svg`} alt="" width={388} height={907} loading="eager" unoptimized />
            </span>
            {nav.map(({ to, label }) => (
              <Go key={to} to={to}>
                <T v={label} />
              </Go>
            ))}
          </nav>
        </div>
      </Lit>
    </>
  );
}

export function Missing() {
  const { words } = useSite();
  return <Lost {...words.missing} mood="hmm" />;
}

export function Broken({ error, retry }: { error: unknown; retry: () => void }) {
  const { words } = useSite();
  useEffect(() => console.error(error), [error]);
  return <Lost {...words.broken} mood="oops" retry={retry} />;
}
