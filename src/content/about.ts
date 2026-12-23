import { z } from "zod";
import { entrySchema } from "./schema";

/** The title is the bio in the Fasilkom student directory (Zenith). The rest comes from the repositories, LinkedIn and the CV. */
export const about = z
  .object({
    title: z.string(),
    paragraphs: z.array(z.string()).min(1),
    facts: z.array(entrySchema.extend({ link: z.object({ label: z.string(), href: z.string().regex(/^[/#]/) }).optional() })),
  })
  .parse({
    title: "“If you need a specialist, look elsewhere.”",
    paragraphs: [
      "That’s my bio in the faculty’s student directory, and it describes the work well. For PutaranFile I wrote the Swift app, packed the segmentation models into it and animated the launch film. For Bahasa Dugong I trained the network and rigged the characters that sing.",
      "I’m in the first cohort of the Artificial Intelligence degree at Universitas Indonesia. My interest is small models that run on the device you already own, inside interfaces people enjoy using.",
    ],
    facts: [
      { name: "From", detail: "Malang, East Java" },
      { name: "Studying", detail: "Artificial Intelligence, Faculty of Computer Science, Universitas Indonesia, 2026 to 2030" },
      { name: "Before", detail: "SMAK Kolese Santo Yusup, Malang, 2023 to 2026" },
      {
        name: "Competing",
        detail: "Mobile Legends, gold lane and analysis. Runner-up in 2023, champion in 2025.",
        link: { label: "Watch both finals", href: "#finals" },
      },
    ],
  });
