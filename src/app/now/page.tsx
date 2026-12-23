import type { Metadata } from "next";
import { MediaFigure } from "@/components/media-figure";
import { PageIntro } from "@/components/page-intro";
import { slots } from "@/content/media";
import { building, entering, later, updated } from "@/content/now";

export const metadata: Metadata = {
  title: "Now",
  description: "What Evans Kano is building, which competitions come next, and the longer plan.",
};

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(new Date(updated));

export default function NowPage() {
  return (
    <main id="content">
      <PageIntro title="Now" lead={`What I’m working on, as of ${date}.`} />

      <section className="wrap pb-[var(--section)]">
        <h2 className="t-3">Building</h2>
        <ul className="rule mt-5 border-t">
          {building.map((item) => (
            <li key={item.title} className="rule grid gap-x-6 gap-y-3 border-b py-7 md:grid-cols-12 md:items-baseline">
              <h3 data-reveal="rise" className="t-1 md:col-span-7">
                {item.title}
              </h3>
              <p className="quiet max-w-[44ch] md:col-span-5">{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="on-butter">
        <div className="wrap py-[clamp(56px,7vw,112px)]">
          <h2 className="t-3">Entering next</h2>
          <ul className="mt-6 grid gap-x-6 gap-y-8 md:grid-cols-3">
            {entering.map((item) => (
              <li key={item.title} className="border-t-2 border-ink pt-4">
                <p className="t-2">{item.title}</p>
                <p className="quiet mt-2">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-10 py-[var(--section)] md:grid-cols-12 md:items-end">
        <MediaFigure media={slots.writing} sizes="(max-width: 768px) 92vw, 54vw" className="md:col-span-7" />
        <div className="md:col-span-5 lg:col-span-4 lg:col-start-9">
          <h2 data-reveal="rise" className="t-1">
            Further out
          </h2>
          {later.map((item) => (
            <div key={item.title} className="rule mt-6 border-t pt-4">
              <h3 className="t-3">{item.title}</h3>
              <p className="quiet mt-1.5 max-w-[44ch]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
