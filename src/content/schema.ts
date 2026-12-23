import { z } from "zod";

const text = z.string().trim().min(1);
const asset = z.string().regex(/^\/assets\/[\w./-]+$/, "must live in public/assets");
const url = z.url({ protocol: /^https$/ });

export const linkSchema = z.object({ label: text, href: url });

export const mediaSchema = z.object({
  /** Still frame. Always present: it is the poster and the fallback. */
  poster: asset,
  /** Muted loop. Leave it out for a still project. */
  video: asset.optional(),
  alt: text,
  /** "capture" is Evans' own, "generated" was made in Google Flow, "stock" is a free photo or clip. */
  origin: z.enum(["capture", "generated", "stock"]),
});

export const figureSchema = z.object({
  src: asset,
  alt: text,
  caption: text,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const proofSchema = z.object({
  value: text,
  label: text,
  source: text,
});

export const comparisonSchema = z.object({
  title: text,
  note: text,
  max: z.number().positive(),
  bars: z
    .array(z.object({ label: text, value: z.number().nonnegative(), display: text }))
    .min(2)
    .max(5),
});

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: text,
  /** Two or three words under the hero card. */
  kind: text,
  tagline: text,
  role: text,
  status: text,
  stack: z.array(text).min(2),
  links: z.array(linkSchema),
  media: mediaSchema,
  context: z.array(text).min(1),
  system: z.array(z.object({ step: text, detail: text })).min(3).max(6),
  proof: z.array(proofSchema).min(2).max(6),
  comparison: comparisonSchema.optional(),
  figures: z.array(figureSchema),
  lesson: text,
  limits: text,
  team: text.optional(),
});

const rating = z.number().int().min(1).max(5);

export const courseSchema = z.object({
  code: text,
  name: text,
  localName: text,
  credits: z.number().int().positive(),
  difficulty: rating,
  workload: rating,
  covers: text,
  transfers: text,
  honest: text,
  evidence: z.object({ text, href: z.string().min(1), label: text }).optional(),
});

export const honorSchema = z.object({
  event: text,
  host: text.optional(),
  result: text,
  detail: text,
  featured: z.boolean().default(false),
});

export const benchmarkSchema = z.object({
  title: text,
  detail: text,
  comparison: comparisonSchema,
  href: url,
  linkLabel: text,
});

export const entrySchema = z.object({ name: text, detail: text });

const toolId = z.enum([
  "resolve", "aftereffects", "premiere", "lightroom", "capcut", "blender", "remotion", "figcraft",
  "nextjs", "react", "tailwind", "supabase", "vercel", "onnx", "ollama", "github", "colab", "aistudio", "claudecode",
]);

export const toolSchema = z.object({
  id: toolId,
  name: text,
  group: z.enum(["motion", "engineering"]),
  tint: z.string().regex(/^#[0-9a-f]{6}$/),
  note: text,
});

export const languageSchema = z.object({ name: text, level: z.enum(["daily", "learning"]), note: text });

export const usesGroupSchema = z.object({
  title: text,
  slot: z.enum(["desk", "camera", "skills"]).optional(),
  items: z.array(entrySchema.extend({ icon: toolId.optional() })).min(1),
});

export const esportsStopSchema = z.object({
  when: text,
  result: text,
  /** Archivo’s width axis runs from 62 to 125. */
  width: z.number().min(62).max(125),
  event: text,
  score: text,
  text: text.optional(),
  /** YouTube id and length in seconds. */
  video: z.object({ id: z.string().regex(/^[\w-]{11}$/), length: z.number().int().positive() }).optional(),
  moments: z.array(z.object({ at: z.number().int().nonnegative(), label: text, note: text })).default([]),
});

export const nowItemSchema = z.object({ title: text, detail: text });

export type Project = z.infer<typeof projectSchema>;
export type Course = z.infer<typeof courseSchema>;
export type Comparison = z.infer<typeof comparisonSchema>;
export type Tool = z.infer<typeof toolSchema>;
export type Language = z.infer<typeof languageSchema>;
export type EsportsStop = z.infer<typeof esportsStopSchema>;
export type Media = z.infer<typeof mediaSchema>;
