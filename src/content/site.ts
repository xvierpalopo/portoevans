import { z } from "zod";
import { both, https, same, text } from "./both";

export const site = z
  .object({
    email: z.email(),
    links: z.array(z.object({ label: text, href: https })),
    nav: z.array(z.object({ to: z.enum(["work", "esports", "story", "degree", "tools"]), label: both })),
    contact: z.object({ title: both, text: both, button: both }),
    menu: both,
    close: both,
    home: both,
    outside: both,
    play: both,
    pause: both,
  })
  .parse({
    email: "evansnobbers@gmail.com",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/evanskano/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/evans-kano-8a5140327/" },
      { label: "GitHub", href: "https://github.com/xvierpalopo" },
    ],
    nav: [
      { to: "work", label: { id: "Karya", en: "Work" } },
      { to: "esports", label: same("Esports") },
      { to: "story", label: { id: "Cerita", en: "Story" } },
      { to: "degree", label: { id: "Jurusan", en: "Degree" } },
      { to: "tools", label: { id: "Alat", en: "Tools" } },
    ],
    contact: {
      title: { id: "Mau ngobrol?", en: "Want to talk?" },
      text: { id: "Soal proyek, lomba, video, atau tanya-tanya jurusan. DM Instagram atau email, dua-duanya boleh.", en: "About a project, a competition, a video, or what the degree is like. Instagram or email, either works." },
      button: { id: "Kirim email", en: "Send an email" },
    },
    menu: same("Menu"),
    close: { id: "Tutup", en: "Close" },
    home: { id: "Depan", en: "Home" },
    outside: { id: "buka situs lain", en: "opens another site" },
    play: { id: "Putar", en: "Play" },
    pause: { id: "Jeda", en: "Pause" },
  });
