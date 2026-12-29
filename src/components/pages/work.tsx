import type { ReactNode } from "react";
import { Cinema } from "@/components/cinema";
import { Footer } from "@/components/footer";
import { Block, Lit } from "@/components/lit";
import { Photo } from "@/components/media";
import { T, Title } from "@/components/site";
import { Go } from "@/components/site";
import { Catalogue as Reels, type Entry } from "@/components/work/catalogue";
import { Chapters, Loud } from "@/components/work/film";
import { Grade } from "@/components/work/grade";
import { After, How, Name, Next, Open, Proof, Spread, Way, Why } from "@/components/work/parts";
import { Stand } from "@/components/work/stand";
import { arena } from "@/content/arena";
import type { Both, Photograph } from "@/content/both";
import { grade, screens, shelf, songs, stadium } from "@/content/demos";
import { recordings } from "@/content/recordings";
import { catalogue as words, covers, films, skills, works, type Work } from "@/content/work";
import { fit } from "@/lib/ems";
import { toneOf } from "@/lib/tones";
import "./work.css";

const Frame = ({ tone, tab, children }: { tone: string; tab: Both; children: ReactNode }) => (
  <>
    <style>{`:root{--ground:${toneOf(tone).deep}}`}</style>
    <Title v={tab} />
    <main>{children}</main>
    <Footer />
  </>
);

const entries: Entry[] = works.map(({ slug, name, kind, line }) => ({ slug, name, kind, line, size: fit(name.id, name.en), film: films[slug] ?? null, cover: covers[slug] ?? null }));

export const Catalogue = () => (
  <Frame tone={works[0]!.slug} tab={words.tab}>
    <Reels items={entries} title={words.title} lead={words.lead} extra={skills.map(({ name }) => name)} />
  </Frame>
);

/** The recording of one of the five products, with its parts to jump to. */
const Take = ({ work, tilt, className }: { work: Work; tilt?: number; className?: string }) => (
  <Chapters film={recordings[work.slug]!} alt={{ id: `${work.name.id}: ${words.film.id}`, en: `${work.name.en}: ${words.film.en}` }} label={words.chapters} tilt={tilt} className={className} />
);
/** Fresh stills from the recording, or the screens the project already had. */
const stillsOf = (work: Work): Photograph[] => {
  const { stills } = recordings[work.slug]!;
  return stills.length ? stills : work.figures;
};

/*
 * Every project gets its own composition out of the same parts. What stays the same is the type, the margins and the
 * way things move.
 */

/** The ring opens over whatever is on the desktop, so the film stands in front of the name. */
const PutaranFile = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="over">
      <Name work={work} />
      <Take work={work} />
      <Way work={work} />
    </Open>
    <Why work={work} cut="side" />
    <Stand make="ring" tone={work.slug} alt={{ id: "Cincin kaca PutaranFile", en: "The PutaranFile glass ring" }} className="stand-list">
      <h2>
        <T v={words.how} />
      </h2>
      <ol>
        {work.steps.map((step) => (
          <li key={step.name.en}>
            <h3>
              <T v={step.name} />
            </h3>
            <p>
              <T v={step.text} />
            </p>
          </li>
        ))}
      </ol>
    </Stand>
    <Spread photos={stillsOf(work)} cut="a" />
    <section className="cinema promo">
      <Loud video="/assets/film/putaranfile.mp4" poster="/assets/film/putaranfile.webp" title={words.promo} sound={words.sound} />
      <p className="in">
        <T v={words.promo} />
      </p>
    </section>
    <Proof work={work} cut="over" lamp={["72%", "0%"]} />
    <After work={work} />
  </>
);

/** Two lines of name, the film on the second, and then the thing itself: lines you can read out loud. */
const Dugong = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="step" lamp={["78%", "0%"]}>
      <Name work={work} />
      <Take work={work} />
      <Way work={work} />
    </Open>
    <section className="white songs">
      <div className="in">
        <h2>
          <T v={songs.title} />
        </h2>
        <ul>
          {songs.lines.map((line) => (
            <li key={line.code}>
              <span lang={line.code} className="songs-text">
                {line.text}
              </span>
              <span className="songs-read" lang="id">
                {line.read}
              </span>
              <span className="songs-means">
                <T v={line.language} />. <T v={line.means} />
              </span>
            </li>
          ))}
        </ul>
        <p className="spread-note">
          <T v={songs.note} />
        </p>
      </div>
    </section>
    <Proof work={work} cut="over" lamp={["24%", "0%"]} />
    <Why work={work} cut="wide" />
    <Spread photos={stillsOf(work)} cut="b" />
    <How work={work} cut="row" tone={work.slug} />
    <After work={work} />
  </>
);

/** A phone app, so everything stands up. */
const ToolMate = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="tall" lamp={["70%", "0%"]}>
      <Name work={work} />
      <Take work={work} />
      <Way work={work} />
    </Open>
    <Why work={work} cut="low" />
    <Lit tone={work.slug} className="phones" lamp={["50%", "0%"]}>
      <div className="in">
        <h2>
          <T v={words.how} />
        </h2>
        <ol>
          {work.steps.map((step, i) => (
            <li key={step.name.en}>
              <Block tilt={6}>
                <Photo {...screens[i]!} width={1170} height={2532} sizes="(max-width: 760px) 70vw, 22vw" />
              </Block>
              <h3>
                <T v={step.name} />
              </h3>
              <p>
                <T v={step.text} />
              </p>
            </li>
          ))}
        </ol>
      </div>
    </Lit>
    <Spread photos={work.photos} cut="c" />
    <Proof work={work} lead={1} cut="side" />
    <After work={work} />
  </>
);

/** It hides at the top of the screen, so here it hangs from the top of the page and the name stands below. */
const LumiLite = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="hang" lamp={["50%", "-10%"]}>
      <Take work={work} tilt={3} />
      <Name work={work} />
      <Way work={work} />
    </Open>
    <Why work={work} cut="wide" />
    <Stand make="pill" tone={work.slug} alt={{ id: "Lumi Lite yang terlipat, dengan dua mata piksel", en: "Lumi Lite folded up, with its two pixel eyes" }} className="stand-list stand-row">
      <h2>
        <T v={words.how} />
      </h2>
      <ol>
        {work.steps.map((step) => (
          <li key={step.name.en}>
            <h3>
              <T v={step.name} />
            </h3>
            <p>
              <T v={step.text} />
            </p>
          </li>
        ))}
      </ol>
    </Stand>
    <Spread photos={stillsOf(work)} cut="c" />
    <Proof work={work} cut="steps" lamp={["76%", "0%"]} />
    <After work={work} />
  </>
);

/** The view from a seat: the film lies down like a pitch and stands up as you come closer. Then all the seats. */
const Titiket = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="seat" lamp={["50%", "0%"]}>
      <Name work={work} />
      <Way work={work} />
      <Take work={work} tilt={2} />
    </Open>
    <Why work={work} cut="side" />
    <Stand make="seats" tone={work.slug} alt={stadium.alt} className="stand-number">
      <p className="stand-value" style={fit(work.proof[0]!.value.id)}>
        <T v={work.proof[0]!.value} />
      </p>
      <p className="stand-text">
        <T v={stadium.note} />
      </p>
    </Stand>
    <How work={work} cut="words" />
    <Spread photos={stillsOf(work)} cut="b" />
    <Proof work={{ ...work, proof: work.proof.slice(1) }} cut="over" lamp={["70%", "0%"]} />
    <After work={work} />
  </>
);

/** A film doesn’t need a page around it. The lights go down, it plays, and then the people who were there. */
const Clock = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="film" lamp={["40%", "0%"]}>
      <Name work={work} />
    </Open>
    <section className="cinema">
      <Cinema video="/assets/film/artfest.mp4" small="/assets/film/artfest-sm.mp4" poster={work.cover!.src} title={work.name} sound={words.sound} youtube="bYup-YE8e2g" />
    </section>
    <Lit tone={work.slug} className="credits" lamp={["66%", "0%"]}>
      <div className="in">
        <Way work={work} />
        <ol>
          {work.steps.map((step) => (
            <li key={step.name.en}>
              <h3>
                <T v={step.name} />
              </h3>
              <p>
                <T v={step.text} />
              </p>
            </li>
          ))}
        </ol>
      </div>
    </Lit>
    <Why work={work} cut="low" />
    <Spread photos={work.photos} cut="d" tone={work.slug} />
  </>
);

/** The page opens on the thing the panel does, with the panel’s own output. */
const Peniruwarna = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="grade" lamp={["20%", "0%"]}>
      <Grade words={grade} name={<Name work={work} />} way={<Way work={work} />} />
    </Open>
    <Why work={work} cut="low" />
    <Stand make="cube" tone={work.slug} alt={grade.cube.alt} tables={grade.looks.map(({ table }) => table)} className="stand-cube">
      <h2>
        <T v={grade.cube.title} />
      </h2>
      <p className="stand-text">
        <T v={grade.cube.text} />
      </p>
    </Stand>
    <How work={work} cut="list" />
    <Proof work={work} cut="side" lamp={["80%", "0%"]}>
      <ol className="layers">
        {grade.layers.map(({ name, text }) => (
          <li key={name}>
            <strong>{name}</strong>
            <span>
              <T v={text} />
            </span>
          </li>
        ))}
      </ol>
    </Proof>
    <After work={work} />
  </>
);

/** Two tools that never meet, so each one gets half of everything. */
const Pair = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="pair" lamp={["76%", "0%"]}>
      <Name work={work} />
      <div className="shelves">
        {shelf.shots.map((shot) => (
          <Block key={shot.src} tilt={7} data-screen>
            <Photo {...shot} sizes="(max-width: 760px) 60vw, 26vw" />
          </Block>
        ))}
      </div>
      <Way work={work} />
      <p className="spread-note">
        <T v={shelf.note} />
      </p>
    </Open>
    <Why work={work} cut="low" />
    <How work={work} cut="words" tone={work.slug} />
    <After work={work} />
    <Proof work={work} lead={1} cut="over" lamp={["30%", "0%"]} />
  </>
);

/** Text files. The names are the picture. */
const Skills = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="names" lamp={["30%", "0%"]}>
      <Name work={work} />
      <Way work={work} />
      <ul className="names">
        {skills.map(({ name, task, does }) => (
          <li key={name}>
            <strong style={fit(name)}>{name}</strong>
            <span>
              <b>
                <T v={task} />
                {/* A question already has its mark. */}
                {task.id.endsWith("?") ? null : "."}
              </b>{" "}
              <T v={does} />
            </span>
          </li>
        ))}
      </ul>
    </Open>
    <Why work={work} cut="wide" />
    <How work={work} cut="row" tone={work.slug} />
    <After work={work} />
    <Proof work={work} lead={1} cut="side" />
  </>
);

/** A 3D game that lives in its own app: play inside /arena first, then the screenshot right underneath. */
const Pacil = ({ work }: { work: Work }) => (
  <>
    <Open work={work} cut="game" lamp={["80%", "-4%"]}>
      <Name work={work} />
      <Way
        work={work}
        lead={
          <Go to="arena" className="btn btn-key">
            <T v={arena.card.link} />
          </Go>
        }
      />
      <Block tilt={4} data-screen className="game-shot">
        <Photo {...arena.card.shot} sizes="(max-width: 760px) 100vw, 92vw" />
      </Block>
    </Open>
    <Why work={work} cut="side" />
    <How work={work} cut="words" tone={work.slug} />
    <Proof work={work} cut="over" lamp={["72%", "0%"]} />
    <After work={work} />
  </>
);

const pages: Record<string, (props: { work: Work }) => ReactNode> = {
  putaranfile: PutaranFile,
  "bahasa-dugong": Dugong,
  toolmate: ToolMate,
  "lumi-lite": LumiLite,
  titiket: Titiket,
  "through-the-clock": Clock,
  peniruwarna: Peniruwarna,
  "customflow-snapbar": Pair,
  "agent-skills": Skills,
  "pacil-ai-brother": Pacil,
};

export function WorkPage({ work }: { work: Work }) {
  const Body = pages[work.slug]!;
  return (
    <Frame tone={work.slug} tab={{ id: `${work.name.id}, Evans Kano`, en: `${work.name.en}, Evans Kano` }}>
      <Body work={work} />
      <Next work={works[(works.indexOf(work) + 1) % works.length]!} />
    </Frame>
  );
}
