import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Bars } from "@/components/bars";
import { Plate } from "@/components/plate";
import { projectBySlug, projects } from "@/content/projects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectBySlug.get((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.tagline,
    openGraph: { title: project.title, description: project.tagline, images: [project.media.poster] },
  };
}

export default async function WorkPage({ params }: Props) {
  const project = projectBySlug.get((await params).slug);
  if (!project) notFound();

  const next = projects[(projects.indexOf(project) + 1) % projects.length]!;
  const phones = project.figures.filter((f) => f.height > f.width);
  const screens = project.figures.filter((f) => f.height <= f.width);

  return (
    <main id="content">
      <div className="wrap grid gap-x-6 gap-y-8 pt-[calc(var(--header)+clamp(40px,7vw,112px))] pb-[clamp(32px,4.5vw,72px)] md:grid-cols-12 md:items-end">
        <h1 data-reveal="rise" className="t-hero md:col-span-12">
          {project.title}
        </h1>
        <p className="t-lead max-w-[34ch] md:col-span-5">{project.tagline}</p>
        {project.links.length > 0 ? (
          <ul className="flex flex-wrap gap-2 md:col-span-7 md:justify-end">
            {project.links.map((link, i) => (
              <li key={link.href}>
                <a href={link.href} className={`btn ${i === 0 ? "" : "btn-line"}`}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <figure>
        <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
          <div className="cover">
            <Plate media={project.media} sizes="100vw" priority className="h-full w-full" />
          </div>
        </ViewTransition>
        {project.media.origin === "generated" ? (
          <figcaption className="wrap t-small quiet mt-3">Studio clip generated with Google Flow</figcaption>
        ) : null}
      </figure>

      <section className="wrap grid gap-x-6 gap-y-10 py-[var(--section)] md:grid-cols-12">
        <div className="grid gap-5 md:col-span-7">
          {project.context.map((paragraph) => (
            <p key={paragraph} className="t-lead max-w-[56ch]">
              {paragraph}
            </p>
          ))}
        </div>
        <dl className="grid content-start gap-5 md:col-span-4 md:col-start-9">
          <Fact term="Role" text={project.role} />
          <Fact term="Status" text={project.status} />
          <Fact term="Built with" text={project.stack.join(", ")} />
        </dl>
      </section>

      <section className="on-butter">
        <div className="wrap py-[clamp(64px,8vw,128px)]">
          <h2 data-reveal="rise" className="t-1">
            Measured
          </h2>
          <dl className="mt-[clamp(32px,4vw,64px)] grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4">
            {project.proof.map((item) => (
              <div key={item.label} className="flex flex-col-reverse justify-end gap-2 border-t-2 border-ink pt-4">
                <dt className="leading-snug">
                  {item.label}
                  <span className="t-small quiet mt-1.5 block">{item.source}</span>
                </dt>
                <dd className="t-1">{item.value}</dd>
              </div>
            ))}
          </dl>
          {project.comparison ? (
            <div className="mt-16 max-w-3xl">
              <Bars data={project.comparison} />
            </div>
          ) : null}
        </div>
      </section>

      <section className="wrap py-[var(--section)]">
        <h2 data-reveal="rise" className="t-1">
          How it works
        </h2>
        <ol className="rule mt-[clamp(28px,3.5vw,56px)] border-t">
          {project.system.map((step) => (
            <li key={step.step} className="rule grid gap-x-6 gap-y-2 border-b py-6 md:grid-cols-12 md:items-baseline">
              <h3 className="t-2 md:col-span-4">{step.step}</h3>
              <p className="prose md:col-span-7 md:col-start-6">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {project.figures.length > 0 ? (
        <section className="wrap grid gap-14 pb-[var(--section)]" aria-label="Screens">
          {phones.length > 0 ? (
            <ul className="phones">
              {phones.map((figure) => (
                <li key={figure.src}>
                  <Figure {...figure} sizes="(max-width: 760px) 62vw, 23vw" />
                </li>
              ))}
            </ul>
          ) : null}
          {screens.map((figure, i) => (
            <div key={figure.src} className={i % 2 === 0 ? "md:w-5/6" : "md:ml-auto md:w-2/3"}>
              <Figure {...figure} sizes="(max-width: 768px) 92vw, 78vw" />
            </div>
          ))}
        </section>
      ) : null}

      <section className="on-ink">
        <div className="wrap grid gap-x-6 gap-y-12 py-[var(--section)] md:grid-cols-12">
          <div className="md:col-span-7">
            <h2 className="t-3">What I learned</h2>
            <p className="t-2 mt-4 max-w-[30ch] text-pretty">{project.lesson}</p>
          </div>
          <div className="grid content-start gap-8 md:col-span-4 md:col-start-9">
            <div>
              <h2 className="t-3">Known limits</h2>
              <p className="quiet mt-3 max-w-[48ch]">{project.limits}</p>
            </div>
            {project.team ? (
              <div>
                <h2 className="t-3">Team</h2>
                <p className="quiet mt-3 max-w-[48ch]">{project.team}</p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <Link href={`/work/${next.slug}`} className="next-work on-butter">
        <span className="next-work-media">
          <ViewTransition name={`cover-${next.slug}`} share="morph" default="none">
            <span className="absolute inset-0">
              <Image src={next.media.poster} alt="" fill sizes="(max-width: 899px) 100vw, 50vw" className="object-cover" />
            </span>
          </ViewTransition>
        </span>
        <span className="next-work-text">
          <span className="font-semibold">Next project</span>
          <span className="t-1 mt-2">{next.title}</span>
          <span className="t-lead mt-3 max-w-[32ch]">{next.tagline}</span>
        </span>
      </Link>
    </main>
  );
}

function Fact({ term, text }: { term: string; text: string }) {
  return (
    <div className="rule border-t pt-3">
      <dt className="font-semibold">{term}</dt>
      <dd className="quiet mt-0.5">{text}</dd>
    </div>
  );
}

function Figure(props: { src: string; alt: string; caption: string; width: number; height: number; sizes: string }) {
  const { caption, alt, ...image } = props;
  return (
    <figure>
      <div data-reveal="frame" className="overflow-hidden rounded-frame bg-ink/10">
        <Image {...image} alt={alt} className="h-auto w-full" />
      </div>
      <figcaption className="t-small quiet mt-3 max-w-[52ch]">{caption}</figcaption>
    </figure>
  );
}
