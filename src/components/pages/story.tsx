import { Clip, Photo } from "@/components/media";
import { T } from "@/components/site";
import { story } from "@/content/story";
import { Page } from "./page";

const { palopo, turn, exam, before, now, photo } = story;
type Clips = typeof palopo.clip;
const Scene = ({ c }: { c: Clips }) => <Clip video={c.video} poster={c.poster} tall={{ video: c.tallVideo, poster: c.tall }} width={1280} height={720} alt={c.alt} made />;

export const StoryPage = () => (
  <Page color={palopo.color} tab={story.tab} title={story.title} lead={story.lead}>
    <section className="band band-top" style={{ background: palopo.color }}>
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
        <Scene c={palopo.clip} />
        <h2 className="h2">
          <T v={palopo.foodTitle} />
        </h2>
        <Scene c={palopo.food} />
        <dl className="how">
          {palopo.dishes.map((dish) => (
            <div key={dish.name}>
              <dt className="h3">{dish.name}</dt>
              <dd>
                <T v={dish.text} />
              </dd>
            </div>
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
                <li key={s.en}>
                  <T v={s} />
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
        <Scene c={exam.clip} />
        <dl className="proof">
          {exam.marks.map((m) => (
            <div key={m.label.en}>
              <dt>
                <T v={m.label} />
                <small>
                  <T v={exam.source} />
                </small>
              </dt>
              <dd className="h1">
                <T v={m.value} />
              </dd>
            </div>
          ))}
        </dl>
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

    <section className="white">
      <div className="wrap prose prose-big">
        <h2 className="h1">
          <T v={now.title} />
        </h2>
        {now.text.map((p) => (
          <p key={p.en}>
            <T v={p} />
          </p>
        ))}
      </div>
    </section>
  </Page>
);
