# Panduan tukar foto dan klip

Kasih nama yang sama persis, timpa file lamanya, commit, push. Vercel membangun ulang sendiri. Kalau ukurannya berbeda, ganti juga `width` dan `height` di file isi yang disebut di tabel, supaya proporsinya tidak berubah.

Buang data lokasi dulu sebelum memasukkan foto: `cwebp -metadata none foto.jpg -o foto.webp`.

| File di `public/assets/` | Isi | Diatur di |
| --- | --- | --- |
| `people/evans.jpg` | Foto profil, tampil utuh | `src/content/story.ts` |
| `people/stivofest-2025.webp` | Juara Stivofest 2025 | `src/content/esports.ts` |
| `people/escapers-2024.webp` | Escapers, Binusian Gaming Youth Cup | `src/content/esports.ts` |
| `people/binusian-tournament.webp` | Papan juara 3 Binusian Gaming Tournament | `src/content/esports.ts` |
| `people/irgl-2025.webp`, `people/nlc-2024.webp` | IRGL dan Schematics NLC | `src/content/esports.ts` |
| `photos/trophies.webp` | Piala matematika | `src/content/story.ts` |
| `photos/shanghai-skyline.webp` | Foto di demo peniruwarna | `src/content/demos.ts` |
| `film/` | Through The Clock dan film PutaranFile | `src/content/work.ts` |
| `story/` | Tiga video UTBK | `src/content/story.ts` |
| `people/stack-2026-team.webp`, `people/chemurgy-2025-team.webp`, `photos/chemurgy-2025-poster.webp` | STACK dan Chemurgy | `src/content/esports.ts` |
| `photos/artfest-2025-stage.webp`, `people/artfest-2025-*.webp` | Artfest 2025 | `src/content/work.ts` |
| `people/osis-*.webp` | OSIS | `src/content/story.ts` |
| `people/rektorat-ui-2026.webp`, `people/pmb-ui-2026.webp`, `people/oh-fasilkom-2026-staff.webp` | UI | `src/content/story.ts` |

## Rekaman layar Lumi Lite dan PutaranFile

1. Taruh rekamannya di `inbox/rekaman/`. Namanya cukup memuat kata “lumi” atau “putaran”, akhirannya `.mov` atau `.mp4`.
2. Jalankan `npm run rekaman`.
3. Halaman karyanya langsung menampilkan rekaman itu di dalam laptop, dengan pilihan “Rekaman” dan “Coba sendiri”.

Potongan, percepatan, dan zoom bisa diatur lewat file `.json` bernama sama di folder itu. Formatnya ditulis di bagian atas `tools/rekaman/build.mjs`. Untuk mencabut rekaman dari situs: `npm run rekaman -- --hapus lumi-lite`.

### Yang perlu direkam

Folder `inbox/rekaman/` tidak ikut ke git, jadi rekaman mentahnya aman.

- Rekam layar penuh dengan `Cmd+Shift+5`. Zoom dan pemotongan dikerjakan belakangan, jadi satu kali rekam panjang tidak masalah.
- Nyalakan mode Fokus supaya notifikasi tidak masuk. Pakai folder dan file contoh, jangan jadwal atau nama asli.
- Lumi Lite: sepasang mata saat diam, kursor datang dan panel terbuka, jadwal hari ini, peringatan hujan, kursor pergi dan panel melipat, lalu ditarik ke sisi layar lain.
- PutaranFile: tahan Option sambil menyeret foto, cincin muncul, lepas di hapus latar, hasilnya muncul di sebelah file asli. Ulangi dengan mengecilkan video.
- Beri jeda dua detik di awal dan akhir tiap aksi.
