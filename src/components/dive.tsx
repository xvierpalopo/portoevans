import type { CSSProperties, ReactNode } from "react";
import "./dive.css";

type Props = {
  /** The heading inside, which also names the section. */
  id: string;
  /** Ground around the device: the colour of whatever came before. */
  from: string;
  color: string;
  /** Phones always get a phone. The rest is what wider screens see. */
  kind: "laptop" | "slab" | "cinema";
  /** Who looks over the top edge. */
  peek?: "vanvan" | "dugong" | "handy";
  /** Lumi’s eyes, in the camera housing. */
  eyes?: boolean;
  /** Which side the device turns in from. */
  turn?: 1 | -1;
  children: ReactNode;
};

/**
 * A project that starts inside a device. The section itself is the screen: it is laid out at full size, shown small in
 * a frame with the proportions of the visitor’s own screen, and the camera moves in until the frame has left the view.
 * Holding still is `position: sticky`, moving is a scroll timeline, so the page keeps its own scroll.
 */
export const Dive = ({ id, from, color, kind, peek, eyes, turn = 1, children }: Props) => (
  <section className="dive" data-scrub="dive" data-kind={kind} data-eyes={eyes || undefined} style={{ "--from": from, "--to": color, "--d": turn } as CSSProperties} aria-labelledby={id}>
    <div className="dive-cam scrub">
      <Deck />
      <div className="dive-lid scrub">
        {peek ? (
          // A plain img: it is a vector, there is nothing to optimise.
          <img className="dive-peek scrub" data-who={peek} src={`/assets/cast/peek-${peek}.svg`} alt="" loading="lazy" decoding="async" />
        ) : null}
        <i className="dive-back scrub" aria-hidden="true" />
        <i className="dive-frame scrub" aria-hidden="true" />
        <div className="dive-in scrub">{children}</div>
        <i className="dive-eye scrub" aria-hidden="true">
          {eyes ? (
            <>
              <b />
              <b />
            </>
          ) : null}
        </i>
      </div>
      {kind === "cinema" ? <Rows /> : null}
    </div>
  </section>
);

const KEYS = [14, 14, 14, 13, 12];
/** The lower half of the laptop, seen from the seat in front of it. */
const Deck = () => (
  <div className="dive-deck scrub" aria-hidden="true">
    <svg viewBox="0 0 1000 620" preserveAspectRatio="none">
      <rect width="1000" height="620" rx="26" fill="#dcdee2" />
      <rect x="86" y="34" width="828" height="292" rx="14" fill="#c3c6cc" />
      {KEYS.flatMap((n, row) => {
        const w = (812 - (n - 1) * 8) / n;
        return Array.from({ length: n }, (_, i) => <rect key={`${row}-${i}`} x={94 + i * (w + 8)} y={42 + row * 47} width={w} height="39" rx="6" fill="#232427" />);
      })}
      {[94, 156, 218, 282, 650, 716, 780, 846].map((x, i) => (
        <rect key={x} x={x} y="277" width={i === 7 ? 60 : 56} height="41" rx="6" fill="#232427" />
      ))}
      <rect x="348" y="277" width="294" height="41" rx="6" fill="#232427" />
      <rect x="322" y="352" width="356" height="236" rx="14" fill="#cfd2d7" stroke="#b7bac0" strokeWidth="2" />
    </svg>
    <i />
  </div>
);

/** The backs of the seats in front of you. They drop away as the screen comes closer. */
const Rows = () => (
  <div className="dive-rows scrub" aria-hidden="true">
    {[0, 1].map((row) => (
      <svg key={row} viewBox="0 0 1200 150" preserveAspectRatio="xMidYMax slice">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d="M8 150V52C8 22 24 8 54 8s46 14 46 44v98Z" transform={`translate(${i * 112 - (row ? 56 : 8)} 0)`} fill={row ? "#8f2529" : "#701c20"} />
        ))}
      </svg>
    ))}
  </div>
);
