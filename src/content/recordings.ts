import { statSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import dugong from "../../public/assets/rekaman/bahasa-dugong.json";
import lumi from "../../public/assets/rekaman/lumi-lite.json";
import putaranfile from "../../public/assets/rekaman/putaranfile.json";
import toolmate from "../../public/assets/rekaman/toolmate.json";
import titiket from "../../public/assets/rekaman/titiket.json";
import { asset, both, text, type Both } from "./both";

/**
 * The products themselves, filmed. `wide` is 16:9, `tall` is 4:5 and cut separately for phones.
 * Moments say what is on screen, in seconds from the start of the wide film; `tall` is for a phone cut with its own timing.
 */
const film = z.object({ video: asset, poster: asset });
const recording = z.object({
  wide: film,
  tall: film,
  moments: z.array(z.object({ at: z.number(), tall: z.number().optional(), id: text, en: text })).default([]),
  stills: z.array(z.object({ src: asset, width: z.number(), height: z.number(), alt: both, caption: both })).default([]),
});
export type Recording = z.infer<typeof recording>;

type Moments = { moments: { at: number; tall?: number; id: string; en: string }[] };
const at = (slug: string) => `/assets/rekaman/${slug}`;
/** A new cut keeps its name, so its size goes into the address. Otherwise browsers show the old one for up to a day. */
const fresh = (path: string) => `${path}?v=${statSync(join(process.cwd(), "public", path)).size.toString(36)}`;
/** The film as it was delivered: two cuts, two posters and what happens when. */
const take = (slug: string, { moments }: Moments, stills: unknown[] = []) => ({
  wide: { video: fresh(`${at(slug)}-wide.mp4`), poster: fresh(`${at(slug)}-wide.webp`) },
  tall: { video: fresh(`${at(slug)}-tall.mp4`), poster: fresh(`${at(slug)}-tall.webp`) },
  moments,
  stills,
});

/** One moment at full size. */
const still = (slug: string, n: number, alt: Both, caption: Both, width = 2560) => ({ src: `${at(slug)}-${n}.webp`, width, height: (width * 9) / 16, alt, caption });

export const recordings: Partial<Record<string, Recording>> = z.record(z.string(), recording).parse({
  putaranfile: take("putaranfile", putaranfile),
  "bahasa-dugong": take("bahasa-dugong", dugong, [
    still("bahasa-dugong", 4, { id: "Halaman depan DugonginAja dengan dugong dan empat karakter berjaket kuning", en: "The DugonginAja home page with the dugong and four characters in yellow jackets" }, { id: "DugonginAja, buat menyanyi.", en: "DugonginAja, for singing." }, 3200),
    still("bahasa-dugong", 1, { id: "Karaoke lagu contoh berbahasa Jepang dengan cara baca dan artinya", en: "Karaoke of a Japanese sample song with its reading and meaning" }, { id: "Lagu contoh Jepang, dengan arti di bawahnya.", en: "A Japanese sample song, with the meaning underneath." }, 3200),
    still("bahasa-dugong", 2, { id: "Karaoke lagu contoh berbahasa Prancis yang dieja ala Indonesia", en: "Karaoke of a French sample song in Indonesian spelling" }, { id: "Prancis, dieja ala Indonesia.", en: "French, in Indonesian spelling." }, 3200),
    still("bahasa-dugong", 3, { id: "Halaman DugonginBahasa dengan pilihan bendera dan contoh cara baca bahasa Italia", en: "The DugonginBahasa page with a grid of flags and an Italian phrase spelled out" }, { id: "DugonginBahasa, aplikasi belajar dari mesin yang sama.", en: "DugonginBahasa, the lesson app built on the same engine." }, 3200),
  ]),
  "lumi-lite": take("lumi-lite", lumi, [
    still("lumi-lite", 1, { id: "Panel Lumi Lite dengan tiga kelas dan dua tugas contoh", en: "The Lumi Lite panel with three sample classes and two sample tasks" }, { id: "Kelas dan tugas hari ini, dengan data contoh.", en: "Today’s classes and tasks, with sample data." }, 1920),
    still("lumi-lite", 5, { id: "Lumi Lite menempel di sisi kanan layar sebagai tab tipis dengan dua mata", en: "Lumi Lite docked to the right of the screen as a slim tab with two eyes" }, { id: "Ditarik ke samping, dia jadi tab tipis.", en: "Drag it to the side and it becomes a slim tab." }, 1920),
    still("lumi-lite", 4, { id: "Tab Playing dengan lagu contoh dan liriknya", en: "The Playing tab with a sample song and its lyrics" }, { id: "Lirik jalan mengikuti lagu.", en: "Lyrics keep up with the song." }, 1920),
    still("lumi-lite", 2, { id: "Tab Weather dengan grafik suhu dan perkiraan tujuh hari", en: "The Weather tab with a temperature curve and a seven-day forecast" }, { id: "Kapan hujannya mulai, kapan berhenti.", en: "When the rain starts and when it stops." }, 1920),
    still("lumi-lite", 3, { id: "Timer fokus yang sedang berjalan, tersisa 24 menit 59 detik", en: "A focus timer running, with 24 minutes and 59 seconds left" }, { id: "Timer fokus.", en: "The focus timer." }, 1920),
  ]),
  toolmate: take("toolmate", toolmate),
  titiket: take("titiket", titiket, [
    still("titiket", 1, { id: "Stadion GBK dari atas dengan kursi berwarna sesuai kategori tiketnya", en: "The GBK stadium from above, its seats coloured by ticket category" }, { id: "Stadion GBK dari atas, kursinya diwarnai per kategori.", en: "The GBK stadium from above, coloured by category." }),
    still("titiket", 3, { id: "Pemandangan ke panggung dari kategori 3 saat senja, dengan skor 74", en: "View of the stage from category 3 at golden hour, with a score of 74" }, { id: "Dari kategori 3. Skornya 74.", en: "From category 3. It scores 74." }),
    still("titiket", 4, { id: "Pemandangan dari samping belakang panggung, dengan skor 41", en: "View from beside and behind the stage, with a score of 41" }, { id: "Dari samping panggung. Skornya 41.", en: "From beside the stage. It scores 41." }),
    still("titiket", 2, { id: "Daftar baris dan nomor kursi di kategori 3", en: "Rows and seat numbers in category 3" }, { id: "Pilih baris, lalu nomor kursinya.", en: "Pick the row, then the seat." }),
    still("titiket", 5, { id: "Trailer film di layar bioskop, dilihat dari baris F dengan skor 97", en: "A film trailer on the cinema screen, seen from row F with a score of 97" }, { id: "Versi bioskop dari baris F, dengan trailernya.", en: "The cinema version from row F, trailer included." }),
  ]),
});
