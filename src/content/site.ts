import { z } from "zod";
import { linkSchema } from "./schema";

export const site = z
  .object({
    name: z.string(),
    fullName: z.string(),
    description: z.string(),
    email: z.email(),
    links: z.array(linkSchema).min(1),
    nav: z.array(z.object({ label: z.string(), href: z.string().startsWith("/") })),
  })
  .parse({
    name: "Evans Kano",
    fullName: "Evans Anthony Xavier Wilbert Kano",
    description:
      "Evans Kano builds AI software that runs on your own device, and shoots and edits video. First-cohort Artificial Intelligence student at Universitas Indonesia.",
    email: "evansnobbers@gmail.com",
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/evans-kano-8a5140327/" },
      { label: "GitHub", href: "https://github.com/xvierpalopo" },
      { label: "Instagram", href: "https://www.instagram.com/evanskano/" },
    ],
    nav: [
      { label: "Work", href: "/#work" },
      { label: "Notes", href: "/notes" },
      { label: "Honors", href: "/honors" },
      { label: "Uses", href: "/uses" },
      { label: "Now", href: "/now" },
    ],
  });
