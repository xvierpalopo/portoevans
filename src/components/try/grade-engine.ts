import { createProgram, createTexture, loadImage } from "@/lib/gl";

type Lab = [number, number, number];
export type Stats = { mean: Lab; spread: Lab };
export type GradeState = { match: number; split: number; from: Stats; to: Stats };

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

function oklab(r: number, g: number, b: number): Lab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Average colour and spread of a picture, which is all a statistical colour match needs to know. */
export async function readStats(src: string): Promise<Stats> {
  const image = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = 80;
  canvas.height = 45;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, 80, 45);
  const { data } = context.getImageData(0, 0, 80, 45);
  const mean: Lab = [0, 0, 0];
  const square: Lab = [0, 0, 0];
  const count = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    const lab = oklab(linear(data[i]! / 255), linear(data[i + 1]! / 255), linear(data[i + 2]! / 255));
    for (let k = 0; k < 3; k++) {
      mean[k]! += lab[k]! / count;
      square[k]! += lab[k]! ** 2 / count;
    }
  }
  return { mean, spread: mean.map((m, k) => Math.sqrt(Math.max(1e-6, square[k]! - m * m))) as Lab };
}

const vertex = `
in vec2 grid;
out vec2 uv;
void main() { uv = grid; gl_Position = vec4(grid * 2. - 1., 0., 1.); }`;

const fragment = `
in vec2 uv;
uniform sampler2D map;
uniform vec3 fromMean, toMean, ratio;
uniform float match, split, line;
out vec4 color;
vec3 toLinear(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
vec3 toScreen(vec3 c) { c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
vec3 toLab(vec3 c) {
  vec3 lms = vec3(dot(c, vec3(.4122214708, .5363325363, .0514459929)), dot(c, vec3(.2119034982, .6806995451, .1073969566)), dot(c, vec3(.0883024619, .2817188376, .6299787005)));
  lms = pow(max(lms, 0.), vec3(1. / 3.));
  return vec3(dot(lms, vec3(.2104542553, .793617785, -.0040720468)), dot(lms, vec3(1.9779984951, -2.428592205, .4505937099)), dot(lms, vec3(.0259040371, .7827717662, -.808675766)));
}
vec3 fromLab(vec3 c) {
  vec3 lms = vec3(c.x + .3963377774 * c.y + .2158037573 * c.z, c.x - .1055613458 * c.y - .0638541728 * c.z, c.x - .0894841775 * c.y - 1.291485548 * c.z);
  lms = lms * lms * lms;
  return vec3(dot(lms, vec3(4.0767416621, -3.3077115913, .2309699292)), dot(lms, vec3(-1.2684380046, 2.6097574011, -.3413193965)), dot(lms, vec3(-.0041960863, -.7034186147, 1.707614701)));
}
void main() {
  vec3 raw = texture(map, uv).rgb;
  vec3 lab = toLab(toLinear(raw));
  vec3 graded = toScreen(fromLab(mix(lab, (lab - fromMean) * ratio + toMean, match)));
  vec3 c = uv.x < split ? raw : graded;
  color = vec4(mix(c, vec3(.953, .957, .937), 1. - step(line, abs(uv.x - split))), 1.);
}`;

export function mountGrade(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const program = createProgram(gl, vertex, fragment);
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = createTexture(gl, image);

  return {
    draw({ match, split, from, to }: GradeState) {
      const ratio = Math.min(window.devicePixelRatio, 2);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      program.set("fromMean", ...from.mean);
      program.set("toMean", ...to.mean);
      program.set("ratio", ...(from.spread.map((s, k) => Math.min(1.9, Math.max(0.5, to.spread[k]! / s))) as Lab));
      program.set("match", match);
      program.set("split", split);
      program.set("line", ratio / width);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy: () => gl.deleteTexture(texture),
  };
}
