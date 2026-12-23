import { z } from "zod";
import { nowItemSchema } from "./schema";

export const updated = "2026-12-23";

export const building = z.array(nowItemSchema).parse([
  { title: "ToolMate v2", detail: "The finalist build ran on demo payments and sample technicians. Next it has to survive real ones." },
  { title: "Pruning small models", detail: "Bahasa Dugong runs on 327,799 parameters. I suspect some of them are just standing there." },
  { title: "Rigging in Rive", detail: "The five Dugong characters move on a homemade SVG engine. Time to learn the tool everyone else uses." },
]);

export const entering = z.array(nowItemSchema).parse([
  { title: "GEMASTIK", detail: "Data mining track" },
  { title: "COMPFEST", detail: "Fasilkom UI’s own IT competition" },
  { title: "Satria Data", detail: "National statistics and data science contest" },
]);

export const later = z.array(nowItemSchema).parse([
  { title: "A master’s in AI", detail: "After 2030, on small models that run on the phone someone already owns." },
  {
    title: "A novel, in English",
    detail: "The first-week development plan asked for a ten-year goal. The answer was English-language novelist, a well-known one. It’s posted publicly, so there’s no taking it back.",
  },
]);
