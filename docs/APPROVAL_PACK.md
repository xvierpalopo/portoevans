# Approval pack

Buka `docs/preview-board.html` langsung di browser untuk melihat semua ini dalam bentuk gambar. Daftar tukar aset ada di `docs/MEDIA_SWAP_GUIDE.md`.

## Pilihan yang sudah diambil

| Topik | Pilihan | Cara mengubah |
| --- | --- | --- |
| Konsep | Desqueeze | `CLAUDE.md` |
| Warna | Biru backdrop, mentega, kertas | token di `src/app/globals.css` |
| Huruf | Archivo (sumbu lebar) dan STIX Two Text | `src/app/layout.tsx` |
| Bahasa | Inggris | seluruh teks ada di `src/content/` |
| Tema gelap | Tidak ada, section biru dan kertas bergantian | |

## Status aset

| Aset | Dipakai di | Asal | Status |
| --- | --- | --- | --- |
| `lens` | Behind the camera | Google Flow | [OK] |
| `skills` | Agent skills | Google Flow | [OK] |
| `customflow` | CustomFlow and SnapBar | Google Flow | [OK] |
| `peniruwarna` | peniruwarna | Google Flow | [OK] |
| `notes` | Field notes | Google Flow | [OK] |
| `dugong` | Bahasa Dugong | Google Flow | [OK] |
| `putaranfile` | PutaranFile | Promo Remotion buatan sendiri | [ASLI] |
| `toolmate` | ToolMate | Rekaman demo dan layar dari repo | [ASLI] |
| `titiket` | titiket.com | Rekaman layar dari repo | [ASLI] |
| `lumi-lite` | Lumi Lite | Gambar showcase dari repo, tanpa video | [ASLI, DIAM] |

Google Flow memakai 6 generasi × 21 kredit = 126 kredit. Tidak ada slot yang berstatus [FALLBACK]. Shader prosedural tetap terpasang untuk jaga-jaga kalau sebuah file gagal dimuat.

## Untuk ditinjau pemilik

1. Rating dan opini mata kuliah di `src/content/notes.ts`. Kode, SKS, dan topiknya diambil dari buku kurikulum dan silabus.
2. STACK 2026 ditulis “Top 10 finalist”, sesuai README ToolMate.
3. Agent skills ditulis enam repo, sesuai jumlah repo publik di GitHub.
4. Bahasa Dugong ditulis dengan runtime v2.1, yang sudah menggantikan ONNX Runtime Web.
5. Kontak: email dari profil GitHub publik, LinkedIn, GitHub, dan dua akun Instagram. Semuanya di `src/content/site.ts`.
6. Rekaman Sony A7C II: lihat `docs/MEDIA_SWAP_GUIDE.md`.
