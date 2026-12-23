import { z } from "zod";
import { entrySchema } from "./schema";

/** Drawn from Evans’ own introductions on Instagram (August 2026) and LinkedIn. */
export const about = z
  .object({ title: z.string(), paragraphs: z.array(z.string()).min(1), facts: z.array(entrySchema) })
  .parse({
    title: "Jack of all trades, mastery pending",
    paragraphs: [
      "When I introduced myself to Fasilkom, I wrote that I can do a lot of things and I’m not that good at any of them. Still true. The upside is speed: I’ve started from zero often enough that a new tool doesn’t scare me.",
      "I also wrote that I don’t want to be cool because I got into Fasilkom. I’d rather build things that make Fasilkom, and a degree this new, look good.",
    ],
    facts: [
      { name: "From", detail: "Malang, East Java" },
      { name: "Studying", detail: "Computer Science, Artificial Intelligence, Universitas Indonesia, 2026 to 2030" },
      { name: "Before that", detail: "SMAK Kolese Santo Yusup: biology, chemistry, informatics and business" },
      { name: "On the side", detail: "Maths puzzles on Instagram. The caption on the cryptarithm one is “pusing”, which means dizzy." },
    ],
  });
