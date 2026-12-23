import { z } from "zod";
import { nowItemSchema } from "./schema";

export const updated = "2026-12-23";

export const building = z.array(nowItemSchema).parse([
  { title: "ToolMate v2", detail: "Taking the finalist build past the demo, with real payments and more homes to test in." },
  { title: "Pruning small models", detail: "Bahasa Dugong runs on 327,799 parameters. I want to know how many of them it needs." },
  { title: "Rigging in Rive", detail: "Moving from hand-written SVG rigs to proper state machines." },
]);

export const entering = z.array(nowItemSchema).parse([
  { title: "GEMASTIK", detail: "Data mining track" },
  { title: "COMPFEST", detail: "Fasilkom UI’s own IT competition" },
  { title: "Satria Data", detail: "National statistics and data science contest" },
]);

export const later = z.array(nowItemSchema).parse([
  { title: "A master’s in AI", detail: "After this degree. I’m interested in small models that run where people already are." },
]);
