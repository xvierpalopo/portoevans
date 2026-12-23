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
    covers: "Python from variables to recursion, classes and binary files, with labs, programming assignments and a group project.",
    transfers:
      "Reading an error before touching the code, and knowing what a dictionary costs. Our seat map asked the database 234 separate questions until one query filled a Python set.",
    honest: "Easy to underestimate if you’ve coded before. The syntax is gentle and the deadlines aren’t.",
    evidence: { text: "The final project became a 3D ticketing site.", href: "/work/titiket", label: "See titiket.com" },
  },
  {
    code: "CSAM601012",
    name: "Linear Structures",
    localName: "Struktur Linear",
    credits: 4,
    difficulty: 4,
    workload: 4,
    covers: "Vector spaces before matrices: span, basis, kernel and image, then eigenvalues and SVD.",
    transfers:
      "Nearly all of it. In our regression project a linear fit on 48 raw sensors scored an RMSE of 499.9. The target turned out to sit exactly in the column space of cubic features, and the error fell to the limit of floating point.",
    honest: "The course starts with axioms instead of arithmetic. It’s uncomfortable for a few weeks, then embeddings stop being mysterious.",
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
    covers: "Propositional and predicate logic, proof methods, induction, counting and graphs.",
    transfers:
      "Rules you can defend. ToolMate’s safety gate is a list of predicates checked in order, and its booking flow is a graph with 14 states and a short list of legal moves.",
    honest: "Nested quantifiers are where confidence goes to rest. Translate the sentence into plain Indonesian first, then into symbols.",
    evidence: { text: "The same thinking runs the hazard rules.", href: "/work/toolmate", label: "See ToolMate" },
  },
  {
    code: "CSAM601011",
    name: "Univariate Calculus",
    localName: "Kalkulus Univariat",
    credits: 4,
    difficulty: 3,
    workload: 4,
    covers: "Limits, asymptotes, derivatives and integrals of one variable.",
    transfers:
      "The chain rule, every time a network trains. Curve sketching also pays off: a loss plot is a function you didn’t get to choose.",
    honest: "It overlaps with high school until it suddenly doesn’t. Weekly practice beats one heroic night.",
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
    when: "High school",
    title: "PHP and MySQL",
    detail: "At SMAK Kolese Santo Yusup in Malang I learned the basics of the web with PHP and MySQL, and served in the arts and culture section of the student council.",
  },
  {
    when: "August 2026",
    title: "First class of a new degree",
    detail: "Universitas Indonesia opened its Artificial Intelligence programme at Fasilkom and I joined the first cohort. There were no seniors to borrow notes from, so I write my own.",
  },
  {
    when: "Midterms",
    title: "From forms to vectors",
    detail: "Coming from web forms, the jump was mathematical. Python was familiar within weeks. Thinking in subspaces took the rest of the semester.",
  },
  {
    when: "December 2026",
    title: "A model in the browser",
    detail: "I trained and shipped a 327,799-parameter network that reads 16 languages on a phone, with no server behind it.",
  },
]);
