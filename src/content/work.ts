import { z } from "zod";
import { arena } from "./arena";
import { asset, both, hex, https, photo, same, text, type Photograph } from "./both";
import { stack } from "./esports";
import { recordings, type Recording } from "./recordings";

const GH = "https://github.com/xvierpalopo";

const workSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: both,
  kind: both,
  color: hex,
  line: both,
  role: both,
  status: both,
  team: both.optional(),
  stack: z.array(text).min(2),
  links: z.array(z.object({ label: both, href: https, download: z.boolean().optional() })),
  /** Plain words where a download button would be, for anything that isn’t out yet. */
  soon: both.optional(),
  /** The picture of a film before it plays. */
  cover: z.object({ src: asset, video: asset.optional(), width: z.number(), height: z.number(), alt: both }).optional(),
  why: z.array(both).min(1),
  steps: z.array(z.object({ name: both, text: both })).min(3).max(6),
  proof: z.array(z.object({ value: both, label: both, source: both })),
  /** Real screens. The page uses them until a recording brings its own stills. */
  figures: z.array(photo).default([]),
  /** From the day itself. */
  photos: z.array(photo).default([]),
  lesson: both.optional(),
  limits: both.optional(),
});
export type Work = z.infer<typeof workSchema>;

const REPO = { id: "Repositori", en: "Repository" };

/** Only these two have a build Evans calls stable, both for the Mac. */
const DOWNLOADS = ["putaranfile", "lumi-lite"];
/** A release page, or a file a computer would install. */
const offersFile = (href: string) => /\/releases\b|\.(dmg|zip|exe|msi|pkg)$/i.test(href);
const downloadable = workSchema.refine((w) => w.links.every((l) => (l.download || offersFile(l.href) ? l.download === true && DOWNLOADS.includes(w.slug) : true)), {
  message: "Only PutaranFile and Lumi Lite for Mac may have a download button",
});

export const works = z.array(downloadable).length(10).parse([
  {
    slug: "putaranfile",
    name: same("PutaranFile"),
    kind: { id: "Aplikasi laptop", en: "Desktop app" },
    color: "#B9A2FF",
    line: { id: "Seret file ke cincinnya, beres.", en: "Drop a file on the ring and it’s done." },
    role: { id: "Desain, kode, film promo", en: "Design, code, promo film" },
    status: { id: "v0.4.0 untuk Mac", en: "v0.4.0 for Mac" },
    stack: ["Swift", "SwiftUI", "WPF", "BiRefNet", "MatAnyone", "FFmpeg", "Remotion"],
    links: [
      { label: { id: "Unduh untuk Mac", en: "Download for Mac" }, href: `${GH}/putaranfile/releases/latest`, download: true },
      { label: { id: "Lihat kodenya", en: "See the code" }, href: `${GH}/putaranfile` },
    ],
    soon: { id: "Versi Windows segera hadir", en: "Windows version coming soon" },
    why: [
      { id: "Situs hapus latar yang benar-benar gratis sudah hampir habis, dan yang tersisa mengembalikan gambar yang sudah dikecilkan. Bawaan macOS hasilnya kasar dan tidak bisa buat video.", en: "Truly free background removers have almost disappeared, and the ones left hand back a shrunken image. The one built into macOS is rough and can’t do video." },
      { id: "PutaranFile mengerjakan semuanya tanpa internet. Tahan Option, seret file, cincin kaca muncul di kursor. Lepas di salah satu irisan buat hapus latar, kecilkan ukuran, atau ubah format.", en: "PutaranFile does all of it offline. Hold Option, drag a file, and a glass ring opens at the cursor. Drop it on a slice to remove the background, shrink it or convert it." },
    ],
    steps: [
      { name: { id: "Tangkap", en: "Catch" }, text: { id: "Begitu ada file diseret sambil Option ditahan, cincinnya terbuka tepat di kursor.", en: "The app notices a drag with Option held down and opens the ring right at the cursor." } },
      { name: { id: "Sesuaikan", en: "Adapt" }, text: { id: "Isi irisannya mengikuti jenis file. Format yang sering dipakai pindah ke depan.", en: "The slices change with the file type. Formats you use often move to the front." } },
      { name: { id: "Potong", en: "Cut" }, text: { id: "BiRefNet mencari objek di foto, MatAnyone menangani video, lalu warna tepinya dibersihkan supaya tidak ada garis putih.", en: "BiRefNet finds the subject in photos, MatAnyone handles video, and the edge colours are cleaned so no white halo is left." } },
      { name: { id: "Simpan", en: "Save" }, text: { id: "Hasilnya ditaruh di sebelah file asli. File aslinya tidak pernah ditimpa.", en: "The result lands next to the original. The original is never overwritten." } },
    ],
    proof: [
      { value: same("270+"), label: { id: "format yang bisa diubah tanpa internet", en: "formats converted offline" }, source: REPO },
      { value: { id: "0,0%", en: "0.0%" }, label: { id: "CPU saat tidak dipakai", en: "CPU when idle" }, source: REPO },
      { value: same("7"), label: { id: "ukuran video, dari asli sampai 144p", en: "video sizes, from original down to 144p" }, source: { id: "Rilis v0.4.0", en: "v0.4.0 release" } },
    ],
    figures: [
      { src: "/assets/work/putaranfile-donut.webp", width: 1520, height: 1000, alt: { id: "Cincin kaca PutaranFile terbuka di atas beberapa file di desktop", en: "The PutaranFile glass ring open over a few files on the desktop" }, caption: { id: "Cincinnya terbuka tepat di kursor.", en: "The ring opens right at the cursor." } },
      { src: "/assets/work/putaranfile-control.webp", width: 1600, height: 1098, alt: { id: "Jendela Control Center dengan pengaturan cincin dan pratinjau", en: "Control Center window with ring settings and a preview" }, caption: { id: "Control Center, tempat memilih dan mengurutkan irisan.", en: "Control Center, where you choose and order the slices." } },
      { src: "/assets/rekaman/putaranfile-2.webp", width: 1920, height: 1080, alt: { id: "Sisi kedua cincin untuk sebuah video: 720p, WEBM, M4A, dan MKV", en: "The second side of the ring for a video: 720p, WEBM, M4A and MKV" }, caption: { id: "Sisi baliknya, untuk video.", en: "The other side, for a video." } },
    ],
    lesson: { id: "Python, FFmpeg, dan model fotonya ikut di dalam aplikasi. Orang tidak akan pasang Homebrew cuma buat mengecilkan foto.", en: "Python, FFmpeg and the photo model ship inside the app. Nobody installs Homebrew just to shrink a photo." },
    limits: { id: "Aplikasinya belum punya tanda tangan berbayar, jadi macOS dan Windows memberi peringatan saat pertama dibuka. Versi Windows tertinggal satu rilis dan belum diuji dengan GPU sungguhan.", en: "The builds aren’t signed with a paid certificate, so macOS and Windows warn you on first launch. Windows is one release behind and hasn’t been tested on a real GPU." },
  },
  {
    slug: "bahasa-dugong",
    name: same("Bahasa Dugong"),
    kind: { id: "AI di browser", en: "AI in the browser" },
    color: "#8CCBF7",
    line: { id: "Nyanyi lagu Korea pakai ejaan Indonesia.", en: "Sing in Korean using Indonesian spelling." },
    role: { id: "Desain, model AI, kode", en: "Design, AI model, code" },
    status: { id: "Sudah bisa dipakai, dua aplikasi", en: "Live, two apps" },
    stack: ["TypeScript", "Next.js", "PyTorch", "ONNX", "eSpeak-NG", "Kuromoji", "SVG"],
    links: [
      { label: { id: "Coba nyanyi", en: "Try singing" }, href: "https://dugonginaja.vercel.app" },
      { label: { id: "Belajar bahasanya", en: "Learn the language" }, href: "https://dugongin-inggris.vercel.app" },
      { label: { id: "Lihat kodenya", en: "See the code" }, href: `${GH}/dugonginaja` },
    ],
    why: [
      { id: "Tulisan Indonesia dibaca persis seperti ejaannya. Kalau bisa membaca “Cintaku”, pasti bisa mengucapkannya. Lirik Korea, Prancis, atau Arab tidak begitu, dan ejaan Latin yang beredar dibuat untuk penutur bahasa Inggris.", en: "Indonesian is read the way it’s spelled. If you can read “Cintaku”, you can say it. Korean, French or Arabic lyrics don’t give you that, and the usual romanisation is written for English speakers." },
      { id: "DugonginAja mengubah lirik asing jadi ejaan santai, seperti yang diketik teman di chat. Semuanya diproses di HP, jadi tidak ada biaya per lagu dan teksnya tidak ke mana-mana. DugonginBahasa pakai mesin yang sama buat belajar bicara 16 bahasa.", en: "DugonginAja turns foreign lyrics into the casual spelling a friend would text you. It all runs on the phone, so a song costs nothing to process and the text stays put. DugonginBahasa uses the same engine to teach speaking in 16 languages." },
    ],
    steps: [
      { name: { id: "Kenali", en: "Detect" }, text: { id: "Teks campuran dipisah menurut aksara dan bahasanya. Nama seperti Jakarta atau Spotify dibiarkan utuh.", en: "Mixed text is split by script and language. Names like Jakarta or Spotify stay intact." } },
      { name: { id: "Ucapkan", en: "Pronounce" }, text: { id: "Kata diubah jadi simbol bunyi dengan eSpeak-NG, Kuromoji untuk Jepang, dan aturan buatan sendiri untuk Korea, Mandarin, dan Thai.", en: "Words become phonetic symbols through eSpeak-NG, Kuromoji for Japanese, and hand-written rules for Korean, Mandarin and Thai." } },
      { name: { id: "Eja ulang", en: "Respell" }, text: { id: "Model AI kecil buatan sendiri mengubah simbol bunyi itu jadi ejaan Indonesia.", en: "A small AI model I trained turns those symbols into Indonesian spelling." } },
      { name: { id: "Tampilkan", en: "Perform" }, text: { id: "Lima karakter menyanyi, bereaksi, dan menari. Vanvan di halaman depan situs ini salah satunya.", en: "Five characters sing, react and dance. Vanvan, on this site’s front page, is one of them." } },
    ],
    proof: [
      { value: same("381/386"), label: { id: "soal uji dibaca benar, di 16 bahasa", en: "test items read correctly, across 16 languages" }, source: { id: "Laporan ML v2.1", en: "ML v2.1 report" } },
      { value: { id: "327.799", en: "327,799" }, label: { id: "parameter di model yang dipakai", en: "parameters in the shipped model" }, source: { id: "Laporan ML v2.1", en: "ML v2.1 report" } },
      { value: { id: "240 ms", en: "240 ms" }, label: { id: "rata-rata untuk lagu 50 baris", en: "average for a 50-line song" }, source: { id: "Uji lokal", en: "Local benchmark" } },
    ],
    figures: [],
    lesson: { id: "Lonjakan terbesarnya datang dari membetulkan aturan bahasa. Dari situ saja soal yang benar naik dari 218 ke 375, sebelum modelnya dilatih ulang.", en: "The biggest jump came from fixing the language rules. That alone took it from 218 to 375 correct answers, before the model was retrained." },
    limits: { id: "Bahasa Arab tanpa harakat masih paling lemah: 14 dari 20 di soal tersulit. Pemutaran lewat Spotify Premium belum diuji di HP sungguhan.", en: "Arabic without vowel marks is still the weakest: 14 of 20 on the hardest set. Spotify Premium playback hasn’t been tested on a physical phone." },
  },
  {
    slug: "toolmate",
    name: same("ToolMate"),
    kind: { id: "AI untuk perbaikan rumah", en: "AI for home repairs" },
    color: "#FF8B78",
    line: { id: "Foto AC bocornya, cek dulu bahaya atau tidak.", en: "Photograph the leak, find out if it’s dangerous." },
    role: { id: "Full-stack dan antarmuka", en: "Full-stack and interface" },
    status: { id: "Top 5 STACK 2026, GDGoC ITB", en: "Top 5 at STACK 2026, GDGoC ITB" },
    team: { id: "Tim Bibit Sawit: Jessica Mayta (ketua proyek, data), Grivinie Gwynneth (produk dan visual), Farabi Azzam (AI dan uji bahaya), dan saya.", en: "Team Bibit Sawit: Jessica Mayta (project lead, data), Grivinie Gwynneth (product and visuals), Farabi Azzam (AI and hazard testing), and me." },
    stack: ["Next.js", "TypeScript", "Supabase", "PostGIS", "Gemini API", "Midtrans", "Leaflet"],
    links: [
      { label: { id: "Buka demonya", en: "Open the demo" }, href: "https://toolmate-stack2026.vercel.app/demo" },
      { label: { id: "Lihat kodenya", en: "See the code" }, href: `${GH}/toolmate-stack2026` },
    ],
    why: [
      { id: "Biasanya kita cari tukang lewat tetangga dan baru tahu harganya di depan pintu. ToolMate mempertemukan pemilik rumah dengan teknisi AC, pipa, dan listrik, tapi bahayanya dicek dulu.", en: "In Indonesia you usually find a repair person through a neighbour and learn the price at the door. ToolMate connects homeowners with AC, plumbing and electrical technicians, and checks for danger first." },
      { id: "Bagian saya: aplikasi Next.js, API, basis data Supabase, dan pengujian aturan keamanannya.", en: "My part: the Next.js app, the API, the Supabase database and the tests for the safety rules." },
    ],
    steps: [
      { name: { id: "Foto", en: "Scan" }, text: { id: "Pemilik rumah foto kerusakannya, centang gejalanya, lalu cerita lewat ketikan atau suara.", en: "The homeowner takes a photo, ticks symptoms and explains by typing or talking." } },
      { name: { id: "Sarankan", en: "Advise" }, text: { id: "Gemini menebak jenis kerusakan dan skor bahaya 0 sampai 100. Dia tidak boleh memutuskan apa-apa.", en: "Gemini suggests a category and a hazard score from 0 to 100. It isn’t allowed to decide anything." } },
      { name: { id: "Putuskan", en: "Decide" }, text: { id: "Kode biasa yang memutuskan. Kalau berisiko tinggi, bantuan jarak jauh dikunci dan nomor darurat muncul.", en: "Plain code decides. If the risk is high, remote help is locked and emergency numbers appear." } },
      { name: { id: "Pesan", en: "Book" }, text: { id: "Aplikasi mencari teknisi terdekat, dan bayarannya ditahan sampai pemilik rumah bilang selesai.", en: "The app finds a technician nearby, and the payment is held until the homeowner says it’s fixed." } },
    ],
    proof: [
      { value: same("133"), label: { id: "uji keamanan lolos saat dikumpulkan", en: "safety tests passing at submission" }, source: REPO },
      { value: same("12/12"), label: { id: "foto berbahaya terdeteksi", en: "hazardous photos caught" }, source: { id: "Uji 29 foto oleh Farabi Azzam", en: "29-photo test by Farabi Azzam" } },
      { value: { id: "3 jadi 1", en: "3 to 1" }, label: { id: "alarm palsu setelah ambangnya disetel", en: "drop in false alarms after tuning" }, source: { id: "Uji yang sama", en: "Same test" } },
    ],
    figures: [],
    photos: [stack],
    lesson: { id: "Biar AI yang berpendapat dan kode biasa yang memutuskan. Aturan selalu memberi jawaban yang sama, jadi bisa diuji.", en: "Let the AI give an opinion and let plain code make the decision. Rules behave the same way every time, so they can be tested." },
    limits: { id: "Uji bahayanya baru 29 foto, cukup buat memilih ambang, tapi belum buat menjanjikan apa-apa. Pembayarannya masih simulasi.", en: "The hazard test has 29 photos, enough to pick a threshold and too few to promise anything. Payments are still simulated." },
  },
  {
    slug: "lumi-lite",
    name: same("Lumi Lite"),
    kind: { id: "Aplikasi laptop", en: "Desktop app" },
    color: "#6FE39A",
    line: { id: "Jadwal kuliah yang ngumpet di atas layar laptop.", en: "Your class schedule, hiding at the top of your laptop." },
    role: { id: "Desain dan kode", en: "Design and code" },
    status: { id: "Beta v0.1.0 untuk Mac", en: "v0.1.0 beta for Mac" },
    stack: ["Swift", "SwiftUI", "AppKit", "C#", ".NET 9", "WinUI 3"],
    links: [
      // Straight to the Mac file: the release page lists the Windows builds too.
      { label: { id: "Unduh untuk Mac", en: "Download for Mac" }, href: `${GH}/LumiLite/releases/download/v0.1.0-beta/LumiLite-macOS-arm64.dmg`, download: true },
      { label: { id: "Lihat kodenya", en: "See the code" }, href: `${GH}/LumiLite` },
    ],
    soon: { id: "Versi Windows segera hadir", en: "Windows version coming soon" },
    why: [
      { id: "Jadwal saya ada di satu situs kampus, tugas di situs lain, dan hujan Depok tidak peduli dua-duanya. Lumi Lite menaruh ketiganya di balik notch.", en: "My schedule lives on one campus site, my assignments on another, and the rain in Depok ignores both. Lumi Lite puts all three behind the notch." },
      { id: "Arahkan kursor, dia terbuka. Pergi, dia melipat lagi jadi strip dengan dua mata piksel yang sesekali melirik. Idenya terinspirasi SeeLumi, tapi proyeknya open source dan berdiri sendiri.", en: "Point at it and it opens. Move away and it folds back into a strip with two pixel eyes that glance around now and then. It’s inspired by SeeLumi, but it’s its own open-source project." },
    ],
    steps: [
      { name: { id: "Menempel", en: "Dock" }, text: { id: "Bisa ditarik ke empat sisi layar. Di samping, dia berubah jadi tab tipis.", en: "Drag it to any of the four screen edges. On the sides it turns into a slim tab." } },
      { name: { id: "Sinkron", en: "Sync" }, text: { id: "Kamu login di halaman kampus lewat jendela sementara. Lumi membaca jadwal dan tugas, lalu menghapus sesinya.", en: "You sign in on the campus page in a temporary window. Lumi reads the schedule and tasks, then deletes the session." } },
      { name: { id: "Ingatkan", en: "Warn" }, text: { id: "Prakiraan Open-Meteo dan BMKG digabung. Panelnya terbuka sekali kalau hujan turun sebelum kelas.", en: "Open-Meteo and BMKG forecasts are combined. The panel opens once if rain will hit before class." } },
      { name: { id: "Diam", en: "Rest" }, text: { id: "Saat tidak dipakai, tidak ada animasi atau pengecekan berulang yang jalan di belakang.", en: "When it’s idle, no animation or repeated checking runs in the background." } },
    ],
    proof: [
      { value: same("2"), label: { id: "kode asli terpisah, macOS dan Windows", en: "native codebases, macOS and Windows" }, source: REPO },
      { value: same("107"), label: { id: "uji Swift lolos", en: "Swift tests passing" }, source: { id: "Log build, 15 Des 2026", en: "Build log, 15 Dec 2026" } },
      { value: same("234"), label: { id: "uji Windows lolos", en: "Windows tests passing" }, source: REPO },
    ],
    figures: [],
    lesson: { id: "Aplikasi yang terbuka seharian harus tahu diri. Matanya melirik sekali, lalu diam, dan itu sudah cukup lucu.", en: "An app that stays open all day has to stay quiet. The eyes glance once, then sit still, and that’s enough personality." },
    limits: { id: "Versi Windows lolos uji otomatis, tapi belum pernah dijalankan di laptop Windows sungguhan. Sinkronisasi UGM dan ITB masih beta.", en: "The Windows version passes its automated tests but hasn’t run on a real Windows laptop yet. UGM and ITB sync is still in beta." },
  },
  {
    slug: "titiket",
    name: same("titiket.com"),
    kind: { id: "Tiket dengan pratinjau 3D", en: "Tickets with a 3D preview" },
    color: "#4FD3C1",
    line: { id: "Lihat panggung dari kursimu sebelum bayar.", en: "See the stage from your seat before you pay." },
    role: { id: "Arsitektur, tampilan 3D, server, film demo", en: "Architecture, 3D view, server, demo film" },
    status: { id: "Sudah online, tugas akhir mata kuliah", en: "Live, course final project" },
    team: { id: "Proyek kelompok 14, Dasar-Dasar Pemrograman 1 kelas G.", en: "Group 14 project for Programming Foundations 1, class G." },
    stack: ["Python", "Flask", "Three.js", "PostgreSQL", "Supabase", "Vercel"],
    links: [
      { label: { id: "Pilih kursi", en: "Pick a seat" }, href: "https://ddp1-g-kel14.vercel.app" },
      { label: { id: "Lihat kodenya", en: "See the code" }, href: `${GH}/ddp1-g-kel14` },
    ],
    why: [
      { id: "Tugasnya cuma bikin proyek Python. Denah kursi selalu datar, jadi orang beli tiket tanpa tahu bakal lihat apa dari sana.", en: "The brief only asked for a Python project. Seat maps are flat, so people buy a ticket without knowing what they’ll see from it." },
      { id: "titiket.com menaruh kamera di kursimu, di bioskop atau stadion GBK, lalu menilai pemandangannya: seberapa banyak panggung yang terlihat, seberapa mendongak lehermu, dan apa yang menghalangi.", en: "titiket.com places a camera at your seat, in a cinema or the GBK stadium, then scores the view: how much stage you see, how far your neck tilts, and what’s in the way." },
    ],
    steps: [
      { name: { id: "Sarankan", en: "Suggest" }, text: { id: "Rekomendasi acara dihitung dengan TF-IDF dan kemiripan kosinus, ditulis tanpa pustaka tambahan.", en: "Event suggestions use TF-IDF and cosine similarity, written without extra libraries." } },
      { name: { id: "Lihat", en: "Preview" }, text: { id: "Three.js menggambar tempatnya dari kursi yang dipilih, dengan empat waktu berbeda untuk stadion.", en: "Three.js draws the venue from the chosen seat, with four times of day for the stadium." } },
      { name: { id: "Kunci", en: "Lock" }, text: { id: "Kursi yang sama tidak bisa dibeli dua orang.", en: "Two people can’t buy the same seat." } },
      { name: { id: "Hitung", en: "Price" }, text: { id: "Server menghitung ulang total harga, apa pun yang dikirim browser.", en: "The server recalculates every total, whatever the browser sends." } },
    ],
    proof: [
      { value: { id: "30.247", en: "30,247" }, label: { id: "kursi di model stadion", en: "seats in the stadium model" }, source: REPO },
      { value: { id: "234 jadi 1", en: "234 to 1" }, label: { id: "permintaan basis data untuk satu denah", en: "database queries to load one seat map" }, source: REPO },
      { value: same("240"), label: { id: "uji otomatis lolos", en: "automated tests passing" }, source: REPO },
    ],
    figures: [],
    lesson: { id: "Library machine learning bikin ukurannya lewat batas server 250 MB. Akhirnya rekomendasinya saya tulis ulang dari nol, sekalian jadi paham rumusnya.", en: "The machine learning libraries pushed it past the 250 MB server limit. I rewrote the recommender from scratch and finally understood the formula." },
    limits: { id: "Ini tugas kuliah: pembayarannya simulasi dan daftar konsernya contoh.", en: "This is coursework: payments are simulated and the concerts are samples." },
  },
  {
    slug: "through-the-clock",
    name: same("Through The Clock"),
    kind: { id: "Film", en: "Film" },
    color: "#A9D98B",
    line: { id: "Teaser Artfest. Saya yang rekam dan edit.", en: "The Artfest teaser. Shot and cut by me." },
    role: { id: "Kameramen dan editor", en: "Camera and edit" },
    status: { id: "Tayang 23 Februari 2025", en: "Released 23 February 2025" },
    team: { id: "Dibuat untuk Artfest SMAK Kolese Santo Yusup, Malang, dan tayang di kanal YouTube sekolah.", en: "Made for Artfest at SMAK Kolese Santo Yusup, Malang, and released on the school’s YouTube channel." },
    stack: ["Sony A7", "After Effects", "DaVinci Resolve"],
    links: [{ label: { id: "Buka di YouTube", en: "Open on YouTube" }, href: "https://www.youtube.com/watch?v=bYup-YE8e2g" }],
    cover: { src: "/assets/film/through-the-clock.webp", video: "/assets/film/artfest.mp4", width: 1280, height: 720, alt: { id: "Seorang pria berjas hitam panjang berjalan di hutan berkabut", en: "A man in a long black coat walking through a misty forest" } },
    why: [
      { id: "Artfest itu acara seni tahunan di SMA saya. Tema 2025 namanya Through The Clock, dan teaser ini yang mengumumkannya.", en: "Artfest is the yearly arts festival at my senior high school. The 2025 theme was Through The Clock, and this teaser announced it." },
      { id: "Ceritanya sederhana: seseorang menemukan jam saku di hutan, membukanya, lalu terlempar ke acaranya.", en: "The story is simple: someone finds a pocket watch in a forest, opens it, and is thrown into the festival." },
    ],
    steps: [
      { name: { id: "Rekam", en: "Film" }, text: { id: "Direkam pakai Sony A7 generasi pertama. Sekarang saya pakai Sony A7C II.", en: "Shot on a first-generation Sony A7. I use a Sony A7C II now." } },
      { name: { id: "Efek", en: "Effects" }, text: { id: "Cahaya jam dan gambar yang pecah dikerjakan di After Effects.", en: "The glowing watch and the glitches were done in After Effects." } },
      { name: { id: "Warna", en: "Colour" }, text: { id: "Hijau hutannya disetel di DaVinci Resolve.", en: "The forest greens were graded in DaVinci Resolve." } },
    ],
    proof: [{ value: same("1:38"), label: { id: "durasi filmnya", en: "length of the film" }, source: same("YouTube") }],
    figures: [],
    photos: [
      { src: "/assets/photos/artfest-2025-stage.webp", width: 1179, height: 2096, alt: { id: "Panggung Artfest 2025 dengan lampu sorot menyala, sebelum penonton masuk", en: "The Artfest 2025 stage with its lights on, before the audience came in" }, caption: { id: "Panggungnya, 25 April 2025.", en: "The stage, 25 April 2025." } },
      { src: "/assets/people/artfest-2025-stage-selfie.webp", width: 1350, height: 1800, alt: { id: "Swafoto tim Artfest di depan layar Through The Clock", en: "Artfest crew selfie in front of the Through The Clock screen" }, caption: { id: "Judul yang sama di layar panggung, 26 April 2025.", en: "The same title on the stage screen, 26 April 2025." } },
      { src: "/assets/people/artfest-2025-crew.webp", width: 1350, height: 1800, alt: { id: "Lima orang berkaus Artfest 2025 bersandar di pagar panggung", en: "Five people in Artfest 2025 shirts leaning on a stage barrier" }, caption: { id: "Penghuni asli FOH AF 2025.", en: "The real residents of FOH, AF 2025." } },
    ],
  },
  {
    slug: "peniruwarna",
    name: same("peniruwarna"),
    kind: { id: "Panel After Effects", en: "After Effects panel" },
    color: "#FFC56E",
    line: { id: "Pilih gambar dari film, warnanya pindah ke videomu.", en: "Pick a film still, and its colours move to your footage." },
    role: { id: "Desain dan kode", en: "Design and code" },
    status: { id: "Jalan di After Effects 2025, Mac Apple Silicon", en: "Works in After Effects 2025 on Apple Silicon" },
    stack: ["Python", "ExtendScript", "After Effects CEP", "3D LUT", "Node.js"],
    links: [{ label: { id: "Lihat kodenya", en: "See the code" }, href: `${GH}/peniruwarna` }],
    soon: { id: "Panelnya belum dirilis publik", en: "The panel isn’t publicly released yet" },
    why: [
      { id: "Meniru warna film secara manual di After Effects itu kebanyakan menebak kurva.", en: "Matching a film’s colours by hand in After Effects is mostly guessing at curves." },
      { id: "Panel ini mengerjakan tebakan pertamanya. Pilih gambar acuan, taruh playhead di adegan yang mewakili, lalu lima adjustment layer muncul di atas klip.", en: "This panel makes the first guess. Choose a reference, park the playhead on a frame that represents the scene, and five adjustment layers appear above your clip." },
    ],
    steps: [
      { name: { id: "Baca", en: "Read" }, text: { id: "Panel menebak apakah acuannya cuplikan film, kartu palet, atau kotak warna, lalu mengambil warnanya.", en: "The panel guesses whether the reference is a film still, a palette card or plain swatches, then extracts its colours." } },
      { name: { id: "Cocokkan", en: "Match" }, text: { id: "Mesin Python membandingkan dua gambar dan menulis tabel warna. Kulit wajah bisa dipisah dari sekitarnya.", en: "A Python engine compares the two pictures and writes a colour table. Skin can be handled apart from its surroundings." } },
      { name: { id: "Susun", en: "Layer" }, text: { id: "Lima layer berlabel masuk ke timeline. Video aslinya tidak diubah.", en: "Five labelled layers land in the timeline. The footage itself is never changed." } },
    ],
    proof: [
      { value: same("5"), label: { id: "layer yang bisa disetel sendiri", en: "editable layers per grade" }, source: REPO },
      { value: { id: "±3 dtk", en: "~3 s" }, label: { id: "untuk menganalisis gambar 4K", en: "to analyse a 4K frame" }, source: REPO },
      { value: same("70%"), label: { id: "kekuatan bawaan", en: "default strength" }, source: REPO },
    ],
    figures: [],
    lesson: { id: "Di kekuatan penuh hasilnya seperti filter murahan. Makanya bawaannya 70%, dan keputusan akhirnya tetap di tangan editor.", en: "At full strength it looks like a cheap filter. That’s why the default is 70%, and the last call stays with the editor." },
    limits: { id: "Yang dianalisis cuma satu gambar. Benda yang warnanya mirip kulit, misalnya meja kayu, ikut dianggap kulit.", en: "It analyses a single frame. Anything close to skin tone, such as a wooden table, gets treated as skin." },
  },
  {
    slug: "customflow-snapbar",
    name: { id: "CustomFlow dan SnapBar", en: "CustomFlow and SnapBar" },
    kind: { id: "Otomasi", en: "Automation" },
    color: "#8FE0C0",
    line: { id: "Satu membalas chat pelanggan, satu merapikan screenshot saya.", en: "One answers customers. The other tidies my screenshots." },
    role: { id: "Desain dan kode", en: "Design and code" },
    status: { id: "Prototipe dan alat pribadi", en: "Prototype and personal tool" },
    stack: ["Next.js", "Supabase", "Gemini API", "WhatsApp Cloud API", "Swift", "SwiftUI"],
    links: [],
    soon: { id: "Dua-duanya belum dirilis publik", en: "Neither is publicly released yet" },
    why: [
      { id: "CustomFlow itu agen WhatsApp buat penjual barang custom. Dia menjawab pertanyaan, menawar sampai batas tertentu, mengirim tagihan, lalu menunggu manusia menyetujui uang mukanya.", en: "CustomFlow is a WhatsApp agent for people who sell custom goods. It answers questions, negotiates within limits, sends the invoice, then waits for a human to approve the deposit." },
      { id: "SnapBar tinggal di menu bar Mac. Screenshot baru langsung tersalin dan muncul di rak kecil. Yang umurnya lebih dari lima hari pindah ke Sampah.", en: "SnapBar lives in the Mac menu bar. A new screenshot is copied straight away and shows up on a small shelf. Anything older than five days moves to the Trash." },
    ],
    steps: [
      { name: { id: "Satu otak", en: "One brain" }, text: { id: "Simulator dan WhatsApp pakai kode yang sama, jadi yang saya uji persis yang diterima pelanggan.", en: "The simulator and WhatsApp use the same code, so what I test is what customers get." } },
      { name: { id: "Satu langkah", en: "One step" }, text: { id: "Satu pesan paling banyak menurunkan harga satu tahap.", en: "A message can lower the price by one round at most." } },
      { name: { id: "Satu manusia", en: "One human" }, text: { id: "Uang muka hanya bisa disetujui orang.", en: "Only a person can approve a deposit." } },
    ],
    proof: [
      { value: same("1"), label: { id: "pesanan terbuka per pelanggan, dijaga basis data", en: "open order per customer, enforced by the database" }, source: { id: "Catatan proyek", en: "Project notes" } },
      { value: same("13/13"), label: { id: "uji SnapBar lolos", en: "SnapBar tests passing" }, source: { id: "Log build, 4 Des 2026", en: "Build log, 4 Dec 2026" } },
      { value: { id: "5 hari", en: "5 days" }, label: { id: "sebelum screenshot masuk Sampah", en: "before a screenshot moves to the Trash" }, source: same("SnapBar") },
    ],
    figures: [],
    lesson: { id: "Batas tawar-menawarnya satu baris kode. Sepintar apa pun pesannya, harganya tidak bisa turun lagi dari situ.", en: "The bargaining limit is one line of code. However clever the message is, the price can’t go below it." },
    limits: { id: "CustomFlow baru jalan di simulatornya sendiri. WhatsApp dan pembayaran sungguhan jadi ujian berikutnya.", en: "CustomFlow has only run in its own simulator so far. Real WhatsApp and payment accounts are the next test." },
  },
  {
    slug: "agent-skills",
    name: same("Agent skills"),
    kind: same("Open source"),
    color: "#D9D2FF",
    line: { id: "Satu set aturan kerja untuk semua AI yang membantu saya ngoding.", en: "One set of working rules for every AI that helps me code." },
    role: { id: "Penulis", en: "Author" },
    status: { id: "Enam repositori publik", en: "Six public repositories" },
    stack: ["Claude Code", "Antigravity", "Markdown", "MCP", "XERJ"],
    links: [{ label: { id: "Lihat di GitHub", en: "See them on GitHub" }, href: GH }],
    why: [
      { id: "Saya pakai beberapa AI sekaligus, dan semuanya butuh aturan kerja yang sama. Skill itu folder berisi petunjuk yang baru dibaca kalau tugasnya cocok.", en: "I run several coding agents at once, and each one needs the same working rules. A skill is a folder of instructions an agent reads only when the task calls for it." },
      { id: "Namanya sengaja Indonesia semua. Situs ini juga dikerjakan dengan keenamnya.", en: "The names are Indonesian on purpose. This site was made with all six." },
    ],
    steps: [
      { name: { id: "Arahkan", en: "Route" }, text: { id: "Tiap skill menyebut bagiannya sendiri dan kapan harus oper ke skill lain.", en: "Each skill states what it owns and when to hand over to another." } },
      { name: { id: "Muat", en: "Load" }, text: { id: "File pendek dibaca dulu. Sisanya nanti, kalau sudah sampai tahapnya.", en: "A short file loads first. The rest is read only when its phase comes up." } },
      { name: { id: "Ingat", en: "Remember" }, text: { id: "Keputusan disimpan di mesin pencari lokal, terpisah untuk tiap proyek.", en: "Decisions go to a local search engine, kept apart for each project." } },
      { name: { id: "Buktikan", en: "Verify" }, text: { id: "Tidak ada yang dianggap selesai tanpa hasil uji atau dilihat di browser sungguhan.", en: "Nothing counts as done without a test result or a look in a real browser." } },
    ],
    proof: [
      { value: same("6"), label: { id: "repositori publik", en: "public repositories" }, source: same("GitHub") },
      { value: same("26"), label: { id: "pola tulisan AI di manusiakan", en: "AI writing patterns in manusiakan" }, source: REPO },
    ],
    figures: [],
    lesson: { id: "Aturan pendek yang ada alasannya diikuti. Yang panjang cuma dibaca sekilas.", en: "Short rules that come with a reason get followed. Long ones get skimmed." },
    limits: { id: "Semuanya disetel untuk cara kerja saya. manusiakan dibangun dari blader/humanizer dan pengendalisemuanya membungkus CLI-Anything, dua-duanya dicantumkan di repositorinya.", en: "They’re tuned to the way I work. manusiakan builds on blader/humanizer and pengendalisemuanya wraps CLI-Anything, both credited in their repositories." },
  },
  {
    slug: "pacil-ai-brother",
    name: same("Welcome to Pacil AI Brother"),
    kind: { id: "Game boss rush 3D", en: "3D boss rush game" },
    color: "#FFCC00",
    line: { id: "Empat matkul semester satu, diubah jadi boss di kampus UI.", en: "Four first-semester courses, turned into bosses at UI." },
    role: { id: "Desain, karakter 2.5D, kode, 3D", en: "Design, 2.5D characters, code, 3D" },
    status: { id: "Sudah online, proyek penggemar", en: "Live, fan project" },
    stack: ["Three.js", "React", "TypeScript", "Vite", "Zod", "PeerJS", "Blender"],
    links: [{ label: { id: "Lihat kodenya", en: "See the code" }, href: `${GH}/welcome-to-pacil-ai-brother` }],
    why: [
      { id: "Semester satu di Fasilkom UI punya empat mata kuliah yang terasa seperti ujian ketahanan: Struktur Linear, DDP 1, LSD, dan Kalkulus Univariat. Daripada cuma mengeluh di grup kelas, saya ubah keempatnya jadi boss dalam satu game boss rush.", en: "First semester at Fasilkom UI comes with four courses that feel like endurance tests: Linear Structures, Programming Foundations 1, Discrete Logic and Univariate Calculus. Instead of only complaining in the class chat, I turned all four into bosses inside a boss rush game." },
      { id: "Karakternya memakai gaya garis Bahasa Dugong yang saya gambar sendiri, bertarung di depan model 3D Gedung Rektorat, Gedung Baru Fasilkom, Balairung, dan Perpustakaan UI. Mode mabar ikut jalan langsung lewat WebRTC di browser.", en: "The characters reuse the Bahasa Dugong line style I drew myself, fighting in front of 3D models of UI’s Rectorate, Fasilkom, Balairung and Library buildings. Online multiplayer runs straight in the browser over WebRTC." },
    ],
    steps: [
      { name: { id: "Susun skuad", en: "Build a squad" }, text: { id: "Pilih satu sampai empat petarung dari 13 karakter, masing-masing dengan gerakan dan jurus sendiri.", en: "Pick one to four fighters from 13 characters, each with their own moves and ultimate." } },
      { name: { id: "Baca pola", en: "Read the pattern" }, text: { id: "Tiap boss memakai serangan bertema mata kuliahnya, lengkap dengan penanda bahaya untuk melompat, menghindar, atau menangkis.", en: "Each boss attacks with patterns themed after its course, with clear warnings to jump, dodge or parry." } },
      { name: { id: "Bangkit", en: "Awaken" }, text: { id: "Kumpulkan energi untuk Combo Tim, Awakening, dan jurus penutup; atau jawab kuis remedial saat semua anggota tumbang.", en: "Build energy for team combos, Awakening and finishing moves, or answer a remedial quiz when the squad goes down." } },
      { name: { id: "Skalakan", en: "Scale" }, text: { id: "Preset Low sampai Ultra tetap menampilkan gedung 3D sambil mengatur resolusi, bayangan, dan ketajaman karakter di HP maupun laptop.", en: "Low through Ultra presets keep the 3D buildings on while adjusting resolution, shadows and character sharpness across phones and laptops." } },
    ],
    proof: [
      { value: same("13"), label: { id: "karakter yang bisa dimainkan", en: "playable characters" }, source: REPO },
      { value: same("4"), label: { id: "boss matkul dan empat arena kampus UI", en: "course bosses and four UI campus arenas" }, source: REPO },
      { value: { id: "2.415", en: "2,415" }, label: { id: "uji otomatis lolos", en: "automated tests passing" }, source: { id: "Vitest, 29 Des 2026", en: "Vitest, 29 Dec 2026" } },
    ],
    figures: [],
    lesson: { id: "Menjaga gedung 3D dan karakter vektor tetap tajam di HP berlayar rapat ternyata bukan cuma soal aset. Satu cache atlas lama atau batas DPR yang terlalu kecil langsung membuat gambar terasa pecah.", en: "Keeping 3D buildings and vector characters crisp on dense phone screens takes more than good assets. One stale atlas cache or a tight DPR cap makes everything look soft right away." },
    limits: { id: "Ini proyek penggemar, bukan produk resmi Universitas Indonesia. Rekaman suara dialog dibuat dengan Gemini TTS, dan muatan awalnya lebih berat dari halaman web biasa karena membawa aset 3D serta audio.", en: "This is a fan project, not an official Universitas Indonesia product. Dialogue voices are generated with Gemini TTS, and the first load is heavier than a typical web page because of the 3D and audio assets." },
  },
]);

/**
 * A silent loop for each project: the recordings of the five products, and three more that live with their pages.
 * peniruwarna’s is Evans’ own photo through colour tables written by the real engine. SnapBar’s is the app’s own
 * shelf view with sample screenshots. The skills are text, so their names are the picture.
 */
const loop = (video: string, poster: string) => ({ video: `/assets/${video}.mp4`, poster: `/assets/${poster}.webp` });
export const films: Partial<Record<string, Pick<Recording, "wide" | "tall">>> = {
  ...recordings,
  "through-the-clock": { wide: loop("film/artfest", "film/through-the-clock"), tall: loop("film/artfest-sm", "film/through-the-clock") },
  peniruwarna: { wide: loop("demo/peniruwarna-wide", "demo/peniruwarna-wide"), tall: loop("demo/peniruwarna-tall", "demo/peniruwarna-tall") },
  "customflow-snapbar": { wide: loop("demo/snapbar-wide", "demo/snapbar-wide"), tall: loop("demo/snapbar-tall", "demo/snapbar-tall") },
};

/** Projects shown with a crisp screenshot in the catalogue and Next band when there is no looping recording. */
export const covers: Partial<Record<string, Omit<Photograph, "caption">>> = {
  "pacil-ai-brother": arena.card.shot,
};

export const workBySlug = new Map(works.map((w) => [w.slug, w]));

/** The six skills, by what someone would ask them. */
export const skills = z.array(z.object({ name: text, task: both, does: both })).length(6).parse([
  { name: "akhirdepan", task: { id: "Rapikan halaman ini", en: "Clean up this page" }, does: { id: "Mengurus tampilan: tata letak, huruf, warna, dan gerak.", en: "Handles the look: layout, type, colour and motion." } },
  { name: "tumpukanfull", task: { id: "Buat fitur dari basis data sampai tombol", en: "Build a feature from database to button" }, does: { id: "Merencanakan dan mengerjakan fitur lintas lapisan, dengan uji di tiap tahap.", en: "Plans and builds features across every layer, with a test at each stage." } },
  { name: "manusiakan", task: { id: "Tulisan ini kedengaran seperti AI", en: "This text sounds like AI" }, does: { id: "Mencari 26 pola tulisan AI dan menulis ulang tanpa mengubah fakta.", en: "Finds 26 AI writing patterns and rewrites without changing a fact." } },
  { name: "visualkan", task: { id: "Butuh gambar atau aset 3D", en: "I need an image or a 3D asset" }, does: { id: "Menyusun prompt, membuat aset, dan memasangnya di situs.", en: "Writes the prompts, makes the assets and wires them into the site." } },
  { name: "ingatindong", task: { id: "Kemarin kita putuskan apa?", en: "What did we decide yesterday?" }, does: { id: "Menyimpan dan mencari keputusan lama, semuanya di laptop.", en: "Stores and finds past decisions, all on the laptop." } },
  { name: "pengendalisemuanya", task: { id: "Jalankan Blender dari terminal", en: "Run Blender from the terminal" }, does: { id: "Mengendalikan aplikasi desktop lewat baris perintah.", en: "Drives desktop apps from the command line." } },
]);

export const catalogue = z
  .object({ tab: both, title: both, lead: both, role: both, status: both, team: both, stack: both, how: both, lesson: both, limits: both, next: both, chapters: both, film: both, promo: both, sound: z.object({ on: both, off: both }) })
  .parse({
    tab: { id: "Karya Evans Kano", en: "Work by Evans Kano" },
    title: { id: "Semua karya", en: "All the work" },
    lead: { id: "Aplikasi, situs, satu film, dan alat yang saya buat karena saya butuh.", en: "Apps, sites, one film, and tools I made because I needed them." },
    role: { id: "Bagian saya", en: "My part" },
    status: { id: "Sekarang", en: "Right now" },
    team: { id: "Tim", en: "Team" },
    stack: { id: "Dibuat dengan", en: "Built with" },
    how: { id: "Cara kerjanya", en: "How it works" },
    lesson: { id: "Yang saya pelajari", en: "What I learned" },
    limits: { id: "Yang belum beres", en: "What isn’t finished" },
    next: { id: "Berikutnya", en: "Next" },
    chapters: { id: "Bagian-bagian rekamannya", en: "Parts of the recording" },
    film: { id: "Rekaman layarnya", en: "Screen recording" },
    promo: { id: "Film promonya, 42 detik. Saya buat di Remotion.", en: "The 42-second promo film. I made it in Remotion." },
    sound: { on: { id: "Suara nyala", en: "Sound on" }, off: { id: "Nyalakan suara", en: "Turn sound on" } },
  });
