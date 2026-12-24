import type { ComponentProps } from "react";
import { demos } from "@/components/demos";
import { Dive } from "@/components/dive";
import { Footer } from "@/components/footer";
import { Stage } from "@/components/head/stage";
import { Arrow, Film, Photo } from "@/components/media";
import { Go, Out, T, Title } from "@/components/site";
import { results } from "@/content/esports";
import { home } from "@/content/home";
import { YELLOW, copy, objects } from "@/content/objects";
import { story } from "@/content/story";
import { workBySlug } from "@/content/work";
import { Results } from "./results";
import { Wall } from "./wall";

/** How each project comes in. The colour around it is always the one before. */
const entrances: Record<string, Omit<ComponentProps<typeof Dive>, "id" | "from" | "color" | "children">> = {
  putaranfile: { kind: "laptop", peek: "vanvan" },
  "bahasa-dugong": { kind: "slab", peek: "dugong" },
  toolmate: { kind: "slab", peek: "handy", turn: -1 },
  "lumi-lite": { kind: "laptop", eyes: true },
  titiket: { kind: "cinema" },
};

export function Home() {
  const film = workBySlug.get("through-the-clock")!;
  const shown = ["STACK 2026", "IRGL 2025", "Stivofest 2025"].map((event) => results.find((r) => r.event === event)!.photos[0]!);
  const campus = story.now.photos[0]!;
  return (
    <>
      <Title v={copy.title} />
      <main>
        <Stage objects={objects} copy={copy} ground={YELLOW} next="#main" />

        <section id="main" className="white">
          <div className="wrap intro-row">
            <h2 className="h1">
              <T v={home.work.title} />
            </h2>
            <p className="lead">
              <T v={home.work.text} />
            </p>
          </div>
        </section>

        {home.picks.map(({ slug, hint }, i) => {
          const work = workBySlug.get(slug)!;
          const before = home.picks[i - 1];
          return (
            <Dive key={slug} id={slug} color={work.color} from={before ? workBySlug.get(before.slug)!.color : "#fff"} {...entrances[slug]!}>
              <div className="band">
              <div className="wrap play">
                <div className="play-text">
                  <div>
                    <h2 id={slug} className="h2">
                      <T v={work.name} />
                    </h2>
                    <p className="lead">
                      <T v={work.line} />
                    </p>
                  </div>
                  <p className="play-hint">
                    <T v={hint} />
                  </p>
                  <div className="row">
                    <Go className="btn" to="work" slug={slug}>
                      <T v={home.see} />
                    </Go>
                    {work.links[0] ? (
                      <Out className="btn btn-line" href={work.links[0].href}>
                        <T v={work.links[0].label} />
                      </Out>
                    ) : null}
                    {work.soon ? (
                      <span className="soon">
                        <T v={work.soon} />
                      </span>
                    ) : null}
                  </div>
                </div>
                <div data-screen>{demos[slug]}</div>
              </div>
              </div>
            </Dive>
          );
        })}

        <section className="white">
          <div className="wrap">
            <Go to="work" className="big-link">
              <T v={home.work.all} />
              <Arrow />
            </Go>
          </div>
        </section>

        <Dive id="film" color={film.color} from="#fff" kind="slab" turn={-1}>
          <div className="band">
          <div className="wrap">
            <div className="intro-row">
              <h2 id="film" className="h1">
                <T v={home.film.title} />
              </h2>
              <p className="lead">
                <T v={home.film.text} />
              </p>
            </div>
            <div data-screen><Film video="bYup-YE8e2g" still={film.cover!.src} title={film.name} label={home.film.play} /></div>
          </div>
          </div>
        </Dive>

        <section className="white">
          <div className="wrap">
            <div className="intro-row">
              <h2 className="h1">
                <T v={home.wins.title} />
              </h2>
              <p className="lead">
                <T v={home.wins.text} />
              </p>
            </div>
            <Results />
            <Wall photos={shown} />
            <p className="after">
              <T v={home.wins.more} />
            </p>
            <Go to="esports" className="btn">
              <T v={home.wins.link} />
            </Go>
          </div>
        </section>

        <section className="band" style={{ background: story.palopo.color }}>
          <div className="wrap split split-photo split-flip">
            <div className="prose">
              <h2 className="h1">
                <T v={home.story.title} />
              </h2>
              {home.story.text.map((p) => (
                <p key={p.en}>
                  <T v={p} />
                </p>
              ))}
              <Go to="story" className="btn">
                <T v={home.story.link} />
              </Go>
            </div>
            <Photo {...story.photo} sizes="(max-width: 760px) 100vw, 400px" />
          </div>
        </section>

        <section className="white">
          <div className="wrap split split-photo split-flip">
            <div className="statement">
              <p className="h2">
                <T v={home.degree.text} />
              </p>
              <Go to="degree" className="btn">
                <T v={home.degree.link} />
              </Go>
            </div>
            <Photo {...campus} sizes="(max-width: 760px) 100vw, 400px" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
