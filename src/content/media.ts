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
    rehearsal: mediaSchema,
    /** Shows up in the finals section once the file exists. */
    spartan: mediaSchema,
    /** Stays off the site until the stock file is replaced with Evans’ own footage. */
    reel: mediaSchema,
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
      poster: "/assets/film/artfest.webp",
      video: "/assets/film/artfest.mp4",
      videoSmall: "/assets/film/artfest-sm.mp4",
      alt: "A man in a long black coat walking through a misty forest toward the camera",
      origin: "capture",
    },
    rehearsal: {
      poster: "/assets/story/rehearsal.webp",
      video: "/assets/story/rehearsal.mp4",
      alt: "A laptop running After Effects at the edge of a school hall while students rehearse",
      origin: "capture",
    },
    spartan: {
      poster: "/assets/photos/spartan.webp",
      alt: "Evans with Team Spartan after winning the 2025 Kosayu Olympic League",
      origin: "capture",
    },
    reel: {
      poster: "/assets/placeholders/camera-reel.webp",
      video: "/assets/placeholders/camera-reel.mp4",
      alt: "A city at blue hour while the lights come on and trams pass",
      origin: "stock",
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
