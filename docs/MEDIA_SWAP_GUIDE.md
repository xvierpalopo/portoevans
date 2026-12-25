# Panduan tukar foto dan klip

Kasih nama yang sama persis, timpa file lamanya, commit, push. Vercel membangun ulang sendiri. Kalau ukurannya berbeda, ganti juga `width` dan `height` di file isi yang disebut di tabel, supaya proporsinya tidak berubah.

Buang data lokasi dulu sebelum memasukkan foto: `cwebp -metadata none foto.jpg -o foto.webp`.

| File di `public/assets/` | Isi | Diatur di |
| --- | --- | --- |
| `people/evans.jpg` | Foto profil, tampil utuh | `src/content/story.ts` |
| `people/stivofest-2025.webp` | Juara Stivofest 2025 | `src/content/esports.ts` |
| `people/spartan-byc-2024.webp` | Spartan di Binusian Gaming Youth Cup 2024 | `src/content/esports.ts` |
| `people/binusian-tournament.webp` | Papan juara 3 Binusian Gaming Tournament | `src/content/esports.ts` |
| `people/irgl-2025.webp`, `people/nlc-2024.webp` | IRGL dan Schematics NLC | `src/content/esports.ts` |
| `photos/trophies.webp` | Piala matematika | `src/content/story.ts` |
| `photos/shanghai-skyline.webp` | Foto di halaman peniruwarna | `src/content/demos.ts` |
| `film/` | Through The Clock dan film PutaranFile | `src/content/work.ts` |
| `story/` | Tiga video UTBK | `src/content/story.ts` |
| `people/stack-2026-team.webp`, `people/chemurgy-2025-team.webp`, `photos/chemurgy-2025-poster.webp` | STACK dan Chemurgy | `src/content/esports.ts` |
| `people/oh-fasilkom-2026-photobooth.webp`, `studio-2026`, `lapangan-ui-2026`, `prom-night-2026` | Galeri “Memories” | `src/content/roll.ts` |
| `photos/medspin-2025-poster.webp`, `people/youth-cup-2024-podium.webp` | Poster PCOS dan panggung Youth Cup | `src/content/esports.ts` |
| `people/dbl-2025-props-team.webp`, `photos/dbl-2025-trophy.webp`, `people/medspin-2025-team.webp` | DBL Dance dan MEDSPIN | `src/content/esports.ts` |
| `photos/artfest-2025-stage.webp`, `people/artfest-2025-*.webp` | Artfest 2025 | `src/content/work.ts` |
| `people/osis-*.webp` | OSIS | `src/content/story.ts` |
| `people/rektorat-ui-2026.webp`, `people/pmb-ui-2026.webp`, `people/oh-fasilkom-2026-staff.webp` | UI | `src/content/story.ts` |

## Film karya

Lima produk punya film di `public/assets/rekaman/`, diatur di `src/content/recordings.ts`:

- `<nama>-wide.mp4`, 1920×1080, untuk layar lebar. `<nama>-tall.mp4`, 1080×1350, potongan sendiri untuk HP.
- `<nama>-wide.webp` dan `<nama>-tall.webp`, persis bingkai pertama filmnya.
- `<nama>.json`, asal rekaman dan keterangan tiap bagian dalam dua bahasa.

Untuk mengganti film, timpa kelima file itu dengan nama yang sama. Alamatnya mendapat versi baru sendiri saat build, jadi pengunjung lama tidak melihat film yang sudah diganti. Pakai H.264, tanpa suara, 12 sampai 18 detik, dan akhir yang menyambung ke awal. Pakai data contoh, jangan jadwal atau nama asli.
