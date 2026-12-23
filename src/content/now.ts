import { z } from "zod";
import { nowItemSchema } from "./schema";

export const updated = "2026-12-23";

export const building = z.array(nowItemSchema).parse([
  { title: "ToolMate v2", detail: "The finalist build ran on demo payments and sample technicians. The next version has to work with real ones." },
  { title: "Pruning small models", detail: "Bahasa Dugong runs on 327,799 parameters. I want to find out how many it needs." },
  { title: "Rigging in Rive", detail: "The five Dugong characters move on an SVG engine I wrote. Rive is the standard tool, so I’m learning it." },
]);

export const entering = z.array(nowItemSchema).parse([
  { title: "GEMASTIK", detail: "Data mining track" },
  { title: "COMPFEST", detail: "Fasilkom UI’s IT competition" },
  { title: "Satria Data", detail: "National statistics and data science contest" },
]);

export const later = z.array(nowItemSchema).parse([
  { title: "A master’s in AI", detail: "After 2030, on small models that run on the phone someone already owns." },
  { title: "A novel, in English", detail: "The ten-year goal I set in my first week at university." },
]);
