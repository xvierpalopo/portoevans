import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { demos } from "@/components/demos";
import { Device, LaptopBase, Lean, Takes, type DeviceKind } from "@/components/device";
import { Arrow, Clip, Film, Photo } from "@/components/media";
import { Go, Out, T } from "@/components/site";
import type { Both } from "@/content/both";
import { home } from "@/content/home";
import { YELLOW } from "@/content/objects";
import { catalogue, recordings, skills, works, type Work } from "@/content/work";
import { Page } from "./page";
import { Wall } from "./wall";
import "./work.css";

/** What each project looks like from outside, on the thing it runs on. Real screens, stills and Evans’ own photo. */
type Face = { kind: DeviceKind; src: string; width: number; height: number };
const faces: Record<string, Face> = {
  putaranfile: { kind: "laptop", src: "/assets/film/putaranfile.webp", width: 1280, height: 720 },
  "bahasa-dugong": { kind: "laptop", src: "/assets/work/dugong-aja.webp", width: 1452, height: 840 },
  toolmate: { kind: "phone", src: "/assets/work/toolmate-scan.webp", width: 420, height: 909 },
  "lumi-lite": { kind: "laptop", src: "/assets/work/lumi-lite-panel.webp", width: 1600, height: 900 },
  titiket: { kind: "laptop", src: "/assets/work/titiket-gbk.webp", width: 1120, height: 718 },
  "through-the-clock": { kind: "screen", src: "/assets/film/through-the-clock.webp", width: 1280, height: 720 },
  peniruwarna: { kind: "screen", src: "/assets/photos/shanghai-skyline.webp", width: 1446, height: 808 },
};

const FaceOf = ({ work, sizes, first }: { work: Work; sizes: string; first?: boolean }) => {
  const face = faces[work.slug];
  if (face)
    return (
      <Device kind={face.kind} ratio={face.width / face.height}>
        <Image src={face.src} alt="" width={face.width} height={face.height} sizes={sizes} preload={first} />
      </Device>
    );
  // SnapBar is a window from the menu bar, so it stands on its own.
  if (work.slug === "customflow-snapbar")
    return (
      <span className="face-window" data-screen>
        <Image src="/assets/demo/snapbar-2.webp" alt="" width={700} height={900} sizes={sizes} />
      </span>
    );
  // The skills are text files. Their names are the picture.
  return (
    <Device kind="laptop">
      <span className="face-names">
        {skills.map((skill) => (
          <span key={skill.name}>{skill.name}</span>
        ))}
      </span>
    </Device>
  );
};
const kindOf = (work: Work) => faces[work.slug]?.kind ?? (work.slug === "customflow-snapbar" ? "window" : "laptop");

export const Catalogue = () => (
  <Page color={YELLOW} tab={catalogue.tab} title={catalogue.title} lead={catalogue.lead}>
    <Lean>
      <ul className="works">
        {works.map((work, i) => (
          <li key={work.slug} data-scrub="cover" data-kind={kindOf(work)} style={{ background: work.color }}>
            <Go to="work" slug={work.slug} data-lean="">
              <span className="works-words">
                <span className="h1">
                  <T v={work.name} />
                </span>
                <span className="works-line">
                  <strong>
                    <T v={work.kind} />
                  </strong>
                  <span>
                    <T v={work.line} />
                  </span>
                </span>
              </span>
              <span className="works-face">
                <span className="works-rise scrub">
                  <span className="works-lean">
                    <FaceOf work={work} sizes="(max-width: 760px) 74vw, 34vw" first={!i} />
                  </span>
                </span>
              </span>
            </Go>
          </li>
        ))}
      </ul>
    </Lean>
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

/** The two Mac apps run on a Mac here too: their demo is the screen, and the keyboard goes under it. */
const OnMac = ({ children }: { children: ReactNode }) => (
  <div className="on-mac device" data-kind="laptop">
    <div className="device-scene">
      {children}
      <LaptopBase />
    </div>
  </div>
);

/** What you can do or watch, first thing on the page. */
function Stage({ work }: { work: Work }) {
  if (work.slug === "through-the-clock") return <Film video="bYup-YE8e2g" still={work.cover!.src} title={work.name} label={home.film.play} />;
  const mac = work.slug === "putaranfile" || work.slug === "lumi-lite";
  const demo = mac ? <OnMac>{demos[work.slug]}</OnMac> : demos[work.slug];
  const recording = recordings[work.slug];
  if (!recording) return demo;
  const { src, poster, width, height } = recording;
  return (
    <Takes
      words={{ recording: catalogue.recording, try: catalogue.tryIt }}
      demo={demo}
      recording={
        <figure className="recorded">
          <Device kind="laptop" ratio={width / height}>
            <Clip video={src} poster={poster} width={width} height={height} alt={{ id: `${work.name.id}: ${catalogue.recorded.id}`, en: `${work.name.en}: ${catalogue.recorded.en}` }} />
          </Device>
          <figcaption className="note">
            <T v={catalogue.recorded} />
          </figcaption>
        </figure>
      }
    />
  );
}

export function WorkPage({ work }: { work: Work }) {
  const next = works[(works.indexOf(work) + 1) % works.length]!;
  const { cover } = work;
  const film = work.slug === "through-the-clock";
  const words = catalogue;
  const promo = work.slug === "putaranfile";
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
      <section className="band band-top work-stage" style={{ background: work.color }}>
        <div className="wrap">
          <Stage work={work} />
        </div>
      </section>

      <section className="white">
        <div className="wrap split split-top">
          <div className="prose prose-big work-why">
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
      </section>

      {cover && !film ? (
        <section className="band work-show" style={{ background: work.color }}>
          <div className="wrap">
            {promo ? (
              <figure className="work-promo" data-scrub="cover">
                <div className="work-tilt scrub">
                  <Device kind="screen" ratio={16 / 9}>
                    <video src="/assets/film/putaranfile.mp4" poster="/assets/film/putaranfile.webp" width={1280} height={720} controls muted playsInline preload="metadata" />
                  </Device>
                </div>
                <figcaption className="note">
                  <T v={words.promo} />
                </figcaption>
              </figure>
            ) : null}
            <div className="work-cover" data-scrub="cover">
              <div className="work-tilt scrub">
                {/* Three phones side by side already are the picture. */}
                {work.slug === "toolmate" ? (
                  <Clip video={cover.video!} poster={cover.src} width={cover.width} height={cover.height} alt={cover.alt} />
                ) : (
                  <Device kind="laptop" ratio={cover.width / cover.height}>
                    {cover.video ? (
                      <Clip video={cover.video} poster={cover.src} width={cover.width} height={cover.height} alt={cover.alt} />
                    ) : (
                      <Photo src={cover.src} width={cover.width} height={cover.height} alt={cover.alt} sizes="(max-width: 760px) 90vw, 70vw" />
                    )}
                  </Device>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="white">
        <div className="wrap">
          <div className="work-how">
            <h2 className="h1">
              <T v={words.how} />
            </h2>
            <ol>
              {work.steps.map((step) => (
                <li key={step.name.en} data-scrub="cover">
                  <i className="work-rule scrub" aria-hidden="true" />
                  <h3 className="h2">
                    <T v={step.name} />
                  </h3>
                  <p>
                    <T v={step.text} />
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {work.photos.length ? <Wall photos={work.photos} /> : null}
          {work.figures.length ? (
            <div className="pair work-figures">
              {work.figures.map((f) => (
                <Photo key={f.src} {...f} sizes={work.figures.length > 1 ? "(max-width: 760px) 100vw, 45vw" : "(max-width: 760px) 100vw, 90vw"} />
              ))}
            </div>
          ) : null}

          {work.proof.length ? (
            <dl className="work-proof">
              {work.proof.map((p) => (
                <div key={p.label.en}>
                  <dt>
                    <T v={p.label} />
                    <small>
                      <T v={p.source} />
                    </small>
                  </dt>
                  <dd>
                    <T v={p.value} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {work.lesson && work.limits ? (
            <div className="work-after">
              {([[words.lesson, work.lesson], [words.limits, work.limits]] as const).map(([name, value], i) => (
                <div key={name.en} style={i ? undefined : ({ background: work.color } as CSSProperties)}>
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

      <Lean>
        <Go to="work" slug={next.slug} className="onward" data-lean="" data-scrub="cover" data-kind={kindOf(next)} style={{ background: next.color }}>
          <span className="wrap">
            <span className="onward-words">
              <span>
                <T v={words.next} />
              </span>
              <span className="h1">
                <T v={next.name} />
                <Arrow />
              </span>
              <span className="lead">
                <T v={next.line} />
              </span>
            </span>
            <span className="onward-face scrub">
              <span className="works-lean">
                <FaceOf work={next} sizes="(max-width: 760px) 90vw, 55vw" />
              </span>
            </span>
          </span>
        </Go>
      </Lean>
    </Page>
  );
}
