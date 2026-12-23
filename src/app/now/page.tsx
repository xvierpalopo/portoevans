import type { Metadata } from "next";
import { MediaFigure } from "@/components/media-figure";
import { PageIntro } from "@/components/page-intro";
import { slots } from "@/content/media";
import { building, entering, later, updated } from "@/content/now";

export const metadata: Metadata = {
  title: "Now",
  description: "What Evans Kano is building, entering and aiming for.",
};

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(new Date(updated));

export default function NowPage() {
  return (
    <main id="content">
      <PageIntro title="Now" lead={`What I’m working on. Last updated ${date}.`} />

      <section className="wrap py-[var(--section)]">
        <h2 className="text-xl font-semibold">Building</h2>
        <ul className="mt-5 border-t border-deep/25">
          {building.map((item) => (
            <li key={item.title} className="grid gap-x-6 gap-y-3 border-b border-deep/25 py-8 md:grid-cols-12 md:items-baseline">
              <h3 data-reveal="wide" className="display text-[clamp(1.9rem,4vw,3.9rem)] md:col-span-7">
                {item.title}
              </h3>
              <p className="max-w-[44ch] md:col-span-4 md:col-start-9">{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-butter">
        <div className="wrap py-[clamp(64px,8vw,128px)]">
          <div>
            <h2 className="text-xl font-semibold">Entering next</h2>
            <ul className="mt-5 border-t border-deep/40">
              {entering.map((item) => (
                <li key={item.title} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-deep/40 py-4">
                  <span className="text-2xl font-semibold [font-stretch:112%]">{item.title}</span>
                  <span>{item.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-10 py-[var(--section)] md:grid-cols-12 md:items-end">
        <MediaFigure media={slots.writing} sizes="(max-width: 768px) 92vw, 56vw" className="md:col-span-7" />
        <div className="md:col-span-4 md:col-start-9">
          <h2 data-reveal="wide" className="display text-[clamp(1.9rem,3.2vw,3rem)]">
            Further out
          </h2>
          {later.map((item) => (
            <div key={item.title} className="mt-6 border-t border-deep/25 pt-4">
              <h3 className="text-xl font-semibold">{item.title}</h3>
              <p className="mt-1.5 max-w-[44ch]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
