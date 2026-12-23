// Journeys that keep to the ground: legs on land follow the drawn roads and stay
// dry, legs by sea follow the drawn lanes and stay wet, and both go round what a
// traveller would go round. Give each leg's via to the passages of a land sheet.
//
//   const net = network({ on: ground(land), roads: land.roads, rivers: land.rivers });
//   net.way([312, 688], [308, 514], "land")   the bends between two places
//   net.faults(legs)                          what is still wrong with a set of legs
//
// A road is found by the same search, from a few points: road([a, b, c], { on }).
const base = require("../../atlas/render/base");
const { round, dist, times, smooth } = require("./shapes");
const { simplify } = require("./map");
const { noise } = require("./terrain");

const SIZE = 8, ACROSS = 176, DOWN = 121;
const two = (points) => points.map(([x, y]) => [round(x), round(y)]);
const cellOf = ([x, y]) => Math.max(0, Math.min(DOWN - 1, Math.round(y / SIZE))) * ACROSS + Math.max(0, Math.min(ACROSS - 1, Math.round(x / SIZE)));
const middle = (c) => [(c % ACROSS) * SIZE, Math.floor(c / ACROSS) * SIZE];
const STEPS = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [1, -2]].flatMap(([x, y]) => [[x, y], [-x, -y]]);

// Which drawn lines a mode may use, and what a step costs off them.
const LANES = new Set(["sealane"]), WATERWAYS = new Set(["canal"]);
const WAYS = {
  land: (kind) => !LANES.has(kind) && !WATERWAYS.has(kind) && kind !== "wall",
  sea: (kind) => LANES.has(kind) || kind === "river",
  river: (kind) => WATERWAYS.has(kind) || kind === "river",
};
// Legs that go through the air, by magic or by starship take the straight line, a little bowed.
const FREE = new Set(["air", "portal", "starship"]);

// A heap of [cost, node], smallest first.
function heap() {
  const a = [];
  return {
    get size() { return a.length; },
    push(v) { let i = a.push(v) - 1; for (; i && a[(i - 1) >> 1][0] > v[0]; i = (i - 1) >> 1) a[i] = a[(i - 1) >> 1]; a[i] = v; },
    pop() {
      const top = a[0], v = a.pop();
      if (a.length) { let i = 0; for (let k; (k = 2 * i + 1) < a.length; i = k) { if (k + 1 < a.length && a[k + 1][0] < a[k][0]) k++; if (a[k][0] >= v[0]) break; a[i] = a[k]; } a[i] = v; }
      return top;
    },
  };
}

// The line the reader draws through a leg's bends.
const drawn = (from, via, to, step = 3) => base.sampleCubics(base.catmullRomCubics([from, ...via, to], false, 0.5), step).map((s) => [s.x, s.y]);

function costs(on, mode, seed = 5) {
  const out = new Float32Array(ACROSS * DOWN), wander = noise(seed);
  for (let c = 0; c < out.length; c++) {
    const [x, y] = middle(c), dry = on.dry(x, y), ease = 1 + 0.35 * wander(x / 46, y / 46);
    let around = 0;
    for (const [dx, dy] of [[9, 0], [-9, 0], [0, 9], [0, -9]]) if (on.dry(x + dx, y + dy) === dry) around++;
    // The wrong element is not forbidden, for a port may stand a step from the water, but it is never worth a detour.
    const good = mode === "sea" ? !dry : dry;
    out[c] = good ? ease * (1 + (4 - around) * (mode === "sea" ? 0.5 : 0.22)) * (mode === "sea" ? 1 : 1 + 9 * on.high(x, y) ** 2) : 45;
  }
  return out;
}

function network({ on, roads = [], rivers = [] }) {
  const lines = [...roads.map((r) => ({ kind: r.kind || "road", name: r.name, points: r.points })), ...rivers.map((points) => ({ kind: "river", points }))];
  const grids = {}, nets = {};
  // The vertices of every line the mode may use, joined along the line and to the open ground beside it.
  const netFor = (mode) => (nets[mode] ||= (() => {
    const nodes = [], links = [], byCell = new Map();
    const add = (p, of) => { const id = ACROSS * DOWN + nodes.push({ p, of }) - 1; links.push([]); const c = cellOf(p); byCell.set(c, [...(byCell.get(c) || []), id]); return id; };
    const tie = (a, b, w) => { links[a - ACROSS * DOWN].push([b, w]); links[b - ACROSS * DOWN].push([a, w]); };
    lines.forEach((l, k) => {
      // A ferry on a drawn lane may be part of a leg by land. It costs more than the road.
      const ferry = mode === "land" && LANES.has(l.kind);
      if (!ferry && !WAYS[mode](l.kind)) return;
      let last = null;
      for (const p of l.points) { const id = add(p, k); if (last !== null) tie(last, id, dist(nodes[last - ACROSS * DOWN].p, p) * (ferry ? 1.6 : mode === "sea" && l.kind === "river" ? 1.5 : 0.5)); last = id; }
    });
    // Where two lines meet, a traveller may turn.
    nodes.forEach((n, i) => nodes.forEach((m, j) => { if (j > i && n.of !== m.of && dist(n.p, m.p) < 13) tie(i + ACROSS * DOWN, j + ACROSS * DOWN, dist(n.p, m.p) + 1); }));
    return { nodes, links, byCell };
  })());

  function search(from, to, mode) {
    const grid = (grids[mode] ||= costs(on, mode)), { nodes, links, byCell } = netFor(mode), n = ACROSS * DOWN, all = n + nodes.length;
    const best = new Float64Array(all).fill(Infinity), came = new Int32Array(all).fill(-1), queue = heap();
    const spot = (id) => (id < n ? middle(id) : nodes[id - n].p), start = cellOf(from), goal = cellOf(to);
    const reach = (id, cost, back) => { if (cost < best[id]) { best[id] = cost; came[id] = back; queue.push([cost + dist(spot(id), to) * 0.33, id]); } };
    // A port stands on the wrong element for half of its journeys: let the first and last steps go free.
    const near = (p) => Math.min(dist(p, from), dist(p, to)) < 17;
    const step = (id) => (near(middle(id)) ? Math.min(grid[id], 2) : grid[id]);
    reach(start, 0, -1);
    nodes.forEach((m, i) => { const d = dist(m.p, from); if (d < 13) reach(n + i, d * 0.5, -1); });
    while (queue.size) {
      const id = queue.pop()[1], g = best[id];
      if (id === goal || (id >= n && dist(nodes[id - n].p, to) < 1)) { const path = []; for (let k = id; k >= 0; k = came[k]) path.push({ p: spot(k), of: k < n ? -1 : nodes[k - n].of }); return path.reverse(); }
      if (id < n) {
        const x = id % ACROSS, y = Math.floor(id / ACROSS);
        for (const [dx, dy] of STEPS) { const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= ACROSS || v >= DOWN) continue; const c = v * ACROSS + u; reach(c, g + SIZE * Math.hypot(dx, dy) * (step(id) + step(c)) * 0.5, id); }
        for (let v = Math.max(0, y - 1); v <= Math.min(DOWN - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(ACROSS - 1, x + 1); u++) for (const k of byCell.get(v * ACROSS + u) || []) reach(k, g + dist(spot(k), spot(id)) + 3, id);
      } else {
        for (const [k, w] of links[id - n]) reach(k, g + w, id);
        const c = cellOf(nodes[id - n].p);
        reach(c, g + 3 + dist(middle(c), nodes[id - n].p), id);
        if (dist(nodes[id - n].p, to) < 13) reach(goal, g + dist(nodes[id - n].p, to) * 0.5, id);
      }
    }
    throw Error(`No way by ${mode} from ${from} to ${to}`);
  }

  /**
   * The bends of a leg, in order. via forces it through points of your own; use it when
   * the text says which way they went, not to mend a line.
   */
  function way(from, to, mode = "land", { via = [], seed = 1 } = {}) {
    if (FREE.has(mode)) {
      if (via.length) return two(via);
      const l = dist(from, to), side = (seed % 2 ? 1 : -1) * Math.min(26, l * 0.08);
      return l < 30 ? [] : [[round((from[0] + to[0]) / 2 - ((to[1] - from[1]) / l) * side), round((from[1] + to[1]) / 2 + ((to[0] - from[0]) / l) * side)]];
    }
    const stops = [from, ...via, to];
    const path = stops.slice(1).flatMap((b, i) => search(stops[i], b, mode).filter((s) => dist(s.p, stops[i]) > 5 && dist(s.p, b) > 5).concat(i < stops.length - 2 ? { p: b, of: -2 } : []));
    // Keep the road's own points, so that the line lies on the road; ease the open ground between them.
    const out = [];
    for (let i = 0; i < path.length; ) {
      let j = i;
      while (j < path.length && (path[j].of >= 0) === (path[i].of >= 0)) j++;
      const run = path.slice(i, j).map((s) => s.p);
      if (path[i].of >= 0) out.push(...run);
      else {
        const ends = [i ? path[i - 1].p : from, ...run, j < path.length ? path[j].p : to], eased = simplify(ends, 5.5).slice(1, -1);
        out.push(...eased);
      }
      i = j;
    }
    return two(untangle([from, ...out, to]).slice(1, -1));
  }

  const nameOf = (l) => l.name || `the ${l.kind} from ${two([l.points[0]])}`;
  /**
   * Faults in legs, each { from, to, mode, via, id } with from and to as points. A leg by
   * land may cross the water on a drawn lane, or where it is under 12 units wide. 15 units
   * at either end are forgiven, since ports stand on the shore, and 45 for an island in a lake.
   * A ship may go up a drawn river.
   */
  function faults(legs) {
    const lanes = lines.filter((l) => LANES.has(l.kind)).map((l) => base.sampleCubics(base.catmullRomCubics(l.points, false, 0.5), 5).map((s) => [s.x, s.y]));
    const far = (line, p) => base.closestOnPoly(line, ...p, false).dist, out = [];
    const streams = lines.filter((l) => l.kind === "river").map((l) => l.points);
    for (const leg of legs) {
      const { from, to, mode = "land", via = [], id = `${from} to ${to}` } = leg;
      if (FREE.has(mode)) continue;
      const line = drawn(from, via, to), free = (p) => (on.inland(...p) && !on.dry(...p) ? 45 : 15), slack = [free(from), free(to)];
      const wrong = (p) => (mode === "sea" ? on.dry(...p) && !streams.some((l) => far(l, p) < 7) : !on.dry(...p) && !lanes.some((l) => far(l, p) < 8));
      let run = 0, worst = 0, at = null;
      if (mode !== "river") line.slice(1).forEach((p, i) => { if (dist(p, from) > slack[0] && dist(p, to) > slack[1] && wrong(p)) { run += dist(line[i], p); if (run > worst) { worst = run; at = p; } } else run = 0; });
      if (worst > 12) out.push({ id, kind: mode === "sea" ? "ship on land" : "land leg in water", long: round(worst), at: two([at])[0], text: mode === "sea" ? `${id} sails over ${Math.round(worst)} units of land near ${two([at])}.` : `${id} is a journey by land but crosses ${Math.round(worst)} units of water near ${two([at])}. Split it at its ports, or draw the ferry as a sea lane.` });
      for (const l of lines) {
        if (!WAYS[mode]?.(l.kind) || l.kind === "river" || leg.off?.includes(l.name)) continue;
        const a = far(l.points, from), b = far(l.points, to);
        if (a > 9 || b > 9 || dist(from, to) < 30) continue;
        const off = line.filter((p) => !lines.some((o) => WAYS[mode](o.kind) && far(o.points, p) < 9)).length / line.length;
        if (off > 0.25) out.push({ id, kind: "leaves the road", text: `${id} leaves ${nameOf(l)}, which joins both ends, for ${Math.round(off * 100)}% of its length.` });
      }
    }
    return out;
  }
  return { way, faults, search, lines };
}

// Drops a point where the line doubles back on itself, as where a path joins a road.
function untangle(points) {
  let out = points, again = true;
  while (again) {
    again = false;
    for (let i = 1; i < out.length - 1; i++) {
      const [a, b, c] = [out[i - 1], out[i], out[i + 1]], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
      const turn = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1);
      if (turn < -0.3 || dist(a, b) < 3) { out = [...out.slice(0, i), ...out.slice(i + 1)]; again = true; break; }
    }
  }
  return out;
}

/**
 * A road or a sea lane through a few points. It goes round the hills and the bays
 * between them and never runs dead straight. gap is the spacing of the points kept.
 */
function road(points, { on, kind = "road", gap = 20, seed = 3 } = {}) {
  const mode = LANES.has(kind) ? "sea" : "land", net = network({ on }), sway = [noise(seed + 11), noise(seed + 23)];
  const course = points.slice(1).flatMap((b, i) => { const a = points[i], run = net.search(a, b, mode).map((s) => s.p).filter((p) => dist(p, a) > 9 && dist(p, b) > 9); return [a, ...simplify([a, ...run, b], 7).slice(1, -1)]; }).concat([points.at(-1)]);
  const line = smooth(untangle(course), 4), run = [0];
  line.slice(1).forEach((p, i) => run.push(run[i] + dist(line[i], p)));
  const total = run.at(-1), n = Math.max(2, Math.round(total / gap));
  return two(times(n + 1, (k) => {
    const s = (k / n) * total, i = Math.max(1, run.findIndex((r) => r >= s - 1e-6)), t = (s - run[i - 1]) / (run[i] - run[i - 1] || 1), p = [0, 1].map((j) => line[i - 1][j] + (line[i][j] - line[i - 1][j]) * t);
    const fixed = points.reduce((d, q) => Math.min(d, dist(p, q)), Infinity), reach = Math.min(1, fixed / 18) * (mode === "sea" ? 7 : 3.4);
    const q = [p[0] + reach * sway[0](p[0] / 33, p[1] / 33), p[1] + reach * sway[1](p[0] / 33, p[1] / 33)];
    return k === 0 ? points[0] : k === n ? points.at(-1) : fixed < gap / 2 ? points.reduce((b, c) => (dist(c, p) < dist(b, p) ? c : b)) : (mode === "sea") !== on.dry(...q) ? q : p;
  }));
}

module.exports = { network, road, drawn };
