# Handoff

Status 26 Desember 2026: `main` dan `redesign-v2` isinya sama, dan `main` yang live. Situsnya lengkap dalam dua bahasa, tanpa klip AI, tanpa gambar perangkat, dan tanpa tiruan aplikasi.

- Live: https://portoevans.vercel.app
- Preview: https://portoevans-git-redesign-v2-palopos.vercel.app (perlu login Vercel)
- Keputusan dan fakta: `docs/BLUEPRINT.md`. Aturan desain: `CLAUDE.md`. Cara menukar foto: `docs/MEDIA_SWAP_GUIDE.md`.
- `docs/PLAN.md` dan `docs/GLOSSARY.md` membahas situs lama sebelum desain ulang. Jangan dipakai sebagai acuan.

## Mulai lagi dari sini

```bash
cd "Documents/Porto Evans"
git switch redesign-v2 && git pull
npm install
npm run dev        # buka http://localhost:3000
```

Kerja di `redesign-v2`, lihat preview-nya, dan kalau Evans sudah setuju: `git push origin redesign-v2:main`. Sebelum push jalankan `npm run typecheck` dan `npm run build`.

| Mau mengubah | Buka |
| --- | --- |
| Lomba: tambah, hapus, ganti foto | `results` di `src/content/esports.ts` |
| Lagu, menit mulainya, pertanyaan di layar loading | `song` dan `ask` di `src/content/site.ts` |
| Menu | `nav` di `src/content/site.ts` |
| Alat dan bahasa pemrograman | `src/content/tools.ts` |
| Kalimat di halaman depan | `src/content/home.ts` dan `src/content/objects.ts` |
| Foto di Memories | `src/content/roll.ts` |
| Proyek | `src/content/work.ts` |

## Yang berubah 26 Desember 2026

- Esports jadi Lomba dan memuat semua lomba. Cerita Spartan dan Natraps, serta penjelasan KOL dan POR, dihapus.
- Karya keluar dari menu. Katalognya dibuka dari halaman depan.
- Alat tinggal nama. Kalimat soal vibe coding dihapus, FigCraft diganti Figma.
- Musik buatan diganti “Grand Escape”, dan layar loading menanyakan mau pakai lagu atau tidak.
- Cerita tidak lagi tampil di situs live.

## Halaman

| Indonesia | Inggris | Isi |
| --- | --- | --- |
| `/` | `/en` | Layar pertama, lima karya di studio 3D, Through The Clock, galeri 20 foto, lomba, jurusan, kontak |
| `/karya`, `/karya/[slug]` | `/en/work`, `/en/work/[slug]` | Tidak ada di menu, dibuka dari halaman depan. Katalog dan sembilan karya, masing-masing dengan susunannya sendiri |
| `/lomba` | `/en/competitions` | Semua lomba dengan fotonya, lalu dua final Mobile Legends yang bisa diputar. Alamat lama `/esports` diarahkan ke sini |
| `/cerita` | `/en/story` | Disembunyikan dulu, termasuk bagiannya di halaman depan. Cara membukanya lagi ada di `hidden`, `src/lib/routes.ts` |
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
- Lagunya “Grand Escape” dari unggahan resmi RADWIMPS di YouTube (`song.tsx`). Ditanyakan di layar loading, mulai 3:50, koor masuk di 4:43. Pemutarnya langsung ada di baris paling bawah halaman. Iframe-nya jangan dipindah di DOM, nanti lagunya mulai dari awal. Lagu berhenti kalau film diputar dengan suara. Menguji lagunya harus di Chrome yang dibuka biasa: di Chrome tanpa jendela atau dari Playwright, versi studionya tidak mau dimuat. Efek suaranya dibuat `tools/bed/build.mjs`. `bed.m4a`, musik lama dari alat yang sama, sudah tidak diputar.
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

1. Satu putaran uji di iPhone asli, termasuk dari dalam Instagram. Yang paling penting lagunya: kalau Safari menahannya, tombolnya tertulis “Jeda” padahal belum ada suara, dan orang harus menggulir ke bawah lalu mengetuk videonya.
2. Dengarkan jarak ke klimaksnya. Sekarang 52 detik (`start: 230`). Kalau kelamaan, `start: 243` membuatnya 40 detik.
3. Lomba lain yang belum masuk: nama, bulan, hasil, dan fotonya.
4. Nama baru untuk file di `inbox/perlu-info/`. Daftarnya ada di `_DAFTAR.md` di folder itu, hanya di laptop. File `PRIVAT` tidak untuk situs.
5. Foto kapurung, pacco, dan dangkot, serta foto kota Palopo.

## Arah berikutnya

Ini usulan, belum keputusan Evans. Urut dari yang paling berguna.

1. **Bereskan iPhone.** Kebanyakan pengunjung datang dari Instagram, jadi hasil uji di atas didahulukan sebelum fitur baru.
2. **Lengkapi Lomba.** Tiap lomba cukup satu baris di `results`. Kalau daftarnya sudah panjang, kelompokkan per tahun.
3. **Buka lagi Cerita.** Halamannya sudah jadi, yang kurang foto makanan dan kota Palopo. Caranya ada di `hidden`, `src/lib/routes.ts`.
4. **Perbarui ToolMate** kalau versi keduanya sudah jalan: rekaman baru dan isi di `src/content/work.ts`.
5. **Perbarui Jurusan** tiap semester. Penilaian mata kuliahnya baru sampai semester satu.
6. **Bersih-bersih.** `public/assets/audio/bed.m4a` tidak diputar lagi, dan `docs/PLAN.md` serta `docs/GLOSSARY.md` sudah usang.

Risiko yang sudah diketahui: YouTube meminta pemutar terlihat saat lagu mulai otomatis, sedangkan pemutarnya ada di bawah halaman. Itu pilihan Evans. Kalau suatu saat dipermasalahkan, munculkan pemutarnya di layar waktu lagu mulai. File lagunya sendiri jangan ditaruh di situs tanpa izin.
