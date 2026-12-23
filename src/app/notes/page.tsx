import type { Metadata } from "next";
import Link from "next/link";
import { Meter } from "@/components/meter";
import { Compare } from "@/components/notes/compare";
import { Credits } from "@/components/notes/credits";
import { Tangent } from "@/components/notes/tangent";
import { PageIntro } from "@/components/page-intro";
import { MediaFigure } from "@/components/media-figure";
import { degree } from "@/content/degree";
import { courses, path, semester } from "@/content/notes";
import { slots } from "@/content/media";

export const metadata: Metadata = {
  title: "Field notes",
  description: "How the Artificial Intelligence degree at Fasilkom, Universitas Indonesia differs from computer science, with course reviews from the first cohort.",
};

export default function NotesPage() {
  return (
    <main id="content">
      <PageIntro
        title="Field notes"
        lead="What the AI degree at Universitas Indonesia teaches, how it differs from computer science, and reviews of each course from the first cohort."
      />

      <section data-notch="First idea" className="wrap grid gap-x-6 gap-y-8 pb-[var(--section)] md:grid-cols-12 md:items-center">
        <div className="md:col-span-4">
          <h2 data-reveal="rise" className="t-1">
            Every curve is a line, up close
          </h2>
          <p className="prose mt-5">
            This is the first idea in our calculus course. Drag the curve, then zoom in. The bend disappears and one number is
            left: the slope. Training a network means computing slopes like this one for every parameter.
          </p>
        </div>
        <div className="md:col-span-8">
          <Tangent />
        </div>
      </section>

      <section data-notch="The degree" className="wrap pb-[var(--section)]">
        <div className="grid gap-x-6 gap-y-6 pb-[clamp(28px,4vw,64px)] md:grid-cols-12 md:items-end">
          <h2 data-reveal="rise" className="t-1 md:col-span-7">
            {degree.title}
          </h2>
          <p className="prose md:col-span-5">{degree.lead}</p>
        </div>
        <Compare changes={degree.changes} />
      </section>

      <section data-notch="Credits" className="on-butter">
        <div className="wrap py-[clamp(64px,8vw,128px)]">
          <h2 data-reveal="rise" className="t-1 mb-[clamp(28px,4vw,56px)]">
            Where 144 credits go
          </h2>
          <Credits credits={degree.credits} />
          <h3 className="t-3 mt-[clamp(48px,6vw,96px)]">Five research labs</h3>
          <ul className="labs">
            {degree.labs.map((lab) => (
              <li key={lab.name}>
                <span className="t-2">{lab.name}</span> {lab.detail ? <span className="t-small quiet">{lab.detail}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-10 py-[var(--section)] md:grid-cols-12">
        <div className="md:col-span-5">
          <MediaFigure media={slots.vectors} sizes="(max-width: 768px) 92vw, 38vw" />
          <p className="quiet mt-6 max-w-[44ch]">{degree.aside}</p>
        </div>
        <dl className="rule border-t md:col-span-6 md:col-start-7 md:self-start">
          {degree.facts.map((fact) => (
            <div key={fact.name} className="rule grid gap-x-6 gap-y-1 border-b py-4 sm:grid-cols-[2fr_4fr]">
              <dt className="font-semibold">{fact.name}</dt> <dd>{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="wrap pb-[clamp(28px,4vw,56px)]">
        <h2 data-reveal="rise" className="t-1">
          Course reviews
        </h2>
        <p className="quiet mt-4 max-w-[56ch]">
          {semester.label}. {semester.credits} credits, {semester.majorCredits} of them in the four courses below. The ratings are
          my own.
        </p>
      </div>

      <section data-notch="Courses" className="wrap pb-[var(--section)]" aria-label="Courses">
        {courses.map((course) => (
          <article key={course.code} className="rule grid gap-x-6 gap-y-7 border-t py-[clamp(36px,4.5vw,72px)] md:grid-cols-12">
            <header className="md:col-span-5 md:self-start lg:sticky lg:top-24">
              <h3 data-reveal="rise" className="t-1">
                {course.name}
              </h3>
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
                <h4 className="t-3">What carries over</h4>
                <p className="prose mt-2">{course.transfers}</p>
              </div>
              <div>
                <h4 className="t-3">What to expect</h4>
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

      <section data-notch="How I got here" className="on-butter">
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
