"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Both } from "@/content/both";
import type { degree, loads } from "@/content/degree";
import { hold } from "@/lib/ready";
import { REDUCED, tick } from "@/lib/use-media";
import { T, useSay, useSite } from "./site";
import type { Scale } from "./studio/scale";
import { sfx } from "./head/sfx";

type Load = (typeof loads)["ai"][number];
type Props = { loads: { ai: Load[]; cs: Load[] }; last: number; names: { ai: Both; cs: Both }; credits: Both; semester: Both; words: (typeof degree)["weigh"] };
const SIDES = ["ai", "cs"] as const;
/** In screens: how long the opening stays, and how much scrolling one semester takes. */
const OPENING = 0.42;
const EACH = 0.36;
const STEPS = (last: number) => OPENING + EACH * last + 0.2;

const sum = (list: { credits: number }[]) => list.reduce((all, x) => all + x.credits, 0);

/** A number that runs to its new value. */
function Count({ to }: { to: number }) {
  const [shown, setShown] = useState(to);
  const now = useRef(to);
  useEffect(() => {
    if (now.current === to) return;
    if (window.matchMedia(REDUCED).matches) return setShown((now.current = to));
    const start = now.current;
    const t0 = performance.now() + 180;
    let frame = 0;
    const run = (ms: number) => {
      const t = Math.min(1, Math.max(0, (ms - t0) / 650));
      setShown((now.current = Math.round(start + (to - start) * (1 - (1 - t) ** 3))));
      if (t < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return shown;
}

/**
 * A precision balance behind the opening words. All 144 credits of both degrees hold it level. Scrolling on takes
 * them off and puts the compulsory AI courses back, one semester at a time. The list at the end says the same in words.
 */
export function Weigh({ loads, last, names, credits, semester, words }: Props) {
  const say = useSay();
  const { lang } = useSite();
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const engine = useRef<Scale | null>(null);
  const [step, setStep] = useState(0);
  /** The title has left, and the numbers take its place. */
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Load | null>(null);
  const [state, setState] = useState<"" | "ready" | "plain">("");
  const go = useRef<(next: number) => void>(() => {});

  useEffect(() => {
    const still = window.matchMedia(REDUCED).matches;
    const head = root.current!.parentElement!;
    // A new one every time: a canvas gives out only one context, and this effect can run twice.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    pin.current!.prepend(canvas);
    let gone = false;
    let at = still ? last : 0;
    let scrolled = 0;
    const show = (next: number) => {
      at = next;
      setStep(next);
      setPicked(null);
      engine.current?.set(next);
    };
    go.current = show;
    const read = () => {
      // One smallest screen, which stays the same while a phone’s address bar comes and goes. The window doesn’t.
      const far = -track.current!.getBoundingClientRect().top / (head.closest("header")!.offsetHeight / (1 + STEPS(last)));
      engine.current?.place(far / 0.5);
      setOpen(far >= OPENING);
      // A semester someone tapped stays until they scroll on to another one.
      const next = far < OPENING ? 0 : Math.min(last, 1 + Math.floor((far - OPENING) / EACH));
      if (next !== scrolled) {
        scrolled = next;
        if (next !== at) show(next);
      }
    };
    void hold(
      import("./studio/scale")
        .then(({ mountScale }) => {
          if (gone) return null;
          return mountScale({
            canvas,
            pin: pin.current!,
            words: { title: head.querySelector("h1")!, lead: head.querySelector<HTMLElement>(".lead")! },
            loads,
            credits,
            lang: document.documentElement.lang === "en" ? "en" : "id",
            still,
            onPick: setPicked,
          });
        })
        .then((made) => {
          if (gone || !made) return made?.destroy();
          engine.current = made;
          made.set(at);
          if (still) setStep(last);
          else read();
          setState("ready");
        })
        .catch((error: unknown) => {
          // Without WebGL the list says it all.
          console.info("The scale stays put away on this device.", error);
          if (!gone) setState("plain");
        }),
    );
    if (!still) window.addEventListener("scroll", read, { passive: true });
    return () => {
      gone = true;
      window.removeEventListener("scroll", read);
      engine.current?.destroy();
      engine.current = null;
      canvas.remove();
    };
  }, [loads, last, credits]);

  useEffect(() => engine.current?.speak(lang), [lang]);

  const upTo = (side: "ai" | "cs", n: number) => loads[side].filter((x) => x.semester <= n);
  const now = SIDES.flatMap((side) => loads[side].filter((x) => x.semester === step).map((x) => ({ ...x, side })));
  return (
    <div ref={root} className="weigh" data-state={state || undefined}>
      <div ref={track} className="weigh-track" style={{ "--steps": STEPS(last) } as CSSProperties}>
        <div ref={pin} className="weigh-pin">
          <div className="weigh-ui" data-on={open || undefined} inert={!open}>
            <dl className="weigh-totals" aria-hidden="true">
              {SIDES.map((side) => (
                <div key={side}>
                  <dt>
                    <T v={names[side]} />
                  </dt>
                  <dd>
                    <strong>
                      <Count to={step ? sum(upTo(side, step)) : 144} />
                    </strong>{" "}
                    <T v={credits} />
                  </dd>
                  <dd className="weigh-list">
                    {upTo(side, step).map((x) => (
                      <span key={x.name.en} data-new={x.semester === step || undefined}>
                        {say(x.name)}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="weigh-say" aria-hidden="true">
              <div key={picked ? picked.name.en : step}>
                {picked ? (
                  <>
                    <b>{say(picked.name)}</b>
                    <span>
                      {picked.credits} <T v={credits} />, <T v={semester} /> {picked.semester}
                    </span>
                  </>
                ) : step === 0 ? (
                  <b>{say(words.level)}</b>
                ) : now.length ? (
                  <>
                    <b>{step === last ? say(words.tipped) : `${say(semester)} ${step}`}</b>
                    <span className="weigh-now">
                      {step === last ? `${say(semester)} ${step}: ` : ""}
                      {now.map((x) => say(x.name)).join(", ")}
                    </span>
                    {step === last ? <span>{say(words.hint)}</span> : null}
                  </>
                ) : (
                  <b>{say(words.none)}</b>
                )}
              </div>
            </div>
            <div className="weigh-rail" role="group" aria-label={say(semester)}>
              {Array.from({ length: last + 1 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={i === step}
                  aria-label={i ? `${say(semester)} ${i}` : say(words.all)}
                  onClick={() => {
                    go.current(i);
                    tick();
                    sfx.tick(i / last);
                  }}
                >
                  {i || 144}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* The same thing in words: for screen readers, and for everyone when nothing may move or the scale can’t open. */}
      <div className="weigh-plain">
        <p>{say(words.level)}</p>
        <p>{say(words.tipped)}</p>
        {SIDES.map((side) => (
          <section key={side}>
            <h2>
              <T v={names[side]} />: {sum(loads[side])} <T v={credits} />
            </h2>
            <ul>
              {loads[side].map((x) => (
                <li key={x.name.en} style={{ "--credits": x.credits } as CSSProperties}>
                  <T v={x.name} />
                  <span>
                    {x.credits} <T v={credits} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
