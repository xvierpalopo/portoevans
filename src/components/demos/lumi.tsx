"use client";

import { useEffect, useRef, useState } from "react";
import { T, useSay } from "@/components/site";
import type { lumi } from "@/content/demos";

const cloud = "M7 17.5a4 4 0 0 1-.4-8 5.6 5.6 0 0 1 10.7-1.2A4.6 4.6 0 0 1 17 17.5Z";
const sky = {
  sun: <circle cx="12" cy="12" r="5" fill="#ffcf33" />,
  part: (
    <>
      <circle cx="16" cy="8" r="4" fill="#ffcf33" />
      <path d={cloud} fill="#fff" />
    </>
  ),
  rain: (
    <>
      <path d={cloud} fill="#fff" />
      <path d="M8 20l-.8 2M12 20l-.8 2M16 20l-.8 2" stroke="#6db5ff" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  storm: (
    <>
      <path d={cloud} fill="#fff" />
      <path d="M12.6 15.5l-2.4 3.6h3.2l-1.6 3.2" stroke="#ffcf33" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

/** The strip at the top of a laptop. It unfolds into today’s classes and the weather, then goes back to being a pair of eyes. */
export function Lumi({ words }: { words: typeof lumi }) {
  const say = useSay();
  const [open, setOpen] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  // Opens by itself once, so nobody meets an empty screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setOpen(true);
      },
      { threshold: 0.6 },
    );
    io.observe(screen.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div className="demo">
      <div ref={screen} className="lumi" data-open={open || undefined}>
        <div className="lumi-panel">
          <button type="button" className="lumi-strip" aria-expanded={open} aria-label={say(open ? words.close : words.open)} onClick={() => setOpen(!open)}>
            <span className="lumi-eyes" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
          <div className="lumi-body" inert={!open}>
            <p className="lumi-top">
              <span>
                <T v={words.day} />
              </span>
              <span>09:41</span>
            </p>
            <div className="lumi-cards">
              <div>
                <h3>
                  <T v={words.schedule} />
                </h3>
                <ul>
                  {words.classes.map((item) => (
                    <li key={item.at} style={{ borderColor: item.color }}>
                      <strong>
                        <T v={item.name} />
                      </strong>
                      <span>{item.at}</span>
                      {item.now ? (
                        <em>
                          <T v={words.now} />
                        </em>
                      ) : null}
                    </li>
                  ))}
                </ul>
                <p>
                  <T v={words.due} />
                </p>
              </div>
              <div>
                <p className="lumi-now">
                  <b>29°</b>
                  <span>
                    <strong>
                      <T v={words.rain} />
                    </strong>
                    <T v={words.city} />
                  </span>
                </p>
                <p className="lumi-alert">
                  <T v={words.umbrella} />
                </p>
                <ul className="lumi-week">
                  {words.week.map((item) => (
                    <li key={item.day.en}>
                      <T v={item.day} />
                      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                        {sky[item.sky]}
                      </svg>
                      <strong>{item.high}°</strong>
                      <span>{item.wet}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="note">
        <T v={words.note} />
      </p>
    </div>
  );
}
