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
  use: both,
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
    languagesText: both,
    languages: z.array(z.object({ name: text, use: both })).min(4),
  })
  .parse({
    tab: { id: "Alat yang dipakai Evans Kano", en: "What Evans Kano works with" },
    title: { id: "Alat yang saya pakai", en: "What I work with" },
    lead: { id: "Kamera, aplikasi, dan laptop di balik semua ini.", en: "The cameras, the apps and the laptops behind all of this." },
    hint: { id: "Tekan satu buat tahu saya pakai buat apa. Boleh juga dilempar.", en: "Tap one to see what I use it for. Throwing is fine too." },
    tidy: { id: "Rapikan", en: "Tidy up" },
    groups: [
      {
        name: { id: "Kamera, video, gambar", en: "Camera, video, images" },
        items: [
          { thing: "camera", face: "#1A1B1E", ink: "#F2F2F2", icon: "sony", mark: "A7C II", name: "Sony A7C II", use: { id: "Kamera saya sekarang.", en: "The one I use now." } },
          { thing: "camera", face: "#1A1B1E", ink: "#F2F2F2", icon: "sony", mark: "A7", name: "Sony A7 Classic", use: { id: "Generasi pertama. Through The Clock direkam pakai ini.", en: "The first generation. Through The Clock was shot on it." } },
          { thing: "camera", face: "#1A1B1E", ink: "#F2F2F2", icon: "canon", mark: "60D", name: "Canon 60D", use: { id: "Kamera lama saya.", en: "My old camera." } },
          { logo: "/assets/icons/resolve.webp", face: "#1D2A38", ink: "#FFFFFF", name: "DaVinci Resolve", use: { id: "Buat grading warna dan finishing video.", en: "Colour and finishing." } },
          { logo: "/assets/icons/aftereffects.webp", face: "#00005B", ink: "#A6A6FF", name: "After Effects", use: { id: "Judul, efek, dan rumahnya panel peniruwarna.", en: "Titles, effects, and the home of the peniruwarna panel." } },
          { logo: "/assets/icons/premiere.webp", face: "#00005B", ink: "#9999FF", name: "Premiere Pro", use: { id: "Buat proyek bareng yang sudah telanjur di Premiere.", en: "For shared projects that already live in Premiere." } },
          { logo: "/assets/icons/lightroom.webp", face: "#001E36", ink: "#31A8FF", name: "Lightroom", use: { id: "Pilih foto, lalu atur warnanya.", en: "Choosing and colouring photos." } },
          { logo: "/assets/icons/capcut.webp", face: "#FFFFFF", ink: "#141414", name: "CapCut", use: { id: "Video vertikal yang harus cepat jadi.", en: "Vertical videos that are due soon." } },
          { logo: "/assets/icons/concat.webp", face: "#151718", ink: "#FFFFFF", name: "Concat", use: { id: "Editor video open source yang bisa disambung ke AI lewat MCP.", en: "An open-source video editor that AI can work in through MCP." } },
          { logo: "/assets/icons/remotion.webp", face: "#FFFFFF", ink: "#FFFFFF", name: "Remotion", use: { id: "Film promo PutaranFile, 42 detik yang ditulis pakai React.", en: "The PutaranFile film: 42 seconds written in React." } },
          { logo: "/assets/icons/blender.webp", face: "#333333", ink: "#E06A00", name: "Blender", use: { id: "Eksplorasi dan editing 3D.", en: "Exploring and editing in 3D." } },
          { logo: "/assets/icons/figcraft.webp", face: "#00DC95", ink: "#141414", name: "FigCraft", use: { id: "Tempat gambar antarmuka dan karakter Bahasa Dugong.", en: "Drawing interfaces and the Bahasa Dugong characters." } },
        ],
      },
      {
        name: { id: "Bikin dan rilis", en: "Building and shipping" },
        items: [
          { icon: "nextjs", face: "#0C0C0C", ink: "#FFFFFF", name: "Next.js", use: { id: "ToolMate, DugonginAja, CustomFlow, dan situs ini.", en: "ToolMate, DugonginAja, CustomFlow and this site." } },
          { logo: "/assets/icons/supabase.webp", face: "#1C1C1C", ink: "#3ECF8E", name: "Supabase", use: { id: "Database di balik ToolMate, titiket.com, dan CustomFlow.", en: "The database behind ToolMate, titiket.com and CustomFlow." } },
          { logo: "/assets/icons/pytorch.webp", face: "#FFFFFF", ink: "#EE4C2C", name: "PyTorch", use: { id: "Model Bahasa Dugong dilatih di sini, lalu jalan di browser.", en: "Training the Bahasa Dugong model, then running it in a browser." } },
          { logo: "/assets/icons/colab.webp", face: "#FFFFFF", ink: "#F9AB00", name: "Google Colab", use: { id: "Melatih model yang butuh GPU lebih besar dari laptop.", en: "Training that needs a bigger GPU than the laptop has." } },
          { logo: "/assets/icons/aistudio.webp", face: "#050505", ink: "#FFFFFF", name: "Google AI Studio", use: { id: "Tes prompt Gemini sebelum masuk aplikasi.", en: "Testing Gemini prompts before they reach an app." } },
          { logo: "/assets/icons/vercel.webp", face: "#000000", ink: "#0C0C0C", name: "Vercel", use: { id: "Tempat semua situs saya tinggal.", en: "Where all my sites live." } },
          { icon: "github", face: "#1F2328", ink: "#FFFFFF", name: "GitHub", use: { id: "Kode, rilis, dan uji otomatis.", en: "Code, releases and automated tests." } },
        ],
      },
      {
        name: { id: "AI yang bantu ngoding", en: "AI that helps me code" },
        items: [
          { logo: "/assets/icons/claude.webp", face: "#D97757", ink: "#FFFFFF", name: "Claude Code", use: { id: "Kerjaan panjang yang ujungnya harus ada hasil tes.", en: "Long tasks that have to end with a test run." } },
          { logo: "/assets/icons/antigravity.webp", face: "#FFFFFF", ink: "#141414", name: "Antigravity", use: { id: "Baca folder aturan yang sama, jadi cara kerjanya seragam.", en: "Reads the same folder of rules, so it works the same way." } },
        ],
      },
      {
        name: { id: "Mesinnya", en: "The machines" },
        items: [
          { thing: "laptop", face: "#C9CDD3", ink: "#1D2127", icon: "apple", mark: "M3 Pro", name: "MacBook Pro M3 Pro", use: { id: "Mesin utama buat semuanya.", en: "The main machine for everything." } },
          { thing: "laptop", face: "#C9CDD3", ink: "#1D2127", icon: "nvidia", mark: "RTX 4060", name: "Lenovo Legion, RTX 4060", use: { id: "Buat kerjaan yang butuh GPU NVIDIA.", en: "For work that needs an NVIDIA GPU." } },
        ],
      },
    ],
    languagesTitle: { id: "Bahasa pemrograman", en: "Programming languages" },
    languagesText: { id: "Yang beneran saya kuasai baru Python, SQL, HTML, dan CSS. Sisanya vibe coding bareng AI.", en: "The ones I really know are Python, SQL, HTML and CSS. The rest is vibe coding with AI." },
    languages: [
      { name: "Python", use: { id: "titiket.com, peniruwarna, pelatihan model", en: "titiket.com, peniruwarna, model training" } },
      { name: "SQL", use: { id: "PostgreSQL sekarang, MySQL waktu SMA", en: "PostgreSQL now, MySQL in high school" } },
      { name: "HTML, CSS", use: { id: "Semua tampilan web di sini", en: "Every web interface here" } },
      { name: "TypeScript", use: { id: "DugonginAja, ToolMate, situs ini", en: "DugonginAja, ToolMate, this site" } },
      { name: "JavaScript", use: { id: "Three.js dan panel After Effects", en: "Three.js and After Effects panels" } },
      { name: "Swift", use: { id: "PutaranFile, Lumi Lite, SnapBar", en: "PutaranFile, Lumi Lite, SnapBar" } },
      { name: "C#", use: { id: "Lumi Lite versi Windows", en: "Lumi Lite for Windows" } },
      { name: "GLSL", use: { id: "Kaca di halaman depan", en: "The glass on the front page" } },
      { name: "PHP", use: { id: "Dari SMA, bareng MySQL", en: "From high school, with MySQL" } },
    ],
  });
