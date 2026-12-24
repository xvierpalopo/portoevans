/**
 * Turns screen recordings into what the project pages show: npm run rekaman
 *
 * Put the raw files in inbox/rekaman/, with “lumi” or “putaran” somewhere in the name (.mov or .mp4). Each becomes
 * public/assets/film/<slug>-rekaman.mp4 with a poster, and an entry in src/content/recordings.json. A slug without a
 * raw file keeps whatever it had; `npm run rekaman -- --hapus lumi-lite` takes one off the site again.
 *
 * Pacing is optional. Next to lumi.mov, write lumi.json:
 *   {
 *     "cuts":  [{ "from": 0, "to": 4, "speed": 1 }, { "from": 9, "to": 20, "speed": 3 }],
 *     "zooms": [{ "at": 2, "to": 3.5, "x": 0.5, "y": 0.1, "scale": 1.8 }]
 *   }
 * Seconds in the raw file. Without cuts the whole recording is used. A zoom eases in at `at`, holds until `to`, eases
 * out again, and keeps the point x, y (0 to 1) in the middle as far as the edges allow.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, parse } from "node:path";

const RAW = "inbox/rekaman";
const OUT = "public/assets/film";
const LIST = "src/content/recordings.json";
const SLUGS = { "lumi-lite": /lumi/i, putaranfile: /putaran/i };
/** Longest side. Text in a recording stays sharp on a large screen without the file getting heavy. */
const LONG = 1920;
const EASE = 0.7;

const run = (tool, args) => {
  const { status, stdout, stderr } = spawnSync(tool, args, { encoding: "utf8", maxBuffer: 1 << 28 });
  if (status !== 0) throw new Error(`${tool} gagal:\n${stderr.trim().split("\n").slice(-6).join("\n")}`);
  return stdout;
};
const list = existsSync(LIST) ? JSON.parse(readFileSync(LIST, "utf8")) : {};
const save = () => writeFileSync(LIST, `${JSON.stringify(list, null, 2)}\n`);

const drop = process.argv.indexOf("--hapus");
if (drop > 0) {
  const slug = process.argv[drop + 1];
  if (!(slug in SLUGS)) throw new Error(`Pilih salah satu: ${Object.keys(SLUGS).join(", ")}`);
  for (const ext of ["mp4", "webp"]) rmSync(join(OUT, `${slug}-rekaman.${ext}`), { force: true });
  delete list[slug];
  save();
  console.log(`${slug}: dicabut dari situs`);
  process.exit(0);
}

function probe(file) {
  const { streams, format } = JSON.parse(run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,avg_frame_rate:stream_side_data=rotation:format=duration", "-of", "json", file]));
  const [a, b] = streams[0].avg_frame_rate.split("/").map(Number);
  const turned = Math.abs(streams[0].side_data_list?.find((d) => d.rotation)?.rotation ?? 0) % 180 === 90;
  const { width, height } = streams[0];
  return { width: turned ? height : width, height: turned ? width : height, fps: Math.min(60, Math.round(a / (b || 1)) || 30), seconds: Number(format.duration) };
}

const even = (n) => Math.round(n / 2) * 2;
const near = (n) => Number(n.toFixed(4));

/** Checks the sidecar early, so a typing mistake says what is wrong instead of failing inside ffmpeg. */
function pacing(file, seconds) {
  if (!existsSync(file)) return { cuts: [{ from: 0, to: seconds, speed: 1 }], zooms: [] };
  const { cuts = [{ from: 0, to: seconds }], zooms = [] } = JSON.parse(readFileSync(file, "utf8"));
  for (const { from, to, speed = 1 } of cuts) if (!(from >= 0 && to > from && speed > 0)) throw new Error(`${file}: potongan ${from} sampai ${to} tidak masuk akal`);
  for (const { at, to, x, y, scale } of zooms) if (!(at >= 0 && to > at && scale >= 1 && x >= 0 && x <= 1 && y >= 0 && y <= 1)) throw new Error(`${file}: zoom di detik ${at} tidak masuk akal`);
  return { cuts: cuts.map((c) => ({ speed: 1, ...c, to: Math.min(c.to, seconds) })), zooms };
}

/** A number in the raw file’s own time that eases from one value to the next and back. */
function track(zooms, rest, pick) {
  return zooms.reduce((sum, z) => {
    const up = `clip((it-${near(z.at)})/${EASE},0,1)`;
    const down = `clip((it-${near(z.to)})/${EASE},0,1)`;
    const s = (t) => `(${t}*${t}*(3-2*${t}))`;
    return `${sum}+(${near(pick(z) - rest)})*(${s(up)}-${s(down)})`;
  }, `${rest}`);
}

for (const [slug, name] of Object.entries(SLUGS)) {
  const found = (existsSync(RAW) ? readdirSync(RAW) : []).filter((f) => /\.(mov|mp4)$/i.test(f) && name.test(f));
  if (!found.length) {
    console.log(`${slug}: ${list[slug] ? "tidak ada file baru, yang lama tetap dipakai" : "belum ada rekaman"}`);
    continue;
  }
  // The newest take wins.
  const file = found.sort((a, b) => statSync(join(RAW, b)).mtimeMs - statSync(join(RAW, a)).mtimeMs)[0];
  if (found.length > 1) console.log(`${slug}: ada ${found.length} file, dipakai yang terbaru`);
  const raw = join(RAW, file);
  const { width, height, fps, seconds } = probe(raw);
  const { cuts, zooms } = pacing(join(RAW, `${parse(file).name}.json`), seconds);
  const fit = Math.min(1, LONG / Math.max(width, height));
  const [w, h] = [even(width * fit), even(height * fit)];

  const z = track(zooms, 1, (o) => o.scale);
  const x = track(zooms, 0.5, (o) => o.x);
  const y = track(zooms, 0.5, (o) => o.y);
  // zoompan counts in output frames, so the picture is brought to one frame rate first. It zooms on the full-size frame.
  const zoom = zooms.length ? `,zoompan=z='${z}':x='clip((${x})*iw-iw/zoom/2,0,iw-iw/zoom)':y='clip((${y})*ih-ih/zoom/2,0,ih-ih/zoom)':d=1:s=${w}x${h}:fps=${fps}` : `,scale=${w}:${h}:flags=lanczos`;
  const head = `[0:v]fps=${fps},setpts=PTS-STARTPTS${zoom},setsar=1,format=yuv420p`;
  const parts = cuts.map((c, i) => `[v${i}]trim=${near(c.from)}:${near(c.to)},setpts=(PTS-STARTPTS)/${near(c.speed)},fps=${fps}[c${i}]`);
  const graph = `${head},split=${cuts.length}${cuts.map((_, i) => `[v${i}]`).join("")};${parts.join(";")};${cuts.map((_, i) => `[c${i}]`).join("")}concat=n=${cuts.length}:v=1:a=0[out]`;

  mkdirSync(OUT, { recursive: true });
  const src = join(OUT, `${slug}-rekaman.mp4`);
  const poster = join(OUT, `${slug}-rekaman.webp`);
  run("ffmpeg", ["-v", "error", "-y", "-i", raw, "-filter_complex", graph, "-map", "[out]", "-an", "-map_metadata", "-1", "-map_chapters", "-1", "-fflags", "+bitexact", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-profile:v", "high", "-g", String(fps * 2), "-movflags", "+faststart", src]);
  const made = probe(src);
  const still = join(OUT, `${slug}-rekaman.png`);
  run("ffmpeg", ["-v", "error", "-y", "-ss", String(near(Math.min(1, made.seconds / 3))), "-i", src, "-frames:v", "1", still]);
  run("cwebp", ["-quiet", "-metadata", "none", "-q", "82", still, "-o", poster]);
  rmSync(still);

  list[slug] = { src: `/${src.replace("public/", "")}`, poster: `/${poster.replace("public/", "")}`, width: made.width, height: made.height };
  save();
  const size = statSync(src).size / 1e6;
  console.log(`${slug}: ${file} jadi ${made.width}×${made.height}, ${made.fps} fps, ${made.seconds.toFixed(1)} detik, ${size.toFixed(1)} MB`);
  if (size > 12) console.log(`  Agak berat untuk HP. Potong atau percepat bagian yang diam lewat ${parse(file).name}.json.`);
}
