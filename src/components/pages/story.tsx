import { Bar } from "@/components/bar";
import { Footer } from "@/components/footer";
import { T, Title } from "@/components/site";
import type { Both } from "@/content/both";
import { photoWords } from "@/content/roll";
import { story } from "@/content/story";
import { toneOf } from "@/lib/tones";
import { Dish, Subject } from "./dish";
import { Lamp } from "./lamp";
import { Album, Print, StoryPrint } from "./print";
import { Trip } from "./trip";
import "./story.css";

const { palopo, turn, school, exam, before, now, photo, route } = story;
const [start, malang, depok] = route as [(typeof route)[0], (typeof route)[0], (typeof route)[0]];

const trophies = { src: before.photo.poster, width: before.photo.width, height: before.photo.height, alt: before.photo.alt, caption: before.photo.title };

/** The title without the city: that word stands in the water. */
const called: Both = { id: story.title.id.replace(start.name, "").trim(), en: story.title.en.replace(start.name, "").trim() };

const Words = ({ list }: { list: Both[] }) =>
  list.map((p) => (
    <p key={p.en}>
      <T v={p} />
    </p>
  ));

/** The light of one chapter. It stays on the screen while the chapter passes, and moves the way the sun does. */
const Hour = ({ panes }: { panes?: boolean }) => (
  <div className="hour" aria-hidden="true">
    <div className="hour-view">
      <i className="sun scrub" />
      {panes ? <i className="panes scrub" /> : null}
    </div>
  </div>
);

/** From one city to the next. The scene behind the page does the travelling; the name is here in plain type for everyone else. */
const Leg = ({ to, hours, when }: { to: typeof malang; hours: string; when: "noon" | "day" }) => (
  <section id={to.id} className="leg" data-hours={hours} data-when={when} data-scrub="pin">
    <div className="leg-stage">
      <h2 className="city" data-plain>
        {to.name}
      </h2>
      <p className="lead leg-why scrub">
        <T v={to.why} />
      </p>
    </div>
  </section>
);

export const StoryPage = () => (
  <>
    <style>{`:root{--ground:${toneOf("story").deep}}`}</style>
    <Title v={story.tab} />
    <main className="trip">
      <Album list={[photo, trophies, ...school.photos, ...now.photos]} words={photoWords}>
      <Trip cities={route.map(({ name, lat, lon }) => ({ name, lat, lon }))} />

      <header id={start.id} className="dawn" data-hours="0 1">
        <Bar />
        <div className="dawn-stage">
          <h1>
            <span className="h0">
              <T v={called} />{" "}
            </span>
            <span className="city" data-plain>
              {start.name}
            </span>
          </h1>
          <p className="lead">
            <T v={story.lead} />
          </p>
        </div>
      </header>

      <section className="chapter morning" data-scrub="cover">
        <Hour />
        <div className="wrap">
          <div className="who">
            <div className="say">
              <Words list={palopo.text} />
            </div>
            <Print {...photo} sizes="(max-width: 760px) 78vw, 400px" />
          </div>
          <h2 className="h2 eat">
            <T v={palopo.foodTitle} />
          </h2>
          <dl>
            {palopo.dishes.map((dish) => (
              <Dish key={dish.name} name={dish.name}>
                <dd className="lead">
                  <T v={dish.text} />
                </dd>
              </Dish>
            ))}
          </dl>
        </div>
      </section>

      <Leg to={malang} hours="1 2" when="noon" />

      <section className="chapter noon" data-scrub="cover">
        <Hour panes />
        <div className="wrap">
          <div className="who who-flip">
            <Print {...trophies} sizes="(max-width: 760px) 90vw, 546px" />
            <div className="say">
              <h2 className="h1">
                <T v={before.title} />
              </h2>
              <p>
                <T v={before.text} />
              </p>
            </div>
          </div>

          <div className="crew">
            <div className="say">
              <h2 className="h1">
                <T v={school.title} />
              </h2>
              <Words list={school.text} />
            </div>
            {school.photos.map((p, i) => (
              <Print key={p.src} {...p} className={`crew-${i}`} sizes={["(max-width: 760px) 70vw, 380px", "(max-width: 760px) 100vw, 60vw", "(max-width: 760px) 100vw, 640px"][i]!} />
            ))}
          </div>

          <div className="turn">
            <h2 className="h1">
              <T v={turn.title} />
            </h2>
            <div className="took">
              <h3 className="lead">
                <T v={turn.hadLabel} />
              </h3>
              <ul>
                {turn.had.map((s) => (
                  <li key={s.en} data-scrub="cover">
                    <Subject v={s} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="never">
              <h3 className="lead">
                <T v={turn.missingLabel} />
              </h3>
              <ul>
                {turn.missing.map((s) => (
                  <li key={s.en}>
                    <T v={s} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="say">
              <Words list={turn.text} />
            </div>
          </div>
        </div>
      </section>

      <Lamp>
        <div className="wrap">
          <div className="say">
            <h2 className="h1">
              <T v={exam.title} />
            </h2>
            <p>
              <T v={exam.text} />
            </p>
          </div>
          <dl className="marks">
            {exam.marks.map((m) => (
              <div key={m.label.en}>
                <dt className="lead">
                  <T v={m.label} />
                </dt>
                <dd>
                  <T v={m.value} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="note">
            <T v={exam.source} />
          </p>
          <ul className="moments-row">
            {exam.moments.map((m) => (
              <StoryPrint key={m.poster} {...m} />
            ))}
          </ul>
        </div>
      </Lamp>

      <Leg to={depok} hours="3 4" when="day" />

      <section className="chapter day" data-scrub="cover">
        <Hour />
        <div className="wrap">
          <div className="crew now">
            <div className="say">
              <h2 className="h1">
                <T v={now.title} />
              </h2>
              <p>
                <T v={now.text[0]!} />
              </p>
            </div>
            {now.photos.map((p, i) => (
              <Print key={p.src} {...p} className={`now-${i}`} sizes={["(max-width: 760px) 78vw, 360px", "(max-width: 760px) 100vw, 60vw", "(max-width: 760px) 86vw, 460px"][i]!} />
            ))}
          </div>
          {now.text.slice(1).map((p) => (
            <p key={p.en} className="goal">
              <T v={p} />
            </p>
          ))}
        </div>
      </section>
      </Album>
    </main>
    <Footer />
  </>
);
