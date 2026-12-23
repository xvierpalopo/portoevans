import { z } from "zod";
import { linkSchema } from "./schema";

export const site = z
  .object({
    name: z.string(),
    fullName: z.string(),
    description: z.string(),
    email: z.email().optional(),
    /** First link becomes the main button when there is no email. */
    links: z.array(linkSchema).min(1),
    instagram: z.array(linkSchema).min(1),
    nav: z.array(z.object({ label: z.string(), href: z.string().startsWith("/") })),
  })
  .parse({
    name: "Evans Kano",
    fullName: "Evans Anthony Xavier Wilbert Kano",
    description:
      "Evans Kano studies Artificial Intelligence at Universitas Indonesia, in the programme’s first class. Software that runs on your own device, and video.",
    email: "evansnobbers@gmail.com",
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/evans-kano-8a5140327/" },
      { label: "GitHub", href: "https://github.com/xvierpalopo" },
    ],
    instagram: [
      { label: "@evanskano", href: "https://www.instagram.com/evanskano/" },
    ],
    nav: [
      { label: "Work", href: "/#work" },
      { label: "Notes", href: "/notes" },
      { label: "Honors", href: "/honors" },
      { label: "Uses", href: "/uses" },
      { label: "Now", href: "/now" },
    ],
  });
