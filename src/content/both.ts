import { z } from "zod";

export const text = z.string().trim().min(1);
export const both = z.object({ id: text, en: text });
export const asset = z.string().regex(/^\/assets\/[\w./-]+$/, "must live in public/assets");
export const https = z.url({ protocol: /^https$/ });
export const hex = z.string().regex(/^#[0-9A-F]{6}$/);

export type Both = z.infer<typeof both>;
export type Lang = keyof Both;

/** For names, numbers and anything else that reads the same in both languages. */
export const same = (value: string): Both => ({ id: value, en: value });
