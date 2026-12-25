import type { ReactNode } from "react";
import { Bar } from "@/components/bar";
import { Footer } from "@/components/footer";
import { Lit } from "@/components/lit";
import { T, Title } from "@/components/site";
import type { Both } from "@/content/both";
import { toneOf } from "@/lib/tones";

type Props = {
  tone: string;
  tab: Both;
  title: Both;
  lead: Both;
  big?: boolean;
  lamp?: [x: string, y: string];
  /** Under the lead, inside the same light. */
  extra?: ReactNode;
  children: ReactNode;
};

/** Every inner page opens on its own set, with the bar and the title standing in its light. */
export const Page = ({ tone, tab, title, lead, big, lamp, extra, children }: Props) => (
  <>
    <style>{`:root{--ground:${toneOf(tone).deep}}`}</style>
    <Title v={tab} />
    <main>
      <Lit as="header" tone={tone} lamp={lamp} className="head">
        <Bar />
        <div className="wrap head-text">
          <h1 className={big ? "h0" : "h1"}>
            <T v={title} />
          </h1>
          <p className="lead">
            <T v={lead} />
          </p>
          {extra}
        </div>
      </Lit>
      {children}
    </main>
    <Footer />
  </>
);
