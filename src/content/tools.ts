import { z } from "zod";
import { asset, both, hex, text } from "./both";

const tool = z.object({
  /** Its real logo in full colour, filling the tile: cut from the app’s own icon or its maker’s official account. */
  logo: asset.optional(),
  /** A real logo that is one colour by design, from the sprite. On hardware it is the maker’s. */
  icon: z.string().regex(/^[a-z]+$/).optional(),
  /** Hardware. It takes two places on the desk and carries its model under the logo. */
  thing: z.enum(["camera", "laptop"]).optional(),
  mark: text.optional(),
  /** Its tile, in the colours of its own logo. */
  face: hex,
  ink: hex,
  name: text,
});

export const tools = z
  .object({
    tab: both,
    title: both,
    lead: both,
    hint: both,
    tidy: both,
    groups: z.array(z.object({ name: both, items: z.array(tool).min(2) })).length(4),
    languagesTitle: both,
    languages: z.array(text).min(4),
  })
  .parse({
    tab: { id: "Alat yang dipakai Evans Kano", en: "What Evans Kano works with" },
    title: { id: "Alat yang saya pakai", en: "What I work with" },
    lead: { id: "Kamera, aplikasi, dan laptop di balik semua ini.", en: "The cameras, the apps and the laptops behind all of this." },
    hint: { id: "Ambil satu. Boleh juga dilempar.", en: "Pick one up. Throwing is fine too." },
    tidy: { id: "Rapikan", en: "Tidy up" },
    groups: [
      {
        name: { id: "Kamera, video, gambar", en: "Camera, video, images" },
        items: [
          { thing: "camera", face: "#1A1B1E", ink: "#F2F2F2", icon: "sony", mark: "A7C II", name: "Sony A7C II" },
          { thing: "camera", face: "#1A1B1E", ink: "#F2F2F2", icon: "sony", mark: "A7", name: "Sony A7 Classic" },
          { thing: "camera", face: "#1A1B1E", ink: "#F2F2F2", icon: "canon", mark: "60D", name: "Canon 60D" },
          { logo: "/assets/icons/resolve.webp", face: "#1D2A38", ink: "#FFFFFF", name: "DaVinci Resolve" },
          { logo: "/assets/icons/aftereffects.webp", face: "#00005B", ink: "#A6A6FF", name: "After Effects" },
          { logo: "/assets/icons/premiere.webp", face: "#00005B", ink: "#9999FF", name: "Premiere Pro" },
          { logo: "/assets/icons/lightroom.webp", face: "#001E36", ink: "#31A8FF", name: "Lightroom" },
          { logo: "/assets/icons/capcut.webp", face: "#FFFFFF", ink: "#141414", name: "CapCut" },
          { logo: "/assets/icons/concat.webp", face: "#151718", ink: "#FFFFFF", name: "Concat" },
          { logo: "/assets/icons/remotion.webp", face: "#FFFFFF", ink: "#FFFFFF", name: "Remotion" },
          { logo: "/assets/icons/blender.webp", face: "#333333", ink: "#E06A00", name: "Blender" },
          { logo: "/assets/icons/figma.webp", face: "#FFFFFF", ink: "#141414", name: "Figma" },
        ],
      },
      {
        name: { id: "Bikin dan rilis", en: "Building and shipping" },
        items: [
          { icon: "nextjs", face: "#0C0C0C", ink: "#FFFFFF", name: "Next.js" },
          { logo: "/assets/icons/supabase.webp", face: "#1C1C1C", ink: "#3ECF8E", name: "Supabase" },
          { logo: "/assets/icons/pytorch.webp", face: "#FFFFFF", ink: "#EE4C2C", name: "PyTorch" },
          { logo: "/assets/icons/colab.webp", face: "#FFFFFF", ink: "#F9AB00", name: "Google Colab" },
          { logo: "/assets/icons/aistudio.webp", face: "#050505", ink: "#FFFFFF", name: "Google AI Studio" },
          { logo: "/assets/icons/vercel.webp", face: "#000000", ink: "#0C0C0C", name: "Vercel" },
          { icon: "github", face: "#1F2328", ink: "#FFFFFF", name: "GitHub" },
        ],
      },
      {
        name: { id: "AI yang bantu ngoding", en: "AI that helps me code" },
        items: [
          { logo: "/assets/icons/claude.webp", face: "#D97757", ink: "#FFFFFF", name: "Claude Code" },
          { logo: "/assets/icons/antigravity.webp", face: "#FFFFFF", ink: "#141414", name: "Antigravity" },
        ],
      },
      {
        name: { id: "Mesinnya", en: "The machines" },
        items: [
          { thing: "laptop", face: "#C9CDD3", ink: "#1D2127", icon: "apple", mark: "M3 Pro", name: "MacBook Pro M3 Pro" },
          { thing: "laptop", face: "#C9CDD3", ink: "#1D2127", icon: "nvidia", mark: "RTX 4060", name: "Lenovo Legion, RTX 4060" },
        ],
      },
    ],
    languagesTitle: { id: "Bahasa pemrograman di proyek saya", en: "Programming languages in my projects" },
    languages: ["Python", "SQL", "HTML", "CSS", "TypeScript", "JavaScript", "Swift", "C#", "GLSL", "PHP"],
  });
