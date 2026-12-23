import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bars } from "@/components/bars";
import { Plate } from "@/components/plate";
import { SiteHeader } from "@/components/site-header";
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
      <div className="on-backdrop">
        <SiteHeader />
        <div className="wrap grid gap-x-6 gap-y-10 pt-[clamp(40px,6vw,96px)] pb-[clamp(150px,24vw,380px)] md:grid-cols-12">
          <div className="md:col-span-12">
            <h1 data-reveal="wide" className="display text-[clamp(2.7rem,8vw,8.25rem)] break-words">
              {project.title}
            </h1>
            <p className="mt-6 max-w-[34ch] text-[clamp(1.3rem,2vw,1.75rem)] leading-snug">{project.tagline}</p>
          </div>
          <dl className="grid gap-x-6 gap-y-5 border-t border-paper/35 pt-6 sm:grid-cols-3 md:col-span-9">
            <Fact term="Role" text={project.role} />
            <Fact term="Status" text={project.status} />
            <Fact term="Built with" text={project.stack.join(", ")} />
          </dl>
        </div>
      </div>

      <div className="wrap -mt-[clamp(110px,20vw,320px)]">
        <div data-reveal="frame">
          <Plate media={project.media} sizes="(max-width: 1560px) 92vw, 1430px" priority />
        </div>
        {project.media.origin === "generated" ? (
          <p className="mt-3 text-[0.9375rem] opacity-80">Studio clip generated with Google Flow.</p>
        ) : null}
      </div>

      <section className="wrap grid gap-x-6 gap-y-10 py-[var(--section)] md:grid-cols-12">
        <div className="prose-serif grid gap-5 md:col-span-7">
          {project.context.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {project.links.length > 0 ? (
          <ul className="flex flex-wrap content-start gap-3 md:col-span-4 md:col-start-9 md:justify-end">
            {project.links.map((link, i) => (
              <li key={link.href}>
                <a href={link.href} className={`btn ${i === 0 ? "" : "btn-line hover:text-paper"}`}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="wrap pb-[var(--section)]">
        <h2 data-reveal="wide" className="display text-[clamp(2rem,4.4vw,4.25rem)]">
          How it works
        </h2>
        <ol className="mt-9 border-t border-deep/25">
          {project.system.map((step) => (
            <li key={step.step} className="grid gap-x-6 gap-y-2 border-b border-deep/25 py-6 md:grid-cols-12 md:items-baseline">
              <h3 className="text-2xl font-semibold [font-stretch:112%] md:col-span-4 md:text-3xl">{step.step}</h3>
              <p className="max-w-[58ch] md:col-span-7 md:col-start-6">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {project.figures.length > 0 ? (
        <section className="wrap grid gap-14 pb-[var(--section)]" aria-label="Screens">
          {phones.length > 0 ? (
            <ul className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {phones.map((figure) => (
                <li key={figure.src}>
                  <Figure {...figure} sizes="(max-width: 1024px) 46vw, 23vw" />
                </li>
              ))}
            </ul>
          ) : null}
          {screens.map((figure, i) => (
            <div key={figure.src} className={i % 2 === 0 ? "md:w-3/4" : "md:ml-auto md:w-3/5"}>
              <Figure {...figure} sizes="(max-width: 768px) 92vw, 70vw" />
            </div>
          ))}
        </section>
      ) : null}

      <section className="bg-butter">
        <div className="wrap py-[clamp(64px,8vw,128px)]">
          <h2 data-reveal="wide" className="display text-[clamp(2rem,4.4vw,4.25rem)]">
            Measured
          </h2>
          <dl className="mt-10 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {project.proof.map((item) => (
              <div key={item.label} className="flex flex-col-reverse justify-end gap-2 border-t border-deep/40 pt-4">
                <dt className="leading-snug">
                  {item.label}
                  <span className="mt-1.5 block text-[0.875rem] opacity-75">{item.source}</span>
                </dt>
                <dd className="text-[clamp(2.1rem,3.4vw,3.25rem)] leading-none font-semibold tabular-nums [font-stretch:118%]">
                  {item.value}
                </dd>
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

      <section className="wrap grid gap-x-6 gap-y-14 py-[var(--section)] md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="text-xl font-semibold">What stuck with me</h2>
          <p className="mt-4 max-w-[36ch] font-serif text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.3] text-pretty">
            {project.lesson}
          </p>
        </div>
        <div className="grid content-start gap-9 md:col-span-4 md:col-start-9">
          <div>
            <h2 className="text-xl font-semibold">Still rough</h2>
            <p className="mt-3 max-w-[48ch]">{project.limits}</p>
          </div>
          {project.team ? (
            <div>
              <h2 className="text-xl font-semibold">Team</h2>
              <p className="mt-3 max-w-[48ch]">{project.team}</p>
            </div>
          ) : null}
        </div>
      </section>

      <Link href={`/work/${next.slug}`} className="next-work group">
        <span className="wrap flex flex-wrap items-center justify-between gap-6 border-t border-deep/25 py-8">
          <span>
            <span className="block">Next project</span>
            <span className="display mt-1 block text-[clamp(1.9rem,4.4vw,4.25rem)]">{next.title}</span>
          </span>
          <span className="relative block aspect-[1144/720] w-40 overflow-hidden rounded-frame md:w-56">
            <Image src={next.media.poster} alt="" fill sizes="224px" className="object-cover" />
          </span>
        </span>
      </Link>
    </main>
  );
}

function Fact({ term, text }: { term: string; text: string }) {
  return (
    <div>
      <dt className="font-semibold">{term}</dt>
      <dd className="mt-1 leading-snug opacity-90">{text}</dd>
    </div>
  );
}

function Figure(props: { src: string; alt: string; caption: string; width: number; height: number; sizes: string }) {
  const { caption, alt, ...image } = props;
  return (
    <figure>
      <div data-reveal="frame" className="overflow-hidden rounded-frame bg-deep/10">
        <Image {...image} alt={alt} className="h-auto w-full" />
      </div>
      <figcaption className="mt-3 max-w-[52ch] text-[0.9375rem] leading-snug">{caption}</figcaption>
    </figure>
  );
}
