import { z } from "zod";
import { frameSchema } from "./schema";

/** The year before university. Clips are Evans’ own Instagram stories, trimmed, with no sound. */
export const story = z
  .object({ title: z.string(), paragraphs: z.array(z.string()).min(1), frames: z.array(frameSchema).min(2) })
  .parse({
    title: "One exam to get in",
    paragraphs: [
      "My elective subjects in senior high weren’t the right fit, and my grades were ordinary. Getting into university on school records, the SNBP route, stopped looking possible.",
      "That left UTBK-SNBT, the national entrance exam. I put everything into it, and in one of the practice exams at PROSUS INTEN I finished first.",
      "In 2026 I started in the first cohort of the Artificial Intelligence degree at Universitas Indonesia.",
    ],
    frames: [
      {
        poster: "/assets/story/sql.webp",
        video: "/assets/story/sql.mp4",
        alt: "A phpMyAdmin window showing a red error box about an unknown column",
        title: "September 2025",
        text: "A school MySQL project, stopped by an unknown column.",
      },
      {
        poster: "/assets/story/books.webp",
        video: "/assets/story/books.mp4",
        alt: "A bookstore table covered in UTBK-SNBT 2026 preparation books",
        title: "Buying the books",
        text: "The caption says the piggy bank is broken.",
      },
      {
        poster: "/assets/story/h99.webp",
        video: "/assets/story/h99.mp4",
        alt: "Evans writing at a desk, with large song lyrics animated over the picture",
        title: "99 days left",
        text: "Study updates, still cut to a song.",
      },
      {
        poster: "/assets/story/biology.webp",
        video: "/assets/story/biology.mp4",
        alt: "Evans reading at night, then handwritten notes on germination and a page from the Journal of Experimental Botany",
        title: "Past the syllabus",
        text: "A journal article on how cereal grains develop, for one biology topic.",
      },
      {
        poster: "/assets/story/history.webp",
        video: "/assets/story/history.mp4",
        alt: "Evans at a laptop, then a grammar lesson on a whiteboard and highlighted history notes",
        title: "Indonesian and history",
        text: "The caption asks both subjects to be nice.",
      },
      {
        poster: "/assets/story/inten.webp",
        alt: "A tablet with worked quantitative problems beside a pink PROSUS INTEN progress card",
        title: "PROSUS INTEN",
        text: "Quantitative practice on the tablet, tryout progress card beside it.",
      },
    ],
  });
