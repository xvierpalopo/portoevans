/**
 * Stacks the layers from build.mjs back into one still picture per character, for the ones that look over the edge
 * of a device on the front page. Nothing is redrawn.
 *
 *   node tools/cast/peek.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
const pick = {
  vanvan: { view: "150 18 212 200", layers: ["hairBack", "neck", "body", "ears", "face", "scleraL", "scleraR", "pupilL", "pupilR", "lashL", "lashR", "browL", "browR", "nose", "happy", "hairFront", "glasses"] },
  dugong: { view: "80 30 340 340", layers: ["tail", "torso", "flipperL", "head", "scleraL", "scleraR", "pupilL", "pupilR", "snoutHappy", "flipperR"] },
  handy: { view: "0 0 200 200", layers: ["happy"] },
};
for (const [name, { view, layers }] of Object.entries(pick)) {
  const j = JSON.parse(readFileSync(`public/assets/cast/${name}.json`));
  const [x, y, w, h] = view.split(" ");
  writeFileSync(`public/assets/cast/peek-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${w * 2}" height="${h * 2}">${j.defs ?? ""}${layers.map((l) => j.layers[l].svg).join("")}</svg>\n`);
}
