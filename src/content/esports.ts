import { z } from "zod";
import { both, photo, same, text } from "./both";

/** The only result labels on the site, so a row can never say “Juara” here and “Runner-up” there. */
const ranks = {
  first: { id: "Juara 1", en: "1st place" },
  firstTeam: { id: "Juara 1 (tim)", en: "1st place (team)" },
  second: { id: "Juara 2", en: "2nd place" },
  third: { id: "Juara 3", en: "3rd place" },
  top10: same("Top 10"),
  finalist: { id: "Finalis", en: "Finalist" },
  semifinalist: { id: "Semifinalis", en: "Semifinalist" },
};

/**
 * Scores, bans, kills and names were read off the three broadcasts. Moments are in seconds. Every broadcast opens on a
 * fight Evans is in (`start`), the rest is there to jump to. That Granger never lost is Evans’ own count.
 */
export const finals = z
  .array(
    z.object({
      year: text,
      result: both,
      nickname: text,
      team: text,
      opponent: text,
      score: text,
      summary: both,
      casts: z
        .array(
          z
            .object({
              /** Only said when a final took more than one broadcast. */
              name: both.optional(),
              length: z.number(),
              video: z.string().length(11),
              start: z.number(),
              moments: z.array(z.object({ at: z.number(), label: both, note: both })).min(3),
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
      nickname: "Vans.",
      team: "Ternate Kota Idaman",
      opponent: "Spartan",
      score: "0–2",
      summary: { id: "Kami naik dari lower bracket dan ketemu Spartan, yang belum pernah kalah satu game pun.", en: "We came up through the lower bracket to meet Spartan, who hadn’t dropped a game." },
      casts: [
        {
          length: 8034,
          video: "Ys9xUwJxjKY",
          start: 5106,
          moments: [
            { at: 3916, label: { id: "Empat marksman diban", en: "Four marksmen banned" }, note: { id: "Spartan nge-ban empat marksman di satu draft. Komentatornya nanya, apa mereka takut sama gold laner kami. Gold laner-nya saya.", en: "Spartan bans four marksmen in one draft. The caster asks if they’re scared of our gold laner. That was me." } },
            { at: 5106, label: { id: "Double Kill di dekat Lord", en: "Double Kill near the Lord" }, note: { id: "Dua kill saya dalam sepuluh detik. Di game ini total saya 8 kill.", en: "Two kills in ten seconds. I finished this game on eight." } },
            { at: 5663, label: { id: "Dibalik di menit 27", en: "Turned around at minute 27" }, note: { id: "Kami pegang empat Lord dan unggul gold di menit 24. Tiga menit kemudian semuanya dibalik Spartan.", en: "We held four Lords and the gold lead at minute 24. Spartan turned it all around three minutes later." } },
            { at: 6095, label: { id: "Game kedua", en: "Game two" }, note: { id: "Draftnya langsung dibuka pakai ban Brody. Total dari dua tim, lima marksman hilang.", en: "The draft opens on a Brody ban. Counting both teams, five marksmen are gone." } },
            { at: 7879, label: { id: "Kalah", en: "The loss" }, note: { id: "Spartan tutup seri 2–0.", en: "Spartan closes the series 2–0." } },
          ],
        },
      ],
    },
    {
      year: "2025",
      result: ranks.first,
      nickname: "Atychi’s Vow",
      team: "Natraps",
      opponent: "Geist",
      score: "3–0",
      summary: { id: "Kali ini saya main bareng tim yang dulu ngalahin saya. Kami daftar pakai nama Natraps, Spartan dibaca terbalik.", en: "This time I played with the team that once beat me. We signed up as Natraps, Spartan spelled backwards." },
      casts: [
        {
          name: { id: "Game 1 dan 2", en: "Games 1 and 2" },
          length: 6659,
          video: "w7r7ivxaCf8",
          start: 3816,
          moments: [
            { at: 2369, label: { id: "First pick Granger", en: "First pick: Granger" }, note: { id: "Begitu saya lock Granger, suasananya langsung ribut. Tiap kali Spartan dapat hero ini, win rate-nya 100%.", en: "I lock in Granger and the room goes loud. Spartan’s win rate with this hero was 100%." } },
            { at: 3816, label: { id: "Mega Kill, lalu Double Kill", en: "Mega Kill, then Double Kill" }, note: { id: "War penutup Game 1. Granger saya selesai dengan 5 kill tanpa mati, timnya menang 17–6.", en: "The fight that ends game one. My Granger finishes on 5 kills and no deaths, the team wins 17–6." } },
            { at: 6045, label: { id: "Comeback di Game 2", en: "The game two comeback" }, note: { id: "Kill kami kalah, 5 lawan 7, tapi base mereka yang hancur duluan di menit 25.", en: "We’re behind on kills, 5 to 7, but their base is the one that falls, 25 minutes in." } },
          ],
        },
        {
          name: { id: "Game 3", en: "Game 3" },
          length: 2013,
          video: "_Jmmvy2YzdI",
          start: 1322,
          moments: [
            { at: 192, label: { id: "Match point", en: "Match point" }, note: { id: "Masuk game ketiga, kami sudah unggul dua game dari Geist.", en: "Game three loads with us two games up on Geist." } },
            { at: 391, label: { id: "Gold lane tanpa marksman", en: "A gold lane with no marksman" }, note: { id: "Saya pakai Guinevere. Komentatornya sadar lawan juga ambil jalan yang sama.", en: "I played Guinevere. The caster notices the other side went the same way." } },
            { at: 1322, label: { id: "War terakhir di Lord", en: "The last fight at the Lord" }, note: { id: "Guinevere saya dapat satu kill di sini. Kurang dari semenit kemudian base Geist hancur.", en: "My Guinevere gets a kill here. Less than a minute later Geist’s base is gone." } },
            { at: 1365, label: { id: "Juara 3–0", en: "Champions, 3–0" }, note: { id: "Game terakhir selesai 12 kill lawan 3. Gelar yang lepas di 2024 balik lagi ke Spartan.", en: "The last game ends 12 kills to 3, and Spartan takes back the title it lost in 2024." } },
          ],
        },
      ],
    },
  ]);

export const esports = z.object({ tab: both, title: both, lead: both, lost: both, gap: both, gapWhy: both, won: both, play: both, from: both, youtube: both, others: both, brains: both }).parse({
  tab: { id: "Esports dan lomba, Evans Kano", en: "Esports and competitions, Evans Kano" },
  title: { id: "Kalah dari Spartan, lalu juara bareng mereka", en: "Lost to Spartan, then won with them" },
  lead: { id: "Dua final Mobile Legends di Kosayu Olympic League (KOL), alias POR, Pekan Olahraga SMA Kolese Santo Yusup, sekolah saya di Malang. Jaraknya dua tahun, dan di tengahnya saya pindah ke balik layar. Di dua final itu saya main gold lane.", en: "Two Mobile Legends finals, two years apart, in the Kosayu Olympic League (KOL). That’s the sports week of SMA Kolese Santo Yusup, my senior high school in Malang. In between I moved behind the scenes. I played gold lane in both." },
  lost: { id: "2023. Saya kalah dari tim ini di final.", en: "2023. I lost the final to this team." },
  gap: { id: "2024. Saya nggak main, karena jadi panitianya.", en: "2024. I didn’t play, because I was helping run it." },
  gapWhy: { id: "Kelas 2 SMA, pengurus OSIS TA 2024/2025 di Sekbid 3, Seni dan Budaya. Di luar sekolah, saya sudah main bareng Spartan.", en: "Second year of high school, on the 2024/2025 student council, arts and culture section. Outside school I was already playing with Spartan." },
  won: { id: "2025. Saya di pihak mereka. Namanya dibalik, hasilnya juga.", en: "2025. I’m on their side. The name got reversed, and so did the result." },
  play: { id: "Putar", en: "Play" },
  from: { id: "mulai", en: "from" },
  youtube: { id: "Buka siarannya di YouTube", en: "Open the broadcast on YouTube" },
  others: { id: "Di luar sekolah", en: "Outside school" },
  brains: { id: "Lomba tanpa Mobile Legends", en: "Competitions without Mobile Legends" },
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
export const dblTeam = photo.parse({
  src: "/assets/people/dbl-2025-props-team.webp",
  width: 1350,
  height: 1800,
  alt: { id: "Tim berjersey merah marun di sekitar properti burung merah bertuliskan DBL", en: "A crew in maroon jerseys around a tall red bird prop with DBL on it" },
  caption: { id: "Team Prop DBL Dance 2025. Saya yang berdiri paling atas, sebelah kiri.", en: "The prop team, DBL Dance 2025. I’m the one standing at the top left." },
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
      /** "school" is the league with its own player at the top of the esports page. */
      kind: z.enum(["school", "esports", "other"]),
      photos: z.array(photo).default([]),
    }),
  )
  .parse([
    {
      when: { id: "Desember 2026", en: "December 2026" },
      rank: ranks.top10,
      event: "STACK 2026",
      what: { id: "Hackathon, GDGoC ITB", en: "Hackathon, GDGoC ITB" },
      detail: { id: "Dengan ToolMate, bareng Jessica, Vinie, dan Azzam di Tim Bibit Sawit.", en: "With ToolMate, as Team Bibit Sawit: Jessica, Vinie, Azzam and me." },
      kind: "other",
      photos: [stack],
    },
    {
      when: { id: "Desember 2025", en: "December 2025" },
      rank: ranks.first,
      event: "Kosayu Olympic League",
      what: { id: "Mobile Legends, POR SMA Kolese Santo Yusup", en: "Mobile Legends, SMA Kolese Santo Yusup sports week" },
      detail: { id: "Natraps, alias Spartan, menang 3–0.", en: "Natraps, also known as Spartan, won 3–0." },
      kind: "school",
    },
    {
      when: { id: "November 2025", en: "November 2025" },
      rank: ranks.second,
      event: "IRGL 2025",
      what: { id: "Reli informatika nasional, UK Petra Surabaya", en: "National informatics rally, Petra Christian University, Surabaya" },
      detail: { id: "Lebih dari 120 tim. Juara satunya juga teman satu sekolah.", en: "Over 120 teams. First place went to friends from the same school." },
      kind: "other",
      photos: [{ src: "/assets/people/irgl-2025.webp", width: 1800, height: 1350, alt: { id: "Enam pelajar berbaju olahraga hijau di panggung IRGL, memegang papan juara 1 dan juara 2", en: "Six students in green sports kits on the IRGL stage, holding the first and second place boards" }, caption: { id: "IRGL 2025.", en: "IRGL 2025." } }],
    },
    {
      when: { id: "Oktober–November 2025", en: "October–November 2025" },
      rank: ranks.semifinalist,
      event: "MEDSPIN 2025",
      what: { id: "Poster publik, FK UNAIR", en: "Public poster competition, Universitas Airlangga medical school" },
      detail: { id: "Alula, Carlene, dan saya bikin poster soal PCOS dan kesehatan mental.", en: "Alula, Carlene and I made a poster about PCOS and mental health." },
      kind: "other",
      photos: [medspin, medspinPoster],
    },
    {
      when: { id: "Oktober 2025", en: "October 2025" },
      rank: ranks.third,
      event: "Binusian Gaming Tournament",
      what: { id: "Mobile Legends, BINUS Malang", en: "Mobile Legends, BINUS Malang" },
      detail: { id: "Turnamen SMA, setahun setelah Youth Cup.", en: "A tournament for high schools, a year after the Youth Cup." },
      kind: "esports",
      photos: [{ src: "/assets/people/binusian-tournament.webp", width: 1179, height: 698, alt: { id: "Enam pelajar memegang papan juara 3 Binusian Gaming Tournament", en: "Six students holding the third place board of the Binusian Gaming Tournament" }, caption: { id: "Juara 3 Binusian Gaming Tournament 2025.", en: "3rd place, Binusian Gaming Tournament 2025." } }],
    },
    {
      when: { id: "Oktober 2025", en: "October 2025" },
      rank: ranks.first,
      event: "Stivofest 2025",
      what: { id: "Mobile Legends, Universitas Brawijaya", en: "Mobile Legends, Universitas Brawijaya" },
      detail: { id: "Turnamen regional, 32 tim.", en: "Regional tournament, 32 teams." },
      kind: "esports",
      photos: [{ src: "/assets/people/stivofest-2025.webp", width: 1179, height: 698, alt: { id: "Delapan orang berpose di panggung Stivofest sambil memegang sertifikat juara dan MVP", en: "Eight people posing at Stivofest with the champion and MVP certificates" }, caption: { id: "Juara 1 Stivofest 2025, UB.", en: "1st place, Stivofest 2025, UB." } }],
    },
    {
      when: { id: "September 2025", en: "September 2025" },
      rank: ranks.firstTeam,
      event: "Azarine DBL Dance Competition 2025–2026",
      what: { id: "Tim dance sekolah, saya ikut bikin propertinya", en: "The school dance team. I helped build the props" },
      detail: { id: "Seri East Java–South, Honda DBL with Kopi Good Day. Yang juara tim dance SMA Kolese Santo Yusup.", en: "The East Java–South series, Honda DBL with Kopi Good Day, won by the SMA Kolese Santo Yusup dance team." },
      kind: "other",
      photos: [dblTeam, dblTrophy],
    },
    {
      when: { id: "Juni 2025", en: "June 2025" },
      rank: ranks.semifinalist,
      event: "Chemurgy Innovation Summit 2025",
      what: { id: "Poster ilmiah nasional, ITB", en: "National scientific poster competition, ITB" },
      detail: { id: "Bareng Joycelyne dan Carlene. Posternya soal bioenergi.", en: "With Joycelyne and Carlene. Our poster was about bioenergy." },
      kind: "other",
      photos: [
        { src: "/assets/people/chemurgy-2025-team.webp", width: 1800, height: 1350, alt: { id: "Tiga orang berswafoto di meja dekat jendela", en: "Three people in a selfie at a table by a window" }, caption: { id: "Tim Chemurgy 2025.", en: "Team Chemurgy 2025." } },
        { src: "/assets/photos/chemurgy-2025-poster.webp", width: 1090, height: 1542, alt: { id: "Poster ilustrasi “Drive the future with bioenergy” dengan mobil merah di SPBU dan ladang tebu", en: "Illustrated poster “Drive the future with bioenergy”, a red car at a fuel station beside sugar cane" }, caption: { id: "Chemurgy Innovation Summit 2025.", en: "Chemurgy Innovation Summit 2025." } },
      ],
    },
    {
      when: { id: "Oktober 2024", en: "October 2024" },
      rank: ranks.finalist,
      event: "Schematics NLC 2024",
      what: { id: "National Logic Competition, ITS Surabaya", en: "National Logic Competition, ITS Surabaya" },
      detail: { id: "Bareng Marvelino dan Marcelino.", en: "With Marvelino and Marcelino." },
      kind: "other",
      photos: [{ src: "/assets/people/nlc-2024.webp", width: 1800, height: 1350, alt: { id: "Tiga pelajar berbaju hijau di bingkai foto bertuliskan Schematics NLC 2024", en: "Three students in green behind a photo frame that says Schematics NLC 2024" }, caption: { id: "Tim kami di ITS, 5 Oktober 2024.", en: "Our team at ITS, 5 October 2024." } }],
    },
    {
      when: { id: "September 2024", en: "September 2024" },
      rank: ranks.third,
      event: "Binusian Gaming Youth Cup",
      what: { id: "Mobile Legends se-Jawa Timur, BINUS Malang", en: "Mobile Legends, East Java-wide, BINUS Malang" },
      detail: { id: "24 tim. Di sini saya sudah main bareng Spartan.", en: "24 teams. By then I was playing with Spartan." },
      kind: "esports",
      photos: [youthCup, { src: "/assets/people/spartan-byc-2024.webp", width: 1350, height: 1800, alt: { id: "Enam pemain berjersey hitam di lobi BINUS Malang", en: "Six players in black jerseys in the BINUS Malang lobby" }, caption: { id: "Spartan, BYC 2024.", en: "Spartan, BYC 2024." } }],
    },
    {
      when: { id: "Desember 2023", en: "December 2023" },
      rank: ranks.second,
      event: "Kosayu Olympic League",
      what: { id: "Mobile Legends, POR SMA Kolese Santo Yusup", en: "Mobile Legends, SMA Kolese Santo Yusup sports week" },
      detail: { id: "Saya main di Ternate Kota Idaman, pakai nama Vans.", en: "Ternate Kota Idaman, playing as Vans." },
      kind: "school",
    },
  ]);
