import type { Metadata } from "next";
import { Bars } from "@/components/bars";
import { EsportsTimeline } from "@/components/esports-timeline";
import { MediaFigure } from "@/components/media-figure";
import { PageIntro } from "@/components/page-intro";
import { esports } from "@/content/esports";
import { benchmarks, certifications, honors, leadership, origin } from "@/content/honors";
import { slots } from "@/content/media";

export const metadata: Metadata = {
  title: "Honors and proof",
  description: "Competition results, an esports arc with timestamps, model benchmarks and certificates.",
};

export default function HonorsPage() {
  return (
    <main id="content">
      <PageIntro title="Honors and proof" lead="Results other people gave me, then numbers anyone can check." />

      <section className="bg-butter">
        <div className="wrap py-[clamp(64px,8vw,128px)]">
          <h2 data-reveal="wide" className="display text-[clamp(2rem,4.4vw,4.25rem)]">
            Competitions
          </h2>
          <ul className="mt-9 border-t border-deep/40">
            {honors.map((honor) => (
              <li key={honor.event} className="grid gap-x-6 gap-y-1 border-b border-deep/40 py-5 md:grid-cols-12 md:items-baseline">
                <span className={`font-semibold [font-stretch:112%] md:col-span-5 ${honor.featured ? "text-2xl md:text-3xl" : "text-xl"}`}>
                  {honor.result}
                </span>
                <span className="font-semibold md:col-span-4">
                  {honor.event}
                  {honor.host ? <span className="font-normal">, {honor.host}</span> : null}
                </span>
                <span className="md:col-span-3">{honor.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="esports" className="on-black">
        <div className="wrap py-[var(--section)]">
          <div className="grid gap-x-6 gap-y-6 pb-[clamp(36px,4.6vw,72px)] md:grid-cols-12 md:items-end">
            <h2 data-reveal="wide" className="display text-[clamp(2.4rem,5.6vw,5.6rem)] md:col-span-5">
              {esports.title}
            </h2>
            <p className="prose-serif md:col-span-7">{esports.lead}</p>
          </div>
          <EsportsTimeline stops={esports.stops} />
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-9 pt-[var(--section)] md:grid-cols-12 md:items-end">
        <MediaFigure media={slots.trophies} ratio="1 / 1" sizes="(max-width: 768px) 92vw, 40vw" className="md:col-span-5" />
        <div className="md:col-span-6 md:col-start-7">
          <h2 data-reveal="wide" className="display text-[clamp(2rem,4.4vw,4.25rem)]">
            {origin.title}
          </h2>
          <p className="prose-serif mt-6">{origin.text}</p>
        </div>
      </section>

      <section className="wrap py-[var(--section)]">
        <h2 data-reveal="wide" className="display text-[clamp(2rem,4.4vw,4.25rem)]">
          Benchmarks
        </h2>
        <div className="mt-12 grid gap-y-20">
          {benchmarks.map((item) => (
            <article key={item.title} className="grid gap-x-6 gap-y-9 border-t border-deep/25 pt-8 md:grid-cols-12">
              <div className="md:col-span-5">
                <h3 className="text-3xl leading-tight font-semibold [font-stretch:112%]">{item.title}</h3>
                <p className="mt-4 max-w-[42ch]">{item.detail}</p>
                <a href={item.href} className="link mt-5 inline-block font-semibold">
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
          <h2 data-reveal="wide" className="display text-[clamp(1.8rem,3.2vw,3rem)]">
            Off the keyboard
          </h2>
          <Entries items={leadership} />
        </div>
        <div className="md:col-span-4 md:col-start-9">
          <h2 data-reveal="wide" className="display text-[clamp(1.8rem,3.2vw,3rem)]">
            Certificates
          </h2>
          <Entries items={certifications} />
        </div>
      </section>
    </main>
  );
}

function Entries({ items }: { items: { name: string; detail: string }[] }) {
  return (
    <ul className="mt-7 border-t border-deep/25">
      {items.map((item) => (
        <li key={item.name} className="grid gap-x-6 gap-y-1 border-b border-deep/25 py-4 sm:grid-cols-[2fr_3fr]">
          <span className="font-semibold">{item.name}</span>
          <span>{item.detail}</span>
        </li>
      ))}
    </ul>
  );
}
