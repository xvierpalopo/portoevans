/**
 * Splits Evans' own mascot vectors into layers for the 2.5D scene. Nothing is redrawn: every layer is the
 * original markup with the other groups removed, plus its measured box.
 *
 *   node tools/cast/build.mjs <folder with vanvan.svg, dugong.svg and handy-*.svg>
 *
 * vanvan and dugong come out of normalizeRigSvg() in the Bahasa Dugong repo; handy is ToolMate's mascot.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const from = process.argv[2];
const out = path.resolve(import.meta.dirname, "../../public/assets/cast");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const CAST = {
  vanvan: {
    file: "vanvan.svg",
    layers: {
      hairBack: ["Hair_Back"],
      body: ["Pelvis", "Leg_L", "Shoe_L", "Leg_R", "Shoe_R", "Torso"],
      armL: ["Arm_L"],
      armR: ["Arm_R"],
      neck: ["Neck"],
      ears: ["Ear_L", "Ear_R"],
      face: ["Face_Base", "Details"],
      scleraL: ["Sclera_L"],
      scleraR: ["Sclera_R"],
      pupilL: ["Pupil_L"],
      pupilR: ["Pupil_R"],
      lashL: ["Eyelid_L"],
      lashR: ["Eyelid_R"],
      arcL: ["Eye_L_Happy"],
      arcR: ["Eye_R_Happy"],
      glasses: ["Glasses"],
      browL: ["Eyebrow_L"],
      browR: ["Eyebrow_R"],
      nose: ["Nose"],
      smile: ["Mouth"],
      happy: ["Mouth_Happy_Open"],
      wow: ["Mouth_Wow_O"],
      oops: ["Mouth_Oops"],
      hmm: ["Mouth_Retry_Hmm"],
      hairFront: ["Hair_Front"],
    },
  },
  dugong: {
    file: "dugong.svg",
    contour: 15,
    layers: {
      tail: ["Tail_Fluke"],
      torso: ["Torso_Base", "Belly"],
      flipperL: ["Flipper_L"],
      head: ["Head_Base", "Head_Highlight", "Cheek_L", "Cheek_R", "Brow_L", "Brow_R"],
      scleraL: ["Eye_L_Sclera", "!Eye_L_Pupil", "!Lid_L", "!Lid_L_Low"],
      scleraR: ["Eye_R_Sclera", "!Eye_R_Pupil", "!Lid_R", "!Lid_R_Low"],
      pupilL: ["Eye_L_Pupil"],
      pupilR: ["Eye_R_Pupil"],
      arcL: ["Eye_L_Happy"],
      arcR: ["Eye_R_Happy"],
      snout: ["Snout_Base", "Nostrils", "Snout_Detail", "Mouth_Neutral"],
      snoutHappy: ["Snout_Base", "Nostrils", "Snout_Detail", "Mouth_Happy"],
      flipperR: ["Flipper_R"],
    },
  },
  handy: { files: { idle: "handy-idle.svg", happy: "handy-happy.svg", panic: "handy-panic.svg" }, contour: 7 },
};

/** Runs inside Chrome, which is the only honest way to measure the artwork. */
async function inPage({ cast, svgs }) {
  const NS = "http://www.w3.org/2000/svg";
  const r2 = (n) => Math.round(n * 100) / 100;
  const parse = (s) => document.importNode(new DOMParser().parseFromString(s, "image/svg+xml").documentElement, true);
  const q = (root, name) => root.querySelector(`[data-rig="${name}"]`);

  function measure(svg) {
    svg.setAttribute("width", 512);
    svg.setAttribute("height", 512);
    document.body.replaceChildren(svg);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const inv = svg.getScreenCTM().inverse();
    for (const el of svg.querySelectorAll("path,rect,ellipse,circle,line,polygon,polyline")) {
      if (el.closest("defs,clipPath,mask")) continue;
      const b = el.getBBox();
      if (!b.width && !b.height) continue;
      const m = inv.multiply(el.getScreenCTM());
      const w = el.getAttribute("stroke") && el.getAttribute("stroke") !== "none" ? parseFloat(el.getAttribute("stroke-width") ?? 1) / 2 : 0;
      for (const [px, py] of [[b.x - w, b.y - w], [b.x + b.width + w, b.y - w], [b.x - w, b.y + b.height + w], [b.x + b.width + w, b.y + b.height + w]]) {
        const p = new DOMPoint(px, py).matrixTransform(m);
        x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
      }
    }
    const pad = 2;
    return [r2(x0 - pad), r2(y0 - pad), r2(x1 - x0 + pad * 2), r2(y1 - y0 + pad * 2)];
  }

  function only(source, names) {
    const svg = parse(source);
    const want = names.filter((n) => n[0] !== "!").map((n) => q(svg, n));
    if (want.some((n) => !n)) throw new Error("missing " + names);
    names.filter((n) => n[0] === "!").forEach((n) => q(svg, n.slice(1))?.remove());
    const keep = new Set();
    for (const w of want) {
      w.removeAttribute("display");
      for (let e = w; e; e = e.parentElement) keep.add(e);
      w.querySelectorAll("*").forEach((e) => keep.add(e));
    }
    const prune = (el) => {
      for (const c of [...el.children]) {
        if (/^(defs|clipPath|mask|linearGradient|radialGradient)$/.test(c.tagName)) continue;
        if (!keep.has(c)) c.remove();
        else if (!want.includes(c)) prune(c);
      }
    };
    prune(svg);
    // Drop clip paths this layer never uses.
    const text = new XMLSerializer().serializeToString(svg);
    svg.querySelectorAll("clipPath,mask").forEach((d) => { if (!text.includes(`#${d.id}`)) d.remove(); });
    const box = measure(svg);
    return { box, svg: svg.innerHTML.replaceAll(/\s*data-(rig|box|lid)="[^"]*"/g, "").replaceAll(` xmlns="${NS}"`, "").replaceAll(/>\s+</g, "><") };
  }

  /** Outline of the artwork grown by `grow` units, with a tab on top for the ring. */
  async function outline(markups, size, grow, tabbed) {
    const S = 4;
    const cv = Object.assign(document.createElement("canvas"), { width: size * 1.3 * S, height: size * 1.3 * S });
    const c = cv.getContext("2d", { willReadFrequently: true });
    const o = size * 0.15;
    const imgs = [];
    for (const m of markups) {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${NS}" width="${size * S}" height="${size * S}" viewBox="0 0 ${size} ${size}" fill="none">${m}</svg>`);
      await img.decode();
      imgs.push(img);
    }
    const stamp = (dx, dy) => imgs.forEach((i) => c.drawImage(i, o * S + dx, o * S + dy));
    for (let ring = 1; ring >= 0.4; ring -= 0.3) for (let k = 0; k < 96; k++) stamp(Math.cos((k / 96) * 6.2832) * grow * S * ring, Math.sin((k / 96) * 6.2832) * grow * S * ring);
    stamp(0, 0);
    let d = c.getImageData(0, 0, cv.width, cv.height).data;
    let top = null;
    for (let y = 0; y < cv.height && !top; y++) { const xs = []; for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 200) xs.push(x); const runs = []; xs.forEach((x, i) => (i && x === xs[i - 1] + 1 ? runs.at(-1).push(x) : runs.push([x]))); const run = runs.sort((a, b) => b.length - a.length)[0]; if (run?.length > grow * S) top = [run[run.length >> 1], y]; }
    const tab = [top[0], top[1] - grow * S * 0.15];
    c.fillStyle = "#000";
    if (tabbed) { c.beginPath(); c.arc(tab[0], tab[1], grow * S * 1.15, 0, 7); c.fill();
    c.fillRect(tab[0] - grow * S * 1.15, tab[1], grow * S * 2.3, grow * S * 1.4); }
    // Soften the silhouette, then walk its edge.
    const blur = Object.assign(document.createElement("canvas"), { width: cv.width, height: cv.height });
    const bc = blur.getContext("2d", { willReadFrequently: true });
    bc.filter = `blur(${grow * S * 0.6}px)`;
    bc.drawImage(cv, 0, 0);
    d = bc.getImageData(0, 0, cv.width, cv.height).data;
    const W = cv.width;
    const f = (x, y) => (x < 0 || y < 0 || x >= W || y >= cv.height ? 0 : d[(y * W + x) * 4 + 3]);
    const inside = (x, y) => f(x, y) > 127;
    let x = Math.round(tab[0]), y = 0;
    while (!inside(x, y)) y++;
    const start = [x, y], pts = [];
    let dir = 0;
    const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    do {
      pts.push([x, y]);
      for (let k = 0; k < 8; k++) { const n = (dir + 6 + k) % 8; if (inside(x + D[n][0], y + D[n][1])) { x += D[n][0]; y += D[n][1]; dir = n; break; } }
    } while ((pts.length < 400 || x !== start[0] || y !== start[1]) && pts.length < 40000);
    const N = 200;
    const even = Array.from({ length: N }, (_, k) => {
      const at = (k / N) * pts.length; let sx = 0, sy = 0; const w = Math.round(pts.length / N * 1.6);
      for (let j = -w; j <= w; j++) { const p = pts[(Math.round(at) + j + pts.length) % pts.length]; sx += p[0]; sy += p[1]; }
      return [r2(sx / (2 * w + 1) / S - o), r2(sy / (2 * w + 1) / S - o)];
    });
    return { outline: even, hole: [r2(tab[0] / S - o), r2(tab[1] / S - o), r2(grow * 0.42)] };
  }

  const result = {};
  for (const [name, spec] of Object.entries(cast)) {
    const layers = {};
    let size = 512;
    if (spec.layers) for (const [k, v] of Object.entries(spec.layers)) layers[k] = only(svgs[spec.file], v);
    else for (const [k, file] of Object.entries(spec.files)) {
      const svg = parse(svgs[file]);
      size = parseFloat(svg.getAttribute("viewBox").split(/\s+/)[2]);
      layers[k] = { box: [0, 0, size, size], svg: svg.innerHTML.replaceAll(` xmlns="${NS}"`, "").replaceAll(/(url\(#|id=")/g, `$1${k}-`) };
    }
    result[name] = { size, layers };
    if (spec.contour) {
      const art = spec.files ? [layers.idle.svg] : Object.entries(layers).filter(([k]) => !/arc|Happy/.test(k)).map(([, l]) => l.svg);
      Object.assign(result[name], await outline(art, size, spec.contour, true));
      result[name].board = (await outline(art, size, spec.contour * 0.5, false)).outline;
    }
  }
  return result;
}

const files = Object.values(CAST).flatMap((c) => c.file ?? Object.values(c.files));
const svgs = Object.fromEntries(files.map((f) => [f, readFileSync(path.join(from, f), "utf8")]));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=9381", `--user-data-dir=${mkdtempSync(path.join(tmpdir(), "cast-"))}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
let page;
for (let i = 0; i < 60 && !page; i++) {
  await new Promise((r) => setTimeout(r, 200));
  page = await fetch("http://127.0.0.1:9381/json").then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
const expression = `(${inPage})(${JSON.stringify({ cast: CAST, svgs })})`;
const reply = await new Promise((r) => {
  ws.onmessage = (e) => r(JSON.parse(e.data));
  ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
});
ws.close();
chrome.kill();
if (!reply.result?.result?.value) throw new Error(JSON.stringify(reply.result?.exceptionDetails ?? reply).slice(0, 800));
for (const [name, data] of Object.entries(reply.result.result.value)) {
  writeFileSync(path.join(out, `${name}.json`), JSON.stringify(data));
  console.log(name, Object.entries(data.layers).map(([k, l]) => `${k}[${l.box.map(Math.round)}]`).join(" "), data.outline ? `outline ${data.outline.length} hole ${data.hole}` : "");
}
