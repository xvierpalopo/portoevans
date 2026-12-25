# Handoff

Status 25 Desember 2026: `redesign-v2` berisi situs lengkap dalam dua bahasa, tanpa klip AI, tanpa gambar perangkat, dan tanpa tiruan aplikasi. Lima karya di halaman depan berdiri di satu studio foto 3D, filmnya direkam dari aplikasi aslinya. `main` masih versi lama dan tidak disentuh sampai Evans menyetujui.

- Preview: https://portoevans-git-redesign-v2-palopos.vercel.app (perlu login Vercel)
- Keputusan dan fakta: `docs/BLUEPRINT.md`. Aturan desain: `CLAUDE.md`. Cara menukar foto: `docs/MEDIA_SWAP_GUIDE.md`.
- `docs/PLAN.md` dan `docs/GLOSSARY.md` masih membahas situs lama di `main`.

## Halaman

| Indonesia | Inggris | Isi |
| --- | --- | --- |
| `/` | `/en` | Layar pertama, lima karya di studio 3D, Through The Clock, galeri 20 foto, lomba, cerita, jurusan, kontak |
| `/karya`, `/karya/[slug]` | `/en/work`, `/en/work/[slug]` | Katalog dan sembilan karya, masing-masing dengan susunannya sendiri |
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
- Next memuat ulang dokumen kalau tautan menyeberang ke root layout lain. Setelah ganti bahasa, `Go` membuka halaman yang sama di sisi dokumen awal, lalu `SiteProvider` membetulkan alamatnya. Jangan ganti dengan tautan biasa.
- Server pengembangan harus dibuka lewat `localhost`. Lewat `127.0.0.1` skripnya diblokir dan halamannya tidak merespons.
- Musik dan efek suaranya dibuat `tools/bed/build.mjs`, diperiksa `tools/bed/check.mjs`, dan baru diunduh setelah tombol suara ditekan. Musik mengalah kalau film diputar dengan suara.
- Penyusut CSS membuang `both` dari shorthand tanpa nama, misalnya `animation: 1s linear both`. Tulis nama animasinya di shorthand, atau pakai properti satu per satu.
- Di `data-scrub="pin"`, elemen yang sticky harus anak pertama.
- Menguji browser tanpa scroll timeline di Chrome harus dengan mengganti nama propertinya di stylesheet. Menimpanya lewat `!important` membuat animasinya hilang.
- `src/components/arrivals.tsx` menyembunyikan blok di bawah layar sampai digulir. Tangkapan layar satu halaman penuh harus digulir dulu, atau pakai reduced motion.
- Kanvas yang konteks WebGL-nya sudah dilepas tidak bisa dipakai lagi. Tiap kali mesin 3D dipasang, kanvasnya baru.
- Film di `public/assets/rekaman/` diputar satu per satu. File `.json` di sebelahnya menulis asal rekaman dan waktu tiap bagian; `tall` dipakai kalau potongan HP punya waktu sendiri.
- Uji WebKit tidak bisa menilai kelancaran saat Mac terkunci.
- Uji HP di 390×664, tinggi yang disisakan Safari iPhone saat dua barnya tampil. Di 390×844 beberapa tabrakan tidak kelihatan.
- Angka fps dari Chrome tanpa jendela tidak sah kalau beban Mac tinggi. Hitung saja unggahan ke GPU dan shader baru selama scroll: harus nol, selain frame film.
- Mesin 3D di dekat layar pertama dipasang lewat `hold()`, supaya jadi di balik layar loading dan bukan saat orang mulai menggulir.

## Yang masih ditunggu dari Evans

1. Nama baru untuk file di `inbox/perlu-info/`. Daftarnya ada di `_DAFTAR.md` di folder itu, hanya di laptop. File `PRIVAT` tidak untuk situs.
2. Keputusan soal musik setelah didengar di iPhone: pakai yang ini atau lagu sendiri.
3. Foto kapurung, pacco, dan dangkot, serta foto kota Palopo.
4. Persetujuan untuk memindahkan `redesign-v2` ke `main`.
5. Poster PCOS MEDSPIN 2025. Lampirannya tidak pernah sampai dan filenya tidak ada di folder mana pun.
6. Satu putaran uji di iPhone asli, termasuk dari dalam Instagram.
