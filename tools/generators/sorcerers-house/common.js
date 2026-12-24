// Shared source-layer loader and IO helpers for the pure visual renderers of
// *The Sorcerer's House* 5-sheet suite. All literary facts, citations, names,
// notes, locators, entities, places, itineraries, chronology, and board items
// live strictly in sources/sorcerers-house/ and are loaded via tools/kit/source.js.
// The second half is the look of the set: its colours, the opal's edge, the writing and the
// paper walls. Its people and animals are in folk.js and come through here as well.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  loadSourceGroup,
  loadSheetSource,
  buildSourceIndex,
  resolveCitations,
  scopeFilter,
} = require("../../kit/source");

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const folk = require("./folk");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP_ID = "sorcerers-house";

let cachedGroup = null;
function getSourceGroup() {
  if (!cachedGroup) cachedGroup = loadSourceGroup(GROUP_ID);
  return cachedGroup;
}

function getSheetSource(sheetId) {
  return loadSheetSource(getSourceGroup(), sheetId);
}

const writeJSON = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
};

const writeStage = (dir, stage = "live") => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
};

function resolveSheetDir(sheetId, outBase) {
  return path.join(outBase || DATA, sheetId);
}

// ---- the face of the set, shared by its five sheets ----
// Bax says of Winkle that she is made of flame, ice and night. So is this set. What belongs
// to our world is drawn in night and ice: black ink, white paint, writing paper. Colour comes
// in only from the other side, and it always has the edge of the stone in Bax's ring, green
// on one side and red on the other. That edge is a shape as well, so it lasts in every style.
const NIGHT = { sky: ["#0e0f12", "#15161a", "#1d1e23", "#26272d", "#303038"], coal: "#121115", soot: "#211f25", slate: "#37343c", ash: "#5a555c", dust: "#8a8380", stone: "#b7ad9f" };
const ICE = { white: "#f8f5ec", clap: "#c9c5ba", paper: "#e9dec6", crease: "#d3c5a6", edge: "#a99a7c", lamp: "#f2e3b6", dim: "#cbb88c", ink: "#2a2530" };
const FLAME = { fox: "#e2571c", deep: "#a83512", pale: "#f58a3c" };
const OPAL = { green: "#4fe39a", gold: "#f4d650", red: "#ff5f38" };
const BEYOND = {
  forest: ["#062a22", "#0c4433", "#156b49", "#2a9a5f", "#6fd077", "#c9f08f"],
  sunrise: { sky: "#fbf1e6", mist: "#f3d3c2", sun: "#c4203a", sea: "#8d1a35", deep: "#5b1129", field: "#2b0f20", ridge: "#1c0c17" },
  spire: { sky: "#e6f7f1", low: "#b4e3df", far: "#6fb9bb", mid: "#358890", near: "#175762", tower: "#10232f" },
};

const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const spread = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
const around = (pts) => pts.reduce((s, [x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + x * b - a * y; }, 0) > 0 ? 1 : -1;

// What of a shape lies inside a convex outline: light in a room, a wood in a window.
function cut(pts, room) {
  const s = around(room);
  return room.reduce((p, a, i) => {
    const b = room[(i + 1) % room.length], side = ([x, y]) => s * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]));
    return p.flatMap((q, k) => { const r = p[(k + 1) % p.length], u = side(q), v = side(r), m = P.lerp(q, r, u / (u - v || 1)); return u >= 0 ? (v >= 0 ? [q] : [q, m]) : v >= 0 ? [m] : []; });
  }, pts);
}

// The opal's edge on a figure: its own outline once in green, up and to the left, and once in
// red, down and to the right, both behind it. least leaves small parts such as eyes alone.
function opalFringe(part, { d = 1.4, least = 5 } = {}) {
  const big = part.structures.filter((s) => s.kind === "facet" && Math.min(...spread(s.points)) >= least), put = (dx, dy, tint) => ({ structures: big.map((s) => ({ ...s, tint, points: s.points.map(([x, y]) => [x + dx, y + dy]) })), lines: [] });
  return K.group(put(-d, -d * 0.55, OPAL.green), put(d, d * 0.55, OPAL.red), part);
}

// The opal's edge round an opening into another world: the same green and red as a band, and
// fine rays that run out of it over the wall.
function opalEdge(outline, { w = 4, ray = 20, gap = 7, seed = 5, room } = {}) {
  const rnd = K.dice(seed), s = around(outline), loop = [...outline, outline[0]], total = loop.slice(1).reduce((t, p, i) => t + K.dist(loop[i], p), 0), n = Math.round(total / gap);
  const at = (t) => { const { at: [x, y], dir: [a, b] } = P.along(loop, t); return { p: [x, y], out: [b * s, -a * s], dir: [a, b] }; };
  const corner = (i) => { const p = outline[i], a = outline[(i - 1 + outline.length) % outline.length], b = outline[(i + 1) % outline.length], u = [(p[0] - a[0]) / K.dist(a, p), (p[1] - a[1]) / K.dist(a, p)], v = [(b[0] - p[0]) / K.dist(p, b), (b[1] - p[1]) / K.dist(p, b)], q = [(u[1] + v[1]) * s, -(u[0] + v[0]) * s], l = 1 + u[0] * v[0] + u[1] * v[1]; return [p[0] + (q[0] * w) / l, p[1] + (q[1] * w) / l]; };
  const out = outline.map((_, i) => corner(i)), far = (t) => P.along([...out, out[0]], t).at;
  // Green where the edge looks up or left, red where it looks down or right, as on the people.
  const side = ([a, b]) => { const v = a * 0.55 + b; return v < -0.28 ? OPAL.green : v > 0.28 ? OPAL.red : a < 0 ? OPAL.green : OPAL.red; };
  const band = outline.map((p, i) => { const q = loop[i + 1], o = out[i], r = out[(i + 1) % out.length], len = K.dist(p, q); return P.facet([p, q, r, o], side([((q[1] - p[1]) / len) * s, (-(q[0] - p[0]) / len) * s]), false); });
  // Rays stop at the walls of the room, if room is given.
  const rays = K.times(n, (i) => { const t = (i + rnd(0.1, 0.9)) / n, { out: o, dir } = at(t), [x, y] = far(t), l = ray * (i % 3 ? rnd(0.25, 0.6) : rnd(0.7, 1.15)), lean = rnd(-0.22, 0.22) * l, a = [x + o[0] * 1.6, y + o[1] * 1.6], spike = [[a[0] - dir[0] * 0.8, a[1] - dir[1] * 0.8], [a[0] + dir[0] * 0.8, a[1] + dir[1] * 0.8], [x + o[0] * l + dir[0] * lean, y + o[1] * l + dir[1] * lean]]; return { hue: side(o), spike: room ? cut(spike, room) : spike }; }).filter((r) => r.spike.length > 2);
  const licks = [OPAL.green, OPAL.red].map((h) => { const own = rays.filter((r) => r.hue === h); return own.length ? P.facet(P.joined(own.map((r) => r.spike)), h, false) : null; });
  return K.group(licks, band);
}

// A line of writing that nobody can read, from a to b. Bax writes with either hand, so slant
// is 1 or -1. h is the height of a small letter. Give it paper to stand on.
const LETTERS = [ // the pen's path, across and up, for n, e, l, g, u and s
  [[0, 0], [0.1, 0.95], [0.36, 0.9], [0.42, 0]], [[0, 0.4], [0.42, 0.78], [0.1, 0.9], [0.1, 0.1], [0.5, 0.2]], [[0, 0.2], [0.42, 1.9], [0.16, 1.8], [0.24, 0]],
  [[0.4, 0.86], [0.04, 0.5], [0.38, 0.2], [0.36, -0.85], [0.08, -0.62], [0.52, 0.2]], [[0, 0.9], [0.14, 0.05], [0.42, 0.9], [0.5, 0]], [[0, 0.1], [0.34, 1], [0.4, 0.1]],
];
function script(a, b, { h = 4.2, slant = 1, seed = 3, weight = 0.72, end = 1 } = {}) {
  const rnd = K.dice(seed), len = K.dist(a, b), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, on = (x, y) => [a[0] + ux * x + uy * y, a[1] + uy * x - ux * y], words = [];
  for (let x = 0; x < len * end - h * 2.6;) {
    const n = Math.round(rnd(3, 7)), pts = [];
    for (let i = 0; i < n && x < len * end - h; i++) { const c = LETTERS[Math.floor(rnd(0, LETTERS.length - 0.01))], w = rnd(1.1, 1.5); pts.push(...c.map(([u, v]) => on(x + (u * w + slant * v * 0.32) * h, v * h))); x += h * (c.at(-1)[0] + 0.28) * w; }
    words.push(pts); x += h * rnd(0.7, 1.1);
  }
  return K.group(words.filter((w) => w.length > 6).map((w) => K.line(w, weight)));
}

// A wall of the grown house: a strip of writing paper folded as a letter is, with creases that
// catch the light. line is its inner edge and out the side on which its thickness lies.
function letterWall(line, thick, { out = 1, fold = 118, write = true, slant = 1, seed = 4, h = 4.2, blank = 2 } = {}) {
  const [t0, t1] = Array.isArray(thick) ? thick : [thick, thick], rnd = K.dice(seed), parts = [], [p, q] = line, len = K.dist(p, q), nx = ((q[1] - p[1]) / len) * out, ny = (-(q[0] - p[0]) / len) * out, n = Math.max(1, Math.round(len / fold)), at = (t, k) => { const w = (t0 + (t1 - t0) * t) * k; return [p[0] + (q[0] - p[0]) * t + nx * w, p[1] + (q[1] - p[1]) * t + ny * w]; };
  const stops = K.times(n + 1, (i) => (i === 0 || i === n ? i / n : (i + rnd(-0.12, 0.12)) / n)), bump = stops.map((_, i) => (i && i < n ? rnd(-0.12, 0.22) : 0));
  stops.slice(1).forEach((t, i) => { const s = stops[i], quad = [at(s, 0), at(t, 0), at(t, 1 + bump[i + 1]), at(s, 1 + bump[i])]; parts.push(P.facet(quad, i % 2 ? ICE.crease : ICE.paper, false)); });
  const folds = P.strokes(stops.slice(1, -1).map((t, i) => [at(t, 0), at(t, 1 + bump[i + 1])]), 1, ICE.edge);
  // Every third leaf stays blank, or the one that blank names.
  const low = out > 0 ? 0.32 : 0.7, line1 = (i) => { const a = at(stops[i], low), b = at(stops[i + 1], low), [l, r] = a[0] <= b[0] ? [a, b] : [b, a]; return script(P.lerp(l, r, 0.05), P.lerp(l, r, 0.97), { h, slant, seed: seed + 9 + i }); };
  return K.group(parts, folds, write && K.times(n, (i) => (i % 3 === blank ? null : line1(i))));
}

module.exports = {
  ROOT,
  DATA,
  GROUP_ID,
  getSourceGroup,
  getSheetSource,
  buildSourceIndex,
  resolveCitations,
  scopeFilter,
  writeJSON,
  writeStage,
  resolveSheetDir,
  NIGHT,
  ICE,
  FLAME,
  OPAL,
  BEYOND,
  mix,
  cut,
  opalFringe,
  opalEdge,
  script,
  letterWall,
  ...folk,
};
