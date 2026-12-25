// Vanvan standing, for the footer, the loading screen and the error pages. Only his own mouths are swapped, nothing is
// redrawn. Run after build.mjs: node tools/cast/stand.mjs
import { readFileSync, writeFileSync } from "node:fs";

const dir = new URL("../../public/assets/cast/", import.meta.url);
const { layers } = JSON.parse(readFileSync(new URL("vanvan.json", dir), "utf8"));
const order = ["hairBack", "neck", "body", "armL", "armR", "ears", "face", "scleraL", "scleraR", "pupilL", "pupilR", "lashL", "lashR", "browL", "browR", "nose", "MOUTH", "hairFront", "glasses"];

for (const [name, mouth] of Object.entries({ standing: "happy", oops: "oops", hmm: "hmm" })) {
  const art = order.map((layer) => layers[layer === "MOUTH" ? mouth : layer].svg).join("");
  // From his hair to the soles of his shoes, so he can stand on a line.
  writeFileSync(new URL(`vanvan-${name}.svg`, dir), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="159 26 194 453.5" width="388" height="907">${art}</svg>`);
}
