# Handoff

Status per 23 Desember 2026: selesai, `tsc --noEmit` 0 error, `next build` sukses, QA Chrome di 1440×900 dan 390×844. Belum di-deploy.

## Arsitektur

- Next.js 16.5 App Router, React 19, Tailwind 4, Three.js 0.188, Zod 4. Semua halaman statis.
- `src/content/` memegang seluruh teks dan angka. Skemanya di `schema.ts`.
- `src/components/hero/` berisi engine 3D. `engine.ts` diimpor dinamis, jadi halaman lain tidak memuat Three.js.
- `reveal-observer.tsx` adalah satu IntersectionObserver untuk semua animasi masuk. Halaman tetap server component.

## Hal yang mudah salah

- Posisi kartu di grid dibaca dari elemen `[data-slot]`. Ubah tata letaknya lewat `hero.css`, jangan lewat engine.
- `data-engine="off"` di `.hero` memaksa versi statis. Berguna untuk mengecek tampilan reduced-motion.
- Urutan kartu mengikuti urutan `projects.ts`. Jumlahnya dikunci delapan oleh skema, karena grid memakai 4×2 dan 2×4.
- Tekstur `backdrop.webp` harus ditempel ke elemen setinggi layar. Di elemen yang sangat tinggi, teksturnya melar dan kabur.

## Langkah berikut

1. Tinjau daftar di `docs/APPROVAL_PACK.md`.
2. Tambahkan rekaman kamera asli dan video pendek Lumi Lite.
3. Deploy, lalu isi `NEXT_PUBLIC_SITE_URL` kalau domainnya bukan domain produksi Vercel.
