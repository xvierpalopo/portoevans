import { z } from "zod";
import { both, same, text } from "./both";

/**
 * Left: Buku Panduan Kurikulum Prodiska 2026 (S1 Kecerdasan Artifisial).
 * Right: Buku Panduan Kurikulum 2024 (S1 Ilmu Komputer). Both are Fasilkom UI’s own guides.
 * `ai` marks compulsory courses whose name or syllabus is about AI. That count is Evans’.
 */
const course = z.object({ name: both, credits: z.number().int().positive(), ai: z.boolean().optional(), free: z.boolean().optional() });
const semester = z.object({ ai: z.array(course).min(1), cs: z.array(course).min(1) });
const total = (list: { credits: number }[]) => list.reduce((sum, c) => sum + c.credits, 0);

const c = (id: string, en: string, credits: number, flag?: "ai" | "free") => ({ name: { id, en }, credits, ...(flag ? { [flag]: true } : {}) });

const plan = z
  .array(semester)
  .length(8)
  .refine((s) => total(s.flatMap((x) => x.ai)) === 144 && total(s.flatMap((x) => x.cs)) === 144, "both programmes are 144 credits")
  .parse([
    {
      ai: [c("Kalkulus Univariat", "Univariate Calculus", 4), c("Logika dan Struktur Diskret", "Logic and Discrete Structures", 4), c("Struktur Linear", "Linear Structures", 4), c("Dasar-Dasar Pemrograman 1", "Programming Foundations 1", 4), c("Agama", "Religion", 2), c("Bahasa Inggris", "English", 2)],
      cs: [c("Kalkulus 1", "Calculus 1", 3), c("Matematika Diskret 1", "Discrete Mathematics 1", 3), c("Dasar-Dasar Pemrograman 1", "Programming Foundations 1", 4), c("Pengantar Sistem Digital", "Introduction to Digital Systems", 4), c("Agama", "Religion", 2), c("Bahasa Inggris", "English", 2)],
    },
    {
      ai: [c("Desain Produk Kecerdasan Artifisial", "AI Product Design", 3, "ai"), c("Probabilitas dan Statistika", "Probability and Statistics", 3), c("Struktur Data dan Algoritma", "Data Structures and Algorithms", 4), c("Dasar-Dasar Pemrograman 2", "Programming Foundations 2", 4), c("MPK Terintegrasi", "Integrated Personality Development", 6)],
      cs: [c("Kalkulus 2", "Calculus 2", 3), c("Matematika Diskret 2", "Discrete Mathematics 2", 3), c("Pengantar Organisasi Komputer", "Introduction to Computer Organisation", 3), c("Dasar-Dasar Pemrograman 2", "Programming Foundations 2", 4), c("MPK Terintegrasi", "Integrated Personality Development", 6)],
    },
    {
      ai: [c("Sains Data dan Pemelajaran Mesin", "Data Science and Machine Learning", 4, "ai"), c("Representasi Pengetahuan dan Penalaran", "Knowledge Representation and Reasoning", 3, "ai"), c("Kalkulus Multivariat", "Multivariate Calculus", 3), c("Arsitektur Komputer dan Sistem Operasi", "Computer Architecture and Operating Systems", 4), c("Basis Data", "Databases", 4)],
      cs: [c("Pemrograman Berbasis Platform", "Platform-Based Programming", 4), c("Struktur Data dan Algoritma", "Data Structures and Algorithms", 4), c("Aljabar Linier", "Linear Algebra", 3), c("Sistem Operasi", "Operating Systems", 4), c("Statistika dan Probabilitas", "Statistics and Probability", 3)],
    },
    {
      ai: [c("Pemelajaran Dalam", "Deep Learning", 4, "ai"), c("Pencarian dan Optimisasi", "Search and Optimisation", 4, "ai"), c("Penglihatan Komputer", "Computer Vision", 4, "ai"), c("Rekayasa dan Operasi Sistem KA", "AI Systems Engineering and Operations", 4, "ai"), c("Rekayasa Data", "Data Engineering", 4)],
      cs: [c("Basis Data", "Databases", 4), c("Sistem Interaksi", "Interactive Systems", 3), c("Pengantar Keamanan Perangkat Lunak", "Introduction to Software Security", 3), c("Teori Bahasa dan Automata", "Formal Languages and Automata", 4), c("Pemrograman Lanjut", "Advanced Programming", 4)],
    },
    {
      ai: [c("Kecerdasan Artifisial Generatif", "Generative AI", 4, "ai"), c("Pengolahan Bahasa Manusia", "Natural Language Processing", 4, "ai"), c("Etika Kecerdasan Artifisial", "AI Ethics", 3, "ai"), c("Jaringan Komputer", "Computer Networks", 4), c("Metodologi Penelitian", "Research Methods", 3)],
      cs: [c("Kecerdasan Artifisial dan Sains Data Dasar", "Foundations of AI and Data Science", 4, "ai"), c("Jaringan Komputer", "Computer Networks", 4), c("Analisis Numerik", "Numerical Analysis", 3), c("Desain dan Analisis Algoritma", "Design and Analysis of Algorithms", 4), c("Rekayasa Perangkat Lunak", "Software Engineering", 3)],
    },
    {
      ai: [c("Proyek Pengembangan Produk KA", "AI Product Development Project", 6, "ai"), c("Pilihan", "Electives", 12, "free")],
      cs: [c("Proyek Perangkat Lunak", "Software Project", 6), c("Metodologi Penelitian", "Research Methods", 3), c("Pilihan", "Electives", 11, "free")],
    },
    {
      ai: [c("Kerja Praktik", "Internship", 6), c("Komputer dan Masyarakat", "Computers and Society", 3), c("Pilihan", "Electives", 9, "free")],
      cs: [c("Kerja Praktik", "Internship", 6), c("Komputer dan Masyarakat", "Computers and Society", 3), c("Pilihan", "Electives", 8, "free")],
    },
    {
      ai: [c("Tugas Akhir", "Final Thesis", 6), c("Pilihan", "Electives", 6, "free")],
      cs: [c("Tugas Akhir", "Final Thesis", 6), c("Pilihan", "Electives", 10, "free")],
    },
  ]);

const counted = (side: "ai" | "cs") => total(plan.flatMap((s) => s[side]).filter((x) => x.ai));

export const degree = z
  .object({
    tab: both,
    title: both,
    lead: both,
    ai: both,
    cs: both,
    answer: z.array(z.object({ q: both, ai: both, cs: both })).min(3),
    /** The scale: the same 144 credits balance until only the AI ones are left on it. */
    weigh: z.object({ all: both, only: both, level: both, none: both, tipped: both, hint: both }),
    planTitle: both,
    planText: both,
    semester: both,
    credits: both,
    legend: both,
    changesTitle: both,
    changes: z.array(z.object({ name: both, ai: both, cs: both })).min(4),
    zoom: z.object({ title: both, text: both, label: both, slope: both, bent: both, almost: both, left: both, right: both, flat: both, alt: both }),
    deeperTitle: both,
    deeper: z.array(both).min(3),
    ratingsTitle: both,
    ratingsText: both,
    ratings: z.array(z.object({ name: both, score: z.number().int().min(1).max(5), why: both })).length(4),
    hard: both,
    sources: both,
  })
  .parse({
    tab: { id: "S1 Kecerdasan Artifisial UI vs Ilmu Komputer", en: "AI degree vs computer science at UI" },
    title: { id: "Jurusan AI itu bedanya apa sama Ilmu Komputer?", en: "How is an AI degree different from computer science?" },
    lead: {
      id: "Di UI dua jurusan ini satu fakultas, sama-sama 144 sks, gelarnya pun sama: S.Kom. Bedanya di isi dan urutannya, jadi saya bandingkan buku kurikulumnya satu per satu.",
      en: "At Universitas Indonesia both degrees sit in the same faculty, take 144 credits and end in the same title, S.Kom. What differs is the content and the order, so I went through both curriculum guides course by course.",
    },
    ai: { id: "Kecerdasan Artifisial", en: "Artificial Intelligence" },
    cs: { id: "Ilmu Komputer", en: "Computer Science" },
    answer: [
      { q: { id: "Kuliah AI wajib yang pertama", en: "First compulsory AI course" }, ai: { id: "Semester 2", en: "Semester 2" }, cs: { id: "Semester 5", en: "Semester 5" } },
      { q: { id: "Kuliah wajib tentang AI", en: "Compulsory credits about AI" }, ai: { id: `${counted("ai")} sks`, en: `${counted("ai")} credits` }, cs: { id: `${counted("cs")} sks`, en: `${counted("cs")} credits` } },
      { q: { id: "Proyek besar di semester 6", en: "Big project in semester 6" }, ai: { id: "Produk AI", en: "An AI product" }, cs: { id: "Perangkat lunak", en: "Software" } },
    ],
    weigh: {
      all: { id: "Semua 144 sks", en: "All 144 credits" },
      only: { id: "Kuliah AI wajib saja", en: "Compulsory AI only" },
      none: { id: "Semester 1, dua-duanya belum ada kuliah AI wajib.", en: "Semester 1: no compulsory AI course on either side yet." },
      hint: { id: "Pemberatnya bisa diambil, lalu dilempar.", en: "You can pick the weights up and throw them." },
      level: { id: "Ditimbang semua, dua-duanya sama berat.", en: "Weigh everything and they balance." },
      tipped: { id: "Sisakan kuliah AI wajibnya, langsung jomplang.", en: "Keep only the compulsory AI courses and it tips right over." },
    },
    planTitle: { id: "Semester demi semester", en: "Semester by semester" },
    planText: { id: "Makin tinggi kotaknya, makin besar sks-nya. Yang berwarna itu kuliah wajib tentang AI.", en: "Block height follows the credits. Coloured blocks are compulsory AI courses." },
    semester: same("Semester"),
    credits: { id: "sks", en: "credits" },
    legend: { id: "Ini hitungan saya dari nama dan silabus mata kuliah wajib. Lewat peminatan, mahasiswa Ilmu Komputer juga bisa menambah kuliah AI.", en: "My own count, from the names and syllabuses of compulsory courses. Computer science students can add more AI through electives." },
    changesTitle: { id: "Nama mirip, isi beda", en: "Similar names, different content" },
    changes: [
      {
        name: { id: "Kalkulus", en: "Calculus" },
        ai: { id: "Mulai dari infinitesimal: kurva yang diperbesar terus lama-lama kelihatan lurus. Dari situ langsung ke automatic differentiation, cara model AI belajar.", en: "Starts from infinitesimals: magnify a curve enough and it looks straight. That leads directly to automatic differentiation, the way AI models learn." },
        cs: { id: "Fungsi, limit, turunan, integral, lalu deret dan persamaan diferensial di Kalkulus 2.", en: "Functions, limits, derivatives and integrals, then series and differential equations in Calculus 2." },
      },
      {
        name: { id: "Aljabar linear", en: "Linear algebra" },
        ai: { id: "Semester 1. Ruang vektor dulu, matriks belakangan, sampai SVD buat memampatkan data.", en: "Semester 1. Vector spaces first and matrices later, up to SVD for compressing data." },
        cs: { id: "Semester 3. Sistem persamaan dan matriks dulu, lalu ruang vektor dan nilai eigen.", en: "Semester 3. Systems of equations and matrices first, then vector spaces and eigenvalues." },
      },
      {
        name: { id: "Kalkulus banyak variabel", en: "Multivariable calculus" },
        ai: { id: "Loss landscape, Jacobian, Hessian, dan backpropagation.", en: "Loss landscapes, Jacobians, Hessians and backpropagation." },
        cs: { id: "Integral lipat dan geometri ruang, bagian dari Kalkulus 2.", en: "Multiple integrals and the geometry of space, as part of Calculus 2." },
      },
      {
        name: { id: "Mesin komputernya", en: "The machine itself" },
        ai: { id: "Satu kuliah 4 sks: RISC-V, sistem operasi, angka presisi rendah seperti INT8, sampai GPU dan TPU.", en: "One 4-credit course: RISC-V, operating systems, low-precision numbers such as INT8, up to GPUs and TPUs." },
        cs: { id: "Tiga kuliah, 11 sks: sistem digital, organisasi komputer, dan sistem operasi.", en: "Three courses, 11 credits: digital systems, computer organisation and operating systems." },
      },
    ],
    zoom: {
      title: { id: "Kenapa kuliah AI dimulai dari kalkulus?", en: "Why does an AI degree start with calculus?" },
      text: { id: "Anggap kurva ini kesalahan sebuah model AI. Makin rendah, makin pintar. Model belajar dengan turun sedikit demi sedikit, tapi dari titiknya sekarang dia harus tahu dulu: turunnya ke kiri atau ke kanan? Perbesar titiknya, nanti ketahuan.", en: "Say this curve is how wrong an AI model is. Lower is smarter. A model learns by stepping down, a little at a time, but first it has to know: from here, is down to the left or to the right? Zoom into the point and you’ll see." },
      label: { id: "Perbesaran", en: "Zoom" },
      slope: { id: "Kemiringannya, alias turunan", en: "The slope, also called the derivative" },
      bent: { id: "Masih melengkung, arahnya belum jelas.", en: "Still bent. No telling which way is down." },
      almost: { id: "Mulai lurus.", en: "Nearly straight." },
      left: { id: "Lurus, dan naik ke kanan. Supaya turun, modelnya melangkah ke kiri.", en: "Straight, and rising to the right. To get lower, the model steps left." },
      right: { id: "Lurus, dan turun ke kanan. Jadi modelnya melangkah ke kanan.", en: "Straight, and falling to the right. So the model steps right." },
      flat: { id: "Lurus dan datar. Di titik seperti ini modelnya berhenti belajar.", en: "Straight and flat. At a point like this the model stops learning." },
      alt: { id: "Kurva bergelombang dan garis singgungnya", en: "A wavy curve and its tangent line" },
    },
    deeperTitle: { id: "Pilih Ilmu Komputer kalau kamu mau ini", en: "Pick computer science if you want these" },
    deeper: [
      { id: "Teori bahasa dan automata", en: "Formal languages and automata" },
      { id: "Desain dan analisis algoritma", en: "Design and analysis of algorithms" },
      { id: "Keamanan perangkat lunak", en: "Software security" },
      { id: "Rekayasa perangkat lunak", en: "Software engineering" },
      { id: "Sistem digital", en: "Digital systems" },
    ],
    ratingsTitle: { id: "Seberapa susah semester satunya?", en: "How hard is the first semester?" },
    ratingsText: { id: "Menurut saya, yang masuk tanpa Matematika Lanjut dan Fisika dari SMA.", en: "In my opinion, coming in without Advanced Maths or Physics from high school." },
    ratings: [
      { name: { id: "Kalkulus Univariat", en: "Univariate Calculus" }, score: 5, why: { id: "Paling berat, karena saya mulai dari nol. Setelah UTS makin kewalahan begitu masuk penerapannya.", en: "The hardest, since I started from zero. After midterms, the applications buried me." } },
      { name: { id: "Logika dan Struktur Diskret", en: "Logic and Discrete Structures" }, score: 4, why: { id: "Berat, dan UTS-nya bikin kaget: jadwalnya mepet sama ujian lain dan saya belum siap.", en: "Heavy, and the midterm was a shock: it was packed in next to other exams and I wasn’t ready." } },
      { name: { id: "Dasar-Dasar Pemrograman 1", en: "Programming Foundations 1" }, score: 4, why: { id: "Aman sampai OOP. Materi setelah itu mulai bikin kewalahan.", en: "Fine up to OOP. After that it started getting away from me." } },
      { name: { id: "Struktur Linear", en: "Linear Structures" }, score: 2, why: { id: "Malah paling seru dan paling ringan, karena kelihatan jelas nyambungnya ke AI.", en: "The most fun and the lightest, because you can see what it does for AI." } },
    ],
    hard: { id: "dari 5", en: "out of 5" },
    sources: {
      id: "Sumber: Buku Panduan Kurikulum Prodiska 2026 dan Buku Panduan Kurikulum 2024 S1 Ilmu Komputer, Fasilkom UI. Kurikulum bisa berubah, jadi cek lagi ke fakultas sebelum mendaftar.",
      en: "Sources: the 2026 curriculum guide for Artificial Intelligence and the 2024 guide for Computer Science, Fasilkom UI. Curricula change, so check with the faculty before you apply.",
    },
  });

export const semesters = plan;

/** The compulsory AI courses of one degree, with the semester they are taken in. */
const aiCourses = (side: "ai" | "cs") => plan.flatMap((s, i) => s[side].filter((x) => x.ai).map(({ name, credits }) => ({ name, credits, semester: i + 1 })));
export const loads = { ai: aiCourses("ai"), cs: aiCourses("cs") };
/** The last semester with a compulsory AI course in it. After that nothing changes on the scale. */
export const lastLoad = Math.max(...[...loads.ai, ...loads.cs].map((x) => x.semester));
