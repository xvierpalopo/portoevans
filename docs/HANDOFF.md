# Handoff

Status 23 Desember 2026: `redesign-v2` berisi situs lengkap dalam dua bahasa. `main` masih versi lama dan tidak disentuh sampai Evans menyetujui.

- Preview: https://portoevans-git-redesign-v2-palopos.vercel.app (perlu login Vercel)
- Keputusan dan fakta: `docs/BLUEPRINT.md`. Aturan desain: `CLAUDE.md`. Cara menukar foto: `docs/MEDIA_SWAP_GUIDE.md`.
- `docs/PLAN.md` dan `docs/GLOSSARY.md` masih membahas situs lama di `main`.

## Halaman

| Indonesia | Inggris | Isi |
| --- | --- | --- |
| `/` | `/en` | Layar pertama, lima demo, Artfest, lomba, cerita, jurusan, kontak |
| `/karya`, `/karya/[slug]` | `/en/work`, `/en/work/[slug]` | Katalog dan sembilan karya, delapan di antaranya punya demo |
| `/esports` | `/en/esports` | Dua final Kosayu Olympic League, turnamen luar sekolah, lomba lain |
| `/cerita` | `/en/story` | Palopo, SMA, UTBK, sekarang |
| `/jurusan` | `/en/degree` | S1 Kecerdasan Artifisial dibanding S1 Ilmu Komputer |
| `/alat` | `/en/tools` | Perangkat dan aplikasi |

## Hal yang mudah salah

- Kaca membaca gambar yang sudah jadi (`picture` di `scene.ts`). Benda di layer `GLASS` digambar setelahnya, jadi harus memeriksa kedalaman sendiri lewat `tDepth`, dan `tDepth` harus `highp`.
- Semua mesh memakai `transparent: true` supaya urutan lukisnya diatur `renderOrder`, dari belakang ke depan.
- `renderer.debug.checkShaderErrors` mati di produksi. Kalau menyala, Safari menunggu tiap shader satu per satu.
- Saat pindah objek dengan panah, objek lama harus hilang dalam 0,14 detik (`LEAVE`). Teks di sebelahnya sudah berganti saat itu juga.
- `touchmove` hanya ditahan kalau jari tepat di objek. Selain itu `touch-action: pan-y` yang bekerja, jadi halaman tetap bisa digulir dari hero.
- Isi di `src/content/` diperiksa Zod saat build. Komponen klien hanya boleh `import type` dari sana, supaya Zod tidak ikut terunduh.
- Dua root layout, satu per bahasa. Karena itu 404 ada di `global-not-found.tsx`.
- Kelas CSS `ring` milik Tailwind. Demo cincin memakai `donut`.
- Server pengembangan harus dibuka lewat `localhost`. Lewat `127.0.0.1` skripnya diblokir dan demo tidak merespons.
- Uji WebKit tidak bisa menilai kelancaran saat Mac terkunci.

## Yang masih ditunggu dari Evans

1. Foto Kosayu Olympic League 2025 bareng Spartan.
2. Tahun Binusian Gaming Tournament waktu kelas 1 SMA. Di situs tertulis tanpa tahun.
3. Persetujuan untuk memindahkan `redesign-v2` ke `main`.
4. Rekaman layar asli Lumi Lite dan PutaranFile, kalau diinginkan. Mac terkunci saat pengerjaan, jadi Lumi memakai tiruan interaktif dan PutaranFile memakai film promonya.
