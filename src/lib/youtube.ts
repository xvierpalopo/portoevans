/** The slice of the IFrame Player API this site uses. https://developers.google.com/youtube/iframe_api_reference */
export type YouTubePlayer = {
  playVideo(): void;
  pauseVideo(): void;
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  loadVideoById(video: { videoId: string; startSeconds?: number }): void;
  getCurrentTime(): number;
  destroy(): void;
};

type PlayerOptions = {
  host: string;
  videoId: string;
  width: string;
  height: string;
  playerVars: Record<string, string | number>;
  events: {
    onReady?(): void;
    onStateChange?(): void;
    onAutoplayBlocked?(): void;
    onError?(): void;
  };
};

type YouTubeApi = { Player: new (element: HTMLElement, options: PlayerOptions) => YouTubePlayer };

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const watchUrl = (id: string, at = 0) => `https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ""}`;

let api: Promise<YouTubeApi> | null = null;

/** Loads the API script once, and only when a player is about to be used. */
function loadApi() {
  api ??= new Promise<YouTubeApi>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      api = null;
      script.remove();
      reject(new Error("YouTube is unreachable"));
    };
    document.head.append(script);
  });
  return api;
}

/**
 * Puts a player inside `box`. The API swaps the element it is given for an iframe,
 * so it gets one React knows nothing about.
 */
export async function createPlayer(
  box: HTMLElement,
  options: Pick<PlayerOptions, "videoId" | "playerVars" | "events"> & { title: string },
) {
  const { Player } = await loadApi();
  const target = document.createElement("div");
  box.replaceChildren(target);
  const { title, playerVars, ...rest } = options;
  const player = new Player(target, {
    ...rest,
    host: "https://www.youtube-nocookie.com",
    width: "100%",
    height: "100%",
    playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: window.location.origin, ...playerVars },
  });
  box.querySelector("iframe")?.setAttribute("title", title);
  return player;
}
