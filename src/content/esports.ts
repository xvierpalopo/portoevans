import { z } from "zod";
import { matchSchema } from "./schema";

/** Scores, bans and names were checked against the two broadcasts. Moments are in seconds. */
export const finals = z.array(matchSchema).length(2).parse([
  {
    year: "2023",
    result: "Runner-up",
    nickname: "Vans.",
    team: "Ternate Kota Idaman",
    opponent: "Spartan",
    score: "0–2",
    summary: "We came up through the lower bracket to meet Spartan, who hadn’t dropped a game.",
    video: "Ys9xUwJxjKY",
    moments: [
      { at: 3916, label: "Respect ban", note: "Spartan bans four marksmen in one draft. The caster asks if they’re worried about the gold laner." },
      { at: 5663, label: "27-min thriller", note: "Ternate holds four Lords and the gold lead at minute 24. Spartan turns it around at 27." },
      { at: 6095, label: "5 MM bans in Game 2", note: "The draft opens on a Brody ban. Five marksmen are out by the end, counting both teams." },
      { at: 7879, label: "Runner-up finish", note: "Spartan closes the series 2–0, and the casters credit Ternate for the fight." },
    ],
  },
  {
    year: "2025",
    result: "Champion",
    nickname: "Atychi’s Vow",
    team: "Natraps",
    opponent: "Geist",
    score: "3–0",
    summary: "I joined the team that beat us. We entered as Natraps, which is Spartan in reverse.",
    video: "_Jmmvy2YzdI",
    moments: [
      { at: 192, label: "Match point", note: "Game 3 loads with Natraps two games up on Geist." },
      { at: 391, label: "Fighter gold lane meta", note: "Guinevere in the gold lane, no marksman. The caster notices both teams went the same way." },
      { at: 1365, label: "3–0 championship sweep", note: "The last game ends 12 kills to 3, and Spartan takes back the title it lost in 2024." },
    ],
  },
]);

export const esports = {
  title: "Lost to Spartan, then won with them",
  lead: "Two Mobile Legends grand finals in the Kosayu Olympic League, two years apart. The 2023 broadcast lists me as “Vans.”, and the 2025 one as “Atychi’s Vow”. I played gold lane in both.",
};
