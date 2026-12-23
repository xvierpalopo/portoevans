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
  /** The same loop, encoded smaller for phones. */
  videoSmall: asset.optional(),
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
  /** Two or three words that say what it is. */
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

export const matchSchema = z.object({
  /** Shown on the switch between the two finals. */
  year: text,
  result: text,
  /** The in-game name on that year’s broadcast. */
  nickname: text,
  team: text,
  opponent: text,
  score: text,
  summary: text,
  /** Length of the whole broadcast in seconds, for the timeline. */
  length: z.number().int().positive(),
  /** YouTube id. */
  video: z.string().regex(/^[\w-]{11}$/),
  /** Seconds into the stream. */
  moments: z.array(z.object({ at: z.number().int().nonnegative(), label: text, note: text })).min(1),
});

/** One card in a tap-through story. A still, or a muted clip with a poster. */
export const frameSchema = z.object({
  poster: asset,
  video: asset.optional(),
  alt: text,
  title: text,
  text,
});

export const phraseSchema = z.object({
  language: text,
  /** BCP 47, for the browser’s own voice. */
  code: text,
  text,
  /** The same line in Indonesian spelling, one entry per beat. */
  read: text,
  means: text,
});

export const nowItemSchema = z.object({ title: text, detail: text });

export type Project = z.infer<typeof projectSchema>;
export type Course = z.infer<typeof courseSchema>;
export type Comparison = z.infer<typeof comparisonSchema>;
export type Tool = z.infer<typeof toolSchema>;
export type Language = z.infer<typeof languageSchema>;
export type Match = z.infer<typeof matchSchema>;
export type Frame = z.infer<typeof frameSchema>;
export type Phrase = z.infer<typeof phraseSchema>;
export type Media = z.infer<typeof mediaSchema>;
