# Handoff

Live di https://portoevans.vercel.app (tim Vercel `palopos`). Setiap push ke `main` otomatis dibangun ulang.

Status per 23 Desember 2026: overhaul visual selesai. Konsep lama “Desqueeze” dicabut, diganti “House lights” (terang untuk dibaca, gelap untuk ditonton). Aturannya di `CLAUDE.md`.

## Arsitektur

- Next.js 16.5 App Router, React 19, Tailwind 4, Three.js 0.188, Zod 4. Semua halaman statis.
- `src/content/` memegang seluruh teks dan angka, skemanya di `schema.ts`.
- `src/components/hero/`: satu daftar tautan, tiga tampilan. Layar di bawah 761px memakai deck geser tanpa Three.js. Layar lebih besar memakai pita 3D yang mendarat di grid. Reduced motion dan tanpa WebGL memakai grid saja.
- `src/components/loop.tsx` adalah satu-satunya `<video>` di React. Elemennya baru dibuat saat dekat layar.
- `src/lib/youtube.ts` memuat IFrame Player API sekali, hanya saat dibutuhkan.

## Video YouTube

- **Artfest** (`teaser-player.tsx`): autoplay, muted, loop dari detik 12 sampai 93, supaya logo sekolah dan saran video di akhir tidak tampil. Player selalu dirender 1280px lalu diskalakan, jadi bar YouTube jatuh di luar crop. Gambar diam menutupi tiga detik pertama setelah mulai, karena YouTube menampilkan tombolnya di situ.
- **Final POR** (`match-reel.tsx`, isi di `esports.ts`): satu player untuk dua pertandingan. Momen di video yang sama memakai `seekTo`, pindah final memakai `loadVideoById`.
- `yt-dlp` tidak terpasang, jadi tidak ada klip lokal. Kalau nanti punya file aslinya, teaser bisa diganti `<video>` biasa.

## Hal yang mudah salah

- **YouTube di Chrome headless hanya mengirim sekitar satu menit pertama.** Momen di menit jauh akan hitam di sana walaupun kodenya benar. Uji di jendela Chrome biasa.
- Emulasi DPR 1 di layar Retina membuat isi iframe YouTube terlihat ter-zoom. Itu efek alat uji.
- Overflow di HP perlu dicek setelah interaksi, bukan hanya saat halaman dibuka.
- Posisi kartu di grid dibaca dari elemen `[data-slot]`. Ubah tata letaknya lewat `hero.css`, jangan lewat engine. Jumlah proyek dikunci delapan oleh skema.
- Menambah logo: tambah `<symbol>` di `tools.svg`, id-nya di `schema.ts`, lalu barisnya di `kit.ts`.
- Kredit stock dihitung dari hash file di `src/lib/media-credit.ts`. Kalau file stock dikompres ulang, hash-nya ikut diperbarui.
- `camera-reel.mp4` tidak tampil selama masih stock. Begitu ditimpa rekaman sendiri, klipnya muncul di “Behind the camera”.
- `lens.mp4`, `lens.jpg`, dan `backdrop.webp` di `public/assets/media/` sudah tidak dipakai halaman mana pun.

## Langkah berikut

1. Timpa `camera-reel.mp4` dengan rekaman Sony A7C II.
2. Tinjau rating mata kuliah di `src/content/notes.ts`.
3. Rekam video pendek Lumi Lite.
4. Kalau pakai domain sendiri, isi `NEXT_PUBLIC_SITE_URL` di Vercel.
