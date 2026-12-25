import { z } from "zod";
import { both, hex, photo, type Both } from "./both";
import { dblTeam, dblTrophy, medspin, medspinPoster, youthCup } from "./esports";

/** What the big view of any photo needs to say. Pass it to `usePhotos`. */
export const photoWords = z
  .object({ next: both, previous: both, close: both })
  .parse({
    next: { id: "Foto berikutnya", en: "Next photo" },
    previous: { id: "Foto sebelumnya", en: "Previous photo" },
    close: { id: "Tutup foto", en: "Close the photo" },
  });

const print = photo.extend({
  /** The photo’s own average colour. It holds the place while the picture loads. */
  tint: hex,
  /** Where it lies on the table, in parts of the table’s height: how far from the top, and how tall. */
  top: z.number().min(0).max(1),
  tall: z.number().min(0.3).max(1),
  /** Which of the three layers it lies in: 1 is nearest to you. */
  layer: z.literal([-1, 0, 1]),
});

/** What the table needs: every photo with the name of its group, and whether a new group starts with it. */
export type Print = z.infer<typeof print> & { group: Both; starts: boolean };
export type PhotoWords = typeof photoWords;

/**
 * From now back to 2024, and whatever belongs to one occasion lies together. Groups go by their newest photo, photos
 * inside a group too. A photo that already hangs somewhere else on Home, like the portrait, stays out.
 * Captions are labels: the event or who is in it, no sentence about what the picture shows.
 */
export const roll = z
  .object({ title: both, text: both, groups: z.array(z.object({ name: both, prints: z.array(print).min(2) })) })
  .transform(({ groups, ...words }) => ({
    ...words,
    prints: groups.flatMap(({ name, prints }) => prints.map((p, i): Print => ({ ...p, group: name, starts: i === 0 }))),
  }))
  .parse({
    title: { id: "Memories", en: "Memories" },
    text: {
      id: "Dari teman-teman baru di UI, mundur sampai 2024. Geser fotonya, ketuk buat lihat besar.",
      en: "From new friends at UI all the way back to 2024. Drag the photos, tap one to see it big.",
    },
    groups: [
      {
        name: { id: "UI, 2026", en: "UI, 2026" },
        prints: [
          { src: "/assets/people/stack-2026-team.webp", width: 1125, height: 1500, tint: "#827A60", top: 0, tall: 0.97, layer: 1, alt: { id: "Empat anggota Bibit Sawit berjaket kuning UI memegang sertifikat di depan layar Stack 2026", en: "Four Bibit Sawit members in yellow UI jackets holding their certificate in front of the Stack 2026 screen" }, caption: { id: "Tim Bibit Sawit, STACK 2026", en: "Team Bibit Sawit, STACK 2026" } },
          { src: "/assets/people/oh-fasilkom-2026-photobooth.webp", width: 1280, height: 853, tint: "#BAAAAB", top: 0, tall: 0.55, layer: 0, alt: { id: "Lima belas orang berkaus krem OH Fasilkom bergaya di photobooth", en: "Fifteen people in cream OH Fasilkom T-shirts pulling faces in a photo booth" }, caption: { id: "DnC OH Fasilkom 2026", en: "DnC OH Fasilkom 2026" } },
          { src: "/assets/people/studio-2026.webp", width: 1600, height: 900, tint: "#787470", top: 0.6, tall: 0.4, layer: -1, alt: { id: "Delapan orang berfoto di studio dengan latar abu-abu", en: "Eight people in a photo studio with a grey backdrop" }, caption: { id: "Geser Fia Yu", en: "Geser Fia Yu" } },
          { src: "/assets/people/oh-fasilkom-2026-staff.webp", width: 1350, height: 1800, tint: "#827F78", top: 0.04, tall: 0.92, layer: 1, alt: { id: "Empat belas staf OH Fasilkom UI 2026 di depan layar Welcoming Staff", en: "Fourteen OH Fasilkom UI 2026 staff in front of the Welcoming Staff screen" }, caption: { id: "Staf OH Fasilkom 2026", en: "OH Fasilkom 2026 staff" } },
          { src: "/assets/people/lapangan-ui-2026.webp", width: 1280, height: 960, tint: "#968044", top: 0.18, tall: 0.67, layer: 1, alt: { id: "Tiga mahasiswa berjaket kuning UI di lapangan yang penuh mahasiswa baru", en: "Three students in yellow UI jackets on a field full of freshmen" }, caption: { id: "Kosayu Goes to UI", en: "Kosayu Goes to UI" } },
          { src: "/assets/people/rektorat-ui-2026.webp", width: 720, height: 1280, tint: "#9E9279", top: 0.02, tall: 0.86, layer: 0, alt: { id: "Berjaket kuning UI di depan gedung Rektorat", en: "In the yellow UI jacket in front of the Rektorat building" }, caption: { id: "Rektorat UI, Depok", en: "The Rektorat, UI Depok" } },
          { src: "/assets/people/pmb-ui-2026.webp", width: 1800, height: 1350, tint: "#917769", top: 0.2, tall: 0.62, layer: 1, alt: { id: "Mahasiswa baru berkemeja putih berkerumun di aula, satu orang mengangkat buku Mantappu Jiwa", en: "New students in white shirts crowded together in a hall, one of them holding up Mantappu Jiwa" }, caption: { id: "PMB UI, waktu Jerome Polin datang", en: "PMB UI, when Jerome Polin came by" } },
        ],
      },
      {
        name: { id: "Prom Night, 2026", en: "Prom Night, 2026" },
        prints: [
          { src: "/assets/people/prom-night-2026.webp", width: 720, height: 1280, tint: "#624438", top: 0.02, tall: 0.95, layer: 1, alt: { id: "Evans berjas hitam bersama dua teman bergaun di depan latar Promnight Kosayu 2026", en: "Evans in a black suit with two friends in gowns in front of the Promnight Kosayu 2026 backdrop" }, caption: { id: "Prom Night Kosayu 2026", en: "Prom Night Kosayu 2026" } },
          { src: "/assets/people/osis-sekbid-3-prom-night.webp", width: 1280, height: 720, tint: "#774021", top: 0.18, tall: 0.64, layer: 0, alt: { id: "Delapan anggota Sekbid 3 berpakaian formal di Prom Night", en: "Eight section 3 members in formal wear at Prom Night" }, caption: { id: "Sekbid 3 di Prom Night", en: "Section 3 at Prom Night" } },
        ],
      },
      {
        name: { id: "Lomba dan esports, 2025", en: "Contests and esports, 2025" },
        prints: [
          { src: "/assets/people/irgl-2025.webp", width: 1800, height: 1350, tint: "#444238", top: 0.15, tall: 0.68, layer: 1, alt: { id: "Enam pelajar berbaju olahraga hijau di panggung IRGL, memegang papan juara 1 dan juara 2", en: "Six students in green sports kits on the IRGL stage, holding the first and second place boards" }, caption: { id: "IRGL 2025", en: "IRGL 2025" } },
          { ...medspin, tint: "#5C211D", top: 0.04, tall: 0.9, layer: 0, caption: { id: "MEDSPIN 2025: Alula, Carlene, saya", en: "MEDSPIN 2025: Alula, Carlene and me" } },
          { ...medspinPoster, tint: "#D18F93", top: 0.06, tall: 0.88, layer: 1 },
          { src: "/assets/people/binusian-tournament.webp", width: 1178, height: 698, tint: "#79786C", top: 0, tall: 0.5, layer: 0, alt: { id: "Enam pelajar memegang papan juara 3 Binusian Gaming Tournament", en: "Six students holding the third place board of the Binusian Gaming Tournament" }, caption: { id: "Binusian Gaming Tournament 2025", en: "Binusian Gaming Tournament 2025" } },
          { src: "/assets/people/stivofest-2025.webp", width: 1178, height: 698, tint: "#746F6E", top: 0.55, tall: 0.45, layer: -1, alt: { id: "Delapan orang berpose di Stivofest sambil memegang sertifikat juara dan MVP", en: "Eight people posing at Stivofest with the champion and MVP certificates" }, caption: { id: "Juara 1 Stivofest 2025, UB", en: "1st place, Stivofest 2025, UB" } },
          { ...dblTeam, tint: "#896D6A", top: 0.02, tall: 0.95, layer: 1, caption: { id: "Team Prop DBL Dance 2025", en: "Prop team, DBL Dance 2025" } },
          { ...dblTrophy, tint: "#6D594E", top: 0.1, tall: 0.84, layer: 0, caption: { id: "Piala DBL Dance 2025", en: "The DBL Dance 2025 trophy" } },
          { src: "/assets/photos/chemurgy-2025-poster.webp", width: 1090, height: 1542, tint: "#81806A", top: 0.08, tall: 0.84, layer: 1, alt: { id: "Poster ilustrasi “Drive the future with bioenergy” dengan mobil merah di SPBU dan ladang tebu", en: "Illustrated poster “Drive the future with bioenergy”, a red car at a fuel station beside sugar cane" }, caption: { id: "Chemurgy Innovation Summit 2025", en: "Chemurgy Innovation Summit 2025" } },
          { src: "/assets/people/chemurgy-2025-team.webp", width: 1800, height: 1350, tint: "#74666D", top: 0.2, tall: 0.64, layer: 0, alt: { id: "Tiga orang berswafoto di meja dekat jendela", en: "Three people in a selfie at a table by a window" }, caption: { id: "Tim Chemurgy 2025", en: "Team Chemurgy 2025" } },
        ],
      },
      {
        name: { id: "Artfest, April 2025", en: "Artfest, April 2025" },
        prints: [
          { src: "/assets/people/artfest-2025-stage-selfie.webp", width: 1350, height: 1800, tint: "#384567", top: 0.04, tall: 0.92, layer: 1, alt: { id: "Swafoto tim Artfest di depan layar Through The Clock", en: "Artfest crew selfie in front of the Through The Clock screen" }, caption: { id: "Sie MulMed di Artfest 2025", en: "Media crew, Artfest 2025" } },
          { src: "/assets/people/artfest-2025-crew.webp", width: 1350, height: 1800, tint: "#36342C", top: 0.1, tall: 0.88, layer: 0, alt: { id: "Lima orang berkaus Artfest 2025 bersandar di pagar panggung", en: "Five people in Artfest 2025 shirts leaning on a stage barrier" }, caption: { id: "Penghuni Asli FOH AF 2025", en: "The real residents of FOH, AF 2025" } },
          { src: "/assets/photos/artfest-2025-stage.webp", width: 1179, height: 2096, tint: "#5A656B", top: 0.02, tall: 0.94, layer: 1, alt: { id: "Panggung Artfest 2025 dengan lampu sorot menyala, sebelum penonton masuk", en: "The Artfest 2025 stage with its lights on, before the audience came in" }, caption: { id: "Panggung Artfest 2025", en: "The Artfest 2025 stage" } },
        ],
      },
      {
        name: { id: "OSIS, 2024/2025", en: "Student council, 2024/2025" },
        prints: [
          { src: "/assets/people/osis-penyegaran-2025.webp", width: 1800, height: 1350, tint: "#615C54", top: 0.16, tall: 0.68, layer: 0, alt: { id: "Sekbid 3 OSIS duduk bersama di depan spanduk Penyegaran 2025", en: "Student council section 3 sitting together in front of the Penyegaran 2025 banner" }, caption: { id: "Penyegaran OSIS, Maret 2025", en: "Student council retreat, March 2025" } },
          { src: "/assets/people/osis-sekbid-3.webp", width: 960, height: 1280, tint: "#645755", top: 0.02, tall: 0.95, layer: 1, alt: { id: "Delapan anggota Sekbid 3 berseragam PDH hitam, berpose dengan tangan mencakar", en: "Eight section 3 members in black uniform shirts making claw hands" }, caption: { id: "Sekbid 3 Akt 70", en: "Section 3, class 70" } },
        ],
      },
      {
        name: { id: "Lomba dan esports, 2024", en: "Contests and esports, 2024" },
        prints: [
          { src: "/assets/people/nlc-2024.webp", width: 1800, height: 1350, tint: "#5D5B4C", top: 0.15, tall: 0.68, layer: 1, alt: { id: "Tiga pelajar berbaju hijau di bingkai foto bertuliskan Schematics NLC 2024", en: "Three students in green behind a photo frame that says Schematics NLC 2024" }, caption: { id: "Schematics NLC 2024", en: "Schematics NLC 2024" } },
          { ...youthCup, tint: "#564A41", top: 0.15, tall: 0.68, layer: 0 },
          { src: "/assets/people/escapers-2024.webp", width: 1350, height: 1800, tint: "#645E57", top: 0.02, tall: 0.94, layer: 1, alt: { id: "Enam pemain Escapers dengan jersey hitam di lobi BINUS Malang", en: "Six Escapers players in black jerseys in the BINUS Malang lobby" }, caption: { id: "Escapers, Youth Cup 2024", en: "Escapers, Youth Cup 2024" } },
        ],
      },
    ],
  });
