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
  (x < 392 && y > 862) || Math.hypot(x - 581, y - 178) < 62 || Math.hypot(x - 1092, y - 533) < 42 ||
  (x > 1024 && y < 232) || (x > 1083 && y > 781);
const lines = (segments, tol) => segments.map(p => line(p, false, tol)).join("");

function margins(rows, view, say) {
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

  const mid = 1192, width = M.scale(main, 300, view.scale_units).width;
  text(rows, "title", say("name").toUpperCase(), mid, 76, 25, { maxZoom: 2.4, ls: 2.6, weight: 600 });
  text(rows, "title", say("name-end").toUpperCase(), mid, 103, 21, { maxZoom: 2.4, ls: 2.35 });
  text(rows, "key", say("book"), mid, 125, 14, { maxZoom: 2.4, italic: true });
  text(rows, "title", view.name.toUpperCase(), mid, 86, 17.4, { minZoom: 2.4, ls: 0.7, weight: 600 });
  text(rows, "key", say("meridian"), mid, 114, 13.8, { minZoom: 2.4, italic: true });
  path(rows, "frame", line([[mid-78, 137], [mid+78, 137]]), "faint", 0.45);
  text(rows, "scale", say("scale-caption"), mid, 155, 14, { ls: 0.45 });
  const left = mid - width / 2;
  path(rows, "scale", rect(left, 167, left + width, 171), "ink", 0.7, { fill: "paper" });
  for (let j = 0; j < 6; j += 2) path(rows, "scale", rect(left + width * j / 6, 167, left + width * (j + 1) / 6, 171), null, null, { fill: "ink" });
  text(rows, "scale", view.scale_label + " · " + say("scale-metric"), mid, 190, 14.5);
  text(rows, "key", say("meridian"), mid, 208, 12.6, { maxZoom: 2.4, fill: "faint", italic: true });
}

function key(rows, say) {
  const x = 1220;
  path(rows, "key", rect(1089, 782, 1358, 917), null, null, { fill: "land", opacity: 1 });
  path(rows, "key", line([[1096, 788], [1344, 788]]) + line([[1096, 909], [1344, 909]]), "faint", 0.56);
  function sample(id, x, y, style, dash) {
    const [stroke, sw] = style;
    path(rows, "key", id === "port-key" || id === "key-hint" ? circle(x, y - 4, id === "port-key" ? 2.4 : 4.5) : line([[x - 11, y - 4], [x + 11, y - 4]]),
      stroke, sw, { ...(dash && { dash }), ...(id === "port-key" && { fill: "ink" }) });
    text(rows, "key", say(id), x + 16, y, 12, { anchor: "start" });
  }
  sample("port-key", 1112, 812, ["ink", 0.8]);
  sample("key-hint", 1219, 812, ["rust", 1.05], [2.6, 1.9]);
  sample("shelf-key", 1112, 831, ["blue", 0.72], [2.6, 1.4]);
  sample("reef-key", 1219, 831, ["ink", 1.15], [0.15, 1.95]);
  path(rows, "key", line([[1271, 827], [1293, 827]]), "rust", 0.63, { dash: [2.6, 1.2], minZoom: 2.4 });
  text(rows, "key", say("road-key"), 1299, 831, 12, { anchor: "start", minZoom: 2.4 });
  text(rows, "key", say("height-key"), x, 852, 12.7);
  text(rows, "key", say("depth-key"), x, 868, 12.7, { fill: "blue", italic: true });
  text(rows, "key", say("imprint"), x, 885, 12.6, { ls: 1 });
  text(rows, "key", say("survey-warning"), x, 901, 12.5, { italic: true, fill: "faint" });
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
// before printing the land, lifting the ruling pen at each name.
function points(rows, lettering) {
  for (const [lon, lat, radius] of [[-85, 25, 18], [-70, 15, 11]]) {
    const [x, y] = main.at(lon, lat), runs = [];
    for (let i = 0; i < 32; i++) {
      if (!(i % 8)) continue; // already ruled by a meridian or a parallel
      const angle = i * Math.PI / 16, ray = [];
      for (let t = radius; t < 1550; t += 3) {
        const u = x + Math.sin(angle) * t, v = y - Math.cos(angle) * t;
        if (u < 35 || u > 1365 || v < 35 || v > 925 || (u > 1024 && v < 232)) break;
        ray.push([u, v]);
      }
      runs.push(ray);
    }
    path(rows, "frame", fineLines(runs, lettering, 0.3, 22), "ink", 0.24, { opacity: 0.27 });
    if (lon === -70) {
      path(rows, "frame", circle(x, y, radius), "ink", 0.54);
      path(rows, "frame", line([[x - 1.6, y + 3], [x, y - 9], [x + 1.6, y + 3]], true), "ink", 0.6, { fill: "ink" });
    }
  }
}

function grid(rows, say, lettering) {
  for (let i = -100; i <= -65; i += 5) {
    const x = main.at(i, 0)[0];
    path(rows, "frame", fineLines([times(891, j => [x, j + 35]).filter(([, y]) => i < -70 || y >= 232)], lettering, 0.25, 22), "faint", 0.34, { opacity: 0.48, dash: [6, 2, 0.5, 2] });
  }
  for (let i = 5; i <= 25; i += 5) {
    const y = main.at(0, i)[1];
    path(rows, "frame", fineLines([times(i === 25 ? 976 : 1331, j => [35 + j, y])], lettering, 0.25, 22), "faint", 0.34, { opacity: 0.48, dash: [6, 2, 0.5, 2] });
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
  function area(id, x, y, size, ls, rotate = 0, water = false, minZoom = 1) {
    text(names, "place", name(id).toUpperCase(), x, y, size, {
      place: id, ls, rotate, ...(water ? sea : { onLand: true }), minZoom,
    });
  }
  area("gulf-of-mexico", 376, 176, 20, 5.8, -5, true);
  area("caribbean-sea", 919, 550, 23, 9.9, -5, true);
  area("pacific-ocean", 535, 812, 20, 5.2, 14, true);
  text(names, "place", say("chart-ne").toUpperCase(), 1192, 254, 17, { ...sea, ls: 5.3 });
  area("cuba", 793, 294, 13.2, 3.5, 24);
  area("jamaica", 843, 397, 13.6, 3, 3);
  area("hispaniola", 1061, 398, 12.2, 1.8, 0);
  area("yucatan", 445, 368, 13.4, 3, -20);
  area("new-spain", 126, 423, 15, 5.4, 12);
  area("darien", 815, 751, 6.3, 1.55, 25, false, 2.4);

  // id, x and y of the text, point size, depth, and its treatment:
  // a port, an island, a conjectural site or an expanse of water.
  const labels = [
    ["havana", 630, 211, 16, 1, "port", "end"],
    ["our-lady-of-bethlehem", 700, 336, 14.7, 1, "hint", "middle"],
    ["veracruz", 228, 379, 16, 1, "port", "start"],
    ["mexico-city", 99, 350, 14.5, 1, "port", "middle", true],
    ["gulf-of-campeche", 322, 354, 14.7, 1, "sea"],
    ["miami", 760, 147, 12.5, 1, "port", "start"],
    ["honduras-coast", 605, 481, 14.8, 1, "area"],
    ["pearl-islands", 688, 586, 14.5, 1, "isle", "start"],
    ["managua", 500, 625, 7, 2.4, "port", "end", true],
    ["puntarenas", 529, 716, 14.8, 1, "port", "end"],
    ["portobelo", 746, 652, 16.1, 1, "port", "end"],
    ["gulf-of-saint-blaise", 802, 718, 6.2, 2.4, "sea", "middle", false, 12],
    ["saint-blaise-islands", 810, 717, 3, 6, "hint", "start"],
    ["panama-city", 756, 838, 15, 1, "port", "end"],
    ["santa-maria", 863, 812, 14.6, 1, "port", "start", true],
    ["rio-hato", 673, 800, 14.6, 1, "port", "end"],
    ["port-royal", 832, 482, 16.1, 1, "port", "end"],
    ["long-bay", 812, 440, 6.3, 2.4, "hint", "end"],
    ["morant-point", 872, 438, 3.4, 6, "isle", "start"],
    ["windward-passage", 952, 362, 6.3, 2.4, "sea", "middle", false, -38],
    ["tortuga", 1019, 342, 15.4, 1, "isle", "start"],
    ["valentins-cave", 1126, 368, 14.9, 1, "hint", "start"],
    ["valentin-forest", 1047, 319, 6.8, 2.4, "hint", "start"],
    ["hispaniola-buccaneer-coast", 1048, 342, 3.5, 6, "hint", "start"],
    ["big-cayemite", 950, 378, 11.2, 1, "isle", "end"],
    ["gulf-of-gonave", 974, 392, 3.1, 6, "sea", "middle", false, -15],
    ["cow-island", 967, 470, 14.6, 1, "isle", "end"],
    ["san-domingo", 1098, 465, 15, 1, "port", "start"],
    ["fat-virgin-island", 1335, 341, 14.6, 1, "isle", "end"],
    ["spanish-town-vg", 1302, 428, 6.8, 2.4, "port", "start"],
    ["vanderhorsts-plantation", 1300, 415, 3.1, 6, "hint", "start"],
    ["curacao", 1154, 624, 14.5, 1, "isle", "start"],
    ["gulf-of-venezuela", 1054, 658, 5.7, 2.4, "sea"],
    ["pigeon-island-fort", 1058, 674, 3, 6, "hint", "start", true],
    ["maracaibo-landing", 1018, 678, 5.2, 2.4, "hint", "end", true],
    ["maracaibo", 1014, 706, 14.9, 1, "port", "end", true],
    ["gibraltar", 1036, 753, 6.2, 2.4, "hint", "end", true],
    ["coruna", 268, 622, 12.4, 1, "port", "end"],
    ["callao", 140, 777, 12, 1, "port", "end"],
    ["strait-of-magellan", 187, 811, 12.5, 1, "isle", "end"],
    ["saddle-islands", 124, 704, 6.4, 2.4, "isle", "end"],
    ["atlantic-ocean", 261, 662, 7.2, 2.4, "sea"],
  ];
  // In crowded water, set the name again at each scale. A leader that
  // clears a bay in one impression may lie right over it in the next.
  const moved = {
    "havana": [[658, 215], [663, 228]],
    "long-bay": [null, [828, 440]],
    "our-lady-of-bethlehem": [[695, 315, "middle"], [676, 280, "middle"]],
    "veracruz": [[229, 378], [216, 379]],
    "miami": [[756, 148, "start", 6.4], [753, 149, "start", 4.2]],
    "windward-passage": [null, [951, 362, "middle", 4.2]],
    "callao": [[140, 782], [146, 774]],
    "gulf-of-saint-blaise": [null, [796, 719, "middle", 4.0]],
    "big-cayemite": [[948, 396, "end", 5.4], [952, 396, "end", 4.0]],
    "port-royal": [[861, 473], [868, 448, "start"]],
    "rio-hato": [[710, 820], [756, 779, "start"]],
    "panama-city": [[754, 822], [758, 796]],
    "tortuga": [[986, 330, "end"], [992, 341, "end"]],
    "valentin-forest": [null, [1010, 329, "end"]],
    "valentins-cave": [[1113, 367], [1080, 358]],
    "pearl-islands": [[677, 602], [662, 615]],
    "mexico-city": [[114, 357], [101, 366]],
    "managua": [[500, 625], [509, 631]],
    "puntarenas": [[546, 728], [556, 718]],
    "honduras-coast": [[617, 468], [610, 478]],
    "gulf-of-campeche": [[320, 366], [320, 369]],
    "strait-of-magellan": [[180, 822], [184, 830]],
    "fat-virgin-island": [null, [1296, 394, "start"]],
    "spanish-town-vg": [[1300, 437], [1275, 428, "end"]],
    "curacao": [null, [1143, 620]],
    "maracaibo-landing": [null, [1029, 676, "end", 3.2]],
    "maracaibo": [[1028, 702], [1030, 697]],
    "gibraltar": [null, [1038, 750, "end", 3.6]],
    "santa-maria": [[867, 798], [854, 791]],
  };
  for (const [id, sx, sy, initial, first, kind, align = "middle", onLand = false, rotate = 0] of labels) {
    const [px, py] = place[id], value = id === "spanish-town-vg" ? say("at-spanish-town") : name(id);
    for (const minZoom of [1, 2.4, 6]) {
      if (minZoom < first) continue;
      const opts = { minZoom, ...(minZoom < 6 && { maxZoom: minZoom === 1 ? 2.4 : 6 }) };
      const pen = kind === "hint" ? "rust" : "ink";
      const pull = first === minZoom ? 1 : minZoom === 2.4 ? 0.72 : first === 2.4 ? 0.72 : 0.51;
      const [x, y, anchor = align, customSize] = (minZoom > 1 && moved[id]?.[minZoom === 6 ? 1 : 0]) ||
        [px + pull * (sx - px), py + pull * (sy - py)];
      const size = customSize ?? (first === minZoom ? initial : minZoom === 2.4 ? 8.2 : 4.2);
      const tight = minZoom === 6 && (id === "vanderhorsts-plantation" || id === "spanish-town-vg");
      const smallHint = minZoom === 1 && id === "our-lady-of-bethlehem";
      const r = tight ? (kind === "port" ? 0.14 : 0.24) : smallHint ? 2.8 : (kind === "port" ? 2.36 : 4.3) / minZoom;
      const [lx, ly] = minZoom === 6 && id === "fat-virgin-island" ? [1284.4, 408.8] : [px, py];
      if (anchor !== "middle" || kind === "port" || kind === "hint") {
        const endX = x + ({ start: -3, end: 3, middle: 0 }[anchor]) / Math.sqrt(minZoom);
        const endY = anchor === "middle" ? (y > ly ? y - size : y + size * 0.24) : y - size * 0.28;
        const gap = dist([lx, ly], [endX, endY]);
        if (gap > 6 / minZoom) {
          const inset = kind === "hint" ? r / gap : 0;
          const startPt = [lx + (endX - lx) * inset, ly + (endY - ly) * inset];
          path(marks, "leader", line([startPt, [endX, endY]]), pen, 0.58 / Math.sqrt(minZoom), opts);
        }
        mask.plot([[lx, ly], [endX, endY]]);
      }
      if (kind === "port" || kind === "hint") {
        const sw = tight ? (kind === "port" ? 0.16 : 0.20) : 0.92 / Math.sqrt(minZoom);
        const dash = tight ? [0.22, 0.16] : smallHint ? [2.0, 1.5] : [2.3 / minZoom, 1.7 / minZoom];
        path(marks, "place", circle(px, py, tight ? r : round(r)), pen, sw,
          { ...opts, ...(kind === "port" ? { fill: pen } : { dash }) });
      }
      text(names, "place", value, x, y, size, { ...opts, place: id, anchor, onLand, fill: pen,
        ...(rotate ? { rotate } : {}), ...(kind === "sea" ? sea : {}), ...(kind === "port" ? { weight: 600 } : {}) });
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
// Give the shore and the banks the denser scale of figures.
function figures(rows, model, lettering, mask) {
  const boxes = lettering.slice();
  for (const [minZoom, pitch, size] of [[1, 121, 12.4], [2.4, 52, 5.7], [6, 19, 2.75]]) {
    for (let j = 0; j < BASE.grid.height - pitch; j += pitch) {
      for (let i = 0; i < BASE.grid.width - pitch; i += pitch) {
        let best = -Infinity, station;
        for (let a = 3; a < pitch - 2; a += 3) for (let b = 3; b < pitch - 2; b += 3) {
          const e = (i + a) * BASE.grid.step[0], s = (j + b) * BASE.grid.step[1];
          const [x, y] = project([e, s]);
          if (cleared(x, y) || x < 46 || x > 1354 || collides(boxes, x, y, size * 1.8, size)) continue;
          const height = model.height(e, s), depth = model.depth(e, s);
          if (height < 500 && (depth < 40 || !depth)) continue;
          if (minZoom === 1 && (height || x < 375 && y > 543 || x > 990 && y < 223)) continue;
          if (mask.busy(x, y, 1.45 * size, 0.85 * size)) continue;
          const score = height ? height : 160 - Math.abs(depth - 110) * 0.2 - Math.hypot(a - pitch / 2, b - pitch / 2) * 20;
          if (score > best) {
            best = score;
            station = [x, y, height, depth];
          }
        }
        if (!station) continue;
        const [x, y, high, deep] = station;
        if (minZoom === 6 && !high && deep > 900) continue;
        const n = Math.round((high || deep) / 10) * 10;
        text(rows, high ? "index" : "sounding", String(n), x, y + size * 0.35, size,
          { minZoom, ...(minZoom < 6 && { maxZoom: minZoom === 1 ? 2.4 : 6 }),
            ...(high ? { onLand: true } : { italic: true, fill: "blue", opacity: 0.86 }) });
        boxes.push([x - size * 2, y - size, x + size * 2, y + size]);
      }
    }
  }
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
  const reserve = [[1083, 781, 1369, 929], [1024, 31, 1369, 232]];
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
  const seaTitleIds = new Set(["gulf-of-mexico", "caribbean-sea", "pacific-ocean"]);
  const oceanBreaks = [
    ...reserve,
    [inset.x - inset.r - 4, inset.y - inset.r - 4, inset.x + inset.r + 4, inset.y + inset.r + 4],
    [inset.x - 95, inset.y + inset.r + 4, inset.x + 95, inset.y + inset.r + 44],
    [562, 159, 600, 197], [571, 134, 591, 156], [1080, 521, 1104, 545],
    ...labels.filter(q => q.text && (seaTitleIds.has(q.place) || q.text === say("chart-ne").toUpperCase())).flatMap(q => labelBoxes(q, 2.5)),
  ];
  const water24 = labels.filter(q => q.text && !q.onLand && (!q.minZoom || q.minZoom <= 2.4)).flatMap(q => labelBoxes(q, 2)).concat(reserve);
  const water6 = labels.filter(q => q.text && !q.onLand && !q.maxZoom).flatMap(q => labelBoxes(q, 1.5)).concat(reserve);
  for (const depth of [200, 3000]) {
    const runs = sea.contours(depth);
    if (depth === 200) {
      runs.forEach(mask.plot);
      path(rows, "water", rings(runs, 0.45), "blue", 0.72, { fill: "deep", dash: [2.6, 1.4], opacity: 0.72, maxZoom: 2.4 });
      path(rows, "water", rings(runs, 0.18), null, null, { fill: "deep", opacity: 0.55, minZoom: 2.4 });
      path(rows, "water", fineLines(runs, water24, 0.14), "blue", 0.48, { dash: [1.8, 1.0], opacity: 0.85, minZoom: 2.4, maxZoom: 6 });
      path(rows, "water", fineLines(runs, water6, 0.08), "blue", 0.30, { dash: [1.1, 0.7], opacity: 0.88, minZoom: 6 });
    } else path(rows, "water", rings(runs, 1.03), null, null, { fill: "deep", opacity: 0.26 });
  }
  for (const depth of [1000, 2000, 4000, 5000]) {
    const runs = sea.contours(depth);
    runs.forEach(mask.plot);
    path(rows, "water", fineLines(runs, water24, 0.24), "blue", 0.19, { opacity: 0.4, minZoom: 2.4 });
  }
  const beforeCoast = rows.length;
  for (const [tol, sw, opts] of [[0.37, 0.58, { maxZoom: 6 }], [0, 0.22, { minZoom: 6 }]]) {
    path(rows, "ground", rings(coast, tol), "ink", sw, { ...opts, fill: "land" });
    path(rows, "water", rings(lakes, tol), "blue", round2(sw * 0.8), { ...opts, fill: "water" });
  }
  // Place soundings and spot heights before finalizing contours and hachures
  // so every regional title, land label and elevation numeral knocks out relief.
  for (const item of [...coast, ...lakes, ...rivers, ...xy(BASE.reefs), ...routes.map(r => r.points)]) mask.plot(item);
  for (let i = -100; i <= -65; i += 5) mask.plot([main.at(i, 3), main.at(i, 30)]);
  for (let i = 5; i <= 25; i += 5) mask.plot([main.at(-102, i), main.at(-61, i)]);
  const figRows = [];
  figures(figRows, surface, lettering.concat(roadClearance, surface.rows.filter(q => q.text).flatMap(q => labelBoxes(q, 2.5))), mask);
  const contourIndexBoxes = surface.rows.filter(q => q.text && q.role === "index").flatMap(q => labelBoxes(q, 3.5));
  const alwaysClear = [
    ...reserve,
    ...labels.filter(q => q.text && q.fill !== "blue" && (!q.minZoom || q.minZoom <= 1)).flatMap(q => labelBoxes(q, 3.4)),
  ];
  const zoom24Clear = [
    ...labels.filter(q => q.text && q.fill !== "blue" && q.minZoom === 2.4).flatMap(q => labelBoxes(q, 3.0)),
    ...contourIndexBoxes,
    ...figRows.filter(q => q.role === "index" && q.minZoom === 2.4).flatMap(q => labelBoxes(q, 4.0)),
  ];
  const zoom6Clear = [
    ...labels.filter(q => q.text && q.fill !== "blue" && q.minZoom === 6).flatMap(q => labelBoxes(q, 2.2)),
    ...contourIndexBoxes,
    ...figRows.filter(q => q.role === "index" && q.minZoom === 6).flatMap(q => labelBoxes(q, 2.6)),
  ];
  const clear24All = alwaysClear.concat(zoom24Clear);
  const clear6All = alwaysClear.concat(zoom6Clear);
  const clearAny = alwaysClear.concat(zoom24Clear, zoom6Clear);
  // Bring in the last third of the fall lines at the second depth, tapered
  // subordinate to coastlines and knocked out around titles and numerals.
  for (const row of surface.rows) {
    if (row.role === "water") continue; // drawn below with finer taper and key clipping
    if ((row.role === "contour" || row.role === "index") && !row.text && row.d) {
      const subpaths = decodeSubpaths(row.d);
      const untouched = [], touched = [];
      for (const pts of subpaths) {
        const dense = densify(pts, 1.5);
        if (dense.some(p => collides(clearAny, p[0], p[1], 0, 0))) touched.push(dense);
        else untouched.push(pts);
      }
      if (untouched.length) rows.push({ ...row, d: lines(untouched, 0) });
      if (touched.length) {
        const d24 = fineLines(touched, clear24All, 0.17);
        const d6 = fineLines(touched, clear6All, 0.12);
        if (d24) rows.push({ ...row, d: d24, minZoom: 2.4, maxZoom: 6 });
        if (d6) rows.push({ ...row, d: d6, minZoom: 6 });
      }
      continue;
    }
    if (row.role !== "relief") {
      rows.push(row.text && row.role === "index" ? { ...row, onLand: true, italic: false } : row);
      continue;
    }
    const marks = row.d.split("M").slice(1);
    const sw = round2(row.sw * 1.05), opacity = round2(Math.min(0.72, row.opacity));
    const buckets = [[{}, []], [{ maxZoom: 2.4 }, []], [{ maxZoom: 6 }, []], [{ minZoom: 2.4 }, []], [{ minZoom: 2.4, maxZoom: 6 }, []]];
    for (let i = 0; i < marks.length; i++) {
      const seg = marks[i];
      if (strokeHits(seg, alwaysClear)) continue;
      const isThird = i % 3 === 2;
      const hit24 = strokeHits(seg, zoom24Clear);
      const hit6 = !hit24 && strokeHits(seg, zoom6Clear);
      if (isThird) {
        if (!hit24) buckets[hit6 ? 4 : 3][1].push(seg);
      } else {
        buckets[hit24 ? 1 : hit6 ? 2 : 0][1].push(seg);
      }
    }
    for (const [pick, selected] of buckets) {
      if (selected.length) rows.push({ ...row, d: "M" + selected.join("M"), sw, opacity, ...pick });
    }
  }
  // Draw rivers finer than coastlines, tapered from headwaters to mouth, and
  // clipped cleanly clear of the lower-right key and Santa Maria's label.
  const keyClip = [1078, 766, 1369, 929];
  const riverClip = [
    keyClip,
    ...labels.filter(q => q.place === "santa-maria" && q.text).flatMap(q => labelBoxes(q, 3)),
  ];
  const cleanRivers = rivers.flatMap(pts => {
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
    return pieces.filter(seg => {
      let len = 0;
      for (let i = 1; i < seg.length; i++) len += dist(seg[i - 1], seg[i]);
      if (len >= 8) return true;
      const a = seg[0], b = seg.at(-1);
      const nearKey = (p) => p[0] >= keyClip[0] - 4 && p[1] >= keyClip[1] - 4;
      return !(nearKey(a) || nearKey(b));
    });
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
  path(rows, "water", lines(xy(BASE.reefs), 0.2), "ink", 1.15, { dash: [0.15, 1.95], maxZoom: 6 });
  path(rows, "water", lines(xy(BASE.reefs)), "ink", 0.44, { dash: [0.08, 0.90], minZoom: 6 });
  for (const route of routes) path(rows, "plan", line(route.points), "rust", 0.63, { dash: [2.6, 1.2], minZoom: route.minZoom });
  grid(rows, say, oceanBreaks);
  rows.push(...figRows);
  // Rule unbroken hair-fine compass rays behind the coast, lifting only for
  // the globe, title/key boxes, compass roses and spaced sea titles.
  const compass = [];
  points(compass, oceanBreaks);
  rows.splice(beforeCoast, 0, ...compass);
  oceans(rows, say);
  rows.push(...labels);
  margins(rows, sheet, say);
  key(rows, say);
  const rounded = arr => arr.map(p => p.map(q => q.map(round)));
  return { rows, place, onBall, measuredRelief: { base: "caribbean", origin, scale },
    scale: M.scale(main, 300, sheet.scale_units),
    land: { coast: rounded(coast), lakes: rounded(lakes), rivers: rounded(rivers), ridges: [], roads: routes } };
}
module.exports = { main, globe, survey };
