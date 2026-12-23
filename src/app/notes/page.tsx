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
        lead="Course reviews from the first cohort of the AI degree at Universitas Indonesia: what each one covers, what it demands and what carries over."
      />

      <section className="wrap grid gap-x-6 gap-y-8 pb-[var(--section)] md:grid-cols-12 md:items-end">
        <MediaFigure media={slots.vectors} sizes="(max-width: 768px) 92vw, 62vw" className="md:col-span-8" />
        <div className="md:col-span-4">
          <h2 className="t-3">{semester.label}</h2>
          <p className="quiet mt-3 max-w-[40ch]">
            {semester.credits} credits, {semester.majorCredits} of them in the four courses below. The curriculum guide counts
            one credit as 45 hours of work, which makes 900 hours for the semester. The ratings are my own.
          </p>
        </div>
      </section>

      <section className="wrap pb-[var(--section)]" aria-label="Courses">
        {courses.map((course) => (
          <article key={course.code} className="rule grid gap-x-6 gap-y-7 border-t py-[clamp(36px,4.5vw,72px)] md:grid-cols-12">
            <header className="md:col-span-5 md:self-start lg:sticky lg:top-24">
              <h2 data-reveal="rise" className="t-1">
                {course.name}
              </h2>
              <p className="quiet mt-3">
                {course.localName}, {course.credits} credits
              </p>
              <div className="mt-5 grid gap-1">
                <Meter label="Difficulty" value={course.difficulty} />
                <Meter label="Workload" value={course.workload} />
              </div>
            </header>
            <div className="grid gap-7 md:col-span-6 md:col-start-7">
              <p className="t-lead">{course.covers}</p>
              <div>
                <h3 className="t-3">What carries over</h3>
                <p className="prose mt-2">{course.transfers}</p>
              </div>
              <div>
                <h3 className="t-3">What to expect</h3>
                <p className="prose mt-2">{course.honest}</p>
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

      <section className="on-butter">
        <div className="wrap py-[clamp(64px,8vw,128px)]">
          <h2 data-reveal="rise" className="t-1">
            How I got here
          </h2>
          <ol className="path mt-[clamp(32px,4vw,64px)]">
            {path.map((stop) => (
              <li key={stop.when} className="border-t-2 border-ink pt-4">
                <p className="t-small">{stop.when}</p>
                <h3 className="t-2 mt-2">{stop.title}</h3>
                <p className="quiet mt-3 max-w-[44ch]">{stop.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
