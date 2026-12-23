import { z } from "zod";
import { asset, both, same, text } from "./both";

const photo = z.object({ src: asset, width: z.number(), height: z.number(), alt: both, caption: both });

/** Scores, bans and names were checked against the two broadcasts. Moments are in seconds. */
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
      length: z.number(),
      video: z.string().length(11),
      moments: z.array(z.object({ at: z.number(), label: both, note: both })).min(3),
    }),
  )
  .length(2)
  .parse([
    {
      year: "2023",
      result: { id: "Runner-up", en: "Runner-up" },
      nickname: "Vans.",
      team: "Ternate Kota Idaman",
      opponent: "Spartan",
      score: "0–2",
      summary: { id: "Kami naik dari lower bracket untuk bertemu Spartan, yang belum pernah kalah satu game pun.", en: "We came up through the lower bracket to meet Spartan, who hadn’t dropped a game." },
      length: 8034,
      video: "Ys9xUwJxjKY",
      moments: [
        { at: 3916, label: { id: "Empat marksman diban", en: "Four marksmen banned" }, note: { id: "Spartan mem-ban empat marksman di satu draft. Komentatornya bertanya apakah mereka takut dengan gold laner kami, yaitu saya.", en: "Spartan bans four marksmen in one draft. The caster asks if they’re worried about our gold laner, which was me." } },
        { at: 5663, label: { id: "Dibalik di menit 27", en: "Turned around at minute 27" }, note: { id: "Kami memegang empat Lord dan unggul gold di menit 24. Spartan membalik semuanya tiga menit kemudian.", en: "We held four Lords and the gold lead at minute 24. Spartan turned it all around three minutes later." } },
        { at: 6095, label: { id: "Game kedua", en: "Game two" }, note: { id: "Draftnya langsung dibuka dengan ban Brody. Dari kedua tim, lima marksman hilang.", en: "The draft opens on a Brody ban. Counting both teams, five marksmen are gone." } },
        { at: 7879, label: { id: "Kalah", en: "The loss" }, note: { id: "Spartan menutup seri 2–0.", en: "Spartan closes the series 2–0." } },
      ],
    },
    {
      year: "2025",
      result: { id: "Juara", en: "Champion" },
      nickname: "Atychi’s Vow",
      team: "Natraps",
      opponent: "Geist",
      score: "3–0",
      summary: { id: "Saya masuk ke tim yang dulu mengalahkan saya. Kami mendaftar sebagai Natraps, yaitu Spartan dibaca terbalik.", en: "I joined the team that beat me. We entered as Natraps, which is Spartan in reverse." },
      length: 2013,
      video: "_Jmmvy2YzdI",
      moments: [
        { at: 192, label: { id: "Match point", en: "Match point" }, note: { id: "Game ketiga dimulai saat kami sudah unggul dua game atas Geist.", en: "Game three loads with us two games up on Geist." } },
        { at: 391, label: { id: "Gold lane tanpa marksman", en: "A gold lane with no marksman" }, note: { id: "Saya memakai Guinevere. Komentatornya sadar lawan juga mengambil jalan yang sama.", en: "I played Guinevere. The caster notices the other side went the same way." } },
        { at: 1365, label: { id: "Juara 3–0", en: "Champions, 3–0" }, note: { id: "Game terakhir selesai 12 kill lawan 3, dan Spartan merebut lagi gelar yang lepas di 2024.", en: "The last game ends 12 kills to 3, and Spartan takes back the title it lost in 2024." } },
      ],
    },
  ]);

export const esports = z
  .object({
    tab: both,
    title: both,
    lead: both,
    play: both,
    from: both,
    youtube: both,
    others: both,
    brains: both,
    stage: z.object({ video: asset, poster: asset, alt: both }),
    cups: z.array(z.object({ name: both, when: both, result: both, detail: both, photo })).min(2),
  })
  .parse({
    tab: { id: "Esports dan lomba, Evans Kano", en: "Esports and competitions, Evans Kano" },
    title: { id: "Kalah dari Spartan, lalu juara bareng mereka", en: "Lost to Spartan, then won with them" },
    lead: { id: "Dua final Mobile Legends di Kosayu Olympic League, ajang olahraga dan esports di SMA saya, berjarak dua tahun. Di dua-duanya saya main gold lane.", en: "Two Mobile Legends finals in the Kosayu Olympic League, my senior high school’s sports and esports league, two years apart. I played gold lane in both." },
    play: { id: "Putar", en: "Play" },
    from: { id: "mulai", en: "from" },
    youtube: { id: "Buka siarannya di YouTube", en: "Open the broadcast on YouTube" },
    others: { id: "Di luar sekolah", en: "Outside school" },
    brains: { id: "Lomba tanpa Mobile Legends", en: "Competitions without Mobile Legends" },
    stage: { video: "/assets/flow/stage.mp4", poster: "/assets/flow/stage.webp", alt: { id: "Miniatur panggung turnamen dengan piala dan konfeti emas", en: "A miniature tournament stage with a trophy and gold confetti" } },
    cups: [
      {
        name: same("Stivofest 2025"),
        when: { id: "Universitas Brawijaya, kelas 3 SMA", en: "Universitas Brawijaya, 12th grade" },
        result: { id: "Juara 1", en: "1st place" },
        detail: { id: "Turnamen regional, 32 tim.", en: "Regional tournament, 32 teams." },
        photo: { src: "/assets/people/stivofest-2025.webp", width: 1179, height: 698, alt: { id: "Delapan orang berpose di panggung Stivofest sambil memegang sertifikat juara dan MVP", en: "Eight people posing at Stivofest with the champion and MVP certificates" }, caption: { id: "Bersama tim setelah juara Stivofest 2025.", en: "With the team after winning Stivofest 2025." } },
      },
      {
        name: same("Binusian Gaming Youth Cup"),
        when: { id: "BINUS Malang, September 2024", en: "BINUS Malang, September 2024" },
        result: { id: "Juara 3", en: "3rd place" },
        detail: { id: "Tingkat Jawa Timur, 24 tim. Kami main sebagai Escapers.", en: "East Java, 24 teams. We played as Escapers." },
        photo: { src: "/assets/people/escapers-2024.webp", width: 1350, height: 1800, alt: { id: "Enam pemain Escapers dengan jersey hitam di lobi BINUS Malang", en: "Six Escapers players in black jerseys in the BINUS Malang lobby" }, caption: { id: "Escapers di BINUS Malang, 28 September 2024.", en: "Escapers at BINUS Malang, 28 September 2024." } },
      },
      {
        name: same("Binusian Gaming Tournament"),
        when: { id: "BINUS Malang, kelas 1 SMA", en: "BINUS Malang, 10th grade" },
        result: { id: "Juara 3", en: "3rd place" },
        detail: { id: "Turnamen yang berbeda dari Youth Cup.", en: "A different tournament from the Youth Cup." },
        photo: { src: "/assets/people/binusian-tournament.webp", width: 1179, height: 698, alt: { id: "Enam pelajar memegang papan juara 3 Binusian Gaming Tournament", en: "Six students holding the third place board of the Binusian Gaming Tournament" }, caption: { id: "Papan juara 3, difoto di sekolah.", en: "The third place board, photographed at school." } },
      },
    ],
  });

export const honors = z
  .array(z.object({ event: text, host: both, result: both, detail: both.optional(), photo: photo.optional() }))
  .parse([
    {
      event: "IRGL 2025",
      host: { id: "Universitas Kristen Petra, Surabaya", en: "Petra Christian University, Surabaya" },
      result: { id: "Juara 2", en: "2nd place" },
      detail: { id: "Reli informatika dan logika nasional, lebih dari 120 tim. Juara satunya juga teman satu sekolah.", en: "National informatics and logic rally, over 120 teams. First place went to friends from the same school." },
      photo: { src: "/assets/people/irgl-2025.webp", width: 1800, height: 1350, alt: { id: "Enam pelajar berbaju olahraga hijau di panggung IRGL, memegang papan juara 1 dan juara 2", en: "Six students in green sports kits on the IRGL stage, holding the first and second place boards" }, caption: { id: "Dua tim satu sekolah, juara 1 dan 2 IRGL 2025.", en: "Two teams from one school, 1st and 2nd at IRGL 2025." } },
    },
    {
      event: "Schematics NLC 2024",
      host: { id: "ITS, Surabaya", en: "ITS, Surabaya" },
      result: { id: "Finalis", en: "Finalist" },
      detail: { id: "National Logic Competition.", en: "National Logic Competition." },
      photo: { src: "/assets/people/nlc-2024.webp", width: 1800, height: 1350, alt: { id: "Tiga pelajar berbaju hijau di bingkai foto bertuliskan Schematics NLC 2024", en: "Three students in green behind a photo frame that says Schematics NLC 2024" }, caption: { id: "Tim kami di ITS, 5 Oktober 2024.", en: "Our team at ITS, 5 October 2024." } },
    },
    { event: "STACK 2026", host: same("GDGoC ITB"), result: { id: "10 besar", en: "Top 10" }, detail: { id: "Dengan ToolMate, bareng Tim Bibit Sawit.", en: "With ToolMate, as Team Bibit Sawit." } },
    { event: "Chemurgy Innovation Summit 2025", host: same("ITB"), result: { id: "Semifinalis", en: "Semifinalist" }, detail: { id: "Lomba poster nasional.", en: "National poster competition." } },
  ]);
