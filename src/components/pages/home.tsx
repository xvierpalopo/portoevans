import { demos } from "@/components/demos";
import { Footer } from "@/components/footer";
import { Stage } from "@/components/head/stage";
import { Arrow, Clip, Film, Photo } from "@/components/media";
import { Go, Out, T, Title } from "@/components/site";
import { esports, honors } from "@/content/esports";
import { home } from "@/content/home";
import { YELLOW, copy, objects } from "@/content/objects";
import { story } from "@/content/story";
import { workBySlug } from "@/content/work";
import { Results } from "./results";

export function Home() {
  const film = workBySlug.get("through-the-clock")!;
  const irgl = honors[0]!.photo!;
  const cup = esports.cups[0]!.photo;
  const { clip } = story.palopo;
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

        {home.picks.map(({ slug, hint }) => {
          const work = workBySlug.get(slug)!;
          return (
            <section key={slug} className="band" style={{ background: work.color }} aria-labelledby={slug}>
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
                  </div>
                </div>
                {demos[slug]}
              </div>
            </section>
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

        <section className="band" style={{ background: film.color }}>
          <div className="wrap">
            <div className="intro-row">
              <h2 className="h1">
                <T v={home.film.title} />
              </h2>
              <p className="lead">
                <T v={home.film.text} />
              </p>
            </div>
            <Film video="bYup-YE8e2g" still={film.cover!.src} title={film.name} label={home.film.play} />
          </div>
        </section>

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
            <div className="pair">
              <Photo {...irgl} sizes="(max-width: 760px) 100vw, 45vw" />
              <Photo {...cup} sizes="(max-width: 760px) 100vw, 45vw" />
            </div>
            <p className="after">
              <T v={home.wins.more} />
            </p>
            <Go to="esports" className="btn">
              <T v={home.wins.link} />
            </Go>
          </div>
        </section>

        <section className="band" style={{ background: story.palopo.color }}>
          <div className="wrap split">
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
            <Clip video={clip.video} poster={clip.poster} tall={{ video: clip.tallVideo, poster: clip.tall }} width={1280} height={720} alt={clip.alt} made />
          </div>
        </section>

        <section className="white">
          <div className="wrap statement">
            <p className="h2">
              <T v={home.degree.text} />
            </p>
            <Go to="degree" className="btn">
              <T v={home.degree.link} />
            </Go>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
