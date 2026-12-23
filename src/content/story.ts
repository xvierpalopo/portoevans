import { z } from "zod";
import { asset, both, hex, text } from "./both";

const clip = z.object({ poster: asset, video: asset, tall: asset, tallVideo: asset, alt: both });
const moment = z.object({ poster: asset, video: asset.optional(), width: z.number(), height: z.number(), alt: both, title: both, text: both });

export const story = z
  .object({
    tab: both,
    title: both,
    lead: both,
    photo: z.object({ src: asset, width: z.number(), height: z.number(), alt: both }),
    palopo: z.object({ color: hex, clip, text: z.array(both), foodTitle: both, food: clip, dishes: z.array(z.object({ name: text, text: both })).length(3) }),
    turn: z.object({ title: both, had: z.array(both).length(4), hadLabel: both, missing: z.array(both).length(2), missingLabel: both, text: z.array(both) }),
    exam: z.object({ color: hex, title: both, clip, text: both, marks: z.array(z.object({ value: both, label: both })).length(2), source: both, moments: z.array(moment).length(3) }),
    before: z.object({ title: both, text: both, photo: moment }),
    now: z.object({ title: both, text: z.array(both) }),
  })
  .parse({
    tab: { id: "Cerita Evans Kano", en: "The story of Evans Kano" },
    title: { id: "Dipanggil Palopo", en: "They call me Palopo" },
    lead: { id: "Dari kota di Sulawesi Selatan, ke Malang, ke jurusan AI di Depok.", en: "From a city in South Sulawesi, to Malang, to an AI degree in Depok." },
    photo: { src: "/assets/people/evans.jpg", width: 800, height: 1000, alt: { id: "Evans berkacamata, memakai kaus biru muda dan ransel", en: "Evans in glasses, a pale blue T-shirt and a backpack" } },
    palopo: {
      color: "#FFC2CC",
      clip: { poster: "/assets/flow/harbour.webp", video: "/assets/flow/harbour.mp4", tall: "/assets/flow/harbour-tall.webp", tallVideo: "/assets/flow/harbour-tall.mp4", alt: { id: "Miniatur kota pelabuhan kecil dengan dermaga kayu, lampu rumahnya menyala satu per satu", en: "A miniature harbour town with a wooden jetty, its house lights coming on one by one" } },
      text: [
        { id: "Saya dari Palopo, kota di Sulawesi Selatan. Tahun 2023 saya pindah ke Malang untuk SMA di Kolese Santo Yusup.", en: "I’m from Palopo, a city in South Sulawesi. In 2023 I moved to Malang for senior high at Kolese Santo Yusup." },
        { id: "Hampir tidak ada yang tahu Palopo itu di mana. Daripada menjelaskan terus, saya terima saja dipanggil Palopo. Sampai sekarang nama itu ada di akun GitHub saya, xvierpalopo.", en: "Hardly anyone knew where Palopo was. Instead of explaining it every time, I let people call me Palopo. It’s still in my GitHub name, xvierpalopo." },
      ],
      foodTitle: { id: "Kalau ke Palopo, makan ini", en: "If you ever go, eat this" },
      food: { poster: "/assets/flow/food.webp", video: "/assets/flow/food.mp4", tall: "/assets/flow/food-tall.webp", tallVideo: "/assets/flow/food-tall.mp4", alt: { id: "Miniatur meja kayu dengan semangkuk kapurung, sepiring pacco, dan dangkot", en: "A miniature wooden table with a bowl of kapurung, a plate of pacco, and dangkot" } },
      dishes: [
        { name: "Kapurung", text: { id: "Bola sagu dalam kuah berisi sayur dan ikan atau udang.", en: "Sago dumplings in a broth with vegetables and fish or prawns." } },
        { name: "Pacco", text: { id: "Ikan mentah yang dimatangkan dengan asam jeruk.", en: "Raw fish cured in citrus." } },
        { name: "Dangkot", text: { id: "Daging bebek atau ayam yang dimasak pedas sampai kering.", en: "Duck or chicken cooked down until dry and very spicy." } },
      ],
    },
    turn: {
      title: { id: "Banting arah", en: "Changing course" },
      hadLabel: { id: "Yang saya ambil di SMA", en: "What I took in high school" },
      had: [{ id: "Biologi", en: "Biology" }, { id: "Kimia", en: "Chemistry" }, { id: "Ekonomi", en: "Economics" }, { id: "Informatika", en: "Informatics" }],
      missingLabel: { id: "Yang tidak pernah saya ambil", en: "What I never took" },
      missing: [{ id: "Matematika Lanjut", en: "Advanced Maths" }, { id: "Fisika", en: "Physics" }],
      text: [
        { id: "Lalu saya memutuskan masuk Informatika dan AI. Dua pelajaran yang paling dibutuhkan justru yang tidak pernah saya ambil.", en: "Then I decided on Informatics and AI. The two subjects it leans on most were the two I’d never taken." },
        { id: "Jalur rapor jadi tidak realistis. Tinggal satu pintu: UTBK-SNBT.", en: "Getting in on school records stopped being realistic. One door was left: UTBK-SNBT, the national entrance exam." },
      ],
    },
    exam: {
      color: "#FFD873",
      title: { id: "Satu ujian buat masuk", en: "One exam to get in" },
      clip: { poster: "/assets/flow/desk.webp", video: "/assets/flow/desk.mp4", tall: "/assets/flow/desk-tall.webp", tallVideo: "/assets/flow/desk-tall.mp4", alt: { id: "Miniatur meja belajar malam hari, lampunya menyala dan lembar kalender beterbangan", en: "A miniature study desk at night; the lamp clicks on and calendar pages fly off" } },
      text: { id: "Kelas 12 saya les di PROSUS INTEN dan mengejar semuanya dari awal: matematika, bahasa, sampai biologi dari jurnal. Try out demi try out, posisinya naik. Tahun 2026 saya masuk Universitas Indonesia.", en: "In 12th grade I studied at PROSUS INTEN and caught up from scratch: maths, languages, even biology out of a journal. Mock exam after mock exam, the ranking climbed. In 2026 I got into Universitas Indonesia." },
      marks: [
        { value: { id: "Top 5", en: "Top 5" }, label: { id: "di try out ke-6", en: "in mock exam 6" } },
        { value: { id: "Peringkat 1", en: "1st" }, label: { id: "di try out ke-9", en: "in mock exam 9" } },
      ],
      source: { id: "PROSUS INTEN. Pernah dimuat di Instagram Latbang Prosus Inten.", en: "PROSUS INTEN. Posted at the time on the Latbang Prosus Inten Instagram." },
      moments: [
        { poster: "/assets/story/books.webp", video: "/assets/story/books.mp4", width: 360, height: 640, alt: { id: "Meja toko buku penuh buku persiapan UTBK-SNBT 2026", en: "A bookstore table covered in UTBK-SNBT 2026 preparation books" }, title: { id: "Beli bukunya", en: "Buying the books" }, text: { id: "Tulisan di story-nya: celengan pecah.", en: "The story caption says the piggy bank is broken." } },
        { poster: "/assets/story/h99.webp", video: "/assets/story/h99.mp4", width: 360, height: 640, alt: { id: "Evans menulis di meja belajar", en: "Evans writing at a desk" }, title: { id: "H-99", en: "99 days left" }, text: { id: "Belajar, tapi update-nya tetap diedit pakai lagu.", en: "Studying, with the update still cut to a song." } },
        { poster: "/assets/story/biology.webp", video: "/assets/story/biology.mp4", width: 360, height: 640, alt: { id: "Evans membaca malam hari, lalu catatan perkecambahan dan halaman jurnal botani", en: "Evans reading at night, then notes on germination and a page from a botany journal" }, title: { id: "Sampai baca jurnal", en: "Down to the journals" }, text: { id: "Satu topik biologi, satu artikel jurnal tentang biji serealia.", en: "One biology topic, one journal article about cereal grains." } },
      ],
    },
    before: {
      title: { id: "Awalnya matematika", en: "It started with maths" },
      text: { id: "Sebelum aplikasi dan video, saya ikut lomba matematika, termasuk Math Action 2021 dan 2022. Ini tumpukan pialanya di Juni 2023, tepat sebelum SMA.", en: "Before the apps and the videos there were maths competitions, including Math Action in 2021 and 2022. This is the pile in June 2023, just before high school." },
      photo: { poster: "/assets/photos/trophies.webp", width: 1092, height: 1092, alt: { id: "Tumpukan piala, medali, dan kartu peserta lomba matematika", en: "A pile of trophies, medals and badges from maths competitions" }, title: { id: "Juni 2023", en: "June 2023" }, text: { id: "Foto sendiri.", en: "My own photo." } },
    },
    now: {
      title: { id: "Sekarang", en: "Now" },
      text: [
        { id: "Saya angkatan pertama S1 Kecerdasan Artifisial di Fasilkom UI. Sambil kuliah saya mengerjakan ToolMate versi kedua, yang harus jalan dengan teknisi dan pembayaran sungguhan.", en: "I’m in the first cohort of the Artificial Intelligence degree at Universitas Indonesia. Alongside it I’m working on the second version of ToolMate, which has to run with real technicians and real payments." },
        { id: "Target sepuluh tahun: menulis novel berbahasa Inggris.", en: "The ten-year goal: write a novel in English." },
      ],
    },
  });
