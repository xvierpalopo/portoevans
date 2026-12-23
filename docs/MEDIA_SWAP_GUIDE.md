# Panduan tukar foto dan klip

Cara pakainya gampang: siapkan file kamu, **kasih nama yang sama persis, timpa file lamanya**, commit, push. Vercel akan build ulang sendiri.

Klip kamera (`camera-reel.mp4`) sengaja tidak tampil selama masih stock. Begitu kamu timpa dengan rekaman sendiri, klipnya langsung muncul di “Behind the camera”.

Keterangan kecil seperti “Photo from Unsplash” hilang otomatis begitu filenya kamu timpa. Kamu tidak perlu mengubah kode.

## Folder inbox

`public/assets/inbox/` tidak ikut ke git dan tidak tampil di situs.

| Folder | Isi |
| --- | --- |
| `1-dipakai` | JJ Mobile Legends, empat klip UTBK dan foto PROSUS INTEN. Potongannya ada di `public/assets/story/` |
| `2-rusak-sebagian` | Gladi Artfest, error SQL, dan matematika. Sebagian frame rusak saat disalin |
| `3-jangan-dipublikasikan` | Kartu peserta SNBP, data tidur, dan poster dengan QR kartu UTBK |

## Prioritas: masih stock, tolong diganti

| ✓ | Halaman / Menu | Slot Visual | Path File Saat Ini | Format & Rasio Ideal | Cara Ganti | Rekomendasi Foto/Klip Asli yang Cocok |
| --- | --- | --- | --- | --- | --- | --- |
| ☐ | Home, Behind the camera | Klip kamera (paling penting) | `public/assets/placeholders/camera-reel.mp4` | 16:10 (1280×804), `.mp4` < 3 MB, 6–12 detik, tanpa audio | Timpa file | Potongan terbaik dari Sony A7C II: suasana kampus saat senja, event OH Fasilkom, atau jalanan malam |
| ☐ | Home, Behind the camera | Gambar diam klip di atas | `public/assets/placeholders/camera-reel.webp` | 16:10, `.webp` < 150 KB | Timpa file, ambil dari frame klipmu | Frame paling kuat dari klip yang sama |
| ☐ | Uses, Machines | Meja kerja | `public/assets/placeholders/uses-desk.webp` | 16:10, lebar 1600 px, `.webp` < 200 KB | Timpa file | Mejamu sendiri malam hari: MacBook, Legion, satu lampu hangat |
| ☐ | Uses, Camera, edit and 3D | Kamera | `public/assets/placeholders/uses-camera.webp` | 16:10, lebar 1600 px, `.webp` < 200 KB | Timpa file | Sony A7C II milikmu. Yang sekarang ini Sony A7S orang lain |
| ☐ | Now, Further out | Menulis novel | `public/assets/placeholders/now-writing.webp` | 16:10, lebar 1600 px, `.webp` < 200 KB | Timpa file | Buku catatan, draf ceritamu, atau rak novel bahasa Inggris |

## Sudah asli, boleh di-upgrade

| ✓ | Halaman / Menu | Slot Visual | Path File Saat Ini | Format & Rasio Ideal | Cara Ganti | Rekomendasi Foto/Klip Asli yang Cocok |
| --- | --- | --- | --- | --- | --- | --- |
| ☐ | Home, About, dan demo PutaranFile | Foto kamu | `public/assets/demo/portrait.jpg` (asli), `portrait-cut.webp` (tanpa latar), `portrait.webp` | 4:5, 1200×1500 | Timpa ketiganya dengan ukuran yang sama, lalu sesuaikan `width` dan `height` di `src/components/try/ring.tsx` kalau berubah | Potret HD. Latar bisa dihapus dengan PutaranFile sendiri |
| ☐ | Home, Behind the camera | Teaser Artfest 2025 | `public/assets/film/artfest.mp4`, `artfest-sm.mp4`, `artfest.webp` | 16:9, 1280×720 dan 854×480, tanpa audio | Timpa file | Export langsung dari project editmu |
| ☐ | Home, finals | Juara bareng Spartan (belum ada) | `public/assets/photos/spartan.webp` | 3:2, lebar 1600 px, `.webp` < 250 KB | Tambah file, langsung tampil | Foto dari Instagram Kosayu |
| ☐ | Home, Behind the camera | Gladi Artfest | `public/assets/story/rehearsal.mp4` + `.webp` | 9:16, 720×1280, tanpa audio | Timpa file | Klip utuhnya. Salinan sekarang terpotong |
| ☐ | Tidak dipakai di halaman sekarang | The Bund, Shanghai | `public/assets/photos/shanghai-bund.webp` | 4:3, lebar 1600 px | Timpa file | File asli tanpa kompresi Instagram |
| ☐ | Home, Behind the camera | Lujiazui, Shanghai | `public/assets/photos/shanghai-skyline.webp` | 16:9, lebar 1600 px | Timpa file | File asli tanpa kompresi Instagram |
| ☐ | Honors, It started with maths | Piala dan medali | `public/assets/photos/trophies.webp` | 1:1 (1400×1400) | Timpa file | File asli, atau foto baru berisi piala IRGL dan Stivofest |
| ☐ | Lumi Lite (kartu hero dan case study) | Gambar panel | `public/assets/media/lumi-lite.jpg` | 16:10 (1280×804) | Timpa file | Rekaman layar 6 detik saat notch terbuka. Untuk video, tambahkan juga baris `video` di `src/content/projects.ts` |

## Klip buatan Google Flow

Klip ini memang dimaksudkan sebagai suasana dan diberi keterangan di situs. Ganti kalau kamu punya rekaman yang lebih bagus.

| ✓ | Halaman / Menu | Path File Saat Ini | Rekomendasi Pengganti |
| --- | --- | --- | --- |
| ☐ | Bahasa Dugong | `public/assets/media/dugong.mp4` + `dugong.jpg` | Rekaman layar mode karaoke |
| ☐ | peniruwarna | `public/assets/media/peniruwarna.mp4` + `peniruwarna.jpg` | Rekaman After Effects, sebelum dan sesudah grade |
| ☐ | CustomFlow and SnapBar | `public/assets/media/customflow.mp4` + `customflow.jpg` | Rekaman simulator chat |
| ☐ | Agent skills, dan Uses | `public/assets/media/skills.mp4` + `skills.jpg` | Rekaman beberapa agen jalan bersamaan |
| ☐ | Field notes | `public/assets/media/notes.mp4` + `notes.jpg` | Catatan Struktur Linear tulisan tanganmu |

Keterangan “generated with Google Flow” tidak hilang otomatis. Setelah diganti, ubah `origin: "generated"` jadi `origin: "capture"` untuk slot itu di `src/content/media.ts` atau `src/content/projects.ts`.

## Mengecilkan file

Foto ke `.webp`:

```bash
cwebp -q 82 -resize 1600 0 fotomu.jpg -o public/assets/placeholders/uses-desk.webp
```

Klip ke `.mp4` ringan, lalu ambil gambar diamnya:

```bash
ffmpeg -i klipmu.mov -t 10 -vf "crop=ih*1.592:ih,scale=1280:804" -an -c:v libx264 -crf 26 -pix_fmt yuv420p -movflags +faststart public/assets/placeholders/camera-reel.mp4
ffmpeg -ss 1 -i public/assets/placeholders/camera-reel.mp4 -frames:v 1 reel.png
cwebp -q 80 reel.png -o public/assets/placeholders/camera-reel.webp
```

## Yang perlu kamu tahu

- Pengunjung lama bisa melihat file lama sampai sekitar satu jam, karena browser menyimpannya sebentar.
- Kalau isi fotonya beda jauh, sesuaikan teks `alt` di `src/content/media.ts` supaya pembaca layar menyebut hal yang benar.

## Kontak

| ✓ | Info | Status |
| --- | --- | --- |
| ☑ | Email | `evansnobbers@gmail.com`, diambil dari profil GitHub publikmu. Ganti di `src/content/site.ts` kalau mau pakai alamat lain |
| ☑ | LinkedIn | `linkedin.com/in/evans-kano-8a5140327` |
| ☑ | GitHub | `github.com/xvierpalopo` |
| ☑ | Instagram | `@evanskano` |

## Sumber stock

Semua memakai lisensi gratis Unsplash dan Pexels. Atribusi tidak wajib, tapi tetap ditulis di situs.

| File | Sumber |
| --- | --- |
| `camera-reel.mp4` | pexels.com/video/18713672, dipotong dan diwarnai ulang |
| `uses-desk.webp` | unsplash.com/photos/qcjl3RY7bh0 |
| `uses-camera.webp` | unsplash.com/photos/bA8FuWqF0Pw |
| `now-writing.webp` | unsplash.com/photos/6x1j07ZDHoA |
