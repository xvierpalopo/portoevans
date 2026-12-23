import type { Metadata } from "next";
import { LanguageList } from "@/components/language-list";
import { MediaFigure } from "@/components/media-figure";
import { PageIntro } from "@/components/page-intro";
import { ToolIcon } from "@/components/tool-icon";
import { languages } from "@/content/kit";
import { slots } from "@/content/media";
import { projectBySlug } from "@/content/projects";
import { uses } from "@/content/uses";

export const metadata: Metadata = {
  title: "Uses",
  description: "The machines, camera, agents and tools behind the work.",
};

const pictures = {
  desk: slots.desk,
  camera: slots.camera,
  skills: projectBySlug.get("agent-skills")!.media,
};

export default function UsesPage() {
  return (
    <main id="content">
      <PageIntro title="Uses" lead="What’s on the desk, what’s in the bag, and which agent is allowed to touch what." />
      <div className="wrap grid gap-[clamp(56px,7vw,112px)] py-[var(--section)]">
        {uses.map((group) => (
          <section key={group.title} className="grid gap-x-6 gap-y-6 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 data-reveal="wide" className="display text-[clamp(1.9rem,3.2vw,3rem)]">
                {group.title}
              </h2>
              {group.slot ? (
                <MediaFigure media={pictures[group.slot]} sizes="(max-width: 768px) 92vw, 30vw" className="mt-7" />
              ) : null}
            </div>
            <dl className="border-t border-deep/25 md:col-span-7 md:col-start-6 md:self-start">
              {group.items.map((item) => (
                <div key={item.name} className="grid gap-x-6 gap-y-1 border-b border-deep/25 py-4 sm:grid-cols-[2fr_3fr]">
                  <dt className="flex items-start gap-3 font-semibold">
                    {item.icon ? <ToolIcon id={item.icon} className="mt-[3px] size-5 flex-none" /> : null}
                    {item.name}
                  </dt>
                  <dd>{item.detail}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <section className="on-black">
        <div className="wrap py-[var(--section)]">
          <h2 data-reveal="wide" className="display mb-[clamp(32px,4vw,64px)] text-[clamp(1.9rem,4.4vw,4.25rem)]">
            Languages, by width
          </h2>
          <LanguageList languages={languages} />
        </div>
      </section>
    </main>
  );
}
