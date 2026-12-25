# Blueprint redesign v2

Keputusan yang dikunci Evans, 23 Desember 2026.

## Home

1. Layar pertama: vanvan (vektor asli, 2.5D), delapan benda mengorbit, kalimat “If you need a specialist, look elsewhere.”
2. Lima proyek di satu studio foto: PutaranFile, Bahasa Dugong, ToolMate, Lumi Lite, titiket.com. Digulir atau digeser ke samping.
3. Artfest “Through The Clock”, selebar layar, jalan sendiri tanpa suara
4. Foto-foto asli, bisa digeser dan dibuka
5. Hasil lomba dan esports, ringkas
6. Cerita singkat, termasuk satu kalimat soal jurusan
7. Kontak

Halaman dalam: katalog semua proyek (tambah peniruwarna, CustomFlow dan SnapBar, Agent skills), esports, cerita, jurusan KA dibanding Ilmu Komputer, alat.

Pengunjung utama: orang umum dari Instagram. Dua bahasa, Indonesia dan Inggris.

## Fakta

- **Palopo:** pacco, dangkot, kapurung. Saat merantau dipanggil “Palopo” karena jarang yang tahu kotanya.
- **Banting arah:** mapel pilihan SMA Biologi, Kimia, Ekonomi, Informatika. Lalu fokus ke Informatika/AI tanpa bekal Matematika Lanjut dan Fisika.
- **PROSUS INTEN:** peringkat 1 TO ke-9, Top 5 TO ke-6, kelas 12. Pernah dimuat akun Instagram Latbang Prosus Inten.
- **UTBK:** satu paragraf dan tiga momen.
- **Rating mata kuliah, dari Evans sendiri:**
  - Kalkulus Univariat 5/5. Mulai dari nol, makin kewalahan setelah UTS saat masuk penerapan.
  - Logika dan Struktur Diskret 4/5. Kaget saat UTS karena jadwal ujian mepet.
  - DDP 1 4/5. Kewalahan setelah OOP.
  - Struktur Linear 2/5. Paling seru, intuisi AI-nya terasa.
- **Artfest:** Evans kameramen dan editor. Sony A7 generasi pertama, After Effects, DaVinci Resolve.
- **Lomba:** daftar lengkapnya di `results`, `src/content/esports.ts`. Tulis juga bahwa masih banyak lomba lain yang tidak dicantumkan.
- **Video JJ:** dikeluarkan.

## Perlu dipastikan Evans

Daftar terbarunya di `docs/HANDOFF.md`.

## Aset

| Aset | Dibuat dengan | Dipakai di |
| --- | --- | --- |
| Vanvan dan dugong | SVG asli dari repo Bahasa Dugong, dipecah per layer | Layar pertama |
| Handy | SVG asli dari repo ToolMate | Layar pertama |
| Cincin kaca, pil liquid glass, kursi bioskop | Three.js dan shader | Layar pertama |
| Pin piala dan pin Palopo | Kanvas dan peta normal, tanpa model 3D | Layar pertama |
| Bingkai Artfest | Potongan teaser asli | Layar pertama |

## Tambahan 23 Desember 2026

- Layar pertama disetujui.
- Skor kursi di demo titiket.com dihitung dengan `RegularStudio` dan `PovEngine` dari repositori `ddp1-g-kel14`, penonton 170 cm.
- Rak SnapBar dirender dari `ShelfView.swift` yang asli dengan tiga screenshot contoh. Folder screenshot Evans tidak dibaca.
- Perbandingan jurusan memakai Buku Panduan Kurikulum Prodiska 2026 dan Buku Panduan Kurikulum 2024 S1 Ilmu Komputer. Angka 43 dan 4 sks dihitung di `src/content/degree.ts` dari mata kuliah wajib yang ditandai `ai`.
- Schematics NLC 2024: finalis, tetap ditampilkan karena Evans sendiri yang menyebutkannya dan mengirim fotonya.

## Tambahan 25 Desember 2026

- Semua klip Google Flow dicabut atas permintaan Evans. Slotnya diisi foto asli, atau huruf besar kalau fotonya belum ada (tiga makanan Palopo).
- Film PutaranFile memakai foto kopi dari film promo Evans. Latarnya dihapus oleh mesin aplikasinya sendiri.
- Final KOL 2023 dan 2025 disiarkan 8 Desember 2023 dan 4 Desember 2025 di kanal YouTube sekolah. Foto IRGL bertanggal 1 November 2025.
- Jawaban Evans: MEDSPIN 2025 semifinalis bareng Alula dan Carlene. DBL Dance 2025. Binusian Gaming Tournament 2024; poster 23–24 Oktober 2025 di klipnya adalah edisi lain. Canon 60D kamera lamanya.
- Empat foto panggung MPLS (16 Juli 2025) bukan jepretan Evans, jadi tidak dipakai. Sony A7 III ikut dicabut dari halaman alat, karena satu-satunya dasarnya data kamera foto itu.
- PutaranFile v0.4.0 hanya berisi file Mac. Halaman rilis Lumi Lite juga berisi zip Windows, jadi tombolnya langsung ke file `.dmg`.

## Rombakan 25 Desember 2026

Evans menolak tampilan sebelumnya: laptop dan tablet yang digambar dengan CSS, mini-app tiruan, dan balok pastel datar. Penggantinya:

- Satu studio foto untuk seluruh situs. Tiap karya dan halaman punya set, warna cat, dan lampunya sendiri (`src/lib/tones.ts`).
- Karya diperlihatkan lewat rekaman aplikasi aslinya, bukan tiruan. Rekaman untuk HP dipotong terpisah.
- Stadion di set titiket.com memakai posisi 30.247 kursi yang dibaca dari aplikasinya sendiri. Caranya tertulis di `public/assets/rekaman/titiket-seats.json`.
- Jawaban Evans, 25 Desember 2026: nama resminya Azarine DBL Dance Competition 2025–2026, seri East Java–South. Tahun 2024 dia panitia KOL dari OSIS TA 2024/2025. Win rate 100% Granger adalah hitungan Evans sendiri; kill, skor, dan durasinya dibaca dari papan skor di siaran.
- Permintaan Evans, 25 Desember 2026: galeri urut dari terbaru ke terlama per acara, dan situs menunggu di layar loading sampai siap dipakai. Video dan foto jauh di bawah tetap menyusul saat digulir, supaya HP tidak mengunduh puluhan MB di depan.
- Audit HP, 25 Desember 2026: swipe vertikal menang atas benda di layar pertama, dan dua studio 3D tidak pernah digambar bersamaan. Safari iOS asli belum bisa diuji dari Mac ini karena simulator Xcode tidak terpasang.
- Palopo sebagai ibu kota Kerajaan Luwu: [Masjid Jami Tua Palopo, detik](https://www.detik.com/sulsel/wisata/d-6678934/konstruksi-masjid-jami-tua-palopo-padukan-unsur-bugis-jawa-dan-tiongkok). La Galigo: [UNESCO Memory of the World](https://en.unesco.org/memoryoftheworld/registry/467) dan [Universitas Leiden](https://digitalcollections.universiteitleiden.nl/LaGaligo).
- Angka gerak (pegas, lemparan, tepi) datang dari riset dan dikumpulkan di `feels`, `src/lib/spring.ts`.
- Cahaya memakai pemetaan nada sendiri. Yang bawaan Three.js membuat warna tua jadi elektrik.
