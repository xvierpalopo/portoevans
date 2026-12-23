# Catatan improvisasi motion

## Yang dilihat

| Referensi | Yang menarik |
| --- | --- |
| [Eugene Tykva](https://eugenetkv.com) (lewat Awwwards) | Karya aktif dibingkai sudut viewfinder, sisanya redup. Daftar nama di pojok menggerakkan gambar. |
| [Quentin Brivet](https://quentinbrivet.fr) (lewat Awwwards) | Dock navigasi kecil yang selalu di tempat yang sama. |
| [Axon](https://motionsites.ai/design/axon), MotionSites | Tag filter kecil di samping daftar studi. |
| [Leon dan Vasari](https://motionsites.ai/templates/portfolio), MotionSites | Rak buku: satu item melebar, tetangganya tetap tipis. |
| Haldoren dan Velden, MotionSites | Satu objek besar per layar, teks di belakangnya. |

## Lima ide

1. **Rack focus di daftar proyek.** Dipakai.
2. **Kit dengan viewfinder.** Dipakai.
3. **Bahasa yang masih tergencet.** Dipakai.
4. **Rel adegan.** Dipakai, versi kecil.
5. Tirai antar-section. Tidak dipakai, karena judul sudah punya animasi masuk dan dua gerakan besar akan berebut perhatian.

## Penerapannya

- **Rack focus** (`project-index.tsx`). Arahkan kursor ke satu proyek: gambarnya membesar, klipnya jalan, dan baris lain jadi buram. Di HP daftar tetap biasa.
- **Kit** (`kit.tsx`). 19 logo dalam satu grid. Logo yang ditunjuk menyala dengan warna mereknya, dan namanya melebar di viewfinder. Filter tidak memindahkan apa pun, hanya mengaburkan yang tidak dipilih.
- **Bahasa** (`language-list.tsx`). Bahasa harian tampil selebar penuh. Yang masih dipelajari tergencet setengah lebar dan melebar saat ditunjuk atau ditekan.
- **Rel adegan** (`scene-rail.tsx`). Tujuh tanda di tepi kanan Home, dengan playhead yang mengikuti scroll lewat CSS. Muncul setelah hero, hanya di layar lebar.
- **Hasil esports** (`esports-timeline.tsx`). Lebar huruf naik dari 62 ke 125 seiring hasilnya membaik.

## Batasnya

- Yang bergerak hanya `transform` dan `opacity`. Buram dipasang tanpa transisi.
- Semua gerakan mati di `prefers-reduced-motion`.
- Tidak ada dependency baru. Logo ada di satu file, `public/assets/icons/tools.svg`.
- Logo dari Simple Icons (CC0). CapCut, Remotion, FigCraft, dan Google AI Studio digambar ulang.
