// A walled or open city grown from a few points, drawn as an engraved plan.
//
//   const town = city({ seed: 4, style: "canal", wall: { line: […] }, water: […], streets: […], squares: […], quarters: […], landmarks: […] });
//   town.draw()          the plan as { structures, lines }, for geography
//   town.walk("a", "b")  the way on foot between two places, through the streets
//   town.along(a, b)     the stretch of wall between two points
//   town.titles(names)   street, water and quarter names, laid along what they name
//
// The ground inside the wall is one face. Every water, street, square and
// precinct cuts it, so blocks always follow what the text fixes. What is left is
// cut again until each piece is the size of a block, and each block is built up
// by how near it stands to the heart of the town.
const { round, rad, dist, dice, times, smooth, ring, box, ribbon, shape, line, group, shade } = require("./shapes");
const { simplify } = require("./map");
const labels = require("../../atlas/render/labels");

// ---- plane geometry ----
const signed = (p) => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) / 2;
const facing = (p) => (signed(p) < 0 ? [...p].reverse() : p);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const shift = (p, x, y) => p.map(([a, b]) => [a + x, b + y]);
const middle = (p) => {
  const s = signed(p) * 6;
  if (Math.abs(s) < 1e-6) return p[0];
  return p.reduce(([x, y], [a, b], i) => { const [c, d] = p[(i + 1) % p.length], k = a * d - c * b; return [x + ((a + c) * k) / s, y + ((b + d) * k) / s]; }, [0, 0]);
};
function inside(p, [x, y]) {
  let on = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i], [c, d] = p[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on;
  }
  return on;
}
const toEdge = ([x, y], a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return { d: Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t };
};
const toLine = (p, pts, closed) => { let best = { d: Infinity }; for (let i = closed ? 0 : 1; i < pts.length; i++) { const e = toEdge(p, pts[(i + pts.length - 1) % pts.length], pts[i]); if (e.d < best.d) best = { ...e, i }; } return best; };
const lengthOf = (pts) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);
function pointAt(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const l = dist(pts[i - 1], pts[i]);
    if (s <= l || i === pts.length - 1) return { at: lerp(pts[i - 1], pts[i], l ? s / l : 0), dir: [(pts[i][0] - pts[i - 1][0]) / (l || 1), (pts[i][1] - pts[i - 1][1]) / (l || 1)], i };
    s -= l;
  }
}
// Where a line meets the sides of a face, in the order it meets them.
function meets(pts, path) {
  const out = []; let run = 0;
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1], b = path[j], l = dist(a, b);
    for (let i = 0; i < pts.length; i++) {
      const c = pts[i], d = pts[(i + 1) % pts.length], k = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
      if (Math.abs(k) < 1e-9) continue;
      const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / k, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / k;
      if (t >= 0 && t < 1 && u >= 0 && u < 1) out.push({ s: run + t * l, at: lerp(a, b, t), i });
    }
    run += l;
  }
  return out.sort((a, b) => a.s - b.s);
}
// A face is { pts, side }: side[i] is what runs along the edge from pts[i] to the next.
// Cut it wherever path runs from one of its sides to another. A dead end cuts nothing.
function cut(face, path, side) {
  const hits = meets(face.pts, path), mid = (a, b) => pointAt(path, (a.s + b.s) / 2).at;
  let parts = [face];
  hits.slice(1).forEach((b, k) => {
    const a = hits[k];
    if (b.s - a.s < 0.6 || !inside(face.pts, mid(a, b))) return;
    const n = parts.findIndex((f) => inside(f.pts, mid(a, b)));
    if (n < 0) return;
    let s = 0;
    const via = path.filter((p, i) => { if (i) s += dist(path[i - 1], p); return s > a.s + 0.4 && s < b.s - 0.4; });
    const { pts, side: old } = parts[n], from = toLine(a.at, pts, true), to = toLine(b.at, pts, true), m = pts.length;
    const ia = (from.i + m - 1) % m, ib = (to.i + m - 1) % m;
    // The corners passed on the way round from one cut end to the other.
    const around = (p, q, tp, tq) => { const out = []; if (p === q && tp < tq) return out; for (let i = (p + 1) % m; ; i = (i + 1) % m) { out.push(i); if (i === q) return out; } };
    const make = (start, line_, end, edge, corners) => ({ pts: [start, ...line_, end, ...corners.map((i) => pts[i])], side: [side, ...line_.map(() => side), old[edge], ...corners.map((i) => old[i])] });
    const two = [make(a.at, via, b.at, ib, around(ib, ia, to.t, from.t)), make(b.at, [...via].reverse(), a.at, ia, around(ia, ib, from.t, to.t))].map(tidyFace).filter(Boolean);
    if (two.length === 2) parts.splice(n, 1, ...two);
  });
  return parts;
}
function tidyFace({ pts, side }) {
  const keep = pts.map((p, i) => dist(p, pts[(i + 1) % pts.length]) > 0.05), out = { pts: pts.filter((_, i) => keep[i]), side: side.filter((_, i) => keep[i]) };
  return out.pts.length > 2 && Math.abs(signed(out.pts)) > 4 ? out : null;
}
// The face moved in from each side by its own width. Sides that vanish are dropped. null when nothing is left.
function inset(points, width) {
  const pts = facing(points), w = Array.isArray(width) ? (pts === points ? width : [...width.slice(0, -1).reverse(), width.at(-1)]) : null;
  let edges = pts.map((a, i) => { const b = pts[(i + 1) % pts.length], l = dist(a, b) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k = w ? w[i] : width; return { u, k, a: [a[0] - u[1] * k, a[1] + u[0] * k], b: [b[0] - u[1] * k, b[1] + u[0] * k] }; });
  for (;;) {
    const n = edges.length;
    if (n < 3) return null;
    const corner = edges.map((e, i) => {
      const p = edges[(i + n - 1) % n], c = p.u[0] * e.u[1] - p.u[1] * e.u[0];
      if (Math.abs(c) < 0.06) return p.u[0] * e.u[0] + p.u[1] * e.u[1] > 0 ? (p.k === e.k ? [e.a] : [p.b, e.a]) : [lerp(p.b, e.a, 0.5)];
      const t = ((e.a[0] - p.a[0]) * e.u[1] - (e.a[1] - p.a[1]) * e.u[0]) / c, q = [p.a[0] + p.u[0] * t, p.a[1] + p.u[1] * t];
      return dist(q, e.a) > 3 * Math.abs(e.k) + 14 && c < 0 ? [p.b, e.a] : [q];
    });
    let worst = 0, at = -1;
    edges.forEach((e, i) => { const a = corner[i].at(-1), b = corner[(i + 1) % n][0], run = (b[0] - a[0]) * e.u[0] + (b[1] - a[1]) * e.u[1]; if (run < worst - 1e-6) { worst = run; at = i; } });
    if (at < 0) { const out = corner.flat(); return signed(out) > 2 ? out : null; }
    edges = edges.filter((_, i) => i !== at);
  }
}
// The smallest upright box round a shape: its long axis u, its short axis v, and both lengths.
function frame(pts) {
  let best = null;
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], l = dist(a, b);
    if (l < 2) return;
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1], u[0]], on = (d) => { const s = pts.map((p) => p[0] * d[0] + p[1] * d[1]); return [Math.min(...s), Math.max(...s)]; };
    const [u0, u1] = on(u), [v0, v1] = on(v), w = u1 - u0, h = v1 - v0;
    if (!best || w * h < best.size) best = { size: w * h, c: [((u0 + u1) * u[0] + (v0 + v1) * v[0]) / 2, ((u0 + u1) * u[1] + (v0 + v1) * v[1]) / 2], ...(w >= h ? { u, v, long: w, short: h } : { u: v, v: u, long: h, short: w }) };
  });
  return best;
}
// Many outlines as one: they are joined by seams with no width, which a surface without an edge does not show.
const half = (p) => p.map(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2]);
const seam = (outlines) => { const all = outlines.filter((p) => p?.length > 2).map(facing); return [...all.flatMap((p) => [...p, p[0]]), ...all.slice(0, -1).reverse().map((p) => p[0])]; };

// ---- kinds of town ----
// block: ground of one block in square units. bend: how far from straight and square a
// street may be. lane, street: widths. depth: front to back of a house. fade: how fast
// building thins toward the edge.
const STYLES = {
  medieval: { block: 900, bend: 0.8, lane: 1.9, street: 4.4, depth: 7.5, fade: 0.75 },
  planned: { block: 1500, bend: 0.05, lane: 2.4, street: 6, depth: 9, fade: 0.45 },
  desert: { block: 760, bend: 1, lane: 1.6, street: 4, depth: 6, fade: 0.55, courts: true },
  canal: { block: 1000, bend: 0.3, lane: 1.8, street: 4.6, depth: 8, fade: 0.6 },
  hill: { block: 700, bend: 0.6, lane: 1.7, street: 4, depth: 7, fade: 0.8 },
};
// What a quarter does to the blocks in it: grain scales their size, density replaces the town's own.
const QUARTERS = {
  mixed: {}, tenement: { grain: 0.75, density: 0.95 }, craft: { grain: 0.9, density: 0.75 }, estate: { grain: 3, build: "estate" }, garden: { grain: 2.2, build: "garden" },
  temple: { grain: 1.6, density: 0.7 }, camp: { grain: 1.2, density: 0.45 }, ruin: { build: "ruin" }, burnt: { build: "burnt" }, waste: { grain: 3, density: 0 },
};
// Tints of the plate. Night keeps the light for the lamps.
const DAY = { ground: "#f3e6c8", block: "#d9b596", blocks: ["#dfc0a2", "#d8b595", "#e6ccb0"], court: "#efdfbf", civic: "#7c5547", green: "#bcc496", tree: "#7c8d5b", water: "#a9c6c4", wall: "#cdbb9b", char: "#94816f", ink: "#3a2a1e", yard: "#ead9b6", road: "#f8eed6" };
const NIGHT = { ground: "#1d3a5c", block: "#0f2240", blocks: ["#0f2240", "#12284a", "#0c1c38"], court: "#1a3353", civic: "#2f4a70", green: "#173f4c", tree: "#0f2f3c", water: "#0b2338", wall: "#5d7ba0", char: "#17171f", ink: "#040a16", yard: "#234468", road: "#25456c", field: "#122541" };


// ---- growing the plan ----
/**
 * spec, every field but the edge of the town optional:
 *   seed, style, fabric     style is a key of STYLES; fabric overrides single measures of it
 *   wall      { line, width, towers, tower, ditch }   the closed line of the wall. towers is how far apart they
 *             stand, tower "round", "square" or "bastion", ditch { width, water }
 *   bounds    the edge of an open town, in place of a wall
 *   water     [{ id, line, width }] rivers and canals, or [{ id, outline }] for sea, lake and basin
 *   gates     [{ id, at, road }]   road runs outward from the gate; houses gather along it
 *   streets   [{ id, line, width }]   points, or ids of gates, squares and landmarks
 *   squares   [{ id, at, size, turn }] or [{ id, outline }]
 *   quarters  [{ id, at, kind, density, grain, outline }]   without an outline a block joins the nearest
 *   landmarks [{ id, at, kind, size, turn, yard }]   see PLANS
 *   terraces  [{ line, closed, height, side }]   a step in the ground. The slope falls outward from a closed line, else to
 *             the right of the line, or with side -1 to its left. height is how far it reaches
 *   grid      { turn, step, within }   straight streets at even distances, for a planned town or quarter
 *   piers     [{ at, to, width }]   lamps   the colour of the light at night
 *   land      [outline], the shore as in land.json, so that nothing is built on the sea
 *   keep      [[x, y, w, h]], boxes to leave free of fields: the title, the compass   fields: false for none
 */
function city(spec) {
  const style = { ...STYLES[spec.style || "medieval"], ...spec.fabric }, rnd = dice(spec.seed ?? 7);
  if (!STYLES[spec.style || "medieval"]) throw Error(`city: no style "${spec.style}"; use ${Object.keys(STYLES).join(", ")}`);
  const rim = facing(spec.wall?.line || spec.bounds || fail("city: give a wall or bounds"));
  const works = spec.wall?.tower === "bastion", wall = spec.wall && { width: works ? 9 : 4, towers: works ? 150 : 62, tower: "round", ...spec.wall, line: rim };
  const list = (key) => (spec[key] || []).map((r) => ({ ...r }));
  const water = list("water"), squares = list("squares"), landmarks = list("landmarks"), quarters = list("quarters"), gates = list("gates"), streets = list("streets"), terraces = list("terraces").map((t) => ({ height: 9, ...t, ...(t.closed ? { line: facing(t.line), path: closed(facing(t.line)), side: -1 } : { path: t.line }) }));
  for (const q of quarters) if (q.kind && !QUARTERS[q.kind]) throw Error(`city: quarter ${q.id} has no kind "${q.kind}"; use ${Object.keys(QUARTERS).join(", ")}`);
  for (const l of landmarks) if (!PLANS[l.kind]) throw Error(`city: landmark ${l.id} has no kind "${l.kind}"; use ${Object.keys(PLANS).join(", ")}`);
  for (const g of gates) { const e = toLine(g.at, rim, true), a = rim[(e.i + rim.length - 1) % rim.length], b = rim[e.i], l = dist(a, b) || 1; g.at = lerp(a, b, e.t); g.out = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }
  for (const s of squares) { s.outline ||= turnedBox(s.at, s.size || [46, 34], s.turn); s.at ||= middle(s.outline); }

  const spots = new Map([...gates, ...squares, ...landmarks, ...quarters].filter((r) => r.at).map((r) => [r.id, r.at]));
  const spot = (id) => spots.get(id) || fail(`city: nothing called "${id}" has a place`);
  const heart = spec.heart || squares[0]?.at || middle(rim);
  for (const s of streets) s.line = smooth(s.line.map((p) => (typeof p === "string" ? spot(p) : p)), 24);
  for (const w of water) if (w.line) w.line = simplify(smooth(w.line, 14), 0.35);

  let faces = [{ pts: rim, side: rim.map(() => ({ w: wall ? wall.width / 2 + 3.4 : 1, kind: "wall" })) }];
  const slice = (path, side) => { faces = faces.flatMap((f) => cut(f, path, side)); };
  const wet = (p) => Boolean(spec.land && !spec.land.some((l) => inside(l, p))) || water.some((w) => (w.line ? toLine(p, w.line).d < w.width / 2 : inside(w.outline, p)));
  // A closed line has to start where it meets a street. When it meets none, one is laid through its middle.
  const enclose = (outline, side, drop) => {
    const loop = (pts) => [...pts, pts[0]], c = middle(outline);
    let hit = faces.flatMap((f) => meets(f.pts, loop(outline)))[0];
    if (!hit) {
      const f = faces.find((g) => inside(g.pts, c));
      if (f) { const d = frame(outline).u, far = 2000, path = [[c[0] - d[0] * far, c[1] - d[1] * far], [c[0] + d[0] * far, c[1] + d[1] * far]]; faces = faces.flatMap((g) => (g === f ? cut(g, path, { w: style.lane, kind: "lane" }) : [g])); }
      hit = faces.flatMap((g) => meets(g.pts, loop(outline)))[0];
    }
    if (hit) {
      const e = toLine(hit.at, outline, true), k = e.i, before = outline[(k + outline.length - 1) % outline.length], l = dist(before, outline[k]) || 1;
      const a = lerp(before, outline[k], Math.max(0, e.t - 0.3 / l)), b = lerp(before, outline[k], Math.min(1, e.t + 0.3 / l));
      slice([a, ...outline.slice(k), ...outline.slice(0, k), b], side);
    }
    if (drop) faces = faces.filter((f) => !inside(outline, core(f.pts)));
  };
  // A street that stops short in open ground is carried on until it meets something.
  const reach = (line_) => {
    const end = (p, q) => {
      const l = dist(p, q) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], near = Math.min(...faces.map((f) => toLine(q, f.pts, true).d));
      if (near < 9 || !faces.some((f) => inside(f.pts, q))) return [q[0] + u[0] * 9, q[1] + u[1] * 9];
      const s = Math.min(...faces.flatMap((f) => meets(f.pts, [q, [q[0] + u[0] * 900, q[1] + u[1] * 900]]).map((h) => h.s)));
      return Number.isFinite(s) ? [q[0] + u[0] * (s + 1), q[1] + u[1] * (s + 1)] : q;
    };
    return [end(line_[1], line_[0]), ...line_, end(line_.at(-2), line_.at(-1))];
  };

  for (const w of water) if (w.line) slice(reach(w.line), { w: w.width / 2 + (w.quay ?? 3), kind: "water" });
  for (const s of streets) slice(reach(s.line), { w: (s.width || style.street) / 2, kind: "street" });
  if (spec.grid) {
    const { turn = 0, step = [58, 42], within } = spec.grid, c = within ? middle(within) : heart, u = [Math.cos(rad(turn)), Math.sin(rad(turn))], v = [-u[1], u[0]];
    for (const [d, e, gap] of [[u, v, step[1]], [v, u, step[0]]]) for (let k = -40; k <= 40; k++) {
      const o = [c[0] + e[0] * gap * (k + 0.5), c[1] + e[1] * gap * (k + 0.5)], path = [[o[0] - d[0] * 1500, o[1] - d[1] * 1500], [o[0] + d[0] * 1500, o[1] + d[1] * 1500]];
      faces = faces.flatMap((f) => (within && !inside(within, core(f.pts)) ? [f] : cut(f, path, { w: style.lane, kind: "lane" })));
    }
  }
  for (const w of water) if (w.outline) enclose(w.outline, { w: w.quay ?? 4, kind: "water" }, true);
  const yards = [];
  for (const s of squares) enclose(s.outline, { w: 0.6, kind: "square" }, true);
  for (const l of landmarks) {
    l.size ||= PLANS[l.kind].size; l.turn ??= streetTurn(l.at);
    if (l.yard === false) continue;
    const m = l.margin ?? 5;
    l.yardLine = l.precinct || turnedBox(l.at, [l.size[0] + 2 * m, l.size[1] + 2 * m], l.turn);
    enclose(l.yardLine, { w: 1, kind: "yard" }, true); yards.push(l.yardLine);
  }
  // The slope below a terrace is left bare, the ground above it is not.
  for (const t of terraces) { const mark = { w: 2.6, kind: "terrace", t }; if (t.closed) enclose(t.line, mark); else slice(reach(t.line), mark); }
  for (const f of faces) {
    const c = core(f.pts);
    f.side = f.side.map((s) => {
      if (s.kind !== "terrace") return s;
      const path = s.t.path, e = toLine(c, path), [a, b] = [path[e.i - 1], path[e.i]], below = ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * (s.t.side || 1) > 0;
      return { ...s, w: below ? s.t.height * 0.8 : 2.2 };
    });
  }

  // How built up a point is: 1 at the heart, falling to the edge of the town, and higher along the main streets.
  const quarterAt = (p) => quarters.find((q) => q.outline && inside(q.outline, p)) || quarters.filter((q) => !q.outline && q.at && (!q.r || dist(q.at, p) < q.r)).sort((a, b) => dist(a.at, p) - dist(b.at, p))[0];
  const density = (p, q) => {
    const own = q && (q.density ?? QUARTERS[q.kind || "mixed"].density), r = dist(heart, p), e = toLine(p, rim, true).d, t = r / (r + e || 1);
    const street = Math.min(...streets.map((s) => toLine(p, s.line).d), 99);
    const loose = wall ? 0 : Math.max(0, t - 0.8) * 2; // an open town frays at its edge
    return Math.max(0, Math.min(1, (own ?? 1.12 - style.fade * t ** 2.2) - loose + (own === 0 ? 0 : street < 26 ? 0.14 : 0)));
  };
  // A plate holds about 440 blocks, or 340 when each needs a rim of its own. The blocks of a larger town are larger.
  const ground = Math.max(style.block, (signed(rim) * 0.86) / (wall ? 440 : 340)), blocks = [];
  // A face that meets the water in one corner has no side along it, so that corner is moved back to the quay.
  const dry = (p) => { for (const w of water) if (w.line) { const e = toLine(p, w.line), d = w.width / 2 + 2; if (e.d < d && e.d > 0.01) { const q = lerp(w.line[e.i - 1], w.line[e.i], e.t); p = lerp(q, p, d / e.d); } } return p; };
  const divide = (face, deep) => {
    const pts = inset(face.pts, face.side.map((s) => s.w))?.map(dry);
    if (!pts || deep > 14) return;
    const c = core(pts), q = quarterAt(c), kind = QUARTERS[q?.kind || "mixed"], d = density(c, q), size = signed(pts);
    if (size < 24 || (!wall && d < rnd(0, 0.24) && toLine(c, rim, true).d < 60)) return;
    const f = frame(face.pts), goal = ground * (q?.grain ?? kind.grain ?? 1) * (1 + Math.max(0, 0.6 - d) * 2);
    if (size < goal * rnd(0.85, 1.5) || f.long < 17) { blocks.push({ pts, side: face.side, c, q, d, build: kind.build }); return; }
    // The cut runs across the long way of the piece, near its middle, and bends a little.
    const at = f.long * rnd(-0.13, 0.13) * Math.min(1, style.bend + 0.2), lean = rad(rnd(-13, 13) * style.bend), v = [f.v[0] * Math.cos(lean) - f.v[1] * Math.sin(lean), f.v[0] * Math.sin(lean) + f.v[1] * Math.cos(lean)];
    const m = [f.c[0] + f.u[0] * at, f.c[1] + f.u[1] * at], knee = rnd(-3.4, 3.4) * style.bend, L = f.short * 0.75 + 20, end = (k) => [m[0] + v[0] * L * k, m[1] + v[1] * L * k];
    const parts = cut(face, style.bend > 0.2 ? [end(-1), [m[0] + f.u[0] * knee, m[1] + f.u[1] * knee], end(1)] : [end(-1), end(1)], { w: (deep < 2 ? style.street * 0.8 : style.lane) / 2 + (d < 0.4 ? 0.5 : 0), kind: "lane" });
    if (parts.length < 2) { blocks.push({ pts, side: face.side, c, q, d, build: kind.build }); return; }
    parts.forEach((p) => divide(p, deep + 1));
  };
  faces.forEach((f) => divide(f, 0));

  function streetTurn(p) {
    const near = streets.map((s) => ({ s, ...toLine(p, s.line) })).sort((a, b) => a.d - b.d)[0];
    if (!near) return 0;
    const [a, b] = [near.s.line[near.i - 1], near.s.line[near.i]];
    return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  }
  // Where a street crosses water there is a bridge, and where it crosses the wall there should be a gate.
  const bridges = [...streets.map((s) => s.line), ...gates.filter((g) => g.road).map((g) => [g.at, ...g.road]), ...(spec.bridges || []).map((b) => b.line)].flatMap((path) => water.filter((w) => w.line).flatMap((w) => crossings(path, w.line).map(({ at, dir, bank }) => {
    const slant = Math.max(0.5, Math.abs(dir[0] * bank[1] - dir[1] * bank[0]));
    return { at, dir, length: w.width / slant + 7, width: 5.4 };
  })));
  const plan = { spec, style, rim, wall, water, gates, streets, squares, landmarks, quarters, terraces, yards, blocks, bridges, heart, spot, wet, density, quarterAt };
  // What the author has to put right: the drawing would contradict itself.
  const polarOf = ([x, y], r, a) => [x + r * Math.cos(rad(a)), y + r * Math.sin(rad(a))];
  // A canal may pass between the corners of a large building, so the heart of it is walked too.
  // Its edge is let off, since a warehouse may stand with its foot in the canal.
  const walked = (l) => { const box = turnedBox(l.at, l.size.map((v) => v * 0.4), l.turn); return [l.at, ...box.flatMap((p, i) => times(6, (k) => lerp(p, box[(i + 1) % 4], k / 6)))]; };
  // The water begins within so many units of a point.
  plan.byWater = (p, most = 14) => wet(p) || times(24, (i) => polarOf(p, most, i * 15)).some(wet) || times(12, (i) => polarOf(p, most / 2, i * 30)).some(wet);
  plan.faults = [
    ...landmarks.filter((l) => turnedBox(l.at, l.size, l.turn).some(wet) || walked(l).some(wet)).map((l) => `${l.name || l.id} stands in the water.`),
    ...(spec.piers || []).filter((p) => !wet(p.to) && !wet(p.at)).map((p) => `The pier from ${p.at.map(Math.round)} to ${p.to.map(Math.round)} never reaches the water.`),
    ...(spec.piers || []).filter((p) => (wet(p.to) || wet(p.at)) && !plan.byWater(wet(p.to) ? p.at : p.to)).map((p) => `The pier from ${p.at.map(Math.round)} begins inland. Start it at the bank.`),
    ...(spec.piers || []).filter((p) => wet(p.at) && wet(p.to) && times(24, (i) => polarOf(p.at, 14, i * 15)).every(wet) && times(24, (i) => polarOf(p.to, 14, i * 15)).every(wet)).map((p) => `The pier from ${p.at.map(Math.round)} stands off the bank, in open water.`),
    ...landmarks.flatMap((l, i) => landmarks.slice(i + 1).filter((m) => dist(l.at, m.at) < (Math.min(...l.size) + Math.min(...m.size)) / 2).map((m) => `${l.name || l.id} stands on ${m.name || m.id}.`)),
    ...(wall ? streets.flatMap((s) => crossings(s.line, closed(rim)).filter((c) => !gates.some((g) => dist(g.at, c.at) < 12)).map((c) => `${s.name || s.id} goes through the wall at ${c.at.map(Math.round)}, where there is no gate.`)) : []),
  ];
  const ditch = wall?.ditch && { width: 9, water: true, ...wall.ditch };
  plan.moats = ditch ? moat(plan, ditch) : []; plan.ditch = ditch;
  plan.draw = (options) => draw(plan, options);
  plan.walk = (a, b, options) => walker(plan)(typeof a === "string" ? spot(a) : a, typeof b === "string" ? spot(b) : b, options);
  // The stretch of wall between two points, the short way round.
  plan.along = (a, b) => {
    const loop = closed(rim), l = lengthOf(loop), [s, e] = [a, b].map((p) => alongOf(typeof p === "string" ? spot(p) : p, loop)), ahead = (e - s + l) % l, short = Math.min(ahead, l - ahead), from = ahead <= l / 2 ? s : e, n = Math.max(2, Math.ceil(short / 8)), path = times(n + 1, (i) => pointAt(loop, (from + (short * i) / n) % l).at);
    return from === s ? path : path.reverse();
  };
  plan.titles = (options) => titles(plan, options);
  return plan;
}
function fail(message) { throw Error(message); }
// A point well inside a shape: its middle, or if that lies outside, the middle of its widest slice.
function core(pts) {
  const c = middle(pts);
  if (inside(pts, c)) return c;
  const ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
  let best = [0, c];
  for (let k = 1; k < 8; k++) {
    const y = lo + ((hi - lo) * k) / 8 + 0.013, xs = meets(pts, [[-3000, y], [4000, y]]).map((h) => h.at[0]);
    for (let i = 1; i < xs.length; i += 2) if (xs[i] - xs[i - 1] > best[0]) best = [xs[i] - xs[i - 1], [(xs[i] + xs[i - 1]) / 2, y]];
  }
  return best[1];
}
function turnedBox([x, y], [w, h], turn = 0) {
  const c = Math.cos(rad(turn)), s = Math.sin(rad(turn));
  return box(-w / 2, -h / 2, w, h).map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
}
function crossings(a, b) {
  const out = [];
  for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++) {
    const [p, q, r, s] = [a[i - 1], a[i], b[j - 1], b[j]], k = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
    if (Math.abs(k) < 1e-9) continue;
    const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / k, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / k;
    if (t >= 0 && t < 1 && u >= 0 && u < 1) { const unit = (m, n) => { const l = dist(m, n) || 1; return [(n[0] - m[0]) / l, (n[1] - m[1]) / l]; }; out.push({ at: lerp(p, q, t), dir: unit(p, q), bank: unit(r, s) }); }
  }
  return out;
}

// ---- great buildings, seen from above ----
// Each gives { solid, open, lines } about its own middle, in a box [w, h].
const PLANS = {
  church: { size: [30, 17], solid: ([w, h]) => [[[-w / 2, -h * 0.2], [w * 0.06, -h * 0.2], [w * 0.06, -h / 2], [w * 0.28, -h / 2], [w * 0.28, -h * 0.2], [w * 0.42, -h * 0.17], [w / 2, 0], [w * 0.42, h * 0.17], [w * 0.28, h * 0.2], [w * 0.28, h / 2], [w * 0.06, h / 2], [w * 0.06, h * 0.2], [-w / 2, h * 0.2]], box(-w / 2 - 2, -h * 0.27, w * 0.16, h * 0.54)], lines: ([w, h]) => [[[-w * 0.36, 0], [w * 0.42, 0]], [[w * 0.17, -h * 0.44], [w * 0.17, h * 0.44]]] },
  temple: { size: [28, 28], solid: ([w, h]) => [ring(0, 0, w / 2, h / 2, 8)], open: ([w, h]) => [ring(0, 0, w * 0.34, h * 0.34, 16)], dome: ([w]) => w * 0.25 },
  palace: { size: [46, 34], solid: ([w, h]) => [box(-w / 2, -h / 2, w, h)], open: ([w, h]) => [box(-w * 0.3, -h * 0.26, w * 0.6, h * 0.52)], lines: ([w, h]) => [[[-w * 0.4, -h * 0.38], [w * 0.4, -h * 0.38], [w * 0.4, h * 0.38], [-w * 0.4, h * 0.38], [-w * 0.4, -h * 0.38]]], corners: true },
  keep: { size: [26, 26], solid: ([w, h]) => [box(-w / 2, -h / 2, w, h)], open: ([w, h]) => [box(-w * 0.24, -h * 0.24, w * 0.48, h * 0.48)], corners: "round" },
  tower: { size: [13, 13], solid: ([w]) => [ring(0, 0, w / 2, w / 2, 14)], open: ([w]) => [ring(0, 0, w * 0.26, w * 0.26, 10)] },
  hall: { size: [28, 13], solid: ([w, h]) => [box(-w / 2, -h / 2, w, h)], lines: ([w, h]) => [[[-w / 2, 0], [w / 2, 0]], ...times(4, (i) => [[-w * 0.3 + i * w * 0.2, -h / 2], [-w * 0.3 + i * w * 0.2, h / 2]])] },
  theatre: { size: [30, 30], solid: ([w]) => [[...arcAt(w / 2, 180, 360, 14), ...arcAt(w * 0.24, 360, 180, 10)], box(-w * 0.42, w * 0.08, w * 0.84, w * 0.14)], lines: ([w]) => [arcAt(w * 0.41, 180, 360, 14), arcAt(w * 0.33, 180, 360, 12)] },
  arena: { size: [44, 32], solid: ([w, h]) => [ring(0, 0, w / 2, h / 2, 22)], open: ([w, h]) => [ring(0, 0, w * 0.27, h * 0.25, 18)], lines: ([w, h]) => [closed(ring(0, 0, w * 0.42, h * 0.41, 22)), closed(ring(0, 0, w * 0.35, h * 0.33, 20))] },
  barracks: { size: [40, 30], solid: ([w, h]) => [box(-w / 2, -h / 2, w, h * 0.2), box(-w / 2, -h * 0.1, w, h * 0.2), box(-w / 2, h * 0.3, w, h * 0.2)] },
  mound: { size: [30, 26], solid: ([w, h]) => [ring(0, 0, w / 2, h / 2, 16)], lines: ([w, h]) => times(18, (i) => { const a = rad(i * 20); return [[Math.cos(a) * w * 0.44, Math.sin(a) * h * 0.44], [Math.cos(a) * w * 0.28, Math.sin(a) * h * 0.28]]; }), tone: "green" },
  steps: { size: [34, 34], solid: ([w, h]) => [box(-w / 2, -h / 2, w, h)], lines: ([w, h]) => [0.38, 0.27, 0.16, 0.07].map((k) => closed(box(-w * k, -h * k, w * 2 * k, h * 2 * k))) },
  house: { size: [12, 9], solid: ([w, h]) => [box(-w / 2, -h / 2, w, h)], lines: ([w]) => [[[-w / 2, 0], [w / 2, 0]]] },
  monument: { size: [8, 8], solid: ([w]) => [ring(0, 0, w * 0.24, w * 0.24, 8)], lines: ([w]) => [closed(ring(0, 0, w / 2, w / 2, 12))] },
};
const closed = (p) => [...p, p[0]];
const arcAt = (r, from, to, n) => times(n + 1, (i) => { const a = rad(from + ((to - from) * i) / n); return [r * Math.cos(a), r * Math.sin(a)]; });


// ---- building up a block ----
// The nearer a block stands to the heart, the more of its edge is built on. At the
// edge of the town a few houses are left, each in its garden.
function build(plan, b, rnd) {
  const { style } = plan, out = { solid: [], court: [], green: [], char: [], open: [], fine: [], pen: [], trees: [] }, f = frame(b.pts), at = (u, v) => [f.c[0] + f.u[0] * u + f.v[0] * v, f.c[1] + f.u[1] * u + f.v[1] * v];
  const quad = (u, v, w, h) => [at(u - w / 2, v - h / 2), at(u + w / 2, v - h / 2), at(u + w / 2, v + h / 2), at(u - w / 2, v + h / 2)];
  const scatter = (n, r = 2.1) => times(n * 3, () => at(rnd(-0.5, 0.5) * f.long, rnd(-0.5, 0.5) * f.short)).filter((p) => inside(b.pts, p) && toLine(p, b.pts, true).d > r).slice(0, n);
  const depth = style.depth * rnd(0.85, 1.2), kind = b.build;
  if (kind === "ruin") {
    // Stumps of wall where the houses stood.
    b.pts.forEach((p, i) => { const q = b.pts[(i + 1) % b.pts.length], n = Math.round(dist(p, q) / 8); for (let k = 0; k < n; k++) if (rnd() < 0.42) out.pen.push([lerp(p, q, k / n), lerp(p, q, (k + rnd(0.4, 0.9)) / n)]); });
    times(Math.round(signed(b.pts) / 330), () => { const c = at(rnd(-0.32, 0.32) * f.long, rnd(-0.32, 0.32) * f.short), w = rnd(4, 9), h = rnd(3, 7); out.pen.push(...[[c, [c[0] + f.u[0] * w, c[1] + f.u[1] * w]], [c, [c[0] + f.v[0] * h, c[1] + f.v[1] * h]]]); });
    out.trees.push(...scatter(Math.round(signed(b.pts) / 420)));
    return out;
  }
  if (kind === "burnt") { out.char.push(b.pts); const c = inset(b.pts, depth * 0.8); if (c && signed(c) > 30) out.open.push(c); return out; }
  if (kind === "estate") {
    // A house in its own park: a forecourt, a formal garden behind and an avenue between.
    out.green.push(b.pts); out.fine.push(closed(b.pts));
    const w = Math.min(f.long * 0.42, 34), h = Math.min(f.short * 0.3, 15), k = rnd() < 0.5 ? 1 : -1, u = -k * f.long * 0.12;
    out.solid.push(quad(u, 0, h * 0.62, w * 0.86), quad(u - k * h * 0.6, w * 0.36, h * 0.9, w * 0.17), quad(u - k * h * 0.6, -w * 0.36, h * 0.9, w * 0.17));
    out.court.push(quad(u - k * h * 0.85, 0, h * 1.1, w * 0.5));
    for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { const p = quad(u + k * (h * 0.9 + 6 + i * 11), (j - 0.5) * 11, 9, 9); if (p.every((q) => inside(b.pts, q))) out.court.push(p); }
    const edge = inset(b.pts, 3.4); if (edge) { const l = lengthOf(closed(edge)); for (let a = 0; a < l; a += 9.5) out.trees.push(pointAt(closed(edge), a).at); }
    return out;
  }
  if (kind === "garden" || b.d < 0.12) {
    out.green.push(b.pts);
    if (kind === "garden") { const bed = inset(b.pts, 2); if (bed) out.fine.push(...[[at(-f.long, 0), at(f.long, 0)], [at(0, -f.short), at(0, f.short)]].flatMap((walk) => runs(walk, bed))); for (let u = -f.long / 2 + 5; u < f.long / 2; u += 9) for (let v = -f.short / 2 + 5; v < f.short / 2; v += 9) { const p = at(u, v); if (Math.abs(u) > 2.6 && Math.abs(v) > 2.6 && inside(b.pts, p) && toLine(p, b.pts, true).d > 2.4) out.trees.push(p); } }
    else out.trees.push(...scatter(Math.round(signed(b.pts) / 380)));
    return out;
  }
  if (b.d > 0.64) {
    out.solid.push(b.pts);
    const c = inset(b.pts, depth);
    if (style.courts) {
      // Houses that turn their backs to the lane, each round a small court of its own.
      const step = rnd(10, 13);
      for (let u = -f.long / 2 + step * 0.6; u < f.long / 2; u += step) for (let v = -f.short / 2 + step * 0.6; v < f.short / 2; v += step) { const q = quad(u + rnd(-1.5, 1.5), v + rnd(-1.5, 1.5), rnd(3.4, 5.4), rnd(3, 4.6)); if (rnd() < 0.8 && q.every((p) => inside(b.pts, p) && toLine(p, b.pts, true).d > 2)) out.court.push(q); }
    } else if (c && signed(c) > 34 && frame(c).short > 3.4) (rnd() < 0.3 ? out.green : out.court).push(c);
    if (!style.courts) out.party = partyWalls(b.pts, c ? depth : f.short * 0.5, rnd);
    return out;
  }
  // Rows of houses along the streets, with yards and gardens behind them.
  const back = inset(b.pts, depth * 0.55); if (back) (rnd() < 0.75 ? out.green : out.court).push(b.d < 0.4 ? b.pts : back);
  b.pts.forEach((p, i) => {
    const q = b.pts[(i + 1) % b.pts.length], l = dist(p, q), n = Math.max(1, Math.round(l / rnd(12, 20)));
    if (l < 7) return;
    const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], v = [-u[1], u[0]], deep = Math.min(depth * rnd(0.8, 1.1), f.short * 0.42);
    for (let k = 0; k < n; k++) {
      if (rnd() > b.d * 1.35) continue;
      const loose = b.d < 0.42, w = loose ? Math.min(l / n, rnd(6, 11)) : l / n, a = (l * k) / n + (loose ? rnd(0, l / n - w) : 0), back_ = loose ? rnd(0, 2.6) : 0;
      const on = (s, t) => [p[0] + u[0] * s + v[0] * t, p[1] + u[1] * s + v[1] * t];
      let [s, e] = [a, a + w];
      for (let go = 0; go < 4 && ![on(s, back_ + deep), on(e, back_ + deep)].every((c) => inside(b.pts, c)); go++) { s += w * 0.13; e -= w * 0.13; }
      if (e - s > 3.5 && inside(b.pts, on((s + e) / 2, back_ + deep))) out.solid.push([on(s, back_), on(e, back_), on(e, back_ + deep), on(s, back_ + deep)]);
    }
  });
  if (b.d < 0.5) out.trees.push(...scatter(Math.round(signed(b.pts) / 520)).filter((p) => !out.solid.some((r) => inside(r, p) || toLine(p, r, true).d < 2.4)));
  return out;
}
// The walls between neighbours, as one line that steps along the block.
function partyWalls(pts, depth, rnd) {
  const out = [pts[0]];
  let inner = false;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], l = dist(p, q), n = Math.floor((l - depth * 1.2) / rnd(9, 13)), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    for (let k = 0; k <= n; k++) { const s = depth * 0.6 + ((l - depth * 1.2) * (k + 0.5)) / (n + 1), a = [p[0] + u[0] * s, p[1] + u[1] * s], c = [a[0] - u[1] * depth, a[1] + u[0] * depth]; if (!inner && !inside(pts, c)) continue; if (inner && !inside(pts, c)) { out.push([out.at(-1)[0] + u[1] * depth, out.at(-1)[1] - u[0] * depth]); inner = false; continue; } out.push(...(inner ? [c, a] : [a, c])); inner = !inner; }
    if (inner) { out.push([out.at(-1)[0] + u[1] * depth, out.at(-1)[1] - u[0] * depth]); inner = false; }
    out.push(q);
  });
  return out;
}

// ---- drawing ----
const facet = (outlines, tint, hatch) => (outlines.length ? shape(seam(outlines), "facet", tint, hatch) : null);
const penned = (strokes, width, tint) => facet(strokes.map((s) => ribbon(s, width)), tint);
const rimmed = (by, fall) => (p) => shift(inset(p, -by) || p, fall * 0.9, fall * 1.15);
const leafy = ([x, y], r, turn) => ring(0, 0, r, r, 5).map(([a, b]) => [x + a * Math.cos(turn) - b * Math.sin(turn), y + a * Math.sin(turn) + b * Math.cos(turn)]);
// Strokes that start broad at the top of a slope and run out below it.
function slope(path, height, { gap = 4.2, rnd = dice(3), side = 1, width = 1.3 } = {}) {
  const l = lengthOf(path), out = [];
  for (let s = gap / 2; s < l; s += gap * rnd(0.8, 1.2)) { const { at, dir } = pointAt(path, s), n = [-dir[1] * side, dir[0] * side], k = height * rnd(0.65, 1.1), lean = rnd(-0.1, 0.1); out.push([[at[0] - dir[0] * width / 2, at[1] - dir[1] * width / 2], [at[0] + dir[0] * width / 2, at[1] + dir[1] * width / 2], [at[0] + (n[0] + dir[0] * lean) * k, at[1] + (n[1] + dir[1] * lean) * k]]); }
  return out;
}
// The stretches of a line left when gaps { s, r } are taken out of it.
function stretches(path, gaps) {
  const l = lengthOf(path), out = []; let from = 0;
  const part = (a, b) => { if (b - a < 2) return; let s = 0; const via = path.filter((p, i) => { if (i) s += dist(path[i - 1], p); return s > a + 0.2 && s < b - 0.2; }); out.push([pointAt(path, a).at, ...via, pointAt(path, b).at]); };
  for (const g of [...gaps].sort((a, b) => a.s - b.s)) { part(from, Math.max(from, g.s - g.r)); from = Math.max(from, g.s + g.r); }
  part(from, l);
  return out;
}
const alongOf = (p, path) => { const e = toLine(p, path), s = lengthOf(path.slice(0, e.i)); return s + dist(path[e.i - 1], path[e.i]) * e.t; };

// night: the town by lamplight. plain: blocks, water and wall only, for a small plan. light: fewer strokes.
// budget: KiB on the plate. loss: quarters shown burnt.
function draw(plan, { night = false, plain = false, light = plain, loss = [], ground = true, budget = plan.spec.budget ?? (night ? 172 : 180) } = {}) {
  const { spec, wall, rim, style } = plan, T = { ...(night ? NIGHT : DAY), ...spec.tints }, rnd = dice((spec.seed ?? 7) + 11), P = [], over = [];
  const add = (...parts) => P.push(...parts.flat().filter(Boolean));
  // A river ends where the sea begins, and opens towards it.
  const W = plan.water.filter((w) => w.line).flatMap((w) => (spec.land ? spec.land.flatMap((l) => runs(reachOut(w.line), l).map((path) => seaward({ line: path, width: w.width }, l))) : [w]));
  // Relief and Ink have no night of their own, so the plan lays one: over the land, or in place of it.
  if (night && ground) add(spec.land ? times(3, () => shape(box(-10, -10, 1420, 980), "glow", "#081a33")) : shape(box(-10, -10, 1420, 980), "facet", T.field));

  // The country: fields, roads and the houses along them.
  const roads = plan.gates.filter((g) => g.road).map((g) => smooth([g.at, ...g.road], 18)), outside = { solid: [], green: [], trees: [] };
  if (!plain) {
    if (spec.fields !== false) for (const [i, f] of fields(plan, roads, rnd).entries()) {
      // Each field is ruled one way or the other, or dotted as an orchard.
      const n = 7, row = (q, k) => [lerp(q[i % 2], q[(i % 2) + 1], (k + 0.5) / n), lerp(q[((i % 2) + 3) % 4], q[((i % 2) + 2) % 4], (k + 0.5) / n)];
      if (i === 2) { outside.trees.push(...f.flatMap((q) => times(4, (k) => row(q, k * 2)).flatMap(([a, b]) => times(4, (j) => lerp(a, b, (j + 0.5) / 4))))); over.push(...f.map((q) => line(half(closed(q)), 0.3))); }
      else over.push(...f.map((q) => line(half([...closed(q), ...times(n, (k) => (k % 2 ? row(q, k).reverse() : row(q, k))).flat()]), 0.3)));
    }
    for (const r of roads) suburb(plan, r, rnd, outside);
  }
  add(facet(outside.green, T.green));
  const { ditch } = plan, moats = Object.assign(plan.moats.map((m) => (spec.land || []).reduce((w, l) => (w.mouths ? w : seaward(w, l)), m)), { reach: plan.moats.reach });
  add(streams([...W, ...(ditch?.water ? moats : [])], T, plain));
  add(penned(roads, 4.4, T.ink), penned(roads, 3.1, T.road));

  const rest = { court: [], green: [], char: [], open: [], pen: [], trees: [] };
  // The ground inside the wall, its waters, squares and precincts.
  if (ditch) {
    if (!ditch.water) add(facet(moats.flatMap((m) => [...slope(m.line, ditch.width * 0.6, { side: -1, gap: light ? 11 : 3.6, width: light ? 2.2 : 1.1 }), ...(light ? [] : slope(beside(m.line, -ditch.width / 2), ditch.width * 0.4, { side: 1, gap: 3.6, width: 0.9 }))]), T.ink));
    const across = plan.gates.map((g) => [2, moats.reach + ditch.width + 3].map((k) => [g.at[0] + g.out[0] * k, g.at[1] + g.out[1] * k]));
    add(penned(across, 5, T.ink), penned(across, 3.6, T.road));
  }
  if (wall) add(shape(rim, "facet", night ? T.road : T.ground));
  else for (const [by, tint] of [[1.3, T.ink], [0, T.road]]) add(facet(plan.streets.map((s) => ribbon(s.line, (s.width || style.street) - 0.6 + by)), tint));
  if (night && wall) add(lamplight(plan, T, spec.lamps));
  add(facet([...plan.squares.filter((s) => s.kind !== "green").map((s) => s.outline), ...plan.yards], T.yard), facet(plan.squares.filter((s) => s.kind === "green").map((s) => s.outline), T.green));
  if (!plain) for (const s of plan.squares) dress(s, T, rest.trees, rest.court, over);
  // Two ranks of strokes: a close short one at the brink, and an open long one down the slope.
  for (const t of plan.terraces) add(facet([...(light ? [] : slope(t.path, t.height * 0.5, { rnd, side: t.side || 1, gap: 2.6, width: 1 })), ...slope(t.path, t.height, { rnd, side: t.side || 1, gap: light ? 9 : 5.2, width: light ? 2.4 : 1.5 })], T.ink), penned([t.path], 1.1, T.ink));

  // The blocks. All of one tint are one shape, so a whole town weighs little.
  const party = [], lost = new Set(loss), solids = T.blocks.map(() => []);
  for (const b of plan.blocks) {
    const hit = lost.has(b.q?.id), made = plain ? { solid: b.d > 0.12 && !["garden", "ruin", "estate"].includes(b.build) ? [b.pts] : [], green: ["garden", "estate"].includes(b.build) ? [b.pts] : [] } : build(plan, hit ? { ...b, build: "burnt" } : b, rnd);
    if (plain && hit) { rest.char.push(b.pts); continue; }
    solids[Math.floor(rnd(0, T.blocks.length)) % T.blocks.length].push(...made.solid);
    for (const key of Object.keys(rest)) rest[key].push(...(made[key] || []));
    for (const f of made.fine || []) over.push(line(f, 0.55));
    if (made.party) party.push({ d: b.d, pts: half(made.party) });
  }
  solids[0].push(...outside.solid); rest.trees.push(...outside.trees);
  // An open town has no ground of its own, so by night the lanes are the light rim of its blocks.
  if (night && !wall) add(facet(plan.blocks.map((b) => half(inset(b.pts, -2) || b.pts)), T.road), lamplight(plan, T, spec.lamps));
  add(facet(rest.green, T.green), facet(rest.char, T.char, "cross"), facet(rest.open, night ? "#221d22" : "#b7a690"));
  if (!plain) solids.forEach((s, i) => { solids[i] = s.map(half); });
  const most = light ? 220 : night ? 300 : 480;
  // By day every block has a shadow. By night it is dark itself, and a small plan has no room for it.
  const all = [...solids.flat()], edge = rimmed(0.35, 0.55); // a fine line all round, and a broad one away from the light
  add(!night && !plain && facet(all.map(edge), T.ink), solids.map((s, i) => facet(s, T.blocks[i])));
  add(!night && facet(rest.court.map((c) => shift(c, -0.4, -0.5)), T.ink), facet(rest.court, T.court), penned(rest.pen, 0.95, T.ink));
  add(facet(rest.trees.filter((_, i, a) => a.length < most || (i * most) % a.length < most).map((p) => leafy(p, rnd(1.7, 2.6), rnd(0, 6))), T.tree));

  // The river again, over the town and between its quays, so that no house stands in it.
  const within = W.flatMap((w) => runs(reachOut(w.line), rim).map((r) => ({ line: r, width: w.width, of: w })));
  // Where the sea is close to the wall the water runs on to its mouth, and not a fixed step past the wall.
  const onward = ({ line, width, of }) => {
    const long = reachOut(line, 7), ends = [0, 1].map((e) => of.mouths?.[e] && dist(of.line.at(-e), line.at(-e)) < 24);
    return { width, line: [ends[0] ? of.line[0] : long[0], ...line.slice(1, -1), ends[1] ? of.line.at(-1) : long.at(-1)], ...(ends.some(Boolean) && { mouths: ends.map((on, e) => (on ? of.mouths[e] : null)) }) };
  };
  add(facet(within.map((w) => ribbon(w.line, w.width + 4.4)), T.yard), streams(within.map(onward), T, plain));
  // Two short arms of stone keep the sand out of a canal.
  if (!plain) for (const arm of [...W, ...(ditch?.water ? moats : [])].flatMap(arms)) add(shape(arm, "masonry", T.wall));
  for (const w of plan.water) if (w.outline) {
    const at = (k) => [inset(w.outline, k)].filter(Boolean), soft = mix(T.water, T.ink, 0.42);
    add(facet(at(-1), T.ink), facet(at(0), T.water), ...(plain ? [] : [1.8, 5, 9.5].flatMap((k, i) => [facet(at(k), mix(T.water, soft, 1 - i * 0.3)), facet(at(k + 0.45), T.water)])));
  }
  for (const b of plan.bridges) { const n = [-b.dir[1], b.dir[0]], on = (s, t) => [b.at[0] + b.dir[0] * s + n[0] * t, b.at[1] + b.dir[1] * s + n[1] * t], L = b.length / 2, w = b.width / 2; add(shape([on(-L, -w), on(L, -w), on(L, w), on(-L, w)], "masonry", night ? mix(T.road, spec.lamps || LAMP, 0.62) : T.road)); if (!plain && b.length > 22) over.push(line([on(-L, -w + 1.1), on(L, -w + 1.1)], 0.3), line([on(-L, w - 1.1), on(L, w - 1.1)], 0.3)); }
  for (const p of spec.piers || []) add(p.ships !== false && !plain && moored(p, T, rnd, over), shape(ribbon([p.at, p.to], p.width || 6), "masonry", T.wall));
  if (wall) add(ramparts(plan, T, plain, over));
  if (night) add(shine(plan, T, spec.lamps));
  for (const l of plan.landmarks) { const made = monument(l, T, plain); add(made.parts); over.push(...made.over); }
  if (night) add(lamps(plan, T, spec.lamps, rnd));
  const plate = group(P, over);
  if (!party.length) return plate;
  // House by house from the heart outward, as far as the weight of a plate allows. The rest waits for a closer view.
  let left = budget * 1024 - weight(plate);
  const near = [], later = [];
  for (const h of party.sort((a, b) => b.d - a.d)) { const w = written(h.pts); if ((left -= w) > 0) near.push(h.pts); else later.push(h.pts); }
  return group(plate, chain(near).map((p) => line(p, 0.32)), chain(later).map((p) => line(p, 0.32, "wall", 1.6)));
}
// Close to the bytes that a part takes on the library's plate, where each point is a step from the last in whole units.
const written = (pts) => pts.reduce((s, p, i) => {
  if (!i) return 8;
  const [x, y] = [0, 1].map((k) => Math.round(p[k]) - Math.round(pts[i - 1][k]));
  return s + (x && y ? 1 + String(x).length + String(y).length + (y < 0 ? 0 : 1) : 1 + String(x || y).length);
}, 0) * 0.93;
const weight = ({ structures, lines }) => [...structures, ...lines].reduce((s, t) => s + ((t.minZoom ?? 1) > 1.35 ? 0 : 26 + written(t.points)), 2600);
// Closed lines strung together where they all but touch, so that they cost one stroke.
function chain(loops) {
  const left = loops.map((p) => p), out = [];
  while (left.length) {
    let run = left.shift();
    for (let go = true; go && run.length < 400;) {
      go = false;
      let best = [5, -1, 0];
      left.forEach((p, i) => { if (Math.abs(p[0][0] - run.at(-1)[0]) < 60 && Math.abs(p[0][1] - run.at(-1)[1]) < 60) p.forEach((q, k) => { const d = dist(q, run.at(-1)); if (d < best[0]) best = [d, i, k]; }); });
      if (best[1] >= 0) { const [p] = left.splice(best[1], 1), k = best[2]; run = [...run, ...p.slice(k), ...p.slice(1, k + 1)]; go = true; }
    }
    out.push(run);
  }
  return out;
}
// Ships lie along a pier, bow outward, each with its deck line and masts.
function moored(p, T, rnd, over) {
  const l = dist(p.at, p.to), u = [(p.to[0] - p.at[0]) / l, (p.to[1] - p.at[1]) / l], out = [];
  for (const k of [-1, 1]) for (let s = l * 0.42; s < l - 4; s += rnd(26, 34)) {
    if (rnd() < 0.25) continue;
    const L = rnd(16, 22), w = L * 0.17, o = k * ((p.width || 6) / 2 + w + 1.6), on = (a, b) => [p.at[0] + u[0] * (s + a) - u[1] * (o + b), p.at[1] + u[1] * (s + a) + u[0] * (o + b)];
    out.push(shape([on(-L / 2, -w * 0.7), on(-L / 2, w * 0.7), on(-L * 0.1, w), on(L * 0.28, w * 0.72), on(L / 2, 0), on(L * 0.28, -w * 0.72), on(-L * 0.1, -w)], "masonry", T.civic));
    over.push(line([on(-L * 0.42, 0), on(L * 0.62, 0)], 0.6), ...[-0.2, 0.14].map((a) => line([on(L * a, -w * 1.7), on(L * a, w * 1.7)], 0.7)));
  }
  return out;
}
// The parts of a line that run inside an outline.
function runs(path, outline) {
  const hits = meets(outline, path), l = lengthOf(path), ends = [0, ...hits.map((h) => h.s), l], out = [];
  for (let i = 1; i < ends.length; i++) if (ends[i] - ends[i - 1] > 1 && inside(outline, pointAt(path, (ends[i] + ends[i - 1]) / 2).at)) { let s = 0; const via = path.filter((p, k) => { if (k) s += dist(path[k - 1], p); return s > ends[i - 1] + 0.3 && s < ends[i] - 0.3; }); out.push([pointAt(path, ends[i - 1]).at, ...via, pointAt(path, ends[i]).at]); }
  return out;
}
const beside = (path, d) => ribbon(path, 2 * Math.abs(d)).slice(...(d < 0 ? [0, path.length] : [path.length])); // one side of a ribbon
const reachOut = (path, by = 0.2) => { const on = (a, b) => lerp(a, b, 1 + by / (dist(a, b) || 1)); return [on(path[1], path[0]), ...path.slice(1, -1), on(path.at(-2), path.at(-1))]; };
// Marks which ends of a water lie on a shore. A mouth is { land, wide }: how far each bank draws back.
function seaward(w, land) {
  const ends = [w.line[0], w.line.at(-1)].map((p) => (toLine(p, land, true).d < 1.5 ? { land, wide: Math.min(5, w.width * 0.2) } : null));
  return ends.some(Boolean) ? { ...w, mouths: ends } : w;
}
// Where a bank runs out into the sea: the first crossing of the shore, or its own end if it misses.
const landfall = (land, a, b) => meets(land, [a, b])[0]?.at;
// A water with k taken off its width. At a mouth both banks bend away and stop at the shore, each
// where it meets it, and between them the water ends along the shore itself. So it opens into the sea
// and leaves no stub, however slantwise it comes.
function course(w, k) {
  const h = (w.width - k) / 2, path = w.line, l = lengthOf(path), from = Math.min(l * 0.45, 16 + w.width);
  const across = (s, r) => { const { at, dir } = pointAt(path, s); return [-1, 1].map((m) => [at[0] - dir[1] * m * r, at[1] + dir[0] * m * r]); };
  // The end e as two banks, each from inland out to the shore, and the shore between them.
  const mouth = (e) => {
    if (!w.mouths[e]) return { banks: across(e ? l : 0, h).map((p) => [p]), between: [] };
    const { land, wide } = w.mouths[e], end = pointAt(path, e ? l : 0), out = e ? end.dir : end.dir.map((v) => -v), sea = ([x, y]) => [x + out[0] * 1.8, y + out[1] * 1.8];
    const pairs = [from, ...[16, 11, 7, 3.5].filter((d) => d < from)].map((d) => across(e ? l - d : d, h + wide * (1 - Math.min(d, 16) / 16) ** 2)), hits = [];
    const banks = [0, 1].map((i) => {
      const own = pairs.map((p) => p[i]), last = own.at(-1), far = [...own, [last[0] + out[0] * (2 * w.width + 16), last[1] + out[1] * (2 * w.width + 16)]], hit = meets(land, far)[0];
      let s = 0;
      if (!hit) return own;
      hits.push(hit);
      return [...far.filter((p, j) => { if (j) s += dist(far[j - 1], p); return s < hit.s - 0.5; }), sea(hit.at)];
    });
    const [a, b] = hits, n = land.length;
    if (!b || a.i === b.i) return { banks, between: [] };
    const up = times((b.i - a.i + n) % n, (j) => land[(a.i + 1 + j) % n]), down = times((a.i - b.i + n) % n, (j) => land[(a.i - j + n) % n]);
    // A little way out, so that the line of the shore does not bar the mouth.
    return { banks, between: (up.length <= down.length ? up : down).map(sea) };
  };
  const [start, stop] = [mouth(0), mouth(1)], along = [[], []];
  let s = 0;
  for (let i = 1; i < path.length - 1; i++) {
    s += dist(path[i - 1], path[i]);
    if (s <= (w.mouths[0] ? from : 0) + 1 || s >= l - (w.mouths[1] ? from : 0) - 1) continue;
    const [a, b] = [path[i - 1], path[i + 1]], d = dist(a, b) || 1;
    [-1, 1].forEach((m, j) => along[j].push([path[i][0] - ((b[1] - a[1]) / d) * m * h, path[i][1] + ((b[0] - a[0]) / d) * m * h]));
  }
  const side = (j) => [...[...start.banks[j]].reverse(), ...along[j], ...stop.banks[j]];
  return [...side(0), ...stop.between, ...side(1).reverse(), ...[...start.between].reverse()];
}
// The arms of a mouth. A broad river has none.
function arms(w) {
  if (!w.mouths || w.width > 30) return [];
  return w.mouths.flatMap((m, e) => {
    if (!m) return [];
    const l = lengthOf(w.line), end = pointAt(w.line, e ? l : 0), out = e ? end.dir : end.dir.map((v) => -v), n = [-out[1], out[0]];
    return [-1, 1].map((hand) => {
      const r = w.width / 2 + m.wide + 1.6, p = [end.at[0] + n[0] * hand * r, end.at[1] + n[1] * hand * r], on = landfall(m.land, [p[0] - out[0] * 24, p[1] - out[1] * 24], [p[0] + out[0] * 30, p[1] + out[1] * 30]);
      if (!on) return null;
      const at = (s, t) => half([[on[0] + out[0] * s + n[0] * hand * t, on[1] + out[1] * s + n[1] * hand * t]])[0];
      return facing([at(-6, -1.5), at(6, -1.5), at(9.5, -2.4), at(12, 0), at(9.5, 2.4), at(6, 1.5), at(-6, 1.5)]);
    }).filter(Boolean);
  });
}
// All the waters of a town as one, so that a canal opens into a river. Inside the bank
// run finer lines, each a narrower stretch of water laid over the last.
function streams(list, T, plain) {
  const at = (k) => list.filter((w) => w.width > k + 1).map((w) => half(w.mouths ? course(w, k) : ribbon(w.line, w.width - k))), soft = mix(T.water, T.ink, 0.42);
  return [facet(at(-1.9), T.ink), facet(at(0), T.water), ...(plain ? [] : [2.8, 7.6].flatMap((k, i) => [facet(at(k), mix(T.water, soft, 1 - i * 0.3)), facet(at(k + 0.85), T.water)]))];
}
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
// Open ground outside the town: dry, on the sheet, and away from wall, ditch and river.
const open = (plan, [x, y], by = 4) => x > 18 && y > 18 && x < 1382 && y < 942 && !plan.wet([x, y]) && !inside(plan.rim, [x, y]) && [...plan.moats, ...plan.water].every((w) => !w.line || toLine([x, y], w.line).d > w.width / 2 + by) && !(plan.spec.keep || []).some(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h);
function fields(plan, roads, rnd) {
  const { rim, heart } = plan, out = [[], [], []], far = lengthOf(closed(rim)) / 2;
  const edge = (a) => { const d = [Math.cos(a), Math.sin(a)], h = meets(rim, [heart, [heart[0] + d[0] * far * 2, heart[1] + d[1] * far * 2]]).at(-1); return h ? h.s : 0; };
  const on = (a, r) => [heart[0] + Math.cos(a) * (edge(a) + r), heart[1] + Math.sin(a) * (edge(a) + r)];
  for (let a = 0; a < 6.2;) {
    const w = rnd(0.07, 0.15);
    if (rnd() < 0.34) { a += w * rnd(0.5, 1.6); continue; }
    let r = (plan.moats.reach || 12) + (plan.ditch?.width || 0) + rnd(8, 14);
    for (let k = 0; k < 5; k++) {
      const h = rnd(24, 46), g = 0.012, q = [on(a + g, r), on(a + w - g, r + rnd(-4, 4)), on(a + w - g, r + h - 3), on(a + g, r + h - 3 + rnd(-4, 4))];
      r += h;
      if (rnd() < 0.2 + k * 0.17 || q.some((c, i) => !open(plan, c, 6) || !open(plan, lerp(c, q[(i + 1) % 4], 0.5), 6)) || roads.some((p) => q.some((c) => toLine(c, p).d < 9) || p.some((c) => inside(q, c)))) continue;
      out[Math.floor(rnd(0, 3)) % 3].push(q);
    }
    a += w;
  }
  return out;
}
function suburb(plan, road, rnd, out) {
  const from = 12 + (plan.moats.reach || 0) + (plan.ditch?.width || 0), l = Math.min(lengthOf(road), from + (plan.spec.suburb ?? 150));
  for (let s = from; s < l; s += rnd(8, 12)) for (const k of [-1, 1]) {
    if (rnd() > 0.95 * (1 - (s - from) / (l - from)) ** 0.7) continue;
    const { at, dir } = pointAt(road, s), n = [-dir[1] * k, dir[0] * k], w = rnd(6, 9.5), h = rnd(5, 8), o = rnd(3.6, 5), on = (a, b) => [at[0] + dir[0] * a + n[0] * b, at[1] + dir[1] * a + n[1] * b];
    const q = [on(-w / 2, o), on(w / 2, o), on(w / 2, o + h), on(-w / 2, o + h)], g = [on(-w / 2, o + h), on(w / 2, o + h), on(w / 2, o + h + rnd(9, 16)), on(-w / 2, o + h + rnd(9, 16))];
    if ([...q, ...g].some((p) => !open(plan, p))) continue;
    out.solid.push(q); if (rnd() < 0.6) out.green.push(g); else if (rnd() < 0.5) out.trees.push(on(rnd(-2, 2), o + h + 6));
  }
}

// ---- walls ----
const gapsIn = (plan, path) => [...plan.gates.map((g) => ({ s: alongOf(g.at, path), r: 5.4, gate: g })), ...plan.water.filter((w) => w.line).flatMap((w) => crossings(path, w.line).map(({ at }) => ({ s: alongOf(at, path), r: w.width / 2 + 2 })))];
function ramparts(plan, T, plain, over) {
  const { wall, rim } = plan, path = closed(rim), gaps = gapsIn(plan, path), w = wall.width, parts = stretches(path, gaps);
  const out = [facet(parts.map((p) => shift(ribbon(p, w + 1.5), 0.4, 0.5)), T.ink), facet(parts.map((p) => ribbon(p, w)), T.wall)];
  if (!plain) for (const p of parts) over.push(...(wall.tower === "bastion" ? [-w * 0.32, w * 0.3] : [0]).map((d) => line(d ? beside(p, d) : p, 0.35)));
  if (!plain && wall.tower === "bastion") over.push(...parts.map((p) => line(beside(p, w * 0.1), 1.3, "rail")));
  const l = lengthOf(path), far = (s) => Math.min(...gaps.map((g) => Math.min(Math.abs(g.s - s), l - Math.abs(g.s - s)) - g.r), 99), towers = [];
  const n = Math.max(3, Math.round(l / wall.towers));
  times(n, (i) => ((i + 0.5) * l) / n).forEach((s) => { if (far(s) > 9) towers.push(pointAt(path, s)); });
  const size = w * 1.05 + 1.4, k = wall.towers / 118, works = wall.tower === "bastion";
  const on = ({ at, dir }) => (a, b) => [at[0] + dir[0] * a + dir[1] * b, at[1] + dir[1] * a - dir[0] * b]; // a along the wall, b out from it
  const form = (t) => {
    const p = on(t);
    if (works) return [[-15, -w / 2], [-11, 9], [-15, 12], [0, 25], [15, 12], [11, 9], [15, -w / 2]].map(([a, b]) => p(a * k, b * k));
    return wall.tower === "square" ? [p(-size, -size * 0.7), p(size, -size * 0.7), p(size, size * 1.2), p(-size, size * 1.2)] : ring(...p(0, 1), size, size, plain ? 6 : 10);
  };
  const made = towers.map(form), doors = [];
  if (works && !plain) over.push(...towers.map((t) => line([[-9, 3], [-7.6, 9.5], [-10, 12.6], [0, 21], [10, 12.6], [7.6, 9.5], [9, 3]].map(([a, b]) => on(t)(a * k, b * k)), 0.35)));
  for (const g of gaps) {
    if (!g.gate) continue;
    const t = pointAt(path, g.s), p = on(t), h = Math.max(5, w * 0.7), r = g.r - 1;
    // A gatehouse: two blocks and the way between them, with a tower at each outer corner.
    for (const e of [-1, 1]) { doors.push([p(e * r * 0.34, -h), p(e * (r + 4), -h), p(e * (r + 4), h), p(e * r * 0.34, h)]); made.push(ring(...p(e * (r + 3.4), h), 3.2, 3.2, 10)); }
  }
  out.push(facet(made.map(rimmed(0.75, 0.6)), T.ink), facet(made, T.wall), facet(doors.map(rimmed(0.6, 0.6)), T.ink), facet(doors, T.civic));
  return out;
}
// The middle line of the ditch, as far as it stands on dry ground.
function moat(plan, ditch) {
  const reach = plan.wall.tower === "bastion" ? (plan.wall.towers / 118) * 25 : plan.wall.width / 2 + 5.5, mid = inset(plan.rim, -reach - ditch.width / 2), path = mid && closed(mid), land = plan.spec.land;
  const parts = !path ? [] : land ? land.flatMap((l) => runs(path, l)) : [path];
  if (path && land && parts.length > 1 && dist(parts[0][0], parts.at(-1).at(-1)) < 1) parts.unshift([...parts.pop(), ...parts.shift().slice(1)]);
  return Object.assign(parts.map((line) => ({ line, width: ditch.width })), { reach });
}
// What stands in a square: a market has rows of stalls and a cross, a parade a border of trees, any other a fountain.
function dress(s, T, trees, stalls, over) {
  const f = frame(s.outline), at = (u, v) => [s.at[0] + f.u[0] * u + f.v[0] * v, s.at[1] + f.u[1] * u + f.v[1] * v], edge = inset(s.outline, 3.6);
  over.push(line(closed(s.outline), 0.45));
  if (s.kind === "bare") return;
  if (["parade", "green"].includes(s.kind) && edge) for (let a = 0, l = lengthOf(closed(edge)); a < l; a += 7.5) trees.push(pointAt(closed(edge), a).at);
  if (s.kind === "market") for (const v of [-0.24, 0.24]) for (let u = -f.long / 2 + 8; u < f.long / 2 - 7; u += 7) if (Math.abs(u) > 6) stalls.push([at(u, v * f.short - 1.6), at(u + 4.6, v * f.short - 1.6), at(u + 4.6, v * f.short + 1.6), at(u, v * f.short + 1.6)]);
  for (const r of [3.4, 1.5]) over.push(line(closed(ring(...s.at, r, r, 10)), 0.5));
}
function monument(l, T, plain) {
  const p = PLANS[l.kind], c = Math.cos(rad(l.turn)), s = Math.sin(rad(l.turn)), put = ([x, y]) => [round(l.at[0] + x * c - y * s), round(l.at[1] + x * s + y * c)], tint = p.tone ? T[p.tone] : l.tint || T.civic, [w, h] = l.size;
  const solid = p.solid(l.size).map((q) => q.map(put)), open = (p.open?.(l.size) || []).map((q) => q.map(put)), corner = p.corners ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => (p.corners === "round" ? ring((i * w) / 2, (j * h) / 2, w * 0.14, w * 0.14, 10) : box((i * w) / 2 - w * 0.09, (j * h) / 2 - w * 0.09, w * 0.18, w * 0.18)).map(put)) : [];
  const all = [...solid, ...corner];
  return { parts: [facet(all.map((q) => shift(inset(q, -0.5) || q, 0.7, 0.9)), T.ink), facet(all, tint), facet(open, T.court), p.dome && [shape(ring(...l.at, p.dome(l.size), p.dome(l.size), 18), "masonry", shade(tint, 1.3)), shape(ring(l.at[0] - 1, l.at[1] - 1, p.dome(l.size) * 0.4, p.dome(l.size) * 0.4, 10), "facet", shade(tint, 1.7))]], over: plain ? [] : (p.lines?.(l.size) || []).map((q) => line(q.map(put), 0.4)) };
}

// ---- night ----
const LAMP = "#ffd58a";
// The light lies on the streets, strongest in the middle.
function lamplight(plan, T, tint = LAMP) {
  return [[13, 0.3], [8.5, 0.55], [5, 0.85]].map(([w, k]) => facet(plan.streets.map((s) => half(ribbon(s.line, w))), mix(T.road, tint, k)));
}
// It also falls on the house fronts along the street, and hangs round each lamp in the mist.
function shine(plan, T, tint = LAMP) {
  const fronts = plan.blocks.filter((b) => b.d > 0.1 && !["burnt", "ruin", "garden"].includes(b.build)).flatMap((b) => {
    const pts = facing(b.pts);
    return pts.flatMap((p, i) => {
      const q = pts[(i + 1) % pts.length], l = dist(p, q), n = [-(q[1] - p[1]) / (l || 1), (q[0] - p[0]) / (l || 1)];
      if (l < 6 || ![0.15, 0.5, 0.85].every((t) => plan.streets.some((s) => toLine(lerp(p, q, t), s.line).d < (s.width || plan.style.street) / 2 + 5))) return [];
      const deep = (t, k) => { const [x, y] = lerp(p, q, t); return [x + n[0] * k, y + n[1] * k]; };
      return [half([deep(1 / l, 0.7), deep(1 - 1 / l, 0.7), deep(1 - 3 / l, 3.6), deep(3 / l, 3.6)])];
    });
  });
  const at = lampposts(plan), mist = (r, w, n) => shape(half(seam([...plan.streets.map((s) => facing(ribbon(s.line, w))), ...at.map(([x, y], i) => facing(ring(x, y, r + (i % 3), r + (i % 3), n)))])), "glow", tint);
  return [facet(fronts, mix(T.block, tint, 0.5)), mist(20, 24, 12), mist(12, 15, 10)];
}
function lampposts(plan) {
  const at = [];
  for (const s of plan.streets) { let k = 1; for (let a = 8, l = lengthOf(s.line); a < l; a += 24) { const p = pointAt(s.line, a), o = ((s.width || plan.style.street) / 2 - 0.4) * (k = -k); at.push([p.at[0] - p.dir[1] * o, p.at[1] + p.dir[0] * o]); } }
  for (const s of plan.squares) { const e = closed(inset(s.outline, 4) || s.outline), l = lengthOf(e), n = Math.max(4, Math.round(l / 24)); at.push(...times(n, (i) => pointAt(e, (i * l) / n).at)); }
  for (const g of plan.gates) at.push(g.at);
  return at.filter((p) => inside(plan.rim, p) || toLine(p, plan.rim, true).d < 4);
}
function lamps(plan, T, tint = LAMP, rnd) {
  const dry = lampposts(plan), lens = (x, y, long, wide, [u, v]) => [[x - u * long, y - v * long], [x - v * wide, y + u * wide], [x + u * long, y + v * long], [x + v * wide, y - u * wide]];
  // Windows are lit where people are about: many along the lamplit streets, few in the lanes behind.
  const panes = plan.blocks.filter((b) => b.d > 0.2 && !["burnt", "ruin", "garden"].includes(b.build)).flatMap((b) => times(7, () => {
    const p = lerp(b.c, b.pts[Math.floor(rnd(0, b.pts.length)) % b.pts.length], rnd(0.35, 0.86)), far = Math.min(...plan.streets.map((s) => toLine(p, s.line).d));
    return rnd() < 0.62 * Math.exp(-far / 34) + 0.05 && far > 6 ? [[p[0] - 1, p[1] - 0.8], [p[0] + 1, p[1] - 0.8], [p[0] + 1, p[1] + 1], [p[0] - 1, p[1] + 1]] : null;
  })).filter(Boolean);
  // A lit bridge stands on its own light in the water, broken up by the ripples.
  const gleams = plan.bridges.flatMap((b) => { const n = [-b.dir[1], b.dir[0]]; return times(Math.max(2, Math.round(b.length / 9)), (i) => (i + 0.5) / Math.max(2, Math.round(b.length / 9)) - 0.5).flatMap((t) => [-1, 1].flatMap((hand) => times(3, (k) => { const off = hand * (b.width / 2 + 4 + k * 5.5 + rnd(0, 2)), x = b.at[0] + b.dir[0] * t * b.length * 0.8 + n[0] * off, y = b.at[1] + b.dir[1] * t * b.length * 0.8 + n[1] * off; return lens(x, y, 3 - k * 0.6, 0.9 - k * 0.2, b.dir); }))); });
  const pool = (r, k, n) => facet(dry.map(([x, y]) => half(ring(x, y, r, r, n))), mix(T.road, tint, k));
  return [facet(gleams, mix(T.water, tint, 0.72)), facet(panes.map(half), mix(T.road, tint, 0.92)), pool(3.6, 0.8, 6), facet(dry.map(([x, y]) => [[x, y - 1.6], [x + 1.6, y], [x, y + 1.6], [x - 1.6, y]]), "#fff3cf")];
}

// ---- names ----
// Everything in the plan with a name gets a title that follows it: a street or canal along
// its calmest stretch, a quarter along the way its blocks lie. avoid: boxes [x0, y0, x1, y1]. shy: boxes to leave free if there is
// room elsewhere. only: the ids to name.
function titles(plan, { size = 11.5, avoid = [], shy = [], only } = {}) {
  const out = {}, taken = [...avoid, ...[...plan.landmarks, ...plan.squares].filter((l) => l.outline || l.size).map((l) => { const p = l.outline || turnedBox(l.at, l.size, l.turn), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; })];
  const hit = (boxes) => boxes.reduce((s, [a, b, c, d]) => s + taken.reduce((t, [e, f, g, h]) => t + Math.max(0, Math.min(c, g) - Math.max(a, e)) * Math.max(0, Math.min(d, h) - Math.max(b, f)), 0) + (a < 16 || b < 16 || c > 1384 || d > 944 ? 900 : 0), 0);
  const timid = (boxes) => boxes.filter(([a, b, c, d]) => shy.some(([e, f, g, h]) => a < g && c > e && b < h && d > f)).length;
  const astride = (boxes) => boxes.filter(([a, b, c, d]) => plan.streets.some((s) => toLine([(a + c) / 2, (b + d) / 2], s.line).d < 7)).length;
  const letters = (path, r) => { const l = lengthOf(path), n = Math.max(2, Math.ceil(l / r)); return times(n + 1, (i) => { const [x, y] = pointAt(path, (i * l) / n).at; return [x - r * 0.6, y - r * 0.6, x + r * 0.6, y + r * 0.6]; }); };
  const lay = (name, path, s, kind, wide, own) => {
    const l = lengthOf(path), need = wide + s;
    let best = null;
    if (l < need) return false;
    for (let a = 0; a <= l - need; a += 6) {
      let piece = stretches(path, [{ s: 0, r: a }, { s: l, r: l - a - need }])[0];
      if (!piece) continue;
      if (piece[0][0] > piece.at(-1)[0]) piece = piece.reverse();
      const chord = dist(piece[0], piece.at(-1)), boxes = letters(piece, s), cost = (need / chord - 1) * 900 + hit(boxes) * 3 + wetted(boxes, own) * 25 + timid(boxes) * 9 + Math.abs(a - (l - need) / 2) * 0.06 + Math.abs(Math.atan2(piece.at(-1)[1] - piece[0][1], piece.at(-1)[0] - piece[0][0])) * 9;
      if (!best || cost < best.cost) best = { cost, piece, boxes };
    }
    if (!best || hit(best.boxes) > s * s) return false;
    taken.push(...best.boxes);
    // Type stands on its line, so the line is let down by half the height of a letter.
    const eased = smooth(simplify(best.piece, 1.6), 16), low = beside(eased, s * 0.3);
    out[name] = { at: pointAt(low[0][0] > low.at(-1)[0] ? low.reverse() : low, need / 2).at.map(round), along: low.map((p) => p.map(round)), size: s, kind };
    return true;
  };
  const named = (r) => r.name && (!only || only.includes(r.id)), missing = [], rivers = plan.water.filter((w) => w.line);
  // The boxes of a name that lie on water, other than its own.
  const wetted = (boxes, own) => boxes.filter(([a, b, c, d]) => rivers.some((w) => w !== own && toLine([(a + c) / 2, (b + d) / 2], w.line).d < w.width / 2 + 5)).length;
  for (const w of plan.water.filter((r) => named(r))) {
    const s = w.size || size + 0.5, wide = labels.typeWidth(w.name, s, true, s * 0.04);
    if (w.line) { if (![...runs(w.line, plan.rim), w.line].some((p) => lay(w.name, p, s, "river", wide, w))) missing.push(w.name); }
    else out[w.name] = { at: w.label || core(w.outline).map(round), size: s + 2, kind: "sea" };
  }
  for (const r of plan.streets.filter((r) => named(r))) { const s = r.size || size; if (!lay(r.name, r.line, s, "plain", labels.typeWidth(r.name, s, true, s * 0.04))) missing.push(r.name); }
  for (const q of plan.quarters.filter((r) => named(r))) {
    const own = plan.blocks.filter((b) => b.q === q), s = q.size || size + 3.5, wide = labels.typeWidth(q.name.toUpperCase(), s, false, s * 0.115) / 2;
    if (!own.length) { missing.push(q.name); continue; }
    const c = [0, 1].map((i) => own.reduce((t, b) => t + b.c[i], 0) / own.length), f = frame(own.flatMap((b) => b.pts)), lie = q.angle ?? [f.u, f.v].map((u) => { let a = (Math.atan2(u[1], u[0]) * 180) / Math.PI; if (a > 90) a -= 180; if (a <= -90) a += 180; return a; }).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
    const a = rad(lie), tries = times(41, (i) => (q.label ? q.label : i ? [c[0] + 9 * Math.sqrt(i) * Math.cos(i * 2.4), c[1] + 9 * Math.sqrt(i) * Math.sin(i * 2.4)] : c)).map(([x, y], i) => { const path = [[x - Math.cos(a) * wide, y - Math.sin(a) * wide], [x + Math.cos(a) * wide, y + Math.sin(a) * wide]]; return { x, y, boxes: letters(path, s), cost: hit(letters(path, s)) * 3 + wetted(letters(path, s)) * 40 + (timid(letters(path, s)) + astride(letters(path, s))) * 14 + i * 4 }; }).sort((m, n) => m.cost - n.cost)[0];
    taken.push(...tries.boxes);
    out[q.name] = { at: [round(tries.x - Math.sin(a) * s * 0.34), round(tries.y + Math.cos(a) * s * 0.34)], angle: round(lie), size: s, kind: "polity" };
  }
  return { titles: out, missing };
}

// ---- walking ----
// The plan as a grid of costs: streets, squares, bridges and roads are easy, the inside of a
// block is hard, and water and wall stop everyone. by: "water" keeps a boat on the water.
const CELL = 2, COLS = 700, ROWS = 480;
function walker(plan) {
  const grids = (plan._grids ||= {});
  const paint = (g, pts, cost) => {
    const ys = pts.map((p) => p[1]);
    for (let r = Math.max(0, Math.floor(Math.min(...ys) / CELL)); r <= Math.min(ROWS - 1, Math.max(...ys) / CELL); r++) {
      const y = (r + 0.5) * CELL + 0.007, xs = [];
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if (a[1] > y !== b[1] > y) xs.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])); });
      xs.sort((a, b) => a - b);
      for (let i = 1; i < xs.length; i += 2) for (let c = Math.max(0, Math.ceil(xs[i - 1] / CELL - 0.5)); c <= Math.min(COLS - 1, xs[i] / CELL - 0.5); c++) g[r * COLS + c] = cost;
    }
  };
  const grid = (by) => (grids[by] ||= (() => {
    const g = new Uint8Array(COLS * ROWS).fill(by === "water" ? 0 : 5), wet = by === "water" ? 1 : 0;
    const flood = () => { for (const w of plan.water) paint(g, w.line ? ribbon(w.line, w.width) : w.outline, wet); };
    for (const area of plan.spec.land ? [box(0, 0, 1400, 960)] : []) { paint(g, area, wet); for (const l of plan.spec.land) paint(g, l, by === "water" ? 0 : 5); }
    if (by === "water") { flood(); return g; }
    paint(g, plan.rim, 2);
    for (const b of plan.blocks) paint(g, b.pts, 60);
    for (const l of plan.landmarks) paint(g, turnedBox(l.at, l.size, l.turn), 30);
    for (const s of plan.streets) paint(g, ribbon(s.line, 4.5), 1);
    flood();
    if (plan.wall) for (const p of stretches(closed(plan.rim), gapsIn(plan, closed(plan.rim)).filter((g) => g.gate))) paint(g, ribbon(p, plan.wall.width + 2), 0);
    for (const s of [...plan.squares.map((q) => q.outline)]) paint(g, s, 1);
    for (const b of plan.bridges) paint(g, ribbon([[b.at[0] - b.dir[0] * (b.length / 2 + 3), b.at[1] - b.dir[1] * (b.length / 2 + 3)], [b.at[0] + b.dir[0] * (b.length / 2 + 3), b.at[1] + b.dir[1] * (b.length / 2 + 3)]], 5), 1);
    for (const gate of plan.gates) { paint(g, ribbon([[gate.at[0] - gate.out[0] * 12, gate.at[1] - gate.out[1] * 12], [gate.at[0] + gate.out[0] * 12, gate.at[1] + gate.out[1] * 12]], 5), 1); if (gate.road) paint(g, ribbon(smooth([gate.at, ...gate.road], 18), 5), 1); }
    return g;
  })());
  return (from, to, { by = "land", reach = 2.6 } = {}) => {
    const g = grid(by), cell = ([x, y]) => { // the nearest cell one can stand in
      const c = Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL))), r = Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL)));
      for (let d = 0; d < 60; d++) for (let i = -d; i <= d; i++) for (let j = -d; j <= d; j++) if (Math.max(Math.abs(i), Math.abs(j)) === d && r + j >= 0 && r + j < ROWS && c + i >= 0 && c + i < COLS && g[(r + j) * COLS + c + i]) return (r + j) * COLS + c + i;
      return -1;
    };
    const a = cell(from), b = cell(to);
    if (a < 0 || b < 0) return null;
    const cost = new Float64Array(g.length).fill(Infinity), back = new Int32Array(g.length).fill(-1), heap = [[0, a]];
    cost[a] = 0;
    const push = (item) => { let i = heap.push(item) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= item[0]) break; heap[i] = heap[p]; i = p; } heap[i] = item; };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= last[0]) break; heap[i] = heap[k]; i = k; } heap[i] = last; } return top; };
    while (heap.length) {
      const [d, n] = pop();
      if (n === b) break;
      if (d > cost[n]) continue;
      const c = n % COLS, r = (n - c) / COLS;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
        if ((!i && !j) || c + i < 0 || c + i >= COLS || r + j < 0 || r + j >= ROWS) continue;
        const m = n + j * COLS + i;
        if (!g[m]) continue;
        const next = d + g[m] * (i && j ? 1.4142 : 1);
        if (next < cost[m]) { cost[m] = next; back[m] = n; push([next, m]); }
      }
    }
    if (cost[b] === Infinity) return null;
    const way = []; for (let n = b; n >= 0; n = back[n]) way.push([((n % COLS) + 0.5) * CELL, (Math.floor(n / COLS) + 0.5) * CELL]);
    // Pulled straight wherever the ground between two points is as easy as the way round.
    const easy = (p, q) => { const n = Math.ceil(dist(p, q)), most = by === "water" ? 1 : 2; for (let i = 0; i <= n; i++) { const [x, y] = lerp(p, q, i / n), v = g[Math.floor(y / CELL) * COLS + Math.floor(x / CELL)]; if (!v || v > most) return false; } return true; };
    const line_ = simplify(way.reverse(), reach), out = [];
    for (let i = 0; i < line_.length; ) { out.push(line_[i]); let j = line_.length - 1; while (j > i + 1 && !easy(line_[i], line_[j])) j--; i = j; if (i === line_.length - 1) { out.push(line_[i]); break; } }
    return [from, ...out.slice(1, -1), to].map((p) => p.map(round));
  };
}

module.exports = { city, STYLES, QUARTERS, PLANS, DAY, NIGHT, geometry: { signed, facing, middle, core, inside, cut, inset, frame, seam, toLine, pointAt, lengthOf, lerp, shift, meets, turnedBox } };
