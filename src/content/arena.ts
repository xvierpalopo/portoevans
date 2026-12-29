import { z } from "zod";
import { both, https, photo, same } from "./both";

/** The game lives in its own repository and at its own address. This page asks once and then opens it, so nothing of it is bundled here. */
export const arena = z
  .object({
    tab: both,
    title: both,
    /** Only for search results and shared links. The page itself explains nothing. */
    lead: both,
    game: https,
    ask: both,
    load: both,
    newTab: both,
    full: both,
    card: z.object({ title: both, text: both, link: both, shot: photo.omit({ caption: true }) }),
  })
  .parse({
    tab: { id: "Welcome to Pacil AI Brother, game buatan Evans Kano", en: "Welcome to Pacil AI Brother, a game by Evans Kano" },
    title: same("Welcome to Pacil AI Brother"),
    lead: { id: "Game boss rush di kampus UI. Lawannya empat mata kuliah semester satu.", en: "A boss rush on the UI campus. The bosses are four first-semester courses." },
    game: "https://welcome-to-pacil.vercel.app",
    ask: { id: "Mau muat game-nya sekarang?", en: "Want to load the game now?" },
    load: { id: "Ya, muat", en: "Yes, load it" },
    newTab: { id: "Buka di tab baru", en: "Open in new tab" },
    full: { id: "Layar penuh", en: "Full screen" },
    card: {
      title: { id: "Berantem sama Kalkulus Univariat", en: "Fight Univariate Calculus" },
      text: { id: "Saya bikin game soal ujian semester satu. Lawannya empat mata kuliah, tempatnya di kampus UI.", en: "I made a game about first-semester exams. Four courses to beat, all on the UI campus." },
      link: { id: "Main game-nya", en: "Play the game" },
      shot: { src: "/assets/arena/title-wide.webp?v=2", width: 1600, height: 900, alt: { id: "Layar judul Welcome to Pacil AI Brother di depan gedung Fasilkom UI", en: "The title screen of Welcome to Pacil AI Brother in front of the Fasilkom UI building" } },
    },
  });
