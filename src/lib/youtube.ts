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

const PLAYING = 1;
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
