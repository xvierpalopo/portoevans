import type { CSSProperties } from "react";
import { Lit } from "@/components/lit";
import { T } from "@/components/site";
import { photoWords, roll } from "@/content/roll";
import { Strip } from "./strip";
import "./roll.css";

/**
 * A dark room with one warm lamp. The colour is almost none on purpose: these photos bring their own yellow jackets,
 * blue stages and red curtains, and any stronger ground would argue with one of them.
 */
const room = { "--deep": "#120b07", "--mid": "#46291a", "--key": "#ffd9ac" } as CSSProperties;

export const Roll = () => (
  <Lit tone="tools" className="roll" style={room} lamp={["30%", "-10%"]} aria-labelledby="roll">
    <div className="wrap roll-head">
      <h2 id="roll" className="h1">
        <T v={roll.title} />
      </h2>
      <p className="lead">
        <T v={roll.text} />
      </p>
    </div>
    <Strip prints={roll.prints} words={photoWords} />
  </Lit>
);
