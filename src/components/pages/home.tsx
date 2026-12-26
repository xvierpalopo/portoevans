import { Cinema } from "@/components/cinema";
import { Footer } from "@/components/footer";
import { Stage } from "@/components/head/stage";
import { Block, Lit } from "@/components/lit";
import { Arrow, Photo } from "@/components/media";
import { Go, Out, T, Title } from "@/components/site";
import { Roll } from "@/components/roll/roll";
import { Show } from "@/components/studio/show";
import { arena } from "@/content/arena";
import { home } from "@/content/home";
import { YELLOW, copy, objects } from "@/content/objects";
import { recordings } from "@/content/recordings";
import { story } from "@/content/story";
import { workBySlug } from "@/content/work";
import { hidden } from "@/lib/routes";
import { Results } from "./results";
import "./home.css";

const film = workBySlug.get("through-the-clock")!;
const campus = story.now.photos[0]!;
const five = home.picks.map(({ slug, hint }) => {
  const { name, line, links } = workBySlug.get(slug)!;
  const { wide, tall } = recordings[slug]!;
  return { slug, name: name.id, line, hint, link: links[0] ? { label: links[0].label, href: links[0].href } : null, wide, tall };
});

/** What the studio under the first screen needs. Asked for right away, or it would queue up behind the scripts. */
const Early = () => (
  <>
    {five.flatMap(({ tall, wide }) => [
      <link key={tall.poster} rel="preload" as="image" href={tall.poster} media="(max-width: 760px)" />,
      <link key={wide.poster} rel="preload" as="image" href={wide.poster} media="(min-width: 761px)" />,
    ])}
    {["cast/vanvan.json", "cast/dugong.json", "cast/handy.json", "rekaman/titiket-seats.json", "rekaman/titiket-seats.bin"].map((file) => (
      <link key={file} rel="preload" as="fetch" href={`/assets/${file}`} crossOrigin="anonymous" />
    ))}
  </>
);

export const Home = () => (
  <>
    <Early />
    <Title v={copy.title} />
    <main>
      <Stage objects={objects} copy={copy} ground={YELLOW} next="#karya" />

      <div id="karya">
        <Show items={five} see={home.see} label={home.work.label} />
      </div>

      <section className="white more">
        <div className="wrap">
          <Go to="work" className="big-link">
            <T v={home.work.all} />
            <Arrow />
          </Go>
          <p className="lead">
            <T v={home.work.more} />
          </p>
        </div>
      </section>

      <section className="premiere" aria-labelledby="film">
        <Cinema video="/assets/film/artfest.mp4" small="/assets/film/artfest-sm.mp4" poster="/assets/film/through-the-clock.webp" title={film.name} sound={home.film.sound} youtube="bYup-YE8e2g" />
        <div className="wrap premiere-text">
          <h2 id="film" className="h0">
            <T v={home.film.title} />
          </h2>
          <div>
            <p className="lead">
              <T v={home.film.text} />
            </p>
            <div className="row">
              <Go className="btn btn-key" to="work" slug={film.slug}>
                <T v={home.film.more} />
              </Go>
              <Out className="btn btn-line" href={film.links[0]!.href}>
                YouTube
              </Out>
            </div>
          </div>
        </div>
      </section>

      <Roll />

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
          <div className="wins-end">
            <p className="after">
              <T v={home.wins.more} />
            </p>
            <Go to="esports" className="btn">
              <T v={home.wins.link} />
            </Go>
          </div>
        </div>
      </section>

      {hidden.has("story") ? null : (
        <Lit tone="story" lamp={["78%", "-6%"]} className="origin">
          <div className="wrap origin-grid">
            <h2 className="h0">
              <T v={home.story.title} />
            </h2>
            <Block className="origin-photo" data-screen>
              <Photo {...story.photo} sizes="(max-width: 760px) 100vw, 34vw" />
            </Block>
            <div className="prose">
              {home.story.text.map((p) => (
                <p key={p.en}>
                  <T v={p} />
                </p>
              ))}
              <Go to="story" className="btn btn-key">
                <T v={home.story.link} />
              </Go>
            </div>
          </div>
        </Lit>
      )}

      <Lit tone="arena" lamp={["80%", "-4%"]} className="band">
        <div className="wrap game">
          <div className="statement">
            <h2 className="h1">
              <T v={arena.card.title} />
            </h2>
            <p className="lead">
              <T v={arena.card.text} />
            </p>
            <Go to="arena" className="btn btn-key">
              <T v={arena.card.link} />
            </Go>
          </div>
          <Block data-screen>
            <Photo {...arena.card.shot} sizes="(max-width: 760px) 100vw, 56vw" />
          </Block>
        </div>
      </Lit>

      <section className="white">
        <div className="wrap campus">
          <Block className="campus-photo">
            <Photo {...campus} caption={undefined} sizes="(max-width: 760px) 100vw, 30vw" />
          </Block>
          <div className="statement">
            <p className="h2">
              <T v={home.degree.text} />
            </p>
            <Go to="degree" className="btn">
              <T v={home.degree.link} />
            </Go>
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </>
);
