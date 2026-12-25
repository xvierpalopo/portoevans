import { createProgram, createTexture, loadImage } from "@/lib/gl";

const vertex = `
in vec2 grid;
out vec2 uv;
void main() { uv = grid; gl_Position = vec4(grid * 2. - 1., 0., 1.); }`;

/** A table is a 33-step cube laid out as a strip: red runs right inside each tile, green down, one tile per blue. */
const fragment = `
in vec2 uv;
uniform sampler2D map, before, after;
uniform float blend, match, split;
out vec4 color;
vec3 look(sampler2D table, vec3 c) {
  float b = c.b * 32.;
  float low = floor(min(b, 31.));
  vec2 at = vec2((c.r * 32. + .5) / 1089., 1. - (c.g * 32. + .5) / 33.);
  return mix(texture(table, at + vec2(low / 33., 0.)).rgb, texture(table, at + vec2((low + 1.) / 33., 0.)).rgb, b - low);
}
float speck(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main() {
  vec3 raw = texture(map, uv).rgb;
  vec3 c = raw;
  if (uv.x > split) {
    vec3 seen = blend >= 1. ? look(after, raw) : mix(look(before, raw), look(after, raw), blend);
    // The same as the opacity of the panel’s own layer in After Effects.
    c = mix(raw, seen, match);
  }
  color = vec4(c + (speck(gl_FragCoord.xy) - .5) / 255., 1.);
}`;

export type GradeState = { blend: number; match: number; split: number };

/** The photo with a colour table on the right of the line. Swapping tables crossfades from the one before. */
export async function mountGrade(canvas: HTMLCanvasElement, photo: string) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = createProgram(gl, vertex, fragment);
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  program.unit("map", 0);
  program.unit("before", 1);
  program.unit("after", 2);
  const image = await loadImage(photo);
  gl.activeTexture(gl.TEXTURE0);
  const map = createTexture(gl, image);
  const tables = new Map<string, WebGLTexture>();
  let shown: WebGLTexture | null = null;

  return {
    /** Fetches a table once and puts it on the right of the line. */
    async table(src: string) {
      if (!tables.has(src)) {
        const image = await loadImage(src);
        gl.activeTexture(gl.TEXTURE2);
        tables.set(src, createTexture(gl, image));
      }
      const next = tables.get(src)!;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, shown ?? next);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, next);
      shown = next;
    },
    draw({ blend, match, split }: GradeState) {
      const ratio = Math.min(window.devicePixelRatio, 2);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      program.set("blend", Math.min(1, Math.max(0, blend)));
      program.set("match", match);
      program.set("split", split);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    // The context stays with its canvas, so the same canvas can be mounted again.
    destroy() {
      for (const table of tables.values()) gl.deleteTexture(table);
      gl.deleteTexture(map);
    },
  };
}
export type GradeEngine = NonNullable<Awaited<ReturnType<typeof mountGrade>>>;
