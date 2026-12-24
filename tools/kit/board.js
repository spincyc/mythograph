// Declarative mark generators for diagram:board plates.
// Each helper returns an array of valid diagram:board mark objects that compose
// directly into geography.spec and pass engine/board.js geometry checks.

const r1 = (n) => Math.round(n * 10) / 10;

function pickMeta(item, extra = {}) {
  const out = { ...extra };
  for (const key of ["id", "name", "note", "locator", "refs", "books", "lens", "hypothesis", "when", "tint", "line", "weight", "size"]) {
    if (item[key] !== undefined) out[key] = item[key];
  }
  return out;
}

// Correspondence comb: ordered sequence of letters/dispatches along a spine
// with optional era/section bands and addressee hub links.
function correspondenceComb({
  box = [70, 140, 1260, 220],
  letters = [],
  hubs = [],
  hubY,
  gapTint = "ink",
  defaultTint = "gold",
  cardHeight = 46,
  gap = 8,
} = {}) {
  const [x0, y0, w, h] = box;
  const marks = [];
  const n = Math.max(1, letters.length);
  const step = (w - gap * (n - 1)) / n;
  const cardW = Math.max(14, step);
  const spineY = r1(y0 + cardHeight + 18);

  marks.push({ mark: "rule", points: [[r1(x0), spineY], [r1(x0 + w), spineY]], tint: "ink", weight: 1.2 });

  const letterAnchors = new Map();
  letters.forEach((item, idx) => {
    const cx = r1(x0 + idx * (step + gap) + cardW / 2);
    const lx = r1(x0 + idx * (step + gap));
    const missing = Boolean(item.missing || item.gap);
    if (cardW >= 42) {
      marks.push({
        mark: "card",
        box: [lx, r1(y0), r1(cardW), r1(cardHeight)],
        title: item.title || item.code || String(idx + 1),
        ...(item.text ? { text: item.text } : {}),
        shape: missing ? "plain" : (item.shape || "page"),
        tint: item.tint || (missing ? gapTint : defaultTint),
        line: item.line || (missing ? "dashed" : "solid"),
        ...pickMeta(item),
      });
    } else {
      marks.push({
        mark: "dot",
        at: [cx, r1(y0 + cardHeight / 2)],
        r: item.r || (missing ? 4.5 : 5.5),
        shape: missing ? "cross" : (item.shape || "circle"),
        tint: item.tint || (missing ? gapTint : defaultTint),
        ...(item.label ? { label: item.label, side: item.side || (idx % 2 === 0 ? "above" : "below") } : {}),
        ...pickMeta(item),
      });
    }
    if (item.id) letterAnchors.set(item.id, [cx, spineY]);
  });

  if (hubs.length) {
    const hy = r1(hubY ?? (y0 + h - 54));
    const hw = Math.min(210, r1((w - 18 * (hubs.length - 1)) / hubs.length));
    const totalHubsW = hubs.length * hw + (hubs.length - 1) * 18;
    const hx0 = r1(x0 + (w - totalHubsW) / 2);
    hubs.forEach((hub, i) => {
      const bx = r1(hx0 + i * (hw + 18));
      marks.push({
        mark: "card",
        box: [bx, hy, hw, hub.h || 50],
        title: hub.title || hub.name || hub.id,
        ...(hub.text ? { text: hub.text } : {}),
        shape: hub.shape || "round",
        tint: hub.tint || "blue",
        ...pickMeta(hub),
      });
      for (const lid of hub.letters || []) {
        if (!letterAnchors.has(lid) || !hub.id) continue;
        marks.push({
          mark: "link",
          from: lid,
          to: hub.id,
          bend: hub.bend || "elbow",
          arrow: hub.arrow || "end",
          tint: hub.linkTint || hub.tint || "blue",
          line: hub.line || "solid",
          ...(hub.onFocus ? { onFocus: hub.onFocus === true ? hub.id : hub.onFocus } : {}),
          ...(hub.lens ? { lens: hub.lens } : {}),
          ...(hub.hypothesis ? { hypothesis: hub.hypothesis } : {}),
          ...(hub.when ? { when: hub.when } : {}),
        });
      }
    });
  }
  return marks;
}

// Nested recursion frames: concentric framed bands for stories-within-stories
// or nested architectural/ontological shells.
function nestedFrames({
  box = [120, 110, 1160, 740],
  frames = [],
  inset = [56, 48],
} = {}) {
  const [ix, iy] = Array.isArray(inset) ? inset : [inset, inset];
  const marks = [];
  let [x, y, w, h] = box;
  frames.forEach((fr, idx) => {
    const fw = Math.max(80, r1(w));
    const fh = Math.max(60, r1(h));
    marks.push({
      mark: "band",
      box: [r1(x), r1(y), fw, fh],
      label: fr.label || fr.title || `Frame ${idx + 1}`,
      side: fr.side || "top",
      anchor: fr.anchor || "start",
      tint: fr.tint || ["ink", "gold", "blue", "violet", "teal", "red"][idx % 6],
      line: fr.line || (idx === 0 ? "double" : "solid"),
      weight: fr.weight || (idx === 0 ? 1.6 : 1.1),
      ...pickMeta(fr),
    });
    x += fr.insetX ?? ix;
    y += fr.insetY ?? iy;
    w -= (fr.insetX ?? ix) * 2;
    h -= (fr.insetY ?? iy) * 2;
  });
  return marks;
}

// Topological / folding-space inset: framed architectural or non-Euclidean fold
// diagram with threshold stations and cross-fold portal arcs.
function foldingInset({
  box = [820, 480, 500, 390],
  title = "FOLDED THRESHOLDS",
  tint = "violet",
  stations = [],
  folds = [],
} = {}) {
  const [x0, y0, w, h] = box;
  const marks = [];
  marks.push({
    mark: "band",
    box: [r1(x0), r1(y0), r1(w), r1(h)],
    label: title,
    side: "top",
    anchor: "start",
    tint,
    line: "double",
    weight: 1.4,
  });

  const padX = 48, padY = 52;
  const innerW = Math.max(80, w - padX * 2);
  const innerH = Math.max(60, h - padY * 2);

  stations.forEach((st, idx) => {
    const u = st.u ?? (stations.length > 1 ? idx / (stations.length - 1) : 0.5);
    const v = st.v ?? 0.5;
    const sx = r1(x0 + padX + u * innerW);
    const sy = r1(y0 + padY + v * innerH);
    if (st.card) {
      const cw = st.w || 112, ch = st.h || 42;
      marks.push({
        mark: "card",
        box: [r1(sx - cw / 2), r1(sy - ch / 2), cw, ch],
        title: st.title || st.label || st.name || st.id,
        ...(st.text ? { text: st.text } : {}),
        shape: st.shape || "round",
        tint: st.tint || tint,
        ...pickMeta(st),
      });
    } else {
      marks.push({
        mark: "dot",
        at: [sx, sy],
        r: st.r || 7,
        shape: st.shape || "diamond",
        tint: st.tint || tint,
        ...(st.label ? { label: st.label, side: st.side || "below" } : {}),
        ...pickMeta(st),
      });
    }
  });

  for (const fold of folds) {
    marks.push({
      mark: "link",
      from: fold.from,
      to: fold.to,
      bend: fold.bend || "arc",
      arrow: fold.arrow || "both",
      line: fold.line || "dashed",
      tint: fold.tint || tint,
      weight: fold.weight || 1.4,
      ...(fold.via ? { via: fold.via } : {}),
      ...(fold.label ? { label: fold.label, side: fold.side || "above" } : {}),
      ...pickMeta(fold),
    });
  }
  return marks;
}

// Interlaced strand / polar chord wheel: nodes spaced on an ellipse/circle with
// inward-bowed chords routing cleanly through the interior.
function chordWheel({
  center = [700, 480],
  rx = 300,
  ry = 240,
  startDeg = -90,
  nodes = [],
  chords = [],
  ringTint = "ink",
  drawRing = true,
  chordPull = 0.36,
} = {}) {
  const [cx, cy] = center;
  const marks = [];
  if (drawRing) {
    const pts = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      pts.push([r1(cx + Math.cos(a) * rx), r1(cy + Math.sin(a) * ry)]);
    }
    marks.push({ mark: "rule", points: pts, tint: ringTint, line: "dotted", weight: 1.0 });
  }

  const posById = new Map();
  const n = Math.max(1, nodes.length);
  nodes.forEach((nd, idx) => {
    const deg = nd.deg ?? (startDeg + (idx / n) * 360);
    const rad = (deg * Math.PI) / 180;
    const x = r1(cx + Math.cos(rad) * rx);
    const y = r1(cy + Math.sin(rad) * ry);
    if (nd.id) posById.set(nd.id, [x, y]);
    const side = nd.side || (Math.abs(Math.cos(rad)) > Math.abs(Math.sin(rad))
      ? (Math.cos(rad) >= 0 ? "right" : "left")
      : (Math.sin(rad) >= 0 ? "below" : "above"));
    marks.push({
      mark: "dot",
      at: [x, y],
      r: nd.r || 7,
      shape: nd.shape || "circle",
      tint: nd.tint || "gold",
      ...(nd.label ? { label: nd.label, side } : {}),
      ...pickMeta(nd),
    });
  });

  for (const ch of chords) {
    const a = posById.get(ch.from);
    const b = posById.get(ch.to);
    const pull = ch.pull ?? chordPull;
    const via = ch.via || (a && b
      ? [[r1(cx + ((a[0] + b[0]) / 2 - cx) * pull), r1(cy + ((a[1] + b[1]) / 2 - cy) * pull)]]
      : undefined);
    marks.push({
      mark: "link",
      from: ch.from,
      to: ch.to,
      bend: ch.bend || "arc",
      arrow: ch.arrow || "end",
      tint: ch.tint || "teal",
      line: ch.line || "solid",
      weight: ch.weight || 1.4,
      ...(via ? { via } : {}),
      ...(ch.label ? { label: ch.label, side: ch.side || "on" } : {}),
      ...pickMeta(ch),
    });
  }
  return marks;
}

// ---- drawn structures, for a board at standard 3 ----
//
// Each is a picture that carries a claim: a hand that was dealt, gates about one
// middle, a thing passed on, a house split in two, a company that shrinks. An entry
// may carry id, name, note, locator and refs, and then a reader can open it.
const P = require("./paths");
const { VALUE, emblemMarks } = require("./emblems");
const K = require("./shapes");
const { times, dice, dist } = K;

const OPEN = ["id", "name", "note", "locator", "refs", "books", "lens", "hypothesis"];
const opened = (mark, it) => { for (const key of OPEN) if (it[key] !== undefined) mark[key] = it[key]; if (mark.id && !mark.name) mark.name = it.title; return mark; };
const seen = (it) => (it.books ? { books: it.books } : {});
// A pale plane with an outline, a flat plane in one of the three values, and pen strokes.
const body = (points, tint, { soft = false, weight = 1.1 } = {}) => ({ mark: "shape", path: P.d(points, { soft }), fill: tint, tint, line: "solid", weight });
const PALE = 0.5;
const plane = (points, tint, value = VALUE.mid, soft = false) => ({ mark: "shape", path: P.d(points, { soft }), fill: tint, tint, line: "none", weight: value });
const inked = (part) => part.structures.map((s) => ({ mark: "shape", path: P.d(s.points, { soft: false }), fill: "ink", tint: "ink", line: "none", weight: VALUE.deep }));
const outline = (points, tint, weight = 0.7, soft = false, closed = true) => ({ mark: "shape", path: P.d(points, { soft, closed }), tint, line: "solid", weight });
const words = (at, text, more = {}) => ({ mark: "text", at: at.map(r1), text, anchor: "middle", ...more });
const about = ([x, y], deg) => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return ([a, b]) => [x + a * c - b * s, y + a * s + b * c]; };
const roundRect = (w, h, r) => [[-1, -1, 180], [1, -1, 270], [1, 1, 0], [-1, 1, 90]].flatMap(([sx, sy, from]) => times(4, (i) => P.polar((w / 2 - r) * sx, (h / 2 - r) * sy, r, from + i * 30)));

// Cards laid out in an arc, as a hand is shown. at is the middle of the arc's highest
// card. A card is { title, numeral, emblem, tint, hidden } and hidden ones lie face down.
function cardSpread({ at = [700, 300], size = [104, 168], spread = 50, gap = 8, cards = [], tint = "gold", type = 13 } = {}) {
  const n = cards.length, [w, h] = size, step = n > 1 ? spread / (n - 1) : 0;
  // Far enough out for the feet of two neighbours to stay apart.
  const reach = step ? h / 2 + (w + gap) / 2 / Math.tan((step * Math.PI) / 360) : 0;
  return cards.flatMap((card, i) => {
    const deg = n > 1 ? i * step - spread / 2 : 0, a = (deg * Math.PI) / 180, middle = [at[0] + reach * Math.sin(a), at[1] + reach * (1 - Math.cos(a))];
    const put = about(middle, deg), hue = card.tint || tint, face = (iw, ih, r) => roundRect(iw, ih, r).map(put), out = [];
    out.push(plane(roundRect(w, h, 7).map(([x, y]) => put([x + 3, y + 4])), "ink", VALUE.mid));
    out.push(opened(body(face(w, h, 7), card.hidden ? "ink" : hue, { weight: 1.4 }), card));
    if (card.hidden) {
      const iw = w - 14, ih = h - 14, lattice = [], cell = 13;
      out.push(plane(face(iw, ih, 4), hue, VALUE.deep));
      for (let c = -(iw + ih) / 2; c < (iw + ih) / 2; c += cell) for (const lean of [1, -1]) {
        // The chord of y = lean * x + c inside the inner panel.
        const ends = [[-iw / 2, lean * -iw / 2 + c], [iw / 2, lean * iw / 2 + c], [(-ih / 2 - c) / lean, -ih / 2], [(ih / 2 - c) / lean, ih / 2]].filter(([x, y]) => Math.abs(x) <= iw / 2 + 0.01 && Math.abs(y) <= ih / 2 + 0.01);
        if (ends.length > 1 && dist(ends[0], ends[1]) > 4) lattice.push(P.limb([ends[0], ends[1]].map(put), 1.1));
      }
      out.push({ ...plane(lattice[0], hue, PALE), path: lattice.map((l) => P.d(l, { soft: false })).join("") });
      out.push(...emblemMarks(card.emblem || "eye", { at: put([0, 0]), size: w * 0.5, tint: hue, turn: deg }));
    } else {
      out.push(outline(face(w - 10, h - 10, 4), hue, 0.7), plane(face(w - 16, h - 52, 2).map((p) => { const q = about([0, 0], deg)([0, -10]); return [p[0] + q[0], p[1] + q[1]]; }), hue, VALUE.deep));
      if (card.emblem) out.push(...emblemMarks(card.emblem, { at: put([0, -10]), size: Math.min(w - 26, h - 66), tint: card.emblemTint || hue, turn: deg }));
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) out.push(plane(P.diamond(x * (w / 2 - 9), y * (h / 2 - 9), 3).map(put), hue, VALUE.deep));
      if (card.title) out.push(words(put([0, h / 2 - 15]), card.title, { angle: r1(deg), size: type }));
    }
    return out.map((m) => ({ ...m, ...seen(card) }));
  });
}

// An arch of dressed stone with its foot at x, y. Light falls out of the doorway.
function archway([x, y], w, h, tint, gate = {}) {
  const spring = y - h * 0.56, r = w / 2, inner = r * 0.62, ring = (rad, a, b, n) => times(n + 1, (i) => P.polar(x, spring, rad, a + ((b - a) * i) / n));
  const wall = [[x - r, y], ...ring(r, 180, 360, 10), [x + r, y]], door = [[x - inner, y], ...ring(inner, 180, 360, 10), [x + inner, y]];
  const joints = [...times(8, (i) => [P.polar(x, spring, inner, 200 + i * 20), P.polar(x, spring, r, 200 + i * 20)]), ...times(4, (i) => [y - (i + 0.5) * h * 0.13]).flatMap(([v]) => [[[x - r, v], [x - inner, v]], [[x + inner, v], [x + r, v]]])];
  return [
    plane([[x - r - 7, y + 7], [x - r - 3, y], [x + r + 3, y], [x + r + 7, y + 7]], tint, VALUE.deep),
    opened(body(wall, tint, { weight: 1.3 }), gate),
    plane([[x + inner, y], ...ring(inner, 360, 290, 5), ...ring(r, 290, 360, 5), [x + r, y]], tint, VALUE.mid),
    ...inked(P.strokes(joints, 1)),
    gate.closed ? plane(door, "ink", VALUE.deep) : plane(door, tint, VALUE.deep),
    ...(gate.closed ? [outline([[x, y], [x, spring - inner]], tint, 1, false, false)] : [plane([[x - inner * 0.62, y], [x - inner * 0.3, spring - inner * 0.5], [x + inner * 0.3, spring - inner * 0.5], [x + inner * 0.62, y], [x + inner * 1.2, y + 15], [x - inner * 1.2, y + 15]], tint, PALE)]),
    body([[x - 6, spring - r - 5], [x + 6, spring - r - 5], [x + 4, spring - inner + 1], [x - 4, spring - inner + 1]], tint),
    ...(gate.emblem ? emblemMarks(gate.emblem, { at: [x, y - h * 0.4], size: inner * 1.5, tint: gate.emblemTint || tint }) : []),
  ];
}
// Gates to other realms, standing about one middle. gates: [{ title, text, emblem, tint, closed }]
// in order from the back, clockwise. The nearer gates are the larger ones.
function gateRing({ at = [700, 470], rx = 400, ry = 210, size = [78, 104], gates = [], core, tint = "gold", from = -90, type = 13.5 } = {}) {
  const [cx, cy] = at, n = gates.length, near = (v) => 0.86 + 0.14 * v;
  const spots = gates.map((gate, i) => { const a = from + (360 * i) / n, [ux, uy] = P.polar(0, 0, 1, a); return { gate, foot: [cx + ux * rx, cy + uy * ry], k: near(uy), a }; });
  const paving = (k) => P.ellipse(cx, cy, rx * k, ry * k, 28);
  const out = [plane(paving(1.12), tint, VALUE.mid, true), body(paving(1.085), tint, { soft: true, weight: 0.8 }), outline(paving(0.9), tint, 0.8, true), plane(paving(0.34), tint, VALUE.mid, true), body(paving(0.31), tint, { soft: true, weight: 0.8 })];
  // Roads run from the middle to every sill, and the setts of the paving run round.
  for (const { foot, gate } of spots) out.push({ ...plane(P.limb([P.lerp(at, foot, 0.3), P.lerp(at, foot, 0.97)], [5, 17]), gate.tint || tint, VALUE.mid), ...seen(gate) });
  out.push(...inked(P.strokes(times(56, (i) => { const a = (i + 0.5) * (360 / 56), on = (k) => [cx + P.polar(0, 0, rx * k, a)[0], cy + P.polar(0, 0, ry * k, a)[1]]; return [on(0.92), on(1.06)]; }), 0.9)));
  if (core?.emblem) out.push(...emblemMarks(core.emblem, { at: [cx, cy - 12], size: core.size || 78, tint: core.tint || tint }).map((m, i) => (i ? m : opened(m, core))));
  if (core?.title) out.push(words([cx, cy + ry * 0.31 + 20], core.title, { size: type }));
  for (const { gate, foot, k, a } of [...spots].sort((p, q) => p.foot[1] - q.foot[1])) {
    const marks = archway(foot, size[0] * k, size[1] * k, gate.tint || tint, gate);
    // Names keep off the rims of the paving: under the near gates and over the others, and
    // farther out where a rim is in the way.
    const half = Math.max(gate.title.length * type, (gate.text || "").length * 11.5) * 0.26, tall = gate.text ? 15 : 0, below = foot[1] + 31, above = foot[1] - size[1] * k * 1.06 - 10 - tall;
    const rims = [0.9, 1.085].flatMap((r) => P.ellipse(cx, cy, rx * r, ry * r, 240)), free = (line) => !rims.some(([px, py]) => Math.abs(px - foot[0]) < half + 4 && py > line - type - 2 && py < line + tall + 6);
    const down = times(12, (i) => below + i * 6), up = times(12, (i) => above - i * 6), order = Math.sin((a * Math.PI) / 180) > 0.3 ? [...down, ...up] : [...up, ...down], line = order.find(free) ?? order[0];
    marks.push(words([foot[0], line], gate.title, { size: type }));
    if (gate.text) marks.push(words([foot[0], line + 15], gate.text, { size: 11.5, style: "caption", ...(gate.width ? { width: gate.width } : {}) }));
    out.push(...marks.map((m) => ({ ...m, ...seen(gate) })));
  }
  return out;
}

// One thing on its way from hand to hand. stops: [{ at, title, text, side }]. The
// ribbon turns over at every hand, so its two faces take turns. end says what became
// of it: "held" gives a swallowtail, "lost" a torn end and "given" a point.
function custodyRibbon({ stops = [], width = 15, tint = "gold", end = "held", tail = 46, sag = 14, emblem, type = 13 } = {}) {
  if (stops.length < 2) throw Error("custodyRibbon: a thing that changes hands needs two stops or more");
  if (!["held", "lost", "given"].includes(end)) throw Error(`custodyRibbon: end is held, lost or given, not ${end}`);
  const out = [], cloth = [], at = stops.map((s) => s.at), last = at.at(-1), before = at.at(-2), way = Math.sign(last[0] - before[0]) || 1;
  const run = (a, b, i) => times(9, (k) => { const t = k / 8, p = P.lerp(a, b, t), bend = Math.sin(t * Math.PI * 2) * sag * (i % 2 ? -1 : 1) * Math.min(1, dist(a, b) / 160); const l = dist(a, b) || 1; return [p[0] - ((b[1] - a[1]) / l) * bend, p[1] + ((b[0] - a[0]) / l) * bend]; });
  const strip = (line, w, i, cut) => {
    const edge = P.limb(line, w), face = i % 2 === 0, half = edge.length / 2, one = edge.slice(0, half), other = edge.slice(half).reverse(), shaped = cut ? [...one, ...cut, ...[...other].reverse()] : edge;
    cloth.push(...shaped.map(([x, y]) => [x, y]), ...shaped.map(([x, y]) => [x + 2, y + 3.5]));
    return [plane(shaped.map(([x, y]) => [x + 2, y + 3.5]), "ink", VALUE.mid, true), body(shaped, tint, { weight: 1, soft: true }), ...(face ? [] : [plane(shaped, tint, VALUE.mid, true)]),
      outline(one.map((p, k) => P.lerp(p, other[k], 0.17)), face ? tint : "ink", 0.6, false, false), outline(one.map((p, k) => P.lerp(p, other[k], 0.83)), face ? tint : "ink", 0.6, false, false),
      // The turn at either end lies in shadow.
      ...inked(P.strokes([0, 1].flatMap((e) => times(5, (k) => { const j = e ? line.length - 1 - k * 0.42 : k * 0.42, a = P.along(one, j / (line.length - 1)).at, b = P.along(other, j / (line.length - 1)).at; return [P.lerp(a, b, 0.08), P.lerp(a, b, 0.86 - k * 0.15)]; })), 1))];
  };
  // The far strips first, so that each turn lies over the one before it.
  at.slice(1).forEach((b, i) => out.push(...strip(run(at[i], b, i), width, i)));
  const e = width / 2, tip = last[0] + way * tail, y = last[1], drop = tail * 0.12;
  const cut = { held: [[tip, y + drop + e], [tip - way * 12, y + drop], [tip, y + drop - e]], given: [[tip - way * 9, y + drop + e], [tip + way * 6, y + drop], [tip - way * 9, y + drop - e]], lost: [[tip - way * 6, y + drop + e], [tip - way * 1, y + drop + e * 0.4], [tip - way * 10, y + drop + e * 0.12], [tip + way * 3, y + drop - e * 0.3], [tip - way * 8, y + drop - e]] }[end];
  out.push(...strip([last, [last[0] + way * tail * 0.45, y + drop * 1.6], [last[0] + way * (tail - 14), y + drop]], width, stops.length - 1, cut));
  if (emblem) out.push(...emblemMarks(emblem, { at: [at[0][0] - way * 34, at[0][1]], size: 52, tint }));
  // Beside the sign of the thing, the first name starts at the ribbon and runs along it.
  const led = emblem && !stops[0].anchor ? [{ ...stops[0], anchor: way > 0 ? "start" : "end" }, ...stops.slice(1)] : stops;
  led.forEach((s, i) => {
    const [x, v] = s.at, side = s.side || (i % 2 ? "below" : "above"), up = side === "above", lines = s.text ? 1 : 0;
    const clasp = [plane(P.circle(x + 1.5, v + 2.5, width * 0.62, 12), "ink", VALUE.mid, true), opened(body(P.circle(x, v, width * 0.6, 12), s.tint || tint, { soft: true, weight: 1.4 }), s), plane(P.circle(x, v, width * 0.3, 10), s.tint || tint, VALUE.deep, true)];
    // The words stand as near as the bends of the ribbon let them.
    const long = Math.max(s.title.length * type, (s.text || "").length * 11.5) * 0.5, x0 = s.anchor === "start" ? x : s.anchor === "end" ? x - long : x - long / 2, bends = cloth.filter(([px]) => px > x0 - 24 && px < x0 + long + 24).map((p) => p[1]);
    const first = up ? Math.min(v - width - 6, ...bends.map((b) => b - 8)) - lines * 14 : Math.max(v + width + 14, ...bends.map((b) => b + type + 3));
    clasp.push(words([x, first], s.title, { size: type, ...(s.anchor ? { anchor: s.anchor } : {}) }));
    if (s.text) clasp.push(words([x, first + 14.5], s.text, { size: 11.5, style: "caption", ...(s.anchor ? { anchor: s.anchor } : {}) }));
    out.push(...clasp.map((m) => ({ ...m, ...seen(s) })));
  });
  return out;
}

// One stock that was torn in two. halves: two of { title, tint, boughs: [{ title, text, emblem, withered }] }.
// at is the middle of its foot. The boughs of each half reach out to their own side.
function tornTrunk({ at = [700, 860], height = 560, width = 120, tear = 0.42, reach = 330, halves = [], title, seed = 4, type = 13.5 } = {}) {
  if (halves.length !== 2) throw Error("tornTrunk: it is torn in two, so it needs two halves");
  const [x, y] = at, rnd = dice(seed), w = width / 2, split = y - height * tear, top = y - height, out = [], names = [];
  const flank = (k) => [[k * w * 0.86, split - y], [k * w * 0.84, -height * 0.2], [k * w * 0.98, -height * 0.07], [k * w * 1.5, 0], [k * w * 2.7, 15]].map(([a, b]) => [x + a, y + b]);
  const roots = [...flank(-1).reverse(), ...flank(1), [x + w * 1.5, y + 13], [x + w * 0.85, y + 11], [x + w * 0.5, y + 25], [x + w * 0.1, y + 12], [x - w * 0.6, y + 24], [x - w * 0.9, y + 11], [x - w * 1.6, y + 13]];
  const stock = "ink", limbs = [];
  halves.forEach((half, s) => {
    const side = s ? 1 : -1, hue = half.tint || ["green", "red"][s], boughs = half.boughs || [], n = boughs.length;
    // Each half leans out from the stock. Its outer edge is bark, and its inner one is the
    // splintered wood of the tear.
    const crown = [x + side * w * 2.5, top + height * 0.1], spine = K.smooth([[x + side * w * 0.44, split + 34], [x + side * w * 0.52, split - height * 0.05], [x + side * w * 1.15, split - (split - crown[1]) * 0.55], crown], 5), last = spine.length - 1;
    const edge = P.limb(spine, spine.map((_, i) => w * (0.86 - 0.56 * (i / last)))), one = edge.slice(0, last + 1), two = edge.slice(last + 1).reverse(), [outer, inner] = (one[4][0] - two[4][0]) * side > 0 ? [one, two] : [two, one];
    const splinters = inner.slice(1).flatMap((p, i) => { const q = inner[i]; return [P.lerp(q, p, 0.15), [q[0] + (p[0] - q[0]) * 0.5 - side * rnd(3, 11), p[1] - rnd(3, 14)]]; }), grain = splinters.map((p, i) => P.lerp(p, outer[Math.min(last, Math.round((i / splinters.length) * last))], i % 2 ? 0.42 : 0.3));
    const joint = (t) => P.along(outer, 0.97 - t * 0.5).at;
    boughs.forEach((b, i) => {
      const t = n > 1 ? i / (n - 1) : 0.4, root = P.lerp(joint(t), P.along(spine, 0.97 - t * 0.5).at, 0.5), end = [x + side * (reach * (0.62 + 0.38 * Math.sin((0.25 + 0.6 * t) * Math.PI))), top + 14 + (split - top - 10) * t];
      const line = [root, [root[0] + side * 34, root[1] - 14], P.lerp(root, end, 0.62).map((v, k) => v + (k ? -16 : 0)), end];
      limbs.push({ ...body(P.limb(line, [19, 14, 9, 4]), b.withered ? "ink" : hue, { soft: true, weight: 1 }), ...seen(b) });
      limbs.push(...inked(P.strokes(times(7, (k) => { const q = P.along(line, 0.12 + k * 0.11), r = 6.4 - k * 0.6; return [[q.at[0] - q.dir[1] * r, q.at[1] + q.dir[0] * r], [q.at[0] + q.dir[0] * 9, q.at[1] + q.dir[1] * 9]]; }), 1.1)).map((m) => ({ ...m, ...seen(b) })));
      if (b.withered) {
        const twigs = [[0.55, -34], [0.7, 30], [0.84, -30]].map(([u, turn]) => { const q = P.along(line, u), a = (Math.atan2(q.dir[1], q.dir[0]) * 180) / Math.PI + turn; return [q.at, P.polar(...q.at, 26, a)]; });
        limbs.push(...inked(P.strokes(twigs, 2.6)).map((m) => ({ ...m, ...seen(b) })));
      } else {
        const leaves = [0.42, 0.55, 0.66, 0.78, 0.9].flatMap((u, k) => [-1, 1].map((v) => { const q = P.along(line, u), a = (Math.atan2(q.dir[1], q.dir[0]) * 180) / Math.PI + v * rnd(38, 66), l = rnd(19, 27) - k; return [q.at, P.polar(...q.at, l, a), v]; }));
        limbs.push(...leaves.flatMap(([a, c, v]) => [body(P.leaf(a, c, 10.5, 1.4), hue, { weight: 0.8 }), plane([a, ...P.leaf(a, c, 10.5, 1.4).slice(v > 0 ? 1 : 5, v > 0 ? 4 : 8), c], hue, VALUE.mid)]).map((m) => ({ ...m, ...seen(b) })));
      }
      const seat = [end[0] + side * 22, end[1]];
      limbs.push(...(b.emblem ? emblemMarks(b.emblem, { at: seat, size: 44, tint: b.withered ? "ink" : hue }).map((m, k) => (k ? m : opened(m, b))) : [opened(body(P.circle(...seat, 8, 10), b.withered ? "ink" : hue, { soft: true }), b)]).map((m) => ({ ...m, ...seen(b) })));
      const tx = seat[0] + side * (b.emblem ? 30 : 15), anchor = side > 0 ? "start" : "end";
      names.push(words([tx, seat[1] + (b.text ? -2 : 5)], b.title, { anchor, size: type, ...seen(b) }), ...(b.text ? [words([tx, seat[1] + 14], b.text, { anchor, size: 11.5, style: "caption", ...seen(b) })] : []));
    });
    limbs.push(body([inner[0], ...splinters, inner[last], P.polar(...crown, w * 0.5, side > 0 ? -72 : -108), ...[...outer].reverse()], stock, { weight: 1.3 }));
    limbs.push(plane([inner[0], ...splinters, inner[last], ...grain.reverse()], hue, VALUE.mid));
    limbs.push(...inked(P.contour(outer, spine, { n: 34, w: 1.7, reach: 0.75, bow: 0.06, seed: seed + s })));
    if (half.title) names.push(words([x + side * reach * 0.86, top - 24], half.title, { size: type + 3, style: "heading", tint: hue }));
  });
  out.push(...limbs, body(roots, stock, { weight: 1.3, soft: true }), plane([[x + w * 0.3, split], ...flank(1), [x + w * 1.5, y + 13], [x + w * 0.85, y + 11], [x + w * 0.5, y + 25], [x + w * 0.3, y - height * 0.08]], stock, VALUE.mid, true));
  // No seam shows where the halves leave the stock.
  out.push(plane([[x - w * 0.8, split - 6], [x + w * 0.8, split - 6], [x + w * 0.8, split + 8], [x - w * 0.8, split + 8]], stock, PALE), plane([[x + w * 0.34, split + 9], [x + w * 0.5, split - height * 0.09], [x + w * 0.82, split - 2], [x + w * 0.84, split + 9]], stock, VALUE.mid));
  // The tear runs down into the stock, and the bark runs over it in long broken strokes.
  out.push(plane([[x - w * 0.42, split - 3], [x - w * 0.2, split + 24], [x - w * 0.26, split + 40], [x - w * 0.02, split + (y - split) * 0.62], [x + w * 0.1, split + 58], [x + w * 0.06, split + 40], [x + w * 0.22, split + 20], [x + w * 0.4, split - 3]], stock, VALUE.deep));
  const barks = [];
  for (let u = -0.76; u <= 0.77; u += 0.17) for (let v = 0.05; v < 0.96; v += rnd(0.2, 0.32)) {
    if (Math.abs(u) < 0.4 * (1 - v / 0.62)) continue;
    const spread = (t) => 1 + 0.9 * Math.max(0, t - 0.62) ** 1.4 * 2.6, on = (t) => [x + u * w * spread(t) + rnd(-1.5, 1.5), split + (y + 6 - split) * t];
    barks.push([on(v), on(Math.min(1, v + rnd(0.12, 0.24)))]);
  }
  out.push(...inked(P.strokes(barks, 1.7)));
  if (title) names.push(words([x, y + 40], title, { size: type + 1.5 }));
  return [...out, ...names];
}

// A company that shrinks. volumes: [{ id, title }] from left to right; members:
// [{ title, leaves, text, emblem, tint }] where leaves is the id of the volume in which
// one is lost, and without it one lasts to the end. The count under each volume is
// worked out from the members, so it cannot disagree with them.
function roster({ box = [80, 150, 1240, 560], volumes = [], members = [], tint = "blue", lost = "red", names = 150, type = 13.5 } = {}) {
  const [x, y, w, h] = box, ids = volumes.map((v) => v.id), last = (m) => (m.leaves === undefined ? Infinity : ids.indexOf(m.leaves));
  for (const m of members) if (last(m) < 0) throw Error(`roster: ${m.title} leaves in "${m.leaves}", which is not one of the volumes: ${ids.join(", ")}`);
  // Those who go first walk at the bottom, so that nobody falls through the others.
  const rows = members.map((m, i) => ({ m, i, goes: last(m) })).sort((a, b) => b.goes - a.goes || a.i - b.i), top = y + 48, foot = 40, pitch = (h - 48 - foot) / rows.length;
  const left = x + names, col = (w - names) / volumes.length, out = [], over = [];
  volumes.forEach((v, i) => {
    const cx = left + col * i, stay = rows.filter((r) => r.goes > i).length, head = rows.filter((r) => r.goes >= i).length;
    out.push({ mark: "band", box: [r1(cx + 3), r1(y), r1(col - 6), r1(h)], tint: "ink", line: "solid", weight: i % 2 ? 0.5 : 0.4 });
    over.push(words([cx + col / 2, y + 26], v.title, { size: type + 1.5, style: "heading" }), words([cx + col / 2, y + h - 14], stay === head ? `${stay} go on` : `${head} set out, ${stay} go on`, { size: 12, style: "caption" }));
  });
  rows.forEach(({ m, goes }, r) => {
    const v = top + pitch * (r + 0.5), out0 = goes === Infinity, late = rows.filter((q) => q.goes === goes), slot = late.findIndex((q) => q.m === m), hue = m.tint || tint;
    // Those lost in one volume fall one after another, the lowest first.
    const fallAt = out0 ? x + w - 26 : left + col * (goes + 0.16 + (0.5 * (late.length - 1 - slot)) / Math.max(1, late.length)), thick = Math.min(9, pitch * 0.34), drop = Math.min(pitch * 0.62, 26);
    const line = out0 ? [[left - 8, v], [left + (fallAt - left) * 0.5, v], [fallAt, v]] : [[left - 8, v], [left + (fallAt - left) * 0.6, v], [fallAt - 14, v], [fallAt + 6, v + drop * 0.3], [fallAt + 17, v + drop]];
    const strand = P.limb(line, out0 ? [thick, thick, thick] : [thick, thick, thick, thick * 0.7, 1]);
    const marks = [plane(strand.map(([a, b]) => [a + 1.5, b + 3]), "ink", VALUE.mid, true), opened(body(strand, hue, { soft: true, weight: 1 }), m)];
    // The lay of a rope, closer where it frays.
    const n = Math.max(3, Math.round((fallAt - left) / 11)), twist = times(n, (k) => { const q = left + ((fallAt - left - 16) * (k + 0.5)) / n; return [[q - 3, v + thick * 0.42], [q + 3, v - thick * 0.42]]; });
    marks.push(...inked(P.strokes(twist, 1.1)));
    if (!out0) marks.push(...inked(P.strokes([[[fallAt + 4, v + drop * 0.4], [fallAt + 6, v + drop + 5]], [[fallAt + 9, v + drop * 0.5], [fallAt + 25, v + drop + 1]]], 1.5)));
    marks.push(...(m.emblem ? emblemMarks(m.emblem, { at: [left - 24, v], size: Math.min(34, pitch * 0.9), tint: hue }) : [body(P.circle(left - 18, v, 5, 10), hue, { soft: true })]));
    const nx = left - (m.emblem ? 24 + Math.min(34, pitch * 0.9) / 2 + 5 : 28);
    marks.push(words([nx, v + 4.6], m.title, { anchor: "end", size: type }));
    if (m.text) marks.push(out0 ? words([fallAt - 6, v - thick - 4], m.text, { anchor: "end", size: 11.5, style: "caption" }) : words([fallAt + 30, v + drop * 0.75 + 4], m.text, { anchor: "start", size: 11.5, style: "caption", tint: lost }));
    out.push(...marks.map((k) => ({ ...k, ...seen(m) })));
  });
  return [...out, ...over];
}

// ---- what the colours say ----

// Gives every coloured mark of a drawn part its meaning: one id for all of it, or one for
// each tint, as in meant(roster(…), { blue: "alive", red: "dead" }). Ink stays ink.
const meant = (marks, means) => marks.map((m) => {
  const id = m.tint && m.tint !== "ink" && !m.means && (typeof means === "string" ? means : means[m.tint]);
  return id ? { ...m, means: id } : m;
});

// A mark says what it means, and the key says which colour that is. A key item takes an id in
// "means", and so can a word on the board that is printed in the colour itself: { mark: "text",
// text: "Eterne", tint: "gold", explains: "eterne" }. Any mark may name it. A mark with a colour
// and no meaning is refused, a card, dot, link, drawn sign or word alike, because a reader looks
// for a colour in the key. Ink is the neutral colour. Returns the marks as the board reads them.
function meaning(spec) {
  const items = spec.flatMap((m) => (m.mark === "key" ? m.items : m.explains ? [{ text: m.text, means: m.explains, tint: m.tint }] : []));
  const key = new Map(items.filter((it) => it.means).map((it) => [it.means, it])), used = new Set(), wrong = [], bare = new Map();
  const said = new Map(items.filter((it) => it.tint && it.tint !== "ink" && !it.line).map((it) => [it.tint, it.text])), strip = ({ means: _, explains: __, ...rest }) => rest;
  // Two things in one colour can only be told apart by the shape or the line of their marks.
  const looks = new Map();
  for (const it of items) if (it.tint && it.tint !== "ink") { const k = `${it.tint} ${it.shape || ""} ${it.line || ""}`; if (looks.has(k) && looks.get(k) !== it.text) wrong.push(`the key gives ${it.tint} to both "${looks.get(k)}" and "${it.text}"; use two colours, or two shapes`); looks.set(k, it.text); }
  const out = spec.map((m) => {
    if (m.mark === "key") return { ...m, items: m.items.map(({ means: _, ...rest }) => rest) };
    if (m.explains) return strip(m);
    const who = m.name || m.title || m.label || m.text || m.id || m.mark, tint = [m.tint, m.fill].find((t) => t && t !== "ink");
    if (!m.means) {
      if (tint) { const k = `${tint} ${m.mark}`; bare.set(k, [...(bare.get(k) || []), who]); }
      return m;
    }
    const it = key.get(m.means);
    if (!it) { wrong.push(`${who} means "${m.means}", which the key does not have: ${[...key.keys()].join(", ") || "no item has means"}`); return m; }
    used.add(m.means);
    if (m.tint && it.tint && m.tint !== it.tint) wrong.push(`${who} is ${m.tint} and means "${it.text}", which is ${it.tint} in the key`);
    return { ...strip(m), ...(it.tint ? { tint: it.tint, ...(m.mark === "shape" && m.fill ? { fill: it.tint } : {}) } : {}), ...(it.line && m.mark !== "shape" ? { line: it.line } : {}) };
  });
  // One line for each colour and kind of mark, since a drawn sign has many parts.
  for (const [k, all] of bare) {
    const [tint, mark] = k.split(" "), named = [...new Set(all)].filter((w) => w !== mark), who = (named.length ? named : [`a ${mark}`]).slice(0, 3).join(", ");
    wrong.push(said.has(tint) ? `${who} is ${tint}, which the key reads as "${said.get(tint)}"; give it means, or draw it in ink` : `${who} is a ${mark} in ${tint}, and nothing says what ${tint} means; give it means and the key an item, or draw it in ink`);
  }
  for (const [id, it] of key) if (!used.has(id)) wrong.push(`the key explains "${it.text}" and nothing on the board means it`);
  if (wrong.length) throw Error(`the colours disagree with the key\n  ${wrong.join("\n  ")}`);
  return out;
}

const NUMBERS = [["one", "two", "three", "four", "five", "six", "seven", "eight"], ["nine", "ten", "eleven", "twelve"], ["thir", "four", "fif", "six"].map((stem) => `${stem}teen`)].flat();
// "Pick a lens above" speaks of a button. "The moon above the tower" does not.
const PANEL = /\b(pick|choose|select|press|tap|open|use|change|compare)\b[^.]*\b(above|below|lens|lenses|view|panel|menu|button|slider|tab|preset)\b/i;
const INTERFACE = /\b(click|tap here|hover|toggle|scroll|zoom)\b|\bswitch (readings?|views?|lens(es)?|to)\b|\b(in|from|under|use) (the )?View\b/;
const kindOf = (id) => id.match(/^([a-z]{3,})-[a-z]/)?.[1];
const FRAME = 12, FILIGREE = 58; // the neat line, and how far the corner ornaments reach along it

// What a reader would find wrong with the words and the order of a board, apart from
// the overlaps that the engine finds. A heading that counts things names them in "counts": the
// list of their ids, or of the words they are printed under. A heading with two numbers takes two
// lists. A closed ring of arrows says that the last thing leads back to the first, so the layout
// gives the sources for it in cycles: { "id of a mark in the ring": "source id" }.
// Returns { faults, looks }.
function misprints(spec, { title, sequences = [], cycles = {} } = {}) {
  const faults = [], looks = [], key = spec.filter((m) => m.mark === "key").flatMap((m) => m.items).filter((it) => it.line), ids = new Set(spec.flatMap((m) => [m.id, ...(m.mark === "text" && m.style !== "heading" ? [m.text] : []), m.title, m.label]).filter(Boolean));
  for (const m of spec) for (const text of [m.title, m.text, m.label, ...(m.items || []).map((it) => it.text)].filter(Boolean)) if (INTERFACE.test(text) || PANEL.test(text)) faults.push(`"${text}" speaks of the reader's screen; a plate is also printed`);
  for (const m of spec.filter((k) => k.mark === "text" && (k.style === "heading" || k.counts !== undefined))) {
    const said = [...m.text.toLowerCase().matchAll(new RegExp(`(?<![\\w.])(${NUMBERS.join("|")}|\\d{1,3})(?![\\w.])`, "g"))].map(([w]) => [w, NUMBERS.indexOf(w) + 1 || Number(w)]);
    if (!said.length) { if (m.counts !== undefined) faults.push(`"${m.text}" gives no number and has counts`); continue; }
    if (m.counts === undefined) { faults.push(`"${m.text}" gives a number; say what it counts in "counts"`); continue; }
    if (!Array.isArray(m.counts)) { faults.push(`"${m.text}" has the bare number ${m.counts} in counts; say what it counts, as a list of ids`); continue; }
    const lists = Array.isArray(m.counts[0]) ? m.counts : [m.counts];
    if (lists.length !== said.length) { faults.push(`"${m.text}" gives ${said.length} numbers, and counts lists ${lists.length === 1 ? "one of them" : lists.length}; say what it counts for each`); continue; }
    said.forEach(([word, n], i) => {
      const own = new Set(lists[i]);
      if (own.size !== lists[i].length) faults.push(`"${m.text}" counts ${lists[i].find((id, j) => lists[i].indexOf(id) !== j)} twice`);
      else if (own.size !== n) faults.push(`"${m.text}" counts ${n} and the board has ${own.size}${said.length > 1 ? ` for "${word}"` : ""}`);
      for (const id of own) if (!ids.has(id)) faults.push(`"${m.text}" counts ${id}, which is not on the board`);
      // "Eight oaths" over a board that draws eleven. The ids say what a thing is: oath-alvit.
      const after = m.text.toLowerCase().split(new RegExp(`(?<![\\w.])${word}(?![\\w.])`))[1] || "", noun = after.match(/\p{L}{3,}/gu)?.find((w) => [...ids].some((id) => kindOf(id) === w.replace(/s$/, "")))?.replace(/s$/, "");
      const missed = noun && !/\b(more|other|others|lesser|of|these)\b/.test(after) ? [...ids].filter((id) => kindOf(id) === noun && !own.has(id)) : [];
      if (missed.length && [...own].some((id) => kindOf(id) === noun)) faults.push(`"${m.text}" leaves ${missed.join(", ")} uncounted, which the board draws too; count them, or say in the heading which ${noun}s it means`);
    });
  }
  const next = new Map();
  for (const l of spec) if (l.mark === "link" && (l.arrow || "end") !== "none") for (const [a, b] of l.arrow === "both" ? [] : l.arrow === "start" ? [[l.to, l.from]] : [[l.from, l.to]]) next.set(a, [...(next.get(a) || []), b]);
  const ring = (at, path = []) => (path.includes(at) ? path.slice(path.indexOf(at)) : (next.get(at) || []).reduce((found, b) => found || ring(b, [...path, at]), null));
  for (const start of next.keys()) {
    const found = ring(start);
    if (!found || found[0] !== start || found.some((k) => cycles[k]) || found.some((k) => [...next.keys()].indexOf(k) < [...next.keys()].indexOf(start))) continue;
    faults.push(`the arrows ${[...found, found[0]].join(" to ")} close a ring, which says that the last leads back to the first; leave the last one out, or name the source that says so in cycles`);
  }
  for (const l of spec.filter((m) => m.mark === "link" && (m.arrow || "end") !== "none")) if (!l.label && !l.note && !key.some((it) => (it.line || "solid") === (l.line || "solid") && (it.tint || "ink") === (l.tint || "ink"))) faults.push(`the arrow from ${l.from} to ${l.to} does not say what it is; give it a label, or a line that is in the key`);
  if (title) {
    const [x, y, w, h] = title, sides = [["left", x - FRAME], ["top", y - FRAME], ["right", 1400 - FRAME - x - w], ["bottom", 960 - FRAME - y - h]];
    for (const [side, room] of sides) if (room < 4) faults.push(`the title box runs through the ${side} of the frame; move cartouche by ${Math.ceil(4 - room)}`);
    const [across, down] = [Math.min(sides[0][1], sides[2][1]), Math.min(sides[1][1], sides[3][1])];
    if (across >= 4 && down >= 4 && across < 26 && down < 26) faults.push("the title box lies on a corner ornament; move cartouche");
  }
  // A drawn sign that a later card would hide.
  spec.forEach((m, i) => {
    if (m.mark !== "shape" || !m.id || !m.path) return;
    const n = m.path.match(/-?\d*\.?\d+/g).map(Number), xs = n.filter((_, k) => k % 2 === 0), ys = n.filter((_, k) => k % 2), [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    for (const c of spec.slice(i + 1)) if (c.mark === "card" && c.box && c.shape !== "plain" && Math.min(x1, c.box[0] + c.box[2]) - Math.max(x0, c.box[0]) > 2 && Math.min(y1, c.box[1] + c.box[3]) - Math.max(y0, c.box[1]) > 2) faults.push(`${c.title || c.id} is drawn over the sign of ${m.name || m.id}; move one of them, or list the sign later`);
  });
  const sizes = new Map();
  for (const m of spec) if (m.mark === "card" && m.box && !sequences.includes(m.id)) { const k = `${Math.round(m.box[2])} by ${Math.round(m.box[3])}`; sizes.set(k, (sizes.get(k) || 0) + 1); }
  for (const [k, n] of sizes) if (n > 8) looks.push(`${n} boxes of ${k}: a wall of like boxes is a table. Let the shape of the board make the claim, or name them in sequences if they are truly a sequence`);
  return { faults, looks };
}

module.exports = {
  correspondenceComb, nestedFrames, foldingInset, chordWheel,
  cardSpread, archway, gateRing, custodyRibbon, tornTrunk, roster, meant, meaning, misprints,
};
