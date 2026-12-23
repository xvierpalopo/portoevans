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
  description: "The machines, camera, software and coding agents behind the work.",
};

const pictures = {
  desk: slots.desk,
  camera: slots.camera,
  skills: projectBySlug.get("agent-skills")!.media,
};

export default function UsesPage() {
  return (
    <main id="content">
      <PageIntro title="Uses" lead="The machines, camera, software and coding agents behind the work, and why each one is here." />
      <div className="wrap grid gap-[clamp(64px,8vw,128px)] pb-[var(--section)]">
        {uses.map((group, i) => (
          <section key={group.title} className="rule grid gap-x-6 gap-y-7 border-t pt-7 md:grid-cols-12">
            <div className={group.slot ? "md:col-span-5" : "md:col-span-4"}>
              <h2 data-reveal="rise" className="t-2">
                {group.title}
              </h2>
              {group.slot ? (
                <MediaFigure
                  media={pictures[group.slot]}
                  ratio={i === 1 ? "4 / 5" : undefined}
                  sizes="(max-width: 768px) 92vw, 38vw"
                  className="mt-6 md:sticky md:top-24"
                />
              ) : null}
            </div>
            <dl className="md:col-span-6 md:col-start-7">
              {group.items.map((item) => (
                <div key={item.name} className="rule grid grid-cols-[28px_1fr] gap-x-4 border-b py-4 first:pt-0">
                  <span className="pt-0.5">{item.icon ? <ToolIcon id={item.icon} className="size-6" /> : null}</span>
                  <div>
                    <dt className="font-semibold">{item.name}</dt>
                    <dd className="quiet mt-0.5">{item.detail}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <section className="on-butter">
        <div className="wrap py-[clamp(56px,7vw,112px)]">
          <h2 data-reveal="rise" className="t-1 mb-[clamp(28px,4vw,56px)]">
            Languages
          </h2>
          <LanguageList languages={languages} />
        </div>
      </section>
    </main>
  );
}
