// Stations increase to the south. The table and the knoll are in feet.
// The enlarged cut uses the very same timbers and grade as the whole profile.
"use strict";

const { loadSheetSource } = require("../../kit/source");
const { loadGround, onPlan } = require("../../kit/ground");
const { section } = require("../../kit/section");
const { simplify } = require("../../kit/map");
const { relief } = require("../../kit/relief");
const { noise } = require("../../kit/terrain");
const { dice, round } = require("../../kit/shapes");
const { polyPath } = require("../../kit/paths");

const island = require("./base/island.json");
const { fence, house, floor, openings, roof, spring, hearth, clearing } = require("./base/stockade.json");
const { sheet, group } = loadSheetSource("treasure-island", "treasure-island-stockade");
const words = sheet.wording.captions;
const place = (id) => group.byId.places.get(id).name;
const arm = 2.4, glass = 6;
// Retain the dash-dot key and open outlines. In the enlarged cut even
// the short supports must stand out against the horizontal joints.
const support = (detail) => ({ sw: detail ? 0.95 : 0.55 });
const plan = { plan: true };
const k = 3.5, origin = 390, axis = 555;
const square = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
const roundEnd = (x, y, u, v = u, n = 20) => Array.from({ length: n }, (_, i) => {
  const t = 2 * Math.PI * i / n;
  return [x + Math.cos(t) * u, y + Math.sin(t) * v];
});
function feet(x) {
  const n = Math.round(12 * x), inches = n % 12;
  const whole = n >= 12 ? Math.floor(n / 12) + "′" : "";
  return [whole, inches ? inches + "″" : ""].filter(Boolean).join(" ");
}
const between = (a, b, count) => Array.from({ length: count }, (_, i) => a + (b - a) * (i + 0.5) / count);
const cap = (id) => words[id].toUpperCase();

function measured(id, value) {
  const caption = words[id + "-measure"];
  if (caption !== words[id] + "   " + feet(value)) throw Error("Update the measured caption for " + id);
  return caption;
}

function measurements() {
  const at = loadGround(sheet.group)["treasure-island"].at;
  const land = relief(island, { draw: false });
  const grade = (station) => land.height(0, station);
  const line = (a, b) => land.profile([0, a], [0, b], Math.ceil((b - a) * 2)).map(([x, z]) => [a + x, z]);
  const landing = -at["proper-landing-place"][1], mid = -at["block-house"][1];
  const N = mid - house.length / 2, S = mid + house.length / 2, E = house.span / 2, W = -E;
  const south = -at.stockade[1], north = south - fence.length, east = fence.span / 2;
  const peak = island.peaks.find((hill) => hill.profile && hill.at[0] === at["block-house"][0]);
  // The same crossing of the slope gives a contour in plan and a spot level
  // in profile. Search away from the summit in either direction.
  const crossing = (height, offset, end = landing) => {
    let a = peak.at[1], b = end;
    for (let i = 0; i < 14; ++i) {
      const u = (a + b) / 2;
      if (land.height(offset, u) > height) a = u;
      else b = u;
    }
    return [(a + b) / 2, offset];
  };
  const log = house.diameter, eaves = house.clearInches / 12;
  const top = Math.max(...line(N, S).map(([, h]) => h)) + floor.minGap + log;
  const head = top + eaves, ridge = head + roof.rise;
  const courses = Math.round(eaves / log), rise = eaves / courses;
  const port = Math.round(openings.sill / rise);
  const pitch = roof.rise * 2 / house.length;
  const under = (station) => ridge - Math.abs(station - mid) * pitch;
  const vents = [(N + mid - roof.vent) / 2, (N + mid + roof.vent) / 2];
  const porch = S + roof.porchDepth;
  const slit = {
    north: between(W, E, openings.north), east: between(N, S, openings.east),
    south: between(W, E, openings.south), west: between(N, S, openings.west),
  };
  return { at, land, grade, line, landing, mid, N, S, E, W, south, north, east, peak, crossing, log, top, head, ridge,
    courses, rise, port, pitch, under, vents, porch, slit };
}

// Coordinates for annotation belong to the paper. Everything on the ground
// goes through the section's projections instead.
function pen(rows) {
  function text(str, x, y, size, more = {}) {
    if (!str) throw Error("Missing stockade lettering");
    rows.push({ role: "key", text: str, x: round(x), y: round(y), size, ...more });
  }
  function draw(d, role, sw, more = {}) {
    if (d) rows.push({ role, d, stroke: "ink", sw, ...more });
  }
  function rule(points, role = "leader", sw = 0.35, more = {}) {
    draw(polyPath(points), role, sw, more);
  }
  function note(id, x, y, end, opts = {}) {
    const { size = 14.5, anchor = "start", minZoom = 1, ...rest } = opts;
    const start = x + (anchor === "start" ? -1 : 1) * size * 0.45;
    const row = y - size * 0.33;
    rule([[start, row], [(start * 2 + end[0]) / 3, row], end], "leader", 0.42, { minZoom });
    text(words[id], x, y, size, { minZoom, anchor, ...rest, ...(opts.projection ? { target: end.map(round) } : {}) });
  }
  return { text, draw, rule, note };
}

// A feathered hatch below the grade leaves the subsoil unrecorded. Interrupt
// the sand by the actual width of the vessel, through which the spring rises.
function sand(s, m, a, b, detail) {
  const ends = [[a, -spring.width / 2], [spring.width / 2, b]];
  const rand = dice(163);
  for (const [left, right] of ends) {
    const line = simplify(m.line(left, right), detail ? 0.002 : 0.018);
    const band = line.map(([x, z]) => [x, z - rand(0.78, 1.35) * (detail ? 1 : 2)]);
    s.body(line.concat(band.reverse()), "sand", { outline: false, hatchZoom: arm, fill: "paper" });
    s.body(line.concat(band.map(([x, z]) => [x, z - (detail ? 0.36 : 1.05)])), "earth", { outline: false, opacity: 0.88, fill: "paper" });
    s.line(line, "ground");
  }
}

function kettle(s, m, detail) {
  const rim = spring.width / 2, surface = m.grade(0), lip = surface + spring.lip;
  const base = surface - spring.depth;
  const small = detail ? 1 : glass;
  const water = [[-rim, surface], [rim, surface], [rim * 0.82, base], [-rim * 0.82, base]];
  s.line(water, "water", { closed: true, fill: "water", stroke: "water", sw: 0.1 });
  for (let i = 0; i < 6; ++i) {
    const height = surface - (surface - base) * i / 7, w = rim * (1 - i / 23);
    s.line([[-w, height], [w, height]], "water", { stroke: "blue", sw: i ? 0.23 : 0.68, minZoom: i ? small : 1 });
  }
  for (const sign of [-1, 1]) {
    const x = sign * rim;
    s.body([[x, lip], [x, surface], [x * 0.94, surface - spring.depth * 0.64], [x * 0.82, base],
      [x * 0.76, base], [x * 0.88, surface - spring.depth * 0.64], [x * 0.94, surface], [x * 0.94, lip]], "iron", { sw: 0.55 });
    s.body(roundEnd(x, lip, rim * 0.075), "iron", { sw: 0.55, minZoom: small });
  }
  s.line([[-rim, lip], [rim, lip]], "beyond", { sw: 0.45 });
  s.line([[-rim, lip - 0.12], [rim, lip - 0.12]], "joint", { minZoom: small });
}

// The east wall is beyond the knife. Stop each course at its jamb. The
// through cut intercepts only the middle of the five northern openings.
function farWall(s, m, detail) {
  const { N, S, mid, log, top, head, ridge, courses, rise, port, slit } = m;
  const thin = detail ? 1 : arm;
  const left = N + log, right = S - log;
  const post = S - log / 2;
  s.line([[left, top], [left, head], [mid, ridge], [right, head], [right, top]], "beyond", { sw: 0.68 });
  const holes = slit.east.map((x) => [x - openings.width / 2, x + openings.width / 2]);
  const rand = dice(92);
  for (let i = 0; i < courses + roof.rise / rise; i++) {
    const h = top + rise * i, d = Math.max(0, (h - head) / m.pitch);
    // Leave the far courses open behind the hearth and its leader. End the
    // higher joints at the ridge post, the two lowest just beyond the slab.
    const hold = detail && i > 0 && i < 6
      ? (i < 3 ? N + log * 2 + hearth.side : mid - log / 2)
      : left;
    const a = Math.max(hold, N + d), b = Math.min(right, S - d);
    if (a >= b) break;
    s.line([[a, h], [b, h]], "joint", { minZoom: thin });
    if (!detail) continue;
    const parts = i === port ? [[a, holes[0][0]], [holes[0][1], holes[1][0]], [holes[1][1], b]] : [[a, b]];
    for (const [from, to] of parts) {
      const length = to - from;
      if (length < 2) continue;
      const u = from + length * rand(0.05, 0.33), v = from + length * rand(0.7, 0.92);
      s.line([[u, h + rise * 0.17], [(u + v) / 2, h + rand(0.04, 0.12)], [v, h + rise * 0.19]],
        "joint", { sw: 0.18, stroke: "faint", minZoom: arm });
      if (i % 3 === 0) {
        const cx = rand(u, v), cy = h + rise * 0.45;
        for (const r of [0.045, 0.086]) s.line(roundEnd(cx, cy, r * 2.8, r, 14), "joint", { sw: 0.14, closed: true, minZoom: glass });
      }
    }
  }
  const sill = top + port * rise;
  for (const [a, b] of holes) {
    s.line(square(a, sill, b, sill + rise), "beyond", { closed: true, fill: "paper", sw: 0.87 });
    s.line([[a, sill], [a + log / 4, sill + rise / 5], [b, sill + rise / 5]], "joint", { minZoom: thin });
    s.line([[a + log / 4, sill + rise / 5], [a + log / 4, sill + rise]], "joint", { minZoom: thin });
    if (detail) {
      s.dimension([a, sill], [b, sill], 5, feet(b - a), { minZoom: glass, size: 2.8 });
      s.dimension([b, sill], [b, sill + rise], 5, feet(rise), { minZoom: glass, size: 2.8 });
    }
  }
  s.line(square(post - log / 2, top, post + log / 2, top + openings.doorHeight), "beyond", { closed: true, fill: "paper" });
  s.line([[post, top], [post, top + openings.doorHeight]], "joint", { minZoom: thin });
  const x = N + log * 2, base = top + hearth.slab;
  s.line(square(x, top, x + hearth.side, base), "beyond", { closed: true, fill: "paper", minZoom: thin });
  const w = hearth.basket / 2, centre = x + hearth.side / 2;
  s.line([[centre - w, base + w], [centre - w * 0.72, base], [centre + w * 0.72, base], [centre + w, base + w]],
    "beyond", { closed: true, fill: "paper", minZoom: thin });
  for (const i of [-2, -1, 0, 1, 2]) {
    s.line([[centre + i * w / 4, base], [centre + i * w / 3, base + w]], "joint", { minZoom: thin });
  }
  s.line([[centre - w, base + w * 0.8], [centre + w, base + w * 0.8]], "joint", { minZoom: thin });
  const u = m.porch - log;
  s.line(square(u - log, m.grade(u), u, m.under(u)), "assumed", { ...support(detail), closed: true });
}

function houseCut(s, m, detail) {
  const { N, S, mid, log, top, courses, rise, port, porch, under, vents } = m;
  farWall(s, m, detail);
  // The support lines and the seat at the ridge are conjectural, unfilled.
  for (let i = 0; i < floor.bearers; ++i) {
    const a = N + (house.length - log * 2) * i / (floor.bearers - 1), b = a + log * 2;
    // Begin both outlines at the sand so the short dashes register.
    for (const x of [a, b]) s.line([[x, m.grade(x)], [x, top - log]], "assumed", support(detail));
  }
  s.line(roundEnd(mid, under(mid) - log, log), "assumed", { ...support(detail), closed: true, minZoom: detail ? 1 : arm });
  s.line(square(mid - log / 2, top, mid + log / 2, under(mid) - 2 * log), "assumed", { ...support(detail), closed: true });
  // Show the seating faces where one round log bears upon another.
  function logs(a, b, x, y, count) {
    const end = [a + count * x, b + count * y];
    const w = [y / 2, x / 2];
    const around = [[a - w[0], b - w[1]], [a + w[0], b + w[1]], [end[0] + w[0], end[1] + w[1]], [end[0] - w[0], end[1] - w[1]]];
    const split = detail ? 1 : glass;
    if (!detail) s.body(around, "timber", { sw: 0.98, maxZoom: split });
    for (let j = 0; j < count; ++j) {
      const u = a + x * (j + 0.5), v = b + y * (j + 0.5);
      const limit = (q) => Math.max(-0.5, Math.min(0.5, q));
      const cross = roundEnd(0, 0, 0.58, 0.58, detail ? 20 : 12).map(([i, j]) =>
        [u + log * (x ? limit(i) : i), v + (x ? j * log : limit(j) * rise)]);
      s.body(cross, "timber", { sw: detail ? 1.55 : 0.42, minZoom: split });
      if (detail) {
        const angle = u * Math.PI * 0.66 + v * 1.95;
        // A split follows the grain. Omit most of them on the exposed floor.
        if (j % 4 !== 1) {
          const r = log * (0.41 + 0.025 * Math.cos(u + v));
          const curve = Array.from({ length: 16 }, (_, n) => {
            const theta = angle + 0.34 * n;
            const span = r * (1 + 0.04 * Math.sin(3 * theta + u));
            return [u + span * Math.cos(theta), v + span * Math.sin(theta)];
          });
          s.line(curve, "joint", { minZoom: glass, sw: 0.13 });
        }
        if (j % 3 === 1) continue;
        s.line([0.16, 0.27, 0.46].map((r, i) => [u + r * log * Math.cos(angle + 0.13 * (i % 2)), v + r * log * Math.sin(angle)]),
          "joint", { sw: 0.18, minZoom: glass });
      }
    }
  }
  logs(N, top - log / 2, log, 0, house.length / log);
  logs(N + log / 2, top, 0, rise, port);
  logs(N + log / 2, top + (port + 1) * rise, 0, rise, courses - port - 1);
  const overDoor = Math.round(openings.doorHeight / rise);
  logs(S - log / 2, top + overDoor * rise, 0, rise, courses - overDoor);
  for (const [a, b] of [[N - roof.eaves, vents[0]], [vents[1], mid], [mid, porch]]) {
    const thickness = log * Math.hypot(1, m.pitch);
    const angle = Math.atan2(under(a) - under(b), b - a) * 180 / Math.PI;
    const ends = [[a, under(a)], [b, under(b)], [b, under(b) + thickness], [a, under(a) + thickness]];
    s.body(ends, "plank", { sw: detail ? 1.9 : 1, angle });
  }
  s.line(vents.map((x) => [x, under(x)]), "beyond", { sw: 0.52 });
  s.line(vents.map((x) => [x, under(x) + log]), "beyond", { sw: 0.52 });
  kettle(s, m, detail);
}

function detail(rows, m, p) {
  const scale = 15.5;
  const s = section({ x: 532, y: 275 + (m.top - floor.minGap - m.log) * scale, planY: axis, scale, rows });
  const { N, S, top, head, ridge, under, log, port, rise, vents } = m;
  const west = -27, end = 5;
  sand(s, m, west, end, true);
  houseCut(s, m, true);
  const bh = { place: "block-house", projection: "detail" };
  for (const [label, z, to] of [["ridge", ridge, m.mid], ["eaves", head, N], ["floor", top, N]]) {
    s.level(z, west + 4.6, to - 0.2, measured(label, z), { size: 14.5 });
  }
  const vent = (vents[0] + vents[1]) / 2;
  p.note("vent", 247, 51, s.point(vent, under(vent) + log * 0.45), { anchor: "end", ...bh });
  const centre = s.point(N, top + (port + 0.5) * rise);
  p.note("loophole", 171, centre[1] + 14.5 * 0.33, centre, { anchor: "end", ...bh });
  p.note("call-porch", 622, 171, s.point(m.porch - log, under(m.porch) - 1), bh);
  p.note("kettle", 622, 249, s.point(spring.width / 2, m.grade(0) + spring.lip), bh);
  p.note("door", 622, 208, s.point(S, top + 3.25), bh);
  p.note("hearth", 264, 222, s.point(N + log * 2 + 0.15, top + hearth.slab), bh);
  // The dimension chain measures horizontal spans, not lengths along the sand.
  const z = m.grade(N);
  s.dimension([N, z], [S, z], 48, feet(house.length), { size: 14.5, sw: 0.52 });
  s.dimension([S, z], [m.porch, z], 48, feet(roof.porchDepth), { size: 14.5, sw: 0.52 });
  const margin = west - 2.5;
  s.dimension([margin, top], [margin, head], -16, feet(head - top), { size: 14.5, sw: 0.48 });
  const rim = spring.width / 2;
  s.dimension([rim, m.grade(0)], [rim, m.grade(0) - spring.depth], -12, feet(spring.depth), { minZoom: glass, size: 3.4 });
  s.rows.at(-1).y += 5; // Below the feathered sand at the lip.
  s.dimension([-spring.width / 2, m.grade(0) + spring.lip], [spring.width / 2, m.grade(0) + spring.lip], -8, feet(spring.width), { minZoom: glass, size: 3.4 });
  const off = N + 4;
  s.dimension([off, m.grade(off)], [off, top - log], -10, feet(top - log - m.grade(off)), { minZoom: glass, size: 3 });
  p.text(words["floor-air"], ...s.point(m.mid + house.length / 4, top - log - 0.74), 6.2, { minZoom: arm, italic: true });
  measured("log-end", log);
  p.note("log-end-measure", 174, 217, s.point(N, top + 4.5 * rise), { anchor: "end", minZoom: glass, size: 4, ...bh });
  s.dimension([vents[0], under(vents[0]) + log], [vents[1], under(vents[0]) + log], -13, feet(roof.vent),
    { minZoom: glass, size: 3.5 });
  p.text(words["detail-title"], 485, 50, 15, { role: "title", ls: 1.3 });
  p.text(words["house-scale"], 629, 330, 14.5, { italic: true });
  s.bars(552, 359, { feet: 10, metres: 3, size: 14.5 });
}

function titles(rows, p) {
  const h = 1058;
  p.rule([[18, 18], [1382, 18], [1382, 942], [18, 942], [18, 18]], "frame", 0.65);
  p.text(sheet.name.toUpperCase(), h, 84, 27, { role: "title", weight: 600, ls: 2.3 });
  p.text(words["section-line"], h, 112, 16, { role: "title", ls: 1.3, italic: true });
  p.rule([[880, 130], [1236, 130]], "frame");
  p.text(words["source-byline"], h, 49, 14.5, { ls: 1.9 });
  for (const [i, text] of ["source-fixed", "source-slits", "source-floor"].entries()) {
    p.text(words[text], h, 157 + i * 19, 14.5);
  }
  for (const [i, text] of ["source-halifax", "source-assumed"].entries()) {
    p.text(words[text], h, 229 + i * 19, 14.5, { italic: true });
  }
  const legend = section({ x: 830, y: 289, planY: axis, scale: 1, rows });
  [["base-key", "cut"], ["base-beyond", "beyond"], ["base-hidden", "hidden"], ["base-assumed", "assumed"]].forEach(([key, role], i) => {
    const x = i * 125;
    if (role === "cut") legend.body(square(x, -1, x + 28, 4), "timber", { sw: 1.25 });
    else legend.line([[x, 1], [x + 28, 1]], role, role === "assumed" ? support(true) : {});
    p.text(words[key], 867 + x, 292, 14.5, { anchor: "start" });
  });
}

// Give the distant fence its true projection. Each post starts on its own
// ground, lower by the crossfall than the ground cut in the foreground.
function palisade(s, m) {
  const { north, south, east, grade, land } = m;
  const hw = fence.diameter / 2;
  const stakes = [];
  for (let station = north; station <= south; station += fence.pitch) {
    const top = land.height(east, station) + fence.height;
    const bottom = grade(station);
    if (top < bottom) continue;
    stakes.push(polyPath(square(station - hw, bottom, station + hw, top).map((pt) => s.point(...pt)), true));
  }
  if (stakes.length) s.rows.push({ role: "beyond", d: stakes.join(""), stroke: "faint", sw: 0.3 });
  for (const side of [north, south]) {
    const level = grade(side), top = level + fence.height;
    s.body(square(side - hw, level, side + hw, top), "plank", { angle: 90, sw: 0.96 });
    s.line([[side - hw, level], [side - hw, level - fence.buried], [side + hw, level - fence.buried], [side + hw, level]], "hidden");
    const shift = side === north ? -15 : 20;
    s.dimension([side, level], [side, top], shift, feet(fence.height), { size: 14.5, sw: 0.5 });
    s.dimension([side, level - fence.buried], [side, level], -shift, feet(fence.buried), { minZoom: glass, size: 3 });
  }
}

function profile(s, m, p) {
  const left = -95, right = 275;
  const { landing, grade, north, south } = m;
  sand(s, m, left, landing, false);
  palisade(s, m);
  houseCut(s, m, false);
  s.line([[left, 0], [landing, 0]], "level", { sw: 0.52 });
  s.line([[landing, 0], [right, 0]], "water", { stroke: "blue", sw: 0.75 });
  for (let i = 1; i < 7; i++) {
    s.line([[landing + i * 1.2, -i * 0.55], [right, -i * 0.55]], "water", { stroke: "blue", sw: 0.32, minZoom: i > 3 ? arm : 1 });
  }
  for (const st of [north, south, landing]) {
    const x = s.point(st, 0)[0];
    const from = st === landing ? 49 : 47;
    const z = grade(st) + (st === landing ? 2 : fence.height + 1);
    p.rule([[x, axis + k * from], s.point(st, z)], "level", 0.45, { stroke: "faint", dash: [6, 2, 1, 2] });
  }
  s.dimension([south, 0], [landing, 0], 27, feet(landing - south), { size: 14.5, sw: 0.5 });
  s.dimension([north, 0], [south, 0], 27, feet(south - north), { size: 14.5, sw: 0.5 });
  p.text(words.datum, 57, 922, 14.5, { anchor: "start", italic: true });
  for (const [h, end] of [[10, left], [10, landing], [5, landing], [1, landing]]) {
    const [st] = m.crossing(h, 0, end);
    s.line([[st, h], [st, h + 5]], "level", { sw: 0.46, dash: [2, 1] });
    p.text("+" + feet(h), ...s.point(st, h + 7), 14.5, { role: "level" });
  }
  const shore = landing - south;
  for (const step of [1, 2, 3, 4]) {
    const sample = south + step * (shore / 5), gap = 6, z = grade(sample);
    const q = s.point(sample, z + gap);
    s.line([[sample, z], [sample, z + gap - 1]], "level", { minZoom: arm, dash: [2, 1] });
    p.text("+" + round(z) + "′", ...q, 6.6, { minZoom: arm, role: "level" });
  }
  for (const st of [m.N, m.peak.at[1], m.S, north, south]) {
    const z = grade(st);
    const wall = st === m.N || st === m.S, minZoom = wall ? arm : 1;
    s.line([[st, 0], [st, z - (st === north || st === south ? fence.buried : 1)]], "level", { minZoom, sw: 0.45 });
    const [x, y] = s.point(st, 0);
    p.text("+" + round(z) + "′", x - 5, y - 5, wall ? 7.5 : 14.5, { minZoom, role: "level", rotate: -90, anchor: "start" });
  }
  p.text(cap("survey-title"), 910, 794, 16, { ls: 3.8 });
  p.text(words.profile, 910, 817, 14.5, { italic: true, ls: 0.9 });
  p.text(place("block-house"), ...s.point(m.mid, m.ridge + 3.5), 15, { place: "block-house", projection: "section", target: s.point(m.mid, m.ridge).map(round) });
  p.text(cap("lbl-north"), 61, 805, 14.5, { anchor: "start", ls: 1.6 });
  p.text(cap("lbl-south"), 1345, 805, 14.5, { anchor: "end", ls: 1.6 });
  p.note("knoll", 454, 865, s.point(-m.at.knoll[1], grade(-m.at.knoll[1]) - 2.5), { anchor: "end", projection: "section", place: "knoll", italic: true });
  p.note("paling", 553, 795, s.point(south, grade(south) + fence.height), { projection: "section", place: "stockade" });
  p.note("landing", 1190, 869, s.point(landing, 0), { projection: "section", place: "proper-landing-place", anchor: "end" });
}

function planHouse(s, m) {
  const { N, S, E, W, log, slit } = m;
  // At the height of the slits there are eleven openings and one door.
  for (const [wall, ends] of Object.entries(slit)) {
    const intervals = ends.map((pos) => [pos - openings.width / 2, pos + openings.width / 2]);
    if (wall === "south") intervals.splice(1, 0, [-openings.doorWidth / 2, openings.doorWidth / 2]);
    const side = wall === "east" || wall === "west";
    const edge = { north: N, south: S - log, east: E - log, west: W }[wall];
    const xy = (u, v) => side ? [u, v] : [v, u];
    let last = side ? N + log : W;
    for (const [a, b] of [...intervals, [side ? S - log : E]]) {
      s.body([xy(last, edge), xy(a, edge), xy(a, edge + log), xy(last, edge + log)], "plank",
        { ...plan, sw: 1.25, hatchZoom: arm, angle: side ? 0 : 90 });
      if (b != null && b - a === openings.width) {
        const t = edge + log / 2;
        s.line([xy(a, t), xy(b, t)], "joint", { ...plan, sw: 0.38 });
      }
      last = b;
    }
  }
  for (const e of [-1, 1]) {
    s.line([[S, e * roof.porchWidth / 2], [m.porch, e * roof.porchWidth / 2], [m.porch, 0]], "hidden", plan);
    const post = roundEnd(m.porch - log * 1.5, e * (roof.porchWidth / 2 - log), log / 2, log / 2, 12);
    s.line(post, "assumed", { ...plan, closed: true });
  }
  const vent = square(m.vents[0], -roof.vent / 2, m.vents[1], roof.vent / 2);
  s.line(vent, "hidden", { ...plan, closed: true, minZoom: arm });
  s.line(roundEnd(0, 0, spring.width / 2), "plan", { ...plan, closed: true, stroke: "blue", sw: 0.87, fill: "water" });
  s.line(roundEnd(0, 0, spring.width / 2 - 0.12), "joint", { ...plan, closed: true, minZoom: glass });
  const u = N + log * 2, v = E - log * 2;
  s.line(square(u, v - hearth.side, u + hearth.side, v), "plan", { ...plan, closed: true, sw: 0.47, minZoom: arm });
  s.line(roundEnd(u + hearth.side / 2, v - hearth.side / 2, hearth.basket / 2), "beyond", { ...plan, closed: true, minZoom: arm });
  s.dimension([N, W], [S, W], 13, feet(house.length), { ...plan, size: 7.5, minZoom: arm });
  s.dimension([N, W], [N, E], -14, feet(house.span), { ...plan, size: 7.5, minZoom: arm });
  // Between the two northern fields nearest the east wall.
  const [x, y] = s.plan(N, (slit.north[3] + slit.north[4]) / 2);
  Object.assign(s.rows.at(-1), { x: round(x - 4.8), y: round(y - 2) });
}

function fencePlan(s, m) {
  const { north, south, east } = m;
  const centre = square(north, -east, south, east);
  for (const [a, b] of [[north, south], [south, north]]) {
    s.line([[a, Math.sign(a) * east], [b, Math.sign(a) * east]], "plan", { ...plan, sw: 1.8, maxZoom: arm });
  }
  const palings = [[], []];
  for (const [i, [a, b]] of centre.entries()) {
    const [u, v] = centre[(i + 1) % centre.length];
    const n = Math.hypot(a - u, b - v) / fence.pitch;
    for (let j = 0; j < n; ++j) {
      const x = a + (u - a) * j / n, y = b + (v - b) * j / n;
      palings[a === u ? 0 : 1].push(polyPath(roundEnd(x, y, fence.diameter / 2, fence.diameter / 2, 8).map((q) => s.plan(...q)), true));
    }
  }
  palings.forEach((logs, i) => s.rows.push({ d: logs.join(""), role: "cut", material: "timber", stroke: "ink", sw: 0.42, fill: "ochre", minZoom: i ? arm : 1 }));
  s.dimension([north, east], [south, east], -24, feet(fence.length), { ...plan, size: 14.5, sw: 0.5 });
  s.dimension([north, -east], [north, east], -17, feet(fence.span), { ...plan, size: 14.5, sw: 0.5 });
  s.rows.at(-1).y += 88;
}

function survey(s, m, p) {
  terrainPlan(s, m, p);
  planHouse(s, m);
  fencePlan(s, m);
  s.cut(-94, 273, { labels: [words["lbl-sec-a"], words["lbl-sec-a"] + "′"], size: 14.5 });
  p.text(cap("plan-title"), 903, 353, 16, { ls: 2.8 });
  p.text(words["contour-unit"], 903, 378, 14.5, { italic: true });
  p.rule([[782, 363], [1024, 363]], "frame");
  p.text(words["lbl-n"], 76, 353, 14.5, { weight: 600 });
  p.text(words["lbl-s"], 168, 353, 14.5);
  p.text(words["lbl-e"], 122, 326, 14.5);
  p.text(words["lbl-w"], 122, 381, 14.5);
  p.rule([[155, 349], [88, 349]], "plan", 0.75);
  p.rule([[122, 331], [122, 366]], "plan", 0.45);
  p.rule([[108, 345], [88, 349], [108, 353], [101, 349], [108, 345]], "plan", 0.55, { fill: "ink" });
  p.text(words["plan-scale"], 1200, 330, 14.5, { italic: true });
  const scale = s.bars(1095, 359, { feet: 60, metres: 15, size: 14.5 });
  p.text(cap("shore-wood"), 867, 536, 15, { place: "strip-of-wood", ls: 5 });
  p.text(words["fir-wood"], 106, 506, 15, { place: "stockade-woods", rotate: -90, ls: 1.2 });
  p.text(words.shore, 1299, 510, 14.5, { place: "stockade-tidal-shore", rotate: -90, italic: true, ls: 1.2 });
  p.text(place("block-house"), ...s.plan(m.mid, -7), 6, { place: "block-house", minZoom: arm });
  p.text(words["north-wood"], ...s.plan(-76, -23), 7, { place: "wood-under-the-union-jack", minZoom: arm, rotate: -90 });
  p.text(words["outer-trees"], ...s.plan(70, 10), 7.5, { place: "trees", minZoom: arm });
  p.text(words["live-oaks"], ...s.plan(202, -28), 8, { place: "strip-of-wood", projection: "plan", target: s.plan(202, -28), minZoom: arm, ls: 0.7 });
  p.note("spring", 369, 550.5, s.plan(-spring.width / 2, 0),
    { anchor: "end", size: 7.5, minZoom: arm, place: "block-house", projection: "plan", italic: true });
  return scale;
}

function fort() {
  const rows = [], p = pen(rows), m = measurements();
  const s = section({ x: origin, y: 897, planY: axis, scale: k, rows });
  detail(rows, m, p);
  titles(rows, p);
  const scale = survey(s, m, p);
  profile(s, m, p);
  const axes = { across: "S", down: "W" };
  // Calibrate on both corners so the plan remains fixed as its scope changes.
  const ids = sheet.scope.place_ids, { at } = m;
  const points = onPlan({ ...at, a: [60, 95], b: [-60, -275] }, {
    ids: [...ids, "a", "b"], axes, box: [...s.plan(-95, 60), k * 370, k * 120],
  });
  const positions = Object.fromEntries(ids.map((id) => [id, points[id]]));
  return { rows, scale, positions, plan: s.plan, section: s.point, measures: m };
}

// Reserve each figure before cutting *any* contours or hachures. A stump's
// roots and the ends of a hatch on the next terrace can also reach the type.
function levelFigures(s, p, labels) {
  for (const { h, at, angle } of labels) {
    const [x, y] = s.plan(...at), a = angle * Math.PI / 180;
    p.text(String(h), x - 4 * Math.sin(a), y + 4 * Math.cos(a), 15,
      { role: "index", rotate: angle, italic: true });
  }
  return ([x, y], buffer = 0) => labels.some(({ at: [u, v] }) => Math.hypot(x - u, y - v) < 3.1 + buffer);
}

// Take sections through the local rise to find each level. Only the summit
// is radial. The adjacent hachures follow the measured normal to the slope.
function terrainPlan(s, m, p) {
  const { north, south, east, land } = m;
  const { peak } = m;
  const [across, centre] = peak.at;
  const rand = dice(190);
  const clear = ([x, y]) => x > north + 1 && x < south - 1 && Math.abs(y) < east - 1;
  const levels = [];
  const spacing = 2 * Math.PI / 240;
  for (let i = 0; i < 240; i++) {
    const cos = Math.cos(i * spacing), sin = Math.sin(i * spacing);
    const point = (r) => [centre + r * cos, across + r * sin];
    let lo = 0;
    for (let h = Math.floor(peak.height) - 1; h >= 9; --h) {
      let hi = 85;
      for (let j = 0; j < 14; ++j) {
        const r = (lo + hi) / 2, [x, y] = point(r);
        if (land.height(y, x) >= h) lo = r;
        else hi = r;
      }
      (levels[h] ??= []).push(point(lo));
    }
  }
  const labels = [15, 20].flatMap(h => [35, 210].map(i => ({
    h, at: levels[h][i], angle: round(90 - i * 360 / levels[h].length % 180),
  })));
  const reserved = levelFigures(s, p, labels);
  const inkable = ([x, y]) => clear([x, y]) && !reserved([x, y]) &&
    !(x > 0 && x <= spring.run + spring.width && Math.abs(y - outlet(x)) < 2.1);
  const inks = ["", "", "", ""], pens = [0.23, 0.4, 0.6, 0.86];
  for (let h = 10; h < peak.height; ++h) {
    const rim = levels[h], index = h % 5 === 0;
    let d = "", on = false;
    for (const q of [...rim, rim[0]]) {
      if (!inkable(q)) { on = false; continue; }
      d += (on ? "L" : "M") + s.plan(...q).map(round).join(" ");
      on = true;
    }
    p.draw(d, index ? "index" : "contour", index ? 0.64 : 0.28, {
      minZoom: index ? 1 : arm, stroke: index ? "ink" : "faint", opacity: index ? 0.7 : 0.94,
    });
    if (h % 2 || h < 12) continue;
    let skip = 0;
    for (let i = 0; i < rim.length; ++i) {
      const a = rim[i], b = rim[(i + 1) % rim.length];
      skip -= k * Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (skip > 0 || !inkable(a)) continue;
      const [x, y] = a;
      const dx = land.height(y, x - 0.5) - land.height(y, x + 0.5);
      const dy = land.height(y - 0.5, x) - land.height(y + 0.5, x);
      const slope = Math.hypot(dx, dy);
      if (slope < 0.12) continue;
      skip = rand(1.55, 2.45) / Math.sqrt(slope);
      const t = Math.min(6, 1.75 / slope) * rand(0.54, 1);
      const edge = [x + dx * t / slope, y + dy * t / slope];
      if (!inkable(edge) || !inkable([(x + edge[0]) / 2, (y + edge[1]) / 2])) continue;
      // Geographic north-west lies below and left on this plan.
      const tone = slope + (dx + dy) * 0.36;
      const q = Math.min(3, Math.floor(tone * 5));
      inks[q] += polyPath([s.plan(x, y), s.plan(...edge)]);
    }
  }
  inks.forEach((d, i) => p.draw(d, "relief", pens[i], { stroke: "faint", opacity: 0.65 }));
  springRun(s);
  woods(s, m, p, reserved);
  shore(s, m, p);
}

function outlet(x) {
  const t = (x - spring.width / 2) / spring.run;
  return 0.19 * t * spring.run + 1.8 * Math.sin(Math.PI * t) + 0.35 * Math.sin(t * 15);
}

function springRun(s) {
  const rand = dice(74), moss = [];
  const banks = [-1, 1].map((sign) => Array.from({ length: 48 }, (_, i) => {
    const x = spring.width / 2 + i * spring.run / 47, y = outlet(x), w = spring.streamWidth * rand(0.32, 0.62);
    const p = [x, y + sign * w];
    moss.push(polyPath([s.plan(...p), s.plan(x + rand(-0.4, 0.9), y + sign * (w + rand(0.3, 1.75)))]));
    return p;
  }));
  s.rows.push({ d: moss.join(""), role: "cover", stroke: "wood", sw: 0.64 });
  s.line(banks[0].concat(banks[1].reverse()), "water", { ...plan, stroke: "blue", fill: "water", closed: true, sw: 0.46 });
}

// Show the nearest canopy at the limits of the clearing. At these distances
// individual trunks are not known. Draw coherent masses and their broken edge.
function woods(s, m, p, reserved) {
  const { north, south, east, landing } = m;
  const n = noise(246), rand = dice(218), w = clearing.margin, scale = clearing.stumpInterval;
  const grain = (x, y) => n(x / scale, y / scale) + 0.45 * n(x * 0.6, y * 0.6);
  const left = (v) => north - w - 4.5 - grain(north, v) * 4;
  const right = (v) => south + w + 3 + grain(south, v) * 4;
  const coast = (v) => landing - w * 1.8 + 6 * grain(landing, v) - v * 0.15;
  const contour = m.crossing;
  const figure = levelFigures(s, p, [
    { h: 10, at: contour(10, -12), angle: -80 },
    { h: 5, at: contour(5, -32), angle: -74 },
    { h: 5, at: contour(5, 30), angle: 74 },
  ]);
  const named = (x, y) => (x > 110 && x < 164 && y > 3 && y < 11) ||
    (x < -77 && x > -86 && y > 1 && y < 26) || (x > 60 && x < 80 && y > 7 && y < 15) ||
    (x > 191 && x < 214 && y < -25 && y > -34) || (x > -80 && x < -73 && y < -15 && y > -32);
  const trace = (f, sign) => Array.from({ length: 141 }, (_, i) => {
    const v = sign * (i - 70) * 0.68;
    return [f(v), v];
  });
  const edges = [trace(left, 1), trace(right, -1), trace(coast, 1)];
  const extent = (x, v) => {
    if (x < left(v)) return Math.min(left(v) - x, x + 93, 49 - Math.abs(v));
    return Math.min(x - right(v), coast(v) - x, 49 - Math.abs(v));
  };
  const area = edges[1].concat(edges[2]);
  for (const ground of [area, edges[0].concat([[-92, 47.6], [-92, -47.6]])]) {
    s.rows.push({ role: "cover", d: polyPath(ground.map((q) => s.plan(...q)), true), fill: "wood", opacity: 0.065 });
  }
  const marks = ["", "", "", ""];
  for (const edge of edges) {
    const path = edge.map((q) => s.plan(...q));
    p.rule(path, "cover", 0.51, { stroke: "wood" });
    const facing = edge === edges[1] ? 1 : -1;
    for (let i = 1; i < edge.length; ++i) {
      const [x, v] = edge[i];
      marks[0] += polyPath([path[i], s.plan(x + facing * rand(0.7, 2.6), v + rand(-1.4, 0.23))]);
    }
  }
  // Rake the edge in the direction of the light. Vary the length and pitch
  // from the same field that gives the light clearings between close crowns.
  for (let v = -49; v < 49; v += 1.02) {
    for (let u = -93; u < landing; u += 1.3) {
      const x = u + rand(-0.75, 0.75), y = v + rand(-0.3, 0.3);
      const margin = extent(x, y);
      if (margin < 1.7 || Math.abs(y) < 1.3) continue;
      if (named(x, y) || figure([x, y], 1.6)) continue;
      const dark = 0.44 + grain(x, y) * 0.35;
      const t = Math.min(1, margin / clearing.fringe) * 0.3;
      if (rand() > (dark - t) * Math.min(1, (49 - Math.abs(y)) / 7)) continue;
      const dir = 0.85 + (grain(x + 2, y + 2) - grain(x - 2, y - 2)) * 1.82;
      const runs = rand(0.62, 2.2), u1 = x + runs * Math.cos(dir), v1 = y + runs * Math.sin(dir);
      const a = s.plan(x, y), b = s.plan(u1, v1);
      const middle = s.plan((x + u1) / 2 + rand(-0.85, 0.65), (y + v1) / 2 + rand(-0.42, 0.76));
      marks[dark > 0.62 ? 1 : 2] += "M" + a.map(round).join(" ") + "Q" + middle.map(round).join(" ") + " " + b.map(round).join(" ");
      marks[3] += polyPath([s.plan(x - 0.26, y + 0.17), s.plan((x + u1) / 2 - 0.3, (y + v1) / 2 + 0.08)]);
    }
  }
  marks.forEach((d, i) => p.draw(d, "cover", [0.46, 0.76, 0.54, 0.25][i],
    { stroke: "wood", minZoom: i === 3 ? arm : 1, opacity: [0.85, 0.73, 0.64, 0.6][i] }));
  // Follow the model down through the wood, crossing the same contours
  // that become spot levels on the longitudinal section.
  for (let level = 1; level <= 10; ++level) {
    const across = [];
    const index = level % 5 === 0;
    const stroke = () => {
      if (across.length > 1) s.line(across, index ? "index" : "contour", {
        ...plan, minZoom: index ? 1 : arm, sw: index ? 0.64 : 0.3, stroke: index ? "ink" : "faint", opacity: 0.72,
      });
      across.length = 0;
    };
    for (let y = -46; y <= 46; y += 1) {
      const at = contour(level, y), x = at[0];
      if (x <= right(y) || extent(x, y) < 1 || named(x, y) || figure(at)) stroke();
      else across.push(at);
    }
    stroke();
  }
  // Small cut ends indicate the distribution of stumps only. The open strip
  // beside the stream and the house are kept clear.
  const stumps = [];
  for (let i = 0; i < 125; ++i) {
    const x = rand(north + 3, south - 3), y = rand(3 - east, east - 3);
    if (x < m.S + 7 && x > m.N - 7 && Math.abs(y) < m.E + 7) continue;
    if (reserved([x, y], 1.4) || (x > 0 && Math.abs(y - outlet(x)) < 4)) continue;
    if (Math.abs(y) < 2 || stumps.some(([u, v]) => Math.hypot(u - x, v - y) < scale * 0.68)) continue;
    stumps.push([x, y]);
    const radius = rand(0.32, 0.65);
    const circle = roundEnd(x, y, radius, radius * rand(0.8, 1), 11);
    s.line(circle, "cover", { ...plan, closed: true, sw: 0.46, fill: "paper", stroke: "ink" });
    const starts = Math.round(rand(0, 10)), count = Math.round(rand(2, 5));
    for (let j = 0; j < count; j++) {
      const index = (starts + Math.round(j * 11 / count)) % 11;
      const [u, v] = circle[index];
      s.line([[u, v], [2 * u - x, 2 * v - y]], "joint", { ...plan, minZoom: arm, sw: 0.25 });
    }
    s.line(roundEnd(x, y, radius * 0.57, radius * 0.52, 11), "joint", { ...plan, sw: 0.14, minZoom: glass });
  }
}

function shore(s, m, p) {
  const end = 275, side = 47.6;
  // Intersect the actual coast with each side of the narrow site plan.
  const shore = [];
  for (const line of island.coast) {
    for (const [i, [x, y]] of line.entries()) {
      const [u, v] = line[(i + 1) % line.length];
      if (Math.max(x, u) < -side || Math.min(x, u) > side || y < 0 || Math.min(y, v) > end) continue;
      const limit = (r) => Math.max(-side, Math.min(side, r));
      const point = (e) => [y + (v - y) * (e - x) / (u - x || 1), e];
      shore.push(point(limit(x)), point(limit(u)));
    }
  }
  shore.sort((a, b) => b[1] - a[1]);
  const shoreStation = (offset) => {
    const i = shore.findIndex(([, y]) => y < offset);
    const [a, b] = shore[i - 1], [c, d] = shore[i];
    return a + (c - a) * (offset - b) / (d - b);
  };
  const polygon = shore.concat([[end, -side], [end, side]]);
  s.rows.push({ role: "water", d: polyPath(polygon.map((v) => s.plan(...v)), true), fill: "water" });
  s.line(shore, "shore", { ...plan, stroke: "blue", sw: 0.84 });
  const rand = dice(112), dots = ["", ""];
  for (let i = 0; i < 550; i++) {
    const y = rand(-side, side), x = shoreStation(y) - rand(0, 1) ** 2 * clearing.margin * 0.67;
    if (x < m.landing - 3 && Math.abs(y + 18) < 5) continue;
    dots[i % 2] += polyPath([s.plan(x, y), s.plan(x - rand(0, 0.27), y - rand(0.02, 0.23))]);
  }
  dots.forEach((d, i) => p.draw(d, "shore", 0.41, { stroke: "ochre", minZoom: i ? arm : 1 }));
  p.text(words.beach, ...s.plan(m.landing - 5, -18), 7, { place: "beach-near-the-stockade", minZoom: arm, rotate: -90 });
}

module.exports = { fort };
