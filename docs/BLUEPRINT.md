# Blueprint redesign v2

Keputusan yang dikunci Evans, 23 Desember 2026.

## Home

1. Layar pertama: vanvan (vektor asli, 2.5D), delapan benda mengorbit, kalimat “If you need a specialist, look elsewhere.”
2. Lima proyek: PutaranFile, Bahasa Dugong, ToolMate, Lumi Lite, titiket.com
3. Artfest “Through The Clock”
4. Hasil lomba dan esports, ringkas
5. Cerita singkat, termasuk satu kalimat soal jurusan
6. Kontak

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
- **Lomba:** Binusian Gaming Youth Cup, September 2024, juara 3. Kosayu Olympic League: runner-up 2023, juara 3–0 tahun 2025. IRGL 2025 juara 2 bersama teman satu sekolah. Schematics NLC 2024, ITS, finalis. Tulis juga bahwa masih banyak lomba lain yang tidak dicantumkan.
- **Video JJ:** dikeluarkan.

## Perlu dipastikan Evans

- Juara 3 di foto Instagram (papan “Binusian Gaming Tournament”) menurut Evans terjadi waktu kelas 1 SMA, jadi berbeda dari Youth Cup September 2024. Stivofest di UB waktu kelas 3 SMA. Tahun persisnya belum ditulis di situs.
- Foto tim dari Instagram itu berasal dari Stivofest. Belum ada foto Kosayu Olympic League.

## Aset

| Aset | Dibuat dengan | Dipakai di |
| --- | --- | --- |
| Vanvan dan dugong | SVG asli dari repo Bahasa Dugong, dipecah per layer | Layar pertama |
| Handy | SVG asli dari repo ToolMate | Layar pertama |
| Cincin kaca, pil liquid glass, kursi bioskop | Three.js dan shader | Layar pertama |
| Pin piala dan pin Palopo | Kanvas dan peta normal, tanpa model 3D | Layar pertama |
| Bingkai Artfest | Potongan teaser asli | Layar pertama |
| Meja kapurung, pacco, dangkot (16:9 dan 9:16) | Google Flow | Cerita, Palopo |
| Pesisir Palopo miniatur, senja (16:9 dan 9:16) | Google Flow | Cerita, pembuka |
| Meja belajar UTBK miniatur (16:9 dan 9:16) | Google Flow | Cerita, UTBK |
| Panggung turnamen miniatur (16:9) | Google Flow | Esports |
| Gelembung kertas (16:9) | Google Flow | CustomFlow |

## Tambahan 23 Desember 2026

- Layar pertama disetujui. Delapan klip Flow selesai: 11 kali buat, 231 kredit dari batas 336. Pesisir, makanan, dan gelembung kertas versi 16:9 diulang sekali karena lampu studio ikut terlihat.
- Foto kapurung di demo PutaranFile diambil dari klip Flow. Latarnya dihapus dengan mesin PutaranFile yang asli.
- Skor kursi di demo titiket.com dihitung dengan `RegularStudio` dan `PovEngine` dari repositori `ddp1-g-kel14`, penonton 170 cm.
- Rak SnapBar dirender dari `ShelfView.swift` yang asli dengan tiga screenshot contoh. Folder screenshot Evans tidak dibaca.
- Perbandingan jurusan memakai Buku Panduan Kurikulum Prodiska 2026 dan Buku Panduan Kurikulum 2024 S1 Ilmu Komputer. Angka 43 dan 4 sks dihitung di `src/content/degree.ts` dari mata kuliah wajib yang ditandai `ai`.
- Schematics NLC 2024: finalis, tetap ditampilkan karena Evans sendiri yang menyebutkannya dan mengirim fotonya.
