// The ground, water, light and air of a cutaway drawn to standard 3. Nothing here is a
// rectangle: ground breaks along a rough edge and is modelled by planes and hatching,
// water follows the rock that holds it, and light falls in pools. All of it needs
// "standard": 3 in map.json. The parts are drawn from the back, so list the sky first.
const K = require("./shapes");
const P = require("./paths");
const { times, dice, group, shade, dist, shape } = K;
const { lerp, facet, shadow, glow, pen, strokes, hatch } = P;

const W = 1400, H = 960;
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const at = (line, x) => { // height of a left to right line at x
  for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const [a, b] = [line[i - 1], line[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); }
  return line.at(-1)[1];
};
const between = (top, x0, x1) => [[x0, at(top, x0)], ...top.filter((p) => p[0] > x0 && p[0] < x1), [x1, at(top, x1)]];
// A line broken again and again at its middle, as rock breaks. rough is how far it strays.
function broken(points, { rough = 10, depth = 4, seed = 3 } = {}) {
  const rnd = dice(seed);
  let out = points, r = rough;
  for (let k = 0; k < depth; k++, r *= 0.52) out = out.flatMap((p, i) => { if (!i) return [p]; const a = out[i - 1], l = dist(a, p); return l < 17 ? [p] : [lerp(a, p, 0.5 + rnd(-0.14, 0.14)).map((v, j) => v + (j ? rnd(-r, r) : rnd(-r, r) * 0.3) * Math.min(1, l / 60)), p]; });
  return out;
}

// ---- air ----
// The sky or the dark in flat bands, each edge drifting. colors run from the top down.
// box is the ground they cover: [x, y, width, height].
function atmosphere(colors, { box = [0, 0, W, H], seed = 11, drift = 16, stars = 0 } = {}) {
  const [x, y, w, h] = box, rnd = dice(seed), n = colors.length, ph = colors.map(() => rnd(0, 6.3));
  const edge = (i) => times(15, (k) => [x + (w * k) / 14, y + (h * i) / n + Math.sin(k * 0.75 + ph[i]) * drift + Math.sin(k * 1.9 + ph[i] * 2) * drift * 0.4]);
  return group(shape(K.box(x, y, w, h), "facet", colors[0]), times(n - 1, (i) => facet([...edge(i + 1), [x + w, y + h], [x, y + h]], colors[i + 1])),
    stars > 0 && [0.7, 1.15].map((r, k) => facet(P.joined(times(Math.round(stars / (k ? 3 : 1)), () => P.diamond(x + rnd(8, w - 8), y + rnd(4, h * 0.55), r, r * 1.3))), "#f3ead2", false)));
}
// A bank of mist or smoke lying along a line, fading out at both ends.
const mist = (points, h, tint = "#e9e2cf", { layers = 3, seed = 7 } = {}) => {
  const rnd = dice(seed);
  return times(layers, (i) => { const k = 1 - i / (layers + 0.6), line = K.smooth(points.map(([x, y]) => [x + rnd(-14, 14), y + rnd(-h, h) * 0.14]), 80); return glow(P.limb(line, line.map((_, j) => Math.max(0.5, h * k * Math.max(0, Math.sin((Math.PI * j) / (line.length - 1))) ** 0.6))), tint); });
};
// Light on whatever it falls on, brightest at the middle. squash flattens it on a floor.
const pool = (x, y, r, tint = "#ffd98a", { rings = 4, squash = 1 } = {}) => times(rings, (i) => glow(P.ellipse(x, y, r * (1 - i / (rings + 0.7)), r * squash * (1 - i / (rings + 0.7)), r > 120 ? 16 : 9), tint));
// A shaft of light from an opening a to b, falling by [dx, dy] and spreading.
const shaft = (a, b, [dx, dy], tint = "#ffe6ae", spread = 0.35) => [0, 0.22].map((k) => { const [p, q] = [lerp(a, b, k), lerp(b, a, k)], s = ((b[0] - a[0]) * spread) / 2; return shape([p, q, [q[0] + dx + s, q[1] + dy], [p[0] + dx - s, p[1] + dy]], "glow", tint); });

// Beams that spread from a light at x, y and die away in three steps, so that none ends on an edge.
const rays = (x, y, r, { from = 20, to = 160, n = 13, width = 2.6, tint = "#fff0bd" } = {}) => times(n, (i) => { const a = from + ((to - from) * (i + 0.5)) / n, w = (width * (i % 2 ? 0.7 : 1)) / 2; return [1, 0.78, 0.55].map((k) => shape([[x, y], P.polar(x, y, r * (k - (i % 3) * 0.05), a - w), P.polar(x, y, r * (k - (i % 3) * 0.05), a + w)], "glow", tint)); });

// ---- ground ----
/**
 * Sculpted ground under a surface line that runs left to right.
 * foot: where it ends, a number or a line of its own. strata: how many beds are cut open.
 * It is lit from the upper left: slopes that face right fall into shadow.
 */
function terrain(surface, { foot = H - 2, tint = "#a08863", strata = 3, rough = 7, seed = 5, grass, hatchGap = 12, stones = true, detail = true } = {}) {
  const rnd = dice(seed), top = broken(surface, { rough, seed }), [x0, x1] = [top[0][0], top.at(-1)[0]], low = Array.isArray(foot) ? broken(foot, { rough, seed: seed + 1 }) : [[x0, foot], [x1, foot]];
  const deep = (x) => at(low, x), body = [...top, ...[...low].reverse()];
  // The beds follow the surface above and flatten below, and pinch out where the ground is thin.
  const bed = (t, amp) => { const p = rnd(0, 6), pts = times(Math.max(6, Math.round((x1 - x0) / 46)), (i, m) => { const x = x0 + ((x1 - x0) * i) / (m - 1), y0 = at(top, x), y1 = deep(x); return [x, y0 + (y1 - y0) * t + Math.sin(i * 0.8 + p) * amp * Math.min(1, (y1 - y0) / 90)]; }); return pts; };
  const beds = times(strata, (i) => bed((i + 1) / (strata + 0.6), 9)), tones = times(strata, (i) => mix(tint, "#2c2018", 0.14 + (0.46 * (i + 1)) / (strata + 1)));
  const falls = top.slice(1).map((b, i) => [top[i], b]).filter(([a, b]) => b[1] - a[1] > 2.5 && dist(a, b) > 5);
  return group(
    facet(body, tint, false), beds.map((b, i) => facet([...K.smooth(b, 20), ...[...low].reverse()], tones[i], false)),
    falls.map(([a, b]) => { const d = Math.min(46, (deep(b[0]) - b[1]) * 0.55, dist(a, b) * 1.7); return shadow([a, b, [b[0] - d * 0.34, b[1] + d * 0.7], [a[0] - d * 0.5, a[1] + d]], false); }),
    detail && beds.map((b, i) => strokes(times(Math.round((x1 - x0) / 34), () => { const x = x0 + rnd(4, x1 - x0 - 22), y = at(b, x) + rnd(2, 8), l = rnd(10, 30); return [[x, y], [Math.min(x1 - 2, x + l), at(b, Math.min(x1 - 2, x + l)) + rnd(3, 8)]]; }).filter(([a, c]) => c[1] < deep(c[0]) - 3), 1.1, mix(tones[i], "#1c130c", 0.45))),
    detail && strokes(times(Math.round((x1 - x0) / hatchGap), (i) => { const x = x0 + 4 + i * hatchGap + rnd(-2, 2), y = at(top, x), l = Math.min(rnd(8, 24), (deep(x) - y) * 0.6); return [[x, y + 1.6], [x - l * 0.42, y + l]]; }).filter(([a]) => a[0] < x1 - 2), 0.95, mix(tint, "#1c130c", 0.62)),
    pen(top, 1.7, { tint: mix(tint, "#1c130c", 0.7), press: [0.8, 0.8], curved: false }),
    stones && shape(P.joined(times(Math.round((x1 - x0) / 60), () => { const x = x0 + rnd(12, Math.max(13, x1 - x0 - 12)), y0 = at(top, x), y = y0 + (deep(x) - y0) * rnd(0.2, 0.8), r = rnd(2, 5.4); return P.poly(x, y, r, 6, rnd(0, 60)).map(([a, b]) => [a, y + (b - y) * 0.7]); }).filter((r) => r.length && r.every(([x, y]) => y < deep(x) - 2 && x > x0 && x < x1))), "facet", mix(tint, "#f2e4c4", 0.3)),
    grass && sward(top, grass, { seed }),
  );
}
// Tufts and a turf edge along a surface.
function sward(surface, tint = "#6f7f45", { h = 5, seed = 3 } = {}) {
  const rnd = dice(seed), x0 = surface[0][0], x1 = surface.at(-1)[0], n = Math.round((x1 - x0) / 11);
  return group(facet([...surface.map(([x, y]) => [x, y - 0.8]), ...[...surface].reverse().map(([x, y], i) => [x, y + 3 + (i % 3) * 1.4])], tint, false),
    strokes(times(n, () => { const x = x0 + rnd(2, x1 - x0 - 2), y = at(surface, x), l = rnd(h * 0.6, h * 1.5); return [[x, y + 1], [x + rnd(-0.5, 0.5) * l, y - l]]; }), 1.1, shade(tint, 0.72)));
}
// A cave: the hollow, its lit far wall, its floor and what hangs from its roof.
// roof and floor run left to right between the same ends.
function cavern(roof, floor, { tint = "#4a4038", back = mix(tint, "#d9b98a", 0.2), seed = 9, teeth = true, rough = 6 } = {}) {
  const rnd = dice(seed), r = broken(roof, { rough, seed }), f = broken(floor, { rough: rough * 0.6, seed: seed + 2 }), out = [...r, ...[...f].reverse()], [x0, x1] = [r[0][0], r.at(-1)[0]];
  const far = [...r.map(([x, y]) => [x, y + (at(f, x) - y) * (0.2 + 0.07 * Math.sin(x / 37))]), ...[...f].reverse().map(([x, y]) => [x, y - (y - at(r, x)) * (0.2 + 0.06 * Math.sin(x / 29))])];
  const spikes = teeth ? times(Math.round((x1 - x0) / 34), () => { const x = x0 + rnd(16, Math.max(17, x1 - x0 - 16)), y = at(r, x), h = (at(f, x) - y) * rnd(0.08, 0.3), w = 2 + h * 0.13; return [[x - w, y - 2], [x + rnd(-1, 1), y + h], [x + w, y - 2]]; }) : [];
  return group(shape(out, "interior", tint), facet(far, back, false), hatch(far, { angle: 62, gap: 18, w: 1.2, reach: 0.34, tint: mix(tint, "#120c08", 0.5), seed }), spikes.length && shape(P.joined(spikes), "facet", mix(tint, "#120c08", 0.35)), strokes(spikes.map(([a, b]) => [lerp(a, b, 0.05), b]), 0.9, mix(tint, "#e6c99a", 0.4)),
    shadow([...f, ...[...f].reverse().map(([x, y]) => [x, y - Math.min(16, (y - at(r, x)) * 0.14)])], false));
}

/**
 * Ice that hangs from a roof. It grows where the roof drips, so it comes in clusters: one long
 * icicle with shorter ones about it, each broad at the root and drawn out to a bent point. Some
 * meet the ice that has grown under them and make a pillar.
 *   roof, floor   left to right. A roof that cavern() has broken is broken(roof, { rough, seed }) with its numbers
 *   n             how many clusters. long [least, most] of the longest in each
 *   keep          [[x0, x1]], stretches to leave free, over a person or a throne
 */
function icicles(roof, { floor, n = 12, long = [22, 60], tint = "#9cc3dc", seed = 5, keep = [] } = {}) {
  const rnd = dice(seed), [x0, x1] = [roof[0][0], roof.at(-1)[0]], tones = [0.08, 0.26, 0.44].map((k) => mix(tint, "#4d7ea3", k)), ice = tones.map(() => []), light = [], dark = [];
  const free = (x) => x > x0 + 8 && x < x1 - 8 && !keep.some(([a, b]) => x > a && x < b);
  // One icicle: half widths down its length, swelling where water has run round it.
  const hang = (x, l, w) => {
    const lean = rnd(-0.06, 0.06) * l, swell = rnd(0.35, 0.6), side = (s) => times(4, (i) => { const t = (i + 1) / 5, y = at(roof, x) + l * t; return [x + lean * t * t + s * (w * (1 - t) ** rnd(0.85, 1.15) + (Math.abs(t - swell) < 0.12 ? w * 0.18 : 0)), y]; });
    const root = times(4, (i) => { const u = x - w * 1.7 + (w * 3.4 * i) / 3; return [u, at(roof, Math.max(x0, Math.min(x1, u))) - 2]; }), left = side(-1), right = side(1), tip = [x + lean, at(roof, x) + l];
    ice[Math.floor(rnd(0, 2.99))].push([...root, ...right, tip, ...[...left].reverse()]);
    light.push([root[1], ...left.map(([a, b]) => [a + w * 0.12, b]), tip, ...[...left].reverse().map(([a, b], i) => [a + w * (0.24 + 0.14 * i), b])]);
    if (l > 16) dark.push([root[2], ...right, tip, ...[...right].reverse().map(([a, b], i) => [a - w * (0.14 + 0.12 * i), b])]);
  };
  const step = (x1 - x0) / n;
  for (let k = 0; k < n; k++) {
    const x = x0 + step * (k + rnd(0.12, 0.88)), main = rnd(0, 1) ** 1.6 * (long[1] - long[0]) + long[0], w = 2.4 + main * 0.075;
    if (!free(x)) continue;
    const all = [[x, main, w]];
    for (const s of [-1, 1]) { let u = x, l = main; for (let j = Math.floor(rnd(0, 3.6)); j > 0; j--) { u += s * w * rnd(1.5, 3.1); l *= rnd(0.4, 0.78); if (l > 5 && free(u)) all.push([u, l, 1.5 + l * 0.08]); } }
    for (const [u, l, v] of all.sort((a, b) => a[1] - b[1])) hang(u, l, v);
    if (!floor || rnd(0, 1) > 0.45 || main < long[1] * 0.5) continue;
    // What drips from it has frozen again on the ground.
    const y = at(floor, x), h = main * rnd(0.3, 0.6), base = w * rnd(1.9, 2.6);
    ice[1].push([[x - base, y + 2], [x - base * 0.55, y - h * 0.4], [x - base * 0.16, y - h * 0.85], [x + 1, y - h], [x + base * 0.3, y - h * 0.7], [x + base * 0.6, y - h * 0.32], [x + base * 1.1, y + 2]]);
    dark.push([[x + base * 0.1, y + 2], [x + 1, y - h], [x + base * 0.3, y - h * 0.7], [x + base * 0.6, y - h * 0.32], [x + base * 1.1, y + 2]]);
  }
  // All of one tone are one shape, so that a whole roof weighs little.
  return group(ice.map((all, i) => all.length && facet(P.joined(all), tones[i], false)), dark.length && shadow(P.joined(dark), false), light.length && facet(P.joined(light), mix(tint, "#f4fbfd", 0.55), false));
}

// ---- water ----
// Broken strokes that lie level on a stretch of water and thin out with depth.
const ripples = (inside, [x0, x1], level, deep, tint, rnd) => strokes(times(Math.round(((x1 - x0) * Math.min(1, deep / 60)) / 11), () => { const t = rnd(0, 1) ** 1.8, y = level + 4 + t * deep * 0.8, x = rnd(x0, x1), l = (10 + rnd(0, 34)) * (1 - t * 0.6); return [[x, y], [x + l, y + rnd(-0.6, 0.6)]]; }).filter(([a, b]) => inside(a) && inside(b)), 1.15, tint);
/**
 * Standing water that lies on its bed: level is the surface, bed the ground under it,
 * left to right. It ends wherever the bed rises through the surface, so its shore is
 * the rock's own shape.
 */
function pondOn(bed, level, { tint = "#4f7f8c", seed = 4, foam = true, depths = 3 } = {}) {
  const rnd = dice(seed), fine = bed.slice(1).reduce((all, b, i) => { const a = bed[i], n = Math.max(1, Math.ceil(dist(a, b) / 16)); return [...all, ...times(n, (k) => lerp(a, b, (k + 1) / n))]; }, [bed[0]]), runs = [];
  fine.forEach((p, i) => { const wet = p[1] > level, was = i && fine[i - 1][1] > level; if (wet && !was) runs.push(i ? [lerp(fine[i - 1], p, (level - fine[i - 1][1]) / (p[1] - fine[i - 1][1] || 1))] : [[p[0], level]]); if (wet) runs.at(-1).push(p); if (!wet && was) runs.at(-1).push(lerp(fine[i - 1], p, (level - fine[i - 1][1]) / (p[1] - fine[i - 1][1] || 1))); });
  if (!runs.length) throw Error("The bed never drops below the level of the water, so there is no water to draw");
  return group(runs.filter((r) => r.at(-1)[0] - r[0][0] > 6).map((r) => {
    const [x0, x1] = [r[0][0], r.at(-1)[0]], end = r.at(-1)[1] > level + 0.5 ? [[x1, level]] : [], low = Math.max(...r.map((p) => p[1])) - level, wave = times(Math.max(3, Math.round((x1 - x0) / 26)), (i, m) => [x1 - ((x1 - x0) * (i + 1)) / (m + 1), level + (i % 2 ? 0.9 : -0.9)]);
    const inside = ([x, y]) => x > x0 + 3 && x < x1 - 3 && y < at(r, x) - 3, all = [...r, ...end, ...wave];
    return [shape(all, "facet", tint), times(depths - 1, (i) => { const t = (i + 1) / depths, cut = r.filter(([, y]) => y > level + low * t); return cut.length > 2 && facet([...cut, ...[...cut].reverse().map(([x, y], j) => [x, Math.min(y, level + low * t + Math.sin(j * 0.7) * 2.4)])], mix(tint, "#12222c", 0.2 + 0.2 * i), false); }),
      ripples(inside, [x0, x1], level, low, mix(tint, "#eaf4ee", 0.55), rnd), pen(r, 1.6, { tint: mix(tint, "#0d1a22", 0.6), press: [0.4, 0.4], curved: false }),
      foam && pen([[x0, level], ...[...wave].reverse(), [x1, level]], 1.8, { tint: mix(tint, "#f6fbf4", 0.75), press: [0.5, 0.5] })];
  }));
}
// Running or falling water between two banks, each a line down the same way.
function stream(left, right, { tint = "#6f9fab", seed = 6, threads } = {}) {
  const rnd = dice(seed), L = K.smooth(left, 10), R = K.smooth(right, 10), long = L.slice(1).reduce((s, p, i) => s + dist(L[i], p), 0), n = threads ?? Math.max(4, Math.round(dist(L[0], R[0]) / 5)), on = (s, t) => lerp(P.along(L, t).at, P.along(R, t).at, s);
  return group(facet([...L, ...[...R].reverse()], tint, false), shadow([...times(12, (i) => on(0.62, i / 11)), ...[...R].reverse()], false),
    times(n, () => { const s = rnd(0.08, 0.92), t = rnd(0, 0.7), l = rnd(0.12, 0.3); return pen(times(5, (k) => on(s + Math.sin(k + s * 9) * 0.03, Math.min(1, t + (l * k) / 4))), 1.5, { tint: mix(tint, "#f4faf4", 0.7) }); }),
    pen(L, 1.4, { tint: mix(tint, "#0d1a22", 0.6), press: [0.6, 0.6], curved: false }), pen(R, 1.8, { tint: mix(tint, "#0d1a22", 0.6), press: [0.6, 0.6], curved: false }), long > 40 && spray(...lerp(L.at(-1), R.at(-1), 0.5), dist(L.at(-1), R.at(-1)) * 0.75, { seed }));
}
const spray = (x, y, r, { tint = "#eef5ee", seed = 2 } = {}) => { const rnd = dice(seed); return facet(P.joined(times(Math.round(6 + r / 3), () => { const a = rnd(185, 355), k = rnd(0.3, 1.1) * r; return P.circle(x + Math.cos(K.rad(a)) * k, y + Math.sin(K.rad(a)) * k * 0.6, rnd(0.8, 2.6), 7); })), tint, false); };
/**
 * A sea or river bank seen from the side: the strand, wet sand, the first breakers and
 * open water beyond. from is the dry end of the shore and to the deep one; the ground
 * runs from from down to depth under the water.
 */
function shoreline(from, to, { level = from[1] + 10, depth = 90, sand = "#cdb07a", tint = "#4f7f8c", seed = 8, foot = H - 2, waves = 3 } = {}) {
  const dir = Math.sign(to[0] - from[0]) || 1, span = Math.abs(to[0] - from[0]), raw = times(9, (i) => { const t = i / 8; return [from[0] + dir * span * t, from[1] + (level - from[1]) * Math.min(1, t / 0.22) + depth * Math.max(0, (t - 0.22) / 0.78) ** 0.8]; }), bed = dir > 0 ? raw : raw.reverse(), top = broken(bed, { rough: 4, depth: 3, seed }), edge = from[0] + dir * span * 0.22;
  return group(terrain(bed, { foot, tint: sand, rough: 4, seed, strata: 2 }), pondOn(top.map(([x, y]) => [x, y - 0.5]), level, { tint, seed, depths: 4 }),
    facet([[edge - dir * span * 0.08, level - (level - from[1]) * 0.3], [edge + dir * 4, level - 1.4], [edge + dir * 4, level + 3], [edge - dir * span * 0.04, level + 1]], shade(sand, 0.76)),
    times(waves, (i) => { const x = edge + dir * (16 + i * span * 0.13), h = 5 + i * 2.4, w = 15 + i * 7; return [facet([[x + dir * w, level + 1], [x + dir * w * 0.5, level - h * 0.5], [x, level - h], [x - dir * w * 0.28, level - h * 0.6], [x - dir * w * 0.12, level - h * 0.3], [x - dir * w * 0.2, level + 1]], mix(tint, "#eaf4ee", 0.24)), pen([[x + dir * w * 0.6, level - h * 0.5], [x, level - h], [x - dir * w * 0.3, level - h * 0.6], [x - dir * w * 0.12, level - h * 0.24]], 2, { tint: "#f4f8ee", press: [0.2, 0.3] })]; }));
}

// The names of a stack of worlds or storeys, in one column, in place of a scale bar that
// would promise a distance. names: { "Skai": 220, ... }, each with the height of its
// middle. Gives entries for places.titles.
const steps = (names, { x = 92, size = 14 } = {}) => Object.fromEntries(Object.entries(names).map(([name, y]) => [name, [x, Math.round(y), 0, size, "tier"]]));

// ── A life as one line, for a painted timeline ──
// The line with its pale edge, and a round mark at each event, larger for a major one. line is
// smooth, and marks are what timelineSheet() hands to picture.scene.
function lifeline(line, marks = [], { tint = "#cf4a2c", edge = "#f6e6c2", ink = "#2b1d16", width = 8.4 } = {}) {
  const run = line.filter((_, i) => i % 6 === 0 || i === line.length - 1);
  const discs = (list, r, colour) => (list.length ? facet(P.joined(list.map((m) => P.circle(...m.at, r(m), 16))), colour, false) : null);
  return group(
    facet(K.ribbon(run, width + 4), edge), facet(K.ribbon(run, width), tint),
    discs(marks, (m) => (m.major ? 11 : 7.4), ink), discs(marks, (m) => (m.major ? 9 : 5.6), edge), discs(marks.filter((m) => m.major), () => 5, tint),
  );
}

module.exports = { lifeline, atmosphere, mist, pool, shaft, rays, broken, terrain, sward, cavern, icicles, pondOn, stream, spray, shoreline, steps };
