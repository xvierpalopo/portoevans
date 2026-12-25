import { setFilm } from "./sound";

/** Plain links and embeds. The privacy-enhanced host sets no cookies until someone presses play. */
export const watchUrl = (id: string, at = 0) => `https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ""}`;

export const stillUrl = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

const HOST = "https://www.youtube-nocookie.com";

/** Muted unless someone asked for sound: phones only start a video by themselves when it is silent. */
export const embedUrl = (id: string, at: number, loud = false) =>
  `${HOST}/embed/${id}?${new URLSearchParams({
    start: String(at),
    autoplay: "1",
    ...(loud ? {} : { mute: "1" }),
    playsinline: "1",
    rel: "0",
    enablejsapi: "1",
  })}`;

const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;
const BUFFERING = 3;

/**
 * Calls back once the video is moving. An embed is black while it buffers, so the page keeps its own
 * still on top until then. If the player never starts, it is shown anyway, with YouTube’s play button.
 * It keeps listening after that, so the music under the site can wait while the film has its sound on.
 */
export function whenPlaying(frame: HTMLIFrameElement, show: () => void) {
  let state: number | undefined;
  let muted: boolean | undefined;
  let shown = false;
  const finish = () => {
    if (shown) return;
    shown = true;
    show();
  };
  const listen = ({ source, origin, data }: MessageEvent) => {
    if (source !== frame.contentWindow || origin !== HOST || typeof data !== "string") return;
    try {
      const { info } = JSON.parse(data);
      state = info?.playerState ?? state;
      muted = info?.muted ?? muted;
    } catch {
      return;
    }
    if (state === PLAYING) finish();
    setFilm(frame, muted === false && (state === PLAYING || state === BUFFERING));
  };
  let waited = 0;
  const timer = window.setInterval(() => {
    // The frame was replaced by another moment.
    if (!frame.isConnected) {
      window.removeEventListener("message", listen);
      return window.clearInterval(timer);
    }
    if (shown) return;
    frame.contentWindow?.postMessage('{"event":"listening","id":1,"channel":"widget"}', HOST);
    waited += 500;
    if (waited > 6000 && state !== BUFFERING) finish();
  }, 500);
  window.addEventListener("message", listen);
}

/**
 * Plays and pauses a player from outside, and says when someone does the same with YouTube’s own buttons. A song that
 * has ended goes on from its first second.
 */
export function drive(frame: HTMLIFrameElement, { onPlay, onPause }: { onPlay: () => void; onPause: () => void }) {
  const post = (message: object) => frame.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: "widget", ...message }), HOST);
  const tell = (func: string, ...args: unknown[]) => post({ event: "command", func, args });
  let wanted = true;
  let heard = false;
  let state: number | undefined;
  /** An order takes a moment. Until then the player still reports what it did before. */
  let told = -Infinity;
  const order = () => {
    told = performance.now();
    tell(wanted ? "playVideo" : "pauseVideo");
  };
  const listen = ({ source, origin, data }: MessageEvent) => {
    if (source !== frame.contentWindow || origin !== HOST || typeof data !== "string") return;
    // Asked to wait before it could listen.
    if (!heard && !wanted) order();
    heard = true;
    let now: number | undefined;
    try {
      now = JSON.parse(data).info?.playerState;
    } catch {
      return;
    }
    if (now === undefined || now === state) return;
    state = now;
    if (state === ENDED) {
      tell("seekTo", 0, true);
      return order();
    }
    if (state === PLAYING && wanted) return onPlay();
    if (document.hidden || performance.now() - told < 1000) return;
    if (state === PLAYING) onPlay();
    else if (state === PAUSED && wanted) onPause();
  };
  // Before the player has loaded there is nobody there to say anything to.
  let timer = 0;
  const ready = () => {
    window.clearInterval(timer);
    timer = window.setInterval(() => (heard ? window.clearInterval(timer) : post({ event: "listening" })), 400);
  };
  frame.addEventListener("load", ready);
  window.addEventListener("message", listen);
  return {
    play(next: boolean) {
      if (next === wanted) return;
      wanted = next;
      if (heard) order();
    },
    stop() {
      window.clearInterval(timer);
      frame.removeEventListener("load", ready);
      window.removeEventListener("message", listen);
    },
  };
}
