# Handoff

Live di https://portoevans.vercel.app (tim Vercel `palopos`). Setiap push ke `main` otomatis dibangun ulang.

Status per 23 Desember 2026: `tsc --noEmit` 0 error, `next build` sukses, dicek di Chrome dan di mesin WebKit (Safari) pada ukuran desktop dan 390×844.

## Arsitektur

- Next.js 16.5 App Router, React 19, Tailwind 4, Three.js 0.188, Zod 4. Semua halaman statis.
- `src/content/` memegang seluruh teks dan angka. Skemanya di `schema.ts`. Teks About di `about.ts`, foto dan klip umum di `media.ts`.
- `src/components/hero/` berisi engine 3D. `engine.ts` diimpor dinamis, jadi halaman lain tidak memuat Three.js.
- `reveal-observer.tsx` adalah satu IntersectionObserver untuk semua animasi masuk. Halaman tetap server component.

## Hal yang mudah salah

- Posisi kartu di grid dibaca dari elemen `[data-slot]`. Ubah tata letaknya lewat `hero.css`, jangan lewat engine.
- `data-engine="off"` di `.hero` memaksa versi statis. Berguna untuk mengecek tampilan reduced-motion.
- Urutan kartu mengikuti urutan `projects.ts`. Jumlahnya dikunci delapan oleh skema, karena grid memakai 4×2 dan 2×4.
- Tekstur `backdrop.webp` harus ditempel ke elemen setinggi layar. Di elemen yang sangat tinggi, teksturnya melar dan kabur.

- Video hero ditaruh di dalam dokumen (elemen 1×1 px), karena Safari tidak memajukan frame video di luar dokumen. Kalau autoplay ditolak, poster tetap tampil dan video dicoba lagi setelah layar disentuh.
- Kredit stock dihitung dari hash file di `src/lib/media-credit.ts`. Kalau file stock dikompres ulang, hash-nya ikut diperbarui.

## Langkah berikut

1. Ganti slot stock lewat `docs/MEDIA_SWAP_GUIDE.md`, mulai dari `camera-reel.mp4`.
2. Tinjau rating mata kuliah di `src/content/notes.ts`.
3. Rekam video pendek Lumi Lite.
4. Kalau pakai domain sendiri, isi `NEXT_PUBLIC_SITE_URL` di Vercel.
