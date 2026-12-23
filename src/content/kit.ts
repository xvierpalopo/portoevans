import { z } from "zod";
import { languageSchema, toolSchema } from "./schema";

/** Marks live in public/assets/icons/tools.svg, one symbol per id. Tints are tuned for a near-black ground. */
export const tools = z.array(toolSchema).parse([
  { id: "resolve", name: "DaVinci Resolve", group: "motion", tint: "#7db7ea", note: "Where the colour happens." },
  { id: "aftereffects", name: "After Effects", group: "motion", tint: "#9999ff", note: "Motion edits, and the home of the peniruwarna panel." },
  { id: "premiere", name: "Premiere Pro", group: "motion", tint: "#ea9bff", note: "For projects that already live there." },
  { id: "lightroom", name: "Lightroom", group: "motion", tint: "#4fb5ff", note: "Stills. The moving ones go to Resolve." },
  { id: "capcut", name: "CapCut", group: "motion", tint: "#ffffff", note: "Short cuts, in both senses." },
  { id: "blender", name: "Blender", group: "motion", tint: "#f58f2a", note: "3D models, for when a photo won’t turn around." },
  { id: "remotion", name: "Remotion", group: "motion", tint: "#5aa9ff", note: "The PutaranFile promo, 42 seconds of React." },
  { id: "figcraft", name: "FigCraft", group: "motion", tint: "#1fe0a0", note: "Interfaces, and the Dugong characters before rigging." },
  { id: "nextjs", name: "Next.js", group: "engineering", tint: "#ffffff", note: "ToolMate, DugonginAja, CustomFlow and this page." },
  { id: "react", name: "React", group: "engineering", tint: "#61dafb", note: "Screens by day, promo films by night." },
  { id: "tailwind", name: "Tailwind CSS", group: "engineering", tint: "#2fc8e8", note: "Three colours and a spacing scale, kept in line." },
  { id: "supabase", name: "Supabase", group: "engineering", tint: "#3fcf8e", note: "Postgres behind ToolMate, titiket.com and CustomFlow." },
  { id: "vercel", name: "Vercel", group: "engineering", tint: "#ffffff", note: "Hosts both Dugong apps, ToolMate, titiket.com and this site." },
  { id: "onnx", name: "ONNX Runtime", group: "engineering", tint: "#7aa5ff", note: "Runs Bahasa Dugong’s 327,799 parameters in a browser tab." },
  { id: "ollama", name: "Ollama", group: "engineering", tint: "#ffffff", note: "Open models running on the laptop, internet optional." },
  { id: "github", name: "GitHub", group: "engineering", tint: "#ffffff", note: "Where the source for nearly all of this sits." },
  { id: "colab", name: "Google Colab", group: "engineering", tint: "#f9ab00", note: "Notebooks on somebody else’s GPU." },
  { id: "aistudio", name: "Google AI Studio", group: "engineering", tint: "#8db4ff", note: "Gemini prompts, before an app has to trust them." },
  { id: "claudecode", name: "Claude Code", group: "engineering", tint: "#e58a6b", note: "Long tasks, with a test gate at the end." },
]);

/** “daily” has shipped in more than one project. “learning” is set squeezed until it earns full width. */
export const languages = z.array(languageSchema).parse([
  { name: "TypeScript", level: "daily", note: "Dugongin, ToolMate, this site" },
  { name: "Python", level: "daily", note: "NumPy, Pandas, PyTorch, then out to ONNX" },
  { name: "JavaScript", level: "daily", note: "Three.js scenes and After Effects panels" },
  { name: "SQL", level: "daily", note: "PostgreSQL now, MySQL at school" },
  { name: "HTML and CSS", level: "daily", note: "Underneath everything you’re reading" },
  { name: "Swift", level: "learning", note: "SwiftUI and AppKit, via Lumi Lite and SnapBar" },
  { name: "C#", level: "learning", note: ".NET 9 and WinUI 3, for Lumi Lite on Windows" },
  { name: "GLSL", level: "learning", note: "The shader that bends the ribbon on the home page" },
  { name: "PHP", level: "learning", note: "From high school, along with MySQL" },
]);
