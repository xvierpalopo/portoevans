import { MatchReel } from "@/components/match-reel";
import { T } from "@/components/site";
import { esports, finals, results } from "@/content/esports";
import { objects } from "@/content/objects";
import { Page } from "./page";
import { Wall } from "./wall";

export const esportsColor = objects.find((o) => o.id === "trophy")!.color;

const Cups = ({ kind }: { kind: (typeof results)[number]["kind"] }) => (
  <ul className="cups">
    {results
      .filter((r) => r.kind === kind)
      .map((r) => (
        <li key={r.event}>
          <div>
            <h3 className="h2">
              <T v={r.rank} />
            </h3>
            <p className="lead">{r.event}</p>
            <p>
              <T v={r.when} />
            </p>
            <p>
              <T v={r.what} />
            </p>
            <p>
              <T v={r.detail} />
            </p>
          </div>
          {r.photos.length ? <Wall photos={r.photos} /> : null}
        </li>
      ))}
  </ul>
);

export const EsportsPage = () => (
  <Page color={esportsColor} tab={esports.tab} title={esports.title} lead={esports.lead}>
    <section className="band band-top" style={{ background: esportsColor }}>
      <div className="wrap">
        <MatchReel matches={finals} words={{ play: esports.play, from: esports.from, youtube: esports.youtube }} />
      </div>
    </section>
    <section className="white">
      <div className="wrap">
        <h2 className="h1">
          <T v={esports.others} />
        </h2>
        <Cups kind="esports" />
        <h2 className="h1">
          <T v={esports.brains} />
        </h2>
        <Cups kind="other" />
      </div>
    </section>
  </Page>
);
