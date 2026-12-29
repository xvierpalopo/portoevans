import { z } from "zod";
import { both, same, text } from "./both";

export const home = z
  .object({
    work: z.object({ label: both, all: both, more: both }),
    /** The five on the front page, in order. */
    picks: z.array(z.object({ slug: text, hint: both })).length(5),
    see: both,
    film: z.object({ title: both, text: both, more: both, sound: z.object({ on: both, off: both }) }),
    /** `more` also closes the list on the competitions page. */
    wins: z.object({ title: both, text: both, more: both, link: both }),
    story: z.object({ title: both, text: z.array(both), link: both }),
    degree: z.object({ text: both, link: both }),
  })
  .parse({
    work: {
      label: { id: "Lima karya", en: "Five projects" },
      all: { id: "Lihat semua karya", en: "See all the work" },
      more: { id: "Ada lima lagi: game boss rush kampus, teaser film, panel After Effects, dua otomasi, dan aturan kerja buat AI saya.", en: "Five more: a campus boss rush game, a film teaser, an After Effects panel, two automations and the house rules for my AI tools." },
    },
    picks: [
      { slug: "putaranfile", hint: { id: "Hapus latar, kompres, dan ubah 270+ format. Semuanya jalan tanpa internet.", en: "Cut out backgrounds, compress, convert 270+ formats. All of it works offline." } },
      { slug: "bahasa-dugong", hint: { id: "보고 싶어요 jadi “bogo sipoyo”. Bisa 16 bahasa.", en: "보고 싶어요 becomes “bogo sipoyo”. It handles 16 languages." } },
      { slug: "toolmate", hint: { id: "Kalau bahaya, langsung dicarikan teknisi terdekat. Top 5 STACK 2026.", en: "If it is, the nearest technician is one tap away. Top 5 at STACK 2026." } },
      { slug: "lumi-lite", hint: { id: "Arahkan kursor, muncul kelas, tugas, dan cuaca hari ini.", en: "Move the pointer there for today’s classes, tasks and weather." } },
      { slug: "titiket", hint: { id: "Stadion GBK dalam 3D, lengkap 30.247 kursinya.", en: "The GBK stadium in 3D, all 30,247 seats of it." } },
    ],
    see: { id: "Buka ceritanya", en: "Open the full story" },
    film: {
      title: same("Through The Clock"),
      text: { id: "Teaser Artfest 2025, acara seni di SMA saya. Saya yang rekam, saya yang edit.", en: "The teaser for Artfest 2025, my senior high school’s arts festival. I shot it and I cut it." },
      more: { id: "Di balik layarnya", en: "Behind the scenes" },
      sound: { on: { id: "Matikan suara", en: "Turn sound off" }, off: { id: "Nyalakan suara", en: "Turn sound on" } },
    },
    wins: {
      title: { id: "Menang, kalah, ikut lagi", en: "Won some, lost some, signed up again" },
      text: { id: "Dari yang terbaru.", en: "Newest first." },
      more: { id: "Masih banyak lomba lain yang nggak sempat saya masukkan.", en: "There are plenty more I haven’t had time to add." },
      link: { id: "Lihat foto dan videonya", en: "See the photos and videos" },
    },
    story: {
      title: { id: "Dipanggil Palopo", en: "They call me Palopo" },
      text: [
        { id: "Saya dari Palopo, Sulawesi Selatan. Waktu pindah ke Malang buat SMA, hampir nggak ada yang tahu kota itu, jadi sama teman-teman saya dipanggil Palopo aja.", en: "I come from Palopo, a city in South Sulawesi. When I moved to Malang for senior high, hardly anyone had heard of it, so my friends just called me Palopo." },
        { id: "Di SMA saya ambil Biologi, Kimia, Ekonomi, dan Informatika. Habis itu banting arah ke AI, tanpa bekal Matematika Lanjut atau Fisika.", en: "In high school I took Biology, Chemistry, Economics and Informatics. Then came a sharp turn into AI, with no Advanced Maths or Physics to lean on." },
      ],
      link: { id: "Baca cerita lengkapnya", en: "Read the whole story" },
    },
    degree: {
      text: { id: "Sekarang saya angkatan pertama S1 Kecerdasan Artifisial UI.", en: "These days I’m in the first cohort of Universitas Indonesia’s AI degree." },
      link: { id: "Bedanya sama Ilmu Komputer", en: "How it differs from computer science" },
    },
  });
