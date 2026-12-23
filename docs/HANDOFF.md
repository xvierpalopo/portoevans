# Handoff

Status 23 Desember 2026: `redesign-v2` berisi prototipe layar pertama “Isi Kepala”. `main` masih versi lama dan tidak disentuh sampai Evans menyetujui.

- Preview: https://portoevans-git-redesign-v2-palopos.vercel.app (perlu login Vercel)
- Keputusan dan fakta: `docs/BLUEPRINT.md`. Aturan desain: `CLAUDE.md`.
- Halaman lama sudah dihapus dari branch ini. Isinya masih ada di `src/content/`, kodenya di `main`.

## Hal yang mudah salah

- Kaca membaca gambar yang sudah jadi (`picture` di `scene.ts`). Benda di layer `GLASS` digambar setelahnya, jadi harus memeriksa kedalaman sendiri lewat `tDepth`.
- Semua mesh memakai `transparent: true` supaya urutan lukisnya diatur `renderOrder`, dari belakang ke depan.
- `tDepth` harus `highp`, kalau tidak iPhone salah menentukan mana yang di depan.
- `renderer.debug.checkShaderErrors` mati di produksi. Kalau menyala, Safari menunggu tiap shader satu per satu.
- Uji WebKit tidak bisa menilai kelancaran saat Mac terkunci: halaman kosong pun hanya 9 frame per detik.

## Langkah berikut, setelah layar pertama disetujui

1. Bagian Home di bawah layar pertama: lima proyek, Artfest, lomba, cerita, kontak.
2. Halaman dalam, termasuk rating mata kuliah versi Evans.
3. Delapan klip Google Flow, maksimal 336 kredit.
4. Rekaman PutaranFile, Lumi Lite, SnapBar dengan folder dummy, dan simulasi peniruwarna.
