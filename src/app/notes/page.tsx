import type { Metadata } from "next";
import Link from "next/link";
import { Meter } from "@/components/meter";
import { PageIntro } from "@/components/page-intro";
import { MediaFigure } from "@/components/media-figure";
import { courses, path, semester } from "@/content/notes";
import { slots } from "@/content/media";

export const metadata: Metadata = {
  title: "Field notes",
  description: "Course reviews from the first cohort of the Artificial Intelligence degree at Fasilkom, Universitas Indonesia.",
};

export default function NotesPage() {
  return (
    <main id="content">
      <PageIntro
        title="Field notes"
        lead="Universitas Indonesia’s AI degree took its first students in 2026, and I’m one of them. There’s no survival guide from last year, so here’s mine: what each course covers, what it costs you, and what comes back when you build something."
      />

      <section className="wrap grid gap-x-6 gap-y-8 py-[var(--section)] md:grid-cols-12 md:items-end">
        <MediaFigure media={slots.vectors} sizes="(max-width: 768px) 92vw, 56vw" className="md:col-span-7" />
        <div className="md:col-span-4 md:col-start-9">
          <p className="text-xl font-semibold">{semester.label}</p>
          <p className="mt-3 max-w-[40ch]">
            {semester.credits} credits, {semester.majorCredits} of them in the four courses below. The curriculum
            guide counts one credit as 45 hours of work, so the plan is 900 hours before anyone opens a competition page.
          </p>
          <p className="mt-3 max-w-[40ch]">The ratings are mine, after one semester. Ask me again in 2030.</p>
        </div>
      </section>

      <section className="wrap pb-[var(--section)]" aria-label="Courses">
        {courses.map((course) => (
          <article key={course.code} className="grid gap-x-6 gap-y-8 border-t border-deep/25 py-[clamp(40px,5vw,72px)] md:grid-cols-12">
            <header className="md:col-span-5">
              <h2 data-reveal="wide" className="display text-[clamp(2rem,3.5vw,3.4rem)]">
                {course.name}
              </h2>
              <p className="mt-3">
                {course.localName}, {course.credits} credits
              </p>
              <div className="mt-6 grid gap-2">
                <Meter label="Difficulty" value={course.difficulty} />
                <Meter label="Workload" value={course.workload} />
              </div>
            </header>
            <div className="grid gap-7 md:col-span-6 md:col-start-7">
              <p className="prose-serif">{course.covers}</p>
              <div>
                <h3 className="text-lg font-semibold">What actually transfers</h3>
                <p className="prose-serif mt-2">{course.transfers}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Honestly</h3>
                <p className="prose-serif mt-2">{course.honest}</p>
              </div>
              {course.evidence ? (
                <p>
                  {course.evidence.text}{" "}
                  <Link href={course.evidence.href} className="link font-semibold">
                    {course.evidence.label}
                  </Link>
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </section>

      <section className="bg-butter">
        <div className="wrap py-[var(--section)]">
          <h2 data-reveal="wide" className="display text-[clamp(2.2rem,5.4vw,5.4rem)]">
            From lanyards to PyTorch
          </h2>
          <ol className="mt-12 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {path.map((stop) => (
              <li key={stop.when} className="border-t-2 border-deep pt-4">
                <p>{stop.when}</p>
                <h3 className="mt-2 text-2xl leading-tight font-semibold [font-stretch:112%]">{stop.title}</h3>
                <p className="mt-3 max-w-[44ch]">{stop.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
