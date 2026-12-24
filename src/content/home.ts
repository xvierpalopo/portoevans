import { z } from "zod";
import { both, same, text } from "./both";

export const home = z
  .object({
    work: z.object({ title: both, text: both, all: both }),
    /** The five on the front page, in order. */
    picks: z.array(z.object({ slug: text, hint: both })).length(5),
    see: both,
    film: z.object({ title: both, text: both, play: both }),
    wins: z.object({ title: both, text: both, more: both, link: both }),
    story: z.object({ title: both, text: z.array(both), link: both }),
    degree: z.object({ text: both, link: both }),
  })
  .parse({
    work: {
      title: { id: "Coba dulu, baca belakangan", en: "Try first, read later" },
      text: { id: "Lima karya ini bisa langsung dimainkan di sini.", en: "You can play with these five right here." },
      all: { id: "Lihat semua karya", en: "See all the work" },
    },
    picks: [
      { slug: "putaranfile", hint: { id: "Seret gambarnya, lepas di salah satu irisan.", en: "Drag the picture and drop it on a slice." } },
      { slug: "bahasa-dugong", hint: { id: "Geser jarimu di sepanjang liriknya.", en: "Slide your finger along the lyric." } },
      { slug: "toolmate", hint: { id: "Ketuk layarnya buat lanjut.", en: "Tap the screen to move on." } },
      { slug: "lumi-lite", hint: { id: "Ketuk sepasang mata di atas layar.", en: "Tap the pair of eyes at the top of the screen." } },
      { slug: "titiket", hint: { id: "Pilih kursi, lihat layarnya dari sana.", en: "Pick a seat and see the screen from there." } },
    ],
    see: { id: "Buka ceritanya", en: "Open the full story" },
    film: {
      title: same("Through The Clock"),
      text: { id: "Teaser Artfest 2025, acara seni di SMA saya. Saya yang rekam, saya yang edit.", en: "The teaser for Artfest 2025, my senior high school’s arts festival. I shot it and I cut it." },
      play: { id: "Putar dengan suara", en: "Play it with sound" },
    },
    wins: {
      title: { id: "Menang, kalah, ikut lagi", en: "Won some, lost some, signed up again" },
      text: { id: "Dari yang terbaru. Kosayu Olympic League (KOL) itu POR, Pekan Olahraga SMA Kolese Santo Yusup.", en: "Newest first. Kosayu Olympic League (KOL) is the sports week at SMA Kolese Santo Yusup, my senior high school." },
      more: { id: "Masih banyak lomba lain yang saya ikuti tapi nggak ditulis di sini.", en: "I entered plenty of others that aren’t on this list." },
      link: { id: "Cerita esports lengkapnya", en: "The full esports story" },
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
      text: { id: "Sekarang saya angkatan pertama S1 Kecerdasan Artifisial UI. Matematika, perangkat keras, sampai proyek produknya disusun ulang buat AI.", en: "These days I’m in the first cohort of Universitas Indonesia’s AI degree. The maths, the hardware and the product work are all rebuilt around AI." },
      link: { id: "Bedanya sama Ilmu Komputer", en: "How it differs from computer science" },
    },
  });
