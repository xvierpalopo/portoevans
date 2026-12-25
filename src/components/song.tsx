"use client";

import { useEffect, useRef, useState } from "react";
import type { site } from "@/content/site";
import { setMusic, setSound, useSound } from "@/lib/sound";
import { REDUCED } from "@/lib/use-media";
import { drive, embedUrl } from "@/lib/youtube";
import { Pause, Play } from "./media";
import { T, useSite } from "./site";
import "./song.css";

/**
 * The song behind the sound button, from the artist’s own upload. It is the last thing on every page: its name and a
 * button to play or pause it. The player arrives there with the first press, whole and at least 200px each way, which is
 * what YouTube asks for. It lives in the shell, so it keeps playing from page to page.
 */
export function Song({ title, by, video, start }: (typeof site)["song"]) {
  const on = useSound();
  const { words } = useSite();
  const [started, setStarted] = useState(false);
  const strip = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  if (on && !started) setStarted(true);

  useEffect(() => {
    if (!started) return;
    const player = drive(frame.current!, { onPlay: () => setSound(true), onPause: () => setSound(false) });
    setMusic(player.play);
    // Whoever pressed the button down here gets to see the player it opens.
    if (strip.current!.getBoundingClientRect().top < window.innerHeight) strip.current!.scrollIntoView({ block: "end", behavior: window.matchMedia(REDUCED).matches ? "instant" : "smooth" });
    return () => {
      setMusic(null);
      player.stop();
    };
  }, [started]);

  return (
    <aside ref={strip} className="song" aria-label={title}>
      <noscript>
        <style>{".song{display:none}"}</style>
      </noscript>
      {started ? (
        <div className="song-place">
          <iframe
            ref={frame}
            src={embedUrl(video, start, true)}
            title={`${title}, ${by}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : null}
      <p>
        <strong>{title}</strong>
        {by}
      </p>
      <button type="button" className="btn btn-line" data-sound="none" onClick={() => setSound(!on)}>
        {on ? <Pause /> : <Play />}
        <T v={on ? words.pause : words.play} />
      </button>
    </aside>
  );
}
