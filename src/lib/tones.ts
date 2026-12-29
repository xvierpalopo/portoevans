import type { CSSProperties } from "react";

/**
 * Every project and page stands on its own lit set. `deep` is the unlit corner, `mid` the paint of the backdrop,
 * `key` the colour of the lamp and of everything that has to stand out. White text
 * holds 4.5:1 everywhere on a set. Coloured text uses `label`: `key` is too dark for words where the lamp hits the wall.
 */
export type Tone = { deep: string; mid: string; key: string; label: string; ink: string };

const dark = (deep: string, mid: string, key: string, label: string): Tone => ({ deep, mid, key, label, ink: "#ffffff" });

export const tones = {
  home: { deep: "#e08a00", mid: "#ffc814", key: "#ffe45c", label: "#141414", ink: "#141414" },
  putaranfile: dark("#150a2b", "#4b3a80", "#b9a2ff", "#d4c5ff"),
  "bahasa-dugong": dark("#04182b", "#1f5277", "#8ccbf7", "#d6ecfc"),
  toolmate: dark("#2c0705", "#8c2f22", "#ffa596", "#ffd9d3"),
  "lumi-lite": dark("#06200f", "#235e3b", "#7deaa5", "#ddfae8"),
  titiket: dark("#041f1f", "#1d5a58", "#62dccb", "#caf3ed"),
  "through-the-clock": dark("#0c1905", "#33531f", "#b6dd9c", "#b7de9e"),
  peniruwarna: dark("#2a1300", "#80480a", "#ffc56e", "#ffe3b8"),
  "customflow-snapbar": dark("#002018", "#04664d", "#8fe0c0", "#d3f5e8"),
  "agent-skills": dark("#141433", "#474a8c", "#cfcaff", "#dfdcff"),
  esports: dark("#260b02", "#83401c", "#ffb067", "#ffe3c8"),
  story: dark("#2b0716", "#86324f", "#ffb3c4", "#ffcdd8"),
  degree: dark("#071535", "#2f4c8c", "#a9c8ff", "#d3e2ff"),
  tools: dark("#241400", "#6c4701", "#f0cd9a", "#f8e4c8"),
  arena: dark("#0b0f1c", "#2b3556", "#ffcc00", "#ffe08a"),
  "pacil-ai-brother": dark("#0b0f1c", "#2b3556", "#ffcc00", "#ffe08a"),
} satisfies Record<string, Tone>;

export type ToneName = keyof typeof tones;

export const toneOf = (name: string): Tone => (tones as Record<string, Tone>)[name] ?? tones.home;

/** The same set for the stylesheet: --deep, --mid, --key, --label and --ink. */
export const toneStyle = (name: string) => {
  const { deep, mid, key, label, ink } = toneOf(name);
  return { "--deep": deep, "--mid": mid, "--key": key, "--label": label, "--ink": ink } as CSSProperties;
};
