import { demos } from "@/components/demos";
import { Arrow, Clip, Film, Photo } from "@/components/media";
import { Go, Out, T } from "@/components/site";
import type { Both } from "@/content/both";
import { home } from "@/content/home";
import { YELLOW } from "@/content/objects";
import { catalogue, works, type Work } from "@/content/work";
import { Page } from "./page";
import { Wall } from "./wall";

export const Catalogue = () => (
  <Page color={YELLOW} tab={catalogue.tab} title={catalogue.title} lead={catalogue.lead}>
    <ul className="rows">
      {works.map((work) => (
        <li key={work.slug} style={{ background: work.color }}>
          <Go to="work" slug={work.slug}>
            <span className="h2">
              <T v={work.name} />
            </span>
            <span>
              <strong>
                <T v={work.kind} />
              </strong>
              <T v={work.line} />
            </span>
            <Arrow />
          </Go>
        </li>
      ))}
    </ul>
  </Page>
);

const Fact = ({ name, value }: { name: Both; value: Both | string }) => (
  <div>
    <dt>
      <T v={name} />
    </dt>
    <dd>{typeof value === "string" ? value : <T v={value} />}</dd>
  </div>
);

export function WorkPage({ work }: { work: Work }) {
  const next = works[(works.indexOf(work) + 1) % works.length]!;
  const { cover, recording } = work;
  const film = work.slug === "through-the-clock";
  const words = catalogue;
  return (
    <Page
      color={work.color}
      tab={{ id: `${work.name.id}, Evans Kano`, en: `${work.name.en}, Evans Kano` }}
      title={work.name}
      lead={work.line}
      extra={
        <div className="row">
          {work.links.map((link, i) => (
            <Out key={link.href} className={i ? "btn btn-line" : "btn"} href={link.href}>
              <T v={link.label} />
            </Out>
          ))}
          {work.soon ? (
            <span className="soon">
              <T v={work.soon} />
            </span>
          ) : null}
        </div>
      }
    >
      <section className="band band-top" style={{ background: work.color }}>
        <div className="wrap">{film ? <Film video="bYup-YE8e2g" still={cover!.src} title={work.name} label={home.film.play} /> : demos[work.slug]}</div>
      </section>

      <section className="white">
        <div className="wrap">
          <div className="split split-top">
            <div className="prose prose-big">
              {work.why.map((p) => (
                <p key={p.en}>
                  <T v={p} />
                </p>
              ))}
            </div>
            <dl className="facts">
              <Fact name={words.role} value={work.role} />
              <Fact name={words.status} value={work.status} />
              {work.team ? <Fact name={words.team} value={work.team} /> : null}
              <Fact name={words.stack} value={work.stack.join(", ")} />
            </dl>
          </div>

          {recording ? <Clip video={recording.src} poster={recording.poster} width={recording.width} height={recording.height} alt={recording.alt} caption={recording.caption} /> : null}
          {work.slug === "putaranfile" ? (
            <figure className="media">
              <video src="/assets/film/putaranfile.mp4" poster="/assets/film/putaranfile.webp" width={1280} height={720} controls muted playsInline preload="metadata" />
              <figcaption>
                <T v={words.promo} />
              </figcaption>
            </figure>
          ) : null}
          {cover && !film ? (
            cover.video ? (
              <Clip video={cover.video} poster={cover.src} width={cover.width} height={cover.height} alt={cover.alt} />
            ) : (
              <Photo src={cover.src} width={cover.width} height={cover.height} alt={cover.alt} sizes="(max-width: 760px) 100vw, 90vw" />
            )
          ) : null}

          <h2 className="h2">
            <T v={words.how} />
          </h2>
          <ol className="how">
            {work.steps.map((step) => (
              <li key={step.name.en}>
                <h3 className="h3">
                  <T v={step.name} />
                </h3>
                <p>
                  <T v={step.text} />
                </p>
              </li>
            ))}
          </ol>

          {work.figures.length ? (
            <div className="pair">
              {work.figures.map((f) => (
                <Photo key={f.src} {...f} sizes="(max-width: 760px) 100vw, 45vw" />
              ))}
            </div>
          ) : null}

          {work.photos.length ? <Wall photos={work.photos} /> : null}

          {work.proof.length ? (
            <dl className="proof">
              {work.proof.map((p) => (
                <div key={p.label.en}>
                  <dt>
                    <T v={p.label} />
                    <small>
                      <T v={p.source} />
                    </small>
                  </dt>
                  <dd className="h1">
                    <T v={p.value} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {work.lesson && work.limits ? (
            <div className="pair pair-text">
              {([[words.lesson, work.lesson], [words.limits, work.limits]] as const).map(([name, value]) => (
                <div key={name.en}>
                  <h2 className="h3">
                    <T v={name} />
                  </h2>
                  <p>
                    <T v={value} />
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <Go to="work" slug={next.slug} className="band next" style={{ background: next.color }}>
        <span className="wrap">
          <span>
            <T v={words.next} />
          </span>
          <span className="h1">
            <T v={next.name} />
            <Arrow />
          </span>
        </span>
      </Go>
    </Page>
  );
}
