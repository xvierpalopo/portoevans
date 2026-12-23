import { MatchReel } from "@/components/match-reel";
import { Clip, Photo } from "@/components/media";
import { T } from "@/components/site";
import { esports, finals, honors } from "@/content/esports";
import { objects } from "@/content/objects";
import { Page } from "./page";

export const esportsColor = objects.find((o) => o.id === "trophy")!.color;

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
        <ul className="cups">
          {esports.cups.map((cup) => (
            <li key={cup.name.en} data-tall={cup.photo.height > cup.photo.width ? "" : undefined}>
              <Photo {...cup.photo} sizes="(max-width: 760px) 100vw, 45vw" />
              <div>
                <h3 className="h2">
                  <T v={cup.result} />
                </h3>
                <p className="lead">
                  <T v={cup.name} />
                </p>
                <p>
                  <T v={cup.when} />
                </p>
                <p>
                  <T v={cup.detail} />
                </p>
              </div>
            </li>
          ))}
        </ul>
        <Clip {...esports.stage} width={1280} height={720} made />
        <h2 className="h1">
          <T v={esports.brains} />
        </h2>
        <ul className="cups">
          {honors.map((h) => (
            <li key={h.event} data-plain={h.photo ? undefined : ""}>
              {h.photo ? <Photo {...h.photo} sizes="(max-width: 760px) 100vw, 45vw" /> : null}
              <div>
                <h3 className="h2">
                  <T v={h.result} />
                </h3>
                <p className="lead">{h.event}</p>
                <p>
                  <T v={h.host} />
                </p>
                {h.detail ? (
                  <p>
                    <T v={h.detail} />
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </Page>
);
