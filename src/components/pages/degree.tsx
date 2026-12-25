import { Tangent } from "@/components/demos/tangent";
import { Lit } from "@/components/lit";
import { Semesters } from "@/components/semesters";
import { T } from "@/components/site";
import { Weigh } from "@/components/weigh";
import { degree, lastLoad, loads, semesters } from "@/content/degree";
import { Page } from "./page";
import "./degree.css";

type Words = (typeof degree)["title"];

/** Both degrees next to each other, one question per row. `big` is for answers of two words, the other for paragraphs. */
const Versus = ({ rows, big }: { rows: { name: Words; ai: Words; cs: Words }[]; big?: boolean }) => (
  <dl className="vs" data-big={big || undefined}>
    {rows.map((row) => (
      <div key={row.name.en}>
        <dt>
          <T v={row.name} />
        </dt>
        {(["ai", "cs"] as const).map((side) => (
          <dd key={side} data-side={side}>
            <span>
              <T v={degree[side]} />
            </span>
            <p>
              <T v={row[side]} />
            </p>
          </dd>
        ))}
      </div>
    ))}
  </dl>
);

export const DegreePage = () => (
  <Page
    tone="degree"
    lamp={["22%", "0%"]}
    tab={degree.tab}
    title={degree.title}
    lead={degree.lead}
    extra={<Weigh loads={loads} last={lastLoad} names={{ ai: degree.ai, cs: degree.cs }} credits={degree.credits} semester={degree.semester} words={degree.weigh} />}
  >
    <section className="white">
      <div className="wrap">
        <Versus big rows={degree.answer.map(({ q, ai, cs }) => ({ name: q, ai, cs }))} />

        <h2 className="h1">
          <T v={degree.planTitle} />
        </h2>
        <p className="lead">
          <T v={degree.planText} />
        </p>
        <Semesters plan={semesters} words={{ ai: degree.ai, cs: degree.cs, semester: degree.semester, credits: degree.credits }} />
        <p className="note">
          <T v={degree.legend} />
        </p>
      </div>
    </section>

    <Lit tone="degree" lamp={["78%", "0%"]} className="bend">
      <div className="wrap bend-text">
        <h2 className="h1">
          <T v={degree.zoom.title} />
        </h2>
        <p className="lead">
          <T v={degree.zoom.text} />
        </p>
      </div>
      <Tangent words={degree.zoom} />
    </Lit>

    <section className="white">
      <div className="wrap">
        <h2 className="h1">
          <T v={degree.changesTitle} />
        </h2>
        <Versus rows={degree.changes} />

        <h2 className="h1">
          <T v={degree.ratingsTitle} />
        </h2>
        <p className="lead">
          <T v={degree.ratingsText} />
        </p>
        <ul className="hard">
          {degree.ratings.map((r) => (
            <li key={r.name.en}>
              <p className="hard-score" data-score={r.score}>
                <b>{r.score}</b> <T v={degree.hard} />
              </p>
              <div>
                <h3 className="h2">
                  <T v={r.name} />
                </h3>
                <p>
                  <T v={r.why} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <Lit tone="degree" lamp={["30%", "10%"]} className="instead">
      <div className="wrap">
        <h2 className="lead">
          <T v={degree.deeperTitle} />
        </h2>
        <ul>
          {degree.deeper.map((d) => (
            <li key={d.en}>
              <T v={d} />
            </li>
          ))}
        </ul>
        <p className="note">
          <T v={degree.sources} />
        </p>
      </div>
    </Lit>
  </Page>
);
