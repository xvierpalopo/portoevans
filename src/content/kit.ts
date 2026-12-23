import { z } from "zod";
import { languageSchema, toolSchema } from "./schema";

/** Marks live in public/assets/icons/tools.svg, one symbol per id. Tints are the brand colours, darkened where needed to read on paper. */
export const tools = z.array(toolSchema).parse([
  { id: "resolve", name: "DaVinci Resolve", group: "motion", tint: "#2b7fc4", note: "Colour grading and finishing." },
  { id: "aftereffects", name: "After Effects", group: "motion", tint: "#5b4fd6", note: "Titles and motion graphics. My peniruwarna panel runs here." },
  { id: "premiere", name: "Premiere Pro", group: "motion", tint: "#a044c4", note: "Shared edits that already live in a Premiere project." },
  { id: "lightroom", name: "Lightroom", group: "motion", tint: "#1479c9", note: "Culling and colour for stills." },
  { id: "capcut", name: "CapCut", group: "motion", tint: "#0b1620", note: "Quick vertical edits." },
  { id: "blender", name: "Blender", group: "motion", tint: "#c96a0c", note: "3D models and virtual camera moves." },
  { id: "remotion", name: "Remotion", group: "motion", tint: "#0b6fd6", note: "The PutaranFile film: 42 seconds of video written in React." },
  { id: "figcraft", name: "FigCraft", group: "motion", tint: "#0a8a5f", note: "Interface layouts, and the Dugong characters before rigging." },
  { id: "nextjs", name: "Next.js", group: "engineering", tint: "#0b1620", note: "ToolMate, DugonginAja, CustomFlow and this site." },
  { id: "react", name: "React", group: "engineering", tint: "#0e7f9e", note: "Web interfaces, and video through Remotion." },
  { id: "tailwind", name: "Tailwind CSS", group: "engineering", tint: "#0b85a8", note: "Design tokens first, utility classes second." },
  { id: "supabase", name: "Supabase", group: "engineering", tint: "#1a8a55", note: "Postgres behind ToolMate, titiket.com and CustomFlow." },
  { id: "vercel", name: "Vercel", group: "engineering", tint: "#0b1620", note: "Hosts both Dugong apps, ToolMate, titiket.com and this site." },
  { id: "onnx", name: "ONNX Runtime", group: "engineering", tint: "#3f62d1", note: "Runs Bahasa Dugong’s 327,799 parameters in a browser tab." },
  { id: "ollama", name: "Ollama", group: "engineering", tint: "#0b1620", note: "Open models on the laptop, with no connection needed." },
  { id: "github", name: "GitHub", group: "engineering", tint: "#0b1620", note: "Source, releases and CI." },
  { id: "colab", name: "Google Colab", group: "engineering", tint: "#b86f00", note: "GPU notebooks for training runs." },
  { id: "aistudio", name: "Google AI Studio", group: "engineering", tint: "#2f6fe0", note: "Testing Gemini prompts before they reach an app." },
  { id: "claudecode", name: "Claude Code", group: "engineering", tint: "#b5532f", note: "Long tasks that finish with a test run." },
]);

/** “daily” has shipped in more than one project. */
export const languages = z.array(languageSchema).parse([
  { name: "TypeScript", level: "daily", note: "DugonginAja, ToolMate, this site" },
  { name: "Python", level: "daily", note: "NumPy, Pandas and PyTorch, exported to ONNX" },
  { name: "JavaScript", level: "daily", note: "Three.js scenes and After Effects panels" },
  { name: "SQL", level: "daily", note: "PostgreSQL now, MySQL at school" },
  { name: "HTML and CSS", level: "daily", note: "Every web interface listed here" },
  { name: "Swift", level: "learning", note: "SwiftUI and AppKit, in Lumi Lite and SnapBar" },
  { name: "C#", level: "learning", note: ".NET 9 and WinUI 3, for Lumi Lite on Windows" },
  { name: "GLSL", level: "learning", note: "The ribbon shader on the home page" },
  { name: "PHP", level: "learning", note: "From high school, with MySQL" },
]);
