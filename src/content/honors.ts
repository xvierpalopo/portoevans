import { z } from "zod";
import { benchmarkSchema, entrySchema, honorSchema } from "./schema";

export const honors = z.array(honorSchema).parse([
  { event: "STACK 2026", host: "GDGoC ITB", result: "Top 10 finalist", detail: "ToolMate, built with Team Bibit Sawit", featured: true },
  { event: "IRGL 2025", host: "Universitas Kristen Petra", result: "2nd place", detail: "National informatics and logic rally, 120+ teams", featured: true },
  { event: "Chemurgy Innovation Summit 2025", host: "ITB", result: "Semifinalist", detail: "National poster competition", featured: true },
  { event: "Stivofest 2025", host: "Universitas Brawijaya", result: "1st place", detail: "Mobile Legends, regional, 32 teams", featured: true },
  { event: "Binusian Gaming Youth Cup 2024", host: "Binus", result: "3rd place", detail: "Mobile Legends, East Java, 24 teams" },
  { event: "Pekan RISTEK 2026", host: "Fasilkom UI", result: "Competitor", detail: "Data and AI, with Jessica Mayta and Farabi Azzam" },
  { event: "ForgeHacks Online 2026", result: "Competitor", detail: "Hackathon" },
]);

export const benchmarks = z.array(benchmarkSchema).parse([
  {
    title: "Reading 16 languages on a phone",
    detail: "Bahasa Dugong, measured on 386 items frozen before training. The model file is 346 KiB.",
    comparison: {
      title: "Read correctly, out of 386",
      note: "The first jump came from language rules, the second from a retrained model.",
      max: 386,
      bars: [
        { label: "Before v2", value: 218, display: "218" },
        { label: "v2", value: 375, display: "375" },
        { label: "v2.1", value: 381, display: "381" },
      ],
    },
    href: "https://github.com/xvierpalopo/dugonginaja",
    linkLabel: "Repository",
  },
  {
    title: "Finding the right photo",
    detail: "Coursework on Kaggle: rank ten images out of 5,838 for each sentence. Final private score 0.8444, rank 14 in the class.",
    comparison: {
      title: "Validation NDCG@10",
      note: "132 held-out queries. The last bar uses three larger models on a GPU.",
      max: 1,
      bars: [
        { label: "Cosine similarity", value: 0.6166, display: "0.617" },
        { label: "Sinkhorn balancing", value: 0.755, display: "0.755" },
        { label: "Plus graph diffusion", value: 0.7628, display: "0.763" },
        { label: "Three-model ensemble", value: 0.8469, display: "0.847" },
      ],
    },
    href: "https://github.com/xvierpalopo/kagglestrukturlinear-ARKA-dan-Image-Retrieval",
    linkLabel: "Notebooks",
  },
]);

export const certifications = z.array(entrySchema).parse([
  { name: "NumPy", detail: "Kaggle Learn" },
  { name: "Pandas", detail: "Kaggle Learn" },
]);

export const leadership = z.array(entrySchema).parse([
  { name: "OH Fasilkom UI", detail: "Documentation and cinematography staff" },
  { name: "Artfest Kosayu and orientation week", detail: "Multimedia and documentation lead" },
  {
    name: "Student council, SMAK Kolese Santo Yusup",
    detail: "Arts and culture section, 2024 to 2025. Ran multimedia for school events and coordinated committees, stage crews and the videotron vendor.",
  },
]);

export const origin = {
  title: "It started with maths",
  text: "Before hackathons there were maths competitions, including Math Action in 2021 and 2022. This is the collection in June 2023, just before high school.",
};
