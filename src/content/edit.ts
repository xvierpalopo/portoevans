import { z } from "zod";
import { mediaSchema } from "./schema";

/**
 * A rhythm edit and the numbers behind its strip. Loudness and kick hits were measured from
 * the original audio: peaks are 0 to 99, one per 4 frames at 30 fps, and beats are in seconds.
 */
export const edit = z
  .object({
    media: mediaSchema,
    strip: z.string().startsWith("/assets/"),
    length: z.number().positive(),
    peaks: z.array(z.number().min(0).max(99)),
    beats: z.array(z.number().nonnegative()),
  })
  .parse({
    media: {
      poster: "/assets/story/jj.webp",
      video: "/assets/story/jj.mp4",
      alt: "A Mobile Legends team fight edited to music, with kill announcements landing on the beat",
      origin: "capture",
    },
    strip: "/assets/story/jj-strip.webp",
    length: 19.7,
    peaks: [40, 40, 41, 37, 34, 30, 37, 47, 37, 26, 18, 22, 92, 89, 29, 30, 34, 80, 91, 30, 22, 89, 32, 39, 35, 30, 96, 57, 37, 33, 33, 84, 64, 27, 68, 84, 42, 40, 36, 35, 90, 38, 41, 39, 12, 86, 34, 25, 97, 74, 36, 35, 39, 90, 81, 38, 30, 38, 82, 84, 31, 26, 90, 31, 40, 37, 32, 95, 33, 23, 48, 45, 93, 53, 33, 86, 80, 36, 34, 38, 75, 99, 32, 31, 36, 25, 92, 28, 32, 83, 52, 40, 32, 22, 88, 78, 40, 34, 32, 91, 80, 25, 25, 90, 32, 28, 32, 28, 88, 38, 42, 35, 41, 43, 42, 37, 47, 38, 30, 27, 23, 81, 89, 23, 20, 29, 53, 87, 25, 19, 90, 46, 39, 34, 28, 94, 69, 25, 31, 39, 85, 74, 30, 51, 83, 42, 39, 24],
    beats: [1.7, 2.37, 2.83, 3.07, 3.5, 4.2, 4.63, 4.9, 5.1, 5.33, 6.0, 6.47, 7.13, 7.83, 8.27, 8.5, 8.97, 9.67, 10.1, 10.33, 10.8, 11.47, 11.9, 12.13, 12.37, 12.6, 13.27, 13.73, 13.97, 14.43, 15.57, 16.23, 16.93, 17.37, 17.6, 18.07, 18.73, 19.2, 19.43],
  });
