import Link from "next/link";
import type { CSSProperties } from "react";
import { Hero } from "@/components/hero/hero";
import { Kit } from "@/components/kit";
import { MatchReel } from "@/components/match-reel";
import { MediaFigure } from "@/components/media-figure";
import { Meter } from "@/components/meter";
import { Plate } from "@/components/plate";
import { ProjectPicker } from "@/components/project-picker";
import { TeaserPlayer } from "@/components/teaser-player";
import { about } from "@/content/about";
import { esports, finals } from "@/content/esports";
import { honors, leadership } from "@/content/honors";
import { languages, tools } from "@/content/kit";
import { slots } from "@/content/media";
import { courses } from "@/content/notes";
import { projectBySlug, projects } from "@/content/projects";
import { site } from "@/content/site";
import { mediaCredit } from "@/lib/media-credit";

const cards = projects.map((p) => ({
  slug: p.slug,
  title: p.title,
  kind: p.kind,
  poster: p.media.poster,
  video: p.media.video,
  alt: p.media.alt,
}));

const features = [
  { slug: "bahasa-dugong", ground: "on-blue" },
  { slug: "toolmate", ground: "on-ink" },
  { slug: "putaranfile", ground: "on-butter" },
].map(({ slug, ground }) => ({ project: projectBySlug.get(slug)!, ground }));

const others = projects
  .filter((p) => !features.some(({ project }) => project === p))
  .map(({ slug, title, kind, tagline, media }) => ({ slug, title, kind, tagline, media }));

const coverage = leadership.slice(0, 2);
const names = (level: "daily" | "learning") =>
  languages
    .filter((language) => language.level === level)
    .map((language) => language.name)
    .join(", ");

/** Stock never sits next to Evans’ own footage. The slot opens once the file is his. */
const ownReel = mediaCredit(slots.reel) ? null : slots.reel;

export default function Home() {
  return (
    <main id="content">
      <Hero cards={cards}>
        <div className="wrap hero-open">
          <h1 className="t-hero hero-title">
            <span>I build AI software</span> <span>and make films</span>
          </h1>
          <div className="hero-intro">
            <p className="t-lead">
              I’m Evans Kano, a first-cohort AI student at Universitas Indonesia, working on small models, native apps and
              video.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href="#work" className="btn">
                See the work
              </a>
              <a href={`mailto:${site.email}`} className="btn btn-line">
                Email me
              </a>
            </div>
          </div>
        </div>
      </Hero>

      <section id="about" className="wrap grid gap-x-6 gap-y-9 pt-[var(--section)] md:grid-cols-12">
        <h2 data-reveal="rise" className="t-1 md:col-span-10">
          {about.title}
        </h2>
        <MediaFigure
          media={slots.portrait}
          ratio="4 / 5"
          sizes="(max-width: 768px) 60vw, 23vw"
          className="w-3/5 md:col-span-3 md:w-auto"
        />
        <div className="md:col-span-7 md:col-start-6">
          <div className="grid gap-5">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph} className="t-lead">
                {paragraph}
              </p>
            ))}
          </div>
          <dl className="rule mt-10 border-t">
            {about.facts.map((fact) => (
              <div key={fact.name} className="rule grid gap-x-6 gap-y-0.5 border-b py-3.5 sm:grid-cols-[1fr_4fr]">
                <dt className="font-semibold">{fact.name}</dt>
                <dd>
                  {fact.detail}
                  {fact.link ? (
                    <>
                      {" "}
                      <Link href={fact.link.href} className="link font-semibold">
                        {fact.link.label}
                      </Link>
                    </>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="work" className="wrap py-[var(--section)]">
        <h2 data-reveal="rise" className="t-1 mb-[clamp(28px,4vw,64px)]">
          Selected work
        </h2>
        <div className="stack">
          {features.map(({ project, ground }, i) => (
            <article key={project.slug} className={`panel ${ground}`} style={{ "--i": i } as CSSProperties}>
              <Plate media={project.media} sizes="(max-width: 899px) 92vw, 58vw" className="panel-media" />
              <div className="panel-text">
                <div>
                  <h3 className="t-1">{project.title}</h3>
                  <p className="t-lead mt-4 max-w-[26ch]">{project.tagline}</p>
                </div>
                <div>
                  <dl className="grid grid-cols-2 gap-5">
                    {project.proof.slice(0, 2).map((item) => (
                      <div key={item.label} className="rule flex flex-col-reverse justify-end gap-1 border-t pt-3">
                        <dt className="t-small quiet">{item.label}</dt>
                        <dd className="t-2">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link
                    href={`/work/${project.slug}`}
                    className={`btn mt-7 ${ground === "on-butter" ? "" : "btn-butter"}`}
                  >
                    Read the case study<span className="sr-only">: {project.title}</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <h3 className="t-2 mt-[clamp(72px,9vw,140px)] mb-6">More projects</h3>
        <ProjectPicker items={others} />
      </section>

      <section id="camera" className="on-ink py-[var(--section)]">
        <div className="wrap grid gap-x-6 gap-y-6 pb-[clamp(32px,4.5vw,72px)] md:grid-cols-12 md:items-end">
          <h2 data-reveal="rise" className="t-1 md:col-span-7">
            Behind the camera
          </h2>
          <p className="prose md:col-span-5">
            I shoot on a Sony A7C II, grade in DaVinci Resolve and build titles in After Effects. When an edit needs a tool
            that doesn’t exist, I write it.{" "}
            <Link href="/work/peniruwarna" className="link">
              peniruwarna
            </Link>{" "}
            matches footage to a film still inside After Effects.
          </p>
        </div>

        <TeaserPlayer
          id="bYup-YE8e2g"
          title="Through The Clock, Artfest Kosayu 2025 teaser"
          poster={slots.teaser.poster}
          alt={slots.teaser.alt}
          caption="“Through The Clock”, the official teaser for Artfest Kosayu 2025. I edited it, and SMAK Kosayu published it in February 2025."
        />

        <div className="wrap mt-[clamp(56px,8vw,128px)] grid gap-x-6 gap-y-9 md:grid-cols-12">
          <MediaFigure
            media={slots.skyline}
            ratio="1446 / 808"
            sizes="(max-width: 768px) 92vw, 62vw"
            caption="Lujiazui from across the river, Shanghai, 2024"
            className="md:col-span-8"
          />
          <MediaFigure
            media={slots.bund}
            ratio="4 / 5"
            sizes="(max-width: 768px) 70vw, 30vw"
            caption="The Bund, Shanghai, 2024"
            className="ml-auto w-3/4 md:col-span-4 md:mt-[clamp(48px,8vw,128px)] md:ml-0 md:w-auto"
          />
          <MediaFigure
            media={projectBySlug.get("putaranfile")!.media}
            sizes="(max-width: 768px) 92vw, 46vw"
            caption="PutaranFile launch film, 42 seconds, animated in Remotion"
            className="md:col-span-7"
          />
          <div className="md:col-span-4 md:col-start-9 md:self-end">
            <h3 className="t-3">Event coverage</h3>
            <dl className="rule mt-4 border-t">
              {coverage.map((item) => (
                <div key={item.name} className="rule border-b py-4">
                  <dt className="font-semibold">{item.name}</dt>
                  <dd className="quiet">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          {ownReel ? <MediaFigure media={ownReel} sizes="92vw" className="md:col-span-12" /> : null}
        </div>
      </section>

      <section id="results" className="on-butter">
        <div className="wrap py-[clamp(64px,8vw,128px)]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 data-reveal="rise" className="t-1">
              Results so far
            </h2>
            <Link href="/honors" className="btn">
              See all honors
            </Link>
          </div>
          <ul className="mt-[clamp(32px,4vw,64px)] grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4">
            {honors
              .filter((honor) => honor.featured)
              .map((honor) => (
                <li key={honor.event} className="border-t-2 border-ink pt-4">
                  <p className="t-2">{honor.result}</p>
                  <p className="mt-3 font-semibold">{honor.event}</p>
                  <p className="t-small quiet mt-1">{honor.detail}</p>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section id="finals" className="on-ink">
        <div className="wrap py-[var(--section)]">
          <div className="grid gap-x-6 gap-y-6 pb-[clamp(32px,4.5vw,72px)] md:grid-cols-12 md:items-end">
            <h2 data-reveal="rise" className="t-1 md:col-span-7">
              {esports.title}
            </h2>
            <p className="prose md:col-span-5">{esports.lead}</p>
          </div>
          <MatchReel matches={finals} />
        </div>
      </section>

      <section id="kit" className="wrap pt-[var(--section)]">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-[clamp(24px,3vw,48px)]">
          <h2 data-reveal="rise" className="t-1">
            Tools I work with
          </h2>
          <Link href="/uses" className="link py-2 font-semibold">
            Why these tools
          </Link>
        </div>
        <Kit tools={tools} />
        <dl className="mt-[clamp(40px,5vw,80px)] grid gap-x-6 gap-y-7 md:grid-cols-2">
          <div className="rule border-t pt-4">
            <dt className="quiet">Daily languages</dt>
            <dd className="t-2 mt-1">{names("daily")}</dd>
          </div>
          <div className="rule border-t pt-4">
            <dt className="quiet">Learning</dt>
            <dd className="t-2 mt-1">{names("learning")}</dd>
          </div>
        </dl>
      </section>

      <section id="notes" className="wrap grid gap-x-6 gap-y-10 py-[var(--section)] md:grid-cols-12 md:items-end">
        <MediaFigure media={slots.vectors} sizes="(max-width: 768px) 92vw, 54vw" className="md:col-span-7" />
        <div className="md:col-span-5 lg:col-span-4 lg:col-start-9">
          <h2 data-reveal="rise" className="t-1">
            Notes from the first cohort
          </h2>
          <p className="prose mt-5">
            The AI degree at Fasilkom UI is new, so there are no earlier notes to borrow. I review each course: what it
            covers, what it demands and what carries over to real projects.
          </p>
          <Link href="/notes" className="btn mt-7">
            Read the notes
          </Link>
        </div>
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 md:col-span-12 xl:grid-cols-4">
          {courses.map((course) => (
            <li key={course.code} className="rule border-t pt-4">
              <h3 className="t-3">{course.name}</h3>
              <div className="mt-3 grid gap-1">
                <Meter label="Difficulty" value={course.difficulty} />
                <Meter label="Workload" value={course.workload} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
