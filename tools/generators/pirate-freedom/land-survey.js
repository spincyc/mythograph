// The two-minute NOAA grid, Natural Earth coast and gazetteer all start at
// the north-west station. Keep distances in nautical miles to the last step.
"use strict";
const M = require("../../kit/map");
const G = require("../../kit/ground");
const { field, relief } = require("../../kit/relief");
const { typeWidth } = require("../../../atlas/render/labels");
const { round, dist, times, rad } = require("../../kit/shapes");
const { sheetWords } = require("../../kit/source");

const BASE = require("./base/caribbean.json");
const bounds = [BASE.west, BASE.north - (BASE.grid.height - 1) / 30,
  BASE.west + (BASE.grid.width - 1) / 30, BASE.north];
const main = M.flat([0, 0, 1400, 960], bounds);
const origin = main.at(bounds[0], bounds[3]), scale = main.unit("nmi");
const project = ([e, s]) => [origin[0] + e * scale, origin[1] + s * scale];
const inset = { x: 212, y: 735, r: 148 };
const globe = M.globe([inset.x, inset.y], inset.r, { lon: -60, lat: -6 });
const frame = [35, 35, 1365, 925];

function positions(sheet) {
  const { at } = G.loadGround(sheet.group)["caribbean-main"];
  const extent = [(bounds[2] - bounds[0]) * BASE.degrees[0], (bounds[1] - bounds[3]) * BASE.degrees[1]];
  const onBall = (id) => sheet.axes.insets[0].place_ids.includes(id);
  const shared = Object.fromEntries(sheet.scope.place_ids.filter(id => !onBall(id)).map(id => [id, at[id]]));
  // Project in hundredths so a small island and a town can share one strand.
  const cm = G.onPlan({ ...shared, nw: [0, 0], se: extent }, { axes: sheet.axes,
    box: [...origin, extent[0] * scale, -extent[1] * scale].map(v => 100 * v) });
  const place = Object.fromEntries(Object.keys(shared).map(id => [id, cm[id].map(n => n / 100)]));
  for (const id of sheet.axes.insets[0].place_ids) {
    const [east, north] = at[id];
    place[id] = globe.at(BASE.west + east / BASE.degrees[0], BASE.north + north / BASE.degrees[1]);
  }
  return { place, onBall };
}

const line = (points, close = false, tolerance = 0) => {
  if (points.length < 2) return "";
  const pts = tolerance ? M.simplify(close ? [...points, points[0]] : points, tolerance) : points;
  if (close && pts.length < 3) return "";
  let [x, y] = pts[0].map(round), d = "";
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i].map(round);
    if (a === x && b === y) continue;
    d += (d ? " " : "M" + x + " " + y + "l") + round(a - x) + " " + round(b - y);
    x = a; y = b;
  }
  return d && close ? d + "Z" : d;
};
const circle = (x, y, r) => {
  const fmt = r < 1 ? (v => Math.round(v * 100) / 100) : round;
  const a = fmt(x - r), b = fmt(x + r), cy = fmt(y), rr = fmt(r);
  return "M" + a + " " + cy + "A" + rr + " " + rr + " 0 1 0 " + b + " " + cy + "A" + rr + " " + rr + " 0 1 0 " + a + " " + cy + "Z";
};
const rect = (a, b, c, d) => line([[a, b], [c, b], [c, d], [a, d]], true);
const path = (rows, role, d, stroke, sw, opts = {}) => {
  if (d) rows.push({ role, d, ...(stroke ? { stroke, sw } : {}), ...opts });
};
const text = (rows, role, value, x, y, size, opts = {}) => {
  rows.push({ role, text: value, x: round(x), y: round(y), size, anchor: "middle", fill: "ink", ...opts });
};
const round2 = v => Math.round(v * 100) / 100;
const boxOf = ({ text, size, x, y, anchor, ls = 0, rotate = 0 }) => {
  const w = typeWidth(text, size) + ls * text.length;
  const h = size * 0.7 + Math.abs(Math.sin(rad(rotate))) * w / 2;
  const u = x - (anchor === "start" ? 0 : anchor === "end" ? w : w / 2);
  return [u - 2, y - h - 3, u + w + 2, y + h - size * 0.4 + 2];
};
function labelBoxes(q, pad = 2.5) {
  const w = typeWidth(q.text, q.size) + (q.ls || 0) * Math.max(0, q.text.length - 1);
  const s0 = q.anchor === "start" ? 0 : q.anchor === "end" ? -w : -w / 2;
  if (!q.rotate) {
    return [[q.x + s0 - pad, q.y - q.size * 0.84 - pad, q.x + s0 + w + pad, q.y + q.size * 0.24 + pad]];
  }
  const a = rad(q.rotate), ca = Math.cos(a), sa = Math.sin(a);
  const n = Math.max(1, Math.min(12, Math.ceil(w / Math.max(8, q.size * 0.85))));
  const step = w / n, offY = -q.size * 0.34, hh = q.size * 0.56;
  const out = [];
  for (let i = 0; i < n; i++) {
    const u = s0 + (i + 0.5) * step;
    const cx = q.x + u * ca - offY * sa, cy = q.y + u * sa + offY * ca;
    const rx = Math.abs(step * 0.5 * ca) + Math.abs(hh * sa) + pad;
    const ry = Math.abs(step * 0.5 * sa) + Math.abs(hh * ca) + pad;
    out.push([cx - rx, cy - ry, cx + rx, cy + ry]);
  }
  return out;
}
function strokeHits(seg, boxes) {
  if (!boxes.length) return false;
  const nums = seg.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return false;
  let x = +nums[0], y = +nums[1];
  if (collides(boxes, x, y, 0, 0)) return true;
  for (let i = 2; i + 1 < nums.length; i += 2) {
    const nx = x + +nums[i], ny = y + +nums[i + 1];
    if (collides(boxes, (x + nx) / 2, (y + ny) / 2, 0, 0) || collides(boxes, nx, ny, 0, 0)) return true;
    x = nx; y = ny;
  }
  return false;
}
function decodeSubpaths(d) {
  const out = [];
  for (const seg of d.split("M").slice(1)) {
    const nums = seg.match(/-?\d+(?:\.\d+)?/g);
    if (!nums || nums.length < 4) continue;
    let x = +nums[0], y = +nums[1];
    const pts = [[x, y]];
    for (let i = 2; i + 1 < nums.length; i += 2) {
      x += +nums[i]; y += +nums[i + 1];
      pts.push([x, y]);
    }
    out.push(pts);
  }
  return out;
}
function densify(pts, maxStep = 1.5) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = dist(a, b);
    if (d > maxStep) {
      const n = Math.ceil(d / maxStep);
      for (let k = 1; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
    out.push(b);
  }
  return out;
}
const collides = (boxes, x, y, w, h) => boxes.some(([l, t, r, b]) => l < x + w && r > x - w && t < y + h && b > y - h);
const onSheet = (x, y) => x >= 38 && y >= 38 && x <= 1362 && y <= 922;
const cleared = (x, y) => !onSheet(x, y) || Math.hypot(x - inset.x, y - inset.y) < inset.r + 22 ||
  (x < 392 && y > 862) || Math.hypot(x - 581, y - 178) < 62 || Math.hypot(x - 1092, y - 533) < 12 ||
  (x > 1024 && y < 232) || (x > 1102 && y > 792);
const lines = (segments, tol) => segments.map(p => line(p, false, tol)).join("");

function margins(rows) {
  const [x, y, a, b] = frame;
  for (const edge of [rect(0, 0, 1400, y), rect(0, b, 1400, 960), rect(0, y, x, b), rect(a, y, 1400, b)])
    path(rows, "frame", edge, null, null, { fill: "paper" });
  for (const [i, sw] of [[0, 0.88], [5, 0.32], [24.5, 1.35], [27, 0.35]]) path(rows, "frame", rect(x - i, y - i, a + i, b + i), "ink", sw);
  const labels = [], ticks = [[], [], []];
  for (let j = -1010; j < -610; j++) {
    const u = main.at(j / 10, 0)[0];
    if (u < x || u > a) continue;
    const tier = j % 10 === 0 ? 2 : j % 5 === 0 ? 1 : 0;
    const len = [1.8, 3.2, 5][tier];
    for (const [v, sign] of [[y, -1], [b, 1]]) ticks[tier].push([[u, v], [u, v + sign * len]]);
    if (!(j % 50)) for (const v of [y - 10.9, b + 18]) labels.push([Math.abs(j / 10) + "°", u, v, 0]);
  }
  for (let j = 35; j < 300; j++) {
    const v = main.at(0, j / 10)[1];
    if (v < y || v > b) continue;
    const tier = j % 10 === 0 ? 2 : j % 5 === 0 ? 1 : 0;
    const len = [1.8, 3.2, 5][tier];
    for (const [u, sign] of [[x, -1], [a, 1]]) ticks[tier].push([[u, v], [u + sign * len, v]]);
    if (!(j % 50)) labels.push([j / 10 + "°", x - 10.9, v, -90], [j / 10 + "°", a + 10.9, v, 90]);
  }
  ticks.forEach((q, i) => path(rows, "frame", lines(q), "ink", [0.24, 0.42, 0.62][i]));
  for (const [s, u, v, angle] of labels) text(rows, "frame", s, u, v, 11.1, { rotate: angle });
}

function titleBlock(view, say) {
  const rows = [], mid = 1192, width = M.scale(main, 300, view.scale_units).width, left = mid - width / 2;
  text(rows, "title", say("name").toUpperCase(), mid, 76, 25, { maxZoom: 2.4, ls: 2.6, weight: 600 });
  text(rows, "title", say("name-end").toUpperCase(), mid, 103, 21, { maxZoom: 2.4, ls: 2.35 });
  text(rows, "key", say("book"), mid, 125, 14, { maxZoom: 2.4, italic: true });
  text(rows, "title", view.name.toUpperCase(), mid, 86, 17.4, { minZoom: 2.4, ls: 0.7, weight: 600 });
  text(rows, "key", say("meridian"), mid, 114, 13.8, { minZoom: 2.4, italic: true });
  path(rows, "frame", line([[mid - 78, 137], [mid + 78, 137]]), "faint", 0.45);
  text(rows, "scale", say("scale-caption"), mid, 155, 14, { ls: 0.45 });
  path(rows, "scale", rect(left, 167, left + width, 171), "ink", 0.7, { fill: "paper" });
  for (let j = 0; j < 6; j += 2) path(rows, "scale", rect(left + width * j / 6, 167, left + width * (j + 1) / 6, 171), null, null, { fill: "ink" });
  text(rows, "scale", view.scale_label + " · " + say("scale-metric"), mid, 190, 14.5);
  text(rows, "key", say("meridian"), mid, 208, 12.6, { maxZoom: 2.4, fill: "faint", italic: true });
  const scaleBar = [[left - 2, 166, left + width + 2, 172]];
  return { rows, scaleBar };
}

function key(rows, say) {
  const x = 1236;
  path(rows, "key", rect(1104, 794, 1365, 925), null, null, { fill: "paper", opacity: 1 });
  path(rows, "key", line([[1104, 925], [1104, 794], [1365, 794]]), "ink", 0.68);
  path(rows, "key", line([[1106.5, 925], [1106.5, 796.5], [1365, 796.5]]), "faint", 0.28);
  function sample(id, sx, sy, style, dash, { textFill = "ink", opacity, minZoom } = {}) {
    const [stroke, sw] = style;
    const opts = { ...(dash && { dash }), ...(opacity != null && { opacity }), ...(minZoom && { minZoom }) };
    path(rows, "key", id === "port-key" || id === "key-hint" ? circle(sx, sy - 4, id === "port-key" ? 1.85 : 4.2) : line([[sx - 10, sy - 4], [sx + 10, sy - 4]]),
      stroke, sw, { ...opts, ...(id === "port-key" && { fill: "ink" }) });
    text(rows, "key", say(id), sx + 15, sy, 11.6, { anchor: "start", fill: textFill, ...(minZoom && { minZoom }) });
  }
  sample("port-key", 1124, 815, ["ink", 0.72]);
  sample("key-hint", 1222, 815, ["rust", 0.90], [2.0, 2.4], { textFill: "rust" });
  sample("shelf-key", 1124, 831, ["blue", 0.52], [1.3, 1.3]);
  sample("reef-key", 1222, 831, ["ink", 0.78], [0.12, 1.55]);
  sample("road-key", 1124, 847, ["rust", 0.50], [4.5, 2.0], { minZoom: 2.4 });
  sample("depth-contours-key", 1222, 847, ["blue", 0.24], null, { opacity: 0.55, minZoom: 2.4 });
  const heightKey = say("height-key");
  text(rows, "key", heightKey, x, 865, 12.1, { maxZoom: 2.4 });
  text(rows, "key", heightKey.replace(/\s+on close view$/i, ""), x, 865, 12.1, { minZoom: 2.4 });
  text(rows, "key", say("depth-key"), x, 880, 12.1, { fill: "blue", italic: true });
  text(rows, "key", say("imprint"), x, 896, 12.1, { ls: 0.9 });
  text(rows, "key", say("survey-warning"), x, 911, 11.9, { italic: true, fill: "faint" });
}

function oceans(rows, say) {
  const { x, y, r } = inset;
  path(rows, "plan", circle(x, y, r + 3), "ink", 0.5, { fill: "paper" });
  path(rows, "plan", circle(x, y, r), "ink", 0.8, { fill: "water" });
  const meridians = times(12, i => times(37, j => [-180 + i * 30, -90 + j * 5]));
  const parallels = times(5, i => times(73, j => [-180 + j * 5, -60 + i * 30]));
  path(rows, "plan", lines(M.streams(globe, meridians.concat(parallels)), 0.34), "blue", 0.35, { opacity: 0.65 });
  const continents = M.shores(globe, BASE.globe, { smallest: 1.5 });
  path(rows, "plan", continents.map(p => line(p, true, 0.36)).join(""), "ink", 0.64, { fill: "land" });
  path(rows, "plan", circle(x, y, r), "ink", 0.88);
  text(rows, "title", say("globe").toUpperCase(), x, y + r + 20, 13.1, { ls: 2.6 });
  text(rows, "key", say("globe-key"), x, y + r + 36, 11.3, { italic: true });
}

// Thirty-two compass points as in the Faden chart. Draw through the water
// before printing the land, running continuously behind the title to the margins.
function points(rows, baseBreaks) {
  for (const [lon, lat, radius] of [[-85, 25, 18], [-70, 15, 2.5]]) {
    const [x, y] = main.at(lon, lat), rays = [];
    for (let i = 0; i < 32; i++) {
      if (!(i % 8)) continue; // already ruled by a meridian or a parallel
      const angle = i * Math.PI / 16, ray = [];
      for (let t = radius; t < 1550; t += 3) {
        const u = x + Math.sin(angle) * t, v = y - Math.cos(angle) * t;
        if (u < 35 || u > 1365 || v < 35 || v > 925) break;
        ray.push([u, v]);
      }
      rays.push(ray);
    }
    path(rows, "frame", fineLines(rays, baseBreaks, 0.3, 12), "ink", 0.22, { opacity: 0.21 });
    if (lon === -70) {
      path(rows, "frame", circle(x, y, radius), "ink", 0.35, { opacity: 0.45 });
    }
  }
}

function grid(rows, say, baseBreaks) {
  const style = { opacity: 0.38, dash: [6, 2, 0.5, 2] };
  const rule = (pts) => path(rows, "frame", fineLines([pts], baseBreaks, 0.25, 0), "faint", 0.30, style);
  for (let i = -100; i <= -65; i += 5) {
    const x = main.at(i, 0)[0];
    rule(times(891, j => [x, j + 35]));
  }
  for (let i = 5; i <= 25; i += 5) {
    const y = main.at(0, i)[1];
    rule(times(1331, j => [35 + j, y]));
  }
  const [x, y] = main.at(-85, 25);
  const on = (a, n) => [x + n * Math.sin(a), y - n * Math.cos(a)];
  for (let i = 0; i < 32; i++) {
    const a = i * Math.PI / 16, len = i % 4 === 0 ? 16 : i % 2 === 0 ? 12 : 10;
    path(rows, "frame", line([on(a, len), on(a, 18)]), "ink", i % 4 ? 0.45 : 0.92);
    if (!(i % 4)) path(rows, "frame", line([on(a, 19), on(a, i === 0 ? 27 : 48)]), "ink", 0.36);
  }
  path(rows, "frame", circle(x, y, 18), "ink", 0.62);
  path(rows, "frame", line([[x - 2, y + 4], [x, y - 16], [x + 2, y + 4]], true), "ink", 0.6, { fill: "ink" });
  text(rows, "key", say("north"), x, y - 30, 13, { weight: 600 });
}

// The ports use a point at the surveyed position. A place named out
// to sea keeps its foot on the same point, even when the type is reduced.
function letter(place, g, say, mask) {
  const marks = [], names = [];
  const name = id => g.byId.places.get(id).name;
  const sea = { fill: "blue", italic: true };
  function area(id, x, y, size, ls, rotate = 0, water = false, minZoom = 1, onLand = !water) {
    text(names, "place", name(id).toUpperCase(), x, y, size, {
      place: id, ls, rotate, ...(water ? sea : onLand ? { onLand: true } : {}), minZoom,
    });
  }
  area("gulf-of-mexico", 376, 176, 20, 5.8, -5, true);
  area("caribbean-sea", 898, 550, 23, 9.4, -5, true);
  area("pacific-ocean", 535, 812, 20, 5.2, 14, true);
  text(names, "place", say("chart-ne").toUpperCase(), 1192, 254, 17, { ...sea, ls: 5.3 });
  area("cuba", 793, 294, 13.2, 3.5, 24);
  area("jamaica", 843, 403, 13.6, 3, 3, false, 1, false);
  area("hispaniola", 1065, 408, 11.6, 1.8, 0);
  area("yucatan", 445, 368, 13.4, 3, -20);
  area("new-spain", 126, 423, 15, 5.4, 12);
  area("darien", 810, 752, 5.2, 1.0, 28, false, 2.4);

  // id, x and y of the text, point size, depth, and its treatment:
  // a port, an island, a conjectural site or an expanse of water.
  const labels = [
    ["havana", 654, 229, 15.2, 1, "port", "end"],
    ["our-lady-of-bethlehem", 694, 229, 13.4, 1, "hint", "start"],
    ["veracruz", 224, 378, 15.5, 1, "port", "start"],
    ["mexico-city", 99, 350, 14.5, 1, "port", "middle", true],
    ["gulf-of-campeche", 322, 354, 14.7, 1, "sea"],
    ["miami", 766, 147, 12.5, 1, "port", "start"],
    ["honduras-coast", 605, 481, 14.8, 1, "area"],
    ["pearl-islands", 658, 608, 14.4, 1, "isle", "start"],
    ["managua", 500, 625, 7, 2.4, "port", "end", true],
    ["puntarenas", 552, 718, 14.5, 1, "port", "end"],
    ["portobelo", 728, 710, 15.2, 1, "port", "end"],
    ["gulf-of-saint-blaise", 826, 706, 6.2, 2.4, "sea", "middle", false, 12],
    ["saint-blaise-islands", 814, 730, 3, 6, "hint", "start"],
    ["panama-city", 782, 797, 13.0, 1, "port", "middle"],
    ["santa-maria", 848, 800, 14.4, 1, "port", "start", true],
    ["rio-hato", 764, 826, 14.4, 1, "port", "end"],
    ["port-royal", 844, 456, 15.2, 1, "port", "end"],
    ["long-bay", 812, 440, 6.3, 2.4, "hint", "end"],
    ["morant-point", 872, 438, 3.4, 6, "isle", "start"],
    ["windward-passage", 952, 362, 6.3, 2.4, "sea", "middle", false, -38],
    ["tortuga", 988, 340, 14.8, 1, "isle", "end"],
    ["valentins-cave", 1045, 353, 14.5, 1, "hint", "start"],
    ["valentin-forest", 1018, 342, 6.8, 2.4, "hint", "start"],
    ["hispaniola-buccaneer-coast", 1037, 349, 3.5, 6, "hint", "start"],
    ["big-cayemite", 952, 381, 12.4, 1, "isle", "end"],
    ["gulf-of-gonave", 974, 392, 3.1, 6, "sea", "middle", false, -15],
    ["cow-island", 970, 438, 14.2, 1, "isle", "start"],
    ["san-domingo", 1094, 439, 14.8, 1, "port", "start"],
    ["fat-virgin-island", 1302, 386, 14.2, 1, "isle", "middle"],
    ["spanish-town-vg", 1280, 430, 6.8, 2.4, "port", "start"],
    ["vanderhorsts-plantation", 1292, 412, 3.0, 6, "hint", "start"],
    ["curacao", 1140, 625, 14.4, 1, "isle", "start"],
    ["gulf-of-venezuela", 1054, 658, 5.7, 2.4, "sea"],
    ["pigeon-island-fort", 1052, 676, 3, 6, "hint", "start", true],
    ["maracaibo-landing", 1018, 678, 5.2, 2.4, "hint", "end", true],
    ["maracaibo", 1021, 698, 14.6, 1, "port", "end", true],
    ["gibraltar", 1036, 751, 6.2, 2.4, "hint", "end", true],
    ["coruna", 268, 622, 12.4, 1, "port", "end"],
    ["callao", 140, 777, 12, 1, "port", "end"],
    ["strait-of-magellan", 179, 808, 12.5, 1, "isle", "end"],
    ["saddle-islands", 124, 704, 6.4, 2.4, "isle", "end"],
    ["atlantic-ocean", 243, 662, 7.2, 2.4, "sea"],
  ];
  // In crowded water, set the name again at each scale. A leader that
  // clears a bay in one impression may lie right over it in the next.
  const moved = {
    "havana": [[659, 232, "end"], [663, 237, "end"]],
    "long-bay": [null, [828, 440]],
    "our-lady-of-bethlehem": [[676, 229, "start", 7.0], [688, 236, "start"]],
    "veracruz": [[222, 379], [214, 380]],
    "miami": [[756, 148, "start", 6.4], [753, 149, "start", 4.2]],
    "windward-passage": [null, [951, 362, "middle", 4.2]],
    "callao": [[140, 782], [146, 774]],
    "portobelo": [[769, 713, "start", 7.4], [771, 718, "start"]],
    "gulf-of-saint-blaise": [null, [800, 704, "middle", 4.0]],
    "big-cayemite": [[948, 396, "end", 5.4], [952, 396, "end", 4.0]],
    "port-royal": [[854, 446, "end"], [860, 442, "end"]],
    "rio-hato": [[752, 796, "start"], [752, 779, "start"]],
    "panama-city": [[784, 783, "middle", 7.2], [786, 764, "start", 4.2]],
    "tortuga": [[988, 343, "end"], [989, 348, "end"]],
    "valentin-forest": [null, [1018, 342, "start"]],
    "valentins-cave": [[1043, 357, "start"], [1043, 355, "start"]],
    "pearl-islands": [[652, 616, "start"], [646, 623, "start"]],
    "mexico-city": [[114, 357], [101, 366]],
    "managua": [[500, 625], [509, 631]],
    "puntarenas": [[564, 722], [573, 720]],
    "honduras-coast": [[612, 488], [610, 478]],
    "gulf-of-campeche": [[320, 366], [320, 369]],
    "strait-of-magellan": [[173, 822], [176, 830]],
    "cow-island": [[975, 434, "start"], [973, 430, "start"]],
    "san-domingo": [[1094, 433, "start"], [1094, 426, "start"]],
    "fat-virgin-island": [[1296, 396, "start"], [1290, 401, "start", 3.6]],
    "spanish-town-vg": [[1280, 430, "start"], [1280, 427, "start", 3.3]],
    "curacao": [[1138, 626, "start"], [1136, 627, "start"]],
    "maracaibo-landing": [null, [1029, 676, "end", 3.2]],
    "maracaibo": [[1027, 696], [1030, 694]],
    "gibraltar": [null, [1038, 749, "end", 3.6]],
    "santa-maria": [[844, 792, "start"], [836, 792, "start"]],
  };
  for (const [id, sx, sy, initial, first, kind, align = "middle", onLand = false, rotate = 0] of labels) {
    const [px, py] = place[id], value = id === "spanish-town-vg" ? say("at-spanish-town") : name(id);
    for (const minZoom of [1, 2.4, 6]) {
      if (minZoom < first) continue;
      const opts = { minZoom, ...(minZoom < 6 && { maxZoom: minZoom === 1 ? 2.4 : 6 }) };
      const pen = kind === "hint" || kind === "area" ? "rust" : "ink";
      const pull = first === minZoom ? 1 : minZoom === 2.4 ? 0.72 : first === 2.4 ? 0.72 : 0.51;
      const [x, y, anchor = align, customSize] = (minZoom > 1 && moved[id]?.[minZoom === 6 ? 1 : 0]) ||
        [px + pull * (sx - px), py + pull * (sy - py)];
      const size = customSize ?? (first === minZoom ? initial : minZoom === 2.4 ? 8.2 : 4.2);
      const tight = minZoom === 6 && (id === "vanderhorsts-plantation" || id === "spanish-town-vg");
      const smallHint = minZoom === 1 && id === "our-lady-of-bethlehem";
      const r = tight ? (kind === "port" ? 0.14 : 0.36) :
        kind === "port" ? 1.85 / minZoom :
        smallHint ? 2.8 : minZoom === 1 ? 4.2 : minZoom === 2.4 ? 2.4 : 1.15;
      const [lx, ly] = minZoom === 6 && id === "fat-virgin-island" ? [1284.4, 408.8] : [px, py];
      if (anchor !== "middle" || kind === "port" || kind === "hint" || id === "fat-virgin-island") {
        const endX = x + ({ start: -3, end: 3, middle: 0 }[anchor]) / Math.sqrt(minZoom);
        const endY = anchor === "middle" ? (y > ly ? y - size : y + size * 0.24) : y - size * 0.28;
        const gap = dist([lx, ly], [endX, endY]);
        if (gap > 6 / minZoom) {
          const inset = kind === "hint" ? r / gap : 0;
          const startPt = [lx + (endX - lx) * inset, ly + (endY - ly) * inset];
          path(marks, "leader", line([startPt, [endX, endY]]), pen, round2(0.38 / Math.sqrt(minZoom)), opts);
        }
        mask.plot([[lx, ly], [endX, endY]]);
      }
      if (kind === "port" || kind === "hint") {
        const sw = kind === "port" ? (tight ? 0.16 : round2(0.80 / Math.sqrt(minZoom))) :
          tight ? 0.14 : minZoom === 1 ? (smallHint ? 0.78 : 0.85) : minZoom === 2.4 ? 0.46 : 0.24;
        const dash = kind === "hint" ?
          (tight ? [0.22, 0.30] : minZoom === 1 ? (smallHint ? [1.6, 1.9] : [2.0, 2.4]) : minZoom === 2.4 ? [1.05, 1.35] : [0.52, 0.72]) : null;
        const radDraw = tight || r < 1 ? r : round(r);
        if (kind === "hint" && minZoom >= 2.4) {
          path(marks, "place", circle(px, py, radDraw), "paper", round2(sw * 2.1), { ...opts, opacity: 0.88 });
        }
        path(marks, "place", circle(px, py, radDraw), pen, sw,
          { ...opts, ...(kind === "port" ? { fill: pen } : { dash }) });
      } else if (id === "saddle-islands") {
        path(marks, "place", circle(px, py, round2(1.75 / minZoom)), "ink", round2(0.65 / Math.sqrt(minZoom)),
          { ...opts, fill: "ink" });
      }
      text(names, "place", value, x, y, size, { ...opts, place: id, anchor, onLand, fill: pen,
        ...(rotate ? { rotate } : {}), ...(kind === "sea" ? sea : {}), ...(kind === "area" ? { italic: true } : {}), ...(kind === "port" ? { weight: 600 } : {}) });
    }
  }
  return [...marks, ...names];
}

// Keep a one-unit register of the actual ink. No depth figure masks a
// reef or crosses a shelf, name leader, graticule or coast.
function clearance() {
  const occupied = new Uint8Array(1400 * 960);
  function plot(points) {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], [u, v] = points[i], length = Math.ceil(Math.hypot(u - x, v - y));
      for (let k = 0; k < length; k++) occupied[1400 * Math.round(y + k * (v - y) / length) + Math.round(x + k * (u - x) / length)] = 1;
    }
  }
  function busy(x, y, w, h) {
    for (let j = Math.floor(y - h); j <= y + h; j++)
      for (let i = Math.floor(x - w); i <= x + w; i++) if (occupied[j * 1400 + i]) return true;
    return false;
  }
  return { plot, busy };
}

// A number denotes a grid node. Heights are measured in the same cells.
// Give the shore and the banks the denser scale of figures, and keep zoom-2.4
// land summits cumulative into zoom 6 so major peaks never vanish on close view.
function figures(rows, model, lettering, mask) {
  const boxes1 = lettering.slice();
  const boxes24 = lettering.slice();
  const boxes6 = lettering.slice();
  for (const [minZoom, pitch, size] of [[1, 108, 12.2], [2.4, 48, 5.7], [6, 17, 2.75]]) {
    const boxes = minZoom === 1 ? boxes1 : minZoom === 2.4 ? boxes24 : boxes6;
    const minHigh = minZoom === 6 ? 250 : 500;
    for (let j = 0; j < BASE.grid.height - pitch; j += pitch) {
      for (let i = 0; i < BASE.grid.width - pitch; i += pitch) {
        const skipAbyss = minZoom === 1 && ((Math.floor(i / pitch) + Math.floor(j / pitch)) % 2 === 1);
        let best = -Infinity, station;
        // Search land summits at step 1 so true peaks (Santa Marta, Pico Duarte, Blue Mountains) are caught.
        const step = minZoom === 1 ? 3 : 1;
        for (let a = 2; a < pitch - 1; a += step) for (let b = 2; b < pitch - 1; b += step) {
          const e = (i + a) * BASE.grid.step[0], s = (j + b) * BASE.grid.step[1];
          const height = model.height(e, s);
          if (minZoom > 1 && !height && ((a % 3) || (b % 3))) continue;
          const depth = height ? 0 : model.depth(e, s);
          if (height < minHigh && (depth < 10 || !depth)) continue;
          const [x, y] = project([e, s]);
          if (cleared(x, y) || x < 46 || x > 1354 || collides(boxes, x, y, size * 1.8, size)) continue;
          if (minZoom === 1 && (height || x < 375 && y > 543 || x > 990 && y < 223)) continue;
          if (skipAbyss && !height && depth > 2500) continue;
          if (mask.busy(x, y, (height ? 0.65 : 1.35) * size, (height ? 0.45 : 0.8) * size)) continue;
          const centerPen = Math.hypot(a - pitch / 2, b - pitch / 2) * 10;
          const score = height ? height + 500 :
            (depth <= 250 ? 340 - Math.abs(depth - 45) * 0.45 :
              depth <= 1000 ? 190 - (depth - 250) * 0.1 :
              85 - depth * 0.012) - centerPen;
          if (score > best) {
            best = score;
            station = [x, y, height, depth];
          }
        }
        if (!station) continue;
        const [x, y, high, deep] = station;
        if (minZoom === 6 && !high && deep > 900) continue;
        const n = Math.max(10, Math.round((high || deep) / 10) * 10);
        text(rows, high ? "index" : "sounding", String(n), x, y + size * 0.35, size,
          { minZoom, ...(minZoom < 6 && { maxZoom: minZoom === 1 ? 2.4 : 6 }),
            ...(high ? { onLand: true } : { italic: true, fill: "blue", opacity: 0.86 }) });
        boxes.push([x - size * 2, y - size, x + size * 2, y + size]);
        if (minZoom === 2.4 && high) {
          const s6 = 2.75;
          text(rows, "index", String(n), x, y + s6 * 0.35, s6, { minZoom: 6, onLand: true });
          boxes6.push([x - s6 * 2.2, y - s6 * 1.2, x + s6 * 2.2, y + s6 * 1.2]);
        }
      }
    }
  }
}

// Pack short parallel hachure strokes with drift-free relative moves to tenths.
function packStrokes(strokes) {
  let x = 0, y = 0, out = "";
  const fmt = v => String(round(v)).replace(/^(-?)0\./, "$1.");
  const pair = (a, b) => fmt(a) + (round(b) < 0 ? "" : " ") + fmt(b);
  for (let i = 0; i < strokes.length; i++) {
    const [sx, sy, ex, ey] = strokes[i];
    const mx = round(sx - x), my = round(sy - y);
    out += (i ? "m" : "M") + pair(mx, my) + "l" + pair(ex, ey);
    x = round(x + mx + ex);
    y = round(y + my + ey);
  }
  return out;
}

// Purpose-built ETOPO1 Dufour/Faden continuous regional hachures: 2-pass land-normalized
// smoothing preserves coastal escarpments on narrow islands, and dense slope-packed bands
// sculpt entire ranges without blank moats or crossings. Also emits interior shoal stipple.
function regionalHachures(surface, rivers, roadClearance, alwaysClear, zoom24Clear, zoom6Clear, water1, water24) {
  const W = 1331, H = 891, x0 = 35, y0 = 35;
  const raw = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    raw[j * W + i] = surface.height((x0 + i - origin[0]) / scale, (y0 + j - origin[1]) / scale);
  }
  const interior = new Uint8Array(W * H);
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const k = j * W + i;
    if (raw[k] > 0 && raw[k - 1] > 0 && raw[k + 1] > 0 && raw[k - W] > 0 && raw[k + W] > 0) interior[k] = 1;
  }
  const block = clearance();
  for (const r of rivers) block.plot(r);
  // Land-normalized binomial smoothing: never blend with 0 sea pixels!
  function smoothPass(src) {
    const tmp = new Float32Array(W * H), dst = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      if (raw[k] <= 0) continue;
      let s = 2 * src[k], w = 2;
      if (raw[k - 1] > 0) { s += src[k - 1]; w += 1; }
      if (raw[k + 1] > 0) { s += src[k + 1]; w += 1; }
      tmp[k] = s / w;
    }
    for (let j = 1; j < H - 1; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i;
      if (raw[k] <= 0) continue;
      let s = 2 * tmp[k], w = 2;
      if (raw[k - W] > 0) { s += tmp[k - W]; w += 1; }
      if (raw[k + W] > 0) { s += tmp[k + W]; w += 1; }
      dst[k] = s / w;
    }
    return dst;
  }
  let sm = raw;
  for (let p = 0; p < 2; p++) sm = smoothPass(sm);
  const zAt = (x, y) => {
    const u = x - x0, v = y - y0;
    if (u < 1 || v < 1 || u >= W - 2 || v >= H - 2) return 0;
    const i = Math.floor(u), j = Math.floor(v), k = j * W + i;
    const fx = u - i, fy = v - j;
    return (sm[k] * (1 - fx) + sm[k + 1] * fx) * (1 - fy) + (sm[k + W] * (1 - fx) + sm[k + W + 1] * fx) * fy;
  };
  const okLand = (x, y) => {
    const i = Math.round(x - x0), j = Math.round(y - y0);
    if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1 || !interior[j * W + i]) return false;
    if (block.busy(x, y, 0.9, 0.9)) return false;
    return !collides(alwaysClear, x, y, 0, 0) && !collides(roadClearance, x, y, 0, 0);
  };
  const rise = BASE.verticalPerUnit / scale;
  const grade = (x, y) => {
    const gx = (zAt(x - 1, y) - zAt(x + 1, y)) * 0.5;
    const gy = (zAt(x, y - 1) - zAt(x, y + 1)) * 0.5;
    const g = Math.hypot(gx, gy);
    return [gx / (g || 1), gy / (g || 1), g / rise];
  };
  const smField = field([x0, y0, x0 + W - 1, y0 + H - 1], 1.5, zAt);
  const primaryBands = [160, 520, 1020, 1740, 2700];
  const detailBands = [80, 240, 340, 440, 660, 820, 1180, 1380, 1560, 1980, 2240, 2480, 2980, 3300, 3680, 120, 390, 740, 920];
  const cell = 2.0; // 0.50u exclusion grid
  const wW = Math.ceil(W * cell), wH = Math.ceil(H * cell);
  const wet = new Uint8Array(wW * wH);
  const dry = (x, y) => {
    const ix = Math.round((x - x0) * cell), iy = Math.round((y - y0) * cell);
    return ix >= 1 && iy >= 1 && ix < wW - 1 && iy < wH - 1 && !wet[iy * wW + ix];
  };
  const markWet = (x, y) => {
    const ix = Math.round((x - x0) * cell), iy = Math.round((y - y0) * cell);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) wet[(iy + dj) * wW + (ix + di)] = 1;
  };
  const tiers = [
    { sw: 0.11, opacity: 0.26, sw6: 0.07, op6: 0.22 },
    { sw: 0.18, opacity: 0.46, sw6: 0.11, op6: 0.40 },
    { sw: 0.27, opacity: 0.68, sw6: 0.16, op6: 0.58 },
    { sw: 0.38, opacity: 0.84, sw6: 0.23, op6: 0.72 },
  ];
  const buckets = tiers.map(() => ({ z1: [], z12: [], z2: [], z6: [] }));
  for (const [isDetail, bandList] of [[false, primaryBands], [true, detailBands]]) {
    for (const z of bandList) {
      for (const run of smField.contours(z)) {
        let gap = 0.45;
        for (let i = 1; i < run.length; i++) {
          const a = run[i - 1], b = run[i], segL = dist(a, b);
          while (gap < segL) {
            const t = gap / segL;
            const cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
            const [dx, dy, steep] = grade(cx, cy);
            const se = (dx + dy) * Math.SQRT1_2;
            gap += isDetail ? (se > 0.2 ? 0.62 : se > -0.15 ? 0.88 : 1.32) : (se > 0.2 ? 1.85 : se > -0.15 ? 2.55 : 3.55);
            if (steep < (isDetail ? 0.014 : 0.022) || !okLand(cx, cy) || !dry(cx, cy)) continue;
            if (se < -0.22 && steep < 0.045) continue; // sunlit NW crests stay bright paper
            const reach = Math.min(3.8, 1.55 + steep * 15);
            const trace = (sign, maxSteps) => {
              const pts = [];
              let px = cx, py = cy, ux = dx, uy = dy;
              for (let s = 0; s < maxSteps; s++) {
                const nx = px + sign * ux * 0.45, ny = py + sign * uy * 0.45;
                if (!okLand(nx, ny) || !dry(nx, ny)) break;
                const [ndx, ndy, nst] = grade(nx, ny);
                if (nst < 0.011 || ndx * ux + ndy * uy < 0.90) break;
                pts.push([nx, ny]);
                px = nx; py = ny; ux = ndx; uy = ndy;
              }
              return pts;
            };
            const up = trace(-1, Math.round(reach * 0.95)).reverse();
            const dn = trace(1, Math.round(reach * 1.15));
            const pts = [...up, [cx, cy], ...dn];
            const p0 = pts[0], p1 = pts.at(-1);
            const sx = round(p0[0]), sy = round(p0[1]);
            const ex = round(p1[0] - sx), ey = round(p1[1] - sy);
            if (Math.hypot(ex, ey) < 0.95) continue;
            // Verify zero crossing on the exact rounded segment before committing.
            let clean = true;
            for (let k = 0; k <= 6; k++) {
              const px = sx + ex * k / 6, py = sy + ey * k / 6;
              if (!dry(px, py) || !okLand(px, py)) { clean = false; break; }
            }
            if (!clean) continue;
            for (let k = 0; k <= 6; k++) markWet(sx + ex * k / 6, sy + ey * k / 6);
            const stroke = [sx, sy, ex, ey];
            const tier = (se >= 0.25 && steep >= 0.052) || steep >= 0.098 ? 3 :
              (se >= 0.12 && steep >= 0.026) || steep >= 0.062 ? 2 :
              (se < -0.15 && steep < 0.060) ? 0 : 1;
            let hit24 = false, hit6 = false;
            for (let k = 0; k <= 6; k++) {
              const px = sx + ex * k / 6, py = sy + ey * k / 6;
              if (collides(zoom24Clear, px, py, 0, 0)) { hit24 = true; break; }
            }
            if (!hit24) {
              for (let k = 0; k <= 6; k++) {
                const px = sx + ex * k / 6, py = sy + ey * k / 6;
                if (collides(zoom6Clear, px, py, 0, 0)) { hit6 = true; break; }
              }
            }
            const bk = buckets[tier];
            if (isDetail) {
              if (!hit24) {
                bk.z2.push(stroke);
                if (!hit6) bk.z6.push(stroke);
              }
            } else {
              if (hit24) bk.z1.push(stroke);
              else {
                bk.z12.push(stroke);
                if (!hit6) bk.z6.push(stroke);
              }
            }
          }
          gap -= segL;
        }
      }
    }
  }
  const out = [];
  tiers.forEach(({ sw, opacity, sw6, op6 }, t) => {
    const bk = buckets[t];
    for (const [pick, selected, w, op] of [
      [{ maxZoom: 2.4 }, bk.z1, sw, opacity],
      [{ maxZoom: 6 }, bk.z12, sw, opacity],
      [{ minZoom: 2.4, maxZoom: 6 }, bk.z2, sw, opacity],
      [{ minZoom: 6 }, bk.z6, sw6, op6],
    ]) {
      if (selected.length) out.push({ role: "relief", stroke: "ink", d: packStrokes(selected), sw: w, opacity: op, ...pick });
    }
  });
  // Faden/Sayer interior shoal bank stipple: organic micro-dots across shallow
  // bank interiors (>= 2.6u offshore from every coast, never a linear shore reef).
  const offCoast = (x, y) => {
    const ci = Math.round(x - x0), cj = Math.round(y - y0);
    if (ci < 3 || cj < 3 || ci >= W - 3 || cj >= H - 3) return false;
    for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
      if (di * di + dj * dj <= 7 && raw[(cj + dj) * W + (ci + di)] > 0) return false;
    }
    return true;
  };
  const shoalDots = (step, clearBoxes) => {
    const dots = [];
    for (let gy = y0 + 4; gy < y0 + H - 4; gy += step) {
      const rowShift = (Math.round(gy / step) % 2) * step * 0.5;
      for (let gx = x0 + 4 + rowShift; gx < x0 + W - 4; gx += step) {
        const h1 = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
        const h2 = Math.sin(gx * 39.3468 + gy * 11.135) * 24634.6345;
        const jx = round(gx + ((h1 - Math.floor(h1)) - 0.5) * step * 0.55);
        const jy = round(gy + ((h2 - Math.floor(h2)) - 0.5) * step * 0.55);
        if (!offCoast(jx, jy) || cleared(jx, jy)) continue;
        const d = surface.depth((jx - origin[0]) / scale, (jy - origin[1]) / scale);
        if (!(d > 0 && d < 45)) continue;
        if (collides(clearBoxes, jx, jy, 1.5, 1.5)) continue;
        dots.push([jx, jy, 0.1, 0]);
      }
    }
    return dots;
  };
  const packDots = (pts) => {
    let x = 0, y = 0, out = "";
    const fmt = v => String(round(v)).replace(/^(-?)0\./, "$1.");
    const pair = (a, b) => fmt(a) + (round(b) < 0 ? "" : " ") + fmt(b);
    for (let i = 0; i < pts.length; i++) {
      const [sx, sy] = pts[i];
      const mx = round(sx - x), my = round(sy - y);
      out += (i ? "m" : "M") + pair(mx, my) + "h.1";
      x = round(x + mx + 0.1);
      y = round(y + my);
    }
    return out;
  };
  const stipple1 = shoalDots(7.2, water1);
  const stipple24 = shoalDots(2.8, water24);
  const stipple = [];
  if (stipple1.length) stipple.push({ role: "water", stroke: "blue", d: packDots(stipple1), sw: 0.36, opacity: 0.42, maxZoom: 2.4 });
  if (stipple24.length) {
    stipple.push({ role: "water", stroke: "blue", d: packDots(stipple24), sw: 0.34, opacity: 0.48, minZoom: 2.4, maxZoom: 6 });
    stipple.push({ role: "water", stroke: "blue", d: packDots(stipple24), sw: 0.19, opacity: 0.44, minZoom: 6 });
  }
  return { hachRows: out, stipple };
}

// Lift the fine pens over the letterer's work. Never lift the coast.
function fineLines(runs, lettering, tolerance, minLen = 0) {
  const pieces = [];
  const keep = (piece) => {
    if (piece.length <= 1) return;
    if (minLen > 0) {
      let len = 0;
      for (let i = 1; i < piece.length; i++) len += dist(piece[i - 1], piece[i]);
      if (len < minLen) return;
    }
    pieces.push(piece);
  };
  for (const run of runs) {
    let piece = [];
    for (const point of run) {
      if (!collides(lettering, ...point, 0, 0)) piece.push(point);
      else if (piece.length) {
        keep(piece);
        piece = [];
      }
    }
    keep(piece);
  }
  return lines(pieces, tolerance);
}

function survey(sheet, g, roads) {
  const { place, onBall } = positions(sheet);
  const { say } = sheetWords(g, sheet.sheet_id);
  const mask = clearance();
  const labels = letter(place, g, say, mask);
  const lettering = labels.filter(q => q.text).map(boxOf);
  const xy = rings => rings.map(p => p.map(project));
  const coast = xy(BASE.coast), lakes = xy(BASE.lakes), rivers = xy(BASE.rivers);
  const keyRect = [1104, 794, 1365, 925];
  const reserve = [keyRect, [1024, 31, 1369, 232]];
  // Keep contour and spot-height figures clear of both roads.
  const routes = roads(place);
  const roadClearance = [];
  for (const { points } of routes) for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1], [u, v] = points[i];
    const steps = Math.max(1, Math.ceil(dist(points[i - 1], points[i]) / 3));
    for (let k = 0; k <= steps; k++) {
      const a = x + (u - x) * k / steps, b = y + (v - y) * k / steps;
      roadClearance.push([a - 4, b - 4, a + 4, b + 4]);
    }
  }
  const surface = relief(BASE, { project, reserve, lettering: lettering.concat(roadClearance) });
  lettering.push(...reserve);
  const sea = field([0, 0, 1400, 960], 1.4, (x, y) =>
    x < 3 || x > 1397 || y < 3 || y > 957 ? 0 : surface.depth((x - origin[0]) / scale, (y - origin[1]) / scale) || 0);
  const rows = [];
  const rings = (polygons, tol) => polygons.map(p => line(p, true, tol)).join("");
  path(rows, "water", rect(0, 0, 1400, 960), null, null, { fill: "water" });
  const title = titleBlock(sheet, say);
  const seaTitleIds = new Set(["gulf-of-mexico", "caribbean-sea", "pacific-ocean"]);
  const globeCaption = [inset.x - 105, inset.y + inset.r + 2, inset.x + 105, inset.y + inset.r + 48];
  const oceanBreaks = [
    keyRect,
    ...title.scaleBar,
    [inset.x - inset.r - 4, inset.y - inset.r - 4, inset.x + inset.r + 4, inset.y + inset.r + 4],
    globeCaption,
    [562, 159, 600, 197], [571, 134, 591, 156], [1089, 530, 1095, 536],
    ...labels.filter(q => q.text && (seaTitleIds.has(q.place) || q.text === say("chart-ne").toUpperCase())).flatMap(q => labelBoxes(q, 2.5)),
  ];
  const waterBase = [...reserve, globeCaption, [inset.x - inset.r - 4, inset.y - inset.r - 4, inset.x + inset.r + 4, inset.y + inset.r + 4]];
  const water1 = labels.filter(q => q.text && !q.onLand && (!q.minZoom || q.minZoom <= 1)).flatMap(q => labelBoxes(q, 2.5)).concat(waterBase);
  const water24 = labels.filter(q => q.text && !q.onLand && (!q.minZoom || q.minZoom <= 2.4)).flatMap(q => labelBoxes(q, 2)).concat(waterBase);
  const water6 = labels.filter(q => q.text && !q.onLand && !q.maxZoom).flatMap(q => labelBoxes(q, 1.5)).concat(waterBase);
  const offGlobeCap = (poly) => !poly.some(p => collides([globeCaption], ...p, 0, 0));
  // Subtle stepped 40 m shallow-bank tint (no dots: dotted lines stay 100% exclusive to coral reefs).
  const bank40 = sea.contours(40).filter(offGlobeCap);
  path(rows, "water", rings(bank40.filter(p => p.length >= 6), 1.8), null, null, { fill: "deep", opacity: 0.20, maxZoom: 2.4 });
  path(rows, "water", rings(bank40, 0.70), null, null, { fill: "deep", opacity: 0.20, minZoom: 2.4 });
  for (const depth of [200, 3000]) {
    const runs = sea.contours(depth).filter(offGlobeCap);
    if (depth === 200) {
      runs.forEach(mask.plot);
      path(rows, "water", rings(runs, 0.45), null, null, { fill: "deep", opacity: 0.56, maxZoom: 2.4 });
      path(rows, "water", fineLines(runs, water1, 0.45), "blue", 0.52, { dash: [1.3, 1.3], opacity: 0.78, maxZoom: 2.4 });
      path(rows, "water", rings(runs, 0.18), null, null, { fill: "deep", opacity: 0.42, minZoom: 2.4 });
      path(rows, "water", fineLines(runs, water24, 0.14), "blue", 0.42, { dash: [1.0, 1.0], opacity: 0.85, minZoom: 2.4, maxZoom: 6 });
      path(rows, "water", fineLines(runs, water6, 0.08), "blue", 0.24, { dash: [0.7, 0.7], opacity: 0.88, minZoom: 6 });
    } else {
      path(rows, "water", rings(runs.filter(p => p.length >= 6), 1.9), null, null, { fill: "deep", opacity: 0.26, maxZoom: 2.4 });
      path(rows, "water", rings(runs, 0.85), null, null, { fill: "deep", opacity: 0.26, minZoom: 2.4 });
    }
  }
  for (const depth of [1000, 2000, 4000, 5000]) {
    const runs = sea.contours(depth);
    runs.forEach(mask.plot);
    path(rows, "water", fineLines(runs, water24, 0.24), "blue", 0.19, { opacity: 0.4, minZoom: 2.4 });
  }
  const beforeCoast = rows.length;
  for (const [tol, sw, opts] of [[0.37, 0.44, { maxZoom: 6 }], [0, 0.20, { minZoom: 6 }]]) {
    path(rows, "ground", rings(coast, tol), "ink", sw, { ...opts, fill: "land" });
    path(rows, "water", rings(lakes, tol), "blue", round2(sw * 0.75), { ...opts, fill: "water" });
  }
  // Place soundings and spot heights before finalizing contours and hachures
  // so every regional title, land label and elevation/depth numeral knocks out fine work.
  for (const item of [...coast, ...lakes, ...rivers, ...xy(BASE.reefs), ...routes.map(r => r.points)]) mask.plot(item);
  for (let i = -100; i <= -65; i += 5) mask.plot([main.at(i, 3), main.at(i, 30)]);
  for (let i = 5; i <= 25; i += 5) mask.plot([main.at(-102, i), main.at(-61, i)]);
  const figRows = [];
  figures(figRows, surface, lettering.concat(roadClearance, surface.rows.filter(q => q.text).flatMap(q => labelBoxes({ ...q, rotate: 0, size: 5.0 }, 2.5))), mask);
  const contourIndexBoxes = surface.rows.filter(q => q.text && q.role === "index").flatMap(q => labelBoxes({ ...q, rotate: 0, size: 5.0 }, 3.2));
  const alwaysClear = [
    ...reserve,
    ...labels.filter(q => q.text && q.fill !== "blue" && (!q.minZoom || q.minZoom <= 1)).flatMap(q => labelBoxes(q, 3.2)),
  ];
  const spot24 = [
    ...labels.filter(q => q.text && q.fill !== "blue" && q.minZoom === 2.4).flatMap(q => labelBoxes(q, 2.8)),
    ...figRows.filter(q => q.role === "index" && q.minZoom === 2.4).flatMap(q => labelBoxes(q, 3.8)),
  ];
  const spot6 = [
    ...labels.filter(q => q.text && q.fill !== "blue" && q.minZoom === 6).flatMap(q => labelBoxes(q, 2.2)),
    ...figRows.filter(q => q.role === "index" && q.minZoom === 6).flatMap(q => labelBoxes(q, 2.5)),
  ];
  const zoom24Clear = spot24.concat(contourIndexBoxes);
  const zoom6Clear = spot6.concat(contourIndexBoxes);
  const contourClear24 = alwaysClear.concat(spot24);
  const contourClear6 = alwaysClear.concat(spot6);
  // Purpose-built continuous regional Dufour/Faden hachures + interior bank stipple.
  const stippleClear1 = water1.concat(figRows.filter(q => q.role === "sounding" && (!q.minZoom || q.minZoom <= 1)).flatMap(q => labelBoxes(q, 2.5)));
  const stippleClear24 = water24.concat(figRows.filter(q => q.role === "sounding" && q.minZoom === 2.4).flatMap(q => labelBoxes(q, 2.0)));
  const { hachRows, stipple } = regionalHachures(surface, rivers, roadClearance, alwaysClear, zoom24Clear, zoom6Clear, stippleClear1, stippleClear24);
  const indexLabels = [];
  for (const row of surface.rows) {
    if (row.role === "water" || row.role === "relief") continue;
    if ((row.role === "contour" || row.role === "index") && !row.text && row.d) {
      const subpaths = decodeSubpaths(row.d);
      const untouched = [], shared = [], touched = [];
      for (const pts of subpaths) {
        const dense = densify(pts, 1.5);
        const h24 = dense.some(p => collides(spot24, p[0], p[1], 0, 0));
        const h6 = dense.some(p => collides(spot6, p[0], p[1], 0, 0));
        if (h24 || h6) touched.push(dense);
        else if (dense.some(p => collides(alwaysClear, p[0], p[1], 0, 0))) shared.push(dense);
        else untouched.push(pts);
      }
      const dSame = (untouched.length ? lines(untouched, 0) : "") + (shared.length ? fineLines(shared, alwaysClear, 0.20) : "");
      if (dSame) rows.push({ ...row, d: dSame });
      if (touched.length) {
        const d24 = fineLines(touched, contourClear24, 0.20);
        const d6 = fineLines(touched, contourClear6, 0.18);
        if (d24) rows.push({ ...row, d: d24, minZoom: 2.4, maxZoom: 6 });
        if (d6) rows.push({ ...row, d: d6, minZoom: 6 });
      }
      continue;
    }
    if (row.text && row.role === "index") {
      indexLabels.push(row);
      rows.push({ ...row, onLand: true, rotate: 0, italic: false, fill: "ochre", weight: 400, size: 5.0, maxZoom: 6 });
      rows.push({ ...row, onLand: true, rotate: 0, italic: false, fill: "ochre", weight: 400, size: 3.4, minZoom: 6 });
    } else rows.push(row);
  }
  // At 6x, tighten the contour break around each level upright 2500 index numeral so
  // its 2500 m contour hugs the 3.4 pt text instead of leaving a 2.4x-sized void.
  if (indexLabels.length) {
    let cl = Infinity, ct = Infinity;
    for (const ring of coast) for (const [x, y] of ring) { if (x < cl) cl = x; if (y < ct) ct = y; }
    const bx0 = cl - 3, by0 = ct - 3, step = 0.95;
    const patchIdx = [], patchNorm = [];
    for (const lbl of indexLabels) {
      const angle = rad(lbl.rotate || 0);
      const cx = lbl.x + 2 * Math.sin(angle), cy = lbl.y - 2 * Math.cos(angle);
      const half = 6.4 * lbl.text.length * 0.31 + 1.4;
      const lx = bx0 + Math.floor((cx - half - 3 - bx0) / step) * step;
      const ty = by0 + Math.floor((cy - 8 - by0) / step) * step;
      const rx = bx0 + Math.ceil((cx + half + 3 - bx0) / step) * step;
      const by = by0 + Math.ceil((cy + 8 - by0) / step) * step;
      const patch = field([lx, ty, rx, by], step, (x, y) => surface.height((x - origin[0]) / scale, (y - origin[1]) / scale));
      const tight = contourClear6.concat(labelBoxes({ ...lbl, rotate: 0, size: 3.4 }, 1.2));
      const inHole = ([x, y]) => x >= cx - half - 1.2 && x <= cx + half + 1.2 && y >= cy - 6.2 && y <= cy + 6.2;
      for (let z = BASE.interval; z <= 4500; z += BASE.interval) {
        const isIdx = z % (BASE.interval * 5) === 0;
        for (const run of patch.contours(z)) {
          const dense = densify(run, 1.0);
          let piece = [];
          for (const p of dense) {
            if (inHole(p) && !collides(tight, p[0], p[1], 0, 0)) piece.push(p);
            else if (piece.length) {
              if (piece.length > 1) (isIdx ? patchIdx : patchNorm).push(piece);
              piece = [];
            }
          }
          if (piece.length > 1) (isIdx ? patchIdx : patchNorm).push(piece);
        }
      }
    }
    if (patchNorm.length) path(rows, "contour", lines(patchNorm, 0.12), "ochre", 0.18, { opacity: 0.42, minZoom: 6 });
    if (patchIdx.length) path(rows, "index", lines(patchIdx, 0.12), "ochre", 0.36, { opacity: 0.73, minZoom: 6 });
  }
  rows.push(...hachRows);
  // Draw rivers finer than coastlines, excluding any stream entering the SE key panel
  // so no river is amputated mid-stream by the legend box.
  const keyMargin = [1098, 788, 1369, 929];
  const riverClip = labels.filter(q => q.place === "santa-maria" && q.text).flatMap(q => labelBoxes(q, 3));
  const cleanRivers = rivers
    .filter(pts => !pts.some(p => collides([keyMargin], ...p, 0, 0)))
    .flatMap(pts => {
      const pieces = [];
      let cur = [];
      for (const pt of pts) {
        if (!collides(riverClip, ...pt, 0, 0)) cur.push(pt);
        else if (cur.length) {
          if (cur.length > 1) pieces.push(cur);
          cur = [];
        }
      }
      if (cur.length > 1) pieces.push(cur);
      return pieces;
    });
  for (let i = 0; i < 5; i++) {
    const segs = [];
    for (const pts of cleanRivers) {
      const a = Math.floor((pts.length - 1) * i / 5);
      const b = Math.floor((pts.length - 1) * (i + 1) / 5);
      if (b > a) segs.push(pts.slice(a, b + 1));
    }
    path(rows, "water", lines(segs, 0.45), "blue", round2(0.15 + i * 0.0625), { opacity: 0.72, maxZoom: 6 });
    path(rows, "water", lines(segs, 0.08), "blue", round2(0.10 + i * 0.04), { opacity: 0.72, minZoom: 6 });
  }
  path(rows, "water", lines(xy(BASE.reefs), 0.2), "ink", 0.78, { dash: [0.12, 1.55], maxZoom: 6 });
  path(rows, "water", lines(xy(BASE.reefs)), "ink", 0.36, { dash: [0.08, 0.85], minZoom: 6 });
  for (const route of routes) {
    path(rows, "plan", line(route.points), "rust", 0.50, { dash: [4.5, 2.0], minZoom: route.minZoom, maxZoom: 6 });
    path(rows, "plan", line(route.points), "rust", 0.24, { dash: [2.2, 1.0], minZoom: 6 });
  }
  grid(rows, say, oceanBreaks);
  rows.push(...figRows);
  // Rule unbroken whisper-fine compass rays and interior shoal stipple behind the coast.
  const compass = [];
  points(compass, oceanBreaks);
  rows.splice(beforeCoast, 0, ...stipple, ...compass);
  oceans(rows, say);
  rows.push(...labels);
  key(rows, say);
  margins(rows);
  rows.push(...title.rows);
  const rounded = arr => arr.map(p => p.map(q => q.map(round)));
  return { rows, place, onBall, measuredRelief: { base: "caribbean", origin, scale },
    scale: M.scale(main, 300, sheet.scale_units),
    land: { coast: rounded(coast), lakes: rounded(lakes), rivers: rounded(rivers), ridges: [], roads: routes } };
}
module.exports = { main, globe, survey };
