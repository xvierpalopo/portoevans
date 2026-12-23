import type { ReactNode } from "react";
import { Bar } from "@/components/bar";
import { Footer } from "@/components/footer";
import { T, Title } from "@/components/site";
import type { Both } from "@/content/both";

type Props = { color: string; tab: Both; title: Both; lead: Both; big?: boolean; extra?: ReactNode; children: ReactNode };

/** Every inner page: a coloured head with the bar and the title, then white for reading. */
export const Page = ({ color, tab, title, lead, big, extra, children }: Props) => (
  <>
    <style>{`:root{--ground:${color}}`}</style>
    <Title v={tab} />
    <main>
      <header className="head">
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
      </header>
      {children}
    </main>
    <Footer />
  </>
);
