import { z } from "zod";
import { courseSchema } from "./schema";

/**
 * Difficulty and workload are opinions on a 1 to 5 scale.
 * Codes, credits and topics come from the 2026 curriculum guide and syllabi.
 */
export const courses = z.array(courseSchema).parse([
  {
    code: "CSGE601020",
    name: "Programming Foundations 1",
    localName: "Dasar-Dasar Pemrograman 1",
    credits: 4,
    difficulty: 2,
    workload: 5,
    covers: "Python from print() to recursion, classes and binary files. Labs, take-home assignments, and a group project at the end.",
    transfers:
      "Reading the error before touching the code, and knowing what a dictionary costs. Our seat map asked the database 234 separate questions until one query filled a Python set.",
    honest:
      "The syntax is gentle and the deadlines aren’t. Most of the effort goes into labs and take-home work, then the group project.",
    evidence: { text: "The final project became a 3D ticketing site.", href: "/work/titiket", label: "See titiket.com" },
  },
  {
    code: "CSAM601012",
    name: "Linear Structures",
    localName: "Struktur Linear",
    credits: 4,
    difficulty: 4,
    workload: 4,
    covers:
      "The textbook is Vector Spaces First, and the course follows its order: span, basis, kernel and image before row reduction, then eigenvalues and SVD.",
    transfers:
      "Nearly all of it. In our Kaggle task a linear fit on 48 raw sensors scored an RMSE of 499.9. The target turned out to sit exactly in the column space of cubic features, and the error fell to the limit of floating point.",
    honest:
      "It opens with weeks of proofs about spaces you can’t picture. Then embeddings come up, and it turns out you’ve been studying them since August.",
    evidence: {
      text: "Two Kaggle tasks: rover sensor regression and image retrieval.",
      href: "https://github.com/xvierpalopo/kagglestrukturlinear-ARKA-dan-Image-Retrieval",
      label: "Read the notebooks",
    },
  },
  {
    code: "CSAM601010",
    name: "Logic and Discrete Structures",
    localName: "Logika dan Struktur Diskret",
    credits: 4,
    difficulty: 4,
    workload: 3,
    covers: "Propositional and predicate logic, proof methods, induction, counting and graphs, following Rosen.",
    transfers:
      "Rules you can defend. ToolMate’s safety gate is a list of predicates checked in order, and its booking flow is a graph with 14 states and a short list of legal moves.",
    honest:
      "There’s a quiz before class and another after. Together they’re 40% of the grade, so the work can’t wait for exam week.",
    evidence: { text: "The same thinking runs the hazard rules.", href: "/work/toolmate", label: "See ToolMate" },
  },
  {
    code: "CSAM601011",
    name: "Univariate Calculus",
    localName: "Kalkulus Univariat",
    credits: 4,
    difficulty: 3,
    workload: 4,
    covers:
      "Calculus with infinitesimals. Limits and derivatives are built on hyperreal numbers, so you do algebra with something infinitely small and skip the epsilon-delta chase.",
    transfers:
      "The chain rule, every time a network trains. The curriculum chose infinitesimals because exact derivative algebra matches automatic differentiation, which is the machinery under PyTorch.",
    honest:
      "High school calculus helps less than you’d expect. Most videos online teach limits first, so finding material that matches takes extra time.",
  },
]);

export const semester = {
  label: "Semester 1, 2026/2027",
  credits: 20,
  majorCredits: courses.reduce((sum, c) => sum + c.credits, 0),
};

/** The road here, in order. */
export const path = z.array(z.object({ when: z.string(), title: z.string(), detail: z.string() })).parse([
  {
    when: "Junior high",
    title: "Maths competitions",
    detail: "Math Action in 2021 and 2022, and a third place along the way.",
  },
  {
    when: "High school, Malang",
    title: "PHP, MySQL and a camera",
    detail: "Away from home in Palopo. Web basics at SMAK Kolese Santo Yusup, multimedia for school events and the Artfest 2025 teaser.",
  },
  {
    when: "2025 to 2026",
    title: "One exam to get in",
    detail: "Classes at PROSUS INTEN, first place in one of its practice exams, then UTBK-SNBT.",
  },
  {
    when: "August 2026",
    title: "First cohort of a new degree",
    detail: "The Artificial Intelligence programme at Fasilkom UI took its first students. With no earlier notes to borrow, I started writing these.",
  },
  {
    when: "December 2026",
    title: "A model in the browser",
    detail: "327,799 parameters that read 16 languages on a phone, with no server behind them.",
  },
]);
