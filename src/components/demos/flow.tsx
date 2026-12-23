"use client";

import Image from "next/image";
import { useState } from "react";
import { T, useSay, useSite } from "@/components/site";
import type { Both } from "@/content/both";
import type { bargain, snapbar } from "@/content/demos";

type Line = { me?: boolean; text: Both; price?: number };

/** CustomFlow’s one rule, to argue with: a message lowers the price by one step at most, and never past the last. */
export function Bargain({ words }: { words: typeof bargain }) {
  const say = useSay();
  const { lang } = useSite();
  const start: Line[] = [{ text: words.hello, price: words.prices[0]! }];
  const [chat, setChat] = useState(start);
  const [round, setRound] = useState(0);
  const [stage, setStage] = useState<"talk" | "deposit" | "done">("talk");
  const money = (n: number) => n.toLocaleString(lang === "id" ? "id-ID" : "en-GB");
  const last = words.prices.length - 1;

  const ask = () => {
    const next = Math.min(round + 1, last);
    const reply = round === last ? words.floor : words.offer;
    setRound(next);
    setChat([...chat, { me: true, text: words.ask }, { text: reply, price: words.prices[next]! }].slice(-5));
  };

  return (
    <section className="demo bargain">
      <h3 className="h3">
        <T v={words.title} />
      </h3>
      <ul aria-live="polite">
        {chat.map((line, i) => (
          <li key={`${i}-${line.text.en}`} data-me={line.me || undefined}>
            {say(line.text).replace("{n}", money(line.price ?? 0))}
          </li>
        ))}
        {stage === "deposit" ? (
          <li data-status>
            <T v={words.wait} />
          </li>
        ) : null}
      </ul>
      <div className="row">
        {stage === "talk" ? (
          <>
            <button type="button" className="btn" onClick={ask}>
              <T v={words.ask} />
            </button>
            <button
              type="button"
              className="btn btn-line"
              onClick={() => {
                setStage("deposit");
                setChat([...chat, { me: true, text: words.deal }, { text: words.dealt }].slice(-5));
              }}
            >
              <T v={words.deal} />
            </button>
          </>
        ) : stage === "deposit" ? (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setStage("done");
              setChat([...chat, { text: words.approved }].slice(-5));
            }}
          >
            <T v={words.approve} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              setStage("talk");
              setRound(0);
              setChat(start);
            }}
          >
            <T v={words.again} />
          </button>
        )}
      </div>
      <p className="note">
        <T v={words.note} />
      </p>
    </section>
  );
}

export function Shelf({ words }: { words: typeof snapbar }) {
  const say = useSay();
  const [count, setCount] = useState(1);
  const full = count === words.shots.length - 1;
  return (
    <section className="demo shelf">
      <h3 className="h3">
        <T v={words.title} />
      </h3>
      <div className="shelf-window" role="img" aria-live="polite" aria-label={say(words.shots[count]!.alt)}>
        {words.shots.map((shot, i) => (
          <Image key={shot.src} src={shot.src} alt="" width={700} height={900} sizes="350px" data-on={i === count || undefined} />
        ))}
      </div>
      <div className="row">
        <button type="button" className={full ? "btn btn-line" : "btn"} onClick={() => setCount(full ? 0 : count + 1)}>
          <T v={full ? words.clear : words.shoot} />
        </button>
      </div>
      <p className="note">
        <T v={words.note} />
      </p>
    </section>
  );
}
