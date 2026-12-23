import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bars } from "@/components/bars";
import { MediaFigure } from "@/components/media-figure";
import { PageIntro } from "@/components/page-intro";
import { finals } from "@/content/esports";
import { benchmarks, certifications, honors, leadership, origin } from "@/content/honors";
import { slots } from "@/content/media";
import { stillUrl } from "@/lib/youtube";

export const metadata: Metadata = {
  title: "Honors",
  description: "Competition results, model benchmarks and certificates.",
};

export default function HonorsPage() {
  return (
    <main id="content">
      <PageIntro title="Honors" lead="Competition results, and benchmarks with public source." />

      <section className="on-butter">
        <div className="wrap py-[clamp(56px,7vw,112px)]">
          <h2 className="t-3">Competitions</h2>
          <ul className="rule mt-5 border-t">
            {honors.map((honor) => (
              <li key={honor.event} className="rule grid gap-x-6 gap-y-1 border-b py-5 md:grid-cols-12 md:items-baseline">
                <span className="t-2 md:col-span-5">{honor.result}</span>{" "}
                <span className="font-semibold md:col-span-4">
                  {honor.event}
                  {honor.host ? <span className="font-normal">, {honor.host}</span> : null}
                </span>{" "}
                <span className="quiet md:col-span-3">{honor.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Link href="/#finals" id="esports" className="next-work on-ink">
        <span className="next-work-media">
          <Image src={stillUrl(finals[1]!.video)} alt="" fill sizes="(max-width: 899px) 100vw, 50vw" className="object-cover" />
        </span>
        <span className="next-work-text">
          <span className="t-1">Two finals on video</span>{" "}
          <span className="t-lead mt-3 max-w-[32ch]">Kosayu Olympic League, runner-up in 2023 and champion in 2025.</span>
        </span>
      </Link>

      <section className="wrap grid gap-x-6 gap-y-9 pt-[var(--section)] md:grid-cols-12 md:items-end">
        <MediaFigure media={slots.trophies} ratio="1 / 1" sizes="(max-width: 768px) 92vw, 46vw" className="md:col-span-6" />
        <div className="md:col-span-5 md:col-start-8">
          <h2 data-reveal="rise" className="t-1">
            {origin.title}
          </h2>
          <p className="prose mt-5">{origin.text}</p>
        </div>
      </section>

      <section className="wrap py-[var(--section)]">
        <h2 data-reveal="rise" className="t-1">
          Benchmarks
        </h2>
        <div className="mt-[clamp(32px,4vw,64px)] grid gap-y-16">
          {benchmarks.map((item) => (
            <article key={item.title} className="rule grid gap-x-6 gap-y-8 border-t pt-7 md:grid-cols-12">
              <div className="md:col-span-5">
                <h3 className="t-2">{item.title}</h3>
                <p className="mt-4 max-w-[42ch]">{item.detail}</p>
                <a href={item.href} className="link mt-2 inline-block py-2.5 font-semibold">
                  {item.linkLabel}
                </a>
              </div>
              <div className="md:col-span-6 md:col-start-7">
                <Bars data={item.comparison} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-14 pb-[var(--section)] md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="t-2">Leadership</h2>
          <Entries items={leadership} />
        </div>
        <div className="md:col-span-4 md:col-start-9">
          <h2 className="t-2">Certificates</h2>
          <Entries items={certifications} />
        </div>
      </section>
    </main>
  );
}

function Entries({ items }: { items: { name: string; detail: string }[] }) {
  return (
    <dl className="rule mt-6 border-t">
      {items.map((item) => (
        <div key={item.name} className="rule grid gap-x-6 gap-y-1 border-b py-4 sm:grid-cols-[2fr_3fr]">
          <dt className="font-semibold">{item.name}</dt>{" "}
          <dd className="quiet">{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
