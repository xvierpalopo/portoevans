/** Plain links and embeds. The privacy-enhanced host sets no cookies until someone presses play. */
export const watchUrl = (id: string, at = 0) => `https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ""}`;

export const stillUrl = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

/** Muted, because phones only start a video on their own when it is silent. YouTube’s controls turn the sound on. */
export const embedUrl = (id: string, at: number) =>
  `https://www.youtube-nocookie.com/embed/${id}?${new URLSearchParams({
    start: String(at),
    autoplay: "1",
    mute: "1",
    playsinline: "1",
    rel: "0",
  })}`;
