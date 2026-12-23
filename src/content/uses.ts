import { z } from "zod";
import { usesGroupSchema } from "./schema";

/** The reasons. What each tool was used for lives in kit.ts. */
export const uses = z.array(usesGroupSchema).parse([
  {
    title: "Machines",
    slot: "desk",
    items: [
      { name: "MacBook Pro, M3 Pro", detail: "The main machine for Swift, web, models and the edit." },
      { name: "Lenovo Legion, RTX 4060", detail: "The CUDA machine, next in line to test PutaranFile’s Windows build on a real GPU." },
    ],
  },
  {
    title: "Camera, edit and 3D",
    slot: "camera",
    items: [
      { name: "Sony A7C II", detail: "Full frame, and small enough to carry to class." },
      { icon: "resolve", name: "DaVinci Resolve", detail: "Node-based grading stays readable when a grade gets complicated." },
      { icon: "aftereffects", name: "After Effects", detail: "Titles, glitches and anything that needs keyframes, with peniruwarna docked on the side." },
      { icon: "premiere", name: "Premiere Pro", detail: "For projects that arrive as a .prproj." },
      { icon: "lightroom", name: "Adobe Lightroom", detail: "Culling and colour for stills." },
      { icon: "capcut", name: "CapCut", detail: "Vertical cuts with a short turnaround." },
      { icon: "blender", name: "Blender", detail: "Modelling and camera moves that a real location wouldn’t allow." },
      { icon: "remotion", name: "Remotion", detail: "Video written in React, so correcting a title is a one-line change." },
      { icon: "figcraft", name: "FigCraft", detail: "Layouts and characters, drawn before anything is rigged or coded." },
    ],
  },
  {
    title: "Building and shipping",
    items: [
      { icon: "nextjs", name: "Next.js and React", detail: "The default for anything with a URL." },
      { icon: "tailwind", name: "Tailwind CSS", detail: "Tokens first, then classes, which keeps one-off values out." },
      { icon: "supabase", name: "Supabase", detail: "Postgres with auth, when a project needs a server." },
      { icon: "vercel", name: "Vercel", detail: "Every push to main goes live." },
      { icon: "onnx", name: "PyTorch to ONNX Runtime", detail: "Train in one, ship in the other. It’s how a model gets into a browser tab." },
      { icon: "colab", name: "Google Colab", detail: "Notebooks that need more GPU than the laptop has." },
      { icon: "aistudio", name: "Google AI Studio", detail: "Testing Gemini prompts before they reach production." },
      { icon: "github", name: "GitHub", detail: "Issues, releases and CI." },
    ],
  },
  {
    title: "Agents in parallel",
    slot: "skills",
    items: [
      { icon: "claudecode", name: "Claude Code", detail: "Long tasks with a plan, a test gate and output to check." },
      { name: "Antigravity", detail: "Reads the same skill folder through a symlink, so both agents follow one set of rules." },
      { name: "Orca", detail: "Gives each agent its own worktree, so they don’t edit the same files." },
      { name: "XERJ", detail: "A local search engine used as memory, with one namespace per project." },
      { icon: "ollama", name: "Ollama", detail: "Local models, for work that shouldn’t leave the laptop." },
    ],
  },
]);
