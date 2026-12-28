import { z } from "zod";
import { both, photo, same, text } from "./both";

/** The only result labels on the site, so a row can never say “Juara” here and “Runner-up” there. */
const ranks = {
  first: { id: "Juara 1", en: "1st place" },
  second: { id: "Juara 2", en: "2nd place" },
  third: { id: "Juara 3", en: "3rd place" },
  top5: same("Top 5"),
  finalist: { id: "Finalis", en: "Finalist" },
  semifinalist: { id: "Semifinalis", en: "Semifinalist" },
};

/**
 * Scores, bans, kills and names were read off the three broadcasts. Moments are in seconds. Every broadcast opens on a
 * fight Evans is in (`start`), the rest is there to jump to.
 */
export const finals = z
  .array(
    z.object({
      year: text,
      result: both,
      team: text,
      opponent: text,
      score: text,
      casts: z
        .array(
          z
            .object({
              /** Only said when a final took more than one broadcast. */
              name: both.optional(),
              length: z.number(),
              video: z.string().length(11),
              start: z.number(),
              moments: z.array(z.object({ at: z.number(), label: both })).min(3),
            })
            .refine((c) => c.moments.some((m) => m.at === c.start), "start has to be one of the moments"),
        )
        .min(1),
    }),
  )
  .length(2)
  .parse([
    {
      year: "2023",
      result: ranks.second,
      team: "Ternate Kota Idaman",
      opponent: "Spartan",
      score: "0–2",
      casts: [
        {
          length: 8034,
          video: "Ys9xUwJxjKY",
          start: 5106,
          moments: [
            { at: 3916, label: { id: "Empat marksman diban", en: "Four marksmen banned" } },
            { at: 5106, label: { id: "Double Kill di dekat Lord", en: "Double Kill near the Lord" } },
            { at: 5663, label: { id: "Dibalik di menit 27", en: "Turned around at minute 27" } },
            { at: 6095, label: { id: "Game kedua", en: "Game two" } },
            { at: 7879, label: { id: "Kalah", en: "The loss" } },
          ],
        },
      ],
    },
    {
      year: "2025",
      result: ranks.first,
      team: "Natraps",
      opponent: "Geist",
      score: "3–0",
      casts: [
        {
          name: { id: "Game 1 dan 2", en: "Games 1 and 2" },
          length: 6659,
          video: "w7r7ivxaCf8",
          start: 3816,
          moments: [
            { at: 2369, label: { id: "First pick Granger", en: "First pick: Granger" } },
            { at: 3816, label: { id: "Mega Kill, lalu Double Kill", en: "Mega Kill, then Double Kill" } },
            { at: 6045, label: { id: "Comeback di Game 2", en: "The game two comeback" } },
          ],
        },
        {
          name: { id: "Game 3", en: "Game 3" },
          length: 2013,
          video: "_Jmmvy2YzdI",
          start: 1322,
          moments: [
            { at: 192, label: { id: "Match point", en: "Match point" } },
            { at: 391, label: { id: "Gold lane tanpa marksman", en: "A gold lane with no marksman" } },
            { at: 1322, label: { id: "War terakhir di Lord", en: "The last fight at the Lord" } },
            { at: 1365, label: { id: "Juara 3–0", en: "Champions, 3–0" } },
          ],
        },
      ],
    },
  ]);

export const esports = z.object({ tab: both, title: both, lead: both, play: both, from: both, youtube: both, finals: both }).parse({
  tab: { id: "Lomba, Evans Kano", en: "Competitions, Evans Kano" },
  title: { id: "Lomba", en: "Competitions" },
  lead: { id: "Hackathon, logika, poster, sampai Mobile Legends.", en: "Hackathons, logic, posters and Mobile Legends." },
  play: { id: "Putar", en: "Play" },
  from: { id: "mulai", en: "from" },
  youtube: { id: "Buka siarannya di YouTube", en: "Open the broadcast on YouTube" },
  finals: { id: "Dua final Mobile Legends di SMA", en: "Two Mobile Legends finals in high school" },
});

/** Also shown on the ToolMate page. */
export const stack = photo.parse({
  src: "/assets/people/stack-2026-team.webp",
  width: 1125,
  height: 1500,
  alt: { id: "Empat anggota Bibit Sawit berjaket kuning UI memegang sertifikat di depan layar Stack 2026", en: "Four Bibit Sawit members in yellow UI jackets holding their certificate in front of the Stack 2026 screen" },
  caption: { id: "Tim Bibit Sawit di STACK 2026.", en: "Team Bibit Sawit at STACK 2026." },
});

/** Also in the roll of photos on Home. */
export const medspin = photo.parse({
  src: "/assets/people/medspin-2025-team.webp",
  width: 1200,
  height: 1800,
  alt: { id: "Tiga orang bergaya di layar photobooth dengan tirai merah", en: "Three people pulling faces on a photo booth screen, red curtain behind them" },
  caption: { id: "Tim MEDSPIN 2025: Alula, Carlene, dan saya.", en: "Team MEDSPIN 2025: Alula, Carlene and me." },
});
export const medspinPoster = photo.parse({
  src: "/assets/photos/medspin-2025-poster.webp",
  width: 1273,
  height: 1800,
  alt: { id: "Poster ilustrasi “Jaga Mental, Lawan PCOS” berisi definisi, gejala, dan langkah SIAP", en: "Illustrated poster in Indonesian about PCOS and mental health, with symptoms and four steps to cope" },
  caption: { id: "Poster PCOS buatan kami bertiga", en: "The PCOS poster the three of us made" },
});
export const chemurgyTeam = photo.parse({
  src: "/assets/people/chemurgy-2025-team.webp",
  width: 1800,
  height: 1350,
  alt: { id: "Tiga orang berswafoto di meja dekat jendela", en: "Three people in a selfie at a table by a window" },
  caption: { id: "Tim Chemurgy 2025: Evans, Carlene, Joycelyne.", en: "Team Chemurgy 2025: Evans, Carlene, Joycelyne." },
});
export const chemurgyPoster = photo.parse({
  src: "/assets/photos/chemurgy-2025-poster.webp",
  width: 1090,
  height: 1542,
  alt: { id: "Poster ilustrasi “Drive the future with bioenergy” dengan mobil merah di SPBU dan ladang tebu", en: "Illustrated poster “Drive the future with bioenergy”, a red car at a fuel station beside sugar cane" },
  caption: { id: "Poster Chemurgy Innovation Summit 2025: Evans, Carlene, Joycelyne.", en: "Chemurgy Innovation Summit 2025 poster: Evans, Carlene, Joycelyne." },
});
export const dblTeam = photo.parse({
  src: "/assets/people/dbl-2025-props-team.webp",
  width: 1350,
  height: 1800,
  alt: { id: "Tim berjersey merah marun di sekitar properti burung merah bertuliskan DBL", en: "A crew in maroon jerseys around a tall red bird prop with DBL on it" },
  caption: { id: "Team Prop DBL Dance 2025", en: "Prop team, DBL Dance 2025" },
});

export const dblTrophy = photo.parse({ src: "/assets/photos/dbl-2025-trophy.webp", width: 1350, height: 1800, alt: { id: "Piala akrilik DBL Dance Competition dengan plakat Champion, East Java South", en: "The acrylic DBL Dance Competition trophy with a plate that says Champion, East Java South" }, caption: { id: "Pialanya, Champion East Java–South.", en: "The trophy, East Java–South champions." } });
/** Everyone who won something that day. Evans’ team is the one in black. */
export const youthCup = photo.parse({
  src: "/assets/people/youth-cup-2024-podium.webp",
  width: 1800,
  height: 1350,
  alt: { id: "Semua tim pemenang di panggung Binusian Gaming Youth Cup, menunjuk ke kamera", en: "All the winning teams on the Binusian Gaming Youth Cup stage, pointing at the camera" },
  caption: { id: "Binusian Gaming Youth Cup 2024", en: "Binusian Gaming Youth Cup 2024" },
});

/** Every result on the site, newest first. The league’s months come from its broadcasts, IRGL’s from the date in the photo. */
export const results = z
  .array(
    z.object({
      when: both,
      rank: both,
      event: text,
      what: both,
      detail: both,
      /** Shown as a broadcast on the competitions page instead of in its list. */
      filmed: z.boolean().default(false),
      photos: z.array(photo).default([]),
    }),
  )
  .parse([
    {
      when: { id: "Desember 2026", en: "December 2026" },
      rank: ranks.top5,
      event: "STACK 2026",
      what: { id: "Hackathon, GDGoC ITB", en: "Hackathon, GDGoC ITB" },
      detail: { id: "Dengan ToolMate, bareng Jessica, Vinie, dan Azzam.", en: "With ToolMate, alongside Jessica, Vinie and Azzam." },
      photos: [stack],
    },
    {
      when: { id: "Desember 2025", en: "December 2025" },
      rank: ranks.first,
      event: "Kosayu Olympic League",
      what: { id: "Mobile Legends, SMA Kolese Santo Yusup", en: "Mobile Legends, SMA Kolese Santo Yusup" },
      detail: { id: "Menang 3–0 di final.", en: "Won the final 3–0." },
      filmed: true,
    },
    {
      when: { id: "November 2025", en: "November 2025" },
      rank: ranks.second,
      event: "IRGL 2025",
      what: { id: "Reli informatika nasional, UK Petra Surabaya", en: "National informatics rally, Petra Christian University, Surabaya" },
      detail: { id: "Lebih dari 120 tim.", en: "Over 120 teams." },
      photos: [{ src: "/assets/people/irgl-2025.webp", width: 1800, height: 1350, alt: { id: "Enam pelajar berbaju olahraga hijau di panggung IRGL, memegang papan juara 1 dan juara 2", en: "Six students in green sports kits on the IRGL stage, holding the first and second place boards" }, caption: { id: "IRGL 2025.", en: "IRGL 2025." } }],
    },
    {
      when: { id: "Oktober–November 2025", en: "October–November 2025" },
      rank: ranks.semifinalist,
      event: "MEDSPIN 2025",
      what: { id: "Poster publik, FK UNAIR", en: "Public poster competition, Universitas Airlangga medical school" },
      detail: { id: "Bareng Alula dan Carlene.", en: "With Alula and Carlene." },
      photos: [medspin, medspinPoster],
    },
    {
      when: { id: "Oktober 2025", en: "October 2025" },
      rank: ranks.third,
      event: "Binusian Gaming Tournament",
      what: { id: "Mobile Legends, BINUS Malang", en: "Mobile Legends, BINUS Malang" },
      detail: { id: "Turnamen antar-SMA.", en: "A tournament for high schools." },
      photos: [{ src: "/assets/people/binusian-tournament.webp", width: 1179, height: 698, alt: { id: "Enam pelajar memegang papan juara 3 Binusian Gaming Tournament", en: "Six students holding the third place board of the Binusian Gaming Tournament" }, caption: { id: "Juara 3 Binusian Gaming Tournament 2025.", en: "3rd place, Binusian Gaming Tournament 2025." } }],
    },
    {
      when: { id: "Oktober 2025", en: "October 2025" },
      rank: ranks.first,
      event: "Stivofest 2025",
      what: { id: "Mobile Legends, Universitas Brawijaya", en: "Mobile Legends, Universitas Brawijaya" },
      detail: { id: "Turnamen regional, 32 tim.", en: "Regional tournament, 32 teams." },
      photos: [{ src: "/assets/people/stivofest-2025.webp", width: 1179, height: 698, alt: { id: "Delapan orang berpose di panggung Stivofest sambil memegang sertifikat juara dan MVP", en: "Eight people posing at Stivofest with the champion and MVP certificates" }, caption: { id: "Juara 1 Stivofest 2025, UB.", en: "1st place, Stivofest 2025, UB." } }],
    },
    {
      when: { id: "September 2025", en: "September 2025" },
      rank: ranks.first,
      event: "Azarine DBL Dance Competition 2025–2026",
      what: { id: "Tim dance SMA Kolese Santo Yusup", en: "The SMA Kolese Santo Yusup dance team" },
      detail: { id: "Seri East Java–South. Saya di tim propertinya.", en: "East Java–South series. I was on the prop team." },
      photos: [dblTeam, dblTrophy],
    },
    {
      when: { id: "Juni 2025", en: "June 2025" },
      rank: ranks.semifinalist,
      event: "Chemurgy Innovation Summit 2025",
      what: { id: "Poster ilmiah nasional, ITB", en: "National scientific poster competition, ITB" },
      detail: { id: "Tim: Evans, Carlene, dan Joycelyne.", en: "Team: Evans, Carlene and Joycelyne." },
      photos: [chemurgyTeam, chemurgyPoster],
    },
    {
      when: { id: "Oktober 2024", en: "October 2024" },
      rank: ranks.finalist,
      event: "Schematics NLC 2024",
      what: { id: "National Logic Competition, ITS Surabaya", en: "National Logic Competition, ITS Surabaya" },
      detail: { id: "Bareng Marvelino dan Marcelino.", en: "With Marvelino and Marcelino." },
      photos: [{ src: "/assets/people/nlc-2024.webp", width: 1800, height: 1350, alt: { id: "Tiga pelajar berbaju hijau di bingkai foto bertuliskan Schematics NLC 2024", en: "Three students in green behind a photo frame that says Schematics NLC 2024" }, caption: { id: "Tim kami di ITS, 5 Oktober 2024.", en: "Our team at ITS, 5 October 2024." } }],
    },
    {
      when: { id: "September 2024", en: "September 2024" },
      rank: ranks.third,
      event: "Binusian Gaming Youth Cup",
      what: { id: "Mobile Legends se-Jawa Timur, BINUS Malang", en: "Mobile Legends, East Java-wide, BINUS Malang" },
      detail: { id: "24 tim.", en: "24 teams." },
      photos: [youthCup, { src: "/assets/people/spartan-byc-2024.webp", width: 1350, height: 1800, alt: { id: "Enam pemain berjersey hitam di lobi BINUS Malang", en: "Six players in black jerseys in the BINUS Malang lobby" }, caption: { id: "Spartan, BYC 2024.", en: "Spartan, BYC 2024." } }],
    },
    {
      when: { id: "Desember 2023", en: "December 2023" },
      rank: ranks.second,
      event: "Kosayu Olympic League",
      what: { id: "Mobile Legends, SMA Kolese Santo Yusup", en: "Mobile Legends, SMA Kolese Santo Yusup" },
      detail: { id: "Kalah 0–2 di final.", en: "Lost the final 0–2." },
      filmed: true,
    },
  ]);
