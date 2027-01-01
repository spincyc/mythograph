"use strict";

// The chart and the cut across the anchorage hills use the same surface
// as the north–south section through the stockade.
const { onPlan, loadGround } = require("../../kit/ground");
const { loadSourceGroup } = require("../../kit/source");
const { ring, box, dice, dist, smooth, round } = require("../../kit/shapes");
const { simplify } = require("../../kit/map");
const { relief } = require("../../kit/relief");
const base = require("./base/island.json");
const stockade = require("./base/stockade.json");

const group = "treasure-island";
const spring = [816, 654], mile = 80, k = mile / base.mileFeet;
const project = ([east, south]) => [spring[0] + k * east, spring[1] + k * south];
// The plotted waypoints and leader bends use the working chart's grid,
// 70 divisions per mile, with the spring at (798, 580). Carry these
// points through the same change of scale as the surveyed stations.
const chartPoint = ([x, y]) => project([(x - 798) * base.mileFeet / 70, (y - 580) * base.mileFeet / 70]);
const between = (a, b, t) => a.map((v, i) => v + t * (b[i] - v));
const path = (pts) => "M" + pts.map(([x, y]) => round(x) + " " + round(y)).join("L");
const poly = (pts) => path(pts) + "Z";
const dot = (x, y, r) => poly(ring(x, y, r, r, 9));
const rest = { maxZoom: 2.4 }, arm = { minZoom: 2.4 }, glass = { minZoom: 6 };
const angle = (d) => d * Math.PI / 180;

function stations(view) {
  // onPlan rounds to the nearest unit. Set out the plan at hundredths
  // before reduction so the house, knoll, fence and beach stay distinct.
  const { at } = loadGround(group)[group];
  const xs = Object.values(at).map(([x]) => x), ys = Object.values(at).map(([, y]) => -y);
  const left = Math.min(...xs), top = Math.min(...ys);
  const sheet = [...project([left, top]), (Math.max(...xs) - left) * k, (Math.max(...ys) - top) * k];
  const points = onPlan(at, { axes: view.axes, box: sheet.map((v) => 100 * v) });
  return Object.fromEntries(Object.entries(points).map(([id, xy]) => [id, xy.map((v) => v / 100)]));
}

// A leading line is fixed by two points on the chart. Carry it to sea
// at either end so the letters can be read off the hachures.
const cuts = base.lines.map(([a, b], i) => {
  const start = between(a, b, i ? -0.08 : -0.17), end = between(a, b, i ? 1.13 : 1.18);
  return { start, end, a: project(start), b: project(end),
    bearing: Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI };
});

function margins({ stroke, fill, text, word, view }) {
  // The frame divides a local grid. No latitude or longitude is known.
  stroke(poly(box(18, 18, 1364, 924)), "ink", 0.8, "frame");
  for (const horizontal of [true, false]) {
    const end = horizontal ? 1400 : 960, side = horizontal ? 960 : 1400;
    const zero = horizontal ? spring[0] : spring[1];
    const at = (x, y) => horizontal ? [x, y] : [y, x];
    const ranks = ["", "", ""];
    for (let n = -160; n <= 160; n++) {
      const x = zero + mile * n / 8;
      if (x < 22 || x > end - 22) continue;
      const r = n % 8 === 0 ? 2 : n % 4 === 0 ? 1 : 0;
      const length = [2.4, 4.2, 7.2][r];
      for (const edge of [18, side - 18]) {
        const dir = edge === 18 ? 1 : -1;
        ranks[r] += path([at(x, edge), at(x, edge + dir * length)]);
        if (r === 2 && x > 40 && x < end - 40) {
          const [a, b] = at(x, edge + dir * 15);
          if (n % 16 === 0) text(String(Math.abs(n / 8)), a, b + 3.8, 11, { role: "frame", fill: "faint", ...rest });
          text(String(Math.abs(n / 8)), a, b + 2.2, 6.5, { role: "frame", fill: "faint", ...arm });
        }
      }
    }
    ranks.forEach((d, i) => stroke(d, "ink", [0.28, 0.43, 0.63][i], "frame"));
  }

  const cx = 244;
  const title = (s, y, size, style) => text(s, cx, y, size, { role: "title", ...style });
  title(word("chart-head"), 166, 16, { italic: true, ls: 1 });
  title(view.name.toUpperCase(), 214, 32, { ls: 3.1, weight: 600 });
  title(word("chart-after"), 253, 12.4, { italic: true });
  title(view.author.toUpperCase(), 277, 13.4, { ls: 2.1 });
  title(word("chart-imprint"), 299, 11.5, { italic: true, fill: "faint" });

  // Align zero, divide the first mile in eighths and the first thousand
  // metres in tenths. Only the inner graduations carry the black bars.
  function bar(y, unit, n, divisions, label, step) {
    const x = cx - n * unit / 2;
    const fine = [];
    for (let i = 0; i <= n; i++) {
      const xx = x + unit * i;
      text(String(i * step), xx, y - 5, 11, { role: "scale" });
      if (i < n) fine.push(...Array.from({ length: i ? 1 : divisions }, (_, j) => xx + j * unit / (i ? 1 : divisions)));
    }
    fine.push(x + unit * n);
    for (let i = 0; i < fine.length - 1; i++) {
      const d = poly(box(fine[i], y, fine[i + 1] - fine[i], 3.1));
      if (i % 2 === 0) fill(d, "ink", "scale");
      stroke(d, "ink", 0.44, "scale");
    }
    text(word(label), cx, y + 20, 12, { role: "scale", ls: 0.8, italic: true });
  }
  bar(346, mile, 3, 8, "measure-english", 1);
  bar(393, 1000 * k / base.footMetres, 5, 10, "measure-metric", 1000);
  text(word("measure-frame"), cx, 446, 11.5, { role: "scale", fill: "faint" });
  text(word("scale-run"), cx, 482, 15, { role: "scale", italic: true });
  for (const [i, label] of ["scale-gig", "scale-cove", "scale-text", "scale-ref"].entries()) {
    text(word(label), cx, 506 + 18 * i, i === 3 ? 11.5 : 12, { role: "scale", italic: i === 3 });
  }
}

function compass({ stroke, fill, text, word }) {
  const x = 1159, y = 207;
  const at = (d, r) => [x + Math.sin(angle(d)) * r, y - Math.cos(angle(d)) * r];
  const rim = (r) => poly(ring(x, y, r, r, 144));
  stroke(rim(65) + rim(58), "ink", 0.5, "scale");
  stroke(rim(45), "faint", 0.32, "scale");
  let fine = "", major = "", points = "";
  const step = 10;
  for (let i = 0; i < 360; i++) {
    if (i % step === 0) {
      major += path([at(i, 58), at(i, 65)]);
      const [a, b] = at(i, i % 90 ? 77 : 87);
      const cardinal = ["north-mark", "east-mark", "south-mark", "west-mark"][i / 90];
      if (cardinal) text(word(cardinal), a, b + 4, 14, { role: "scale", weight: 600 });
      else {
        if (i % 30 === 0) text(String(i), a, b + 4, 11, { role: "scale", ...rest });
        const [u, v] = at(i, i >= 90 && i < 270 ? 79 : 75);
        text(String(i), u, v, 6.4, { role: "scale", rotate: i >= 90 && i < 270 ? i - 180 : i, ...arm });
      }
    } else if (i % 5 === 0) major += path([at(i, 61), at(i, 65)]);
    else fine += path([at(i, 63), at(i, 65)]);
  }
  for (let j = 0; j < 32; j++) {
    const d = j * 360 / 32;
    points += path([at(d, j % 8 === 0 ? 0 : j % 4 ? 42 : 26), at(d, 58)]);
  }
  stroke(major, "ink", 0.44, "scale");
  stroke(fine, "ink", 0.27, "scale", arm);
  stroke(points, "ink", 0.36, "scale");
  const north = [at(0, 56), [x + 4, y - 24], [x, y - 28], [x - 4, y - 24]];
  stroke(poly(north), "ink", 0.58, "scale");
  fill(poly(north.slice(0, 3)), "ink", "scale");
  for (const { bearing } of cuts) {
    const [a, b] = at(bearing > 45 ? bearing + 16 : bearing - 13, 30);
    stroke(path([at(bearing, -45), at(bearing, 64)]), "blue", 0.74, "scale");
    text(Math.round(bearing) + word("degree-mark"), a, b + 2, 6.4,
      { role: "scale", fill: "blue", ...arm });
  }
}

function section({ stroke, fill, text, word }, model) {
  const { a, b, start, end } = cuts[0];
  const y = 867, centre = 305, x = centre - dist(a, b) / 2;
  const profile = model.profile(start, end, 660).map(([s, h]) => [x + k * s, y - k * h]);
  const left = word("profile-a"), right = word("profile-b");
  const caption = (s, xx, yy, size, style) => text(s, xx, yy, size, { role: "key", ...style });
  caption(word("profile-head").toUpperCase(), centre, y - 90, 13, { ls: 1.3 });
  caption(word("profile-bearing"), centre, y - 68, 12, { italic: true });
  const baseline = [x, y], last = profile.at(-1);
  const outline = simplify(profile, 0.06);
  fill(poly(outline), "shade", "ground", { opacity: 0.44 });
  stroke(path(outline), "ink", 0.78, "ground");
  stroke(path([baseline, last]), "blue", 0.28, "level");
  for (const [s, xx] of [[left, x], [right, last[0]]]) caption(s, xx, y + 16, 12);
  caption(word("profile-note"), centre, y + 41, 11.7);
  for (let s = 1; s * mile < last[0] - x; s++) {
    stroke(path([[x + mile * s, y], [x + mile * s, y + 3]]), "blue", 0.25, "level");
    caption(s + " " + word("profile-mile"), x + mile * s, y + 15, 11);
  }
  const peaks = profile.filter(([, h], i) => y - h > 3 && h === Math.min(...profile.slice(Math.max(i - 35, 0), i + 36).map((p) => p[1])));
  let prior = -Infinity;
  for (const [xx, h] of peaks) {
    if (xx - prior < 35) continue;
    caption(Math.round((y - h) / k) + " " + word("profile-ft"), xx, h - 6, 11);
    prior = xx;
  }
  const valley = profile.slice(204, 337).reduce((a, b) => a[1] > b[1] ? a : b);
  caption(word("profile-stream"), valley[0], y - 20, 11, { italic: true, fill: "blue" });
  stroke(path([valley, [valley[0], y - 15]]), "blue", 0.4, "leader");
  caption(word("profile-way"), centre, y - 45, 7, arm);
}

function key({ stroke, fill, text, word }) {
  const x = 1159;
  const line = (id, y, sz, style) => text(word(id), x, y, sz, { role: "key", ...style });
  line("inlet-head", 403, 15, { italic: true });
  line("inlet-chart", 428, 12.5);
  line("inlet-told", 446, 12.5);
  line("inlet-banks", 464, 12.5);
  text(word("chart-key").toUpperCase(), x, 544, 17, { role: "key", ls: 4 });
  line("depth-head", 586, 15, { italic: true });
  line("depth-line", 611, 12.5);
  line("depth-unit", 630, 12.5);
  line("depth-estimate", 649, 12.5);
  line("slope-head", 689, 15, { italic: true });
  line("slope-line", 713, 12.5);
  line("slope-source", 732, 12.5);
  line("cover-line", 751, 12.5);
  line("slope-interval", 770, 12.5, arm);
  const swatch = (id, u, v) => text(word(id), u + 37, v + 4, 11.5, { role: "key", anchor: "start" });
  const a = x - 122, b = x + 10, y = 808;
  fill(poly(box(a, y - 4, 27, 8)), "wood", "key", { opacity: 0.22 });
  swatch("key-wood", a, y);
  fill(poly(box(b, y - 4, 27, 8)), "deep", "key", { opacity: 0.43 });
  const stipple = dice(base.seed);
  let bank = "";
  for (let i = 0; i < 4; i++) for (let j = 0; j < 13; j++) {
    bank += "M" + round(b + 1 + j * 2 + stipple(-0.5, 0.5)) + " " + round(y - 3 + i * 2 + stipple(-0.5, 0.5)) + "h.1";
  }
  stroke(bank, "blue", 0.46, "key", { opacity: 0.65 });
  swatch("key-shoal", b, y);
  for (let i = 0; i < 4; i++) {
    const p = a + (i % 2) * 5, q = y + 22 + 2.2 * i;
    stroke(path([[p, q], [p + 9, q], [p + 11, q]]) + path([[p + 15, q], [p + 21, q]]), "blue", 0.55, "key");
  }
  swatch("key-fen", a, y + 25);
  stroke(path([[b, y + 25], [b + 27, y + 25]]), "blue", 0.6, "key", { dash: [8, 2, 1, 2] });
  swatch("key-cut", b, y + 25);
}

// The large names sit mostly on the sea side of their features. Nearer
// names can use a shorter reach of shore. The last column tips the type
// along that reach. Only the label moves, never the point.
function letter({ positions, src, word, text, stroke, fill, reserve }) {
  // These names are in water blue but sit on the bank or the hillside.
  const inland = new Set(["river-mouth", "second-river-mouth", "eastern-watercourse"]);
  const sizeAt = [[rest, 1], [{ ...arm, maxZoom: 6 }, 0.68], [glass, 0.5]];
  function name(place, dx, dy, size, turn = 0, water = false, from = 1, spacing = 0, leader = false) {
    const s = word("label-" + place) || src.byId.places.get(place).name.replaceAll("'", "’");
    const [px, py] = positions[place], x = px + dx, y = py + dy;
    for (const [lod, ratio] of sizeAt) {
      if ((lod.minZoom || 1) < from) continue;
      const factor = from === 1 ? ratio : from === 6 ? 1 : ratio / 0.68;
      const h = round(size * factor);
      text(s, x, y, h, { place, role: "place", italic: water, rotate: turn, weight: size >= 15 ? 600 : 400,
        fill: water ? "blue" : "ink", onLand: !water || inland.has(place), ls: spacing * factor, ...lod });
    }
    if (leader) {
      fill(dot(px, py, 0.95), "ink", "place", { minZoom: from });
      const tip = [x, y - size * 0.32];
      const gap = Math.min(0.68, (size * 0.6 + 2) / Math.max(1, Math.abs(tip[1] - py)),
        (s.length * (0.29 * size + spacing / 2) + 3) / Math.max(1, Math.abs(dx)));
      // The line to the cave turns round the 410 ft spot height.
      const elbow = place === "ben-gunns-cave" ? [chartPoint([805, 348])] : [];
      stroke(path([positions[place], ...elbow, between(positions[place], tip, 1 - gap)]), "ink", 0.36, "leader", { minZoom: from });
    }
  }
  // A hairline leads from the clear-water name to the actual summit.
  function summit(id, dx, dy, size, turn, ls = 0) {
    name(id, dx, dy, size, turn, false, 1, ls);
    const [x, y] = positions[id];
    for (const [lod, factor] of sizeAt) {
      const reach = factor * ({ "foremast-hill": 46, "spy-glass-hill": 53, "mizzenmast-hill": 53, "two-peaked-hill": 45 })[id] + 5;
      const r = Math.sign(dx) * reach, a = x + dx - r * Math.cos(angle(turn));
      const b = y + dy - r * Math.sin(angle(turn)) - factor * size * 0.27;
      const p = [x, y + (lod.minZoom === 6 ? 0.85 : 0)];
      stroke(path([[a, b], p]), "ink", 0.33, "leader", { ...lod, opacity: 0.82 });
    }
    fill(dot(x, y, 0.88), "ink", "place", { maxZoom: 6 });
  }
  summit("foremast-hill", -114, -4, 15, -7, 0.8);
  summit("spy-glass-hill", -126, 7, 17, 0, 1.1);
  summit("mizzenmast-hill", -211, -2, 15, -5, 0.6);
  summit("two-peaked-hill", 156, -6, 13.4, 0);
  name("north-inlet", 70, -134, 20, -49, true, 1, 1.4);
  const leaders = [
    ["west-coast-sea", [552, 751]],
    ["north-inlet", [753, 268], [761, 235], [767, 225]],
    ["rum-cove", [928, 355]],
    ["cape-of-the-woods", [463, 580], [438, 573]],
    ["haulbowline-head", [555, 741]],
    ["skeleton-island", [816, 705], [872, 721]],
    ["east-coast", [909, 513]],
    ["island-marshes", [785, 531]],
  ];
  for (const [id, ...points] of leaders) {
    stroke(path([positions[id], ...points.map(chartPoint)]), "faint", 0.43, "leader");
  }
  name("rum-cove", 94, 4, 15, -7, true);
  name("ben-gunns-cave", 22, 38, 11, -10, false, 1, 0, true);
  name("cape-of-the-woods", -118, 0, 14, -9);
  name("haulbowline-head", -85, 7, 13, 6);
  name("yellow-sand-bay", -1, -4, 11, -56, true);
  name("spy-glass-plateau", -9, -39, 13, -9, false, 1, 1.25);
  name("capt-kidds-anchorage", 11, -1, 11.5, 0, true);
  name("stockade", 37, -24, 12.5, 0, false, 1, 0, true);
  name("white-rock", 69, 26, 12, 8, false, 1, 0, true);
  name("skeleton-island", 169, 98, 16, 9, false, 1, 0.8);
  name("east-coast", 45, -95, 12, -80, true, 1, 3.2);
  name("island-marshes", 19, -57, 12, -83, false, 1, 2);

  name("final-sand-spit", 19, 13, 6.1, 0, false, 2.4, 0, true);
  name("west-coast-sea", -46, 21, 12, -7, true, 1, 1.7);
  name("north-inlet-narrows", 20, -7, 6.7, -52, true, 2.4);
  name("sand-hill", -22, -3, 7.1, 0, false, 2.4);
  name("black-crag", -23, 0, 7.2, -10, false, 2.4);
  name("three-masted-wreck", -21, -17, 6.8, -39, false, 2.4, 0, true);
  name("north-east-island-woods", 8, 31, 7.5, -17, false, 2.4, 0.5);
  name("cemetery", 23, 7, 7.1, 0, false, 2.4, 0, true);
  name("eastern-watercourse", -12, 10, 7, -81, true, 2.4, 0.2);
  name("open-sandy-country", 6, -17, 7.4, -57, false, 2.4);
  name("little-green-dell", -11, 13, 6.2, -51, false, 2.4);
  name("live-oak-thicket", -5, 1, 6.4, -35, false, 2.4);
  name("broad-reedy-fen", 8, 9, 6.7, -62, false, 2.4);
  name("sandy-spit", 17, -9, 7.2, -85, false, 2.4, 0.5);
  name("skeleton-island-straits", 5, -4, 7.2, -82, true, 2.4, 1.1);
  name("proper-landing-place", 30, 22, 6.4, 6, false, 2.4, 0, true);
  name("little-point", -6, -15, 6.2, 0, false, 2.4, 0, true);
  name("river-mouth", 17, -15, 6.1, -50, true, 2.4);
  name("second-river-mouth", -21, -6, 6.2, -8, true, 2.4);
  name("third-tall-tree", -27, 10, 6.8, -4, false, 2.4, 0, true);
  name("foot-of-the-big-pine", -9, -12, 6.8, 0, false, 2.4, 0, true);
  name("fairway", 3, 6, 6.5, -24, true, 2.4);
  name("spit-lookout", -13, 0, 3, 0, false, 6, 0, true);
  name("hollow-beneath-the-white-rock", -14, 7, 3, 0, false, 6, 0, true);
  name("stockade-woods", 20, 0, 3.2, 0, false, 6);
  name("stockade-tidal-shore", -15, 11, 2.9, 0, false, 6, 0, true);
  name("knoll", -4, -5, 3, 0, false, 6);
  name("block-house", 10, -15, 3, 0, false, 6, 0, true);
  name("shore-woods", -1, -5, 2.8, -71, false, 6);
  name("shore-side-thicket", 5, -8, 3, -60, false, 6);
  name("beach-with-the-gigs", 0, 7, 3.1, -21, false, 6);
  name("beach-near-the-stockade", 19, 4, 3, 11, false, 6);
  name("bog", -2, 10, 3.6, -17, false, 6);
  name("marshy-tract", -1, -4, 3.3, -73, false, 6);

  text(word("label-foul"), ...chartPoint([802, 757]), 7.5, { role: "water", italic: true, fill: "blue", ls: 1.1, ...arm });
  text(word("label-cliff"), ...chartPoint([630, 776]), 6.6, { role: "shore", italic: true, ...arm });
  for (const [i, p] of base.springs.slice(0, 2).entries()) {
    const [x, y] = project(p);
    text(word("label-spring"), x + (i ? -10 : 9), y - 2, 3.4, { role: "water", onLand: true, italic: true, fill: "blue", ...glass });
    stroke(poly(ring(x, y, 1.1)), "blue", 0.41, "water", glass);
  }
  for (const { at, height, profile } of base.peaks) {
    if (profile) continue;
    const [x, y] = project(at);
    fill(dot(x, y, 0.48), "ink", "ground", glass);
    text(String(height), x + 1, y - 1.4, 3.6, { role: "level", onLand: true, ...glass });
  }
  // Retain only the clearest offshore casts on the small chart.
  for (const [i, p] of base.soundings.entries()) {
    const [x, y] = project(p);
    if (x < 42 || x > 1358 || y < 42 || y > 918) continue;
    for (const [j, [lod]] of sizeAt.entries()) {
      if (!j && [8, 9, 10, 11, 12, 13, 14, 34, 40, 44, 45, 46, 51, 52, 53].includes(i)) continue;
      const size = [11.5, 7.5, 4.3][j];
      text(String(p[2]), x, y + size * 0.34, size, { role: "sounding", ...lod, italic: true, fill: "blue" });
    }
  }
  for (const [i, p] of [cuts[0].a, cuts[0].b].entries()) {
    text(word(i ? "profile-b" : "profile-a"), p[0] + (i ? 7 : -7), p[1] + 4, 12, { role: "plan", italic: true, fill: "blue" });
  }
}

function waters({ fill, stroke, reserve }) {
  // Stipple follows only the banks of the chart. In a fen use short
  // horizontal lines whose lengths come from the width of the wet ground.
  const rnd = dice(base.seed), hidden = (x, y) => reserve.some(([l, t, r, b]) => l <= x && x <= r && t <= y && y <= b);
  for (const [k, chains] of [["shore", base.banks], ["water", base.marshes]]) {
    const fen = k === "water", regions = chains.map((chain) => chain.map(project));
    // Carry the stipple and its tint to the same curved shoal edge.
    if (!fen) for (let i = 0; i < regions.length; i++)
      regions[i] = simplify(smooth(regions[i], 1.5, true), 0.34);
    fill(regions.map(poly).join(""), "deep", k, { opacity: fen ? 0.23 : 0.43 });
    let marks = "", small = "";
    const thin = dice(base.seed + 1);
    for (const ring of regions) {
      const top = Math.min(...ring.map((p) => p[1])), end = Math.max(...ring.map((p) => p[1]));
      for (let y = top; y < end; y += rnd(1.3, 2.1)) {
        const edges = [];
        for (let i = 0; i < ring.length; i++) {
          const [ax, ay] = ring[i], [bx, by] = ring[(i + 1) % ring.length];
          if ((ay > y) !== (by > y)) edges.push(ax + (bx - ax) * (y - ay) / (by - ay));
        }
        edges.sort((a, b) => a - b);
        for (let i = 0; i < edges.length; i += 2) {
          for (let x = edges[i] + rnd(0.4, 2.2); x < edges[i + 1] - 0.1; x += rnd(1.55, 2.95)) {
            const w = fen ? Math.min(rnd(1, 4), edges[i + 1] - x) : 0.1;
            const v = y + rnd(-0.52, 0.52);
            if (!hidden(x, v) && !hidden(x + w, v)) {
              const dot = "M" + round(x) + " " + round(v) + "h" + (fen ? round(w) : ".1");
              marks += dot;
              if (!fen && thin(0, 1) < 0.22) small += dot;
            }
            x += w;
          }
        }
      }
    }
    if (small) stroke(small, "blue", 0.79, k, { opacity: 0.65, ...rest });
    stroke(marks, "blue", fen ? 0.39 : 0.46, k, { opacity: 0.65, ...(fen ? {} : arm) });
  }
  for (const p of base.hazards) {
    const [x, y] = project(p);
    stroke("M" + round(x) + " " + round(y) + "h.1", "ink", 1.38, "shore", { maxZoom: 6 });
    // The printed symbols establish a position only.
    stroke(poly(ring(x, y, 0.68)), "ink", 0.3, "shore", glass);
  }
}

function cliffs({ stroke }) {
  const random = dice(base.seed);
  const marks = [];
  for (const face of base.cliffs) {
    const edge = smooth(face.map(project), 0.58);
    for (let i = 1; i < edge.length; i++) {
      const a = edge[i - 1], b = edge[i], u = b[0] - a[0], v = b[1] - a[1];
      const s = random(0.6, 2.5) / (dist(a, b) || 1);
      marks.push(path([a, [a[0] - v * s, a[1] + u * s]]));
    }
  }
  stroke(marks.join(""), "ink", 0.25, "shore", { opacity: 0.8, ...arm });
}

// Break each clearing line round the type of this particular impression.
function clearRuns(a, b, names) {
  const blocked = names.map(({ x, y, rotate = 0, text, size, ls = 0 }) => {
    const co = Math.cos(angle(rotate)), si = Math.sin(angle(rotate));
    const w = text.length * (0.3 * size + ls / 2) + 1;
    return ([u, v]) => Math.abs((u - x) * co + (v - y) * si) < w &&
      Math.abs((v - y) * co - (u - x) * si + size * 0.3) < 0.62 * size;
  });
  const parts = [];
  let start;
  const n = Math.ceil(dist(a, b));
  for (let i = 0; i <= n; i++) {
    const p = between(a, b, i / n);
    if (i === n || blocked.some((hit) => hit(p))) {
      if (start && dist(start, p) > 3) parts.push([start, p]);
      start = null;
    } else if (!start) start = p;
  }
  return parts;
}

function drawCuts({ stroke }, labels) {
  for (const lod of [rest, { ...arm, maxZoom: 6 }, glass]) {
    const z = lod.minZoom || 1;
    const names = labels.filter((p) => p.text && (!p.minZoom || z >= p.minZoom) && (!p.maxZoom || z < p.maxZoom));
    for (const { a, b } of cuts) {
      const d = clearRuns(a, b, names).map(run => path(run)).join("");
      stroke(d, "blue", 0.59, "plan", { dash: [8, 2, 1, 2], opacity: 0.86, ...lod });
    }
  }
}

// Hachures are short and close together. Use the preceding endpoint as
// origin so the small plate can keep every stroke, to the same tenth.
function relativeMoves(d) {
  let x = 0, y = 0;
  const pair = (a, b) => (round(a) + " " + round(b)).replace(" -", "-").replace(/(^|[ -])0\./g, "$1.");
  return d.replace(/M([.0-9]+) ([.0-9]+)l([^M]+)/g, (_, a, b, line) => {
    let move = "m" + pair(a - x, b - y) + "l";
    x = +a;
    y = +b;
    const axes = line.split(" ").map(Number);
    for (let i = 0; i < axes.length; i += 2) {
      const dx = axes[i], dy = axes[i + 1];
      if (i && dx >= 0) move += " ";
      move += pair(dx, dy);
      x += dx;
      y += dy;
    }
    return move;
  });
}

function island() {
  const src = loadSourceGroup(group), view = src.sheets[group];
  const positions = stations(view), coast = base.coast.map((r) => r.map(project));
  // The flag appears below a quarter mile ahead (XV, XIX).
  // The boarding is somewhere off the coast beyond the cape (XXIV).
  positions["final-sand-spit"] = chartPoint([768.6, 262.3]);
  positions["flag-sighting"] = chartPoint([798, 566]);
  positions["reach-beyond-the-cape"] = chartPoint([479, 535]);
  positions["coracle-on-swell"] = chartPoint([459, 551]);
  const scale = { width: 3 * mile, units: "mi", label: view.scale_label };
  const rows = [], labels = [], reserve = [];
  const pen = (target) => ({
    stroke: (d, stroke, sw, role, opt) => target.push({ d, stroke, sw, role, ...opt }),
    fill: (d, fill, role, opt) => target.push({ d, fill, role, ...opt }),
    text: (text, x, y, size, opt) => target.push({ text, x: round(x), y: round(y), size, weight: 400, ...opt }),
    word: (key) => view.wording.captions[key], reserve, positions, src, view,
  });
  const tool = pen(rows);
  letter(pen(labels));
  // The chart locates the eastern summit. XIV and XV put the stop in
  // open woods at its foot, just beyond the ford described in XXVII.
  const two = "two-peaked-hill";
  positions[two] = chartPoint([797, 389]);
  pen(labels).stroke(path([positions[two], chartPoint([863, 386]), chartPoint([931, 309])]), "faint", 0.38, "leader", rest);
  pen(labels).text(tool.word("foot"), ...chartPoint([814, 398]), 6.8, { place: two, role: "place", onLand: true, ...arm });
  pen(labels).fill(dot(...positions[two], 0.7), "ink", "place", arm);
  for (const { x, y, size, text, rotate, ls, maxZoom } of labels) {
    if (!text || maxZoom === 2.4) continue;
    const rot = angle(rotate || 0), w = text.length * (size * 0.26 + (ls || 0) / 2);
    const across = Math.abs(w * Math.cos(rot)) + Math.abs(size * Math.sin(rot) / 2) + 0.7;
    const down = Math.abs(w * Math.sin(rot)) + Math.abs(size * Math.cos(rot) / 2) + 0.7;
    reserve.push([x - across, y - down - 0.32 * size, x + across, y + down - 0.32 * size]);
  }

  const shoreline = coast.map(line => smooth(line, 0.7, true));
  // The outer casts remain in the depth model. Terminate their contours
  // before the frame graduations, on all four sides.
  const frame = [[0, 0, 1400, 42], [0, 918, 1400, 1200], [0, 0, 42, 960], [1358, 0, 1400, 960]];
  const terrain = relief(base, { project, reserve: frame, lettering: reserve, shoreline });
  const rivers = terrain.rivers.map((stream) => stream.map(project));
  tool.fill(poly(box(18, 18, 1364, 924)), "water", "water", { opacity: 0.48 });
  tool.fill(coast.map(poly).join(""), "land", "ground");
  waters(tool);
  for (const row of terrain.rows) {
    if (row.text) row.onLand = true;
    rows.push(row.role === "relief" && row.d ? { ...row, d: relativeMoves(row.d) } : row);
  }
  cliffs(tool);
  for (const edge of shoreline) {
    tool.stroke(poly(simplify(edge, 0.58)), "ink", 0.79, "shore", rest);
    tool.stroke(poly(simplify(edge, 0.24)), "ink", 0.54, "shore", { ...arm, maxZoom: 6 });
    tool.stroke(poly(simplify(edge, 0.04)), "ink", 0.38, "shore", glass);
  }
  drawCuts(tool, labels.concat(terrain.rows));
  // The map can just resolve the enclosure at the glass.
  const [x, y] = positions.stockade, [hx, hy] = positions["block-house"];
  const { house, fence } = stockade;
  tool.stroke(poly(box(x - k * fence.span / 2, y - k * fence.length, k * fence.span, k * fence.length)), "ink", 0.12, "ground", glass);
  tool.fill(poly(box(hx - k * house.span / 2, hy - k * house.length / 2, k * house.span, k * house.length)), "ink", "ground", glass);
  rows.push(...labels);
  margins(tool);
  compass(tool);
  section(tool, terrain);
  key(tool);
  return { rows, coast, rivers, positions, project, chartPoint, scale, terrain, base };
}

module.exports = { island, clearRuns };
