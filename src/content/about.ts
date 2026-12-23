import { z } from "zod";
import { entrySchema } from "./schema";

/** The title is the bio in the Fasilkom student directory (Zenith). The rest comes from the repositories, LinkedIn and the CV. */
export const about = z
  .object({
    title: z.string(),
    paragraphs: z.array(z.string()).min(1),
    facts: z.array(entrySchema),
  })
  .parse({
    title: "“If you need a specialist, look elsewhere.”",
    paragraphs: [
      "That’s my bio in the faculty’s student directory, and the work backs it up. For PutaranFile I wrote the Swift app, packed the segmentation models into it and animated the launch film. For Bahasa Dugong I trained the network and rigged the characters that sing.",
      "I’m from Palopo, South Sulawesi. When I moved to Malang for senior high, hardly anyone had heard of the city, so my friends called me Palopo instead. It’s still in my GitHub name, xvierpalopo.",
    ],
    facts: [
      { name: "From", detail: "Palopo, South Sulawesi" },
      { name: "Studying", detail: "Artificial Intelligence, Faculty of Computer Science, Universitas Indonesia, 2026 to 2030" },
      { name: "Before", detail: "SMAK Kolese Santo Yusup, Malang, 2023 to 2026" },
      { name: "Working on", detail: "Small models that run on the device you already own" },
    ],
  });
