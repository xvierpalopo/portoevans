import { existsSync } from "node:fs";
import path from "node:path";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CutRoom } from "@/components/cut-room";
import { Hero } from "@/components/hero/hero";
import { Kit } from "@/components/kit";
import { MatchReel } from "@/components/match-reel";
import { MediaFigure } from "@/components/media-figure";
import { Compare } from "@/components/notes/compare";
import { Plate } from "@/components/plate";
import { ProjectPicker } from "@/components/project-picker";
import { Stories } from "@/components/stories";
import { Grade } from "@/components/try/grade";
import { Ring } from "@/components/try/ring";
import { Sing } from "@/components/try/sing";
import { about } from "@/content/about";
import { degree } from "@/content/degree";
import { grade, phrases, toolmateSteps } from "@/content/demos";
import { edit } from "@/content/edit";
import { esports, finals } from "@/content/esports";
import { honors, leadership } from "@/content/honors";
import { languages, tools } from "@/content/kit";
import { slots } from "@/content/media";
import { projectBySlug, projects } from "@/content/projects";
import { site } from "@/content/site";
import { story } from "@/content/story";
import { mediaCredit } from "@/lib/media-credit";
import { watchUrl } from "@/lib/youtube";

const TEASER = "bYup-YE8e2g";

const cards = projects.map((p) => ({
  slug: p.slug,
  title: p.title,
  kind: p.kind,
  poster: p.media.poster,
  /** The drum draws small textures, so it borrows the resized file. */
  thumb: getImageProps({ src: p.media.poster, alt: "", width: 640, height: 402 }).props.src,
  video: p.media.video,
  alt: p.media.alt,
}));

/** Three projects you can use before you read about them. */
const features: { slug: string; ground: string; hint: string; demo: ReactNode }[] = [
  { slug: "putaranfile", ground: "on-butter", hint: "The cut-out was made beforehand. The other four run in your browser.", demo: <Ring /> },
  { slug: "bahasa-dugong", ground: "on-blue", hint: "Slide along the line. Lines and spellings come from the model’s test set.", demo: <Sing phrases={phrases} /> },
  {
    slug: "toolmate",
    ground: "on-ink",
    hint: "Tap through the booking. Hold to stop.",
    demo: <Stories frames={toolmateSteps} label="ToolMate, step by step" ratio="420 / 909" className="stories-phone" />,
  },
];

const others = projects
  .filter((p) => !features.some(({ slug }) => slug === p.slug))
  .map(({ slug, title, kind, tagline, media }) => ({ slug, title, kind, tagline, media }));

const coverage = leadership.slice(0, 2);
const names = (level: "daily" | "learning") =>
  languages
    .filter((language) => language.level === level)
    .map((language) => language.name)
    .join(", ");

/** Stock never sits next to Evans’ own footage. The slot opens once the file is his. */
const ownReel = mediaCredit(slots.reel) ? null : slots.reel;
/** The champions photo appears as soon as the file is in the repository. */
const spartan = existsSync(path.join(process.cwd(), "public", slots.spartan.poster)) ? slots.spartan : null;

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
                Try the work
              </a>{" "}
              <a href={`mailto:${site.email}`} className="btn btn-line">
                Email me
              </a>
            </div>
          </div>
        </div>
      </Hero>

      <section id="about" data-notch="About" className="wrap grid gap-x-6 gap-y-9 pt-[var(--section)] md:grid-cols-12">
        <h2 data-reveal="rise" className="t-1 md:col-span-10">
          {about.title}
        </h2>
        <div className="portrait on-butter md:col-span-4 lg:col-span-3">
          <Image src="/assets/demo/portrait-cut.webp" alt={slots.portrait.alt} width={800} height={1000} sizes="280px" />
        </div>
        <div className="md:col-span-8 lg:col-span-7 lg:col-start-6">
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
                <dd>{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="work" data-notch="Work" className="wrap py-[var(--section)]">
        <h2 data-reveal="rise" className="t-1 mb-[clamp(28px,4vw,64px)]">
          Try the work
        </h2>
        <div className="stack">
          {features.map(({ slug, ground, hint, demo }, i) => {
            const project = projectBySlug.get(slug)!;
            return (
              <article key={slug} className={`panel ${ground}`} style={{ "--i": i } as CSSProperties}>
                <div className="panel-demo">{demo}</div>
                <div className="panel-text">
                  <div>
                    <h3 className="t-1">{project.title}</h3>
                    <p className="t-lead mt-4 max-w-[26ch]">{project.tagline}</p>
                    <p className="t-small quiet mt-4 max-w-[36ch]">{hint}</p>
                  </div>
                  <div>
                    <dl className="grid grid-cols-2 gap-5">
                      {project.proof.slice(0, 2).map((item) => (
                        <div key={item.label} className="rule flex flex-col-reverse justify-end gap-1 border-t pt-3">
                          <dt className="t-small quiet">{item.label}</dt> <dd className="t-2">{item.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <Link href={`/work/${slug}`} className={`btn mt-7 ${ground === "on-butter" ? "" : "btn-butter"}`}>
                      Read the case study<span className="sr-only">: {project.title}</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <h3 className="t-2 mt-[clamp(72px,9vw,140px)] mb-6">More projects</h3>
        <ProjectPicker items={others} />
      </section>

      <section id="camera" data-notch="Film" data-lights="down" className="on-ink py-[var(--section)]">
        <div className="wrap grid gap-x-6 gap-y-6 pb-[clamp(32px,4.5vw,72px)] md:grid-cols-12 md:items-end">
          <h2 data-reveal="rise" className="t-1 md:col-span-7">
            Behind the camera
          </h2>
          <p className="prose md:col-span-5">
            I shoot on a Sony A7C II, grade in DaVinci Resolve and build titles in After Effects. When an edit needs a tool
            that doesn’t exist, I write it.
          </p>
        </div>

        <figure>
          <Plate media={slots.teaser} sizes="100vw" className="film" />
          <figcaption className="wrap mt-5 grid gap-x-6 gap-y-5 md:grid-cols-12 md:items-start">
            <span className="quiet max-w-[56ch] md:col-span-8">
              From “Through The Clock”, the official teaser for Artfest Kosayu 2025. I edited it, and SMAK Kosayu published it
              in February 2025.
            </span>
            <a href={watchUrl(TEASER)} target="_blank" rel="noopener" className="btn btn-butter md:col-span-4 md:justify-self-end">
              Watch it in full, with sound<span className="sr-only"> (YouTube, new tab)</span>
            </a>
          </figcaption>
        </figure>

        <div className="wrap mt-[clamp(72px,9vw,144px)]">
          <div className="grid gap-x-6 gap-y-4 pb-[clamp(24px,3vw,48px)] md:grid-cols-12 md:items-end">
            <h3 data-reveal="rise" className="t-2 md:col-span-7">
              Borrow another film’s colour
            </h3>
            <p className="quiet max-w-[52ch] md:col-span-5">
              My photo of Shanghai, matched live to a frame of your choice. The real tool,{" "}
              <Link href="/work/peniruwarna" className="link">
                peniruwarna
              </Link>
              , does this in After Effects with layers you can edit.
            </p>
          </div>
          <Grade {...grade} />
        </div>

        <div className="wrap mt-[clamp(72px,9vw,144px)] grid gap-x-6 gap-y-14 md:grid-cols-12">
          <div className="md:col-span-8">
            <CutRoom {...edit}>
              <h3 data-reveal="rise" className="t-2">
                Cut on the beat
              </h3>
              <p className="quiet mt-3 max-w-[48ch]">
                A rhythm edit of a Mobile Legends match, silent here. Drag the strip: the bars are the track’s loudness and the
                dots are its kicks.
              </p>
            </CutRoom>
          </div>
          <div className="grid content-start gap-10 md:col-span-3 md:col-start-10">
            <MediaFigure
              media={slots.rehearsal}
              ratio="9 / 16"
              sizes="(max-width: 768px) 92vw, 23vw"
              caption="Stage graphics for Artfest, finished in the hall during rehearsals, 22 April 2025"
            />
            <div>
              <h3 className="t-3">Event coverage</h3>
              <dl className="rule mt-4 border-t">
                {coverage.map((item) => (
                  <div key={item.name} className="rule border-b py-4">
                    <dt className="font-semibold">{item.name}</dt> <dd className="quiet">{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          {ownReel ? <MediaFigure media={ownReel} sizes="92vw" className="md:col-span-12" /> : null}
        </div>
      </section>

      <section id="results" data-notch="Results" className="on-butter">
        <div className="wrap py-[clamp(64px,8vw,128px)]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 data-reveal="rise" className="t-1">
              Results so far
            </h2>{" "}
            <Link href="/honors" className="btn">
              See all honors
            </Link>
          </div>{" "}
          <ul className="mt-[clamp(32px,4vw,64px)] grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4">
            {honors
              .filter((honor) => honor.featured)
              .map((honor) => (
                <li key={honor.event} className="border-t-2 border-ink pt-4">
                  <p className="t-2">{honor.result}</p> <p className="mt-3 font-semibold">{honor.event}</p>{" "}
                  <p className="t-small quiet mt-1">{honor.detail}</p>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section id="finals" data-notch="Finals" data-lights="down" className="on-ink">
        <div className="wrap py-[var(--section)]">
          <div className="grid gap-x-6 gap-y-6 pb-[clamp(32px,4.5vw,72px)] md:grid-cols-12 md:items-end">
            <h2 data-reveal="rise" className="t-1 md:col-span-7">
              {esports.title}
            </h2>
            <p className="prose md:col-span-5">{esports.lead}</p>
          </div>
          <MatchReel matches={finals} />
          {spartan ? (
            <MediaFigure
              media={spartan}
              ratio="3 / 2"
              sizes="(max-width: 768px) 92vw, 62vw"
              caption="With Team Spartan after the 2025 final"
              className="mt-[clamp(40px,5vw,80px)] md:w-2/3"
            />
          ) : null}
        </div>
      </section>

      <section id="story" data-notch="The exam" className="wrap grid gap-x-6 gap-y-10 py-[var(--section)] md:grid-cols-12 md:items-center">
        <div className="md:col-span-6">
          <h2 data-reveal="rise" className="t-1">
            {story.title}
          </h2>
          <div className="mt-6 grid gap-5">
            {story.paragraphs.map((paragraph) => (
              <p key={paragraph} className="prose">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
        <Stories frames={story.frames} label="Clips from the exam year" ratio="9 / 16" className="md:col-span-5 md:col-start-8" />
      </section>

      <section id="degree" data-notch="The degree" className="wrap pb-[var(--section)]">
        <div className="grid gap-x-6 gap-y-6 pb-[clamp(28px,4vw,64px)] md:grid-cols-12 md:items-end">
          <h2 data-reveal="rise" className="t-1 md:col-span-7">
            {degree.title}
          </h2>
          <p className="prose md:col-span-5">{degree.lead}</p>
        </div>
        <Compare changes={degree.changes.slice(0, 4)} />
        <Link href="/notes" className="btn mt-8">
          Read the course notes
        </Link>
      </section>

      <section id="kit" data-notch="Tools" className="wrap pb-[var(--section)]">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-[clamp(24px,3vw,48px)]">
          <h2 data-reveal="rise" className="t-1">
            Tools I work with
          </h2>{" "}
          <Link href="/uses" className="link py-2 font-semibold">
            Why these tools
          </Link>
        </div>
        <Kit tools={tools} />
        <dl className="mt-[clamp(40px,5vw,80px)] grid gap-x-6 gap-y-7 md:grid-cols-2">
          <div className="rule border-t pt-4">
            <dt className="quiet">Daily languages</dt> <dd className="t-2 mt-1">{names("daily")}</dd>
          </div>
          <div className="rule border-t pt-4">
            <dt className="quiet">Learning</dt> <dd className="t-2 mt-1">{names("learning")}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
