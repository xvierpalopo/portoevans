import { z } from "zod";
import { usesGroupSchema } from "./schema";

export const uses = z.array(usesGroupSchema).parse([
  {
    title: "Machines",
    slot: "desk",
    items: [
      { name: "MacBook Pro, M3 Pro", detail: "Where nearly everything on this site was built. Swift, web, models and the edit." },
      { name: "Lenovo Legion, RTX 4060", detail: "The CUDA machine. PutaranFile’s Windows build still has to meet a real GPU, and this one is volunteering." },
    ],
  },
  {
    title: "Camera and edit",
    slot: "camera",
    items: [
      { name: "Sony A7C II", detail: "Full frame, small enough to carry to class." },
      { name: "DaVinci Resolve", detail: "Where the colour happens." },
      { name: "After Effects", detail: "Motion graphics, with my own peniruwarna panel docked on the side." },
      { name: "Premiere Pro", detail: "For projects that already live there." },
      { name: "Remotion", detail: "Video written in React. The PutaranFile promo is 42 seconds of components." },
      { name: "FigCraft", detail: "Interfaces, and the Dugong characters before I rig them." },
    ],
  },
  {
    title: "Agents in parallel",
    slot: "skills",
    items: [
      { name: "Claude Code", detail: "Long tasks: a plan, a test gate, and no “done” without output to show for it." },
      { name: "Antigravity", detail: "Reads the same skill folder through a symlink, so both agents follow one set of rules." },
      { name: "Orca", detail: "Gives each agent its own worktree. They stop stepping on each other’s files." },
      { name: "XERJ", detail: "Local search engine used as memory, one namespace per project." },
      { name: "Ollama", detail: "Local models, for work that shouldn’t leave the laptop." },
    ],
  },
  {
    title: "Code",
    items: [
      { name: "TypeScript and Next.js", detail: "Dugongin, ToolMate and this site." },
      { name: "Swift, SwiftUI and AppKit", detail: "Lumi Lite, PutaranFile and SnapBar." },
      { name: "Python and PyTorch", detail: "Training, evaluation, and the engine inside peniruwarna." },
      { name: "ONNX", detail: "How a trained model gets into a browser tab." },
      { name: "Supabase", detail: "Postgres with auth, when a project needs a server." },
      { name: "C# and WinUI 3", detail: "The Windows half of Lumi Lite." },
    ],
  },
]);
