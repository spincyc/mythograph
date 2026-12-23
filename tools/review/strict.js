// The full list a sheet drawn to standard 3 is held to (docs/algorithm.md, stage 5).
// Every rule reads what was drawn: the painted marks, and the lines and boxes the
// renderer laid out. A plain error is a "must". A sign of weak design is a "look",
// because a hard limit there would only teach authors to fill cells and invent links.
const map = require("../../atlas/cartography");
const base = require("../../atlas/render/base");
const board = require("../../atlas/render/diagram-15-board");
const genealogy = require("../../atlas/render/genealogy");
const timeline = require("../../atlas/render/timeline");
const journeys = require("../../atlas/journeys");
const { corners, crossing, depth, extent, grow, inside, mid, passage, rect, shared, strokes } = require("./geometry");
const { FLOOR: LINEAGE_FLOOR, lineage } = require("./lineage");

const [, , W, H] = map.world;
const REST = 11;          // the smallest type a whole sheet can be read in
const FAR = 40;           // how far a name may stand from its mark without a leader
const FRAME = 16;         // the inner rule lies at 12 to 13.5, and a box needs a little air
const ALIKE = 8;          // more boxes than this of one size want a reason

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const gap = ([x, y], [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
const long = pts => pts.reduce((n, p, i) => n + (i ? dist(pts[i - 1], p) : 0), 0);
const shows = o => !o._hidden && (o._effMinZoom ?? o.minZoom ?? 1) <= 1;
const percent = n => Math.round(n * 100) + "%";
const runs = parts => parts.flatMap(p => p.slice(1).map((q, i) => [p[i], q])).filter(([a, b]) => dist(a, b) > 0.05);

// The distance from a point to a polyline. Coasts have thousands of points and
// journeys hundreds, so this takes one square root and makes no arrays.
function away(p, line) {
  const px = p[0], py = p[1];
  let best = Infinity, ax = line[0][0], ay = line[0][1];
  for (let i = 1; i < line.length; i++) {
    const bx = line[i][0], by = line[i][1], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
    let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const x = px - ax - t * dx, y = py - ay - t * dy, d = x * x + y * y;
    if (d < best) best = d;
    ax = bx; ay = by;
  }
  return Math.sqrt(best);
}

// Whether a point lies within so many units of a line, or inside a shape. The box
// round it answers for most of them.
const frames = new WeakMap();
const frame = line => frames.get(line) || frames.set(line, extent(line)).get(line);
const near = (p, line, most) => gap(p, frame(line)) < most && away(p, line) < most;
const holds = (shape, p) => gap(p, frame(shape)) === 0 && base.contains(shape, ...p);

// ── The lines and the words ────────────────────────────────────────────────

// Each link at rest: its bends, what it joins, what it is, and when it was painted.
// Lines with one trunk are one figure, such as a couple and their children, or
// several ties of one kind that leave one person together.
function linksOf({ plate, drawn, laid, lines, quote }) {
  const { geom } = plate;
  const ends = new Map();
  for (const d of drawn) if (d.kind === "path") for (const l of d.lines) for (const p of [l[0], l.at(-1)]) ends.set(p.map(Math.round).join(), d.at);
  const painted = parts => Math.max(-1, ...parts.flatMap(p => [p[0], p.at(-1)]).map(p => ends.get(p.map(Math.round).join()) ?? -1));
  const link = l => ({ ...l, at: l.at ?? painted(l.parts), box: extent(l.parts.flat()) });
  if (geom.nodes) {
    const name = id => quote(geom.nodeById.get(id)?.name ?? id);
    return [
      ...geom.unions.filter(shows).map((u, i) => link({ kind: u.kind || "marriage", trunk: "union " + i, mid: u.at, to: "union " + i,
        name: "the line of " + u.partnerNodes.map(n => name(n.id)).join(" and "), parts: [...u.partnerSegs, ...u.childSegs].map(s => s.pts).filter(p => p?.length > 1) })),
      ...geom.edges.filter(e => shows(e) && e.pts?.length > 1).map(e => link({ kind: e.kind, trunk: e.kind + " from " + e.from, to: e.kind + " to " + e.to, mid: e.mid, label: e.label,
        name: `the line from ${name(e.from)} to ${name(e.to)}`, parts: [e.pts] })),
    ].filter(l => l.parts.length);
  }
  if (geom.events) {
    const name = id => quote(geom.eventById?.get(id)?.name ?? id);
    return (geom.links || []).filter(shows).map(l => ({ l, pts: l.pts?.length > 1 ? l.pts : l.d ? strokes(l.d).flat() : [] })).filter(x => x.pts.length > 1)
      .map(({ l, pts }) => link({ kind: l.kind, trunk: l.kind + " from " + l.from, to: l.kind + " to " + l.to, mid: l.mid, label: l.shortLabel || l.label,
        name: `the link from ${name(l.from)} to ${name(l.to)}`, parts: [pts] }));
  }
  if (laid) return laid.marks.filter(m => m.kind === "link" && !m.hidden && m.pieces?.length).map(m => {
    // A link in the colour of the card it joins belongs to that card.
    const own = !m.tint || m.ends.some(e => e?.tint === m.tint);
    const of = m.ends.map((e, i) => (e ? e.id || e.i : "point " + m[i ? "to" : "from"])), look = [m.tint, m.line].join();
    return link({ kind: (own ? "" : m.tint + " ") + (m.line || "solid"), tint: m.tint || "ink", line: m.line || "solid", plain: own, trunk: look + of[0], to: look + of[1], label: m.label, name: "the link " + quote(m.name), parts: m.pieces.filter(p => p.length > 1), at: -1 });
  }).filter(l => l.parts.length);
  return lines.map(l => link({ kind: "", trunk: "from " + (l.ends?.[0]?.name || l.name), to: "to " + (l.ends?.[1]?.name || l.name), name: l.name, parts: l.parts, at: l.at, start: l.parts[0][0], end: l.parts[0].at(-1) }));
}
const oneFigure = (a, b) => a.trunk === b.trunk || a.to === b.to ||
  !!a.start && (dist(a.start, b.start) < 10 || dist(a.end, b.end) < 10);

const words = t => t.kind === "text" && t.opacity >= 0.35 && !/^\.+$/.test(t.text) && ([...t.text].length > 1 || /\d/.test(t.text));

// How far a line runs through the letters themselves, not the air round them. The
// letters are looked at straight, whatever angle they are set at.
function strikes(pts, t) {
  const [o, x, , y] = t.quad, w = dist(o, x), h = dist(o, y);
  if (w < 2 || h < 2) return null;
  const ux = [(x[0] - o[0]) / w, (x[1] - o[1]) / w], uy = [(y[0] - o[0]) / h, (y[1] - o[1]) / h];
  const local = pts.map(([a, b]) => [(a - o[0]) * ux[0] + (b - o[1]) * ux[1], (a - o[0]) * uy[0] + (b - o[1]) * uy[1]]);
  const hit = passage(local, [1.5, 0.2 * h, w - 1.5, 0.85 * h]);
  if (hit.total < Math.min(4, 0.6 * h)) return null;
  return [o[0] + ux[0] * hit.at.x + uy[0] * hit.at.y, o[1] + ux[1] * hit.at.x + uy[1] * hit.at.y];
}

function typeRules({ texts, add, list, quote, where }) {
  const small = texts.filter(t => t.size < REST - 0.05).sort((a, b) => a.size - b.size);
  if (small.length)
    add("must", "Type under 11", `${small.length} of ${texts.length} lines at rest are set under ${REST} units, from ${small[0].size.toFixed(1)}: ${list(small.map(t => quote(t.text) + " at " + where(t.box)), 4)}`,
      "Say less and set it larger, or let it wait for a closer view with minZoom.", small.length);
}

// ── Lines against lines, words and signs ───────────────────────────────────

// Where two lines lie on each other: side by side within two units, the same way.
function sharedRun(a, b) {
  const [w, h] = shared(grow(a.box, 2), grow(b.box, 2));
  if (w <= 0 || h <= 0) return null;
  let total = 0, at = null;
  const second = runs(b.parts);
  for (const [p, q] of runs(a.parts)) {
    const l = dist(p, q), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    for (const [r, s] of second) {
      const m = dist(r, s);
      if (Math.abs(u[0] * (s[1] - r[1]) - u[1] * (s[0] - r[0])) > 0.06 * m) continue;
      const side = z => Math.abs(u[0] * (z[1] - p[1]) - u[1] * (z[0] - p[0])), along = z => (z[0] - p[0]) * u[0] + (z[1] - p[1]) * u[1];
      if (Math.max(side(r), side(s)) > 2) continue;
      const [t0, t1] = [Math.max(0, Math.min(along(r), along(s))), Math.min(l, Math.max(along(r), along(s)))];
      if (t1 <= t0) continue;
      total += t1 - t0;
      at ||= [p[0] + u[0] * (t0 + t1) / 2, p[1] + u[1] * (t0 + t1) / 2];
    }
  }
  return total > 12 ? { total, at } : null;
}

// The rings that hold a sign and break a line. A plate at standard 3 draws its signs as
// paths, so there the layout says where they stand.
function signsOf({ g, plate, drawn }) {
  const { geom } = plate;
  if (!geom.nodes && !geom.events) return [];
  if (g.standard === 3) {
    const placed = (geom.nodes ? [...geom.unions.filter(u => shows(u) && u._sign).map(u => u.at), ...geom.edges.filter(e => shows(e) && e._sign).map(e => e.mid)] : []).filter(Boolean);
    return [...new Map(placed.map(p => [p.join(), { point: p, r: 8.5, at: -1 }])).values()];
  }
  const out = [];
  for (const t of drawn) {
    if (t.kind !== "text" || [...t.text].length > 1 || /[\d\p{L}]/u.test(t.text) && t.text !== "?") continue;
    const ring = drawn.slice(Math.max(0, t.at - 3), t.at).findLast(d => d.kind === "disc" && d.solid > 0.5 && inside(t.box, grow(d.box, 1)));
    if (ring && ring.box[2] - ring.box[0] < 24) out.push({ point: mid(ring.box), r: (ring.box[2] - ring.box[0]) / 2, at: ring.at, glyph: t.text });
  }
  return out;
}

function lineRules(ctx) {
  const { g, plate, drawn, texts, links, add, list, quote, spot, where, cards } = ctx, { geom } = plate;
  const overlaps = [];
  links.forEach((a, i) => links.slice(i + 1).forEach(b => {
    if (oneFigure(a, b)) return;
    const run = sharedRun(a, b);
    if (run) overlaps.push(`${a.name} and ${b.name} for ${Math.round(run.total)} units at ${spot(...run.at)}`);
  }));
  for (const what of overlaps) add("must", "Line on a line", what, "Give each its own lane, so that both can be followed from end to end.");

  // A box painted after the line and before the words hides the line from them.
  const covers = drawn.filter(d => (d.kind === "box" || d.kind === "disc") && d.solid >= 0.75);
  const hidden = (line, t, p) => covers.some(b => b.at > line.at && b.at < t.at && inside([...p, ...p], b.box));
  const role = t => {
    const said = s => (s || "").toUpperCase().includes(t.text.toUpperCase());
    if ((geom.events || []).some(e => said(e.name))) return "the name ";
    return [...(geom.bands || []), ...(geom.eras || [])].some(b => said(b.label)) ? "the title " : "";
  };
  const letters = texts.filter(t => !cards.some(c => c.id && inside(t.box, c.box, 2)) || !geom.nodes);
  for (const line of links) {
    const struck = [];
    for (const t of letters) {
      if (line.label && line.label.includes(t.text)) continue;
      const [w, h] = shared(line.box, t.box);
      if (w < 0 || h < 0) continue;
      const at = line.parts.map(p => strikes(p, t)).find(Boolean);
      if (at && !hidden(line, t, at)) struck.push(`${role(t)}${quote(t.text)} at ${spot(...at)}`);
    }
    if (struck.length) add("must", "Line through words", `${line.name} runs through ${list(struck, 4)}`, "Lead the line round the words, or move the words to the empty side.", struck.length);
  }

  const signs = signsOf(ctx), nodeBoxes = geom.nodes ? geom.nodes.filter(shows).map(n => ({ n, box: rect(n._rect) })) : [];
  signs.forEach((s, i) => {
    const near = links.map(l => ({ l, d: Math.min(...l.parts.map(p => away(s.point, p))) })).filter(x => x.d < s.r - 1.5).sort((a, b) => a.d - b.d || (dist(a.l.mid || [0, 0], s.point) - dist(b.l.mid || [0, 0], s.point)));
    const mine = near.find(x => x.l.mid && dist(x.l.mid, s.point) < 2) || near[0], others = near.filter(x => x !== mine && !oneFigure(x.l, mine.l));
    if (others.length) add("must", "Line through a sign", `the sign ${s.glyph ? quote(s.glyph) + " " : ""}at ${spot(...s.point)} on ${mine.l.name} is also crossed by ${list(others.map(x => x.l.name), 3)}`,
      "Slide the sign along its own line until it stands alone.");
    const over = nodeBoxes.find(({ box }) => gap(s.point, box) < s.r - 1.5);
    if (over) add("must", "Sign cut by a card", `the sign ${s.glyph ? quote(s.glyph) + " " : ""}at ${spot(...s.point)} runs under the card ${quote(over.n.name)}`, "Move the cards apart, so that the sign has room between them.");
    for (const o of signs.slice(i + 1)) if (dist(o.point, s.point) < o.r + s.r - 2)
      add("must", "Signs over each other", `the signs at ${spot(...s.point)} and ${spot(...o.point)}`, "Slide one of them along its line.");
  });

  // Many lines close beside each other read as one cable.
  const total = links.reduce((n, l) => n + long(l.parts.flat()), 0);
  if (geom.nodes && links.length > 9) {
    const cells = new Map(), samples = links.flatMap((l, i) => l.parts.flatMap(p => {
      const out = [];
      for (let k = 1; k < p.length; k++) for (let s = 3, d = dist(p[k - 1], p[k]); s < d; s += 6) out.push([p[k - 1][0] + (p[k][0] - p[k - 1][0]) * s / d, p[k - 1][1] + (p[k][1] - p[k - 1][1]) * s / d, i]);
      return out;
    }));
    const key = (x, y) => Math.floor(x / 11) + "," + Math.floor(y / 11);
    for (const s of samples) cells.set(key(...s), [...(cells.get(key(...s)) || []), s]);
    const close = samples.filter(([x, y, i]) => {
      for (let a = -11; a < 12; a += 11) for (let b = -11; b < 12; b += 11)
        if ((cells.get(key(x + a, y + b)) || []).some(q => q[2] !== i && Math.hypot(q[0] - x, q[1] - y) < 11 && !oneFigure(links[q[2]], links[i]))) return true;
      return false;
    }).length;
    if (close > samples.length * 0.4) add("look", "Lines in a bundle", `${percent(close / samples.length)} of all line lies within 11 units of another line`, "Seat people who are joined side by side, and let fewer ties rest on the plate.");
    const round = links.map(l => ({ l, n: Math.max(...l.parts.map(long)), d: Math.max(...l.parts.map(p => dist(p[0], p.at(-1)))) })).filter(x => x.n > 700 && x.n > 1.8 * x.d).sort((a, b) => b.n - a.n);
    if (round.length) add("look", "Long way round", list(round.map(x => `${x.l.name} runs ${Math.round(x.n)} units to join two cards ${Math.round(x.d)} apart`), 4), "Seat the two nearer to each other.");
  }
  return total;
}

// ── The key ────────────────────────────────────────────────────────────────

function keyRules({ world, g, plate, drawn, laid, links, add, list, quote }) {
  const { geom, c } = plate, said = new Set(drawn.filter(t => t.kind === "text").map(t => t.text));
  const count = (rows, of) => { const n = new Map(); for (const r of rows) n.set(of(r), (n.get(of(r)) || 0) + 1); return n; };
  const missing = [];
  let items = [];
  if (geom.nodes || geom.events) {
    const legend = geom.nodes
      ? (kind, couple) => genealogy.activeLegendItems(c, { standard: g.standard, keyLabels: g.keyLabels, nodes: [], unions: couple ? [{ kind, partners: ["a", "b"] }] : [], edges: couple ? [] : [{ kind }] })
      : (kind, mark) => timeline.activeLegendItems(c, { ...g, synchronies: [], eras: [], events: mark ? [{ kind }] : [], links: mark ? [] : [{ kind }] });
    // An entry counts only if its words were printed: a full key drops the last ones.
    const keyed = geom.key ? (kind, first) => geom.key.some(k => k.kinds.includes((first ? "event:" : "link:") + kind))
      : (kind, first) => legend(kind, first).some(it => said.has(it.label));
    const check = (rows, first, noun) => {
      for (const [kind, n] of count(rows, r => r.kind || "milestone")) if (!keyed(kind, first)) missing.push(`${n} ${noun}${n === 1 ? "" : "s"} of the kind ${quote(kind)}`);
    };
    // Descent is what a tree is; its plain line needs no entry.
    if (geom.nodes) {
      check(geom.unions.filter(u => shows(u) && u.partnerNodes.length > 1), true, "couple");
      check(geom.edges.filter(e => shows(e) && !["parent", "biological"].includes(e.kind)), false, "tie");
    } else {
      // A braid names each knot and numbers each mark, and its key says what those are.
      const named = geom.key?.some(k => k.kinds.includes("knot"));
      check(named ? [] : geom.events.filter(e => shows(e) && !e._cluster), true, "event");
      if (!geom.sessions?.length || !geom.key) check(geom.links.filter(shows), false, "link");
    }
    items = geom.key || (geom.nodes ? genealogy : timeline).activeLegendItems(c, g).filter(i => said.has(i.label));
  } else if (laid) {
    const swatches = laid.marks.flatMap(m => m.swatches || []);
    const inKey = l => swatches.some(s => s.line && s.line === l.line && (l.plain || (s.tint || "ink") === l.tint));
    // One style of line whose every link says what it is needs no key.
    const mute = links.filter(l => !l.label && !inKey(l)), styles = count(mute, l => l.kind);
    if (new Set(links.map(l => l.kind)).size > 1 || links.some(inKey)) for (const [kind, n] of styles) missing.push(`${n} link${n === 1 ? "" : "s"} drawn ${kind}`);
    const tints = count(laid.marks.filter(m => (m.kind === "card" || m.kind === "dot") && m.tint && !["ink", "paper"].includes(m.tint)), m => m.tint);
    const loose = [...tints].filter(([t, n]) => n > 1 && !swatches.some(s => s.tint === t));
    if (swatches.length && loose.length) add("look", "Colour not in the key", list(loose.map(([t, n]) => `${n} marks in ${t}`), 6), "Let one colour mean one thing, and say in the key what it is.");
  }
  if (missing.length) add("must", "Not in the key", list(missing, 8), "Make the key from the kinds that are drawn, or say on the line itself what it is.", missing.length);
  const twice = [...Map.groupBy(items.filter(i => i.glyph), i => i.glyph)].filter(([, same]) => new Set(same.map(i => i.label)).size > 1);
  if (twice.length) add("must", "One sign for two things", list(twice.map(([s, same]) => `${quote(s)} for ${same.map(i => quote(i.label)).join(" and ")}`)), "Give each kind its own sign, or join the two kinds under one word.", twice.length);
  if (items.length > 12) add("look", "Long key", `${items.length} entries`, "Let fewer kinds rest on the plate. Nobody learns more than about eight signs.");
}

// ── Names beside their marks ───────────────────────────────────────────────

function placeRules(ctx) {
  const { world, g, plate, texts, add, quote, spot, list } = ctx, { geom } = plate;
  if (geom.events) {
    const shown = geom.events.filter(e => shows(e) && e._labelBox && !e._cluster);
    for (const e of shown) {
      const box = e._labelBox, [x, y] = mid(box), away = gap(e.at, box);
      const era = (geom.eras || []).find(r => e.at[0] >= r.xLeft - 1 && e.at[0] <= r.xRight + 1), track = e._trackObj;
      const inEra = !era || Math.min(box[2], era.xRight) - Math.max(box[0], era.xLeft) >= 0.5 * (box[2] - box[0]);
      const inTrack = g.archetype === "warp" || !track || track.yTop === undefined || y >= track.yTop - 2 && y <= track.yBottom + 2;
      const says = `${quote(e.name)} at ${spot(x, y)} belongs to the mark at ${spot(...e.at)}`;
      // A warp sets story time against the order of telling, so its names stand off the curve and lead to it.
      if (!inEra && !(g.archetype === "warp" && e._stem?.length > 1)) add("must", "Name in another era", `${says}, in ${quote(era.label || era.id)}`, "A name in the wrong era is a false statement. Set it beside its own mark.");
      else if (!inTrack) add("must", "Name in another row", `${says}, in ${quote(track.label || track.id)}`, "Set it beside its own mark, or give that row more height.");
      else if (away > FAR && !(e._stem?.length > 1)) add("must", "Name far from its mark", `${says}, ${Math.round(away)} units off, and nothing ties them`, "Set it beside its own mark, or lead a line to it.");
    }
    for (const e of shown) if (e._stem?.length > 1) {
      const own = grow(e._labelBox, 3), hit = texts.filter(t => !inside(t.box, own, 2)).map(t => ({ t, at: strikes(e._stem, t) })).filter(x => x.at);
      if (hit.length) add("must", "Leader through words", `the leader of ${quote(e.name)} runs through ${list(hit.map(h => `${quote(h.t.text)} at ${spot(...h.at)}`), 3)}`, "Move the name to the side of its mark that is clear.", hit.length);
    }
    const bare = geom.events.filter(e => !e._hidden && !e._labelBox || (e._effMinZoom ?? 1) > 1).length;
    if (bare > geom.events.length / 4 && !geom.clusters?.length) add("look", "Marks without names", `${bare} of ${geom.events.length} events are drawn with no name at rest`, "Draw fewer, or gather a run of small events under one numbered mark.");
    const mute = (geom.axis?.ticks || []).filter(t => t.major && t.label && t._showLabel === false);
    if (mute.length) add("must", "Tick without its label", list(mute.map(t => `${quote(t.label)} at ${spot(t.x, geom.axis.y)}`)), "Shorten the labels, or drop the tick.", mute.length);
    gridRule(ctx);
  } else if (["land", "elevation", "stars"].includes(g.chart || "land")) {
    const laid = plate.labelsLayout(map.world, 1), tied = new Set(laid.titles.filter(t => t.kind === "leader").map(t => t.name));
    // In a cutaway the mark is at the foot of a thing and the name over its head, and the thing ties them.
    const things = (g.structures || []).map(o => extent(o.points)).filter(b => b[2] - b[0] < 260);
    for (const s of laid.settlements) {
      if (!s.label?.lb || tied.has(s.name)) continue;
      const off = gap([s.x, s.y], s.label.lb);
      const over = g.chart === "elevation" && s.x > s.label.lb[0] && s.x < s.label.lb[2];
      if (off > 22 && things.some(b => gap([s.x, s.y], b) < 9 && Math.min(...shared(grow(b, 14), s.label.lb)) > 0)) continue;
      if (off > FAR && !over) add("must", "Name far from its mark", `${quote(s.name)} stands ${Math.round(off)} units from its mark at ${spot(s.x, s.y)}, and nothing ties them`, "Give it a smaller offset, or lead a line to it.");
      else if (off > 22) add("look", "Name loose from its mark", `${quote(s.name)} stands ${Math.round(off)} units from its mark at ${spot(s.x, s.y)}`, "Give it a smaller offset, or lead a line to it.");
    }
  }
}

function gridRule({ plate: { geom }, add }) {
  const tracks = geom.tracks || [], eras = geom.eras || [];
  if (tracks.length < 2 || eras.length < 2 || geom.engraving) return;
  let empty = 0;
  for (const t of tracks) for (const e of eras) {
    const held = geom.events.some(v => shows(v) && v._labelBox && v._trackObj?.id === t.id && v.at[0] >= e.xLeft && v.at[0] <= e.xRight) ||
      (geom.spans || []).some(s => s.track === t.id && Math.min(s.x1, e.xRight) - Math.max(s.x0, e.xLeft) > 12);
    if (!held) empty++;
  }
  const all = tracks.length * eras.length;
  if (empty > all / 2) add("look", "Most of the grid is empty", `${empty} of ${all} places where a row meets an era hold nothing at rest`, "Give a row only to the eras where something happens in it, or choose another form.");
}

// ── The title and the frame ────────────────────────────────────────────────

function titlePlaque({ g, drawn, laid }) {
  if (laid?.title) { const [x, y, w, h] = laid.title.box; return [x, y, x + w, y + h]; }
  if (!g.cartouche) return null;
  const at = [...g.cartouche, ...g.cartouche];
  return drawn.filter(b => b.kind === "box" && b.solid > 0.7 && inside(at, b.box) && b.box[2] - b.box[0] > 90 && b.box[2] - b.box[0] < 760)
    .sort((a, b) => b.box[2] - b.box[0] - a.box[2] + a.box[0])[0]?.box || null;
}
// The flourishes in the corners of the frame, where the form has them.
function flourishes(drawn) {
  const out = [];
  for (const d of drawn) if (d.kind === "path") for (const l of d.lines) {
    const b = extent(l), x = b[0] < W / 2 ? [b[0], b[2]] : [W - b[2], W - b[0]], y = b[1] < H / 2 ? [b[1], b[3]] : [H - b[3], H - b[1]];
    if (x[0] > 11 && x[0] < 18 && y[0] > 11 && y[0] < 18 && x[1] < 62 && y[1] < 62 && x[1] - x[0] > 8 && y[1] - y[0] > 8) out.push(l);
  }
  return out;
}

function frameRules(ctx) {
  const { drawn, texts, add, quote, where, spot } = ctx, box = titlePlaque(ctx), corner = flourishes(drawn);
  const over = b => corner.some(l => passage(l, grow(b, -1)).total > 1.5);
  if (box) {
    const out = Math.max(FRAME - box[0], FRAME - box[1], box[2] - W + FRAME, box[3] - H + FRAME);
    if (out > 0 || over(box)) add("must", "Title box in the frame", `the title box from ${spot(box[0], box[1])} to ${spot(box[2], box[3])} ${out > 4 ? "runs through the frame" : over(box) ? "lies on the corner ornament" : "touches the frame"}`,
      "Move geography.cartouche in. A box needs 30 units clear of the frame.");
  }
  for (const t of texts) {
    if (box && inside(t.box, box, 2)) continue;
    if (over(t.box)) add("must", "Words on the corner ornament", `${quote(t.text)} at ${where(t.box)}`, "Move it in from the corner.");
    else if (Math.max(14 - t.box[0], 14 - t.box[1], t.box[2] - W + 14, t.box[3] - H + 14) > 0) add("must", "Words on the frame", `${quote(t.text)} at ${where(t.box)}`, "Move it in, so that the frame has clear air inside it.");
  }
}

// ── The land ───────────────────────────────────────────────────────────────

function landRules(ctx) {
  const { world, g, plate, drawn, texts, add, list, quote, spot, where } = ctx, { geom } = plate;
  if ((g.chart || "land") !== "land") return;
  const { land, places } = world, coasts = geom.coastPolys?.length ? geom.coastPolys : land.coast || [], lakes = geom.lakePolys || land.lakes || [];
  const ring = p => [...p, p[0]], shores = [...coasts, ...lakes].map(ring);
  const dry = p => !(coasts.length && !coasts.some(c => holds(c, p))) && !lakes.some(l => holds(l, p));
  const ashore = (p, most) => shores.some(l => near(p, l, most));
  const shore = p => Math.min(Infinity, ...shores.map(l => away(p, l)));
  const off = ([x, y]) => x < 18 || y < 18 || x > W - 18 || y > H - 18;
  const panels = ([x, y]) => (g.panels?.x || []).some(v => Math.abs(v - x) < 12) || (g.panels?.y || []).some(v => Math.abs(v - y) < 12);
  const soak = [...(land.marshes || []), ...(land.deserts || [])];

  const rivers = land.rivers || [];
  rivers.forEach((river, i) => {
    const wet = p => off(p) || panels(p) || !dry(p) || ashore(p, 12) || rivers.some((o, j) => j !== i && near(p, o, 9)) || soak.some(m => base.contains(m, ...p) || away(p, ring(m)) < 6);
    const ends = [river[0], river.at(-1)];
    if (!ends.some(wet)) {
      const far = Math.min(...ends.map(shore));
      add("must", "River with no mouth", `the river from ${spot(...ends[0])} to ${spot(...ends[1])} reaches no water${far < 60 ? ` and stops ${Math.round(far)} units short` : ""}`, "Lead it to the sea, a lake, another river or the edge of the sheet.");
    }
    const over = (land.ridges || []).map(r => { for (const s of runs([river])) for (const q of runs([r])) { const x = crossing(s, q); if (x) return x; } }).find(Boolean);
    if (over) add("look", "River through a range", `the river from ${spot(...ends[0])} crosses a ridge at ${spot(...over)}`, "Rivers run from hills to the sea. Take it round, or open a gap in the range.");
  });

  for (const b of g.boundaries || []) {
    const pts = b.points || b, loose = [pts[0], pts.at(-1)].filter(p => !off(p) && !panels(p) && !ashore(p, 12));
    if (loose.length && dist(pts[0], pts.at(-1)) > 12) add("look", "Boundary that ends nowhere", `the boundary from ${spot(...pts[0])} to ${spot(...pts.at(-1))} stops at ${list(loose.map(p => spot(...p)))}`, "End it at a coast, a river or the edge, and say what it divides.");
  }

  journeyRules(ctx, dry);

  // Names over what they would hide.
  const named = texts.filter(t => Object.hasOwn(places.settlements, t.text) || Object.keys(places.titles).some(n => n.toUpperCase() === t.text.toUpperCase()));
  for (const t of named) {
    const box = grow(t.box, -1);
    for (const s of g.ships || []) if (Math.min(...shared(vessel(s), box)) > 2) add("must", "Name over a ship", `${quote(t.text)} at ${where(t.box)} and the ship at ${spot(...s)}`, "Move the ship.");
    for (const r of rivers) for (const p of [r[0], r.at(-1)]) if (!off(p) && inside([...p, ...p], box) && ashore(p, 8)) add("look", "Name over a river mouth", `${quote(t.text)} covers ${spot(...p)}`, "Change its offset.");
    const isle = coasts.find(c => { const e = extent(c); return e[2] - e[0] < 60 && e[3] - e[1] < 60 && Math.min(...shared(e, box)) > 4 && shared(e, box)[0] * shared(e, box)[1] > 0.35 * (e[2] - e[0]) * (e[3] - e[1]); });
    if (isle) add("look", "Name over an island", `${quote(t.text)} at ${where(t.box)} covers a small island`, "Change its offset.");
  }
  const cut = named.filter(t => !Object.hasOwn(places.settlements, t.text) && shores.some(l => strikes(l, t)));
  if (cut.length) add("look", "Name across a coast", list(cut.map(t => `${quote(t.text)} at ${where(t.box)}`)), "Set the name of a land on the land and the name of a sea on the sea.");
  const box = titlePlaque(ctx);
  if (box && coasts.some(c => c.some(p => inside([...p, ...p], box)))) add("look", "Title box over a coast", `the title box at ${where(box)} hides part of the shore`, "Move it to open sea or bare ground.");
}

// The hull and sails of the ship symbol, a little inside its outline.
const vessel = ([x, y, s = 1]) => [x - 44 * s, y - 56 * s, x + 42 * s, y + 16 * s];

function journeyRules({ world, g, add, quote, spot }, dry) {
  const seen = new Set(), roads = (world.land.roads || []).filter(r => !["wall", "sealane", "canal"].includes(r.kind)), lanes = (world.land.roads || []).filter(r => r.kind === "sealane");
  const at = n => journeys.position(world, n).slice(0, 2);
  for (const b of world.books) for (const r of b.routes) for (let i = 1; i < r.stops.length; i++) {
    const [from, to] = [r.stops[i - 1], r.stops[i]], info = from === to ? null : journeys.segmentInfo(world, from, to, r._stopNames?.[i] || r.name);
    if (!info?.points.length || ["air", "portal", "starship"].includes(info.mode)) continue;
    const key = [from, to].sort().join("|") + info.mode + info.points.join(";").length;
    if (seen.has(key)) continue;
    seen.add(key);
    const a = at(from), z = at(to), bends = info.points, says = `${quote(r.name)} from ${quote(from)} to ${quote(to)}`;
    const line = bends.length > 2 ? base.sampleCubics(base.catmullRomCubics(bends, false, 0.5), 4).map(s => [s.x, s.y]) : runs([bends]).flatMap(([p, q]) => { const n = Math.ceil(dist(p, q) / 4) || 1; return Array.from({ length: n + 1 }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
    if (info.mode === "land" || info.mode === "sea") {
      const wrong = p => info.mode === "sea" ? dry(p) : !dry(p) && !lanes.some(l => near(p, l.points, 6));
      let run = 0, worst = 0, where = null;
      line.slice(1).forEach((p, k) => {
        if (Math.min(dist(p, a), dist(p, z)) <= 15 || !wrong(p)) { run = 0; return; }
        run += dist(line[k], p);
        if (run > worst) { worst = run; where = p; }
      });
      // A ford or a harbour basin is narrow; a sound is not.
      if (worst > 14 && info.mode === "land") add("must", "Land journey over water", `${says} goes ${Math.round(worst)} units over water near ${spot(...where)}`, "Bend the passage over dry land, or say how they crossed: mode sea, river or air.");
      if (worst > 24 && info.mode === "sea") add("look", "Ship over land", `${says} sails ${Math.round(worst)} units over land near ${spot(...where)}`, "Bend the passage round the coast.");
    }
    if (info.mode !== "land" || dist(a, z) < 30) continue;
    for (const road of roads) {
      if (!near(a, road.points, 9) || !near(z, road.points, 9)) continue;
      const gaps = road.points.map(p => [dist(p, a), dist(p, z)]), [k0, k1] = [0, 1].map(k => gaps.reduce((m, d, j) => (d[k] < gaps[m][k] ? j : m), 0)).sort((p, q) => p - q);
      if (long([k0 === k1 ? a : road.points[k0], ...road.points.slice(k0, k1 + 1)]) > 1.7 * dist(a, z)) continue;
      const lost = line.filter(p => !near(p, road.points, 10)).length / line.length;
      if (lost > 0.3) add("must", "Journey off its road", `${says} leaves ${road.name ? quote(road.name) : "the road"} at ${spot(...road.points[k0])} for ${percent(lost)} of the way, though it joins both places`, "Give the passage the bends of the road. Two lines between two towns say there are two roads.");
      break;
    }
  }
}

// A map of a journey shows that journey before anyone clicks: the way itself, or
// captions that say what happened where.
function storyRule({ world, g, texts, add }) {
  if ((g.chart || "land") !== "land") return;
  const tours = world.books.flatMap(b => b.routes).filter(r => new Set(r.stops).size > 2);
  if (!tours.length) return;
  const told = texts.filter(t => /^(?:\d{1,2}|[IVX]{1,5})\s?[·.:)–]\s*\p{L}/u.test(t.text) || /\b(?:Ch\.|Chapter|Book|Day|Night|Canto|Act) \d/.test(t.text)).length;
  const marks = [...(g.structures || []), ...(g.lines || [])].map(s => ({ pts: s.points, box: grow(extent(s.points), 6) }));
  const drawn = r => {
    let all = 0, on = 0;
    for (const leg of journeys.legs(world, r)) for (const [p, q] of runs([leg])) for (let s = 4, d = dist(p, q); s < d; s += 8) {
      const at = [p[0] + (q[0] - p[0]) * s / d, p[1] + (q[1] - p[1]) * s / d];
      all++;
      if (marks.some(m => inside([...at, ...at], m.box) && away(at, m.pts) < 6)) on++;
    }
    return all > 8 && on / all > 0.3;
  };
  if (told < 3 && !tours.some(drawn)) add("must", "Nothing happens on the plate", `${tours.length} journey${tours.length === 1 ? "" : "s"} can be opened, and none of them, and no captioned event, is drawn at rest`,
    "Draw the lead journey on the plate, or set three to seven short captions where things happen.");
}

// ── Trees ──────────────────────────────────────────────────────────────────

function treeRules({ plate: { geom }, add, list, quote }) {
  if (!geom.nodes) return;
  const nodes = geom.nodes.filter(shows), group = new Map(nodes.map(n => [n.id, n.id]));
  const root = id => { while (group.get(id) !== id) id = group.get(id); return id; };
  const join = ids => { const own = ids.filter(id => group.has(id)); for (const id of own.slice(1)) group.set(root(id), root(own[0])); };
  const edges = geom.edges.filter(shows), unions = geom.unions.filter(shows);
  for (const e of edges) join([e.from, e.to]);
  for (const u of unions) join([...u.partnerNodes, ...u.childNodes].map(n => n.id));
  for (const same of Map.groupBy(nodes.filter(n => n.capsule), n => n.capsule).values()) join(same.map(n => n.id));
  const islands = [...Map.groupBy(nodes, n => root(n.id)).values()].sort((a, b) => b.length - a.length);
  if (islands.length > 3 || islands.length > 1 && islands[0].length < 0.6 * nodes.length)
    add("look", "Tree in pieces", `${islands.length} families have no line between them, and the largest holds ${islands[0].length} of ${nodes.length} people: ${list(islands.slice(1).map(i => quote(i[0].name) + (i.length > 1 ? " and " + (i.length - 1) + " more" : "")), 5)}`,
      "Draw one lineage well, or join the families by the tie the book gives them.");
  const { of, share, company } = lineage(unions.map(u => ({ partners: u.partnerNodes.length, children: u.childNodes.length })), edges);
  if (of && share < LINEAGE_FLOOR) add("must", "Not a family", `only ${percent(share)} of ${of} links pass on life or self; the rest are ${list([...company].sort((a, b) => b[1] - a[1]).map(([k, n]) => n + " " + k), 4)}`,
    "A tree is for descent, marriage and succession. Put a company of friends on a board built on what binds them.");
  const crowd = nodes.filter(n => /\s&\s|^(?:The )?House |\b(?:lineage|clan|family)\b/i.test(n.name) && !n.capsule);
  if (crowd.length) add("look", "Several people on one card", list(crowd.map(n => quote(n.name)), 6), "Give each person a card, or name the house in a band.");
}

// ── Diagrams ───────────────────────────────────────────────────────────────

function diagramRules({ g, laid, cards, add, list, quote }) {
  if (g.chart !== "diagram") return;
  const boxes = laid ? laid.marks.filter(m => m.kind === "card" && m.shape !== "plain").map(m => ({ name: quote(m.name), w: m.box[2], h: m.box[3], m })) : cards.filter(c => !c.note).map(c => ({ name: c.name, w: c.box[2] - c.box[0], h: c.box[3] - c.box[1] }));
  const sizes = [...Map.groupBy(boxes, b => Math.round(b.w / 3) + "x" + Math.round(b.h / 3)).values()].filter(s => s.length > ALIKE);
  if (sizes.length && !g.uniform) add("look", "Boxes all of one size", list(sizes.map(s => `${s.length} of ${Math.round(s[0].w)} by ${Math.round(s[0].h)}, such as ${s[0].name}`), 3),
    "Choose three sizes: the subject, the main things, the rest. If the sameness means something, say what in geography.uniform.");
  const hollow = boxes.filter(b => b.m && b.w >= 200 && b.m.texts.length).filter(b => { const e = extent(b.m.texts.flatMap(t => t.quad)); return e[2] - e[0] < 0.55 * b.w; });
  if (hollow.length > 2) add("look", "Boxes half empty", `${hollow.length} wide boxes have words in only part of them: ${list(hollow.map(b => `${b.name} (${Math.round(b.w)} wide)`), 4)}`, "Cut the box to its words, or draw something in it.");
  // One measure drawn twice at different scales tells a false story.
  const { ribbon: a, secondaryRibbon: b } = g.archetype === "flow" ? g.spec : {};
  if (a?.maxValue && b?.maxValue && a.maxHalfHeight && b.maxHeight) {
    const [p, q] = [2 * a.maxHalfHeight / a.maxValue, b.maxHeight / b.maxValue], times = Math.max(p, q) / Math.min(p, q);
    if (times > 1.25) add("must", "Two scales for one measure", `${quote(a.unit || a.keyTitle || "the first band")} is drawn ${times.toFixed(1)} times as thick for each one as ${quote(b.unit || b.label || "the second")}`, "Draw both on one scale. That is the picture.");
  }
}

// ── Scenes ─────────────────────────────────────────────────────────────────

function sceneRules({ g, add, list, spot }) {
  if (g.chart !== "elevation" || !g.structures?.length) return;
  const square = p => p.length === 4 && p.every((q, i) => { const n = p[(i + 1) % 4]; return Math.abs(q[0] - n[0]) < 1 || Math.abs(q[1] - n[1]) < 1; });
  const pools = g.structures.filter(s => s.kind === "water" && square(s.points)).map(s => extent(s.points)).filter(b => (b[2] - b[0]) * (b[3] - b[1]) > 1200);
  if (pools.length) add("look", "Water drawn as a box", list(pools.map(b => `${spot(b[0], b[1])} to ${spot(b[2], b[3])}`), 5), "Give water a surface and a shore.");
  // One outline used again and again, at whatever size.
  const stamp = pts => { const b = extent(pts), w = b[2] - b[0], h = b[3] - b[1]; return w * h < 700 || pts.length < 6 ? null : pts.map(p => Math.round((p[0] - b[0]) / w * 20) + "," + Math.round((p[1] - b[1]) / h * 20)).join(" "); };
  const same = [...Map.groupBy(g.structures.filter(s => stamp(s.points)), s => stamp(s.points)).values()].filter(s => s.length >= 6).sort((a, b) => b.length - a.length);
  if (same.length) add("look", "One stamp repeated", list(same.map(s => `${s.length} shapes of one outline, the first at ${spot(...mid(extent(s[0].points)))}`), 4), "Draw each one, or draw fewer.");
}

// ── Words of the workshop ──────────────────────────────────────────────────

// Whole phrases, never single words: a book may have cards, units and strata of its own.
const MAKER = [
  /\b(?:on|per) one card\b/i, /\b(?:\d+|[A-Z][a-z]+(?:-[a-z]+)?) cast(?= [·,]|$)/, /\b\d+-(?:unit|node|card|event) (?:arc|route|board|tree)\b/i, /\b(?:contested|disputed|inferred) links? marked\b/i,
  /\b\d+ (?:strata|nodes|edges|panels|portals|tracks|lanes) (?:&|and|·) \d+\b/i, /\b\d+ marks plotted\b/i, /\bdefault (?:balanced )?(?:view|reading|mode)\b/i, /\bresting (?:zoom|view|plate)\b/i, /\btext-attested\b/i,
  /\bzoom[- ]1\b/i, /\bminZoom\b/, /\bcold[- ]room\b/i, /\b(?:source|unit) coverage\b/i,
];
// What a control does belongs in the reader’s panel. On paper it is an instruction to a dead button.
const CONTROL = [
  /\b(?:in|switch|open|use) View\b/, /\bin view\b(?= ·|$)/, /\b(?:click|tap|toggle|hover over|press) (?:a|an|the|any|each|between|on|to)\b/i, /\bselect (?:a|an|any|each) (?:book|route|journey|card|mark|person|name|event|account|address|lens|reading|node|link)\b/i, /\bzoom in\b/i, /\bswitch (?:readings?|hypothes[ei]s|views?|lens)\b/i,
];
function wordRules({ world, g, texts, drawn, said, laid, add, quote }) {
  const found = new Map();
  const seek = (text, phrases) => {
    const hit = phrases.map(p => text.match(p)?.[0]).find(Boolean);
    if (hit && ![...found.keys()].some(k => k.includes(text))) found.set(text, `${quote(text)}${hit === text ? "" : ` says ${quote(hit)}`}`);
  };
  for (const s of said) seek(s.text, MAKER);
  // The plate breaks its lines, so the words are read where they were written.
  const written = [g.subtitle, g.kicker, g.edition, ...(g.annotations || []).flatMap(a => [a.title, a.text]), ...(g.houses || []).map(h => h.name), ...(g.bands || []).map(b => b.label),
    ...(laid ? laid.marks.flatMap(m => [m.title, m.text, m.label, ...(m.items || []).map(i => i.text)]) : []), ...texts.map(t => t.text)];
  for (const s of written) if (typeof s === "string") seek(s, [...CONTROL, ...MAKER]);
  for (const what of found.values()) add("must", "Words of the workshop", what, "Speak to someone looking at a framed print. Say what happens in the book.");
}

// add(level, kind, what, fix, n) where n is how many faults one finding stands for.
function strict(ctx) {
  const { world, plate, drawn } = ctx, g = world.geography;
  const laid = g.chart === "diagram" && g.archetype === "board" && Array.isArray(g.spec) ? board.layout(board.resolveBoardMarks(g.spec, g, null).marks, { ...world, ...board.about(g, world) }) : null;
  const full = { ...ctx, g, laid, texts: drawn.filter(words) };
  full.links = linksOf(full);
  for (const rule of [typeRules, lineRules, keyRules, placeRules, frameRules, landRules, storyRule, treeRules, diagramRules, sceneRules, wordRules]) rule(full);
}

module.exports = { strict, strikes, sharedRun, REST, FAR };
