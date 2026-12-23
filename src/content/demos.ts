import { z } from "zod";
import { asset, both, same, text, type Both } from "./both";
import seatData from "./seats.json";

const pic = z.object({ src: asset, alt: both });

export const ring = z
  .object({ note: both, start: both, pick: both, drop: both, failed: both, sizes: both, save: both, again: both, close: both, open: both, cut: both, small: both })
  .parse({
    note: { id: "Fotonya buatan Google Flow. Latarnya dihapus lebih dulu dengan PutaranFile yang asli; irisan lainnya dikerjakan browser kamu sekarang.", en: "The photo was made in Google Flow. Its background was removed beforehand with the real PutaranFile; the other slices run in your browser right now." },
    start: { id: "Seret fotonya", en: "Drag the photo" },
    pick: { id: "Pilih satu irisan", en: "Pick a slice" },
    drop: { id: "Lepas untuk {n}", en: "Let go for {n}" },
    failed: { id: "Gagal. Coba irisan lain.", en: "That didn’t work. Try another slice." },
    sizes: { id: "{a} jadi {b}", en: "{a} to {b}" },
    save: { id: "Simpan", en: "Save" },
    again: { id: "Ulangi", en: "Again" },
    close: { id: "Tutup cincin", en: "Close the ring" },
    open: { id: "kapurung.jpg, buka cincin", en: "kapurung.jpg, open the ring" },
    cut: { id: "Hapus latar", en: "Remove BG" },
    small: { id: "Kecilkan", en: "Shrink" },
  });

/** Lines and spellings from Bahasa Dugong’s own test set, ml-training/datasets/eval_16lang_lines.json. */
export const sing = z
  .object({ means: both, hear: both, languages: both, phrases: z.array(z.object({ language: both, code: text, text, read: text, means: both })).min(2) })
  .parse({
    means: { id: "Artinya", en: "Means" },
    hear: { id: "Dengar aslinya", en: "Hear the original" },
    languages: { id: "Pilih bahasa", en: "Pick a language" },
    phrases: [
      { language: { id: "Korea", en: "Korean" }, code: "ko-KR", text: "보고 싶어요", read: "bogo sipoyo", means: { id: "Aku kangen kamu", en: "I miss you" } },
      { language: { id: "Jepang", en: "Japanese" }, code: "ja-JP", text: "桜が咲く", read: "sakura ga saku", means: { id: "Bunga sakura mekar", en: "The cherry trees bloom" } },
      { language: { id: "Prancis", en: "French" }, code: "fr-FR", text: "Bonne nuit mon ange", read: "bon nyui mong angz", means: { id: "Selamat malam, malaikatku", en: "Good night, my angel" } },
      { language: same("Thai"), code: "th-TH", text: "ไม่เป็นไร", read: "mai pen rai", means: { id: "Tidak apa-apa", en: "Never mind" } },
      { language: same("Mandarin"), code: "zh-CN", text: "生日快乐", read: "syeng ri kwai le", means: { id: "Selamat ulang tahun", en: "Happy birthday" } },
      { language: { id: "Jerman", en: "German" }, code: "de-DE", text: "Der Mond scheint", read: "der mont syaint", means: { id: "Bulan bersinar", en: "The moon is shining" } },
    ],
  });

export const toolmate = z
  .object({ next: both, note: both, steps: z.array(pic.extend({ title: both, text: both })).length(4) })
  .parse({
    next: { id: "Lanjut", en: "Next" },
    note: { id: "Tangkapan layar aplikasinya, dengan data contoh.", en: "Screens from the app, with sample data." },
    steps: [
      { src: "/assets/work/toolmate-scan.webp", alt: { id: "Layar pindai dengan foto AC yang bocor", en: "Scan screen with a photo of a leaking air conditioner" }, title: { id: "Foto", en: "Photo" }, text: { id: "Potret kerusakannya dan centang gejalanya.", en: "Photograph the problem and tick the symptoms." } },
      { src: "/assets/work/toolmate-diagnosis.webp", alt: { id: "Laporan keamanan berisiko tinggi dengan nomor darurat", en: "High-risk safety report with emergency numbers" }, title: { id: "Cek bahaya", en: "Danger check" }, text: { id: "AI memberi skor, aturan biasa yang memutuskan.", en: "AI gives a score, plain rules decide." } },
      { src: "/assets/work/toolmate-technicians.webp", alt: { id: "Peta dan daftar teknisi terverifikasi", en: "Map and list of verified technicians" }, title: { id: "Teknisi", en: "Technician" }, text: { id: "Yang terdekat, di peta, dengan jadwal kosongnya.", en: "The nearest ones, on a map, with open slots." } },
      { src: "/assets/work/toolmate-escrow.webp", alt: { id: "Lembar pembayaran QRIS untuk biaya cek", en: "QRIS payment sheet for the inspection fee" }, title: { id: "Bayar aman", en: "Safe payment" }, text: { id: "Uangnya ditahan sampai kamu bilang beres.", en: "The money is held until you say it’s fixed." } },
    ],
  });

export const lumi = z
  .object({ note: both, open: both, close: both, day: both, schedule: both, now: both, due: both, rain: both, city: both, umbrella: both, classes: z.array(z.object({ name: both, at: text, color: text, now: z.boolean().optional() })).length(3), week: z.array(z.object({ day: both, sky: z.enum(["sun", "part", "rain", "storm"]), high: z.number(), wet: z.number() })).length(5) })
  .parse({
    note: { id: "Tiruan kecil panel aslinya, dengan data contoh.", en: "A small replica of the real panel, with sample data." },
    open: { id: "Buka Lumi", en: "Open Lumi" },
    close: { id: "Lipat Lumi", en: "Fold Lumi" },
    day: { id: "Selasa, 15 Des", en: "Tue, 15 Dec" },
    schedule: { id: "Jadwal hari ini", en: "Today’s classes" },
    now: { id: "Sekarang", en: "Now" },
    due: { id: "Laporan Lab 3, 18 jam lagi", en: "Lab Report 3 due in 18 h" },
    rain: { id: "Gerimis mulai 14.00", en: "Light rain from 14:00" },
    city: { id: "Kota Contoh, BMKG + Open-Meteo", en: "Sample City, BMKG + Open-Meteo" },
    umbrella: { id: "Bawa payung sebelum kelas 13.00", en: "Bring an umbrella to your 13:00 class" },
    classes: [
      { name: { id: "Struktur Data", en: "Data Structures" }, at: "08:00, 2.2301", color: "#5B9DF5" },
      { name: { id: "Aljabar Linear", en: "Linear Algebra" }, at: "10:00, A1.04", color: "#45DD7F", now: true },
      { name: { id: "Sistem Operasi", en: "Operating Systems" }, at: "13:00, Lab 1", color: "#F7B733" },
    ],
    week: [
      { day: { id: "Sen", en: "Mon" }, sky: "part", high: 31, wet: 20 },
      { day: { id: "Sel", en: "Tue" }, sky: "rain", high: 29, wet: 80 },
      { day: { id: "Rab", en: "Wed" }, sky: "storm", high: 28, wet: 70 },
      { day: { id: "Kam", en: "Thu" }, sky: "part", high: 31, wet: 30 },
      { day: { id: "Jum", en: "Fri" }, sky: "sun", high: 33, wet: 10 },
    ],
  });

/** Scores and neck angles for all 234 seats, computed by titiket.com’s own engine (RegularStudio, viewer 170 cm). */
export const seats = z
  .object({
    note: both,
    screen: both,
    seat: both,
    row: both,
    number: both,
    neckUp: both,
    neckFlat: both,
    grades: z.array(both).length(4),
    film: pic,
    xs: z.array(z.number()).length(18),
    rows: z.array(z.object({ row: text, floor: z.number(), z: z.number(), scores: z.array(z.number()).length(18), neck: z.array(z.number()).length(18) })).length(13),
  })
  .parse({
    note: { id: "Versi sederhana. Skornya dihitung mesin titiket.com yang asli untuk studio 234 kursi. Makin gelap kursinya, makin bagus pandangannya.", en: "A simplified view. The scores come from titiket.com’s own engine, for a 234-seat cinema. The darker the seat, the better the view." },
    screen: { id: "Layar", en: "Screen" },
    seat: { id: "Kursi", en: "Seat" },
    row: { id: "Baris", en: "Row" },
    number: { id: "Nomor kursi", en: "Seat number" },
    neckUp: { id: "leher mendongak {n}°", en: "neck tilted up {n}°" },
    neckFlat: { id: "leher santai", en: "neck relaxed" },
    grades: [{ id: "Kurang", en: "Poor" }, { id: "Cukup", en: "Fair" }, { id: "Sangat baik", en: "Very good" }, { id: "Sempurna", en: "Perfect" }],
    film: { src: "/assets/film/artfest.webp", alt: { id: "Layar bioskop memutar Through The Clock", en: "Cinema screen showing Through The Clock" } },
    ...seatData,
  });

export const grade = {
  source: { src: "/assets/photos/shanghai-skyline.webp", width: 1446, height: 808, alt: { id: "Langit senja Lujiazui di Shanghai dengan kapal wisata putih di sungai", en: "The Lujiazui skyline in Shanghai at blue hour, with a white tour boat on the river" } },
  original: { id: "Asli", en: "Original" },
  matched: { id: "Ditiru", en: "Matched" },
  compare: { id: "Bandingkan asli dan hasil", en: "Compare original and matched" },
  copy: { id: "Tiru warna dari", en: "Copy the colour of" },
  strength: { id: "Kekuatan", en: "Strength" },
  note: { id: "Simulasi di browser dengan foto saya sendiri. Panel aslinya menulis tabel warna di After Effects.", en: "A browser simulation on my own photo. The real panel writes a colour table inside After Effects." },
  looks: [
    { id: "forest", name: { id: "Hutan", en: "Forest" }, src: "/assets/demo/look-forest.webp" },
    { id: "crowd", name: { id: "Keramaian", en: "Crowd" }, src: "/assets/demo/look-crowd.webp" },
    { id: "violet", name: { id: "Ungu", en: "Violet" }, src: "/assets/demo/look-violet.webp" },
  ],
} satisfies { source: { src: string; width: number; height: number; alt: Both } } & Record<string, unknown>;

export const bargain = z
  .object({ title: both, note: both, hello: both, prices: z.array(z.number()).length(3), offer: both, floor: both, ask: both, deal: both, dealt: both, wait: both, approve: both, approved: both, again: both })
  .parse({
    title: { id: "Tawar CustomFlow", en: "Bargain with CustomFlow" },
    note: { id: "Simulasi dengan produk dan harga contoh.", en: "A simulation with a sample product and prices." },
    hello: { id: "Halo! 100 tote bag sablon, Rp{n} per buah.", en: "Hi! 100 printed tote bags, Rp{n} each." },
    prices: [50000, 47500, 45000],
    offer: { id: "Boleh, jadi Rp{n} per buah.", en: "Alright, Rp{n} each." },
    floor: { id: "Rp{n} sudah harga terendah saya.", en: "Rp{n} is the lowest I can go." },
    ask: { id: "Boleh kurang?", en: "Can you go lower?" },
    deal: { id: "Oke, deal", en: "OK, deal" },
    dealt: { id: "Siap. Tagihan uang mukanya sudah saya kirim.", en: "Great. I’ve sent the deposit invoice." },
    wait: { id: "Menunggu penjual mengecek uang muka", en: "Waiting for the seller to check the deposit" },
    approve: { id: "Setujui sebagai penjual", en: "Approve as the seller" },
    approved: { id: "Uang muka diterima, pesanan mulai dikerjakan.", en: "Deposit received, your order has started." },
    again: { id: "Ulangi", en: "Start over" },
  });

export const snapbar = z
  .object({ title: both, note: both, shoot: both, clear: both, shots: z.array(pic).length(4) })
  .parse({
    title: { id: "Rak SnapBar", en: "The SnapBar shelf" },
    note: { id: "Tampilan asli dari kode aplikasinya, dengan screenshot contoh.", en: "The real interface, rendered from the app’s code with sample screenshots." },
    shoot: { id: "Ambil screenshot", en: "Take a screenshot" },
    clear: { id: "Kosongkan rak", en: "Clear the shelf" },
    shots: [
      { id: "Rak kosong", en: "An empty shelf" },
      { id: "Satu screenshot di rak", en: "One screenshot on the shelf" },
      { id: "Dua screenshot, yang terbaru sudah tersalin", en: "Two screenshots, the newest already copied" },
      { id: "Tiga screenshot, yang terbaru sudah tersalin", en: "Three screenshots, the newest already copied" },
    ].map((alt, i) => ({ src: `/assets/demo/snapbar-${i}.webp`, alt })),
  });

export const skillsDemo = z.object({ ask: both, runs: both }).parse({
  ask: { id: "Kasih tugas", en: "Give it a job" },
  runs: { id: "Yang bekerja", en: "Who handles it" },
});
