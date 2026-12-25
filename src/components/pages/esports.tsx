import { Lit } from "@/components/lit";
import { MatchReel } from "@/components/match-reel";
import { T } from "@/components/site";
import { esports, finals, results } from "@/content/esports";
import { photoWords } from "@/content/roll";
import { Page } from "./page";
import { Turn } from "./reversal";
import { Wins } from "./wins";
import "./esports.css";

const years: [string, string, string] = [finals[0]!.year, "2024", finals[1]!.year];

export const EsportsPage = () => (
  <Page tone="esports" lamp={["24%", "-10%"]} tab={esports.tab} title={esports.title} lead={esports.lead}>
    <Turn lost={esports.lost} gap={esports.gap} gapWhy={esports.gapWhy} won={esports.won} years={years} />
    <Lit tone="esports" className="band arena">
      <div className="wrap">
        <MatchReel matches={finals} words={{ play: esports.play, from: esports.from, youtube: esports.youtube }} />
      </div>
    </Lit>
    <Lit tone="esports" className="band arena arena-rest">
      <div className="wrap">
        <h2 className="h2">
          <T v={esports.others} />
        </h2>
        <Wins rows={results.filter((r) => r.kind === "esports")} words={photoWords} />
      </div>
    </Lit>
    <section className="white">
      <div className="wrap">
        <h2 className="h2">
          <T v={esports.brains} />
        </h2>
        <Wins rows={results.filter((r) => r.kind === "other")} words={photoWords} />
      </div>
    </section>
  </Page>
);
