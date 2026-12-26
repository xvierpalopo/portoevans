import { z } from "zod";
import { both, https, same, text } from "./both";

export const site = z
  .object({
    email: z.email(),
    links: z.array(z.object({ label: text, href: https })),
    /** “Karya” is left out: the projects are on Home, and the full list is linked under them. */
    nav: z.array(z.object({ to: z.enum(["esports", "story", "degree", "tools", "arena"]), label: both })),
    contact: z.object({ title: both, text: both, button: both }),
    /** What the sound button plays. `start` is in seconds. */
    song: z.object({ title: text, by: text, video: z.string().length(11), start: z.number() }),
    /** The question on the loading screen. */
    ask: both,
    withSong: both,
    noSong: both,
    menu: both,
    close: both,
    home: both,
    outside: both,
    play: both,
    pause: both,
    wait: both,
    slow: both,
    retry: both,
    back: both,
    missing: z.object({ tab: both, title: both, text: both }),
    broken: z.object({ tab: both, title: both, text: both }),
  })
  .parse({
    email: "evansnobbers@gmail.com",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/evanskano/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/evans-kano-8a5140327/" },
      { label: "GitHub", href: "https://github.com/xvierpalopo" },
    ],
    nav: [
      { to: "esports", label: { id: "Lomba", en: "Competitions" } },
      { to: "story", label: { id: "Cerita", en: "Story" } },
      { to: "degree", label: { id: "Jurusan", en: "Degree" } },
      { to: "tools", label: { id: "Alat", en: "Tools" } },
      { to: "arena", label: { id: "Arena", en: "Arena" } },
    ],
    contact: {
      title: { id: "Mau ngobrol?", en: "Want to talk?" },
      text: { id: "Soal proyek, lomba, video, atau tanya-tanya jurusan. DM Instagram atau email, dua-duanya boleh.", en: "About a project, a competition, a video, or what the degree is like. Instagram or email, either works." },
      button: { id: "Kirim email", en: "Send an email" },
    },
    // RADWIMPS’ own upload. The choir comes in at 4:43. From 3:50, the start of a phrase, that is 52 seconds away.
    song: { title: "Grand Escape", by: "RADWIMPS feat. Toko Miura", video: "saDmN2f3HI0", start: 230 },
    ask: { id: "Mau ditemani lagu?", en: "Want some music with that?" },
    withSong: { id: "Pakai lagu", en: "Yes, play it" },
    noSong: { id: "Tanpa lagu", en: "No music" },
    menu: same("Menu"),
    close: { id: "Tutup", en: "Close" },
    home: { id: "Depan", en: "Home" },
    outside: { id: "buka situs lain", en: "opens another site" },
    wait: { id: "Sebentar, lagi disiapkan.", en: "One sec, getting things ready." },
    slow: { id: "Koneksinya lagi pelan. Masih dimuat, kok.", en: "Slow connection. It’s still loading." },
    retry: { id: "Coba lagi", en: "Try again" },
    back: { id: "Ke depan", en: "Go home" },
    missing: {
      tab: { id: "404, Evans Kano", en: "404, Evans Kano" },
      title: { id: "Belum ada di kepala saya", en: "Not in my head yet" },
      text: { id: "Halaman ini nggak ada. Mungkin alamatnya salah ketik, atau sudah pindah.", en: "This page doesn’t exist. The address may have a typo, or the page has moved." },
    },
    broken: {
      tab: { id: "Ada yang rusak, Evans Kano", en: "Something broke, Evans Kano" },
      title: { id: "Ada yang jatuh dari kepala saya", en: "Something fell out of my head" },
      text: { id: "Halamannya gagal dimuat. Coba lagi, atau balik ke depan.", en: "This page didn’t load. Try again, or head back home." },
    },
    play: { id: "Putar", en: "Play" },
    pause: { id: "Jeda", en: "Pause" },
  });
