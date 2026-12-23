import { z } from "zod";
import { usesGroupSchema } from "./schema";

/** The reasons. What each tool was used for lives in kit.ts. */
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
    title: "Camera, edit and 3D",
    slot: "camera",
    items: [
      { name: "Sony A7C II", detail: "Full frame, small enough to carry to class." },
      { icon: "resolve", name: "DaVinci Resolve", detail: "Nodes beat a stack of layers once a grade gets complicated." },
      { icon: "aftereffects", name: "After Effects", detail: "Titles, glitches and anything that needs keyframes. peniruwarna stays docked on the side." },
      { icon: "premiere", name: "Premiere Pro", detail: "Opened when somebody else’s project is a .prproj." },
      { icon: "lightroom", name: "Adobe Lightroom", detail: "Culling and colour for stills." },
      { icon: "capcut", name: "CapCut", detail: "Quick vertical cuts, when opening Resolve would take longer than the edit." },
      { icon: "blender", name: "Blender", detail: "Modelling. The camera moves are free and the location never closes." },
      { icon: "remotion", name: "Remotion", detail: "Video written in React, so a typo in a title is a one-line fix." },
      { icon: "figcraft", name: "FigCraft", detail: "Layouts and characters, drawn before anything gets rigged or coded." },
    ],
  },
  {
    title: "Building and shipping",
    items: [
      { icon: "nextjs", name: "Next.js and React", detail: "The default for anything with a URL." },
      { icon: "tailwind", name: "Tailwind CSS", detail: "Tokens first, then classes. Fewer one-off greys that way." },
      { icon: "supabase", name: "Supabase", detail: "Postgres with auth, when a project needs a server." },
      { icon: "vercel", name: "Vercel", detail: "Push to main, wait a minute, check it on a phone." },
      { icon: "onnx", name: "PyTorch to ONNX Runtime", detail: "Train in one, ship in the other. It’s how a model gets into a browser tab." },
      { icon: "colab", name: "Google Colab", detail: "For notebooks that would cook the laptop." },
      { icon: "aistudio", name: "Google AI Studio", detail: "A place to argue with Gemini before the argument reaches production." },
      { icon: "github", name: "GitHub", detail: "Issues, releases, and the CI run that says no." },
    ],
  },
  {
    title: "Agents in parallel",
    slot: "skills",
    items: [
      { icon: "claudecode", name: "Claude Code", detail: "Long tasks: a plan, a test gate, and no “done” without output to show for it." },
      { name: "Antigravity", detail: "Reads the same skill folder through a symlink, so both agents follow one set of rules." },
      { name: "Orca", detail: "Gives each agent its own worktree. They stop stepping on each other’s files." },
      { name: "XERJ", detail: "Local search engine used as memory, one namespace per project." },
      { icon: "ollama", name: "Ollama", detail: "Local models, for work that shouldn’t leave the laptop." },
    ],
  },
]);
