import { z } from "zod";
import { asset, both, photo, text } from "./both";

const moment = z.object({ poster: asset, video: asset.optional(), width: z.number(), height: z.number(), alt: both, title: both, text: both });

export const story = z
  .object({
    tab: both,
    title: both,
    lead: both,
    photo: photo.omit({ caption: true }),
    /** The three cities in the order he lived in them, at their real coordinates. */
    route: z.array(z.object({ id: text, name: text, lat: z.number(), lon: z.number(), why: both })).length(3),
    palopo: z.object({ text: z.array(both), foodTitle: both, dishes: z.array(z.object({ name: text, text: both })).length(3) }),
    turn: z.object({ title: both, had: z.array(both).length(4), hadLabel: both, missing: z.array(both).length(2), missingLabel: both, text: z.array(both) }),
    exam: z.object({ title: both, text: both, marks: z.array(z.object({ value: both, label: both })).length(2), source: both, moments: z.array(moment).length(3) }),
    before: z.object({ title: both, text: both, photo: moment }),
    school: z.object({ title: both, text: z.array(both), photos: z.array(photo) }),
    now: z.object({ title: both, text: z.array(both), photos: z.array(photo).min(1) }),
  })
  .parse({
    tab: { id: "Cerita Evans Kano", en: "The story of Evans Kano" },
    title: { id: "Dipanggil Palopo", en: "They call me Palopo" },
    lead: { id: "Dari Palopo ke Malang, terus ke jurusan AI di Depok.", en: "From Palopo to Malang, then to an AI degree in Depok." },
    photo: { src: "/assets/people/evans.jpg", width: 800, height: 1000, alt: { id: "Evans berkacamata, memakai kaus biru muda dan ransel", en: "Evans in glasses, a pale blue T-shirt and a backpack" } },
    route: [
      { id: "palopo", name: "Palopo", lat: -2.99, lon: 120.2, why: { id: "Berangkat dari sini", en: "Where it starts" } },
      { id: "malang", name: "Malang", lat: -7.97, lon: 112.63, why: { id: "2023, buat SMA", en: "2023, for senior high" } },
      { id: "depok", name: "Depok", lat: -6.36, lon: 106.83, why: { id: "2026, buat kuliah AI", en: "2026, for the AI degree" } },
    ],
    palopo: {
      text: [
        { id: "Saya dari Palopo, kota di Sulawesi Selatan. Tahun 2023 saya pindah ke Malang buat SMA di Kolese Santo Yusup.", en: "I’m from Palopo, a city in South Sulawesi. In 2023 I moved to Malang for senior high at Kolese Santo Yusup." },
        { id: "Hampir nggak ada yang tahu Palopo itu di mana. Daripada jelasin terus, saya terima aja dipanggil Palopo. Sampai sekarang namanya masih kepakai di GitHub saya, xvierpalopo.", en: "Hardly anyone knew where that was. Rather than keep explaining, I let people call me Palopo. The name still lives in my GitHub handle, xvierpalopo." },
      ],
      foodTitle: { id: "Kalau ke Palopo, makan ini", en: "If you ever go, eat this" },
      dishes: [
        { name: "Kapurung", text: { id: "Bola sagu di kuah sayur, pakai ikan atau udang.", en: "Sago dumplings in a broth with vegetables and fish or prawns." } },
        { name: "Pacco", text: { id: "Ikan mentah, matangnya pakai asam jeruk.", en: "Raw fish cured in citrus." } },
        { name: "Dangkot", text: { id: "Bebek atau ayam, dimasak pedas sampai kering.", en: "Duck or chicken cooked down until dry and very spicy." } },
      ],
    },
    turn: {
      title: { id: "Banting arah", en: "Changing course" },
      hadLabel: { id: "Yang saya ambil di SMA", en: "What I took in high school" },
      had: [{ id: "Biologi", en: "Biology" }, { id: "Kimia", en: "Chemistry" }, { id: "Ekonomi", en: "Economics" }, { id: "Informatika", en: "Informatics" }],
      missingLabel: { id: "Yang nggak pernah saya ambil", en: "What I never took" },
      missing: [{ id: "Matematika Lanjut", en: "Advanced Maths" }, { id: "Fisika", en: "Physics" }],
      text: [
        { id: "Terus saya pilih Informatika dan AI. Dua pelajaran yang paling dibutuhkan malah yang nggak pernah saya ambil.", en: "Then I picked Informatics and AI, which lean hardest on the two subjects I’d never taken." },
        { id: "Jalur rapor jadi nggak realistis. Tinggal satu pintu: UTBK-SNBT.", en: "Getting in on school records stopped being realistic. One door was left: UTBK-SNBT, the national entrance exam." },
      ],
    },
    exam: {
      title: { id: "Satu ujian buat masuk", en: "One exam to get in" },
      text: { id: "Kelas 12 saya les di PROSUS INTEN dan ngejar semuanya dari awal: matematika, bahasa, sampai biologi dari jurnal. Try out demi try out, posisinya naik. Tahun 2026 saya masuk Universitas Indonesia.", en: "In 12th grade I took extra classes at PROSUS INTEN and started everything over: maths, languages, even biology out of a journal. Mock exam after mock exam, the ranking climbed. In 2026 I got into Universitas Indonesia." },
      marks: [
        { value: { id: "Top 5", en: "Top 5" }, label: { id: "di try out ke-6", en: "in mock exam 6" } },
        { value: { id: "Peringkat 1", en: "1st" }, label: { id: "di try out ke-9", en: "in mock exam 9" } },
      ],
      source: { id: "PROSUS INTEN. Pernah dimuat di Instagram Latbang Prosus Inten.", en: "PROSUS INTEN. Posted at the time on the Latbang Prosus Inten Instagram." },
      moments: [
        { poster: "/assets/story/books.webp", video: "/assets/story/books.mp4", width: 360, height: 640, alt: { id: "Meja toko buku penuh buku persiapan UTBK-SNBT 2026", en: "A bookstore table covered in UTBK-SNBT 2026 preparation books" }, title: { id: "Beli bukunya", en: "Buying the books" }, text: { id: "Tulisan di story-nya: celengan pecah.", en: "The caption on the story: piggy bank smashed." } },
        { poster: "/assets/story/h99.webp", video: "/assets/story/h99.mp4", width: 360, height: 640, alt: { id: "Evans menulis di meja belajar", en: "Evans writing at a desk" }, title: { id: "H-99", en: "99 days left" }, text: { id: "Belajar, tapi update-nya tetap diedit pakai lagu.", en: "Studying, with the update still cut to a song." } },
        { poster: "/assets/story/biology.webp", video: "/assets/story/biology.mp4", width: 360, height: 640, alt: { id: "Evans membaca malam hari, lalu catatan perkecambahan dan halaman jurnal botani", en: "Evans reading at night, then notes on germination and a page from a botany journal" }, title: { id: "Sampai baca jurnal", en: "Down to the journals" }, text: { id: "Satu topik biologi, satu artikel jurnal soal biji serealia.", en: "One biology topic, one journal article about cereal grains." } },
      ],
    },
    before: {
      title: { id: "Awalnya matematika", en: "It started with maths" },
      text: { id: "Sebelum bikin aplikasi dan video, saya ikut lomba matematika, termasuk Math Action 2021 dan 2022. Ini tumpukan pialanya di Juni 2023, pas sebelum masuk SMA.", en: "Before the apps and the videos there were maths competitions, including Math Action in 2021 and 2022. This is the pile in June 2023, just before high school." },
      photo: { poster: "/assets/photos/trophies.webp", width: 1092, height: 1092, alt: { id: "Tumpukan piala, medali, dan kartu peserta lomba matematika", en: "A pile of trophies, medals and badges from maths competitions" }, title: { id: "Juni 2023", en: "June 2023" }, text: { id: "Foto sendiri.", en: "My own photo." } },
    },
    school: {
      title: { id: "Pegang kamera di OSIS", en: "Behind the camera at school" },
      text: [
        { id: "Saya pengurus OSIS TA 2024/2025, di Sekbid 3, Seni dan Budaya. Saya jadi ketua multimedia dan dokumentasi buat Artfest dan MPLS. Teaser Through The Clock datangnya dari situ.", en: "I was on the 2024/2025 student council, in the arts and culture section, and led multimedia and documentation for Artfest and new student orientation. The Through The Clock teaser came out of that." },
        { id: "Di 2024 saya juga jadi panitia Kosayu Olympic League, makanya tahun itu saya nggak ikut main Mobile Legends.", en: "In 2024 I also helped run the Kosayu Olympic League, which is why I sat out the Mobile Legends that year." },
      ],
      photos: [
        { src: "/assets/people/osis-sekbid-3.webp", width: 960, height: 1280, alt: { id: "Delapan anggota Sekbid 3 berseragam PDH hitam, berpose dengan tangan mencakar", en: "Eight section 3 members in black uniform shirts making claw hands" }, caption: { id: "Sekbid 3, lagi pakai PDH.", en: "Section 3, in uniform for once." } },
        { src: "/assets/people/osis-penyegaran-2025.webp", width: 1800, height: 1350, alt: { id: "Sekbid 3 OSIS duduk bersama di depan spanduk Penyegaran 2025", en: "Student council section 3 sitting together in front of the Penyegaran 2025 banner" }, caption: { id: "Penyegaran OSIS, 23 Maret 2025.", en: "The student council retreat, 23 March 2025." } },
        { src: "/assets/people/osis-sekbid-3-prom-night.webp", width: 1280, height: 720, alt: { id: "Delapan anggota Sekbid 3 berpakaian formal di Prom Night", en: "Eight section 3 members in formal wear at Prom Night" }, caption: { id: "Sekbid 3 di Prom Night 2026.", en: "Section 3 at Prom Night 2026." } },
      ],
    },
    now: {
      title: { id: "Sekarang", en: "Now" },
      text: [
        { id: "Saya angkatan pertama S1 Kecerdasan Artifisial di Fasilkom UI. Sambil kuliah saya garap ToolMate versi kedua, yang harus jalan dengan teknisi dan pembayaran beneran.", en: "I’m in the first cohort of the Artificial Intelligence degree at Universitas Indonesia. On the side there’s the second version of ToolMate, the one that has to run with real technicians and real payments." },
        { id: "Target sepuluh tahun: nulis novel bahasa Inggris.", en: "The ten-year goal: write a novel in English." },
      ],
      photos: [
        { src: "/assets/people/rektorat-ui-2026.webp", width: 720, height: 1280, alt: { id: "Berjaket kuning UI di depan gedung Rektorat", en: "In the yellow UI jacket in front of the Rektorat building" }, caption: { id: "Rektorat UI, Depok.", en: "The Rektorat, UI Depok." } },
        { src: "/assets/people/pmb-ui-2026.webp", width: 1800, height: 1350, alt: { id: "Mahasiswa baru berkemeja putih berkerumun di aula, satu orang mengangkat buku Mantappu Jiwa", en: "New students in white shirts crowded together in a hall, one of them holding up Mantappu Jiwa" }, caption: { id: "PMB UI, waktu Jerome Polin datang.", en: "New student days at UI, when Jerome Polin came by." } },
        { src: "/assets/people/oh-fasilkom-2026-staff.webp", width: 1350, height: 1800, alt: { id: "Empat belas staf OH Fasilkom UI 2026 di depan layar Welcoming Staff", en: "Fourteen OH Fasilkom UI 2026 staff in front of the Welcoming Staff screen" }, caption: { id: "Bareng staf OH Fasilkom UI 2026.", en: "With the OH Fasilkom UI 2026 staff." } },
      ],
    },
  });
