import { z } from "zod";
import { both, hex, https, text } from "./both";

const objectSchema = z.object({
  id: z.enum(["putaranfile", "bahasa-dugong", "toolmate", "lumi-lite", "titiket", "artfest", "trophy", "palopo"]),
  name: both,
  line: both,
  detail: both,
  /** Ground behind the object. Ink text has to read on it. */
  color: hex,
  /** The main button stays on this site. */
  page: z.object({ to: z.enum(["work", "esports", "story"]), slug: text.optional(), label: both }),
  link: z.object({ href: https, label: both }).optional(),
});

export type HeroObject = z.infer<typeof objectSchema>;

/** In orbit order. */
export const objects = z.array(objectSchema).length(8).parse([
  {
    id: "putaranfile",
    name: { id: "PutaranFile", en: "PutaranFile" },
    line: { id: "Seret file ke cincinnya, beres.", en: "Drop a file on the ring and it’s done." },
    detail: {
      id: "Aplikasi laptop buat hapus latar foto, mengecilkan ukuran, dan mengubah 270+ format. Semuanya jalan tanpa internet.",
      en: "A desktop app that removes photo backgrounds, shrinks files and converts 270+ formats. All of it works offline.",
    },
    color: "#B9A2FF",
    page: { to: "work", slug: "putaranfile", label: { id: "Lihat karyanya", en: "See the work" } },
    link: { href: "https://github.com/xvierpalopo/putaranfile/releases/latest", label: { id: "Unduh untuk Mac", en: "Download for Mac" } },
  },
  {
    id: "bahasa-dugong",
    name: { id: "Bahasa Dugong", en: "Bahasa Dugong" },
    line: { id: "Nyanyi lagu Korea pakai ejaan Indonesia.", en: "Sing in Korean using Indonesian spelling." },
    detail: {
      id: "보고 싶어요 jadi “bogo sipoyo”. Bisa 16 bahasa, dan semuanya jalan langsung di HP kamu.",
      en: "보고 싶어요 becomes “bogo sipoyo”. It reads 16 languages, and all of it runs on your own phone.",
    },
    color: "#8CCBF7",
    page: { to: "work", slug: "bahasa-dugong", label: { id: "Lihat karyanya", en: "See the work" } },
    link: { href: "https://dugonginaja.vercel.app", label: { id: "Coba nyanyi", en: "Try singing" } },
  },
  {
    id: "toolmate",
    name: { id: "ToolMate", en: "ToolMate" },
    line: { id: "Foto AC bocornya, tahu dulu bahaya atau tidak.", en: "Photograph the leak, find out if it’s dangerous." },
    detail: {
      id: "Setelah itu baru dicarikan teknisi terdekat. Dibuat berempat dan masuk Top 10 STACK 2026 di ITB.",
      en: "Then it finds a technician nearby. Four of us built it, and it reached the top 10 at STACK 2026, ITB.",
    },
    color: "#FF8B78",
    page: { to: "work", slug: "toolmate", label: { id: "Lihat karyanya", en: "See the work" } },
    link: { href: "https://toolmate-stack2026.vercel.app/demo", label: { id: "Buka demonya", en: "Open the demo" } },
  },
  {
    id: "lumi-lite",
    name: { id: "Lumi Lite", en: "Lumi Lite" },
    line: { id: "Jadwal kuliah yang ngumpet di atas layar laptop.", en: "Your class schedule, hiding at the top of your laptop." },
    detail: {
      id: "Arahkan kursor, muncul kelas hari ini, tugas, dan cuaca. Kursornya pergi, dia melipat lagi jadi sepasang mata.",
      en: "Point at it for today’s classes, deadlines and weather. Move away and it folds back into a pair of eyes.",
    },
    color: "#6FE39A",
    page: { to: "work", slug: "lumi-lite", label: { id: "Lihat karyanya", en: "See the work" } },
    link: { href: "https://github.com/xvierpalopo/LumiLite/releases/download/v0.1.0-beta/LumiLite-macOS-arm64.dmg", label: { id: "Unduh untuk Mac", en: "Download for Mac" } },
  },
  {
    id: "titiket",
    name: { id: "titiket.com", en: "titiket.com" },
    line: { id: "Lihat panggung dari kursimu sebelum bayar.", en: "See the stage from your seat before you pay." },
    detail: {
      id: "Stadion GBK dalam 3D, lengkap dengan 30.247 kursi. Proyek kelompok di mata kuliah pemrograman pertama saya.",
      en: "The Gelora Bung Karno stadium in 3D, all 30,247 seats. A group project for my first programming course.",
    },
    color: "#4FD3C1",
    page: { to: "work", slug: "titiket", label: { id: "Lihat karyanya", en: "See the work" } },
    link: { href: "https://ddp1-g-kel14.vercel.app", label: { id: "Pilih kursi", en: "Pick a seat" } },
  },
  {
    id: "artfest",
    name: { id: "Through The Clock", en: "Through The Clock" },
    line: { id: "Teaser Artfest. Saya yang merekam dan mengedit.", en: "The Artfest teaser. I filmed it and edited it." },
    detail: {
      id: "Direkam dengan Sony A7, lalu dikerjakan di After Effects dan DaVinci Resolve. Yang diputar di bingkai ini teaser aslinya.",
      en: "Shot on a Sony A7, finished in After Effects and DaVinci Resolve. That’s the real teaser playing in the frame.",
    },
    color: "#A9D98B",
    page: { to: "work", slug: "through-the-clock", label: { id: "Tonton di sini", en: "Watch it here" } },
    link: { href: "https://www.youtube.com/watch?v=bYup-YE8e2g", label: { id: "YouTube", en: "YouTube" } },
  },
  {
    id: "trophy",
    name: { id: "Lomba", en: "Competitions" },
    line: { id: "Kalah dari Spartan di final, dua tahun kemudian juara bareng mereka.", en: "Lost a final to Spartan, then won one with them two years later." },
    detail: {
      id: "Itu Mobile Legends di Kosayu Olympic League, POR SMA saya, 2023 dan 2025. Ada juga juara 2 IRGL 2025, finalis Schematics NLC 2024, dan banyak lagi yang tidak saya tulis.",
      en: "That was Mobile Legends at the Kosayu Olympic League, my school’s sports week, in 2023 and 2025. Also 2nd at IRGL 2025, a finalist at Schematics NLC 2024, and plenty I left out.",
    },
    color: "#FFB067",
    page: { to: "esports", label: { id: "Lihat ceritanya", en: "See the story" } },
    link: { href: "https://www.youtube.com/watch?v=_Jmmvy2YzdI", label: { id: "YouTube", en: "YouTube" } },
  },
  {
    id: "palopo",
    name: { id: "Palopo", en: "Palopo" },
    line: { id: "Kota asal saya, sekaligus nama panggilan saya.", en: "The city I come from, and my nickname." },
    detail: {
      id: "Waktu merantau jarang ada yang tahu Palopo, jadi teman-teman memanggil saya pakai nama kotanya. Kalau ke sana, cari kapurung, pacco, dan dangkot.",
      en: "Few people away from home had heard of Palopo, so my friends called me by its name. If you ever go, look for kapurung, pacco and dangkot.",
    },
    color: "#FFB3C4",
    page: { to: "story", label: { id: "Baca ceritanya", en: "Read the story" } },
  },
]);

export const YELLOW = "#FFD21F";

const ui = z.object({
  title: both,
  description: both,
  /** The headline is Evans’ bio in the faculty’s student directory. Each item is one line. */
  quote: z.object({ id: z.array(text), en: z.array(text) }),
  intro: both,
  hint: both,
  below: both,
  hits: z.object({ id: z.tuple([text, text]), en: z.tuple([text, text]) }),
  tidy: both,
  orbit: both,
  sound: z.object({ on: both, off: both }),
  language: both,
  close: both,
  next: both,
  previous: both,
  list: both,
});

export type HeroCopy = z.infer<typeof ui>;
export const copy = ui.parse({
  title: { id: "Evans Kano: cari spesialis? Bukan di sini.", en: "Evans Kano: if you need a specialist, look elsewhere." },
  description: {
    id: "Isi kepala Evans Kano, mahasiswa AI di Universitas Indonesia: aplikasi, film, lomba, dan kota asalnya. Semuanya bisa dipegang dan dilempar.",
    en: "The inside of Evans Kano’s head. An AI student at Universitas Indonesia with apps, films, trophies and a hometown, all of which you can throw.",
  },
  quote: { id: ["Cari spesialis?", "Bukan di sini."], en: ["If you need a specialist,", "look elsewhere."] },
  intro: {
    id: "Saya Evans, mahasiswa AI di UI yang bikin aplikasi, merekam film, dan dua kali juara turnamen Mobile Legends.",
    en: "I’m Evans, an AI student at Universitas Indonesia who builds apps, shoots films and has won two Mobile Legends tournaments.",
  },
  hint: { id: "Ambil satu, lempar ke kepala saya. Ketuk untuk melihat isinya.", en: "Grab one and throw it at my head. Tap to see what it is." },
  below: { id: "Gulir, isinya masih banyak", en: "Scroll, there’s a lot more" },
  hits: { id: ["Kena 1 kali.", "Kena {n} kali."], en: ["1 hit.", "{n} hits."] },
  tidy: { id: "Rapikan", en: "Tidy up" },
  orbit: { id: "Putar lagi", en: "Spin again" },
  sound: { on: { id: "Suara nyala", en: "Sound on" }, off: { id: "Suara mati", en: "Sound off" } },
  language: { id: "Bahasa", en: "Language" },
  close: { id: "Tutup", en: "Close" },
  next: { id: "Berikutnya", en: "Next" },
  previous: { id: "Sebelumnya", en: "Previous" },
  list: { id: "Isi kepala saya", en: "What’s in my head" },
});
