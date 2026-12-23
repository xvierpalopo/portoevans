# Catatan desain, overhaul 23 Desember 2026

## Yang dilihat

| Referensi | Yang diambil |
| --- | --- |
| [Fourstripes](https://fourstripes.com.au) (lewat Awwwards) | Latar kertas dengan kalimat besar, lalu media selebar layar. Pergantian terang ke gelap sebagai ritme. |
| [Sphinx](https://www.sphinxisdesign.com) (lewat Awwwards) | Satu grotesk untuk semuanya, ukuran gambar yang berbeda-beda, banyak ruang kosong. |
| [Gui Ferreira](https://guiferreira.com) (lewat Awwwards) | Bagian About: pernyataan besar, potret kecil, fakta di bawahnya. |
| [Vante dan Reelmark](https://motionsites.ai/templates/portfolio), MotionSites | Pita kartu melengkung. Di sini dipindah ke latar terang dan setiap kartu bisa diklik. |
| Long Pull, MotionSites | Band sinematik selebar layar dengan tipografi tebal di sekitarnya. |
| Godly | Dilihat, tidak ada yang diambil langsung. |

## Keputusan

- **Huruf.** Enam grotesk dibandingkan dengan kalimat yang sama. Schibsted Grotesk menang karena huruf I-nya berserif, jadi “AI” terbaca jelas.
- **Terang dan gelap.** Kertas untuk karya dan catatan, tinta untuk film dan pertandingan. Tekstur biru bercak dihapus.
- **Panel yang saling menindih** untuk tiga proyek utama, memakai `position: sticky` dan `animation-timeline`.
- **Daftar yang menggerakkan satu bingkai** untuk lima proyek lain. Di HP barisnya terbuka di tempat.
- **Band teaser** membuka dari bingkai kecil ke selebar layar.
- **HP** punya hero sendiri: deck geser yang langsung tampil di layar pertama.

## Yang dibuang

Judul melar, hasil esports yang digepengkan, bahasa yang “masih tergencet”, rel adegan di tepi kanan, meteran oval, huruf serif kedua, dan klip stock di “Behind the camera”.

## 23 Desember 2026, iterasi “coba dulu”

- **Drum di HP.** Zoetrope adalah alat film tertua yang diputar tangan, dan pita di desktop sudah berupa strip gambar. Versi HP melingkarkan strip itu. Blur geraknya mengikuti kecepatan putar, seperti shutter yang terbuka.
- **Notch.** Navigasi memakai bentuk Lumi Lite, karya Evans sendiri, dengan dua mata yang melirik arah scroll.
- **Demo yang bekerja.** Kompres, PNG, WebP dan PDF benar-benar diproses di browser dan ukurannya dihitung dari hasilnya. Hapus latar disiapkan lebih dulu, dan halaman mengatakannya.
- **Pencocokan warna.** Rata-rata dan sebaran warna di Oklab, dihitung dari gambar acuan. Nilai awal 70% sama dengan panel aslinya.
- **Strip JJ.** Tinggi batang dan titik ketukan diukur dari audio asli. Klipnya tampil tanpa suara karena lagunya milik orang lain.
- **Kurva zoom di `/notes`.** Kemiringan dihitung dengan bilangan dual, teknik yang sama dengan forward-mode autodiff.
- **Tidak dipakai:** saklar S-Log3 untuk seluruh situs. Tampilan log-nya akan pura-pura, karena fotonya tidak direkam dalam log.
