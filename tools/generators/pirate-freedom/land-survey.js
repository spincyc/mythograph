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
  (x > 1024 && y < 232) || (x > 1090 && y > 784);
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
  const shared = [[mid - 80, 134.5, mid + 80, 139.5], [left - 3, 165, left + width + 3, 173]];
  const boxes1 = shared.concat(rows.filter(q => q.text && !q.minZoom).flatMap(q => labelBoxes(q, 2.2)));
  const boxes24 = shared.concat(rows.filter(q => q.text && !q.maxZoom).flatMap(q => labelBoxes(q, 2.2)));
  return { rows, boxes1, boxes24 };
}

function key(rows, say) {
  const x = 1230;
  path(rows, "key", rect(1092, 786, 1365, 925), null, null, { fill: "paper", opacity: 1 });
  path(rows, "key", line([[1092, 925], [1092, 786], [1365, 786]]), "ink", 0.68);
  path(rows, "key", line([[1094.5, 925], [1094.5, 788.5], [1365, 788.5]]), "faint", 0.28);
  function sample(id, x, y, style, dash) {
    const [stroke, sw] = style;
    path(rows, "key", id === "port-key" || id === "key-hint" ? circle(x, y - 4, id === "port-key" ? 2.0 : 4.2) : line([[x - 11, y - 4], [x + 11, y - 4]]),
      stroke, sw, { ...(dash && { dash }), ...(id === "port-key" && { fill: "ink" }) });
    text(rows, "key", say(id), x + 16, y, 12, { anchor: "start" });
  }
  sample("port-key", 1117, 814, ["ink", 0.75]);
  sample("key-hint", 1224, 814, ["rust", 1.0], [2.4, 1.8]);
  sample("shelf-key", 1117, 833, ["blue", 0.65], [1.3, 1.3]);
  sample("reef-key", 1224, 833, ["ink", 1.15], [0.15, 1.95]);
  path(rows, "key", line([[1276, 829], [1298, 829]]), "rust", 0.92, { dash: [5.5, 2.2], minZoom: 2.4 });
  text(rows, "key", say("road-key"), 1304, 833, 12, { anchor: "start", minZoom: 2.4 });
  const heightKey = say("height-key");
  text(rows, "key", heightKey, x, 855, 12.6, { maxZoom: 2.4 });
  text(rows, "key", heightKey.replace(/\s+on close view$/i, ""), x, 855, 12.6, { minZoom: 2.4 });
  text(rows, "key", say("depth-key"), x, 871, 12.6, { fill: "blue", italic: true });
  text(rows, "key", say("imprint"), x, 888, 12.5, { ls: 1 });
  text(rows, "key", say("survey-warning"), x, 904, 12.4, { italic: true, fill: "faint" });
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
function points(rows, baseBreaks, title1, title24) {
  const b1 = baseBreaks.concat(title1), b24 = baseBreaks.concat(title24), ne = title1.concat(title24);
  for (const [lon, lat, radius] of [[-85, 25, 18], [-70, 15, 2.5]]) {
    const [x, y] = main.at(lon, lat), plain = [], split = [];
    for (let i = 0; i < 32; i++) {
      if (!(i % 8)) continue; // already ruled by a meridian or a parallel
      const angle = i * Math.PI / 16, ray = [];
      for (let t = radius; t < 1550; t += 3) {
        const u = x + Math.sin(angle) * t, v = y - Math.cos(angle) * t;
        if (u < 35 || u > 1365 || v < 35 || v > 925) break;
        ray.push([u, v]);
      }
      if (ray.some(p => collides(ne, ...p, 0, 0))) split.push(ray);
      else plain.push(ray);
    }
    path(rows, "frame", fineLines(plain, baseBreaks, 0.3, 2), "ink", 0.24, { opacity: 0.27 });
    if (split.length) {
      path(rows, "frame", fineLines(split, b1, 0.3, 2), "ink", 0.24, { opacity: 0.27, maxZoom: 2.4 });
      path(rows, "frame", fineLines(split, b24, 0.3, 2), "ink", 0.24, { opacity: 0.27, minZoom: 2.4 });
    }
    if (lon === -70) {
      path(rows, "frame", circle(x, y, radius), "ink", 0.35, { opacity: 0.45 });
    }
  }
}

function grid(rows, say, baseBreaks, title1, title24) {
  const b1 = baseBreaks.concat(title1), b24 = baseBreaks.concat(title24), ne = title1.concat(title24);
  const rule = (pts) => {
    const style = { opacity: 0.48, dash: [6, 2, 0.5, 2] };
    if (pts.some(p => collides(ne, ...p, 0, 0))) {
      path(rows, "frame", fineLines([pts], b1, 0.25, 0), "faint", 0.34, { ...style, maxZoom: 2.4 });
      path(rows, "frame", fineLines([pts], b24, 0.25, 0), "faint", 0.34, { ...style, minZoom: 2.4 });
    } else path(rows, "frame", fineLines([pts], baseBreaks, 0.25, 0), "faint", 0.34, style);
  };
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
  area("jamaica", 843, 401, 13.6, 3, 3, false, 1, false);
  area("hispaniola", 1061, 398, 12.2, 1.8, 0);
  area("yucatan", 445, 368, 13.4, 3, -20);
  area("new-spain", 126, 423, 15, 5.4, 12);
  area("darien", 818, 746, 6.3, 1.55, 25, false, 2.4);

  // id, x and y of the text, point size, depth, and its treatment:
  // a port, an island, a conjectural site or an expanse of water.
  const labels = [
    ["havana", 650, 224, 15.2, 1, "port", "end"],
    ["our-lady-of-bethlehem", 694, 229, 13.4, 1, "hint", "start"],
    ["veracruz", 228, 379, 15.5, 1, "port", "start"],
    ["mexico-city", 99, 350, 14.5, 1, "port", "middle", true],
    ["gulf-of-campeche", 322, 354, 14.7, 1, "sea"],
    ["miami", 766, 147, 12.5, 1, "port", "start"],
    ["honduras-coast", 605, 481, 14.8, 1, "area"],
    ["pearl-islands", 658, 608, 14.4, 1, "isle", "start"],
    ["managua", 500, 625, 7, 2.4, "port", "end", true],
    ["puntarenas", 552, 718, 14.5, 1, "port", "end"],
    ["portobelo", 728, 710, 15.2, 1, "port", "end"],
    ["gulf-of-saint-blaise", 802, 718, 6.2, 2.4, "sea", "middle", false, 12],
    ["saint-blaise-islands", 814, 730, 3, 6, "hint", "start"],
    ["panama-city", 782, 797, 13.0, 1, "port", "middle"],
    ["santa-maria", 848, 800, 14.4, 1, "port", "start", true],
    ["rio-hato", 754, 822, 14.4, 1, "port", "end"],
    ["port-royal", 842, 462, 15.2, 1, "port", "end"],
    ["long-bay", 812, 440, 6.3, 2.4, "hint", "end"],
    ["morant-point", 872, 438, 3.4, 6, "isle", "start"],
    ["windward-passage", 952, 362, 6.3, 2.4, "sea", "middle", false, -38],
    ["tortuga", 986, 336, 14.8, 1, "isle", "end"],
    ["valentins-cave", 1054, 344, 14.5, 1, "hint", "start"],
    ["valentin-forest", 1022, 335, 6.8, 2.4, "hint", "start"],
    ["hispaniola-buccaneer-coast", 1039, 347, 3.5, 6, "hint", "start"],
    ["big-cayemite", 958, 380, 11.0, 1, "isle", "end"],
    ["gulf-of-gonave", 974, 392, 3.1, 6, "sea", "middle", false, -15],
    ["cow-island", 972, 444, 14.2, 1, "isle", "start"],
    ["san-domingo", 1102, 444, 14.8, 1, "port", "start"],
    ["fat-virgin-island", 1302, 386, 14.2, 1, "isle", "middle"],
    ["spanish-town-vg", 1292, 424, 6.8, 2.4, "port", "start"],
    ["vanderhorsts-plantation", 1292, 412, 3.0, 6, "hint", "start"],
    ["curacao", 1146, 626, 14.4, 1, "isle", "start"],
    ["gulf-of-venezuela", 1054, 658, 5.7, 2.4, "sea"],
    ["pigeon-island-fort", 1052, 676, 3, 6, "hint", "start", true],
    ["maracaibo-landing", 1018, 678, 5.2, 2.4, "hint", "end", true],
    ["maracaibo", 1018, 704, 14.6, 1, "port", "end", true],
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
    "havana": [[655, 228, "end"], [661, 235, "end"]],
    "long-bay": [null, [828, 440]],
    "our-lady-of-bethlehem": [[690, 233, "start"], [688, 236, "start"]],
    "veracruz": [[229, 378], [216, 379]],
    "miami": [[756, 148, "start", 6.4], [753, 149, "start", 4.2]],
    "windward-passage": [null, [951, 362, "middle", 4.2]],
    "callao": [[140, 782], [146, 774]],
    "portobelo": [[738, 715, "end"], [747, 720, "end"]],
    "gulf-of-saint-blaise": [null, [800, 704, "middle", 4.0]],
    "big-cayemite": [[948, 396, "end", 5.4], [952, 396, "end", 4.0]],
    "port-royal": [[862, 456, "end"], [868, 444, "start"]],
    "rio-hato": [[752, 794, "start"], [752, 779, "start"]],
    "panama-city": [[780, 759, "start", 5.8], [781, 758, "start", 4.0]],
    "tortuga": [[986, 340, "end"], [988, 347, "end"]],
    "valentin-forest": [null, [1016, 338, "end"]],
    "valentins-cave": [[1050, 352, "start"], [1044, 356, "start"]],
    "pearl-islands": [[652, 616, "start"], [646, 623, "start"]],
    "mexico-city": [[114, 357], [101, 366]],
    "managua": [[500, 625], [509, 631]],
    "puntarenas": [[564, 722], [573, 720]],
    "honduras-coast": [[612, 488], [610, 478]],
    "gulf-of-campeche": [[320, 366], [320, 369]],
    "strait-of-magellan": [[173, 822], [176, 830]],
    "cow-island": [[980, 438, "start"], [976, 432, "start"]],
    "san-domingo": [[1099, 436, "start"], [1098, 428, "start"]],
    "fat-virgin-island": [[1296, 396, "start"], [1290, 401, "start", 3.6]],
    "spanish-town-vg": [[1292, 424, "start"], [1277, 422, "end", 3.3]],
    "curacao": [[1142, 626, "start"], [1139, 627, "start"]],
    "maracaibo-landing": [null, [1029, 676, "end", 3.2]],
    "maracaibo": [[1024, 700], [1028, 696]],
    "gibraltar": [null, [1038, 749, "end", 3.6]],
    "santa-maria": [[844, 792, "start"], [840, 786, "start"]],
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
      const r = tight ? (kind === "port" ? 0.14 : 0.24) : smallHint ? 2.6 : (kind === "port" ? 1.95 : 3.9) / minZoom;
      const [lx, ly] = minZoom === 6 && id === "fat-virgin-island" ? [1284.4, 408.8] : [px, py];
      if (anchor !== "middle" || kind === "port" || kind === "hint" || id === "fat-virgin-island") {
        const endX = x + ({ start: -3, end: 3, middle: 0 }[anchor]) / Math.sqrt(minZoom);
        const endY = anchor === "middle" ? (y > ly ? y - size : y + size * 0.24) : y - size * 0.28;
        const gap = dist([lx, ly], [endX, endY]);
        if (gap > 6 / minZoom) {
          const inset = kind === "hint" ? r / gap : 0;
          const startPt = [lx + (endX - lx) * inset, ly + (endY - ly) * inset];
          path(marks, "leader", line([startPt, [endX, endY]]), pen, round2(0.40 / Math.sqrt(minZoom)), opts);
        }
        mask.plot([[lx, ly], [endX, endY]]);
      }
      if (kind === "port" || kind === "hint") {
        const sw = tight ? (kind === "port" ? 0.16 : 0.20) : round2(0.84 / Math.sqrt(minZoom));
        const dash = tight ? [0.22, 0.16] : smallHint ? [1.8, 1.4] : [2.1 / minZoom, 1.6 / minZoom];
        path(marks, "place", circle(px, py, tight ? r : round(r)), pen, sw,
          { ...opts, ...(kind === "port" ? { fill: pen } : { dash }) });
      } else if (id === "saddle-islands") {
        path(marks, "place", circle(px, py, round2(1.8 / minZoom)), "ink", round2(0.65 / Math.sqrt(minZoom)),
          { ...opts, fill: "ink" });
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
  for (const [minZoom, pitch, size] of [[1, 108, 12.2], [2.4, 48, 5.7], [6, 17, 2.75]]) {
    const minHigh = minZoom === 6 ? 250 : 500;
    for (let j = 0; j < BASE.grid.height - pitch; j += pitch) {
      for (let i = 0; i < BASE.grid.width - pitch; i += pitch) {
        const skipAbyss = minZoom === 1 && ((Math.floor(i / pitch) + Math.floor(j / pitch)) % 2 === 1);
        let best = -Infinity, station;
        for (let a = 3; a < pitch - 2; a += 3) for (let b = 3; b < pitch - 2; b += 3) {
          const e = (i + a) * BASE.grid.step[0], s = (j + b) * BASE.grid.step[1];
          const [x, y] = project([e, s]);
          if (cleared(x, y) || x < 46 || x > 1354 || collides(boxes, x, y, size * 1.8, size)) continue;
          const height = model.height(e, s), depth = model.depth(e, s);
          if (height < minHigh && (depth < 10 || !depth)) continue;
          if (minZoom === 1 && (height || x < 375 && y > 543 || x > 990 && y < 223)) continue;
          if (skipAbyss && !height && depth > 2500) continue;
          if (mask.busy(x, y, 1.35 * size, 0.8 * size)) continue;
          const centerPen = Math.hypot(a - pitch / 2, b - pitch / 2) * 10;
          const score = height ? height :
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
      }
    }
  }
}

// Purpose-built ETOPO1 Dufour/Faden regional slope-band hachures: smooth
// the 2-minute DEM to suppress prickly noise, seed short parallel fall-line
// strokes from foothills to summits, and enforce strict non-crossing NW lighting.
function regionalHachures(surface, rivers, roadClearance, alwaysClear, zoom24Clear, zoom6Clear) {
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
  // Keep strokes off rivers and roads.
  const block = clearance();
  for (const r of rivers) block.plot(r);
  function smoothPass(src) {
    const tmp = new Float32Array(W * H), dst = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      tmp[k] = raw[k] > 0 ? (src[k - 1] + 2 * src[k] + src[k + 1]) * 0.25 : 0;
    }
    for (let j = 1; j < H - 1; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i;
      dst[k] = raw[k] > 0 ? (tmp[k - W] + 2 * tmp[k] + tmp[k + W]) * 0.25 : 0;
    }
    return dst;
  }
  const sm = smoothPass(smoothPass(raw));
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
  const bands = [140, 320, 560, 860, 1220, 1650, 2150, 2750, 3450];
  const wW = W * 2, wH = H * 2;
  const wet = new Uint8Array(wW * wH);
  const dry = (x, y) => {
    const ix = Math.round((x - x0) * 2), iy = Math.round((y - y0) * 2);
    return ix >= 1 && iy >= 1 && ix < wW - 1 && iy < wH - 1 && !wet[iy * wW + ix];
  };
  const markWet = (x, y) => {
    const ix = Math.round((x - x0) * 2), iy = Math.round((y - y0) * 2);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) wet[(iy + dj) * wW + (ix + di)] = 1;
  };
  const tiers = [
    { sw: 0.12, opacity: 0.24, sw6: 0.07, op6: 0.24 },
    { sw: 0.20, opacity: 0.44, sw6: 0.11, op6: 0.42 },
    { sw: 0.30, opacity: 0.68, sw6: 0.17, op6: 0.64 },
    { sw: 0.42, opacity: 0.86, sw6: 0.24, op6: 0.80 },
  ];
  const buckets = tiers.map(() => ({ z1: [], z12: [], z2: [], z6: [] }));
  let seq = 0;
  for (let bi = 0; bi < bands.length; bi++) {
    const z = bands[bi], highBand = z >= 1650 ? 1.32 : z >= 1220 ? 1.18 : 1.02;
    for (const run of smField.contours(z)) {
      let gap = 0.65;
      for (let i = 1; i < run.length; i++) {
        const a = run[i - 1], b = run[i], segL = dist(a, b);
        while (gap < segL) {
          const t = gap / segL;
          const cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
          const [dx, dy, steep] = grade(cx, cy);
          const se = (dx + dy) * Math.SQRT1_2;
          gap += (se > 0.2 ? 1.28 : se > -0.15 ? 1.68 : 2.45) * highBand;
          if (steep < 0.015 || !okLand(cx, cy) || !dry(cx, cy)) continue;
          if (se < -0.18 && steep < 0.046) continue; // sunlit NW crests stay bright paper
          const reach = Math.min(3.3, 1.45 + steep * 17);
          const trace = (sign, maxSteps) => {
            const pts = [];
            let px = cx, py = cy, ux = dx, uy = dy;
            for (let s = 0; s < maxSteps; s++) {
              const nx = px + sign * ux * 0.5, ny = py + sign * uy * 0.5;
              if (!okLand(nx, ny) || !dry(nx, ny)) break;
              const [ndx, ndy, nst] = grade(nx, ny);
              if (nst < 0.012 || ndx * ux + ndy * uy < 0.90) break;
              pts.push([nx, ny]);
              px = nx; py = ny; ux = ndx; uy = ndy;
            }
            return pts;
          };
          const up = trace(-1, Math.round(reach * 0.85)).reverse();
          const dn = trace(1, Math.round(reach * 1.15));
          const pts = [...up, [cx, cy], ...dn];
          const p0 = pts[0], p1 = pts.at(-1);
          if (dist(p0, p1) < 1.15) continue;
          for (const p of pts) markWet(p[0], p[1]);
          const sx = Math.round(p0[0]), sy = Math.round(p0[1]);
          const ex = round(p1[0] - sx), ey = round(p1[1] - sy);
          if (!ex && !ey) continue;
          const seg = sx + " " + sy + "l" + ex + " " + ey;
          const tier = (se >= 0.25 && steep >= 0.055) || steep >= 0.105 ? 3 :
            (se >= 0.12 && steep >= 0.028) || steep >= 0.068 ? 2 :
            (se < -0.15 && steep < 0.065) ? 0 : 1;
          const hit24 = pts.some(p => collides(zoom24Clear, p[0], p[1], 0, 0));
          const hit6 = !hit24 && pts.some(p => collides(zoom6Clear, p[0], p[1], 0, 0));
          const idx = seq++;
          const isExtra = z >= 860 ? (idx % 3 !== 0) : (idx % 3 === 2);
          const bk = buckets[tier];
          if (isExtra) {
            if (!hit24) {
              bk.z2.push(seg);
              if (!hit6) bk.z6.push(seg);
            }
          } else {
            if (hit24) bk.z1.push(seg);
            else {
              bk.z12.push(seg);
              if (!hit6) bk.z6.push(seg);
            }
          }
        }
        gap -= segL;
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
      if (selected.length) out.push({ role: "relief", stroke: "ink", d: "M" + selected.join("M"), sw: w, opacity: op, ...pick });
    }
  });
  return { out, raw, W, H, x0, y0 };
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
  const keyRect = [1092, 786, 1365, 925];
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
  const oceanBreaks = [
    keyRect,
    [inset.x - inset.r - 4, inset.y - inset.r - 4, inset.x + inset.r + 4, inset.y + inset.r + 4],
    [inset.x - 95, inset.y + inset.r + 4, inset.x + 95, inset.y + inset.r + 44],
    [562, 159, 600, 197], [571, 134, 591, 156], [1089, 530, 1095, 536],
    ...labels.filter(q => q.text && (seaTitleIds.has(q.place) || q.text === say("chart-ne").toUpperCase())).flatMap(q => labelBoxes(q, 2.5)),
  ];
  const water1 = labels.filter(q => q.text && !q.onLand && (!q.minZoom || q.minZoom <= 1)).flatMap(q => labelBoxes(q, 2.5)).concat(reserve);
  const water24 = labels.filter(q => q.text && !q.onLand && (!q.minZoom || q.minZoom <= 2.4)).flatMap(q => labelBoxes(q, 2)).concat(reserve);
  const water6 = labels.filter(q => q.text && !q.onLand && !q.maxZoom).flatMap(q => labelBoxes(q, 1.5)).concat(reserve);
  for (const depth of [200, 3000]) {
    const runs = sea.contours(depth);
    if (depth === 200) {
      runs.forEach(mask.plot);
      path(rows, "water", rings(runs, 0.45), null, null, { fill: "deep", opacity: 0.72, maxZoom: 2.4 });
      path(rows, "water", fineLines(runs, water1, 0.45), "blue", 0.65, { dash: [1.3, 1.3], opacity: 0.78, maxZoom: 2.4 });
      path(rows, "water", rings(runs, 0.18), null, null, { fill: "deep", opacity: 0.55, minZoom: 2.4 });
      path(rows, "water", fineLines(runs, water24, 0.14), "blue", 0.45, { dash: [1.0, 1.0], opacity: 0.86, minZoom: 2.4, maxZoom: 6 });
      path(rows, "water", fineLines(runs, water6, 0.08), "blue", 0.28, { dash: [0.7, 0.7], opacity: 0.88, minZoom: 6 });
    } else path(rows, "water", rings(runs, 1.03), null, null, { fill: "deep", opacity: 0.26 });
  }
  for (const depth of [1000, 2000, 4000, 5000]) {
    const runs = sea.contours(depth);
    runs.forEach(mask.plot);
    path(rows, "water", fineLines(runs, water24, 0.24), "blue", 0.19, { opacity: 0.4, minZoom: 2.4 });
  }
  const beforeCoast = rows.length;
  for (const [tol, sw, opts] of [[0.37, 0.62, { maxZoom: 6 }], [0, 0.24, { minZoom: 6 }]]) {
    path(rows, "ground", rings(coast, tol), "ink", sw, { ...opts, fill: "land" });
    path(rows, "water", rings(lakes, tol), "blue", round2(sw * 0.75), { ...opts, fill: "water" });
  }
  // Place soundings and spot heights before finalizing contours, shoals and hachures
  // so every regional title, land label and elevation/depth numeral knocks out fine work.
  for (const item of [...coast, ...lakes, ...rivers, ...xy(BASE.reefs), ...routes.map(r => r.points)]) mask.plot(item);
  for (let i = -100; i <= -65; i += 5) mask.plot([main.at(i, 3), main.at(i, 30)]);
  for (let i = 5; i <= 25; i += 5) mask.plot([main.at(-102, i), main.at(-61, i)]);
  const figRows = [];
  figures(figRows, surface, lettering.concat(roadClearance, surface.rows.filter(q => q.text).flatMap(q => labelBoxes(q, 2.5))), mask);
  const contourIndexBoxes = surface.rows.filter(q => q.text && q.role === "index").flatMap(q => labelBoxes(q, 3.5));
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
  const contourClearAny = alwaysClear.concat(spot24, spot6);
  // Purpose-built regional Dufour/Faden hachures replace kit/relief.js comb ticks.
  const { out: hachRows, raw: demRaw, W: demW, H: demH, x0: demX0, y0: demY0 } =
    regionalHachures(surface, rivers, roadClearance, alwaysClear, zoom24Clear, zoom6Clear);
  // Stippled shallow-bank hydrography (20 m and 60 m inside the 200 m shelf),
  // kept >= 2u offshore of steep coastlines and clear of water names & soundings.
  const offCoast = ([x, y]) => {
    const ix = Math.round(x - demX0), iy = Math.round(y - demY0);
    if (ix < 2 || iy < 2 || ix >= demW - 2 || iy >= demH - 2) return false;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      if (demRaw[(iy + dj) * demW + (ix + di)] > 0) return false;
    }
    return true;
  };
  const shoalBreak = water24.concat(
    [[inset.x - inset.r - 4, inset.y - inset.r - 4, inset.x + inset.r + 4, inset.y + inset.r + 4]],
    figRows.filter(q => q.role === "sounding").flatMap(q => labelBoxes(q, 1.8)),
  );
  const shoalRows = [];
  for (const [depth, sw, dash, op, sw6, dash6, op6, minZ] of [
    [20, 0.78, [0.16, 1.35], 0.66, 0.34, [0.08, 0.72], 0.70, undefined],
    [60, 0.60, [0.14, 1.85], 0.52, 0.26, [0.07, 0.95], 0.56, 2.4],
  ]) {
    const runs = sea.contours(depth).flatMap(run => {
      const pieces = [];
      let cur = [];
      for (const p of run) {
        if (offCoast(p) && !collides(shoalBreak, p[0], p[1], 0, 0)) cur.push(p);
        else if (cur.length) {
          if (cur.length > 1) pieces.push(cur);
          cur = [];
        }
      }
      if (cur.length > 1) pieces.push(cur);
      return pieces.filter(seg => {
        let l = 0;
        for (let i = 1; i < seg.length; i++) l += dist(seg[i - 1], seg[i]);
        return l >= 6;
      });
    });
    path(shoalRows, "water", lines(runs, minZ ? 0.38 : 0.48), "blue", sw, { dash, opacity: op, ...(minZ && { minZoom: minZ }), maxZoom: 6 });
    path(shoalRows, "water", lines(runs, 0.16), "blue", sw6, { dash: dash6, opacity: op6, minZoom: 6 });
  }
  rows.splice(beforeCoast, 0, ...shoalRows);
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
      rows.push({ ...row, onLand: true, italic: false, maxZoom: 6 });
      rows.push({ ...row, onLand: true, italic: false, minZoom: 6, size: 3.8 });
    } else rows.push(row);
  }
  // At 6x, tighten the contour break around each rotated 2500 index numeral so
  // its 2500 m contour hugs the 3.8 pt text instead of leaving a 2.4x-sized void.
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
      const tight = contourClear6.concat(labelBoxes({ ...lbl, size: 3.8 }, 1.2));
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
  // Draw rivers finer than coastlines, tapered from headwaters to mouth, and
  // clipped cleanly at the SE legend frame edge and around Santa Maria's label.
  const riverClip = [
    keyRect,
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
  path(rows, "water", lines(xy(BASE.reefs), 0.2), "ink", 1.15, { dash: [0.15, 1.95], maxZoom: 6 });
  path(rows, "water", lines(xy(BASE.reefs)), "ink", 0.44, { dash: [0.08, 0.90], minZoom: 6 });
  for (const route of routes) {
    path(rows, "plan", line(route.points), "rust", 0.92, { dash: [5.5, 2.2], minZoom: route.minZoom, maxZoom: 6 });
    path(rows, "plan", line(route.points), "rust", 0.42, { dash: [2.6, 1.1], minZoom: 6 });
  }
  grid(rows, say, oceanBreaks, title.boxes1, title.boxes24);
  rows.push(...figRows);
  // Rule unbroken hair-fine compass rays behind the coast, lifting only for
  // the globe, key box, compass roses, spaced sea titles and tight title words.
  const compass = [];
  points(compass, oceanBreaks, title.boxes1, title.boxes24);
  rows.splice(beforeCoast, 0, ...compass);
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
