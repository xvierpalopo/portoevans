import { Tangent } from "@/components/demos/tangent";
import { Semesters } from "@/components/semesters";
import { T } from "@/components/site";
import { Weigh } from "@/components/weigh";
import { degree, semesters, units } from "@/content/degree";
import { Page } from "./page";
import "./degree.css";

export const degreeColor = "#B9A2FF";

const Versus = ({ rows }: { rows: { name: (typeof degree)["title"]; ai: (typeof degree)["title"]; cs: (typeof degree)["title"] }[] }) => (
  <table className="versus">
    <thead>
      <tr>
        <td />
        <th scope="col">
          <T v={degree.ai} />
        </th>
        <th scope="col">
          <T v={degree.cs} />
        </th>
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={row.name.en}>
          <th scope="row">
            <T v={row.name} />
          </th>
          <td>
            <b>
              <T v={degree.ai} />
            </b>
            <T v={row.ai} />
          </td>
          <td>
            <b>
              <T v={degree.cs} />
            </b>
            <T v={row.cs} />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

export const DegreePage = () => (
  <Page color={degreeColor} tab={degree.tab} title={degree.title} lead={degree.lead}>
    <section className="white">
      <div className="wrap">
        <Weigh units={units} names={{ ai: degree.ai, cs: degree.cs }} credits={degree.credits} words={degree.weigh} />
        <div className="versus-big">
          <Versus rows={degree.answer.map(({ q, ai, cs }) => ({ name: q, ai, cs }))} />
        </div>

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

        <h2 className="h1">
          <T v={degree.changesTitle} />
        </h2>
        <Versus rows={degree.changes} />
      </div>
    </section>

    <section className="band" style={{ background: degreeColor }}>
      <div className="wrap">
        <div className="intro-row">
          <h2 className="h1">
            <T v={degree.zoom.title} />
          </h2>
          <p className="lead">
            <T v={degree.zoom.text} />
          </p>
        </div>
        <Tangent words={degree.zoom} />
      </div>
    </section>

    <section className="white">
      <div className="wrap">
        <h2 className="h1">
          <T v={degree.ratingsTitle} />
        </h2>
        <p className="lead">
          <T v={degree.ratingsText} />
        </p>
        <ul className="ratings">
          {degree.ratings.map((r) => (
            <li key={r.name.en}>
              <h3 className="h3">
                <T v={r.name} />
              </h3>
              <p className="ratings-score">
                <span aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <i key={n} data-on={n <= r.score || undefined} />
                  ))}
                </span>
                {r.score} <T v={degree.hard} />
              </p>
              <p>
                <T v={r.why} />
              </p>
            </li>
          ))}
        </ul>

        <h2 className="h1">
          <T v={degree.deeperTitle} />
        </h2>
        <ul className="h2 deeper">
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
    </section>
  </Page>
);
