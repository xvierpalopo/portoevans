# Panduan tukar foto dan klip

Kasih nama yang sama persis, timpa file lamanya, commit, push. Vercel membangun ulang sendiri. Kalau ukurannya berbeda, ganti juga `width` dan `height` di file isi yang disebut di tabel, supaya proporsinya tidak berubah.

Buang data lokasi dulu sebelum memasukkan foto: `cwebp -metadata none foto.jpg -o foto.webp`.

| File di `public/assets/` | Isi | Diatur di |
| --- | --- | --- |
| `people/evans.jpg` | Foto profil, tampil utuh | `src/content/story.ts` |
| `people/stivofest-2025.webp` | Juara Stivofest 2025 | `src/content/esports.ts` |
| `people/escapers-2024.webp` | Escapers, Binusian Gaming Youth Cup | `src/content/esports.ts` |
| `people/binusian-tournament.webp` | Papan juara 3, kelas 1 SMA | `src/content/esports.ts` |
| `people/irgl-2025.webp`, `people/nlc-2024.webp` | IRGL dan Schematics NLC | `src/content/esports.ts` |
| `photos/trophies.webp` | Piala matematika | `src/content/story.ts` |
| `photos/shanghai-skyline.webp` | Foto di demo peniruwarna | `src/content/demos.ts` |
| `film/` | Through The Clock dan film PutaranFile | `src/content/work.ts` |
| `story/` | Tiga video UTBK | `src/content/story.ts` |
| `flow/` | Klip Google Flow, keterangannya muncul otomatis | `src/content/story.ts`, `work.ts`, `esports.ts` |

Berkas asli delapan klip Flow ada di `public/assets/staging/flow-v2/`, hanya di laptop.
