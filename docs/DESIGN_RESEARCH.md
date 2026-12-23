# Riset desain

Riset versi pertama. Overhaul 23 Desember 2026 mengganti konsepnya; lihat `IMPROVISATION_LOG.md`.

## Referensi yang dibuka

**Vante (motionsites.ai, gratis).** File `references/vante-ribbon-hero.html` ternyata berasal dari sini, dan prompt gratisnya disimpan di `references/motionsites/`. Yang dipelajari: satu kurva Catmull-Rom untuk semua kartu, vertex kartu ditekuk mengikuti kurva, progres scroll dihaluskan, judul dua baris yang bergerak berlawanan arah. Kelemahannya: layar pertama kosong, kartu grid masuk dari luar layar tanpa hubungan dengan pita, kartu tidak bisa diklik, dan tidak ada mode reduced-motion.

**Vasari (motionsites.ai, gratis).** Arsip film berbentuk rak kaset, latar krem dengan satu tinta biru. Pelajarannya: satu tinta yang konsisten terasa lebih mahal daripada banyak warna.

**Ombry dan Renn (motionsites.ai, dari galeri).** Foto disusun di silinder dan bola. Bagus sebagai galeri, tapi proyek jadi sulit dibaca.

**higgsfield.ai.** Halaman produk video AI: hitam, hijau neon, kartu video besar. Media bergerak menjual lebih cepat daripada teks. Gaya hitam-neon-nya dihindari karena sudah jadi seragam produk AI.

**Awwwards, kategori portofolio.** Pola yang berulang: “Hi, I’m …” di tengah layar gelap, atau satu objek main-main yang kuat. Yang diingat selalu yang punya satu ide.

## Tiga konsep

1. **Desqueeze (dipilih).** Lensa anamorphic menggencet gambar, lalu gambar itu dilebarkan lagi saat editing. Evans ada di dua sisi pekerjaan itu. Situs dibuka seperti ruang putar: pita proyek 3D menyapu dekat lensa lalu mendarat sebagai contact sheet. Setelah itu situs berubah jadi dossier yang bisa dibaca. Judul masuk dalam keadaan tergencet lalu melebar.
2. **Rak kaset.** Tiap proyek jadi kaset di rak melengkung. Cantik, tapi terlalu dekat dengan Vasari dan rekruter harus menebak isi kaset.
3. **Inspektur model.** Portofolio sebagai jaringan saraf yang bisa diputar. Hanya bicara soal AI dan menghilangkan sisi film.

## Kenapa nomor 1

- Lima detik pertama sudah berisi nama, keahlian, dan delapan proyek nyata yang bergerak.
- Efek khasnya punya alasan dari sinematografi.
- Hero-nya tetap berguna: ujungnya grid tautan biasa yang bisa diklik, dibaca pembaca layar, dan dipakai dengan keyboard.

## Beda dengan Vante

| Vante | Situs ini |
| --- | --- |
| Hitam pekat, abu-abu | Biru backdrop, mentega, kertas |
| Layar pertama kosong | Judul dan pita sudah tampil dan bergerak pelan |
| Grid dihitung di kode 3D | Grid dari CSS, posisi kartu mengikuti DOM |
| Kartu grid masuk dari tepi layar | Kartu mengelupas dari pita ke slotnya |
| Tanpa tautan | Tiap kartu menuju case study, di pita maupun di grid |
| Video dari server luar | Semua media lokal |
| Tanpa fallback | Poster, shader prosedural, dan versi statis |
