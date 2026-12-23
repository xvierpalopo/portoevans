import { z } from "zod";

/** Everything here comes from the 2026 curriculum guide of the S1 Kecerdasan Artifisial programme, Fasilkom UI. */
export const degree = z
  .object({
    title: z.string(),
    lead: z.string(),
    changes: z.array(z.object({ course: z.string(), when: z.string(), usual: z.string(), here: z.string() })).min(4),
    credits: z.array(z.object({ id: z.string(), label: z.string(), amount: z.string(), weight: z.number(), text: z.string(), items: z.array(z.string()) })),
    labs: z.array(z.object({ name: z.string(), detail: z.string().optional() })),
    facts: z.array(z.object({ name: z.string(), detail: z.string() })),
    aside: z.string(),
  })
  .parse({
    title: "How an AI degree differs from computer science",
    lead: "The first cohort started in 2026. It leads to the same title as computer science, S.Kom., after 144 credits and eight semesters, but the maths, the hardware and the product work are rebuilt around AI.",
    changes: [
      {
        course: "Univariate calculus",
        when: "Semester 1",
        usual: "Limits first, then derivatives and integrals, with examples from physics.",
        here: "Infinitesimals first. Zoom in far enough and a smooth curve becomes a line, the idea automatic differentiation is built on.",
      },
      {
        course: "Linear structures",
        when: "Semester 1",
        usual: "Matrices and row reduction first, vector spaces later.",
        here: "Vector spaces first, in the spirit of Axler, then straight to the geometry of high-dimensional data: eigenvalues and SVD.",
      },
      {
        course: "Multivariate calculus",
        when: "Maths core",
        usual: "Surfaces and volumes in three dimensions.",
        here: "Loss landscapes, Jacobians and Hessians, up to backpropagation.",
      },
      {
        course: "Probability and statistics",
        when: "Maths core",
        usual: "Formulas and tables, mostly by hand.",
        here: "Simulations in Python that lead to entropy, KL divergence, cross-entropy and Bayesian estimation.",
      },
      {
        course: "AI product design",
        when: "Semester 2",
        usual: "Product work tends to arrive late, often in a final project.",
        here: "Compulsory in the second semester.",
      },
      {
        course: "Computer architecture and operating systems",
        when: "Semester 3",
        usual: "Processors, memory and scheduling.",
        here: "Also bfloat16 and INT8 quantisation, RISC-V, CUDA cores and warps, systolic arrays and TPUs.",
      },
    ],
    credits: [
      {
        id: "core",
        label: "AI core",
        amount: "73",
        weight: 73,
        text: "Compulsory courses that belong to the programme. More than half the degree.",
        items: [
          "Data science and machine learning",
          "Deep learning",
          "Search and optimisation",
          "Computer vision",
          "Natural language processing",
          "Generative AI",
          "Data engineering",
          "Engineering and operations of AI systems",
          "AI ethics",
          "AI product development project, 6 credits",
        ],
      },
      {
        id: "electives",
        label: "Electives",
        amount: "27 to 29",
        weight: 28,
        text: "Chosen around the faculty’s five research labs.",
        items: [
          "Edge AI",
          "AI databases and RAG",
          "Reinforcement learning",
          "Robotics",
          "Speech processing",
          "Knowledge graphs",
          "Graph machine learning",
          "Bioinformatics",
        ],
      },
      {
        id: "rest",
        label: "Everything else",
        amount: "42 to 44",
        weight: 43,
        text: "The credits that remain out of 144, outside the programme’s own core and electives.",
        items: [],
      },
    ],
    labs: [
      { name: "CSL", detail: "Computer systems" },
      { name: "IRNLP", detail: "Information retrieval and language" },
      { name: "IRoS", detail: "Intelligent robots and systems" },
      { name: "Lexin" },
      { name: "MLCV", detail: "Machine learning and computer vision" },
    ],
    facts: [
      {
        name: "Modelled on",
        detail: "Carnegie Mellon’s BS in AI, Penn’s BSE in AI, and NTU’s programmes in AI and Society and in Data Science and AI",
      },
      { name: "Checked against", detail: "ACM, IEEE-CS and AAAI CS2023, ACM CCDSC 2021, the European Commission’s JRC AICBB 2021, and IABEE" },
      { name: "Approved by", detail: "Rector’s decree 1513/SK/R/UI/2025" },
      { name: "Graduates should", detail: "Model, engineer whole AI systems, reason mathematically, weigh the ethics, and question what an AI tells them" },
      { name: "The pace", detail: "About 60 hours a week for 20 credits, much of it self-directed" },
    ],
    aside:
      "The guide has its own statement on AI use. Its cover was processed with Nano Banana, and Claude Sonnet helped with proofreading and the Typst layout.",
  });
