"use client";

import { useEffect, useState } from "react";
import { toneStyle } from "@/lib/tones";
import "./globals.css";
import "./pages.css";
import "./lit.css";

/** The last net, for when the frame around every page is what broke. It leans on nothing but the stylesheet. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const [en, setEn] = useState(false);
  useEffect(() => {
    console.error(error);
    setEn(/^\/en(\/|$)/.test(window.location.pathname));
  }, [error]);
  return (
    <html lang={en ? "en" : "id"}>
      <body>
        <title>{en ? "Something broke, Evans Kano" : "Ada yang rusak, Evans Kano"}</title>
        <main className="lost lit" style={toneStyle("home")}>
          <div className="wrap foot-grid">
            <h1 className="h0">{en ? "Something fell out of my head" : "Ada yang jatuh dari kepala saya"}</h1>
            <div className="foot-say">
              <p className="lead">{en ? "The site didn’t load. Try once more." : "Situsnya gagal dimuat. Coba sekali lagi."}</p>
              <div className="row">
                <button type="button" className="btn" onClick={retry}>
                  {en ? "Try again" : "Coba lagi"}
                </button>
                {/* A full load on purpose: the router may be part of what broke. */}
                <a className="btn btn-line" href={en ? "/en" : "/"}>
                  {en ? "Go home" : "Ke depan"}
                </a>
              </div>
            </div>
            <div className="foot-links">
              <span className="foot-guest" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/cast/vanvan-oops.svg" alt="" width={388} height={907} />
              </span>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
