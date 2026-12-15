// Découpe un rendu en morceaux pour GitHub Actions.
// Usage : node scripts/plan_rendu.mjs <entry> <composition> <morceaux> [debut-fin]
// Écrit dans $GITHUB_OUTPUT : matrix (liste des morceaux), total, fps.
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { selectComposition } from "@remotion/renderer";

const [entry, id, nArg, range, stills] = process.argv.slice(2);
const WARMUP = 5; // images rendues en trop au début de chaque morceau, puis jetées (lumière des premiers onglets)

const serveUrl = await bundle({ entryPoint: path.resolve(entry) });
const comp = await selectComposition({
  serveUrl,
  id,
  chromiumOptions: { gl: "swangle" },
  timeoutInMilliseconds: 240000,
});

let first = 0;
let last = comp.durationInFrames - 1;
if (range && range.trim()) {
  const [a, b] = range.split("-").map((s) => parseInt(s, 10));
  first = Math.max(0, a);
  last = Math.min(last, Number.isFinite(b) ? b : last);
}
const count = last - first + 1;
const n = Math.max(1, Math.min(parseInt(nArg, 10) || 1, count));
const size = Math.ceil(count / n);

const parts = [];
// still mode: one part per listed frame (rendered with its 5 warm-up frames, all in parallel); the result is a short video, one frame per still
const list = (stills ?? "").split(/[ ,;]+/).map((s) => parseInt(s, 10)).filter((f) => Number.isFinite(f) && f >= 0 && f < comp.durationInFrames);
if (list.length) list.forEach((f, i) => { const from = Math.max(0, f - WARMUP); parts.push({ i: String(i).padStart(3, "0"), from, to: f, drop: f - from }); });
else for (let i = 0; i * size < count; i++) {
  const start = first + i * size;
  const end = Math.min(last, start + size - 1);
  const from = Math.max(0, start - WARMUP);
  parts.push({ i: String(i).padStart(3, "0"), from, to: end, drop: start - from });
}

console.log(`${id}: images ${first}-${last} (${count}) à ${comp.fps} i/s, ${parts.length} morceaux de ~${size}`);
const out = process.env.GITHUB_OUTPUT;
if (out) {
  fs.appendFileSync(out, `matrix=${JSON.stringify({ include: parts })}\n`);
  fs.appendFileSync(out, `total=${count}\nfps=${comp.fps}\n`);
}
