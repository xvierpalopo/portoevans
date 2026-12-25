import { Lit } from "@/components/lit";
import { MatchReel } from "@/components/match-reel";
import { T } from "@/components/site";
import { esports, finals, results } from "@/content/esports";
import { home } from "@/content/home";
import { photoWords } from "@/content/roll";
import { Page } from "./page";
import { Wins } from "./wins";
import "./esports.css";

/** Every competition, newest first, then the two finals that were broadcast. */
export const EsportsPage = () => (
  <Page tone="esports" lamp={["24%", "-10%"]} tab={esports.tab} title={esports.title} lead={esports.lead}>
    <section className="white">
      <div className="wrap">
        <Wins rows={results.filter((r) => !r.filmed)} words={photoWords} />
        <p className="h2 wins-more">
          <T v={home.wins.more} />
        </p>
      </div>
    </section>
    <Lit tone="esports" className="band arena">
      <div className="wrap">
        <h2 className="h2">
          <T v={esports.finals} />
        </h2>
        <MatchReel matches={finals} words={{ play: esports.play, from: esports.from, youtube: esports.youtube }} />
      </div>
    </Lit>
  </Page>
);
