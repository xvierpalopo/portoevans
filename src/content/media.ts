import { z } from "zod";
import { mediaSchema } from "./schema";

/**
 * Every photo and clip that isn't tied to a project.
 * To swap one, overwrite the file and keep its name. docs/MEDIA_SWAP_GUIDE.md lists them all.
 */
export const slots = z
  .object({
    portrait: mediaSchema,
    bund: mediaSchema,
    skyline: mediaSchema,
    trophies: mediaSchema,
    teaser: mediaSchema,
    reel: mediaSchema,
    lens: mediaSchema,
    vectors: mediaSchema,
    desk: mediaSchema,
    camera: mediaSchema,
    writing: mediaSchema,
  })
  .parse({
    portrait: {
      poster: "/assets/photos/portrait.webp",
      alt: "Evans Kano in glasses, a pale blue T-shirt and a backpack",
      origin: "capture",
    },
    bund: {
      poster: "/assets/photos/shanghai-bund.webp",
      alt: "The domed bank and the clock tower on the Bund in Shanghai, lit gold under a dark blue sky",
      origin: "capture",
    },
    skyline: {
      poster: "/assets/photos/shanghai-skyline.webp",
      alt: "The Lujiazui skyline in Shanghai at blue hour, with a white tour boat on the river",
      origin: "capture",
    },
    trophies: {
      poster: "/assets/photos/trophies.webp",
      alt: "A dark pile of trophies, medals and participant badges, several from mathematics competitions",
      origin: "capture",
    },
    teaser: {
      poster: "/assets/photos/artfest-teaser.webp",
      alt: "A figure in a long dark coat walking up a misty forest path between two old trees",
      origin: "capture",
    },
    reel: {
      poster: "/assets/placeholders/camera-reel.webp",
      video: "/assets/placeholders/camera-reel.mp4",
      alt: "A city at blue hour while the lights come on and trams pass",
      origin: "stock",
    },
    lens: {
      poster: "/assets/media/lens.jpg",
      video: "/assets/media/lens.mp4",
      alt: "A vintage cinema lens turning in front of a blue studio backdrop while a yellow flare crosses the glass",
      origin: "generated",
    },
    vectors: {
      poster: "/assets/media/notes.jpg",
      video: "/assets/media/notes.mp4",
      alt: "Yellow rods and white planes building a small coordinate system on blue graph paper",
      origin: "generated",
    },
    desk: {
      poster: "/assets/placeholders/uses-desk.webp",
      alt: "A desk and an open laptop by a window at dusk",
      origin: "stock",
    },
    camera: {
      poster: "/assets/placeholders/uses-camera.webp",
      alt: "A Sony Alpha camera on a wooden table against a teal background",
      origin: "stock",
    },
    writing: {
      poster: "/assets/placeholders/now-writing.webp",
      alt: "A green typewriter under a desk lamp",
      origin: "stock",
    },
  });
