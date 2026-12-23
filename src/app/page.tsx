import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/hero/hero";
import { Kit } from "@/components/kit";
import { Meter } from "@/components/meter";
import { MediaFigure } from "@/components/media-figure";
import { Plate } from "@/components/plate";
import { ProjectIndex } from "@/components/project-index";
import { SceneRail } from "@/components/scene-rail";
import { SiteHeader } from "@/components/site-header";
import { about } from "@/content/about";
import { honors } from "@/content/honors";
import { languages, tools } from "@/content/kit";
import { slots } from "@/content/media";
import { courses } from "@/content/notes";
import { projectBySlug, projects } from "@/content/projects";

const cards = projects.map((p) => ({
  slug: p.slug,
  title: p.title,
  kind: p.kind,
  poster: p.media.poster,
  video: p.media.video,
  alt: p.media.alt,
}));

const features = ["bahasa-dugong", "toolmate", "putaranfile"].map((slug) => projectBySlug.get(slug)!);
const index = projects
  .filter((p) => !features.includes(p))
  .map(({ slug, title, tagline, media }) => ({ slug, title, tagline, media }));

const scenes = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "camera", label: "Camera" },
  { id: "scoreboard", label: "Scoreboard" },
  { id: "kit", label: "Kit" },
  { id: "notes", label: "Notes" },
  { id: "contact", label: "Contact" },
];

const film = [
  { name: "Remotion", detail: "The PutaranFile promo is 42 seconds of React, rendered at 60 fps.", href: "/work/putaranfile" },
  { name: "After Effects", detail: "peniruwarna lifts the colours off a film still and lays them over your footage.", href: "/work/peniruwarna" },
  { name: "Event documentation", detail: "OH Fasilkom UI now, Artfest Kosayu and orientation week before that.", href: "/honors" },
];

export default function Home() {
  return (
    <main id="content">
      <Hero cards={cards}>
        <SiteHeader />
        <div className="wrap hero-open">
          <h1 className="display hero-title" aria-label="I train models and pull focus">
            <span className="hero-line" aria-hidden="true">
              <span>I train</span> <span>models</span>
            </span>
            <span className="hero-line" aria-hidden="true">
              <span>and pull</span> <span>focus</span>
            </span>
          </h1>
          <div className="hero-intro">
            <p className="text-lg leading-snug md:text-xl">
              I’m Evans Kano, a first-year AI student at Universitas Indonesia. The software runs on your own device, and
              the video is shot and cut by the same person.
            </p>
            <p className="hero-scroll mt-4 text-butter">Scroll to roll</p>
          </div>
        </div>
      </Hero>

      <section id="about" className="wrap grid gap-x-6 gap-y-10 pt-[var(--section)] md:grid-cols-12">
        <MediaFigure
          media={slots.portrait}
          ratio="4 / 5"
          sizes="(max-width: 768px) 70vw, 30vw"
          className="w-[70%] sm:w-1/2 md:col-span-4 md:w-auto"
        />
        <div className="md:col-span-7 md:col-start-6">
          <h2 data-reveal="wide" className="display text-[clamp(2.4rem,5vw,5rem)]">
            {about.title}
          </h2>
          <div className="prose-serif mt-7 grid gap-4">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <dl className="mt-9 border-t border-deep/25">
            {about.facts.map((fact) => (
              <div key={fact.name} className="grid gap-x-6 gap-y-0.5 border-b border-deep/25 py-3.5 sm:grid-cols-[1fr_3fr]">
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

      <section id="work" className="wrap scroll-mt-0 py-[var(--section)]">
        <h2 data-reveal="wide" className="display text-[clamp(2.6rem,6.4vw,6.5rem)]">
          Three I’d show first
        </h2>

        <div className="mt-[clamp(40px,6vw,96px)] grid gap-y-[clamp(72px,9vw,140px)]">
          {features.map((project, i) => (
            <article key={project.slug} className="grid items-end gap-x-6 gap-y-7 md:grid-cols-12">
              <div
                data-reveal="frame"
                className={i === 1 ? "md:order-2 md:col-span-7 md:col-start-6" : i === 0 ? "md:col-span-8" : "md:col-span-7"}
              >
                <Plate media={project.media} sizes="(max-width: 768px) 92vw, 64vw" />
              </div>
              <div className={i === 1 ? "md:order-1 md:col-span-4" : i === 0 ? "md:col-span-4" : "md:col-span-4 md:col-start-9"}>
                <h3 className="display text-[clamp(1.9rem,3vw,2.9rem)]">
                  <Link href={`/work/${project.slug}`} className="nav-link">
                    {project.title}
                  </Link>
                </h3>
                <p className="mt-3 max-w-[34ch] text-lg leading-snug">{project.tagline}</p>
                <dl className="mt-6 grid grid-cols-2 gap-5 border-t border-deep/25 pt-5">
                  {project.proof.slice(0, 2).map((item) => (
                    <div key={item.label} className="flex flex-col-reverse justify-end gap-1">
                      <dt className="text-[0.9375rem] leading-snug opacity-85">{item.label}</dt>
                      <dd className="text-3xl font-semibold tabular-nums [font-stretch:112%]">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>

        <h3 className="mt-[clamp(80px,10vw,150px)] text-xl font-semibold">Five more</h3>
        <ProjectIndex items={index} />
      </section>

      <section id="camera" className="on-backdrop">
        <div className="wrap grid gap-x-6 gap-y-10 py-[var(--section)] md:grid-cols-12">
          <h2 data-reveal="wide" className="display text-[clamp(2.6rem,6.4vw,6.5rem)] md:col-span-12">
            Behind the camera
          </h2>
          <MediaFigure media={slots.lens} sizes="(max-width: 768px) 92vw, 56vw" className="md:col-span-7" />
          <div className="md:col-span-4 md:col-start-9 md:self-end">
            <p className="prose-serif">
              An anamorphic lens squeezes the picture, and someone stretches it back afterwards. Both halves of that job
              happen here: a Sony A7C II for the first, DaVinci Resolve for the second, and a homemade tool when the edit
              asks for something neither of them does.
            </p>
            <ul className="mt-8 grid gap-5 border-t border-paper/35 pt-6">
              {film.map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="nav-link inline-block py-1 font-semibold">
                    {item.name}
                  </Link>
                  <p className="leading-snug opacity-90">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>
          <figure className="md:col-span-12">
            <a
              href="https://www.youtube.com/watch?v=bYup-YE8e2g"
              target="_blank"
              rel="noopener noreferrer"
              className="teaser"
              data-reveal="frame"
            >
              <Image src={slots.teaser.poster} alt={slots.teaser.alt} fill sizes="(max-width: 1560px) 92vw, 1430px" className="object-cover" />
              <span className="finder" />
              <span className="btn btn-butter relative">
                Watch the teaser, 1:38<span className="sr-only"> (YouTube, new tab)</span>
              </span>
            </a>
            <figcaption className="mt-3 max-w-[70ch] text-[0.9375rem] leading-snug opacity-85">
              “Through The Clock”, the official teaser for Artfest Kosayu 2025. My edit: a foggy forest, a pocket watch that
              glitches, then the stage. Published by SMAK Kosayu in February 2025.
            </figcaption>
          </figure>
          <div className="strip md:col-span-12">
            <MediaFigure media={slots.bund} ratio="1272 / 952" sizes="(max-width: 768px) 92vw, 30vw" caption="The Bund, Shanghai, 2024" />
            <MediaFigure media={slots.skyline} ratio="1446 / 808" sizes="(max-width: 768px) 92vw, 40vw" caption="Lujiazui from across the river, 2024" />
            <MediaFigure media={slots.reel} sizes="(max-width: 768px) 92vw, 34vw" />
          </div>
        </div>
      </section>

      <section id="scoreboard" className="bg-butter text-deep">
        <div className="wrap py-[clamp(64px,8vw,120px)]">
          <h2 data-reveal="wide" className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">
            On the scoreboard
          </h2>
          <ul className="mt-9 border-t border-deep/40">
            {honors
              .filter((h) => h.featured)
              .map((honor) => (
                <li key={honor.event} className="grid gap-x-6 gap-y-1 border-b border-deep/40 py-5 md:grid-cols-12 md:items-baseline">
                  <span className="text-2xl font-semibold [font-stretch:112%] md:col-span-5 md:text-3xl">{honor.result}</span>
                  <span className="font-semibold md:col-span-4">
                    {honor.event}
                    {honor.host ? <span className="font-normal">, {honor.host}</span> : null}
                  </span>
                  <span className="md:col-span-3">{honor.detail}</span>
                </li>
              ))}
            <li className="grid gap-x-6 gap-y-1 border-b border-deep/40 py-5 md:grid-cols-12 md:items-baseline">
              <span className="text-2xl font-semibold [font-stretch:112%] md:col-span-5 md:text-3xl">1st place</span>
              <span className="font-semibold md:col-span-4">
                Stivofest 2025<span className="font-normal">, Universitas Brawijaya</span>
              </span>
              <span className="md:col-span-3">
                Out of 32 teams. Mobile Legends, and yes, it counts.{" "}
                <Link href="/honors#esports" className="link font-semibold">
                  How that happened
                </Link>
              </span>
            </li>
          </ul>
          <Link href="/honors" className="btn mt-9">
            See the proof
          </Link>
        </div>
      </section>

      <section id="kit" className="on-black">
        <div className="wrap py-[var(--section)]">
          <h2 data-reveal="wide" className="display mb-[clamp(32px,4vw,64px)] text-[clamp(2.6rem,6.4vw,6.5rem)]">
            What’s in the kit
          </h2>
          <Kit tools={tools} languages={languages} />
        </div>
      </section>

      <section id="notes">
        <div className="wrap grid gap-x-6 gap-y-12 py-[var(--section)] md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 data-reveal="wide" className="display text-[clamp(2.6rem,5.2vw,5.4rem)]">
              Notes from the first class
            </h2>
            <p className="prose-serif mt-6 max-w-[38ch]">
              The AI degree at Fasilkom UI is new, so there’s no senior to ask which course will hurt. The next class gets
              these.
            </p>
            <Link href="/notes" className="btn mt-8">
              Read the notes
            </Link>
          </div>
          <ul className="md:col-span-6 md:col-start-7">
            {courses.map((course) => (
              <li key={course.code} className="border-t border-deep/25 py-6 last:border-b">
                <h3 className="text-2xl font-semibold [font-stretch:112%]">{course.name}</h3>
                <div className="mt-4 grid gap-2 lg:grid-cols-2">
                  <Meter label="Difficulty" value={course.difficulty} />
                  <Meter label="Workload" value={course.workload} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SceneRail scenes={scenes} />
    </main>
  );
}
