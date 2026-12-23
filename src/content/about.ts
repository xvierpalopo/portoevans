import { z } from "zod";
import { entrySchema } from "./schema";

/** Drawn from Evans’ own introductions: Instagram (August 2026), the Zenith directory at Fasilkom, LinkedIn and the CV. */
export const about = z
  .object({
    title: z.string(),
    paragraphs: z.array(z.string()).min(1),
    facts: z.array(entrySchema.extend({ link: z.object({ label: z.string(), href: z.string().startsWith("/") }).optional() })),
  })
  .parse({
    title: "Jack of all trades, mastery pending",
    paragraphs: [
      "My bio on Zenith, the Fasilkom student directory, says “If you need a specialist, look elsewhere.” It’s a warning and a sales pitch. After enough starts from zero, a new tool stops being scary, and the first ugly version shows up faster.",
      "The same bio says “I want AI UI to be cool because I’m here.” Big words for someone with a homework file named n = int(input(…)).py. The degree is new, though, so somebody has to make it look good.",
    ],
    facts: [
      { name: "From", detail: "Malang, East Java" },
      { name: "Studying", detail: "Computer Science, Artificial Intelligence, Universitas Indonesia, 2026 to 2030" },
      { name: "Before that", detail: "SMAK Kolese Santo Yusup, 2023 to 2026. Applied science: informatics, biology, chemistry, entrepreneurship" },
      {
        name: "Competing",
        detail: "Mobile Legends gold laner, sometimes the analyst. Lost a final to Spartan in 2023, won one with them in 2025.",
        link: { label: "The arc, with timestamps", href: "/honors#esports" },
      },
      { name: "On the side", detail: "Maths puzzles on Instagram. The caption on the cryptarithm one is “pusing”, which means dizzy." },
    ],
  });
