import { z } from "zod";
import { projectSchema, type Project } from "./schema";

const GH = "https://github.com/xvierpalopo";

export const projects: Project[] = z.array(projectSchema).length(8).parse([
  {
    slug: "bahasa-dugong",
    title: "Bahasa Dugong",
    kind: "Browser ML",
    tagline: "Sing in a language you can’t read, using Indonesian spelling.",
    role: "Design, ML, engineering",
    status: "Live, two apps",
    stack: ["TypeScript", "Next.js", "PyTorch", "ONNX", "eSpeak-NG WASM", "Kuromoji", "SVG rigging"],
    links: [
      { label: "Open DugonginAja", href: "https://dugonginaja.vercel.app" },
      { label: "Open DugonginBahasa", href: "https://dugongin-inggris.vercel.app" },
      { label: "Source", href: `${GH}/dugonginaja` },
    ],
    media: {
      poster: "/assets/media/dugong.jpg",
      video: "/assets/media/dugong.mp4",
      alt: "A clay dugong wearing yellow headphones, swaying underwater",
      origin: "generated",
    },
    context: [
      "Indonesian spelling is almost phonetic. If you can read “Cintaku”, you can say it. Lyrics in Korean, French or Arabic don’t give you that, and the usual romanisation is written for English speakers.",
      "DugonginAja turns foreign lyrics into the casual spelling an Indonesian friend would text you. It runs in the browser, so a song costs nothing to process and the text stays on the phone. DugonginBahasa reuses the same engine for short speaking lessons in 16 languages.",
    ],
    system: [
      { step: "Detect", detail: "A web worker splits mixed text by script and language, and keeps names like Jakarta or Spotify intact." },
      { step: "Pronounce", detail: "eSpeak-NG in WebAssembly, Kuromoji for Japanese, and hand-written rules for Korean, Mandarin and Thai turn words into IPA." },
      { step: "Respell", detail: "A small convolutional network, ipa_to_indo.onnx v2.1.0, maps IPA to Indonesian spelling." },
      { step: "Sync", detail: "The karaoke engine pulls timed lyrics, follows the video at 60 fps and lets you fix the offset with two taps." },
      { step: "Perform", detail: "Five hand-rigged SVG characters lip-sync, react and dance from one shared animation loop." },
    ],
    proof: [
      { value: "381/386", label: "test items read correctly, across 16 languages", source: "ML v2.1 report" },
      { value: "327,799", label: "parameters in the shipped model, quantised to INT8", source: "ML v2.1 report" },
      { value: "1.49 MB", label: "core download with Brotli, down from 4.92 MB", source: "ML v2.1 report" },
      { value: "240 ms", label: "average to read a 50-line song", source: "Local benchmark" },
    ],
    comparison: {
      title: "Test items read correctly, out of 386",
      note: "Same frozen test set for all three versions. None of its items appear in the training data.",
      max: 386,
      bars: [
        { label: "Before v2", value: 218, display: "218" },
        { label: "v2", value: 375, display: "375" },
        { label: "v2.1", value: 381, display: "381" },
      ],
    },
    figures: [
      { src: "/assets/work/dugong-aja.webp", width: 1452, height: 840, alt: "DugonginAja home screen with five characters above the headline Nyanyi lagu asing semudah baca Indonesia", caption: "DugonginAja. The headline says: sing foreign songs as easily as you read Indonesian." },
      { src: "/assets/work/dugong-bahasa.webp", width: 1368, height: 770, alt: "DugonginBahasa landing page with a phone showing a sentence-building exercise", caption: "DugonginBahasa, the lesson app built on the same engine." },
    ],
    lesson:
      "A 1.03M-parameter BiGRU taught a network a third its size, and the student now beats the teacher on raw output: 193 of 216 words against 187. The bigger jump came from fixing the language rules around the model.",
    limits: "Arabic without vowel marks is still the weakest case: 14 of 20 on the adversarial set. Spotify Premium playback hasn’t been tested on a physical phone.",
  },
  {
    slug: "toolmate",
    title: "ToolMate",
    kind: "AI triage",
    tagline: "Photograph the leak. Find out if it’s dangerous before anyone touches it.",
    role: "Full-stack and UI developer",
    status: "Top 10 finalist, STACK 2026",
    stack: ["Next.js", "TypeScript", "Supabase", "PostGIS", "Gemini API", "Midtrans sandbox", "Leaflet"],
    links: [
      { label: "Open the demo", href: "https://toolmate-stack2026.vercel.app/demo" },
      { label: "Source", href: `${GH}/toolmate-stack2026` },
    ],
    media: {
      poster: "/assets/media/toolmate.jpg",
      video: "/assets/media/toolmate.mp4",
      alt: "Three ToolMate phone screens on red: scanning a leaking AC, the safety report, and nearby technicians",
      origin: "capture",
    },
    context: [
      "In Indonesia you usually find a repair technician through a neighbour, agree on a price at the door and hope. Our team of four built ToolMate for STACK 2026 at GDGoC ITB: a marketplace for AC, plumbing and electrical repairs that checks for danger first.",
      "I wrote the Next.js app, the API routes, the Supabase schema and the guardrail tests.",
    ],
    system: [
      { step: "Scan", detail: "A photo, symptom chips and a typed or spoken description go to the server." },
      { step: "Advise", detail: "Gemini suggests a category and a hazard score from 0 to 100. It has no power to act on either." },
      { step: "Decide", detail: "A rules engine checks symptoms and keywords, then the calibrated threshold. High risk locks remote help and shows emergency numbers." },
      { step: "Book", detail: "PostGIS finds verified technicians nearby. Slots are guarded three ways against double booking." },
      { step: "Hold", detail: "Payment sits in two-stage escrow until the homeowner confirms the repair." },
    ],
    proof: [
      { value: "133", label: "guardrail tests passing at submission", source: "Repository" },
      { value: "14", label: "booking states enforced on the server", source: "Repository" },
      { value: "12/12", label: "hazardous photos caught at the shipped threshold", source: "29-photo benchmark by Farabi Azzam" },
      { value: "3 to 1", label: "drop in false alarms after calibration", source: "Same benchmark by Farabi Azzam" },
    ],
    figures: [
      { src: "/assets/work/toolmate-scan.webp", width: 420, height: 909, alt: "Scan screen with a photo of a leaking air conditioner", caption: "Scan" },
      { src: "/assets/work/toolmate-diagnosis.webp", width: 420, height: 909, alt: "Safety report warning of high risk, with emergency hotlines", caption: "Safety report" },
      { src: "/assets/work/toolmate-technicians.webp", width: 420, height: 909, alt: "Map and list of verified technicians", caption: "Nearby technicians" },
      { src: "/assets/work/toolmate-escrow.webp", width: 420, height: 909, alt: "QRIS payment sheet for the inspection fee", caption: "Protected payment" },
    ],
    lesson:
      "Let the model give an opinion and let plain code make the decision. The guardrail tests cover the rules, because rules behave the same way twice.",
    limits: "The benchmark has 29 photos, which is enough to pick a threshold and too few to promise anything. Payments run in a sandbox.",
    team: "Team Bibit Sawit: Jessica Mayta (project lead, data), Grivinie Gwynneth (product and visual design), Farabi Azzam (AI triage backend and hazard benchmark), and me.",
  },
  {
    slug: "putaranfile",
    title: "PutaranFile",
    kind: "Desktop utility",
    tagline: "Drag a file, drop it on a ring at your cursor, done.",
    role: "Design, engineering, promo film",
    status: "v0.4.0 on macOS, beta on Windows",
    stack: ["Swift", "SwiftUI", "WPF", "BiRefNet", "MatAnyone", "FFmpeg", "Remotion"],
    links: [
      { label: "Download", href: `${GH}/putaranfile/releases/latest` },
      { label: "Source", href: `${GH}/putaranfile` },
    ],
    media: {
      poster: "/assets/media/putaranfile.jpg",
      video: "/assets/media/putaranfile.mp4",
      alt: "PutaranFile promo film: a glass ring with slices for removing backgrounds, compressing and converting",
      origin: "capture",
    },
    context: [
      "Free background removers on the web have mostly disappeared, and the ones left hand back a shrunken image. The one built into macOS is rough and doesn’t do video.",
      "So I made my own. Hold Option, drag a file, and a glass ring opens at the cursor. Drop on a slice to cut out the background, compress, or convert between 270+ formats. Everything runs offline.",
    ],
    system: [
      { step: "Catch", detail: "The app notices a drag with the hold key pressed and opens the ring where the cursor is." },
      { step: "Adapt", detail: "The slices change with the file type. Formats you pick often move to the front." },
      { step: "Cut", detail: "BiRefNet finds the subject in photos, MatAnyone handles video, and edge colours are cleaned so no white halo survives." },
      { step: "Write", detail: "The result is saved next to the original. The original is never overwritten." },
      { step: "Quit", detail: "AI processes live only while a job runs, so the app idles at 0.0% CPU." },
    ],
    proof: [
      { value: "270+", label: "formats converted offline", source: "Repository" },
      { value: "0.0%", label: "CPU when idle", source: "Repository" },
      { value: "7", label: "video sizes, from original down to 144p", source: "v0.4.0 release" },
      { value: "42 s", label: "promo film, animated in Remotion at 60 fps", source: "Render output" },
    ],
    figures: [
      { src: "/assets/work/putaranfile-donut.webp", width: 1520, height: 1000, alt: "The glass ring open over a few files on the desktop", caption: "The ring, opened over a dragged file." },
      { src: "/assets/work/putaranfile-control.webp", width: 1600, height: 1098, alt: "Control Center window with ring settings and a live preview", caption: "Control Center, where you choose and order the slices." },
    ],
    lesson:
      "Python, FFmpeg and the photo model ship inside the app and are checked by hash. A tool that starts with “first install Homebrew” has already lost most people.",
    limits: "Builds are unsigned, so both systems warn on first launch. Windows is one version behind and hasn’t been tested with a real GPU.",
  },
  {
    slug: "lumi-lite",
    title: "Lumi Lite",
    kind: "Native notch app",
    tagline: "Your classes, deadlines and weather, tucked into the notch.",
    role: "Design and engineering",
    status: "v0.1.0 beta",
    stack: ["Swift", "SwiftUI", "AppKit", "C#", ".NET 9", "WinUI 3"],
    links: [
      { label: "Download", href: `${GH}/LumiLite/releases/tag/v0.1.0-beta` },
      { label: "Source", href: `${GH}/LumiLite` },
    ],
    media: {
      poster: "/assets/media/lumi-lite.jpg",
      alt: "Lumi Lite expanded from the MacBook notch with today’s classes and a rain alert",
      origin: "capture",
    },
    context: [
      "My schedule lives on one campus site, my assignments on another, and the rain in Depok follows neither. Lumi Lite puts all three behind the notch.",
      "Hover and it opens. Move away and it folds back into a strip with two pixel eyes that glance around every few seconds. It’s inspired by SeeLumi and is an independent open-source project.",
    ],
    system: [
      { step: "Shell", detail: "An NSPanel on macOS and a borderless window on Windows. Neither runs a web view for its interface." },
      { step: "Dock", detail: "Drag the pill near any of the four screen edges and it snaps there, turning into a slim tab on the sides." },
      { step: "Sync", detail: "You sign in on the campus page in a temporary window. Lumi reads the schedule and tasks, then deletes the session." },
      { step: "Warn", detail: "Open-Meteo and BMKG forecasts are combined, and the panel opens once if rain will hit before class." },
      { step: "Rest", detail: "Everything reacts to system events. No polling and no animation loop while it’s idle." },
    ],
    proof: [
      { value: "2", label: "native codebases, one for macOS and one for Windows", source: "Repository" },
      { value: "107", label: "Swift tests passing", source: "Build log, 15 Dec 2026" },
      { value: "234", label: "Windows unit tests passing in CI", source: "Repository" },
      { value: "3", label: "campuses: UI active, UGM and ITB in beta", source: "Repository" },
    ],
    figures: [
      { src: "/assets/work/lumi-lite-panel.webp", width: 1600, height: 900, alt: "Expanded Lumi Lite panel with schedule, weather and a tab bar", caption: "The expanded panel with sample data. The small pill on the right is Lumi docked to the edge." },
    ],
    lesson:
      "An app that stays open all day has to earn it. The eyes glance once, then sit still, and that turned out to be all the personality it needed.",
    limits: "Windows passes its tests in CI but hasn’t run on a real Windows desktop yet. UGM and ITB sync still needs checking with real student accounts.",
  },
  {
    slug: "peniruwarna",
    title: "peniruwarna",
    kind: "Colour matching",
    tagline: "Pick a film still. Get its colours on your footage, as layers you can edit.",
    role: "Design and engineering",
    status: "Working, After Effects 2025 on Apple Silicon",
    stack: ["Python", "ExtendScript", "After Effects CEP", "3D LUTs", "Node.js"],
    links: [{ label: "Source", href: `${GH}/peniruwarna` }],
    media: {
      poster: "/assets/media/peniruwarna.jpg",
      video: "/assets/media/peniruwarna.mp4",
      alt: "Coloured glass filters standing on a light table, overlapping as the camera moves",
      origin: "generated",
    },
    context: [
      "The name means “colour copycat”. Matching a film’s grade by hand in After Effects is mostly guessing at curves.",
      "The panel does the first pass. Choose a reference, park the playhead on a frame that represents the scene, and it builds five adjustment layers above your clip. Drag Match Strength until it stops looking borrowed.",
    ],
    system: [
      { step: "Read", detail: "The panel guesses whether the reference is a film still, a palette card or plain swatches, then extracts its colours." },
      { step: "Convert", detail: "Log footage is brought to Rec.709 first, using the curve of the camera you pick." },
      { step: "Match", detail: "A Python engine compares the two frames and writes a .cube LUT. Skin can be handled apart from its surroundings." },
      { step: "Layer", detail: "Five labelled adjustment layers land in the timeline. Your footage is never modified and every action is one undo." },
    ],
    proof: [
      { value: "5", label: "editable layers per grade", source: "Repository" },
      { value: "~3 s", label: "to export and analyse a 4K frame", source: "Repository" },
      { value: "70%", label: "default match strength", source: "Repository" },
    ],
    figures: [],
    lesson:
      "A match at full strength looks like a filter. The default is 70% and the slider stays in reach, because the last call belongs to whoever is grading.",
    limits: "It analyses a single frame. Anything close to skin tone, such as a wooden table, gets treated as skin.",
  },
  {
    slug: "titiket",
    title: "titiket.com",
    kind: "3D seat preview",
    tagline: "See the stage from your seat before you pay for it.",
    role: "Architecture, 3D view, backend, demo film",
    status: "Live, course final project",
    stack: ["Python", "Flask", "Three.js", "PostgreSQL", "Supabase", "Vercel"],
    links: [
      { label: "Open titiket.com", href: "https://ddp1-g-kel14.vercel.app" },
      { label: "Source", href: `${GH}/ddp1-g-kel14` },
    ],
    media: {
      poster: "/assets/media/titiket.jpg",
      video: "/assets/media/titiket.mp4",
      alt: "Seat map of the Gelora Bung Karno stadium beside a 3D view from the selected seat",
      origin: "capture",
    },
    context: [
      "The brief for our first programming course was a Python project. Seat maps are flat, so you buy a ticket without knowing what you’ll see from it.",
      "titiket.com places a camera at your seat in a cinema or in the Gelora Bung Karno stadium, then scores the view: how much stage you see, how far your neck tilts, and what blocks it.",
    ],
    system: [
      { step: "Suggest", detail: "A content-based recommender, TF-IDF with cosine similarity, written with the Python standard library." },
      { step: "Preview", detail: "Three.js renders the venue from the chosen seat, with four times of day for the stadium." },
      { step: "Lock", detail: "A six-part key holds the seat, and a clash returns HTTP 409." },
      { step: "Price", detail: "The server recalculates every total, whatever the browser sent." },
    ],
    proof: [
      { value: "30,247", label: "physical seats in the stadium model", source: "Repository" },
      { value: "234 to 1", label: "database queries to load one seat map", source: "Repository" },
      { value: "240", label: "automated tests passing", source: "Repository" },
      { value: "2.91 MiB", label: "for the whole stadium as a 3D model", source: "Repository" },
    ],
    figures: [
      { src: "/assets/work/titiket-gbk.webp", width: 1120, height: 718, alt: "Stadium seat map with a golden hour 3D view", caption: "Gelora Bung Karno at golden hour, seen from category 3." },
      { src: "/assets/work/titiket-xxi.webp", width: 1120, height: 718, alt: "Cinema seat map with a 3D view of the screen", caption: "The cinema version, with a trailer playing on the 3D screen." },
    ],
    lesson:
      "scikit-learn and its friends weighed about 180 MB and broke the 250 MB deploy limit. Rewriting the recommender with the standard library fixed the deploy, and it meant writing cosine similarity out by hand.",
    limits: "Payments are simulated and the concert listings are samples. It’s coursework, so please don’t show up at the gate.",
    team: "Group project for Dasar-Dasar Pemrograman 1, class G, group 14.",
  },
  {
    slug: "customflow-snapbar",
    title: "CustomFlow and SnapBar",
    kind: "Small automations",
    tagline: "One answers customers. The other tidies my screenshots.",
    role: "Design and engineering",
    status: "Prototype and personal tool",
    stack: ["Next.js", "Supabase", "Gemini API", "WhatsApp Cloud API", "Swift", "SwiftUI"],
    links: [],
    media: {
      poster: "/assets/media/customflow.jpg",
      video: "/assets/media/customflow.mp4",
      alt: "Folded paper speech bubbles sliding down a ramp and sorting themselves into trays",
      origin: "generated",
    },
    context: [
      "CustomFlow is a WhatsApp agent for sellers of custom goods. It answers questions, negotiates within limits, previews the design, sends the invoice and waits for a human to approve the deposit.",
      "SnapBar is a macOS menu bar app that keeps the screenshots folder from turning into an archaeological site. New screenshots go straight to the clipboard and a small shelf, and old ones move to the Trash after five days.",
    ],
    system: [
      { step: "One brain", detail: "The simulator and the WhatsApp webhook call the same message handler, so what I test is what customers get." },
      { step: "One step", detail: "Tools run one at a time, and a message can lower the price by one round at most." },
      { step: "One human", detail: "Deposits are approved by a person, from the dashboard or by replying on WhatsApp." },
      { step: "One shelf", detail: "SnapBar watches a single folder through system events and keeps its state in a small JSON file." },
    ],
    proof: [
      { value: "1", label: "open order per customer, enforced by a database index", source: "Project notes" },
      { value: "13/13", label: "SnapBar tests passing", source: "Build log, 4 Dec 2026" },
      { value: "5 days", label: "before a screenshot moves to the Trash", source: "SnapBar" },
    ],
    figures: [],
    lesson:
      "The bargaining limit is a line of code. Customers can sweet-talk the model as much as they like.",
    limits: "CustomFlow has only run against its simulator so far. The live WhatsApp and payment accounts are the next test.",
  },
  {
    slug: "agent-skills",
    title: "Agent skills",
    kind: "Open source",
    tagline: "Written rules for coding agents, so I stop repeating myself.",
    role: "Author",
    status: "Six public repositories",
    stack: ["Claude Code", "Antigravity", "Markdown", "MCP", "XERJ"],
    links: [
      { label: "manusiakan", href: `${GH}/manusiakan` },
      { label: "visualkan", href: `${GH}/visualkan` },
      { label: "ingatindong", href: `${GH}/ingatindong` },
      { label: "pengendalisemuanya", href: `${GH}/pengendalisemuanya` },
      { label: "tumpukanfull", href: `${GH}/tumpukanfull` },
      { label: "akhirdepan", href: `${GH}/akhirdepan` },
    ],
    media: {
      poster: "/assets/media/skills.jpg",
      video: "/assets/media/skills.mp4",
      alt: "Four yellow blocks with different cut-outs clicking into a blue tray",
      origin: "generated",
    },
    context: [
      "I run several coding agents in parallel, and I don’t want to explain the same rules to each of them. A skill is a folder of instructions an agent reads only when the task needs it.",
      "The names are Indonesian verbs, more or less. manusiakan makes text sound human, visualkan handles 3D and media, ingatindong gives agents a memory, and pengendalisemuanya drives desktop software from the command line. akhirdepan and tumpukanfull cover frontend and full-stack work.",
    ],
    system: [
      { step: "Route", detail: "Each skill states what it owns and which one takes over at the border." },
      { step: "Load", detail: "A short entry file loads first. Reference files are read only at the phase that needs them." },
      { step: "Remember", detail: "Decisions go to a local search engine with one namespace per project." },
      { step: "Verify", detail: "Nothing counts as done without fresh command output or a look in a real browser." },
    ],
    proof: [
      { value: "6", label: "public repositories", source: "GitHub" },
      { value: "26", label: "AI writing patterns in manusiakan, in English and Indonesian", source: "Repository" },
      { value: "0", label: "telemetry calls allowed by ingatindong", source: "Repository" },
    ],
    figures: [],
    lesson:
      "Short rules with a reason get followed. Long ones get skimmed, by agents and by me.",
    limits: "They’re tuned to my own setup. manusiakan builds on blader/humanizer and pengendalisemuanya wraps CLI-Anything, both credited in their repositories.",
  },
]);

export const projectBySlug = new Map(projects.map((p) => [p.slug, p]));
