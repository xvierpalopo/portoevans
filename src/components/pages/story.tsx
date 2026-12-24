import { Clip, Photo } from "@/components/media";
import { T } from "@/components/site";
import { story } from "@/content/story";
import { Dish } from "./dish";
import { Climb, Leg, Route } from "./journey";
import { Page } from "./page";
import { Wall } from "./wall";
import "./story.css";

const { palopo, turn, school, exam, before, now, photo } = story;

export const StoryPage = () => (
  <Page color={palopo.color} tab={story.tab} title={story.title} lead={story.lead} extra={<Route label={story.lead} />}>
    <section id="palopo" className="band band-top" style={{ background: palopo.color }}>
      <div className="wrap">
        <div className="split split-photo">
          <Photo {...photo} first sizes="(max-width: 760px) 100vw, 400px" />
          <div className="prose prose-big">
            {palopo.text.map((p) => (
              <p key={p.en}>
                <T v={p} />
              </p>
            ))}
          </div>
        </div>
        <h2 className="h2">
          <T v={palopo.foodTitle} />
        </h2>
        <dl className="dishes">
          {palopo.dishes.map((dish) => (
            <Dish key={dish.name} name={dish.name}>
              <dd>
                <T v={dish.text} />
              </dd>
            </Dish>
          ))}
        </dl>
      </div>
    </section>

    <section className="white">
      <div className="wrap">
        <div className="split split-photo split-flip">
          <div className="prose prose-big">
            <h2 className="h1">
              <T v={before.title} />
            </h2>
            <p>
              <T v={before.text} />
            </p>
          </div>
          <Photo src={before.photo.poster} width={before.photo.width} height={before.photo.height} alt={before.photo.alt} caption={before.photo.title} sizes="(max-width: 760px) 100vw, 400px" />
        </div>
      </div>
    </section>

    <Leg index={0} from="#ffffff" to={school.color} />

    <section className="band" style={{ background: school.color }}>
      <div className="wrap">
        <div className="intro-row">
          <h2 className="h1">
            <T v={school.title} />
          </h2>
          {school.text.map((p) => (
            <p key={p.en} className="lead">
              <T v={p} />
            </p>
          ))}
        </div>
        <Wall photos={school.photos} />
      </div>
    </section>

    <section className="white">
      <div className="wrap">
        <h2 className="h1">
          <T v={turn.title} />
        </h2>
        <div className="subjects">
          <div>
            <p>
              <T v={turn.hadLabel} />
            </p>
            <ul className="h2">
              {turn.had.map((s) => (
                <li key={s.en}>
                  <T v={s} />
                </li>
              ))}
            </ul>
          </div>
          <div data-missing>
            <p>
              <T v={turn.missingLabel} />
            </p>
            <ul className="h2">
              {turn.missing.map((s) => (
                <li key={s.en} data-scrub="cover">
                  <s>
                    <T v={s} />
                  </s>
                  <i className="scrub" aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="prose prose-big">
          {turn.text.map((p) => (
            <p key={p.en}>
              <T v={p} />
            </p>
          ))}
        </div>
      </div>
    </section>

    <section className="band" style={{ background: exam.color }}>
      <div className="wrap">
        <div className="intro-row">
          <h2 className="h1">
            <T v={exam.title} />
          </h2>
          <p className="lead">
            <T v={exam.text} />
          </p>
        </div>
        <Climb marks={exam.marks} source={exam.source} />
        <ul className="moments">
          {exam.moments.map((m) => (
            <li key={m.poster}>
              <Clip video={m.video!} poster={m.poster} width={m.width} height={m.height} alt={m.alt} />
              <h3 className="h3">
                <T v={m.title} />
              </h3>
              <p>
                <T v={m.text} />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <Leg index={1} from={exam.color} to={now.color} />

    <section className="band" style={{ background: now.color }}>
      <div className="wrap">
        <div className="prose prose-big">
          <h2 className="h1">
            <T v={now.title} />
          </h2>
          {now.text.map((p) => (
            <p key={p.en}>
              <T v={p} />
            </p>
          ))}
        </div>
        <Wall photos={now.photos} />
      </div>
    </section>
  </Page>
);
