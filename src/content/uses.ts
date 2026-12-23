import { z } from "zod";
import { usesGroupSchema } from "./schema";

export const uses = z.array(usesGroupSchema).parse([
  {
    title: "Machines",
    items: [
      { name: "MacBook Pro, M3 Pro", detail: "Main computer. Swift, web and editing." },
      { name: "Lenovo Legion, RTX 4060", detail: "For anything that wants CUDA." },
    ],
  },
  {
    title: "Camera and edit",
    items: [
      { name: "Sony A7C II", detail: "Full frame, small enough to carry to class." },
      { name: "DaVinci Resolve", detail: "Colour grading and editing." },
      { name: "After Effects", detail: "Motion graphics, plus my own peniruwarna panel for matching film stills." },
      { name: "Premiere Pro", detail: "Editing alongside other people." },
      { name: "Remotion", detail: "Video written in React. The PutaranFile promo was made this way." },
      { name: "FigCraft", detail: "Interface design, and drawing the characters I rig." },
    ],
  },
  {
    title: "Agents in parallel",
    items: [
      { name: "Claude Code", detail: "Long tasks with a plan, a test gate and my own skills loaded." },
      { name: "Antigravity", detail: "A second pair of hands, sharing the same skill folder." },
      { name: "Orca", detail: "Keeps several agents in separate worktrees." },
      { name: "XERJ", detail: "Local search engine that gives every agent one memory per project." },
      { name: "Ollama", detail: "Local models, for work that shouldn’t leave the laptop." },
    ],
  },
  {
    title: "Code",
    items: [
      { name: "TypeScript and Next.js", detail: "Web apps." },
      { name: "Swift, SwiftUI and AppKit", detail: "macOS apps." },
      { name: "Python and PyTorch", detail: "Models, evaluation, and the odd script." },
      { name: "ONNX", detail: "Getting a trained model into a browser." },
      { name: "Supabase", detail: "Postgres with auth, when a project needs a server." },
      { name: "C# and WinUI 3", detail: "The Windows half of Lumi Lite." },
    ],
  },
]);
