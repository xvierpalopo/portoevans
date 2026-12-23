# Handoff

Live di https://portoevans.vercel.app (tim Vercel `palopos`). Setiap push ke `main` otomatis dibangun ulang.

Status per 23 Desember 2026: iterasi “coba dulu, baca belakangan”. Konsep “House lights” tetap, ditambah demo yang benar-benar bekerja. Aturannya di `CLAUDE.md`.

## Arsitektur

- Next.js 16.5 App Router, React 19.3, Tailwind 4, Three.js 0.188 (hanya layar 761px ke atas), Zod 4. Semua halaman statis.
- `src/content/` memegang seluruh teks dan angka, skemanya di `schema.ts`.
- `src/components/hero/`: satu daftar tautan, tiga tampilan. HP memakai drum WebGL2 (`reel.ts`), layar besar memakai pita Three.js (`engine.ts`), reduced motion dan tanpa WebGL memakai grid.
- `src/components/notch.tsx`: menu sekaligus pengatur lampu. Label dan lampunya dibaca dari `data-notch` dan `data-lights` di tiap section.
- `src/components/try/`: demo PutaranFile (`ring`), Bahasa Dugong (`sing`), peniruwarna (`grade`).
- `src/components/stories.tsx`: klip ketuk-lanjut, dipakai ToolMate dan cerita UTBK.
- `src/components/cut-room.tsx`: klip JJ dengan strip yang bisa digeser. Angka ketukannya di `src/content/edit.ts`.
- `src/components/notes/`: kurva zoom, perbandingan jurusan, dan peta 144 SKS.

## Video

- **Artfest**: MP4 lokal di `public/assets/film/`, dua potongan teaser (detik 38 sampai 50 dan 57 sampai 65). Versi penuh dengan suara dibuka di YouTube.
- **Final POR** (`match-reel.tsx`): tiap momen membuat iframe baru. Gambar siaran menutupi layar sampai YouTube melapor videonya berjalan (`whenPlaying` di `src/lib/youtube.ts`).

## Hal yang mudah salah

- Uji WebKit jangan dijalankan bersamaan dengan Chrome, dan jendelanya harus terlihat. Kalau tertutup, `requestAnimationFrame` berhenti dan drum tampak kosong.
- YouTube di Chrome headless hanya mengirim sekitar satu menit pertama. Uji final POR di jendela Chrome biasa.
- Safari tidak bisa menulis WebP dari canvas, jadi demo PutaranFile memakai berkas yang sudah disiapkan.
- Isi drag di dalam `.cut-rail` bisa melebarkan halaman kalau `overflow: clip` dihapus.
- Posisi kartu pita dibaca dari elemen `[data-slot]`. Jumlah proyek dikunci delapan oleh skema.
- Kredit stock dihitung dari hash file di `src/lib/media-credit.ts`.

## Langkah berikut

1. Taruh foto juara bareng Spartan sebagai `public/assets/photos/spartan.webp`. Bagian finals menampilkannya sendiri.
2. Ganti foto profil dengan versi HD, caranya di `docs/MEDIA_SWAP_GUIDE.md`.
3. Kirim ulang klip gladi yang utuh. Salinan sekarang hanya 1,5 detik pertama.
4. Tinjau rating mata kuliah di `src/content/notes.ts`.
