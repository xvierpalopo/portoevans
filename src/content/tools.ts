import { z } from "zod";
import { both, text } from "./both";

const tool = z.object({
  icon: z.string().regex(/^[a-z]+$/).optional(),
  /** Hardware. It takes two places on the table and carries its model instead of a logo. */
  thing: z.enum(["camera", "laptop"]).optional(),
  mark: text.optional(),
  name: text,
  use: both,
});

export const tools = z
  .object({
    tab: both,
    title: both,
    lead: both,
    hint: both,
    groups: z.array(z.object({ name: both, items: z.array(tool).min(2) })).length(4),
    languagesTitle: both,
    daily: both,
    learning: both,
    languages: z.array(z.object({ name: text, daily: z.boolean(), use: both })).min(4),
  })
  .parse({
    tab: { id: "Alat yang dipakai Evans Kano", en: "What Evans Kano works with" },
    title: { id: "Alat yang saya pakai", en: "What I work with" },
    lead: { id: "Kamera, aplikasi, dan laptop di balik semua ini.", en: "The cameras, the apps and the laptops behind all of this." },
    hint: { id: "Ambil satu, lempar. Nanti dia balik sendiri ke tempatnya.", en: "Pick one up and throw it. It finds its own way back." },
    groups: [
      {
        name: { id: "Kamera, video, gambar", en: "Camera, video, images" },
        items: [
          { thing: "camera", mark: "A7C II", name: "Sony A7C II", use: { id: "Kamera saya sekarang.", en: "The one I use now." } },
          { thing: "camera", mark: "A7", name: "Sony A7 Classic", use: { id: "Generasi pertama. Through The Clock direkam pakai ini.", en: "The first generation. Through The Clock was shot on it." } },
          { thing: "camera", mark: "60D", name: "Canon 60D", use: { id: "Kamera lama saya.", en: "My old camera." } },
          { icon: "resolve", name: "DaVinci Resolve", use: { id: "Buat grading warna dan finishing video.", en: "Colour and finishing." } },
          { icon: "aftereffects", name: "After Effects", use: { id: "Judul, efek, dan rumahnya panel peniruwarna.", en: "Titles, effects, and the home of the peniruwarna panel." } },
          { icon: "premiere", name: "Premiere Pro", use: { id: "Buat proyek bareng yang sudah telanjur di Premiere.", en: "For shared projects that already live in Premiere." } },
          { icon: "lightroom", name: "Lightroom", use: { id: "Pilih foto, lalu atur warnanya.", en: "Choosing and colouring photos." } },
          { icon: "capcut", name: "CapCut", use: { id: "Video vertikal yang harus cepat jadi.", en: "Vertical videos that are due soon." } },
          { icon: "remotion", name: "Remotion", use: { id: "Film promo PutaranFile, 42 detik yang ditulis pakai React.", en: "The PutaranFile film: 42 seconds written in React." } },
          { icon: "blender", name: "Blender", use: { id: "Eksplorasi dan editing 3D.", en: "Exploring and editing in 3D." } },
          { icon: "figcraft", name: "FigCraft", use: { id: "Tempat gambar antarmuka dan karakter Bahasa Dugong.", en: "Drawing interfaces and the Bahasa Dugong characters." } },
        ],
      },
      {
        name: { id: "Bikin dan rilis", en: "Building and shipping" },
        items: [
          { icon: "nextjs", name: "Next.js", use: { id: "ToolMate, DugonginAja, CustomFlow, dan situs ini.", en: "ToolMate, DugonginAja, CustomFlow and this site." } },
          { icon: "supabase", name: "Supabase", use: { id: "Database di balik ToolMate, titiket.com, dan CustomFlow.", en: "The database behind ToolMate, titiket.com and CustomFlow." } },
          { icon: "onnx", name: "PyTorch, ONNX", use: { id: "Model Bahasa Dugong dilatih di sini, lalu jalan di browser.", en: "Training the Bahasa Dugong model, then running it in a browser." } },
          { icon: "colab", name: "Google Colab", use: { id: "Melatih model yang butuh GPU lebih besar dari laptop.", en: "Training that needs a bigger GPU than the laptop has." } },
          { icon: "aistudio", name: "Google AI Studio", use: { id: "Tes prompt Gemini sebelum masuk aplikasi.", en: "Testing Gemini prompts before they reach an app." } },
          { icon: "vercel", name: "Vercel", use: { id: "Tempat semua situs saya tinggal.", en: "Where all my sites live." } },
          { icon: "github", name: "GitHub", use: { id: "Kode, rilis, dan uji otomatis.", en: "Code, releases and automated tests." } },
        ],
      },
      {
        name: { id: "AI yang bantu ngoding", en: "AI that helps me code" },
        items: [
          { icon: "claudecode", name: "Claude Code", use: { id: "Kerjaan panjang yang ujungnya harus ada hasil tes.", en: "Long tasks that have to end with a test run." } },
          { name: "Antigravity", use: { id: "Baca folder aturan yang sama, jadi cara kerjanya seragam.", en: "Reads the same folder of rules, so it works the same way." } },
          { name: "Orca", use: { id: "Tiap AI dapat ruang kerja sendiri, jadi nggak rebutan file.", en: "Gives each agent its own workspace, so they don’t fight over files." } },
          { name: "XERJ", use: { id: "Mesin pencari di laptop yang ingat keputusan tiap proyek.", en: "A search engine on the laptop that remembers each project’s decisions." } },
          { icon: "ollama", name: "Ollama", use: { id: "Model lokal, buat hal yang nggak boleh keluar dari laptop.", en: "Local models, for things that shouldn’t leave the laptop." } },
        ],
      },
      {
        name: { id: "Mesinnya", en: "The machines" },
        items: [
          { thing: "laptop", mark: "M3 Pro", name: "MacBook Pro M3 Pro", use: { id: "Mesin utama buat semuanya.", en: "The main machine for everything." } },
          { thing: "laptop", mark: "RTX 4060", name: "Lenovo Legion, RTX 4060", use: { id: "Buat kerjaan yang butuh GPU NVIDIA.", en: "For work that needs an NVIDIA GPU." } },
        ],
      },
    ],
    languagesTitle: { id: "Bahasa pemrograman", en: "Programming languages" },
    daily: { id: "Dipakai terus", en: "In regular use" },
    learning: { id: "Masih belajar", en: "Still learning" },
    languages: [
      { name: "TypeScript", daily: true, use: { id: "DugonginAja, ToolMate, situs ini", en: "DugonginAja, ToolMate, this site" } },
      { name: "Python", daily: true, use: { id: "titiket.com, peniruwarna, pelatihan model", en: "titiket.com, peniruwarna, model training" } },
      { name: "JavaScript", daily: true, use: { id: "Three.js dan panel After Effects", en: "Three.js and After Effects panels" } },
      { name: "SQL", daily: true, use: { id: "PostgreSQL sekarang, MySQL waktu SMA", en: "PostgreSQL now, MySQL in high school" } },
      { name: "HTML, CSS", daily: true, use: { id: "Semua tampilan web di sini", en: "Every web interface here" } },
      { name: "Swift", daily: false, use: { id: "PutaranFile, Lumi Lite, SnapBar", en: "PutaranFile, Lumi Lite, SnapBar" } },
      { name: "C#", daily: false, use: { id: "Lumi Lite versi Windows", en: "Lumi Lite for Windows" } },
      { name: "GLSL", daily: false, use: { id: "Kaca di halaman depan", en: "The glass on the front page" } },
      { name: "PHP", daily: false, use: { id: "Dari SMA, bareng MySQL", en: "From high school, with MySQL" } },
    ],
  });
