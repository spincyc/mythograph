// Real ground, and what grows and stands on it, for land sheets.
//
// A projection is made for a box [left, top, width, height] on the sheet and for
// the bounds [west, south, east, north] it must show. Then p.at(lon, lat) is a
// point on the sheet, and shores(), streams() and path() cut things to the box.
const fs = require("node:fs");
const { round, rad, dist, dice, times, smooth } = require("./shapes");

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
// For geography.scale, or for bar(). Pick a round distance near a quarter of the box.
const scale = (p, distance, units = "mi") => ({ label: distance + " " + { mi: "miles", km: "km", nmi: "nautical miles" }[units], units, width: round(distance * p.unit(units)) });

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
      .map((o) => o.map(([lon, lat]) => p.at(lon + turn, lat)))
      .filter((proj) => inBounds(proj, cBox, true))
      .map((proj) => clip(proj, cBox).map((q) => q.map(round)))
      .filter((o) => o.length > 2 && area(o) >= smallest)
      .map((o) => (minVertices > 3 ? ensureMinVertices(o, minVertices, 1) : o)),
  );
};
const streams = (p, lines, { box = p.box } = {}) => {
  const cBox = corners(box);
  return turns(p).flatMap((turn) =>
    lines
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

module.exports = { flat, conic, polar, scale, clip, cut, simplify, ensureMinVertices, inBounds, trace, shores, streams, path, panel, range, wood, town };

// node tools/kit/map.js FILE.geojson W,S,E,N REACH prints a traced piece of the world.
if (require.main === module) {
  const [file, bounds, reach] = process.argv.slice(2);
  if (!bounds) console.error("node tools/kit/map.js FILE.geojson WEST,SOUTH,EAST,NORTH [REACH in degrees] > coast.json");
  else console.log(JSON.stringify(trace(file, bounds.split(",").map(Number), { reach: Number(reach) || undefined })));
}
