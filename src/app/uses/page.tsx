import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { uses } from "@/content/uses";

export const metadata: Metadata = {
  title: "Uses",
  description: "The machines, camera, agents and tools behind the work.",
};

export default function UsesPage() {
  return (
    <main id="content">
      <PageIntro title="Uses" lead="What’s on the desk and in the bag." />
      <div className="wrap grid gap-[clamp(56px,7vw,112px)] py-[var(--section)]">
        {uses.map((group) => (
          <section key={group.title} className="grid gap-x-6 gap-y-6 md:grid-cols-12">
            <h2 data-reveal="wide" className="display text-[clamp(1.9rem,3.2vw,3rem)] md:col-span-4">
              {group.title}
            </h2>
            <dl className="border-t border-deep/25 md:col-span-7 md:col-start-6">
              {group.items.map((item) => (
                <div key={item.name} className="grid gap-x-6 gap-y-1 border-b border-deep/25 py-4 sm:grid-cols-[2fr_3fr]">
                  <dt className="font-semibold">{item.name}</dt>
                  <dd>{item.detail}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </main>
  );
}
