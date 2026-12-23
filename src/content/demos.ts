import { z } from "zod";
import { frameSchema, phraseSchema } from "./schema";

/** Lines and spellings from Bahasa Dugong’s own test set, ml-training/datasets/eval_16lang_lines.json. */
export const phrases = z.array(phraseSchema).min(2).parse([
  { language: "Korean", code: "ko-KR", text: "보고 싶어요", read: "bogo sipoyo", means: "I miss you" },
  { language: "Japanese", code: "ja-JP", text: "桜が咲く", read: "sakura ga saku", means: "The cherry trees bloom" },
  { language: "French", code: "fr-FR", text: "Bonne nuit mon ange", read: "bon nyui mong angz", means: "Good night, my angel" },
  { language: "Thai", code: "th-TH", text: "ไม่เป็นไร", read: "mai pen rai", means: "Never mind" },
  { language: "Mandarin", code: "zh-CN", text: "生日快乐", read: "syeng ri kwai le", means: "Happy birthday" },
  { language: "German", code: "de-DE", text: "Der Mond scheint", read: "der mont syaint", means: "The moon is shining" },
]);

export const toolmateSteps = z.array(frameSchema).parse([
  {
    poster: "/assets/work/toolmate-scan.webp",
    alt: "Scan screen with a photo of a leaking air conditioner",
    title: "Scan",
    text: "Take a photo and tick the symptoms.",
  },
  {
    poster: "/assets/work/toolmate-diagnosis.webp",
    alt: "Safety report warning of high risk, with emergency hotlines",
    title: "Safety report",
    text: "Gemini suggests a hazard score. Plain rules decide.",
  },
  {
    poster: "/assets/work/toolmate-technicians.webp",
    alt: "Map and list of verified technicians",
    title: "Technicians nearby",
    text: "Verified, on a map, with open slots.",
  },
  {
    poster: "/assets/work/toolmate-escrow.webp",
    alt: "QRIS payment sheet for the inspection fee",
    title: "Protected payment",
    text: "The fee is held until the homeowner confirms.",
  },
]);

export const grade = {
  source: { src: "/assets/photos/shanghai-skyline.webp", width: 1446, height: 808, alt: "The Lujiazui skyline in Shanghai at blue hour, with a white tour boat on the river" },
  looks: [
    { id: "forest", name: "Forest", from: "Artfest teaser", src: "/assets/demo/look-forest.webp" },
    { id: "crowd", name: "Crowd", from: "Artfest teaser", src: "/assets/demo/look-crowd.webp" },
    { id: "violet", name: "Violet", from: "PutaranFile film", src: "/assets/demo/look-violet.webp" },
  ],
} as const;
