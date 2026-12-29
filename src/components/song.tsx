"use client";

import type { site } from "@/content/site";
import { setSound, useSound } from "@/lib/sound";
import { Pause, Play } from "./media";
import { T, useSay, useSite } from "./site";
import "./song.css";

/** The local ambient track behind the sound button, kept in the last strip of every page with a play and pause button. */
export function Song({ title, by }: (typeof site)["song"]) {
  const on = useSound();
  const say = useSay();
  const { words } = useSite();

  return (
    <aside className="song" aria-label={say(title)}>
      <noscript>
        <style>{".song{display:none}"}</style>
      </noscript>
      <p>
        <strong>
          <T v={title} />
        </strong>
        <T v={by} />
      </p>
      <button type="button" className="btn btn-line" data-sound="none" onClick={() => setSound(!on)}>
        {on ? <Pause /> : <Play />}
        <T v={on ? words.pause : words.play} />
      </button>
    </aside>
  );
}
