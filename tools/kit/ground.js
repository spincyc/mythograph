// One ground for every sheet of a group: where the places lie from one another, and how a
// plan, a map or a section shows it.
//
// Where one place lies from another is a fact, so it is written once. The book's own words are
// geography.bearings in sources/<group>/. Positions that satisfy them, and that every sheet of
// the group draws from, are tools/generators/<group>/ground.json:
//
//   { "version": 1, "group": "g", "grounds": { "<theater id>": { "unit": "league", "basis": "…",
//     "at": { "<place id>": [east, north] } } } }
//
// A view says in axes what its plate means: which way runs across it, and which way down.
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const S = Math.SQRT1_2;
// East, north.
const WAY = Object.freeze({ N: [0, 1], NE: [S, S], E: [1, 0], SE: [S, -S], S: [0, -1], SW: [-S, -S], W: [-1, 0], NW: [-S, S] });
const LIMIT = Object.freeze({
  close: 0.02, // of a plate's reach: too near each other to tell which is on the left
  aside: 0.26, // the cosine of 75 degrees: what lies less than this along a line lies at right angles to it
  apart: 0.2, // of a section's reach: two places at right angles to its line may stand this far apart on it
  turn: 90, // degrees between two directions that make them two different ones
});

const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const size = (v) => Math.hypot(v[0], v[1]);
const angle = (a, b) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (size(a) * size(b))))) * 180) / Math.PI;

/** What a plate can say of a direction: "plan" both ways, "section" one way and a height, or "none". */
function kindOf(axes) {
  if (!axes || !WAY[axes.across]) return "none";
  return WAY[axes.down] ? "plan" : "section";
}

/** Faults of the axes themselves. */
function axesFaults(axes) {
  const out = [];
  if (axes.across !== "none" && !WAY[axes.across]) out.push(`across is ${JSON.stringify(axes.across)}`);
  if (WAY[axes.across] && WAY[axes.down] && Math.abs(dot(WAY[axes.across], WAY[axes.down])) > 1e-9) out.push(`${axes.across} across and ${axes.down} downward are not at right angles`);
  if (WAY[axes.down] && !WAY[axes.across]) out.push("says what lies downward and not what lies across");
  return out;
}

/** A step on the plate as a step on the ground: { e, n } where both are known, or { along, by } for a section. */
function step(axes, from, to) {
  const dx = to[0] - from[0], dy = to[1] - from[1], across = WAY[axes.across];
  if (WAY[axes.down]) return [dx * across[0] + dy * WAY[axes.down][0], dx * across[1] + dy * WAY[axes.down][1]];
  return { along: dx, line: across };
}

/**
 * Does a plate put `to` where the ground has it from `from`? way is a direction on the ground
 * (east, north) and need not be to scale. reach is the width of what the plate shows.
 * Returns null when it does or when it cannot be told, or { how, degrees?, share? }.
 */
function against(axes, from, to, way, reach, limit = LIMIT) {
  const kind = kindOf(axes);
  if (kind === "none" || !size(way)) return null;
  const drawn = step(axes, from, to);
  if (kind === "plan") {
    if (size(drawn) < limit.close * reach) return null;
    const off = angle(drawn, way);
    return off > limit.turn ? { how: "turned", degrees: Math.round(off) } : null;
  }
  const part = dot(way, drawn.line) / size(way), share = Math.abs(drawn.along) / reach;
  if (Math.abs(part) < limit.aside) return share > limit.apart ? { how: "apart", share } : null;
  return share > limit.close && Math.sign(part) !== Math.sign(drawn.along) ? { how: "reversed", share } : null;
}

/** How far the places of a plate reach, the wider way. */
function reachOf(points) {
  const all = Object.values(points);
  if (!all.length) return 1;
  const span = (i) => Math.max(...all.map((p) => p[i])) - Math.min(...all.map((p) => p[i]));
  return Math.max(span(0), span(1)) || 1;
}

/** Whether one place is part of the other, by within_id. Their marks say nothing of a direction. */
function nested(places, a, b) {
  const inside = (x, y) => { for (let p = places.get(x), n = 0; p?.within_id && n < 40; p = places.get(p.within_id), n++) if (p.within_id === y) return true; return false; };
  return inside(a, b) || inside(b, a);
}

// "Sails north", "due west", "southwards". Not "from the north", where a wind comes from, not "north of
// the wall", which says where a thing lies, not "the west bank" or "a north wind", and no names: "West Indies".
const POINT = "(?:north|south)(?:-?(?:north|south))?(?:-?(?:east|west))?|(?:east|west)(?:-(?:north|south)-?(?:east|west))?";
const COURSE = new RegExp(`(?<![\\p{L}-])(?<!\\bfrom )(?<!(?<!\\b(?:to|towards?) )\\bthe )(${POINT})(?:wards?)?(?![\\p{L}-])(?! (?:of|winds?|gales?|breezes?|storms?|sides?|banks?|coasts?|shores?|bays?|ends?|edges?|walls?|gates?|wings?|roads?|doors?|towers?|poles?|windows?|slopes?|face)\\b)`, "gu");

/** The ways that a sentence says somebody goes, as keys of WAY: "coasting north, then southwest" gives N and SW. */
function coursesIn(text) {
  return [...new Set([...String(text || "").matchAll(COURSE)].map(([, said]) => /(north|south)-?(east|west)$/.exec(said)?.slice(1) || [said.split("-").at(-1)]).map((parts) => parts.map((w) => w[0].toUpperCase()).join("")))];
}

const fileOf = (group, root = path.join(__dirname, "..", "generators")) => path.join(root, group, "ground.json");

/** The grounds of a group by theater, or null when nobody has laid one yet. */
function loadGround(group, { root } = {}) {
  const file = fileOf(group, root);
  if (!fs.existsSync(file)) return null;
  const doc = JSON.parse(fs.readFileSync(file, "utf8"));
  if (doc.version !== 1 || doc.group !== group || !doc.grounds) throw new Error(`${file} is not the ground of ${group}, version 1`);
  for (const [theater, g] of Object.entries(doc.grounds)) for (const [id, at] of Object.entries(g.at || {}))
    if (!Array.isArray(at) || at.length !== 2 || !at.every(Number.isFinite)) throw new Error(`${file}: ${theater} gives ${id} no [east, north]`);
  return doc.grounds;
}

const pick = (at, ids) => (ids || Object.keys(at)).map((id) => { if (!at[id]) throw new Error(`the ground has no place for ${id}. Add it to ground.json, so that every sheet has it there`); return [id, at[id]]; });

/** Points of a plan or map: the places of a ground fitted into a box of the plate, one scale both ways. */
function onPlan(at, { axes = { across: "E", down: "S" }, box: [x, y, w, h], ids }) {
  if (kindOf(axes) !== "plan" || axesFaults(axes).length) throw new Error("a plan needs a compass way across and one downward");
  const seen = pick(at, ids).map(([id, p]) => [id, dot(p, WAY[axes.across]), dot(p, WAY[axes.down])]);
  const low = [1, 2].map((i) => Math.min(...seen.map((s) => s[i]))), span = [1, 2].map((i) => Math.max(...seen.map((s) => s[i])) - low[i - 1]);
  const k = Math.min(span[0] ? w / span[0] : Infinity, span[1] ? h / span[1] : Infinity), scale = Number.isFinite(k) ? k : 1;
  const pad = [(w - span[0] * scale) / 2, (h - span[1] * scale) / 2];
  return Object.fromEntries(seen.map(([id, a, b]) => [id, [Math.round(x + pad[0] + (a - low[0]) * scale), Math.round(y + pad[1] + (b - low[1]) * scale)]]));
}

/**
 * Where the places of a ground stand on a section: { id: { x, behind } }, in order along the line.
 * across is the way the line runs, x the two ends of it on the plate. behind says how far a place
 * lies beyond the cut (more) or before it (less), so that what is behind can be drawn smaller and
 * higher, and what is before the cut goes into an inset or is left out. even, from 0 to 1, spreads
 * the places evenly for the eye. It never changes their order.
 */
function onSection(at, { across, x: [left, end], ids, even = 0 }) {
  if (!WAY[across]) throw new Error("a section runs along a compass way, such as across: \"E\"");
  const line = WAY[across], back = [-line[1], line[0]];
  const seen = pick(at, ids).map(([id, p]) => ({ id, t: dot(p, line), behind: dot(p, back) })).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
  const low = seen[0]?.t ?? 0, span = (seen.at(-1)?.t ?? 0) - low || 1, stops = [...new Set(seen.map((s) => s.t))];
  return Object.fromEntries(seen.map((s) => {
    const share = (1 - even) * ((s.t - low) / span) + even * (stops.length > 1 ? stops.indexOf(s.t) / (stops.length - 1) : 0);
    return [s.id, { x: Math.round(left + share * (end - left)), behind: s.behind }];
  }));
}

module.exports = { WAY, LIMIT, against, angle, axesFaults, coursesIn, fileOf, kindOf, loadGround, nested, onPlan, onSection, reachOf, step };
