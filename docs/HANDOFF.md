# Handoff

Status 25 Desember 2026: `redesign-v2` berisi situs lengkap dalam dua bahasa, tanpa klip AI. Tiap karya di halaman depan muncul di dalam perangkat dan kameranya masuk ke sana. Tiap halaman dalam punya satu ide gerak sendiri. `main` masih versi lama dan tidak disentuh sampai Evans menyetujui.

- Preview: https://portoevans-git-redesign-v2-palopos.vercel.app (perlu login Vercel)
- Keputusan dan fakta: `docs/BLUEPRINT.md`. Aturan desain: `CLAUDE.md`. Cara menukar foto: `docs/MEDIA_SWAP_GUIDE.md`.
- `docs/PLAN.md` dan `docs/GLOSSARY.md` masih membahas situs lama di `main`.

## Halaman

| Indonesia | Inggris | Isi |
| --- | --- | --- |
| `/` | `/en` | Layar pertama, lima demo di dalam perangkat, Artfest, lomba, cerita, jurusan, kontak |
| `/karya`, `/karya/[slug]` | `/en/work`, `/en/work/[slug]` | Katalog dan sembilan karya, delapan di antaranya punya demo |
| `/esports` | `/en/esports` | “Spartan” dibalik jadi “Natraps”, dua final Kosayu Olympic League, turnamen dan lomba lain |
| `/cerita` | `/en/story` | Satu perjalanan: Palopo, Malang, Depok |
| `/jurusan` | `/en/degree` | S1 Kecerdasan Artifisial dan S1 Ilmu Komputer di atas satu timbangan |
| `/alat` | `/en/tools` | Perangkat dan aplikasi, bisa diambil dan dilempar di atas meja |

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
- Musiknya dibuat `tools/bed/build.mjs` dan baru diunduh setelah tombol suara ditekan. Musik mengalah kalau film diputar dengan suara.
- `dive.css`: jangan pakai shorthand `animation: none 1s linear both`. Kata `none` dibaca sebagai fill mode, jadi animasinya kembali ke awal setelah selesai.
- Penyusut CSS membuang `both` dari shorthand tanpa nama, misalnya `animation: 1s linear both`. Tulis nama animasinya di shorthand, atau pakai properti satu per satu.
- Di `data-scrub="pin"` dan `"dive"`, elemen yang sticky harus anak pertama.
- Kamera di `dive.css` ditulis `tools/dive/camera.mjs`. Kalau `--hold` berubah, ubah juga `HOLD` di skrip itu dan jalankan lagi.
- Menguji browser tanpa scroll timeline di Chrome harus dengan mengganti nama propertinya di stylesheet. Menimpanya lewat `!important` membuat animasinya hilang.
- `src/components/arrivals.tsx` menyembunyikan blok di bawah layar sampai digulir. Tangkapan layar satu halaman penuh harus digulir dulu, atau pakai reduced motion.
- Uji WebKit tidak bisa menilai kelancaran saat Mac terkunci.

## Yang masih ditunggu dari Evans

1. Nama baru untuk file di `inbox/perlu-info/`. Daftarnya ada di `_DAFTAR.md` di folder itu, hanya di laptop. File `PRIVAT` tidak untuk situs.
2. Rekaman layar Lumi Lite dan PutaranFile. Taruh di `inbox/rekaman/`, lalu `npm run rekaman`.
3. Keputusan soal musik setelah didengar di iPhone: pakai yang ini atau lagu sendiri.
4. Foto kapurung, pacco, dan dangkot, serta foto kota Palopo.
5. Persetujuan untuk memindahkan `redesign-v2` ke `main`.
