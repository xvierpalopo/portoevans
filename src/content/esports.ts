import { z } from "zod";
import { esportsStopSchema } from "./schema";

/**
 * Scores, bans and casters’ remarks were checked against the two streams.
 * Moments are in seconds. The width axis of each result grows with the result.
 */
export const esports = {
  title: "The gold lane arc",
  lead: "Mobile Legends, as Atychis Vow. Gold laner in the match, and often coach or analyst around it: drafts, role by role review, and a plan for the next opponent. It’s systems work with more shouting.",
  stops: z.array(esportsStopSchema).parse([
    {
      when: "December 2023",
      result: "Runner-up",
      width: 62,
      event: "Kosayu Olympic League, season 1",
      score: "Lost the grand final 0–2",
      text: "Ternate Kota Idaman climbed out of the lower bracket to meet Spartan, who hadn’t dropped a game. On screen the name is still Vans.",
      video: { id: "Ys9xUwJxjKY", length: 8034 },
      moments: [
        { at: 3916, label: "Respect ban", note: "Four marksmen banned in one draft. The caster asks if Spartan is scared of the gold laner." },
        { at: 5663, label: "27-min thriller", note: "Four Lords and a gold lead at minute 24. Spartan turns it around at 27." },
        { at: 6095, label: "Banned again", note: "Game 2 opens on Brody. Five marksmen are gone by the end, both teams counted." },
        { at: 7879, label: "Second place", note: "Spartan closes the series 2–0. The casters still hand Ternate credit for the fight." },
      ],
    },
    {
      when: "2024",
      result: "3rd place",
      width: 84,
      event: "Binusian Gaming Youth Cup",
      score: "Out of 24 teams, East Java",
    },
    {
      when: "2025",
      result: "1st place",
      width: 104,
      event: "Stivofest, Universitas Brawijaya",
      score: "Out of 32 teams, regional",
    },
    {
      when: "December 2025",
      result: "Champion",
      width: 125,
      event: "Kosayu Olympic League, season 3",
      score: "Won the grand final 3–0",
      text: "If you can’t beat Spartan, join them. The team entered as Natraps, which is Spartan backwards, because it was funny.",
      video: { id: "_Jmmvy2YzdI", length: 2013 },
      moments: [
        { at: 192, label: "Match point", note: "Game 3 loads with Natraps two up on Geist." },
        { at: 391, label: "Fighter gold lane", note: "Guinevere, no marksman. The caster notices that both gold lanes went heavy." },
        { at: 1365, label: "3–0 sweep", note: "12 kills to 3, and Spartan has back the crown it lost in 2024." },
      ],
    },
  ]),
};
