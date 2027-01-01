// A sounding and a spot height have different datums. Keep them apart all
// the way to the plate. Only the dry surface is used for sections.
const { dice, dist, round, smooth } = require("./shapes");
const { noise } = require("./terrain");
const { simplify } = require("./map");

const limit = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, t) => a + t * (b - a);
const ease = (v) => { const t = limit(v); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

function bounds(points) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of points) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
    x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return [x0, y0, x1, y1];
}

// Search the nearest reach of a river or the signed distance to a closed
// outline. Keep the original edges even for a section much larger than the map.
function edges(lines, closed = true) {
  function tree(parts) {
    const box = bounds(parts.flatMap(({ a, b }) => [a, b]));
    if (parts.length <= 8) return { box, parts };
    const axis = box[2] - box[0] > box[3] - box[1] ? 0 : 1;
    parts.sort((p, q) => p.a[axis] - q.a[axis]);
    const i = parts.length >> 1;
    return { box, left: tree(parts.slice(0, i)), right: tree(parts.slice(i)), axis, cut: parts[i].a[axis] };
  }
  const all = tree(lines.flatMap((line) => line.slice(closed ? 0 : 1).map((b, i) => {
    const a = line[closed ? (i || line.length) - 1 : i], dx = b[0] - a[0], dy = b[1] - a[1];
    return { a, b, dx, dy, l2: dx * dx + dy * dy };
  })));
  function visit(node, x, y, result) {
    const box = node.box, u = Math.max(0, box[0] - x, x - box[2]), v = Math.max(0, box[1] - y, y - box[3]);
    const far = u * u + v * v > result.sq;
    if (far && !(closed && y >= box[1] && y < box[3] && x < box[2])) return;
    if (!node.parts) {
      const right = (node.axis ? y : x) > node.cut;
      visit(right ? node.right : node.left, x, y, result);
      visit(right ? node.left : node.right, x, y, result);
      return;
    }
    for (const p of node.parts) {
      const dx = x - p.a[0], dy = y - p.a[1];
      if (closed && (p.a[1] > y) !== (p.b[1] > y) && dx < dy * p.dx / p.dy) result.inside = !result.inside;
      if (far) continue;
      const t = limit((dx * p.dx + dy * p.dy) / (p.l2 || 1));
      const sq = (dx - p.dx * t) ** 2 + (dy - p.dy * t) ** 2;
      if (sq < result.sq) { result.sq = sq; result.reach = p; result.t = t; }
    }
  }
  return (x, y, reach = Infinity) => {
    const result = { sq: reach * reach, inside: false, reach: null, t: 0 };
    visit(all, x, y, result);
    result.d = (closed && !result.inside ? -1 : 1) * Math.sqrt(result.sq);
    return result;
  };
}

// A surveyed local profile takes precedence over the broader slopes. Use
// monotone Hermite interpolation so a short flat top never overshoots.
function radial(stations) {
  const grades = stations.slice(1).map(([r, h], i) => (h - stations[i][1]) / (r - stations[i][0]));
  const tangents = stations.map((_, i) => {
    const a = grades[i - 1], b = grades[i];
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  });
  return (r) => {
    const i = stations.findIndex(([radius]) => r <= radius);
    if (i <= 0) return stations[i === 0 ? 0 : stations.length - 1][1];
    const [x, a] = stations[i - 1], [y, b] = stations[i], t = (r - x) / (y - x);
    return mix(a, b, ease(t)) + (y - x) * t * (1 - t) * mix(tangents[i - 1], -tangents[i], t);
  };
}

function uplands({ peaks = [], marshes = [], verticalPerUnit, seed = 1 }, shore, unit) {
  const grain = noise(seed), hills = [], sections = [];
  const fens = marshes.map((ring) => edges([ring]));
  const highest = Math.max(0, ...peaks.map((p) => p.height));
  for (const { at: [x, y], height, radii: [rx, ry], flat = 0, angle = 0, lean = [0, 0], profile, asymmetry = 0 } of peaks) {
    if (profile) {
      sections.push({ x, y, r: profile.at(-1)[0], level: radial(profile), flat: profile[1][0], asymmetry });
      continue;
    }
    const turn = angle * Math.PI / 180;
    hills.push({ x, y, rx, ry, c: Math.cos(turn), s: Math.sin(turn), height, flat, lean, inset: shore(x, y).d });
  }
  return (x, y, inland) => {
    if (inland <= 0) return 0;
    const u = x / unit, v = y / unit;
    const folds = grain(u / 23, v / 23) + 0.35 * grain(u / 8, v / 8) + 0.09 * grain(u / 3, v / 3);
    // Away from the measured rises a low divide parts the water draining
    // to the marsh from the direct run to shore. Soften its crest.
    let run = inland;
    for (const fen of fens) run = Math.min(run, 4 * unit + Math.max(0, -fen(x, y, 100 * unit).d));
    const apron = 80 * unit * Math.tanh(run / (80 * unit));
    const floor = verticalPerUnit * apron * Math.max(0, 0.041 + 0.023 * grain(u / 39, v / 40) + 0.014 * folds);
    let h = highest ? 0.18 * highest * Math.tanh(floor / (0.18 * highest)) : 0;
    for (const m of hills) {
      const dx = x - m.x, dy = y - m.y;
      const a = (m.c * dx + m.s * dy) / m.rx, b = (m.c * dy - m.s * dx) / m.ry;
      const radius = Math.sqrt(a * a + b * b);
      if (radius > 2) continue;
      // Correlate the rock along a spur. Incisions divide as we descend,
      // then lose their form across the apron at the foot of the hill.
      const spread = 2.4 / (radius + 0.4);
      const rib = grain(a * spread + m.x / unit, b * spread + m.y / unit);
      // Finer cuts in the upper slopes leave ribs between the hollows.
      // They vanish at both the foot and the surveyed summit.
      const spread2 = 7 / (radius + 0.28);
      const hollows = grain(a * spread2 + m.y / unit, b * spread2 + m.x / unit);
      const cut = 0.043 * hollows * ease((radius - m.flat) * 4) * ease((1 - radius) * 3);
      const r = radius - (m.lean[0] * a + m.lean[1] * b) * limit(radius)
        + limit(radius * 2) * (0.16 * rib + 0.072 * folds) + cut;
      const t = limit((r - m.flat) / (1.24 - m.flat));
      const flank = (1 - t) ** 2 * (1 + (m.flat ? 0.28 : 0.92) * t);
      // Where a ridge meets the sea, compress its last slope into a cliff.
      const toe = Math.min(0.25 * Math.min(m.rx, m.ry), 0.7 * m.inset);
      const z = m.height * flank * (1 - (1 - limit(inland / toe)) ** 2);
      // Round the saddle between overlapping flanks.
      const width = 0.26 * Math.min(h, z) * t;
      h = Math.max(h, z) + (width ? 0.25 * width * limit(1 - Math.abs(h - z) / width) ** 2 : 0);
    }
    for (const { x: a, y: b, r, level, flat, asymmetry } of sections) {
      const d = Math.hypot(x - a, y - b);
      if (d >= 1.5 * r) continue;
      const bend = asymmetry * (x - a) * ease((d - flat) / flat) * (1 - ease(d / r));
      const station = d + bend * grain((x - a) / r * 5.6, (y - b) / r * 6.2);
      h = mix(level(station), h, ease(2 * (d / r - 1)));
    }
    return h;
  };
}

// Guide each stream through the observed bends. Its longitudinal grade is the
// descending envelope of its bed. Broaden its hollow as it approaches the sea.
function drainage({ rivers = [], seed = 1 }, shore, raw, unit) {
  const bend = noise(seed + 47), courses = [], valleys = [];
  for (const line of rivers) {
    const path = smooth(line, unit);
    const bed = path.map(([x, y], i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
      const t = i / (path.length - 1), room = Math.min(1, i / 8, (path.length - 1 - i) / 8);
      const swing = 1.4 * bend(x / unit / 6, y / unit / 6) + 0.47 * bend(x / unit / 2.4, y / unit / 2.4);
      const off = swing * room * (0.35 + t) * Math.min(unit, Math.max(0, shore(x, y).d) / 4) / (dist(a, b) || 1);
      return [x + off * (b[1] - a[1]), y - off * (b[0] - a[0])];
    });
    courses.push(bed);
    let h = Infinity;
    const channel = bed.map(([x, y], i) => {
      const t = i / (bed.length - 1);
      h = Math.min(h, raw(x, y, shore(x, y).d));
      return [x, y, h * (1 - t) ** 1.4 * 0.68, t];
    });
    valleys.push(edges([channel], false));
  }
  const carve = (x, y, z) => {
    if (!z) return 0;
    for (const near of valleys) {
      const { d, reach, t } = near(x, y, unit * 29);
      if (!reach) continue;
      const { a, b } = reach;
      const width = unit * (10 + 19 * mix(a[3], b[3], t));
      if (d < width) z = mix(z, Math.min(z, mix(a[2], b[2], t)), (1 - d / width) ** 2);
    }
    return z;
  };
  return { courses, carve };
}

// Estimate depth only in the overlap of local surveys. At a lead cast we
// always return the printed figure itself. A missing sounding is not zero.
function seabed({ soundings = [], surveyRadius: radius }, shore) {
  if (soundings.length && !(radius > 0)) throw Error("Soundings need a positive surveyRadius");
  return (x, y) => {
    let value = 0, weight = 0, count = 0;
    for (const [a, b, h] of soundings) {
      const d2 = (x - a) ** 2 + (y - b) ** 2;
      if (d2 === 0) return h;
      if (d2 >= radius * radius) continue;
      const w = (1 - d2 / (radius * radius)) ** 2 / d2;
      value += w * h;
      weight += w;
      count++;
    }
    if (count < 2) return null;
    const sea = -shore(x, y).d;
    if (sea <= 0) return null;
    const landWeight = Math.max(0, 1 / (sea * sea) - 1 / (radius * radius));
    return Number((value / (weight + landWeight)).toPrecision(12));
  };
}

// A regular survey in base coordinates. The origin is the north-west sample,
// not the corner of a cell. Columns run east and rows south. Elevations share
// one datum with depths, so interpolate the signed values before splitting
// them. Keep the grid out of reader data and decode it only once per model.
function surveyGrid({ width, height, origin, step, zlibInt16LE }) {
  const pair = (a) => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite);
  if (![width, height].every(n => Number.isInteger(n) && n > 1) ||
      !pair(origin) || !pair(step) || step.some(d => d <= 0))
    throw Error("A relief grid needs dimensions, a sample origin and positive east and south steps");
  const bytes = 2 * width * height;
  const data = require("node:zlib").inflateSync(Buffer.from(zlibInt16LE, "base64"), { maxOutputLength: bytes });
  if (data.length !== bytes) throw Error("Relief grid length disagrees with its dimensions");
  const z = new Int16Array(width * height);
  let maximum = 0;
  for (let k = 0; k < z.length; k++) {
    z[k] = data.readInt16LE(k * 2);
    maximum = Math.max(maximum, z[k]);
  }
  const at = (x, y) => {
    const u = (x - origin[0]) / step[0], v = (y - origin[1]) / step[1];
    if (u < 0 || v < 0 || u > width - 1 || v > height - 1) return null;
    const i = Math.min(width - 2, Math.floor(u)), j = Math.min(height - 2, Math.floor(v));
    const k = j * width + i;
    return mix(mix(z[k], z[k + 1], u - i), mix(z[k + width], z[k + width + 1], u - i), v - j);
  };
  return {
    maximum,
    height: (x, y) => Math.max(0, at(x, y) ?? 0),
    depth(x, y) {
      const h = at(x, y);
      return h < 0 ? -h : null;
    },
  };
}

/**
 * Base coordinates run east and south. Each peak gives at, height, radii
 * and optionally clockwise angle, flat (summit fraction), lean (foot
 * displacement in radii) or profile ([radius, height] stations). Rivers
 * run from head to mouth. verticalPerUnit converts a horizontal run to
 * height units. interval and isobaths are in their respective vertical units.
 *
 * project maps a point to the plate by uniform scale and translation. reserve
 * holds [left, top, right, bottom] boxes on the plate for the letterer.
 * Set draw to false to sample the same ground for an enlarged plan or cut.
 * height(x, y) is zero at sea, slope(x, y) is rise over run. depth(x, y)
 * returns null away from lead casts and their overlapping survey areas.
 * profile(a, b, n) includes both ends as [distance, height] in n intervals.
 */
function relief(base, { draw = true, project = (p) => p, reserve = [], lettering = [], shoreline } = {}) {
  const { coast, verticalPerUnit } = base;
  if (!(verticalPerUnit > 0 && coast?.length)) throw Error("Relief needs coast rings and a positive verticalPerUnit");
  const [l, t, r, b] = bounds(coast.flat()), unit = Math.max(r - l, b - t) / 800;
  if (!(unit > 0)) throw Error("Relief needs a coast with nonzero extent");
  const survey = base.grid && surveyGrid(base.grid), shore = !survey && edges(coast);
  const raw = !survey && uplands(base, shore, unit);
  const depth = survey ? survey.depth : seabed(base, shore);
  const { courses: rivers, carve } = survey ? { courses: base.rivers || [] } : drainage(base, shore, raw, unit);
  const height = survey ? survey.height : (x, y) => carve(x, y, raw(x, y, shore(x, y).d));
  const slope = (x, y, step = unit / 10) => Math.hypot(height(x + step, y) - height(x - step, y),
    height(x, y + step) - height(x, y - step)) / (2 * step * verticalPerUnit);
  const profile = (a, b, n = 100) => {
    if (!Number.isInteger(n) || n <= 0) throw Error("A section needs a positive number of intervals");
    const length = dist(a, b);
    return Array.from({ length: n + 1 }, (_, i) => [length * i / n, height(...lerp(a, b, i / n))]);
  };
  const model = { height, slope, depth, rivers, profile };
  model.rows = draw ? engrave(base, model, project, reserve, lettering, shoreline, survey?.maximum) : [];
  return model;
}

// March in plate coordinates. Join segments by grid edges, never by rounded
// coordinates. Higher ground stays on the right, so holes in a wash are clear.
function field([l, t, r, b], step, read) {
  const w = Math.ceil((r - l) / step) + 1, h = Math.ceil((b - t) / step) + 1;
  const values = new Float64Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    values[j * w + i] = read(l + i * step, t + j * step) ?? NaN;
  }
  function sample(x, y) {
    const u = (x - l) / step, v = (y - t) / step;
    const i = Math.floor(u), j = Math.floor(v), k = j * w + i;
    if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return 0;
    return mix(mix(values[k], values[k + 1], u - i), mix(values[k + w], values[k + w + 1], u - i), v - j);
  }
  function contours(z) {
    const links = new Map(), arrivals = new Set();
    const link = (a, b) => { links.set(a, b); arrivals.add(b); };
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const k = j * w + i;
      const a = values[k], b = values[k + 1], c = values[k + w + 1], d = values[k + w];
      if (!(Math.min(a, b, c, d) < z && Math.max(a, b, c, d) >= z)) continue;
      const from = [], to = [];
      if ((a >= z) !== (b >= z)) (a >= z ? from : to).push(2 * k);
      if ((b >= z) !== (c >= z)) (b >= z ? from : to).push(2 * k + 3);
      if ((c >= z) !== (d >= z)) (c >= z ? from : to).push(2 * (k + w));
      if ((d >= z) !== (a >= z)) (d >= z ? from : to).push(2 * k + 1);
      if (from.length === 2) {
        // At a saddle, connect on the side of the interpolated centre.
        if ((a >= z) !== ((a + b + c + d) / 4 >= z)) to.reverse();
        link(from[1], to[1]);
      }
      link(from[0], to[0]);
    }
    const runs = [];
    function follow(first) {
      const line = [];
      for (let key = first; key !== undefined;) {
        const k = key >> 1, dy = key & 1, dx = 1 - dy;
        const p = (z - values[k]) / (values[k + (dy ? w : 1)] - values[k]);
        line.push([l + step * (k % w + dx * p), t + step * (Math.floor(k / w) + dy * p)]);
        const next = links.get(key);
        links.delete(key);
        key = next;
      }
      runs.push(line);
    }
    for (const key of links.keys()) if (!arrivals.has(key)) follow(key);
    for (const key of links.keys()) follow(key);
    return runs;
  }
  return { contours, sample };
}

// The rounded vertices, rather than the unrounded increments, determine the
// vectors. Long coast and height lines cannot drift even by a pen width.
function path(points, tolerance) {
  const line = simplify(points, tolerance);
  let [x, y] = line[0].map(round), d = "";
  for (let i = 1; i < line.length; i++) {
    const a = round(line[i][0]), b = round(line[i][1]);
    if (a === x && b === y) continue;
    d += (d ? " " : "M" + x + " " + y + "l") + round(a - x) + " " + round(b - y);
    x = a; y = b;
  }
  return d;
}

function broken(lines, hidden, tolerance) {
  let d = "";
  for (const line of lines) {
    let run = [];
    for (const p of line) {
      if (!hidden(...p)) run.push(p);
      else if (run.length) {
        if (run.length > 1) d += path(run, tolerance);
        run = [];
      }
    }
    if (run.length > 1) d += path(run, tolerance);
  }
  return d;
}

const overlaps = ([l, t, r, b], [x0, y0, x1, y1]) => l < x1 && r > x0 && t < y1 && b > y0;
const under = (boxes, x, y) => boxes.some(([l, t, r, b]) => l <= x && x <= r && t <= y && y <= b);

// Set figures in the least bent part of each index curve, along its tangent.
// The gap also cuts the adjoining hairlines and the downhill strokes.
function numberIndex(line, z, boxes, rivers, sample) {
  const size = 6.4, text = String(z), half = size * text.length * 0.31 + 1.4;
  if (line.length < 4 * half) return;
  let best, score = Infinity;
  for (let i = 6; i < line.length - 6; i += 3) {
    const p = line[i], [x, y] = p;
    const box = [x - half, y - 5, x + half, y + 5];
    if (boxes.some((b) => overlaps(box, b)) || (rivers && rivers(x, y).d < half)) continue;
    const around = [sample(x - half, y), sample(x + half, y), sample(x, y - 5), sample(x, y + 5)];
    if (Math.min(...around) <= 0) continue;
    let j = i, k = i;
    while (j && dist(line[j], p) < half) j--;
    while (k + 1 < line.length && dist(line[k], p) < half) k++;
    const a = line[j], b = line[k];
    if (dist(a, b) < 1.85 * half) continue;
    const angle = Math.atan((b[1] - a[1]) / (b[0] - a[0]));
    const cost = dist(lerp(a, b, 0.5), p) + Math.abs(angle) * 2 + (Math.max(...around) - Math.min(...around)) / z;
    if (cost < score && Math.abs(angle) < 0.68) {
      score = cost;
      best = { box, angle, x, y };
    }
  }
  if (!best) return;
  const { box, angle, x, y } = best;
  boxes.push(box);
  return { role: "index", text, size, anchor: "middle", italic: true, rotate: round(angle * 180 / Math.PI),
    x: round(x - 2 * Math.sin(angle)), y: round(y + 2 * Math.cos(angle)), minZoom: 2.4 };
}

// Trace both ways along the fall line. Stagger the ends across contours
// and start on the steep ground, so ranks of strokes cannot form terraces.
function hachures(model, levels, rise, hidden, figures, seed) {
  const { sample } = model, random = dice(seed), pens = new Map();
  const wet = new Set();
  const spot = (x, y) => Math.round(x * 4) + 16384 * Math.round(y * 4);
  const dry = (x, y) => !wet.has(spot(x, y));
  function ink([x, y]) {
    const c = spot(x, y);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      if (i * i + j * j <= 16) wet.add(c + i + 16384 * j);
    }
  }
  function grade(x, y) {
    const a = sample(x - 1, y) - sample(x + 1, y), b = sample(x, y - 1) - sample(x, y + 1);
    const s = Math.hypot(a, b);
    return [a / (s || 1), b / (s || 1), s / (2 * rise)];
  }
  const starts = [];
  for (const { lines } of levels) for (const line of lines) {
    let gap = random(0.2, 1.7);
    for (let i = 1; i < line.length; ++i) {
      const a = line[i - 1], b = line[i], l = dist(a, b);
      while (gap < l) {
        const [u, v] = lerp(a, b, gap / l);
        const [dx, dy, steep] = grade(u, v);
        const tone = limit(steep * (1.87 + 0.62 * (dx + dy)));
        gap += random(0.76, 1.26) * (1.86 - 0.86 * Math.sqrt(tone));
        if (steep < 0.047) continue;
        const shift = random(-0.5, 0.5) * Math.min(9, 50 / (rise * steep));
        const x = u + shift * dx, y = v + shift * dy;
        if (sample(x, y) > 0 && !hidden(x, y)) starts.push({ x, y, weight: random(0.2, 1) * steep });
      }
      gap -= l;
    }
  }

  function extend(x, y, slope, sign) {
    // Longer strokes join the shoulders to the steep coastal faces.
    const reach = random(3, 8) * (1 + 1.8 * ease((slope[2] - 0.12) / 0.32));
    const trail = [];
    for (let i = 0; i < reach; ++i) {
      const [dx, dy, steep] = slope;
      if (steep < 0.031) break;
      const u = x + sign * dx, v = y + sign * dy;
      if (!dry(u, v) || !dry((u + x) / 2, (v + y) / 2) || hidden(u, v) || sample(u, v) <= 0) break;
      slope = grade(u, v);
      if (slope[0] * dx + slope[1] * dy < 0.8) break;
      trail.push([u, v]);
      x = u;
      y = v;
    }
    return trail;
  }

  for (const { x, y } of starts.sort((a, b) => b.weight - a.weight)) {
    if (!dry(x, y)) continue;
    const slope = grade(x, y);
    const mark = [...extend(x, y, slope, -1).reverse(), [x, y], ...extend(x, y, slope, 1)];
    if (mark.length < 3) continue;
    for (let i = 1; i < mark.length; i++) {
      ink(mark[i - 1]);
      ink(lerp(mark[i - 1], mark[i], 0.5));
    }
    ink(mark.at(-1));
    const [dx, dy, steep] = slope;
    const tone = limit(steep * (1.51 + 0.86 * (dx + dy)));
    const pen = Math.floor(tone * 8) + (mark.some(([x, y]) => under(figures, x, y)) ? 10 : 0);
    if (!pens.has(pen)) pens.set(pen, []);
    pens.get(pen).push(path(mark, 0.21));
  }
  return Array.from(pens, ([pen, marks]) => ({ role: "relief", stroke: "ink",
    sw: 0.18 + (pen % 10) * 0.055, opacity: 0.49 + (pen % 10) * 0.06, d: marks.join(""),
    ...(pen >= 10 ? { maxZoom: 2.4 } : {}) }));
}

// Accumulate catchment area on the sampled slopes. From each substantial
// confluence trace the fuller branch upstream to its head. No exit from a
// closed depression, and no tributary drawn without an actual junction.
function tributaries({ sample }, box, nearest) {
  const [l, t, r, b] = box, step = 1.6;
  const nodes = [], w = Math.ceil((r - l) / step), h = Math.ceil((b - t) / step);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = l + i * step, y = t + j * step, z = sample(x, y);
    nodes.push(z > 0 ? { p: [x, y], z, area: 1, index: nodes.length } : null);
  }
  const runs = [];
  for (const cell of nodes.filter(Boolean).sort((a, b) => b.z - a.z)) {
    const { p, z, index } = cell, { d, reach, t } = nearest(...p, step);
    if (d < step) {
      if (cell.area < 88) continue;
      const line = [t < 0.5 ? reach.a : reach.b];
      for (let n = cell; n && n.area >= 4; n = n.head) line.push(n.p);
      if (line.length > 6 && dist(line[0], line.at(-1)) > step * 6 && sample(...line[0]) <= z) runs.push(line.reverse());
      continue;
    }
    let fall = 0, outlet;
    for (const k of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) {
      const n = nodes[index + k];
      if (!n || n.z >= z) continue;
      const drop = (z - n.z) / dist(p, n.p);
      if (drop > fall) { outlet = n; fall = drop; }
    }
    if (!outlet) continue;
    outlet.area += cell.area;
    if (!outlet.head || outlet.head.area < cell.area) outlet.head = cell;
  }
  // Relax the grid corners while retaining the source and junction.
  return runs.map((line) => line.map((p, i) => {
    const n = Math.min(i, line.length - i - 1, 3);
    if (!n) return p;
    let x = p[0], y = p[1];
    for (let j = 1; j <= n; j++) {
      x += line[i - j][0] + line[i + j][0];
      y += line[i - j][1] + line[i + j][1];
    }
    return lerp(p, [x / (2 * n + 1), y / (2 * n + 1)], 0.85);
  }));
}

function engrave(base, model, project, reserve, lettering, shoreline, surveyedMax) {
  const { coast, peaks = [], interval, isobaths = [], soundings = [], woods = [], marshes = [], seed = 1 } = base;
  if (!(interval > 0)) throw Error("Give the contour interval in height units");
  const rows = [], add = (row) => { if (row.d) rows.push(row); };
  const [l, t, r, b] = bounds(coast.flat().map(project)), box = [l - 3, t - 3, r + 3, b + 3];
  const [ox, oy] = project([0, 0]), span = bounds(coast.flat());
  const k = (r - l) / (span[2] - span[0]);
  if (!(k > 0 && Number.isFinite(k))) throw Error("Give relief a uniform positive projection scale");
  const rise = base.verticalPerUnit / k;
  const terrain = field(box, 0.95, (x, y) => model.height((x - ox) / k, (y - oy) / k));
  const rivers = model.rivers.map((run) => run.map(project));
  const branches = rivers.length && !base.grid ? tributaries(terrain, box, edges(rivers, false)) : [];
  const nearest = rivers.length && edges([...rivers, ...branches], false);
  // A permanent reservation clears all line work. Lettering only controls
  // placement of contour figures and the breaks in fine lines. Its ink
  // knocks out the fall lines when that particular name is typeset.
  const boxes = reserve.concat(lettering), labels = [], levels = [];
  const max = surveyedMax ?? Math.max(0, ...peaks.map((p) => p.height));
  for (let n = 1; n * interval < max; n++) {
    const level = n * interval, lines = terrain.contours(level);
    levels.push({ index: !(n % 5), lines });
    if (n % 5 === 0) for (const line of lines) {
      const label = numberIndex(line, level, boxes, nearest, terrain.sample);
      if (label) labels.push(label);
    }
  }
  const hidden = (x, y) => under(boxes, x, y);

  if (isobaths.length && soundings.length) {
    const marks = soundings.map(project), area = bounds(marks), pad = base.surveyRadius * k;
    const sea = field([area[0] - pad, area[1] - pad, area[2] + pad, area[3] + pad], 1.45,
      (x, y) => model.depth((x - ox) / k, (y - oy) / k));
    const skip = (x, y) => hidden(x, y) || marks.some(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < 29);
    for (const z of isobaths) {
      add({ role: "water", stroke: "blue", sw: 0.35, opacity: 0.72, minZoom: 2.4, dash: [0.3, 1.3],
        d: broken(sea.contours(z), skip, 0.24) });
    }
  }

  const land = edges(shoreline || coast.map((ring) => ring.map(project)));
  if (woods.length) {
    const outline = (ring) => edges([ring.map(project)]);
    const limits = woods.map(outline), fens = marshes.map(outline);
    const rough = noise(seed + 79);
    const forest = field(box, 0.82, (x, y) => {
      if (terrain.sample(x, y) <= 0) return -1;
      const room = Math.max(...limits.map((near) => near(x, y, 9).d));
      if (room < -6) return -1;
      const edge = room + 4 * rough(x / 8, y / 9) + 1.5 * rough(x / 2.6, y / 2.4);
      const grade = Math.hypot(terrain.sample(x - 1, y) - terrain.sample(x + 1, y),
        terrain.sample(x, y - 1) - terrain.sample(x, y + 1)) / (2 * rise);
      return Math.min(edge, land(x, y, 10).d - 1, ...fens.map((near) => -near(x, y, 10).d), (0.68 - grade) * 12);
    });
    const stands = forest.contours(0).filter((line) => line.length >= 10);
    add({ role: "cover", fill: "wood", opacity: 0.18, d: stands.map((run) => path(run, 0.33)).join("") });
    add({ role: "cover", stroke: "wood", sw: 0.23, opacity: 0.56, minZoom: 2.4, d: broken(stands, hidden, 0.14) });
  }

  // An interpolated height can remain positive one cell out to sea.
  // Stop the pen inside the surveyed edge, allowing for its round cap.
  const lift = (x, y) => under(reserve, x, y) || (nearest && nearest(x, y, 1).d < 0.85) ||
    land(x, y, 1).d < 0.72;
  rows.push(...hachures(terrain, levels, rise, lift, lettering.length ? [] : boxes.slice(reserve.length), seed));
  for (const { lines, index } of levels) {
    // Closely spaced contours form a grid with the fall lines if both
    // carry full ink. Fade the transverse hairlines as the grade rises.
    // Share the join between successive runs to preserve each contour.
    const runs = [[], [], [], []];
    const z = terrain.sample;
    for (const line of lines) {
      let prev = -1;
      for (let i = 0; i < line.length; i++) {
        const [x, y] = line[i];
        const slope = Math.hypot(z(x - 3, y) - z(x + 3, y), z(x, y - 3) - z(x, y + 3)) / (6 * rise);
        const tone = Math.round(3 * ease((slope - 0.05) / 0.25));
        if (tone !== prev) runs[tone].push(i ? [line[i - 1]] : []);
        runs[tone].at(-1).push(line[i]);
        prev = tone;
      }
    }
    runs.forEach((run, i) => add({ role: index ? "index" : "contour", stroke: "ochre",
      sw: index ? 0.36 : 0.18, opacity: (index ? [0.73, 0.52, 0.35, 0.27] : [0.49, 0.35, 0.23, 0.15])[i],
      minZoom: 2.4, d: broken(run, hidden, 0.17) }));
  }

  if (nearest) {
    // A confluence is a fixed vertex, even in the simplified course.
    const junctions = new Set(branches.map((line) => line.at(-1)));
    add({ role: "water", stroke: "blue", sw: 0.34, opacity: 0.85, minZoom: 2.4,
      d: broken(branches, (x, y) => under(reserve, x, y), 0.15) });
    for (let i = 0; i < 5; i++) {
      const pieces = [];
      for (const line of rivers) {
        let a = Math.floor((line.length - 1) * i / 5);
        const b = Math.floor((line.length - 1) * (i + 1) / 5);
        for (let j = a + 1; j <= b; j++) if (j === b || junctions.has(line[j])) {
          pieces.push(line.slice(a, j + 1));
          a = j;
        }
      }
      add({ role: "water", stroke: "blue", sw: 0.36 + i * 0.2, maxZoom: 6, d: pieces.map((run) => path(run, 0.68)).join("") });
      add({ role: "water", stroke: "blue", sw: 0.23 + i * 0.16, minZoom: 6, d: pieces.map((run) => path(run, 0.09)).join("") });
    }
  }
  return rows.concat(labels);
}

// Gradients are rise over run, east and south. A normal tipped to the
// north-west faces the light. Retain a small wash on lit slopes so only
// level ground has the full tone of the paper.
function shade(east, south) {
  const grade = Math.hypot(east, south);
  if (!grade) return 0;
  const exposure = (east + south) * Math.SQRT1_2 / grade;
  return Math.round(215 * (1 - Math.exp(-3.1 * grade)) * (0.65 - 0.35 * exposure));
}

// Use the section's height function, sampled twice as closely as for the
// contours. Take a central difference at each output pixel, with a fixed
// footprint on the map so the light stays the same at every resolution.
function hillshade(base, { origin: [ox, oy], scale }, width, height) {
  const project = ([x, y]) => [ox + scale * x, oy + scale * y];
  const [l, t, r, b] = bounds(base.coast.flat().map(project));
  const x0 = Math.max(0, Math.floor(l)), x1 = Math.min(1400, Math.ceil(r));
  const y0 = Math.max(0, Math.floor(t)), y1 = Math.min(960, Math.ceil(b));
  if (!(x0 < x1 && y0 < y1)) throw Error("Relief lies outside the sheet");
  const model = relief(base, { draw: false });
  const { sample } = field([x0 - 2, y0 - 2, x1 + 2, y1 + 2], 0.5,
    (x, y) => model.height((x - ox) / scale, (y - oy) / scale));
  const dx = 1400 / width, dy = 960 / height, gain = scale / (2 * base.verticalPerUnit);
  const pixels = new Uint8Array(width * height);
  for (let j = Math.floor(y0 / dy); j < Math.ceil(y1 / dy); j++) {
    const y = (j + 0.5) * dy;
    for (let i = Math.floor(x0 / dx); i < Math.ceil(x1 / dx); i++) {
      const x = (i + 0.5) * dx;
      if (sample(x, y) <= 0) continue;
      pixels[j * width + i] = shade((sample(x + 1, y) - sample(x - 1, y)) * gain,
        (sample(x, y + 1) - sample(x, y - 1)) * gain);
    }
  }
  return pixels;
}

module.exports = { relief, hillshade, shade, field };
