// Real ground, and what grows and stands on it, for land sheets.
//
// A projection is made for a box [left, top, width, height] on the sheet and for
// the bounds [west, south, east, north] it must show. Then p.at(lon, lat) is a
// point on the sheet, and shores(), streams() and path() cut things to the box.
const fs = require("node:fs");
const { round, rad, dist, dice, times, smooth, rough, arc, ring, box, group, place, shade } = require("./shapes");

const EARTH = { mi: 3958.8, km: 6371, nmi: 3440.1 };
const metres = ([a, b], [c, d], unit) => {
  const h = Math.sin(rad(d - b) / 2) ** 2 + Math.cos(rad(b)) * Math.cos(rad(d)) * Math.sin(rad(c - a) / 2) ** 2;
  return 2 * EARTH[unit] * Math.asin(Math.sqrt(h));
};

// ---- projections ----
// raw turns degrees into any flat units. The result is fitted inside the box.
function fit(box, bounds, raw, kind) {
  const [left, top, w, h] = box, [W, S, E, N] = bounds, edge = times(25, (i) => i / 24);
  const pts = edge.flatMap((t) => [raw(W + (E - W) * t, S), raw(W + (E - W) * t, N), raw(W, S + (N - S) * t), raw(E, S + (N - S) * t)]);
  const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
  const k = Math.min(w / (x1 - x0), h / (y1 - y0)), cx = left + w / 2 - (k * (x0 + x1)) / 2, cy = top + h / 2 - (k * (y0 + y1)) / 2;
  const at = (lon, lat) => { const [x, y] = raw(lon, lat); return [round(cx + k * x), round(cy + k * y)]; };
  const mid = [(W + E) / 2, (S + N) / 2], exact = ([lon, lat]) => { const [x, y] = raw(lon, lat); return [k * x, k * y]; };
  const ahead = [mid[0] + 0.01, mid[1]];
  return { kind, box, bounds, at, unit: (name = "mi") => dist(exact(mid), exact(ahead)) / metres(mid, ahead, name) };
}
// Degrees as a plain grid. For strips of the world: no scale is true all over it.
// stretch 1 gives square degrees; leave it out and shapes are right at the middle.
const flat = (box, bounds, stretch = Math.cos(rad((bounds[1] + bounds[3]) / 2))) => fit(box, bounds, (lon, lat) => [lon * stretch, -lat], "flat");
// Lambert's cone, for a country or a continent. Its scale bar is true to about a hundredth.
function conic(box, bounds) {
  const [W, S, E, N] = bounds, mid = (W + E) / 2, a = rad(S + (N - S) / 6), b = rad(N - (N - S) / 6), t = (p) => Math.tan(Math.PI / 4 + p / 2);
  const n = Math.log(Math.cos(a) / Math.cos(b)) / Math.log(t(b) / t(a)), f = (Math.cos(a) * t(a) ** n) / n;
  return fit(box, bounds, (lon, lat) => { const r = f / t(rad(lat)) ** n, q = n * rad(lon - mid); return [r * Math.sin(q), -(f - r * Math.cos(q))]; }, "conic");
}
// Looking down on a pole, with distances from it true: east runs anticlockwise round the
// north pole and clockwise round the south. edge is the latitude at distance r from the
// middle (it may lie beyond the equator); up is the meridian that points to the top.
function polar([cx, cy], r, { edge = 50, up = 0, south = false } = {}) {
  const s = south ? -1 : 1, k = r / (90 - s * edge);
  return { kind: "polar", box: [cx - r, cy - r, 2 * r, 2 * r], bounds: south ? [-180, -90, 180, edge] : [-180, edge, 180, 90], unit: (name = "mi") => k / (EARTH[name] * rad(1)),
    at: (lon, lat) => { const a = rad((up - lon) * s), q = (90 - s * lat) * k; return [round(cx + q * Math.sin(a)), round(cy - q * Math.cos(a))]; } };
}
// The world as a ball of radius r about [cx, cy], seen from far above lon, lat. A point
// on the far side is moved to the rim, and seen(lon, lat) is false there. Its scale is
// true only in the middle, so it takes no scale bar.
function globe([cx, cy], r, { lon: lon0 = 0, lat: lat0 = 0 } = {}) {
  const s0 = Math.sin(rad(lat0)), c0 = Math.cos(rad(lat0));
  const turn = (lon, lat) => { const a = rad(lon - lon0), s = Math.sin(rad(lat)), c = Math.cos(rad(lat)); return [c * Math.sin(a), c0 * s - s0 * c * Math.cos(a), s0 * s + c0 * c * Math.cos(a)]; };
  return { kind: "globe", box: [cx - r, cy - r, 2 * r, 2 * r], bounds: [-180, -90, 180, 90], seen: (lon, lat) => turn(lon, lat)[2] > 0, unit: (name = "mi") => r / EARTH[name],
    at: (lon, lat) => { const [x, y, z] = turn(lon, lat), k = z > 0 ? r : r / (Math.hypot(x, y) || 1); return [round(cx + k * x), round(cy - k * y)]; } };
}
// For geography.scale, or for bar(). Pick a round distance near a quarter of the box.
const scale = (p, distance, units = "mi") => ({ label: distance + " " + ({ mi: "miles", km: "km", nmi: "nautical miles" }[units] || units), units, width: round(distance * p.unit(units)) });

// ---- cutting ----
// A closed outline cut to [left, top, right, bottom].
function clip(points, [x0, y0, x1, y1]) {
  const sides = [[0, x0, 1], [1, y0, 1], [0, x1, -1], [1, y1, -1]];
  return sides.reduce((pts, [axis, limit, sign]) => pts.flatMap((p, i) => {
    const q = pts[(i + pts.length - 1) % pts.length], inside = (v) => sign * (v[axis] - limit) >= 0, t = (limit - q[axis]) / (p[axis] - q[axis]);
    const cut = () => { const m = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]; m[axis] = limit; return m; };
    return inside(p) ? (inside(q) ? [p] : [cut(), p]) : inside(q) ? [cut()] : [];
  }), points);
}
// An open line cut to the same box, as the pieces that lie inside.
function cut(points, [x0, y0, x1, y1]) {
  const out = []; let run = [];
  points.slice(1).forEach((b, i) => {
    const a = points[i], d = [b[0] - a[0], b[1] - a[1]]; let s = 0, e = 1;
    for (const [p, q] of [[-d[0], a[0] - x0], [d[0], x1 - a[0]], [-d[1], a[1] - y0], [d[1], y1 - a[1]]]) { if (p === 0) { if (q < 0) e = -1; } else if (p < 0) s = Math.max(s, q / p); else e = Math.min(e, q / p); }
    if (s >= e) { if (run.length > 1) out.push(run); run = []; return; }
    const at = (t) => [a[0] + d[0] * t, a[1] + d[1] * t];
    if (s > 0 || !run.length) { if (run.length > 1) out.push(run); run = [at(s)]; }
    run.push(at(e));
  });
  return run.length > 1 ? [...out, run] : out;
}
// Drops the points that stay within reach of a straight line between their neighbours.
function simplify(points, reach) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)], l = dist(a, b); let far = 0, at = 0;
  points.forEach((p, i) => { const d = l ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l : dist(a, p); if (i && i < points.length - 1 && d > far) { far = d; at = i; } });
  return far <= reach ? [a, b] : [...simplify(points.slice(0, at + 1), reach).slice(0, -1), ...simplify(points.slice(at), reach)];
}
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;

// Subdivide the longest edges of a small polygon until it meets minVertices (default 5).
function ensureMinVertices(pts, minVertices = 5, decimals = 1) {
  if (!Array.isArray(pts) || pts.length < 3) return pts;
  const out = pts.map(([x, y]) => [x, y]);
  const fmt = (n) => Math.round(n * 10 ** decimals) / 10 ** decimals;
  let guard = 0;
  while (out.length < minVertices && guard++ < minVertices * 3) {
    let bestIdx = 0, bestLen = -1;
    for (let i = 0; i < out.length; i++) {
      const a = out[i], b = out[(i + 1) % out.length];
      const d = dist(a, b);
      if (d > bestLen) { bestLen = d; bestIdx = i; }
    }
    if (bestLen <= 1e-6) break;
    const a = out[bestIdx], b = out[(bestIdx + 1) % out.length];
    out.splice(bestIdx + 1, 0, [fmt((a[0] + b[0]) / 2), fmt((a[1] + b[1]) / 2)]);
  }
  return out;
}

// Fast bounding-box intersection check against [left, top, width, height] (or [x0, y0, x1, y1] when rectIsCorners).
function inBounds(pts, box, rectIsCorners = false) {
  if (!Array.isArray(pts) || !pts.length || !box) return false;
  const [x0, y0, x1, y1] = rectIsCorners ? box : [box[0], box[1], box[0] + box[2], box[1] + box[3]];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const [px, py] = pts[i];
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  return maxX >= x0 && minX <= x1 && maxY >= y0 && minY <= y1;
}

// ---- coasts and rivers from Natural Earth ----
// Reads a GeoJSON file, keeps what lies in the bounds and simplifies it, all in degrees.
// reach is the most a shore may move. islands: the smallest area kept, in square degrees.
function trace(file, bounds, { reach = 0.1, islands = reach * reach * 8, names, minVertices = 5 } = {}) {
  const out = { land: [], water: [], rivers: [] }, two = (p) => p.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
  const ring = (points, list, enforceFloor = false) => {
    if (!inBounds(points, bounds, true)) return;
    const p = clip(points, bounds);
    if (p.length < 3 || area(p) < islands) return;
    const half = Math.floor(p.length / 2);
    let s = [...simplify(p.slice(0, half + 1), reach).slice(0, -1), ...simplify([...p.slice(half), p[0]], reach).slice(0, -1)];
    if (s.length > 2) {
      if (enforceFloor && minVertices > 3) s = ensureMinVertices(s, minVertices, 2);
      list.push(two(s));
    }
  };
  for (const { geometry: g, properties } of JSON.parse(fs.readFileSync(file, "utf8")).features) {
    if (!g || (names && !names.includes(properties.name))) continue;
    if (/Polygon/.test(g.type)) for (const poly of g.type === "Polygon" ? [g.coordinates] : g.coordinates) { ring(poly[0], out.land, true); poly.slice(1).forEach((hole) => ring(hole, out.water, false)); }
    if (/LineString/.test(g.type)) for (const l of g.type === "LineString" ? [g.coordinates] : g.coordinates) {
      if (!inBounds(l, bounds, true)) continue;
      cut(l, bounds).forEach((piece) => out.rivers.push(two(simplify(piece, reach))));
    }
  }
  return out;
}
const corners = ([x, y, w, h]) => [x, y, x + w, y + h];
// Outlines in degrees, put on the sheet and cut to the projection's box, or to another
// box such as the panel the map fills. A strip that runs past 180 degrees gets the next
// turn of the globe as well. smallest drops islands of less area, in square units.
const turns = (p) => (p.kind === "flat" ? [-360, 0, 360] : [0]);
const shores = (p, outlines, { smallest = 6, box = p.box, minVertices = 5 } = {}) => {
  const cBox = corners(box);
  return turns(p).flatMap((turn) =>
    outlines
      .filter((o) => !p.seen || o.some(([lon, lat]) => p.seen(lon, lat)))
      .map((o) => o.map(([lon, lat]) => p.at(lon + turn, lat)))
      .filter((proj) => inBounds(proj, cBox, true))
      .map((proj) => clip(proj, cBox).map((q) => q.map(round)))
      .filter((o) => o.length > 2 && area(o) >= smallest)
      .map((o) => (minVertices > 3 ? ensureMinVertices(o, minVertices, 1) : o)),
  );
};
// The pieces of a line that lie on the near side of a globe.
const near = (p, line) => line.reduce((runs, q) => { if (p.seen(...q)) runs.at(-1).push(q); else if (runs.at(-1).length) runs.push([]); return runs; }, [[]]).filter((run) => run.length > 1);
const streams = (p, lines, { box = p.box } = {}) => {
  const cBox = corners(box);
  return turns(p).flatMap((turn) =>
    lines
      .flatMap((l) => (p.seen ? near(p, l) : [l]))
      .map((l) => l.map(([lon, lat]) => p.at(lon + turn, lat)))
      .filter((proj) => inBounds(proj, cBox, true))
      .flatMap((proj) => cut(proj, cBox).map((q) => q.map((v) => v.map(round)))),
  );
};
// A journey through points in degrees, as a soft line on the sheet.
const path = (p, stops, { step = 14, straight = false } = {}) => { const q = stops.map(([lon, lat]) => p.at(lon, lat)); return (straight ? q : smooth(q, step)).map((v) => v.map(round)); };

// ---- insets ----
// The atlas clips roads to the land, so a frame drawn as roads vanishes over the sea.
// For an inset, split the sheet with geography.panels, make each projection for its own
// panel, and pass that panel as the box to shores() and streams():
//   panels: { x: [952] }  ·  world = polar(…) in [0, 0, 952, 960]  ·  india = conic([958, 8, 436, 944], …)
// The one scale bar sits in the cartouche (geography.scale): say in its label which map it measures.
const panel = (x0, y0, x1, y1) => [x0, y0, x1 - x0, y1 - y0];

// ---- high ground, woods and towns ----
// Short ridges set along a line, for mountains. rows adds ranks behind the first.
function range(points, { rows = 1, gap = 16, length = 26, seed = 3 } = {}) {
  const rnd = dice(seed), line = smooth(points, length);
  return times(rows, (r) => line.slice(0, -1).map((a, i) => { const b = line[i + 1], j = () => rnd(-3, 3), off = (r - (rows - 1) / 2) * gap; return [[round(a[0] + j()), round(a[1] + off + j())], [round((a[0] + b[0]) / 2 + j()), round((a[1] + b[1]) / 2 + off - 3 + j())], [round(b[0] + j() - 3), round(b[1] + off + j())]]; })).flat();
}
// One forest with clearings. Each clearing [x, y, rx, ry] is joined to the edge by a slit too thin to see.
function wood(outline, clearings = []) {
  let edge = outline.map((p) => [...p]);
  for (const [x, y, rx, ry = rx] of clearings) {
    let best = [Infinity, 0]; edge.forEach((p, i) => { const d = dist(p, [x, y]); if (d < best[0]) best = [d, i]; });
    const i = best[1], p = edge[i], a = Math.atan2((p[1] - y) / ry, (p[0] - x) / rx), hole = times(17, (k) => [round(x + rx * Math.cos(a - (k * Math.PI) / 8)), round(y + ry * Math.sin(a - (k * Math.PI) / 8))]);
    edge = [...edge.slice(0, i + 1), ...hole, [p[0] + 0.1, p[1] + 0.1], ...edge.slice(i + 1)];
  }
  return edge;
}
// A town laid out in streets. at is its middle, cols and rows its blocks, turn its tilt.
// skip leaves blocks out ("2,1" is the third column, second row); civic marks them as public.
// spot(col, row) finds a corner, so that a place can be put on a street.
function town(at, { cols = 5, rows = 4, block = [34, 24], street = 7, turn = 0, skip = [], civic = [], kind = "district" } = {}) {
  const W = cols * (block[0] + street), H = rows * (block[1] + street), c = Math.cos(rad(turn)), s = Math.sin(rad(turn));
  const put = (x, y) => [round(at[0] + (x - W / 2) * c - (y - H / 2) * s), round(at[1] + (x - W / 2) * s + (y - H / 2) * c)], spot = (u, v) => put(u * (block[0] + street), v * (block[1] + street));
  const blocks = [];
  for (let u = 0; u < cols; u++) for (let v = 0; v < rows; v++) {
    const id = u + "," + v, x = u * (block[0] + street) + street / 2, y = v * (block[1] + street) + street / 2;
    if (!skip.includes(id)) blocks.push({ points: [put(x, y), put(x + block[0], y), put(x + block[0], y + block[1]), put(x, y + block[1])], kind: civic.includes(id) ? "civic" : kind, ...(civic.includes(id) && { hatch: "horizontal" }) });
  }
  return { blocks, spot };
}

// ---- what stands on a chart ----
// Parts for the scene of a land sheet at "standard": 3, each about its own origin. The
// engine's own compass, cartouche and ships are for older sheets: at rest their
// lettering is too small, and every sheet that uses them carries the same pair of ships.
const P = () => require("./paths");
const PAPER = "#f3e6c6", GILT = "#b58a3c", CRIMSON = "#93302b", SLATE = "#5b7482";

/**
 * A compass rose of radius r. kind: "star" has eight points, "wind" sixteen in a ring,
 * "needle" is a plain arrow. Its N is a title: put one at north(x, y, r).
 */
function rose(x, y, r = 34, { kind = "star", tint = CRIMSON, turn = 0 } = {}) {
  const { facet, pen, polar } = P(), ray = (deg, long, wide, dark, light) => { const tip = polar(0, 0, long, deg), a = polar(0, 0, wide, deg - 45), b = polar(0, 0, wide, deg + 45); return [facet([[0, 0], a, tip], dark, false), facet([[0, 0], tip, b], light, false), pen([a, tip], 0.7, { press: [1, 1] }), pen([tip, b], 0.7, { press: [1, 1] })]; };
  const quarter = (from, long, wide, dark) => times(4, (i) => ray(from + i * 90, long, wide, i || from !== -90 ? dark : tint, PAPER));
  const circle = (q, w) => times(8, (i) => pen(arc(0, 0, q, q, i * 45, i * 45 + 45, 5), w, { press: [1, 1] }));
  if (kind === "needle") return place(group(facet([[0, -r], [r * 0.2, r * 0.5], [0, r * 0.3]], tint, false), facet([[0, -r], [-r * 0.2, r * 0.5], [0, r * 0.3]], PAPER, false), pen([[0, -r], [r * 0.2, r * 0.5], [0, r * 0.3], [-r * 0.2, r * 0.5], [0, -r]], 1, { press: [1, 1], curved: false }), pen([[-r * 0.42, 0], [r * 0.42, 0]], 0.9, { press: [1, 1] })), x, y, { turn });
  return place(group(
    kind === "wind" && [facet(ring(0, 0, r * 0.74, r * 0.74, 20), PAPER), circle(r * 0.74, 0.9), circle(r * 0.66, 0.5), times(8, (i) => ray(-67.5 + i * 45, r * 0.62, r * 0.13, SLATE, PAPER))],
    kind === "star" && circle(r * 0.46, 0.7),
    quarter(-45, r * (kind === "wind" ? 0.72 : 0.62), r * 0.17, SLATE), quarter(-90, r, r * 0.2, "#4d3b2a"),
  ), x, y, { turn });
}
// Where the N of a rose stands. turn is the rose's own: -90 puts north at the left.
const north = (x, y, r, turn = 0) => { const [px, py] = P().polar(x, y, r + 6, turn - 90); return [round(px), round(py)]; };

// A scale bar in n black and white lengths. w is its whole width; its figures are titles.
const bar = (x, y, w, n = 4) => { const { facet, pen } = P(); return group(times(n, (i) => facet(box(x + (i * w) / n, y, w / n, 5), i % 2 ? PAPER : "#33271c", false)), pen([[x, y], [x + w, y], [x + w, y + 5], [x, y + 5], [x, y]], 0.8, { press: [1, 1], curved: false })); };

// A plaque for a title: "plate" is a framed sheet, "scroll" has rolled ends, "stone" is chipped.
function plaque(x, y, w, h, { kind = "plate", tint = PAPER, seed = 4 } = {}) {
  const { facet, pen, shadow, soft, strokes } = P(), rule = (k, t) => pen([...box(x + k, y + k, w - 2 * k, h - 2 * k), [x + k, y + k]], t, { press: [1, 1], curved: false });
  const under = shadow(box(x + 4, y + 5, w, h), false);
  if (kind === "stone") { const edge = rough(box(x, y, w, h), { amp: 4, seed, levels: 3 }); return group(shadow(edge.map(([a, b]) => [a + 4, b + 5]), false), facet(edge, tint, false), pen([...edge, edge[0]], 1.3, { press: [1, 1], curved: false }), rule(7, 0.5)); }
  if (kind === "scroll") {
    const wave = (yy, s) => times(9, (i) => [x + (i * w) / 8, yy + s * 3 * Math.sin((i / 8) * Math.PI * 2)]), sheet = [...wave(y, 1), ...wave(y + h, 1).reverse()];
    const roll = (cx, s) => { const top = y + 0.5, low = y + h + 0.5; return [soft([[cx - 6, top - 2], [cx, top - 6], [cx + 6, top - 2], [cx + 6, low + 2], [cx, low + 6], [cx - 6, low + 2]], shade(tint, 0.9)), strokes(times(4, (i) => [[cx + s * (1 + i * 1.3), top + 3 + i], [cx + s * (1 + i * 1.3), low - 3 - i]]), 0.7)]; };
    return group(shadow(sheet.map(([a, b]) => [a + 4, b + 6])), facet(sheet, tint), pen(wave(y, 1), 1.2, { press: [1, 1] }), pen(wave(y + h, 1), 1.2, { press: [1, 1] }), roll(x, 1), roll(x + w, -1));
  }
  return group(under, facet(box(x, y, w, h), tint, false), rule(0, 1.5), rule(4.5, 0.6), [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => facet([[a, b - 6], [a + 6, b], [a, b + 6], [a - 6, b]], GILT, false)));
}

// Beasts and vessels of the open sea, on a water line at y. About 60 wide at scale 1.
const swell = (x0, x1, y = 0) => { const { pen } = P(); return [[x0, x1, 0], [x0 + 8, x1 - 12, 4]].map(([a, b, d]) => pen(times(9, (i) => [a + ((b - a) * i) / 8, y + d + (i % 2 ? -1.4 : 1)]), 0.8)); };
const SEA = {
  serpent() {
    const { soft, pen, limb, strokes, shadow } = P(), hump = (x, w, h, k) => { const line = arc(x, 1, w, h, 180, 360, 9), body = limb(line, line.map((_, i) => k * (0.7 + 0.5 * Math.sin((i / 9) * Math.PI)))); return [soft(body, "#7d9179"), strokes(times(6, (i) => { const p = arc(x, 1, w + k * 0.35, h + k * 0.35, 205 + i * 26, 206 + i * 26, 1)[0], q = arc(x, 1, w - k * 0.1, h - k * 0.1, 205 + i * 26, 206 + i * 26, 1)[0]; return [p, q]; }), 0.8)]; };
    return [hump(-2, 9, 13, 6), hump(17, 7, 9, 4.6), soft(limb([[29, 1], [32, -6], [38, -8], [42, -14]], [4, 3, 2, 0.4]), "#7d9179"),
      soft(limb([[-19, 1], [-21, -10], [-20, -20], [-26, -28], [-34, -27]], [7, 6.6, 6, 6, 5]), "#7d9179"), soft([[-24, -32], [-31, -34], [-41, -28], [-47, -25], [-40, -23], [-46, -20], [-36, -19.5], [-28, -22]], "#7d9179"),
      pen([[-23, -32], [-16, -35], [-18, -29]], 1.4), pen([[-34, -29], [-32.6, -29.4]], 1.8, { press: [1, 1] }), strokes(times(5, (i) => [[-18.5 - i * 0.3, -4 - i * 4], [-14.5 - i * 0.6, -6 - i * 4.2]]), 1.1), swell(-30, 46, 3)];
  },
  whale() {
    const { soft, pen, shadow, strokes } = P();
    return [soft([[-30, 1], [-29, -8], [-20, -14], [-6, -15], [10, -11], [20, -5], [25, 1]], "#7b8a90"), shadow([[-29, 0], [-14, -5], [8, -4], [24, 0.5], [0, 1.5]]), pen([[-28, -4], [-20, -4.5], [-14, -2]], 0.9), pen([[-21, -8], [-19.6, -8.4]], 1.8, { press: [1, 1] }),
      soft([[30, 1], [33, -9], [26, -17], [35, -15.5], [37, -13], [40, -16.5], [48, -17], [40, -9], [37, 1]], "#7b8a90"), pen([[-15, -15], [-16, -24], [-23, -29], [-26, -25]], 1.2), pen([[-15, -15], [-13, -25], [-7, -29], [-4, -25]], 1.2), pen([[-14.6, -16], [-15, -29]], 0.9), swell(-38, 48, 2)];
  },
  galleon() {
    const { soft, facet, pen, shadow, strokes } = P(), sail = (x, y, w, h) => [soft([[x - w, y], [x + w * 0.9, y], [x + w * 1.25, y + h * 0.5], [x + w, y + h], [x - w * 0.9, y + h], [x - w * 0.55, y + h * 0.5]], "#f4ead0"), shadow([[x - w * 0.9, y + h], [x - w * 0.55, y + h * 0.5], [x - w, y], [x - w * 0.5, y], [x - w * 0.1, y + h * 0.5], [x - w * 0.4, y + h]])];
    return [[[-14, -48], [3, -58], [18, -44]].map(([x, h]) => pen([[x, -8], [x, h]], 1.5, { press: [1, 0.6] })), sail(-14, -43, 7, 13), sail(-14, -27, 8.5, 13), sail(3, -53, 7, 13), sail(3, -37, 9.5, 20), sail(18, -39, 6, 11), sail(18, -26, 7.6, 14), pen([[25, -10], [40, -19]], 1.4, { press: [1, 0.5] }), soft([[26, -11], [38, -18], [25, -30]], "#f4ead0"),
      soft([[-29, -19], [-21, -18], [-20, -11], [18, -10], [22, -14], [30, -14], [26, -3], [22, 3], [-22, 3], [-27, -4]], "#8a6238"), shadow([[-27, -4], [26, -3], [22, 3], [-22, 3]]), strokes(times(7, (i) => [[-17 + i * 5.4, -7], [-15.4 + i * 5.4, -7]]), 1.8), pen([[-26, -9], [0, -6.4], [27, -9]], 0.8), facet([[3, -58], [-9, -56], [3, -53]], CRIMSON), swell(-38, 38, 3)];
  },
  longship() {
    const { soft, pen, shadow, strokes, facet } = P();
    return [pen([[0, -4], [0, -38]], 1.6, { press: [1, 1] }), times(5, (i) => { const a = -15 + i * 6, q = (x, y) => [x + 2.6 * Math.sin((y + 34) / 7.6), y]; return facet([q(a, -34), q(a + 6, -34), q(a + 6.6, -22), q(a + 6, -11), q(a, -11), q(a + 0.6, -22)], i % 2 ? PAPER : CRIMSON); }), pen([[-16, -34], [16, -34]], 1.3, { press: [1, 1] }), pen([[-15, -34], [-12, -22], [-15, -11], [15, -11]], 0.8, { press: [1, 1] }),
      soft([[-34, -20], [-31, -21], [-28, -9], [-18, -4], [18, -4], [28, -9], [32, -22], [36, -24], [33, -8], [22, 3], [-22, 3], [-32, -7]], "#8a6238"), pen([[36, -24], [41, -22], [38, -19]], 1.6), shadow([[-30, -5], [31, -5], [22, 3], [-22, 3]]), times(7, (i) => [facet(ring(-18 + i * 6, -3.4, 2.7, 2.7, 9), i % 2 ? GILT : SLATE), pen([[-18 + i * 6, -3.4], [-17.2 + i * 6, -3.4]], 1.1, { press: [1, 1] })]), swell(-40, 40, 4)];
  },
  dhow() {
    const { soft, pen, shadow, facet } = P();
    return [pen([[-2, -4], [2, -36]], 1.5, { press: [1, 1] }), pen([[-22, -14], [18, -50]], 1.3, { press: [0.6, 0.6] }), soft([[-20, -14], [16, -47], [19, -24], [13, -9]], "#f1e4c4"), shadow([[-20, -14], [0, -31], [6, -22], [13, -9]]), soft([[-26, -10], [-18, -6], [18, -6], [30, -13], [24, 0], [16, 3], [-18, 3], [-24, -2]], "#7c5a38"), pen([[-24, -4], [0, -2], [25, -6]], 0.8), facet([[18, -50], [10, -51], [17, -47]], CRIMSON), swell(-34, 34, 4)];
  },
  kraken() {
    const { soft, pen, limb } = P(), arm = (pts, w) => soft(limb(smooth(pts, 5), smooth(pts, 5).map((_, i, a) => w * (1 - (0.85 * i) / a.length))), "#a06a55");
    return [arm([[-16, 2], [-22, -14], [-17, -26], [-27, -32], [-32, -24]], 6), arm([[-6, 2], [-8, -20], [1, -34], [-5, -43], [-12, -37]], 6.6), arm([[8, 2], [12, -14], [6, -25], [14, -34], [21, -28]], 6), arm([[20, 2], [27, -10], [36, -14], [35, -22], [29, -21]], 5), swell(-34, 38, 3)];
  },
  gulls() { const { pen } = P(); return [[0, 0, 1], [15, -7, 0.8], [-14, -10, 0.7], [24, 4, 0.6]].map(([x, y, k]) => pen([[x - 7 * k, y - 3 * k], [x - 3 * k, y - 4 * k], [x, y], [x + 3 * k, y - 4 * k], [x + 7 * k, y - 3 * k]], 1.2)); },
  whirl() { const { pen } = P(); return times(3, (a) => pen(times(13, (i) => { const t = i / 12, th = (a * Math.PI * 2) / 3 + t * 5.6, q = 4 + 21 * t; return [q * Math.cos(th), q * 0.5 * Math.sin(th)]; }), 1.6)); },
};
const seaMark = (kind, x, y, options = {}) => { if (!SEA[kind]) throw Error(`No sea mark called ${kind}: use ${Object.keys(SEA).join(", ")}`); return place(group(SEA[kind]()), x, y, options); };

// A mountain that smokes, about 44 wide, on its foot.
const volcano = (x, y, options = {}) => { const { soft, facet, pen, shadow, strokes } = P(); return place(group(
  soft([[2, -30], [-3, -38], [3, -45], [12, -43], [15, -50], [25, -52], [30, -46], [22, -41], [13, -36], [7, -30]], "#cbb9a4"), pen([[6, -38], [12, -40], [17, -45]], 0.8),
  facet([[-24, 0], [-16, -9], [-10, -19], [-5, -29], [0, -27], [5, -29.5], [10, -20], [16, -10], [25, 0], [6, 2.4], [-10, 2]], "#d9bf94"), facet([[5, -29.5], [10, -20], [16, -10], [25, 0], [6, 2.4], [4, -12]], "#8f6a4c"), facet([[-5, -29], [0, -27], [5, -29.5], [3, -23], [4, -15], [0, -19], [-2, -10], [-2.4, -22]], "#b2442d"),
  pen([[-24, 0], [-16, -9], [-10, -19], [-5, -29]], 1.3, { press: [0.5, 1] }), pen([[5, -29.5], [10, -20], [16, -10], [25, 0]], 1.5, { press: [1, 0.5] }), pen([[-5, -29], [0, -26.6], [5, -29.5]], 1), strokes([[[-7, -20], [-12, -8]], [[-5, -14], [-8, -3]], [[8, -20], [12, -6]], [[11, -15], [17, -4]], [[6, -14], [8, -2]]], 0.8),
), x, y, options); };

// Marks of war and travel. swords: a battle. flag: a camp or a claim.
const swords = (x, y, size = 9, tint = CRIMSON) => { const { pen, facet } = P(), one = (s) => [pen([[-s * size * 0.8, -size], [s * size * 0.55, size * 0.7]], 2.2, { tint, press: [0.1, 1] }), pen([[s * size * 0.08, size * 0.66], [s * size * 0.82, size * 0.16]], 1.8, { tint, press: [1, 1] }), pen([[s * size * 0.5, size * 0.62], [s * size * 0.84, size]], 2.2, { tint, press: [1, 1] })]; return place(group(facet(ring(0, 0, size * 1.25, size * 1.25, 14), PAPER), one(1), one(-1)), x, y); };
const flag = (x, y, tint = CRIMSON) => { const { pen, facet } = P(); return place(group(pen([[0, 0], [0, -19]], 1.4, { press: [1, 1] }), facet([[0, -19], [7, -20], [13, -17], [12, -11], [6, -13], [0, -11]], tint)), x, y); };

// ---- places from the real world ----
/**
 * Puts places with real_geo on a projection. nudge moves a pin that must stand in open
 * water, or beside a neighbour: { place_id: [dx, dy] }. The report gives every nudge,
 * and how far it moved the pin on the ground, for the note of the sheet.
 */
function pins(p, places, { nudge = {}, units = "mi", most = 14 } = {}) {
  const at = {}, moved = [];
  for (const { id, name, real_geo: g } of places) {
    if (!g) continue;
    const [dx, dy] = nudge[id] || [0, 0], q = p.at(g.lon, g.lat);
    at[id] = [round(q[0] + dx), round(q[1] + dy)];
    if (dx || dy) {
      const far = Math.hypot(dx, dy);
      if (far > most) throw Error(`${name} is moved ${Math.round(far)} units from where it is. Move it no more than ${most}, or use a larger scale.`);
      moved.push({ id, name, by: Math.round(far / p.unit(units)), units });
    }
  }
  return { at, moved };
}

/**
 * Where the drawing contradicts what the text says. relations: [{ from_id, to_id, bearing,
 * distance, unit }], with bearing one of N, NE, E ... or "north-east", and distance in miles,
 * days or any one unit. A bearing may be 60 degrees out. Distances of one unit are compared
 * with each other: a leg drawn at more than twice, or less than half, of the usual length for
 * its number is wrong. An id that names holds and at does not is a place that this sheet leaves
 * out, and is passed over. Any other unknown id is a fault. notes collects what could not be tested.
 * turn is that of the compass rose: -90 when north is at the left of the map.
 */
const COMPASS = { N: -90, NNE: -67.5, NE: -45, ENE: -22.5, E: 0, ESE: 22.5, SE: 45, SSE: 67.5, S: 90, SSW: 112.5, SW: 135, WSW: 157.5, W: 180, WNW: -157.5, NW: -135, NNW: -112.5 };
const bearingOf = (said) => String(said).toUpperCase().replace(/NORTH/g, "N").replace(/SOUTH/g, "S").replace(/EAST/g, "E").replace(/WEST/g, "W").replace(/[^A-Z]/g, "");
function contradictions(relations, at, { slack = 60, names = {}, notes = [], turn = 0 } = {}) {
  const out = [], say = (id) => names[id] || id, by = {};
  for (const r of relations) {
    const lost = [r.from_id, r.to_id].filter((id) => !at[id] && !(id in names));
    if (lost.length) { out.push(`A relation speaks of ${lost.map((id) => JSON.stringify(id)).join(" and ")}, and there is no such place.`); continue; }
    const a = at[r.from_id], b = at[r.to_id];
    if (!a || !b) continue;
    if (!r.bearing && r.distance === undefined) out.push(`The relation of ${say(r.from_id)} and ${say(r.to_id)} gives neither a bearing nor a distance.`);
    if (r.bearing) {
      const way = COMPASS[bearingOf(r.bearing)];
      if (way === undefined) { out.push(`${say(r.to_id)} is said to lie "${r.bearing}" of ${say(r.from_id)}, which is no bearing. Use N, NNE, NE and so on.`); continue; }
      const drawn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, off = Math.abs(((((drawn - way - turn) % 360) + 540) % 360) - 180);
      if (off > slack) out.push(`${say(r.to_id)} should lie ${r.bearing} of ${say(r.from_id)}. It is drawn ${Math.round(off)} degrees away from that.`);
    }
    if (r.distance !== undefined) {
      if (!(typeof r.distance === "number" && r.distance > 0)) { out.push(`The distance from ${say(r.from_id)} to ${say(r.to_id)} is ${JSON.stringify(r.distance)}, which is no number above 0.`); continue; }
      (by[(r.unit || "mile").toLowerCase().replace(/s$/, "")] ||= []).push({ r, k: dist(a, b) / r.distance });
    }
  }
  for (const [unit, list] of Object.entries(by)) {
    const leg = ({ r }) => `${say(r.from_id)} to ${say(r.to_id)}`;
    if (list.length === 1) notes.push(`${leg(list[0])} is the only distance in ${unit}s, so nothing tests it.`);
    if (list.length < 3) {
      // Two cannot say which of them is wrong, only that they disagree.
      const [a, b] = [...list].sort((p, q) => q.k - p.k);
      if (b && a.k > b.k * 3) out.push(`${leg(a)} is ${a.r.distance} ${unit}s and ${leg(b)} is ${b.r.distance}, but for its number the first is drawn ${(a.k / b.k).toFixed(1)} times as long.`);
      continue;
    }
    const usual = list.map((l) => l.k).sort((a, b) => a - b)[Math.floor(list.length / 2)];
    for (const { r, k } of list) if (k > usual * 2 || k < usual / 2) out.push(`${say(r.from_id)} to ${say(r.to_id)} is ${r.distance} ${unit}s in the text, but is drawn ${(k / usual).toFixed(1)} times as long as the other distances in ${unit}s.`);
  }
  return out;
}

module.exports = { volcano, rose, north, bar, plaque, seaMark, SEA_MARKS: Object.keys(SEA), swords, flag, pins, contradictions, flat, conic, polar, globe, scale, clip, cut, simplify, ensureMinVertices, inBounds, trace, shores, streams, path, panel, range, wood, town };

// node tools/kit/map.js FILE.geojson W,S,E,N REACH prints a traced piece of the world.
if (require.main === module) {
  const [file, bounds, reach] = process.argv.slice(2);
  if (!bounds) console.error("node tools/kit/map.js FILE.geojson WEST,SOUTH,EAST,NORTH [REACH in degrees] > coast.json");
  else console.log(JSON.stringify(trace(file, bounds.split(",").map(Number), { reach: Number(reach) || undefined })));
}
