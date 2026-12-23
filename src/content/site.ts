import { z } from "zod";
import { linkSchema } from "./schema";

export const site = z
  .object({
    name: z.string(),
    fullName: z.string(),
    description: z.string(),
    /** Add an address here and it appears in the contact section. */
    email: z.email().optional(),
    links: z.array(linkSchema).min(1),
    nav: z.array(z.object({ label: z.string(), href: z.string().startsWith("/") })),
  })
  .parse({
    name: "Evans Kano",
    fullName: "Evans Anthony Xavier Wilbert Kano",
    description:
      "Evans Kano is a first-year Artificial Intelligence student at Universitas Indonesia who builds on-device software and shoots video.",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/evanskano/" },
      { label: "GitHub", href: "https://github.com/xvierpalopo" },
    ],
    nav: [
      { label: "Work", href: "/#work" },
      { label: "Notes", href: "/notes" },
      { label: "Honors", href: "/honors" },
      { label: "Uses", href: "/uses" },
      { label: "Now", href: "/now" },
    ],
  });
