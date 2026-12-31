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
const { misprints } = require("../kit/board");
const { misdrawn } = require("../kit/sheets/cutaway");
const { factsOf } = require("./facts");
const { visible } = require("../../atlas/render/engraving");
const { museum } = require("./museum");
const { bodies, corners, crossing, depth, extent, grow, inside, mid, passage, rect, shared, strokes } = require("./geometry");
const { keyFaults, sameDate, shortened } = require("./joins");
const { FLOOR: LINEAGE_FLOOR, isPedigreeForm, lineage } = require("./lineage");

const [, , W, H] = map.world;
const REST = 11;          // the smallest type a whole sheet can be read in
const FAR = 40;           // how far a name may stand from its mark without a leader
const FRAME = 16;         // the inner rule lies at 12 to 13.5, and a box needs a little air
const ASTRAY = 120;       // a caption farther than this from its stop tells of somewhere else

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
      // The painter says which ties it draws as one figure. Foster and adoptive are one kind there,
      // and a tie that is only inferred is another figure than a sure one. Older sheets were
      // measured without that, and are measured so still.
      ...geom.edges.filter(e => shows(e) && e.pts?.length > 1).map(e => link({ kind: e.kind, ...genealogy.figureOf(geom.standard >= 3 ? e : { ...e, certainty: undefined }), mid: e.mid, label: e.label,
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
  // On a curve two letters at a time are looked at, so that nothing slips through between them.
  if (t.quads) return t.quads.map((q, i, all) => { const n = all[i + 1] || q; return strikes(pts, { quad: [q[0], n[1], n[2], q[3]] }); }).find(Boolean) || null;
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
  if (g.standard >= 3) {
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
  // At standard 3 a tie that the book shows to be false has one sign, whatever its kind.
  const BELIEVED = "false-belief", kindOf = r => (g.standard >= 3 && geom.nodes && r.certainty === BELIEVED ? BELIEVED : r.kind || "milestone"), untrue = kind => (kind === BELIEVED ? { certainty: BELIEVED } : {});
  let items = [];
  if (geom.nodes || geom.events) {
    const legend = geom.nodes
      ? (kind, couple) => genealogy.activeLegendItems(c, { standard: g.standard, keyLabels: g.keyLabels, nodes: [], unions: couple ? [{ kind, partners: ["a", "b"], ...untrue(kind) }] : [], edges: couple ? [] : [{ kind, ...untrue(kind) }] })
      : (kind, mark) => timeline.activeLegendItems(c, { ...g, synchronies: [], eras: [], events: mark ? [{ kind }] : [], links: mark ? [] : [{ kind }] });
    // An entry counts only if its words were printed: a full key drops the last ones.
    const keyed = geom.key ? (kind, first) => geom.key.some(k => k.kinds.includes((first ? "event:" : "link:") + kind))
      : (kind, first) => legend(kind, first).some(it => said.has(it.label));
    const check = (rows, first, noun) => {
      for (const [kind, n] of count(rows, kindOf)) if (!keyed(kind, first)) missing.push(`${n} ${noun}${n === 1 ? "" : "s"} of the kind ${quote(kind)}`);
    };
    // Descent is what a tree is; its plain line needs no entry.
    if (geom.nodes) {
      check(geom.unions.filter(u => shows(u) && u.partnerNodes.length > 1), true, "couple");
      check(geom.edges.filter(e => shows(e) && !["parent", "biological"].includes(e.kind)), false, "tie");
    } else {
      // A braid names each knot and numbers each mark, and its key says what those are. On a
      // painting every mark is alike and has its name, and a line with words on it says what it is.
      const named = geom.course || geom.key?.some(k => k.kinds.includes("knot"));
      check(named ? [] : geom.events.filter(e => shows(e) && !e._cluster), true, "event");
      if (!geom.sessions?.length || !geom.key) check(geom.links.filter(l => shows(l) && !(geom.course && l._labelBox)), false, "link");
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

// The key says in plain words what a kind is. A sheet may add the book's own word to the
// word of the table, or use the one its sources give, but not put another in its place:
// then the sign would lie. One word for two kinds has to be true of both.
function keyWordRule({ g, facts, plate: { geom, c }, add, list }) {
  if (!g.keyLabels || !geom.nodes && !geom.events) return;
  const used = new Set([...(g.unions || []), ...(g.edges || []), ...(g.events || []), ...(g.links || [])].map(r => r.kind));
  const table = kind => (geom.nodes ? [[{ kind, partners: ["a", "b"] }, "unions"], [{ kind }, "edges"]] : [[{ kind }, "events"], [{ kind }, "links"]]).flatMap(([row, field]) =>
    (geom.nodes ? genealogy : timeline).activeLegendItems(c, { standard: g.standard, nodes: [], unions: [], edges: [], events: [], links: [], [field]: [row] })).find(it => it.kind === kind || !geom.nodes)?.label;
  const wrong = keyFaults(g.keyLabels, { used, table, own: Object.values(facts?.sheets || {}).map(s => s.key_labels), kindOf: geom.nodes ? genealogy.plateKind : undefined });
  if (wrong.length) add("must", "Key in words of its own", list(wrong, 6), "Leave the kind out of keyLabels, or keep the table’s word in the label. Let two kinds share a word only when it is true of both. If the word is wrong, the kind is wrong.", wrong.length);
}

// ── Names beside their marks ───────────────────────────────────────────────

// In a painting the mark is at the foot of a thing and the name over its head, and the thing ties them.
const thingsOf = g => (g.structures || []).map(o => extent(o.points)).filter(b => b[2] - b[0] < 260);
const tiedBy = (things, at, box) => things.some(b => gap(at, b) < 9 && Math.min(...shared(grow(b, 14), box)) > 0);

// A fine line can tie a name to a mark without touching either. Test
// opposite ends of one continuous stroke, never its bounding rectangle.
function ledBy(paths, at, box) {
  return paths.some(line => {
    const a = line[0], b = line.at(-1);
    return line.length > 1 && (dist(a, at) <= 9 && gap(b, box) <= 12 || dist(b, at) <= 9 && gap(a, box) <= 12);
  });
}

function placeRules(ctx) {
  const { world, g, plate, texts, add, quote, spot, list } = ctx, { geom } = plate;
  if (geom.events) {
    const shown = geom.events.filter(e => shows(e) && e._labelBox && !e._cluster), held = geom.course ? thingsOf(g) : [];
    for (const e of shown) {
      const box = e._labelBox, [x, y] = mid(box), away = gap(e.at, box);
      // A painted line may turn back, so its eras are no columns.
      const era = !geom.course && (geom.eras || []).find(r => e.at[0] >= r.xLeft - 1 && e.at[0] <= r.xRight + 1), track = e._trackObj;
      const inEra = !era || Math.min(box[2], era.xRight) - Math.max(box[0], era.xLeft) >= 0.5 * (box[2] - box[0]);
      const inTrack = g.archetype === "warp" || !track || track.yTop === undefined || y >= track.yTop - 2 && y <= track.yBottom + 2;
      const says = `${quote(e.name)} at ${spot(x, y)} belongs to the mark at ${spot(...e.at)}`;
      // A warp sets story time against the order of telling, so its names stand off the curve and lead to it.
      if (!inEra && !(g.archetype === "warp" && e._stem?.length > 1)) add("must", "Name in another era", `${says}, in ${quote(era.label || era.id)}`, "A name in the wrong era is a false statement. Set it beside its own mark.");
      else if (!inTrack) add("must", "Name in another row", `${says}, in ${quote(track.label || track.id)}`, "Set it beside its own mark, or give that row more height.");
      else if (away > FAR && !(e._stem?.length > 1) && !tiedBy(held, e.at, box)) add("must", "Name far from its mark", `${says}, ${Math.round(away)} units off, and nothing ties them`, "Set it beside its own mark, or lead a line to it.");
    }
    for (const e of shown) if (e._stem?.length > 1) {
      const own = grow(e._labelBox, 3), hit = texts.filter(t => !inside(t.box, own, 2)).map(t => ({ t, at: strikes(e._stem, t) })).filter(x => x.at);
      if (hit.length) add("must", "Leader through words", `the leader of ${quote(e.name)} runs through ${list(hit.map(h => `${quote(h.t.text)} at ${spot(...h.at)}`), 3)}`, "Move the name to the side of its mark that is clear.", hit.length);
    }
    const restingEvents = geom.events.filter(e => !e._lodDetail);
    const bare = restingEvents.filter(e => (!e._hidden && !e._labelBox) || (e._effMinZoom ?? 1) > 1).length;
    if (restingEvents.length && bare > restingEvents.length / 4 && !geom.clusters?.length) add("look", "Marks without names", `${bare} of ${restingEvents.length} resting events are drawn with no name at rest`, "Draw fewer, or gather a run of small events under one numbered mark.");
    // Semantic-zoom LOD detail events (_lodDetail) progressively reveal chapter/scene resolution as the reader zooms in.
    const later = restingEvents.filter(e => (e._effMinZoom ?? e.minZoom ?? 1) > 1).length;
    if (g.standard >= 3 && restingEvents.length && later > restingEvents.length / 5) add("must", "Events hidden at rest", `${later} of ${restingEvents.length} resting events are not on the plate until someone zooms in`, "Let them rest on the plate, or tag progressive detail events cleanly with lod/minZoom.", later);
    const mute = (geom.axis?.ticks || []).filter(t => t.major && t.label && t._showLabel === false);
    if (mute.length) add("must", "Tick without its label", list(mute.map(t => `${quote(t.label)} at ${spot(t.x, geom.axis.y)}`)), "Shorten the labels, or drop the tick.", mute.length);
    gridRule(ctx);
  } else if (["land", "elevation", "stars"].includes(g.chart || "land")) {
    const laid = plate.labelsLayout(map.world, 1), tied = new Set(laid.titles.filter(t => t.kind === "leader").map(t => t.name));
    const things = thingsOf(g);
    const leaders = (g.engraving || []).filter(r => r.role === "leader" && r.stroke && visible(r, 1)).flatMap(r => strokes(r.d));
    for (const s of laid.settlements) {
      if (!s.label?.lb || tied.has(s.name)) continue;
      const off = gap([s.x, s.y], s.label.lb);
      const over = g.chart === "elevation" && s.x > s.label.lb[0] && s.x < s.label.lb[2];
      if (off > 22 && (tiedBy(things, [s.x, s.y], s.label.lb) || ledBy(leaders, [s.x, s.y], s.label.lb))) continue;
      if (off > FAR && !over) add("must", "Name far from its mark", `${quote(s.name)} stands ${Math.round(off)} units from its mark at ${spot(s.x, s.y)}, and nothing ties them`, "Give it a smaller offset, or lead a line to it.");
      else if (off > 22) add("look", "Name loose from its mark", `${quote(s.name)} stands ${Math.round(off)} units from its mark at ${spot(s.x, s.y)}`, "Give it a smaller offset, or lead a line to it.");
    }
  }
}

// The year in a date, and the calendar it is counted in. A year of a journey or a reign
// is counted apart from the years of the world. A page or a chapter is no date, nor is a
// span of years.
function yearOf(date) {
  const text = date.replace(/(?:\b(?:pp?|pt|chs?|chapter|bk|book|vol|no|line|day)\b\.?\s?|§\s?|\bPT)[\divxlc]+(?:\s?[–,-]\s?\d+)*/gi, " ").replace(/\d+\s?(?:°|years|days|months|hours)/gi, " ");
  const bc = /(\d{1,5})\s?B\.?C/.exec(text), before = /(?<![\p{L}])([A-Z]\.?[A-Z]\.?)\s?(\d{1,5})(?!\d)/u.exec(text), of = /(\d{1,5})\+?\s?((?:[A-Z]\.?){2,3})(?![\p{L}])/u.exec(text);
  const ordinal = /\b(?:year|yr)\.?\s(\d{1,5})\b/i.exec(text), bare = /(?<![\d,./–-])(1\d{3}|20\d{2})(?![\d,.]*\d|s\b)/.exec(text), short = s => s.replaceAll(".", "").replace(/^(?:CE|AD)$/, "");
  if (bc) return { year: -bc[1], count: "" };
  if (of) return { year: +of[1], count: short(of[2]) };
  if (before) return { year: +before[2], count: short(before[1]) };
  if (ordinal) return { year: +ordinal[1], count: "year" };
  return bare ? { year: +bare[1], count: "" } : null;
}

// What is dated later stands later. The most dates that can stand in order are taken as
// right, and the ones that break it are named.
function dateRule({ g, plate: { geom }, drawn, add, list, quote }) {
  if (!geom.events || g.archetype === "warp") return;
  // Where the axis is broken into eras only the painter knows where a tick stands, so its
  // label is looked for on the plate.
  const line = geom.axis?.y ?? 0, ticks = geom.axis?.ticks?.length ? geom.axis.ticks : (g.axis?.ticks || []).flatMap(t => {
    const [label] = drawn.filter(d => d.kind === "text" && d.text === t.label && Math.abs(d.box[1] - line) < 40);
    return label ? [{ label: t.label, x: mid(label.box)[0] }] : [];
  });
  const dated = [...geom.events.filter(e => e.date && !e._hidden).map(e => ({ x: geom.course ? e._way : e.at[0], says: e.date, name: quote(e.name), row: e._trackObj?.id })),
    ...ticks.filter(t => t.label).map(t => ({ x: t.x, says: t.label, name: "the axis" }))].map(d => ({ ...d, ...yearOf(d.says) })).filter(d => d.year !== undefined);
  const counts = new Set(dated.map(d => d.count).filter(c => c && c !== "year"));
  if (counts.size === 1) for (const d of dated) if (!d.count) d.count = [...counts][0];
  const wrong = [];
  let looked = 0;
  for (const same of Map.groupBy(dated, d => d.count).values()) {
    if (same.length < 4) continue;
    looked += same.length;
    same.sort((a, b) => a.x - b.x || a.year - b.year);
    const best = same.map(() => 1), from = same.map(() => -1);
    same.forEach((d, i) => { for (let j = 0; j < i; j++) if (same[j].year <= d.year && best[j] + 1 > best[i]) { best[i] = best[j] + 1; from[i] = j; } });
    const right = new Set();
    for (let i = best.indexOf(Math.max(...best)); i >= 0; i = from[i]) right.add(i);
    wrong.push(...same.filter((_, i) => !right.has(i)));
  }
  if (wrong.length) add(wrong.length > 2 && wrong.length > looked / 12 ? "must" : "look", "Date against the axis", `${wrong.length} of ${looked} dates run against the order of the plate: ${list(wrong.map(d => `${quote(d.says)} of ${d.name} at ${geom.course ? "" : "x "}${Math.round(d.x)}${geom.course ? " along the line" : ""}`), 4)}`, "Set each event at its own date, or correct the date.", wrong.length);
}

// What a mark says must be what the sources say of the thing it stands for. A name may be
// a shorter one, in words of the source. A date may not.
function sourceRule({ g, facts, add, list, quote }) {
  if (!facts || !g.events && !g.nodes) return;
  const wrong = [], three = g.standard >= 3, says = (here, there) => here === there || shortened(here, there);
  const compare = (rows, kind, fields) => { for (const row of rows || []) {
    const fact = facts.byId[kind]?.get(row.id);
    for (const [here, there] of fact ? Object.entries(fields) : []) if (row[here] && fact[there] && !(/date/.test(here) ? sameDate(row[here], fact[there]) : says(row[here], fact[there]))) wrong.push(`${row.id} has the ${here} ${quote(row[here])}, and its source ${quote(fact[there])}`);
  } };
  if (g.events) {
    compare(g.events, "events", { name: "name", date: "calendar_date" });
    compare(g.eras, "eras", { label: "label", dates: "dates" });
    if (three) {
      compare(g.spans, "spans", { label: "label" });
      compare(g.tracks, "tracks", { label: "label" });
      const told = Map.groupBy(facts.chronology?.links || [], l => [l.from_id, l.to_id, l.kind].join(" "));
      for (const l of g.links || []) { const own = told.get([l.from, l.to, l.kind].join(" ")); if (own && l.label && !own.some(k => !k.label || says(l.label, k.label))) wrong.push(`the link from ${l.from} to ${l.to} is called ${quote(l.label)}, and in its source ${quote(own[0].label)}`); }
    }
  } else if (three) {
    // Who is whose child is the whole matter of a tree.
    compare(g.nodes, "entities", { name: "name" });
    const name = id => facts.byId.entities?.get(id)?.name || id, unions = facts.entities?.unions || [], pair = ids => [...ids].sort().join(" "), ties = new Set((facts.entities?.relationships || []).map(r => [r.from_id, r.to_id, r.kind].join(" ")));
    for (const u of g.unions || []) {
      const own = unions.filter(k => pair(k.partner_ids || []) === pair(u.partners || []));
      const attestedChild = c => own.some(k => (k.child_ids || []).includes(c)) || ((u.partners || []).length >= 2 && u.partners.every(p => ties.has([p, c, "parent"].join(" ")) || ties.has([p, c, "biological"].join(" "))));
      const stray = own.length ? (u.children || []).filter(c => !attestedChild(c)) : [];
      if (stray.length) wrong.push(`${stray.map(name).join(" and ")} ${stray.length > 1 ? "are children" : "is a child"} of ${u.partners.map(name).join(" and ")} here, and not in the sources`);
      else if (!own.length && (u.partners || []).every(p => facts.byId.entities?.has(p))) wrong.push(`${u.partners.map(name).join(" and ")} are a couple here, and not in the sources`);
    }
    for (const e of g.edges || []) if (facts.byId.entities?.has(e.from) && facts.byId.entities?.has(e.to) && !ties.has([e.from, e.to, e.kind].join(" "))) wrong.push(`the tie ${quote(e.kind)} from ${name(e.from)} to ${name(e.to)} is not in the sources`);
  }
  if (wrong.length) add("must", "Not as in the sources", list(wrong, 4), "Build the sheet again from its sources. Correct a fact there and never in data/.", wrong.length);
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
  const named = texts.filter(t => t.of || Object.hasOwn(places.settlements, t.text) || Object.keys(places.titles).some(n => n.toUpperCase() === t.text.toUpperCase()));
  for (const t of named) {
    const boxes = bodies(t).map(b => grow(extent(b), -1)), covers = p => boxes.some(b => inside([...p, ...p], b));
    for (const s of g.ships || []) if (boxes.some(b => Math.min(...shared(vessel(s), b)) > 2)) add("must", "Name over a ship", `${quote(t.text)} at ${where(t.box)} and the ship at ${spot(...s)}`, "Move the ship.");
    for (const r of rivers) for (const p of [r[0], r.at(-1)]) if (!off(p) && covers(p) && ashore(p, 8)) add("look", "Name over a river mouth", `${quote(t.text)} covers ${spot(...p)}`, "Change its offset.");
    const isle = coasts.find(c => { const e = extent(c); return e[2] - e[0] < 60 && e[3] - e[1] < 60 && boxes.some(b => Math.min(...shared(e, b)) > 4 && shared(e, b)[0] * shared(e, b)[1] > 0.35 * (e[2] - e[0]) * (e[3] - e[1])); });
    if (isle) add("look", "Name over an island", `${quote(t.text)} at ${where(t.box)} covers a small island`, "Change its offset.");
  }
  const titles = named.filter(t => t.of?.kind !== "place" && !Object.hasOwn(places.settlements, t.text)), cut = titles.filter(t => shores.some(l => strikes(l, t)));
  if (cut.length) add("look", "Name across a coast", list(cut.map(t => `${quote(t.text)} at ${where(t.box)}`)), "Set the name of a land on the land and the name of a sea on the sea.");
  const crossed = titles.map(t => ({ t, roads: (land.roads || []).filter(r => (r.minZoom ?? 1) <= 1 && r.kind !== "sealane" && strikes(r.points, t)) })).filter(x => x.roads.length);
  if (crossed.length) add("look", "Name across a road", list(crossed.map(({ t, roads }) => `${quote(t.text)} at ${where(t.box)} and ${roads[0].name ? quote(roads[0].name) : "a road"}`)), "Move the name to one side of the road.");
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

// A caption says what happened, so it is set in a hand of its own and names no country.
// Its lines are read together, and so are the lines of a caption that is broken by hand.
function captionsOf(ctx) {
  const { world, texts } = ctx, block = titlePlaque(ctx), books = new Set(world.books.map(b => b.title));
  // A title block without a box is the lines that stand close under one another from the author down.
  const heading = texts.filter(t => t.text === world.author || t.text === world.title);
  if (heading.length) for (const t of [...texts].sort((a, b) => a.box[1] - b.box[1])) {
    if (!heading.includes(t) && heading.some(h => Math.abs(mid(h.box)[0] - mid(t.box)[0]) < 40 && t.box[1] - h.box[3] > -2 && t.box[1] - h.box[3] < 16)) heading.push(t);
  }
  const laid = new Map();
  for (const t of texts) if (t.of?.kind === "title") laid.set(t.of.name, [...(laid.get(t.of.name) || []), t.box]);
  const spoken = name => world.places.titles[name][4] === "warning" || world.places.titles[name][4] === "plain" && /\d/.test(name) || /^(?:\d{1,2}|[IVX]{1,5})\s?[·.:)–]\s*\p{L}/u.test(name);
  // A sheet of several plans gives each a title over its own frame. That is no event.
  const heads = (name, box) => { const f = world.places.regions?.[name.replace(/^(?:\d{1,2}|[IVX]{1,5})\s?[·.:)–]\s*/, "")] || world.places.regions?.[name]; return f && inside(box, grow([f[0], f[1], f[0] + f[2], f[1] + f[3]], 34)); };
  return [...laid].filter(([name, boxes]) => spoken(name) && !heads(name, extent(boxes.flatMap(corners))) && !["tier", "chamber", "sea", "river", "range", "forest", "region"].includes(world.places.titles[name][4]))
    .map(([name, boxes]) => ({ name, box: extent(boxes.flatMap(corners)) }))
    // The words of the title block are about the whole sheet.
    .filter(c => !books.has(c.name) && !(block && inside(c.box, block, 4)) && !heading.some(h => h.of?.name === c.name));
}

// A month or a number is when, and not where.
const COMMON = new Set("january february march april may june july august september october november december the a an and or of to in on at by for from with as is are was were his her its their into over under after before out up down first last".split(" "));
const stems = s => new Set((s.toLowerCase().match(/[\p{L}\d]+/gu) || []).filter(w => !COMMON.has(w) && w.length > 2 && !/^\d+(?:st|nd|rd|th)?$/.test(w)).map(w => w.slice(0, 5)));

// The place a caption speaks of. It is sure when the caption names the place or is worded
// like the label of a stop there, and a guess when only a note shares its words. Null when
// nothing can be told, for then there is nothing to compare.
function stopOf(caption, stops, names) {
  const named = names.filter(n => new RegExp(`(?<!\\p{L})${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "u").test(caption.name));
  if (named.length) return { at: named, sure: true };
  const own = [...stems(caption.name)];
  if (own.length < 2) return null;
  for (const sure of [true, false]) {
    const rated = stops.map(v => ({ v, n: own.filter(w => v.label.has(w) || !sure && v.note.has(w)).length })), most = Math.max(0, ...rated.map(r => r.n));
    if (most > 1 && most >= 0.6 * own.length) return { at: [...new Set(rated.filter(r => r.n === most).map(r => r.v.place))], sure };
  }
  return null;
}

function captionRule(ctx) {
  const { world, g, drawn, add, quote, where } = ctx, { settlements } = world.places;
  if (!["land", "elevation"].includes(g.chart || "land")) return;
  const names = Object.keys(settlements).filter(n => n.length > 3), stops = world.books.flatMap(b => b.routes).flatMap(r => r.visits || []).filter(v => settlements[v.place])
    .map(v => ({ place: v.place, label: stems([v.label, v.place].join(" ")), note: stems(v.note || "") }));
  const lines = drawn.filter(m => m.kind === "path" && m.opacity > 0.3).flatMap(m => m.lines).filter(l => l.length > 1 && l.length < 60).map(l => [l[0], l.at(-1)]);
  // A numbered caption may stand in a list when its number stands at the place too.
  const numbered = (c, at) => { const n = /^\d{1,2}(?=\s?[.·:)–]\s)/.exec(c.name)?.[0]; return n && drawn.some(t => t.kind === "text" && t.text.replace(/\W/g, "") === n && at.some(p => gap(settlements[p], t.box) < 40)); };
  for (const c of captionsOf(ctx)) {
    const told = stopOf(c, stops, names);
    if (!told || settlements[c.name]) continue;
    const near = told.at.map(name => ({ name, d: gap(settlements[name], c.box) })).sort((a, b) => a.d - b.d)[0];
    const led = lines.some(([a, b]) => [[a, b], [b, a]].some(([p, q]) => gap(p, c.box) < 16 && told.at.some(n => dist(q, settlements[n]) < 32)));
    if (near.d > ASTRAY && !led && !numbered(c, told.at)) add(told.sure ? "must" : "look", "Caption far from its stop", `${quote(c.name)} at ${where(c.box)} tells of ${quote(near.name)}, which is ${Math.round(near.d)} units away`, "Set the caption beside the place where it happens, or lead a line to it.");
  }
}

// Detect unowned baked character figures (kit figures.js silhouettes/crowds/dressed figures,
// cast.js painted figures, or explicit figure/person structure kinds) on land/stars base maps.
function bakedFiguresOf(g) {
  const hits = [];
  const structs = (g.structures || []).filter(s => !s.of?.length && s.points?.length >= 3);
  const lines = (g.lines || []).filter(l => !l.of?.length && l.points?.length >= 2);
  const stats = pts => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, area = 0, perim = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i], [nx, ny] = pts[(i + 1) % pts.length];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      area += x * ny - nx * y;
      perim += Math.hypot(nx - x, ny - y);
    }
    area = Math.abs(area) / 2;
    const w = maxX - minX, h = maxY - minY;
    return { box: [minX, minY, maxX, maxY], w, h, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, Q: perim > 0 ? (4 * Math.PI * area) / (perim * perim) : 0, n: pts.length };
  };
  const isSkin = hex => {
    if (typeof hex !== "string") return false;
    const m = /^#([0-9a-f]{6})$/i.exec(hex);
    if (!m) return false;
    const v = parseInt(m[1], 16), r = (v >> 16) & 255, gr = (v >> 8) & 255, b = v & 255;
    return r >= 75 && r <= 248 && r > gr && gr > b && (r - b) >= 24 && (r - gr) >= 14 && (r - gr) <= 80 && (r - gr) >= 0.65 * (gr - b);
  };
  // 1. Explicit figure/person/character structure kind.
  for (const s of structs) {
    if (/figure|person|character|silhouette|crowd|rider/i.test(s.kind || "")) {
      hits.push(`"${s.kind}" structure at ${Math.round(s.points[0][0])},${Math.round(s.points[0][1])}`);
    }
  }
  // 2. Plain ink silhouette polyline (tools/kit/figures.js silhouette()) in lines or pen structures.
  const checkSilhouette = (pts, src) => {
    if (pts.length < 18 || pts.length > 32) return;
    const st = stats(pts), ratio = st.h / (st.w || 1);
    if (st.h < 7 || st.h > 110 || st.w < 3 || st.w > 110 || ratio < 0.55 || ratio > 5.0) return;
    let reversals = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const d1 = dist(pts[i], pts[i - 1]), d2 = dist(pts[i + 1], pts[i]), back = dist(pts[i + 1], pts[i - 1]);
      if (d1 > 0.8 && d2 > 0.8 && back < Math.min(d1, d2) * 0.25) reversals++;
    }
    const headClosed = dist(pts[0], pts[5]) < 0.8;
    const shoulderClosed = dist(pts[6], pts[pts.length - 1]) < 0.8;
    if (!headClosed || !shoulderClosed || reversals < 3) return;
    const ls = stats(pts.slice(0, 6));
    if (ls.cy < st.box[1] + st.h * 0.35 && ls.h < st.h * 0.35 && ls.Q > 0.5) {
      hits.push(`ink silhouette (${src}) at ${Math.round(st.cx)},${Math.round(st.cy)}`);
    }
  };
  for (const l of lines) checkSilhouette(l.points, "lines");
  for (const s of structs) if (s.kind === "pen") checkSilhouette(s.points, "structures");
  // 3. Multi-figure crowd silhouette polygon (tools/kit/figures.js crowd()).
  for (const s of structs) {
    if (s.kind !== "interior" || s.points.length < 48) continue;
    const st = stats(s.points);
    if (st.h < 8 || st.h > 60 || st.w < st.h * 1.5) continue;
    let peaks = 0;
    for (let i = 1; i < s.points.length - 1; i++) {
      const y = s.points[i][1];
      if (y <= st.box[1] + st.h * 0.3 && y <= s.points[i - 1][1] && y <= s.points[i + 1][1] && (y < s.points[i - 1][1] || y < s.points[i + 1][1])) peaks++;
    }
    if (peaks >= 4 && s.points.filter(p => p[1] <= st.box[1] + st.h * 0.35).length >= 12) {
      hits.push(`crowd silhouette at ${Math.round(st.cx)},${Math.round(st.cy)}`);
    }
  }
  // 4. Dressed figure cluster: skin-toned oval head directly above multi-part clothed body.
  const measured = structs.map(s => ({ s, ...stats(s.points) }));
  const heads = measured.filter(m =>
    ["interior", "facet"].includes(m.s.kind) && isSkin(m.s.tint) &&
    m.n >= 8 && m.n <= 24 && m.w >= 1.5 && m.w <= 22 && m.h >= 1.8 && m.h <= 26 &&
    m.Q >= 0.62 && m.w / m.h >= 0.6 && m.w / m.h <= 1.45,
  );
  const seenCenters = [];
  for (const head of heads) {
    if (seenCenters.some(c => dist(c, [head.cx, head.cy]) < Math.max(12, head.h * 2))) continue;
    const reachX = Math.max(10, head.w * 2.5), bodyTop = head.box[1] - head.h * 0.6, bodyBot = head.box[3] + head.h * 7.5;
    const bodyParts = measured.filter(m =>
      m !== head && ["interior", "facet", "metal"].includes(m.s.kind) &&
      m.box[2] >= head.cx - reachX && m.box[0] <= head.cx + reachX &&
      m.box[3] >= bodyTop && m.box[1] <= bodyBot &&
      m.w <= head.w * 8 && m.h <= head.h * 8,
    );
    const belowParts = bodyParts.filter(m => m.cy > head.cy + head.h * 0.35);
    const tints = new Set(bodyParts.map(m => m.s.tint).filter(Boolean));
    if (belowParts.length >= 4 && bodyParts.length >= 6 && tints.size >= 3) {
      const inBigFrame = measured.some(m =>
        m.w > head.w * 12 && m.h > head.h * 12 &&
        head.cx >= m.box[0] && head.cx <= m.box[2] && head.cy >= m.box[1] && head.cy <= m.box[3] &&
        m.Q > 0.75 && m.s.kind === "facet",
      );
      if (!inBigFrame) {
        seenCenters.push([head.cx, head.cy]);
        hits.push(`figure cluster at ${Math.round(head.cx)},${Math.round(head.cy)}`);
      }
    }
  }
  return hits;
}

// Base maps (land, city, stars) render only the geographic reference layer at rest so each
// character’s path and world overlays can be added dynamically in the reader. Clean architectural
// cutaways (elevation) may also keep 0 baked story captions at rest while layering routes & overlays.
function storyRule(ctx) {
  const { world, g, texts, add, quote, list } = ctx, chart = g.chart || "land", scene = chart === "elevation";
  const event = t => /\b(?:Ch\.|Chapter|Book|Day|Night|Canto|Act) \d/.test(t) || /^(?:\d{1,2}|[IVX]{1,5})\s?[·.:)–]\s*\p{L}/u.test(t);
  if (scene) return;
  if (chart !== "land" && chart !== "stars") return;
  if (g.march || g.phases) return;
  const routes = world.books.flatMap(b => b.routes);
  const block = titlePlaque(ctx), books = new Set(world.books.map(b => b.title));
  const roadNames = new Set((world.land?.roads || []).map(r => r.name).filter(Boolean));
  const placeNames = new Set([...Object.keys(world.places.settlements || {}), ...Object.keys(world.places.estimates || {}), ...Object.keys(world.places.regions || {})]);
  // 1. Story captions or event callouts baked onto a base reference map.
  const bakedCaptions = [];
  const visitIds = new Set(routes.flatMap(r => (r.visits || []).map(v => v.id)).filter(Boolean));
  const travelerNames = [...new Set(routes.map(r => r.name).filter(n => n && n.length >= 4 && !placeNames.has(n) && !roadNames.has(n) && !books.has(n)))];
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const travelerRe = travelerNames.length ? new RegExp(`\\b(?:${travelerNames.map(escRe).join("|")})\\b`, "i") : null;
  for (const t of texts) {
    if (t.of?.kind !== "title") continue;
    const name = t.of.name, row = world.places.titles?.[name];
    if (!row || books.has(name) || roadNames.has(name) || placeNames.has(name) || (block && inside(t.box, block, 4))) continue;
    const linkedId = world.places.ids?.[name];
    const isStoryRecord = Boolean(linkedId && (visitIds.has(linkedId) || ctx.facts?.byId?.events?.has(linkedId) || ctx.facts?.byId?.scenes?.has(linkedId)));
    const isPlainStory = row[4] === "plain" && travelerRe && name.trim().split(/\s+/).length >= 4 && travelerRe.test(name);
    if (row[4] === "warning" || event(name) || isStoryRecord || isPlainStory) if (!bakedCaptions.includes(name)) bakedCaptions.push(name);
  }
  // 2. Route-owned (K.belongs) geometry or stop-owned captions on a base reference map.
  const routeKeys = new Set([...routes.map(r => r.name), ...routes.flatMap(r => (r.visits || []).map(v => v.id)), ...books]);
  const bakedOwners = (g.owners || []).filter(o => routeKeys.has(o));
  for (const [name, own] of Object.entries(world.places.titleOwners || {}))
    if (own.some(o => routeKeys.has(o)) && !bakedCaptions.includes(name)) bakedCaptions.push(name);
  // 3. Unowned baked character figures or silhouettes in structures/lines on a land/stars base map.
  const bakedFigures = bakedFiguresOf(g);
  // 4. Baked journey strokes along off-road stretches AND dedicated non-road trail strokes
  // parallel to roads/rivers (even within 8u of permanent roads/rivers).
  const bakedRoutes = [];
  if (chart === "land") {
    const polyArea = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
    const polyPerim = pts => { let l = 0; for (let i = 0; i < pts.length; i++) l += dist(pts[i], pts[(i + 1) % pts.length]); return l; };
    const thin = s => !s.points || s.points.length < 3 || ["pen", "thread"].includes(s.kind) || (2 * polyArea(s.points)) / (polyPerim(s.points) || 1) < 8;
    const realEdges = (pts, closed, pad = 5) => {
      const n = closed ? pts.length : pts.length - 1, key = (a, b) => `${Math.round(a[0] * 10)},${Math.round(a[1] * 10)}>${Math.round(b[0] * 10)},${Math.round(b[1] * 10)}`;
      const seen = new Set(), out = [];
      for (let i = 0; i < n; i++) seen.add(key(pts[i], pts[(i + 1) % pts.length]));
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], l = dist(a, b);
        if (l < 3 || seen.has(key(b, a))) continue;
        out.push({ a, b, ux: (b[0] - a[0]) / l, uy: (b[1] - a[1]) / l, box: [Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad] });
      }
      return out;
    };
    const segs = g.survey
      ? (g.structures || []).filter(s => ["pen", "thread"].includes(s.kind) && s.points?.length > 1).flatMap(s => realEdges(s.points, true))
      : [
          ...(g.structures || []).filter(thin).filter(s => s.points?.length > 1).flatMap(s => realEdges(s.points, true)),
          ...(g.lines || []).filter(s => s.points?.length > 1).flatMap(s => realEdges(s.points, false)),
        ];
    // Dedicated non-road trail strokes (g.lines thread/guide or all lines on non-survey, plus pen/thread structures).
    const trailSegs = [
      ...(g.lines || []).filter(s => (!g.survey || ["thread", "guide"].includes(s.kind)) && s.points?.length > 1).flatMap(s => realEdges(s.points, false, 7)),
      ...(g.structures || []).filter(s => ["pen", "thread"].includes(s.kind) && s.points?.length > 1).flatMap(s => realEdges(s.points, true, 7)),
    ];
    const roads = [...(world.land?.roads || []).map(r => r.points), ...(world.land?.rivers || []).map(r => r.points || r)].filter(p => p?.length > 1);
    const onPermanent = p => roads.some(l => near(p, l, 8));
    const segDist = (px, py, a, b) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
      let t = l ? ((px - a[0]) * dx + (py - a[1]) * dy) / l : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
    };
    const matchesEdge = (list, ax, ay, ux, uy, tol) => list.some(e =>
      ax >= e.box[0] && ax <= e.box[2] && ay >= e.box[1] && ay <= e.box[3] &&
      Math.abs(ux * e.ux + uy * e.uy) > 0.90 && segDist(ax, ay, e.a, e.b) < tol,
    );
    for (const r of routes.filter(x => new Set(x.stops).size >= 2)) {
      const stopCount = new Set(r.stops).size;
      let all = 0, on = 0, total = 0, onTrail = 0;
      for (const leg of journeys.legs(world, r)) for (const [p, q] of runs([leg])) {
        const d = dist(p, q), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d;
        for (let s = 4; s < d; s += 8) {
          const ax = p[0] + ux * s, ay = p[1] + uy * s;
          total++;
          if (trailSegs.length && matchesEdge(trailSegs, ax, ay, ux, uy, 6.5)) onTrail++;
          if (onPermanent([ax, ay])) continue;
          all++;
          if (matchesEdge(segs, ax, ay, ux, uy, 4.5)) on++;
        }
      }
      if ((stopCount > 2 && all >= 12 && on / all > 0.55) || (total >= 12 && onTrail / total > 0.55)) {
        if (!bakedRoutes.includes(r.name)) bakedRoutes.push(r.name);
      }
    }
  }
  const reasons = [];
  if (bakedCaptions.length) reasons.push(`${bakedCaptions.length} story caption${bakedCaptions.length === 1 ? "" : "s"} at rest (${list(bakedCaptions.map(quote), 4)})`);
  if (bakedOwners.length) reasons.push(`route-owned art (${list(bakedOwners.map(quote), 4)})`);
  if (bakedFigures.length) reasons.push(`${bakedFigures.length} unowned character figure${bakedFigures.length === 1 ? "" : "s"} (${list(bakedFigures, 4)})`);
  if (bakedRoutes.length) reasons.push(`baked path${bakedRoutes.length === 1 ? "" : "s"} for ${list(bakedRoutes.map(quote), 4)}`);
  if (reasons.length) add("must", "Baked story on base map", `base reference map holds ${reasons.join("; ")}`,
    "Keep the base map strictly a geographic reference map (no baked paths, story-moment visuals, character figures, route owners, or story captions); let the reader add each character’s path dynamically from books[].routes.");
}

// ── Places on their own ground ─────────────────────────────────────────────

// What the sources call a place that is on no map of this world.
const ELSEWHERE = new Set("orbit orbital planet world metaphysical dream afterlife portal-realm astral-road void".split(" "));
const ASHORE = new Set(["capital", "city", "fortress", "port", "ruin", "temple", "camp"]);
// A roadstead, a reef and a fleet are named for the water, and an isle may be too small to draw.
const AFLOAT = /\b(?:bay|harbou?r|anchorage|passage|reef|straits?|sound|roads|gulf|fleet|armada|wreck|ship|raft|isle|islet|island|rock|ridge)\b/i;
function groundRule({ world, g, plate, facts, add, quote, spot }) {
  if ((g.chart || "land") !== "land") return;
  const { places } = world, coasts = plate.geom.coastPolys?.length ? plate.geom.coastPolys : world.land.coast || [], shores = coasts.map(p => [...p, p[0]]);
  // A lake is left alone: what stands in one stands on its island, which may be too small to draw.
  const dry = p => !coasts.length || coasts.some(c => holds(c, p));
  // An inset is a framed panel of its own ground, painted over the map.
  const panels = (g.structures || []).filter(s => s.points.length < 6).map(s => extent(s.points)).filter(b => b[2] - b[0] >= 60 && b[3] - b[1] >= 50 && b[2] - b[0] < 700), framed = p => panels.some(b => inside([...p, ...p], b));
  for (const [name, [x, y, , , , minZoom, kind]] of Object.entries(places.settlements)) {
    if (minZoom > 1 || framed([x, y])) continue;
    const sort = facts?.byId.places?.get(places.ids?.[name])?.kind;
    if (ELSEWHERE.has(sort)) add("must", "Place of another world", `${quote(name)} at ${spot(x, y)} is ${/^[aeiou]/.test(sort) ? "an" : "a"} ${sort} and stands on the ${dry([x, y]) ? "land" : "sea"} of this map`, "Give it an inset with its own ground, or leave it to the sheet of its own world.");
    else if (ASHORE.has(kind) && !["vessel", "airship", "station", "sea", "strait"].includes(sort) && !AFLOAT.test(name) && !dry([x, y]) && !shores.some(l => near([x, y], l, 16))) add("must", "Place in the sea", `${quote(name)} at ${spot(x, y)} is a ${kind} and stands in open water`, "Move it ashore, or draw the island it stands on.");
  }
}

// ── Trees ──────────────────────────────────────────────────────────────────

function treeRules({ world, g, facts, plate: { geom }, add, list, quote }) {
  if (!geom.nodes) return;
  // A couple is one tie and so is each child, because each is drawn as one line.
  const ties = u => (u.partnerNodes.length > 1 ? 1 : 0) + u.childNodes.length, all = (g.edges || []).length + geom.unions.reduce((n, u) => n + ties(u), 0);
  const resting = geom.edges.filter(e => shows(e)).length + geom.unions.filter(shows).reduce((n, u) => n + ties(u), 0);
  if (all && resting < all / 2) add("must", "Links hidden at rest", `${all - resting} of ${all} ties are not on the plate until someone zooms in`, "A tree is its lines. Draw fewer people, or let the lines that join them rest on the plate.");
  const nodes = geom.nodes.filter(shows), group = new Map(nodes.map(n => [n.id, n.id]));
  const root = id => { while (group.get(id) !== id) id = group.get(id); return id; };
  const join = ids => { const own = ids.filter(id => group.has(id)); for (const id of own.slice(1)) group.set(root(id), root(own[0])); };
  const edges = geom.edges.filter(shows), unions = geom.unions.filter(shows);
  for (const e of edges) join([e.from, e.to]);
  for (const u of unions) join([...u.partnerNodes, ...u.childNodes].map(n => n.id));
  for (const same of Map.groupBy(nodes.filter(n => n.capsule), n => n.capsule).values()) join(same.map(n => n.id));
  const islands = [...Map.groupBy(nodes, n => root(n.id)).values()].sort((a, b) => b.length - a.length);
  if (islands.length > 3 || islands.length > 1 && islands[0].length < 0.6 * nodes.length)
    add(islands.length > 3 ? "must" : "look", "Tree in pieces", `${islands.length} families have no line between them, and the largest holds ${islands[0].length} of ${nodes.length} people: ${list(islands.slice(1).map(i => quote(i[0].name) + (i.length > 1 ? " and " + (i.length - 1) + " more" : "")), 5)}`,
      "Draw one lineage well, or join the families by the tie the book gives them.");
  const sheetForm = facts?.sheets?.[world.id]?.recommended_form || (g.chart === "genealogy" ? "genealogy" : "");
  const isRelations = (world.tier === "relations" && !isPedigreeForm(sheetForm)) || world.kind === "Relations";
  if (!isRelations) {
    const { of, share, company } = lineage(unions.map(u => ({ partners: u.partnerNodes.length, children: u.childNodes.length })), edges);
    if (of && share < LINEAGE_FLOOR) add("must", "Not a family", `only ${percent(share)} of ${of} links pass on life or self; the rest are ${list([...company].sort((a, b) => b[1] - a[1]).map(([k, n]) => n + " " + k), 4)}`,
      "A genealogy pedigree tracks descent, marriage, adoption, and succession; use tier \"relations\" with a relations form for oaths, faction ties, and character progressions.");
  }
  const crowd = nodes.filter(n => /\s&\s|^(?:The )?House |\b(?:lineage|clan|family)\b/i.test(n.name) && !n.capsule);
  if (crowd.length) add("look", "Several people on one card", list(crowd.map(n => quote(n.name)), 6), "Give each person a card, or name the house in a band.");
}

// ── Diagrams ───────────────────────────────────────────────────────────────

function diagramRules({ g, laid, cards, add, list, quote }) {
  if (g.chart !== "diagram") return;
  const boxes = laid ? laid.marks.filter(m => m.kind === "card" && m.shape !== "plain").map(m => ({ name: quote(m.name), w: m.box[2], h: m.box[3], m })) : cards.filter(c => !c.note).map(c => ({ name: c.name, w: c.box[2] - c.box[0], h: c.box[3] - c.box[1] }));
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

// ── Notes ──────────────────────────────────────────────────────────────────

// A note is about one thing. Three things with one note have none.
function noteRule({ world, g, add, list, quote }) {
  const rows = { cards: g.nodes, events: g.events, ties: [...(g.edges || []), ...(g.unions || []), ...(g.links || [])], marks: Array.isArray(g.spec) ? g.spec : [], journeys: world.books.flatMap(b => b.routes) }, wrong = [];
  let most = 0;
  for (const [what, all] of Object.entries(rows)) {
    // A thing drawn as two marks is still one thing.
    const noted = [...new Map((all || []).filter(r => r.note).map((r, i) => [r.id || r.name || i, r])).values()];
    for (const [note, same] of Map.groupBy(noted, r => r.note.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim())) if (note && same.length > 1) {
      wrong.push({ n: same.length - 1, says: `${same.length} ${what} say ${quote(same[0].note)}` });
      most = Math.max(most, same.length);
    }
  }
  if (wrong.length) add(most > 2 || wrong.length > 2 ? "must" : "look", "One note for several things", list(wrong.map(w => w.says), 4), "Say of each what the book says of it alone, or leave the note out.", wrong.reduce((n, w) => n + w.n, 0));
}

// ── What the builders refuse ───────────────────────────────────────────────

// The builders of boards and cutaways refuse some faults before they write a sheet. They
// are asked again here, so that a sheet edited or made by hand does not escape them.
function builderRules({ world, g, laid, add, quote }) {
  if (laid) {
    const [x, y, w, h] = laid.title?.box || [], { faults, looks } = misprints(g.spec, { title: laid.title && [x, y, w, h] });
    for (const f of faults) add(/say what it counts/.test(f) ? "look" : "must", "Board misprint", f, "Correct the mark, or build the board again with tools/kit/sheets/board.js.");
    for (const f of looks) add("look", "Board misprint", f, "Let the subject shape the board.");
  }
  if (g.chart === "elevation" && g.structures?.length) {
    const spots = o => Object.fromEntries(Object.entries(o).filter(([, v]) => !(v[5] > 1)).map(([k, v]) => [k, { at: v.slice(0, 2) }]));
    // Water and ground inside a building may be square, and the drawing says where the buildings are.
    const buildings = g.structures.filter(s => ["masonry", "roof", "cutaway"].includes(s.kind)).map(s => extent(s.points)).filter(b => b[2] - b[0] < 0.7 * W).map(b => [b[0], b[1], b[2] - b[0], b[3] - b[1]]);
    for (const f of misdrawn({ geography: { ...g, cartouche: undefined }, places: { settlements: spots(world.places.settlements) }, buildings }))
      add(/plain rectangle/.test(f) ? "must" : "look", /plain rectangle/.test(f) ? "Ground drawn as a box" : "Marker on a drawing", f, "Correct it, or build the scene again with tools/kit/sheets/cutaway.js.");
  }
}

// ── Words of the workshop ──────────────────────────────────────────────────

// Whole phrases, never single words: a book may have cards, units and strata of its own.
const MAKER = [
  /\b(?:on|per) one card\b/i, /\b(?:\d+|[A-Z][a-z]+(?:-[a-z]+)?) cast(?= [·,]|$)/, /\b\d+-(?:unit|node|card|event) (?:arc|route|board|tree)\b/i, /\b(?:contested|disputed|inferred) links? marked\b/i,
  /\b\d+ (?:strata|nodes|edges|panels|portals|tracks|lanes) (?:&|and|·) \d+\b/i, /\b\d+ marks plotted\b/i, /\bdefault (?:balanced )?(?:view|reading|mode)\b/i, /\bresting (?:zoom|view|plate)\b/i, /\btext-attested\b/i,
  /\bzoom[- ]1\b/i, /\bminZoom\b/, /\bcold[- ]room\b/i, /\b(?:source|unit) coverage\b/i,
  /\b(?:a |an |the )?(?:distinct|separate|single|own|shared|central|parent|child) nodes?\b/i, /\bnodes? (?:for|on (?:the|this) (?:sheet|plate|tree|chart|board))\b/i,
];
// What a control does belongs in the reader’s panel. On paper it is an instruction to a dead button.
const CONTROL = [
  /\b(?:in|switch|open|use) View\b/, /\b(?:pick|choose|select|change) (?:a|an|the|any|each|another) (?:lens|preset|layer|filter|panel|tab|menu)\b/i, /\bin view\b(?= ·|$)/, /\b(?:click|tap|toggle|hover over|press) (?:a|an|the|any|each|between|on|to)\b/i, /\bselect (?:a|an|any|each) (?:book|route|journey|card|mark|person|name|event|account|address|lens|reading|node|link)\b/i, /\bzoom in\b/i, /\bswitch (?:readings?|hypothes[ei]s|views?|lens)\b/i,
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

// ── No speculative visuals ─────────────────────────────────────────────────

function canonOnlyRule({ world, g, facts, add, list, quote }) {
  const sheet = world.sheet || facts?.sheets?.[world.id];
  // Enforce zero speculative items/hypotheses unconditionally on standard-3 sheets
  // (and any explicitly canon_only sheet); legacy non-standard-3 sheets keep baseline.json intact.
  if ((g.standard ?? 0) < 3 && !sheet?.canon_only) return;
  const bad = [];
  if (world.tier === "speculative") bad.push(`tier is "speculative"`);
  if (typeof world.kind === "string" && /^riddles?$/i.test(world.kind.trim())) {
    bad.push(`kind is ${quote(world.kind)} (speculative riddle visual)`);
  }
  if (g.hypotheses?.length) bad.push(`${g.hypotheses.length} hypothesis band${g.hypotheses.length === 1 ? "" : "s"}`);
  const spec = v => v === "speculative" || v === "hypothesis";
  for (const [label, rows, field] of [
    ["event", g.events || [], "certainty"],
    ["link", g.links || [], "certainty"],
    ["node", g.nodes || [], "status"],
    ["edge", g.edges || [], "certainty"],
  ]) {
    for (const r of rows) if (spec(r[field])) bad.push(`${label} ${quote(r.name || r.label || r.id || `${r.from}->${r.to}`)} (${r[field]})`);
  }
  if (g.chart === "diagram") {
    if (g.archetype === "epistemic") bad.push(`diagram archetype is "epistemic"`);
    if (Array.isArray(g.spec)) {
      for (const m of g.spec) {
        if (!m || typeof m !== "object") continue;
        if (m.hypothesis || m.when?.hypothesis) {
          bad.push(`diagram mark ${quote(m.name || m.title || m.id || "mark")} (hypothesis ${quote(m.hypothesis || m.when.hypothesis)})`);
        } else if (spec(m.certainty) || spec(m.status)) {
          bad.push(`diagram mark ${quote(m.name || m.title || m.id || "mark")} (${m.certainty || m.status})`);
        }
      }
    } else if (g.spec && typeof g.spec === "object") {
      if (Array.isArray(g.spec.hypotheses) && g.spec.hypotheses.length) {
        bad.push(`${g.spec.hypotheses.length} speculative diagram hypotheses`);
      }
      const scanSpec = (node, depth = 0) => {
        if (!node || typeof node !== "object" || depth > 8) return;
        if (Array.isArray(node)) { node.forEach(x => scanSpec(x, depth + 1)); return; }
        if (spec(node.certainty) || spec(node.status)) {
          bad.push(`diagram spec ${quote(node.name || node.label || node.title || node.id || "item")} (${node.certainty || node.status})`);
        }
        for (const v of Object.values(node)) if (v && typeof v === "object") scanSpec(v, depth + 1);
      };
      scanSpec(g.spec);
    }
  }
  for (const pr of g.dynamic?.presets || []) {
    if (pr?.hypothesis || pr?.hypothesisGroup) {
      bad.push(`preset ${quote(pr.label || pr.id)} references hypothesis`);
    }
  }
  if (sheet?.scope) {
    if (sheet.scope.epistemic_thread_ids?.length) {
      bad.push(`sheet scope lists ${sheet.scope.epistemic_thread_ids.length} epistemic_thread_ids`);
    }
    if (sheet.scope.hypothesis_ids?.length) {
      bad.push(`sheet scope lists ${sheet.scope.hypothesis_ids.length} hypothesis_ids`);
    }
  }
  if ((sheet?.presets || []).some(p => p?.hypothesis_id)) {
    bad.push("sheet preset references hypothesis_id");
  }
  if (bad.length) add("must", "Speculative content on canon-only sheet", list(bad, 5),
    "Remove hypotheses and speculative items from visual sheets; speculative visuals are disallowed and textual doubts remain archival in sources/<group>/structures.json.");
}

// add(level, kind, what, fix, n) where n is how many faults one finding stands for.
function strict(ctx) {
  const { world, plate, drawn } = ctx, g = world.geography;
  const laid = g.chart === "diagram" && g.archetype === "board" && Array.isArray(g.spec) ? board.layout(board.resolveBoardMarks(g.spec, g, null).marks, { ...world, ...board.about(g, world) }) : null;
  const full = { ...ctx, g, laid, facts: factsOf(world), texts: drawn.filter(words) };
  full.links = linksOf(full);
  for (const rule of [museum, typeRules, lineRules, keyRules, keyWordRule, placeRules, dateRule, sourceRule, frameRules, landRules, groundRule, storyRule, canonOnlyRule, captionRule, treeRules, diagramRules, sceneRules, noteRule, builderRules, wordRules]) rule(full);
}

module.exports = { strict, strikes, sharedRun, ledBy, REST, FAR };
