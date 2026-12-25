import { z } from "zod";
import { asset, both, same, text } from "./both";

/** Lines and spellings from Bahasa Dugong’s own test set, ml-training/datasets/eval_16lang_lines.json. */
export const songs = z
  .object({ title: both, note: both, lines: z.array(z.object({ language: both, code: text, text, read: text, means: both })).min(2) })
  .parse({
    title: { id: "Baca keras-keras.", en: "Read these out loud." },
    note: { id: "Enam baris dari soal uji modelnya sendiri.", en: "Six lines from the model’s own test set, in Indonesian spelling." },
    lines: [
      { language: { id: "Korea", en: "Korean" }, code: "ko", text: "보고 싶어요", read: "bogo sipoyo", means: { id: "Aku kangen kamu", en: "I miss you" } },
      { language: { id: "Jepang", en: "Japanese" }, code: "ja", text: "桜が咲く", read: "sakura ga saku", means: { id: "Bunga sakura mekar", en: "The cherry trees bloom" } },
      { language: { id: "Prancis", en: "French" }, code: "fr", text: "Bonne nuit mon ange", read: "bon nyui mong angz", means: { id: "Selamat malam, malaikatku", en: "Good night, my angel" } },
      { language: same("Thai"), code: "th", text: "ไม่เป็นไร", read: "mai pen rai", means: { id: "Tidak apa-apa", en: "Never mind" } },
      { language: same("Mandarin"), code: "zh-Hans", text: "生日快乐", read: "syeng ri kwai le", means: { id: "Selamat ulang tahun", en: "Happy birthday" } },
      { language: { id: "Jerman", en: "German" }, code: "de", text: "Der Mond scheint", read: "der mont syaint", means: { id: "Bulan bersinar", en: "The moon is shining" } },
    ],
  });

/** ToolMate, screen by screen. The words of each step come from work.ts, in the same order. */
export const screens = z.array(z.object({ src: asset, alt: both })).length(4).parse([
  { src: "/assets/rekaman/toolmate-4.webp", alt: { id: "Layar pindai dengan foto AC yang bocor", en: "Scan screen with a photo of a leaking air conditioner" } },
  { src: "/assets/rekaman/toolmate-1.webp", alt: { id: "Laporan keamanan berisiko tinggi dengan nomor darurat", en: "High-risk safety report with emergency numbers" } },
  { src: "/assets/rekaman/toolmate-2.webp", alt: { id: "Peta dan daftar teknisi terverifikasi", en: "Map and list of verified technicians" } },
  { src: "/assets/rekaman/toolmate-3.webp", alt: { id: "Pembayaran contoh Rp 35.000 yang ditahan sampai perbaikannya beres", en: "A sample payment of Rp 35,000, held until the repair is done" } },
]);

/** Every seat, read out of the running app: public/assets/rekaman/titiket-seats.json says how. */
export const stadium = z.object({ alt: both, note: both }).parse({
  alt: { id: "Model stadion GBK dari atas, setiap kursinya digambar satu per satu", en: "The GBK stadium model from above, with every single seat drawn" },
  note: { id: "Semua kursi di stadionnya, dengan letak dan warna kategori dari aplikasinya. Bisa diputar.", en: "Every seat in the stadium, placed and coloured as it is in the app. Give it a spin." },
});

/**
 * Three colour tables written by peniruwarna’s own engine: Evans’ Shanghai photo as the footage, three frames of his
 * own work as references, strength 1. A table is a 33-step cube laid out as a strip, blue by blue.
 */
export const grade = z
  .object({
    source: z.object({ src: asset, width: z.number(), height: z.number(), alt: both }),
    original: both,
    matched: both,
    compare: both,
    copy: both,
    strength: both,
    note: both,
    cube: z.object({ title: both, text: both, alt: both }),
    looks: z.array(z.object({ id: text, name: both, src: asset, table: asset })).length(3),
    /** Names from the panel’s README. */
    layers: z.array(z.object({ name: text, text: both })).length(5),
  })
  .parse({
    source: { src: "/assets/photos/shanghai-skyline.webp", width: 1446, height: 808, alt: { id: "Langit senja Lujiazui di Shanghai dengan kapal wisata putih di sungai", en: "The Lujiazui skyline in Shanghai at blue hour, with a white tour boat on the river" } },
    original: { id: "Asli", en: "Original" },
    matched: { id: "Ditiru", en: "Matched" },
    compare: { id: "Geser batas antara foto asli dan hasilnya", en: "Move the line between the original and the match" },
    copy: { id: "Tiru warna dari", en: "Copy the colour of" },
    strength: { id: "Kekuatan", en: "Strength" },
    note: { id: "Foto saya sendiri, dari Shanghai. Tabel warnanya ditulis mesin peniruwarna yang asli, browser kamu tinggal memasangnya.", en: "My own photo, from Shanghai. The real peniruwarna engine wrote the colour tables, your browser only applies them." },
    cube: {
      title: { id: "Begini isi tabelnya", en: "Inside the table" },
      text: { id: "Setiap titik itu satu warna. Tempat awalnya warna asli, tempat akhirnya warna yang ditiru.", en: "Each dot is one colour. It starts where the original is and ends where the match wants it." },
      alt: { id: "Kubus warna yang titik-titiknya bergeser mengikuti tabel dari mesin peniruwarna", en: "A cube of colours whose dots move to where peniruwarna’s table sends them" },
    },
    looks: [
      { id: "forest", name: { id: "Hutan", en: "Forest" }, src: "/assets/demo/look-forest.webp", table: "/assets/demo/lut-forest.png" },
      { id: "crowd", name: { id: "Penonton", en: "Crowd" }, src: "/assets/demo/look-crowd.webp", table: "/assets/demo/lut-crowd.png" },
      { id: "violet", name: { id: "Ungu", en: "Violet" }, src: "/assets/demo/look-violet.webp", table: "/assets/demo/lut-violet.png" },
    ],
    layers: [
      { name: "CST In", text: { id: "Mengubah log kamera ke Rec.709.", en: "Turns camera log into Rec.709." } },
      { name: "Pre-Balance", text: { id: "Menyetel terang dan white balance dulu.", en: "Sets exposure and white balance first." } },
      { name: "Film Match", text: { id: "Tabel warna hasil tiruannya. Opacity layer ini jadi kekuatannya.", en: "The matched colour table. This layer’s opacity is the strength." } },
      { name: "Skin & Color Tweak", text: { id: "Kosong, buat disetel sendiri.", en: "Left empty, for your own changes." } },
      { name: "Film Texture", text: { id: "Glow dan grain. Awalnya mati.", en: "Glow and grain. Off until you switch it on." } },
    ],
  });

/** SnapBar’s own ShelfView, drawn by the app’s code with sample screenshots. */
export const shelf = z
  .object({ note: both, shots: z.array(z.object({ src: asset, width: z.number(), height: z.number(), alt: both })).length(3) })
  .parse({
    note: { id: "Tampilan asli SnapBar, dengan screenshot contoh.", en: "SnapBar’s real interface, with sample screenshots." },
    shots: [
      { id: "Rak SnapBar yang masih kosong", en: "An empty SnapBar shelf" },
      { id: "Dua screenshot di rak SnapBar", en: "Two screenshots on the SnapBar shelf" },
      { id: "Rak SnapBar penuh, screenshot terbaru sudah tersalin", en: "A full SnapBar shelf, the newest screenshot already copied" },
    ].map((alt, i) => ({ src: `/assets/demo/shelf-${i * 2}.webp`, width: 1400, height: 1800, alt })),
  });
