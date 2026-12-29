import type { CSSProperties, ReactNode } from "react";
import { Bar } from "@/components/bar";
import { Block, Lit } from "@/components/lit";
import { Arrow, Photo } from "@/components/media";
import { Go, Out, T } from "@/components/site";
import type { Both, Photograph } from "@/content/both";
import { catalogue as words, covers, films, skills, type Work } from "@/content/work";
import { fit } from "@/lib/ems";
import { ReelInView } from "./film";

/** Names that read better on more than one line, on wide screens and on phones. */
const breaks: Record<string, { wide?: string[]; phone?: string[] }> = {
  "bahasa-dugong": { wide: ["Bahasa", "Dugong"], phone: ["Bahasa", "Dugong"] },
  "through-the-clock": { phone: ["Through", "The Clock"] },
  "customflow-snapbar": { wide: ["CustomFlow", "SnapBar"], phone: ["CustomFlow", "SnapBar"] },
  "agent-skills": { phone: ["Agent", "skills"] },
  "pacil-ai-brother": { wide: ["Pacil AI", "Brother"], phone: ["Pacil AI", "Brother"] },
};

const Lines = ({ lines, on }: { lines: string[]; on: "wide" | "phone" }) => (
  <span className="name-lines" data-for={on} aria-hidden="true">
    {lines.map((line) => (
      <span key={line} style={fit(line)}>
        {line}
      </span>
    ))}
  </span>
);

/** A name as wide as the page: every line gets the size that makes it touch both margins. */
export function Name({ work, as: Tag = "h1" }: { work: Work; as?: "h1" | "span" }) {
  const { wide = [work.name.id], phone = [work.name.id] } = breaks[work.slug] ?? {};
  return (
    <Tag className="name">
      <span className="sr-only">
        <T v={work.name} />
      </span>
      <Lines lines={wide} on="wide" />
      <Lines lines={phone} on="phone" />
    </Tag>
  );
}

/** What it is in one line, and the way in. `lead` keeps an in-site button primary when one exists. */
export const Way = ({ work, lead }: { work: Work; lead?: ReactNode }) => (
  <div className="way">
    <p>
      <T v={work.line} />
    </p>
    <div className="row">
      {lead}
      {work.links.map((link, i) => (
        <Out key={link.href} className={lead || i ? "btn btn-line" : "btn btn-key"} href={link.href}>
          <T v={link.label} />
        </Out>
      ))}
      {work.soon ? (
        <span className="soon">
          <T v={work.soon} />
        </span>
      ) : null}
    </div>
  </div>
);

/** The first screen of a project: its own light, the bar, and then whatever that project needs. */
export const Open = ({ work, lamp, cut, children }: { work: Work; lamp?: [string, string]; cut: string; children: ReactNode }) => (
  <Lit as="header" tone={work.slug} lamp={lamp} className="open" data-cut={cut}>
    <Bar />
    <div className="in">{children}</div>
  </Lit>
);

const Fact = ({ name, value }: { name: Both; value: Both | string }) => (
  <div>
    <dt>
      <T v={name} />
    </dt>
    <dd>{typeof value === "string" ? value : <T v={value} />}</dd>
  </div>
);
const Facts = ({ work }: { work: Work }) => (
  <dl className="who">
    <Fact name={words.role} value={work.role} />
    <Fact name={words.status} value={work.status} />
    <Fact name={words.stack} value={work.stack.join(", ")} />
    {work.team ? <Fact name={words.team} value={work.team} /> : null}
  </dl>
);

/** Why it exists, large enough to read from the sofa. `cut` moves the pieces around. */
export const Why = ({ work, cut = "side", children }: { work: Work; cut?: "side" | "wide" | "low"; children?: ReactNode }) => {
  const [first, ...others] = work.why;
  return (
    <section className="white why" data-cut={cut}>
      <div className="in">
        <p className="why-first">
          <T v={first!} />
        </p>
        <div className="why-rest">
          {others.map((p) => (
            <p key={p.en}>
              <T v={p} />
            </p>
          ))}
        </div>
        <Facts work={work} />
        {children}
      </div>
    </section>
  );
};

/** The steps. `words`: huge verbs down the page. `row`: side by side. `list`: a heading that waits while you read. */
export const How = ({ work, cut = "words", tone, title = words.how, children }: { work: Work; cut?: "words" | "row" | "list"; tone?: string; title?: Both; children?: ReactNode }) => {
  const inside = (
    <div className="in">
      <h2>
        <T v={title} />
      </h2>
      {children}
      <ol style={{ "--n": work.steps.length } as CSSProperties}>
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
  );
  return tone ? (
    <Lit tone={tone} className="how-it" data-cut={cut} lamp={["78%", "0%"]}>
      {inside}
    </Lit>
  ) : (
    <section className="white how-it" data-cut={cut}>
      {inside}
    </section>
  );
};

const Number = ({ proof, big }: { proof: Work["proof"][number]; big?: boolean }) => (
  <div data-big={big || undefined}>
    <dt>
      <T v={proof.label} />
      <small>
        <T v={proof.source} />
      </small>
    </dt>
    <dd style={fit(proof.value.id, proof.value.en)}>
      <T v={proof.value} />
    </dd>
  </div>
);

/** The numbers. One of them gets the whole width, the others stand under it. */
export const Proof = ({ work, lead = 0, cut = "over", lamp, children }: { work: Work; lead?: number; cut?: "over" | "steps" | "side"; lamp?: [string, string]; children?: ReactNode }) => (
  <Lit tone={work.slug} className="proofs" data-cut={cut} lamp={lamp}>
    <div className="in">
      {children}
      <dl>
        {cut === "steps" ? (
          work.proof.map((p) => <Number key={p.label.en} proof={p} />)
        ) : (
          <>
            <Number proof={work.proof[lead]!} big />
            {work.proof.map((p, i) => (i === lead ? null : <Number key={p.label.en} proof={p} />))}
          </>
        )}
      </dl>
    </div>
  </Lit>
);

/** Real pictures at their own proportions, never in a tidy grid. Phones swipe through them. */
export const Spread = ({ photos, cut = "a", tone, note }: { photos: Photograph[]; cut?: "a" | "b" | "c" | "d"; tone?: string; note?: Both }) => {
  if (!photos.length) return null;
  const inside = (
    <div className="in">
      <ul data-n={Math.min(photos.length, 5)}>
        {photos.map((photo) => (
          <li key={photo.src} style={{ "--r": (photo.width / photo.height).toFixed(3) } as CSSProperties}>
            <Block tilt={4}>
              <Photo src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes={photo.width > photo.height ? "(max-width: 760px) 88vw, 62vw" : "(max-width: 760px) 70vw, 36vw"} />
            </Block>
            <p>
              <T v={photo.caption} />
            </p>
          </li>
        ))}
      </ul>
      {note ? (
        <p className="spread-note">
          <T v={note} />
        </p>
      ) : null}
    </div>
  );
  return tone ? (
    <Lit tone={tone} className="spread" data-cut={cut}>
      {inside}
    </Lit>
  ) : (
    <section className="white spread" data-cut={cut}>
      {inside}
    </section>
  );
};

/** What came out of it and what is still missing, next to each other, in the same voice. */
export const After = ({ work }: { work: Work }) =>
  work.lesson && work.limits ? (
    <section className="white after-it">
      <div className="in">
        {([[words.lesson, work.lesson], [words.limits, work.limits]] as const).map(([name, value]) => (
          <div key={name.en}>
            <h2>
              <T v={name} />
            </h2>
            <p>
              <T v={value} />
            </p>
          </div>
        ))}
      </div>
    </section>
  ) : null;

/** The next project’s own set. The whole band is the link, and the camera flies into its film. */
export function Next({ work }: { work: Work }) {
  const film = films[work.slug];
  const cover = covers[work.slug];
  return (
    <Lit tone={work.slug} className="onward" lamp={["30%", "0%"]}>
      <Go to="work" slug={work.slug} className="in">
        <span className="onward-say">
          <T v={words.next} />
          <Arrow />
        </span>
        <Name work={work} as="span" />
        <span className="onward-film" data-screen>
          {film ? (
            <Block tilt={4}>
              <ReelInView film={film} />
            </Block>
          ) : cover ? (
            <Block tilt={4} className="cat-cover">
              <Photo {...cover} sizes="(max-width: 760px) 100vw, 72vw" />
            </Block>
          ) : (
            <span className="cat-names" aria-hidden="true">
              {skills.map(({ name }) => (
                <span key={name}>{name}</span>
              ))}
            </span>
          )}
        </span>
        <span className="onward-line">
          <T v={work.line} />
        </span>
      </Go>
    </Lit>
  );
}
