// A siege, a battle or any slow change told as 3 to 6 states of one plan.
//
//   const told = phases({ plan, window: [320, 150, 760, 600], sides: { crown: { label: "The Crown" }, town: { label: "The town" } },
//     phases: [{ id: "ring", title: "The ring closes", date: "3 May 1431", marks: [{ id: "camp", kind: "camp", side: "crown", points: [[300, 420]], name: "The Crown camps", locator: "Ch. 4" }, …] }, …] });
//   told.part      { structures, lines } for geography
//   told.titles    headings, dates, numbers and captions, for places.titles
//   told.frames    where each state stands, and frame.put([x, y]) from the plan to the sheet
//
// Every state is drawn on the same plan, so the eye sees only what changed. A mark
// stands for one event that a source gives. Each has a number on the plan and its
// words below it, as on an engraved plan of a siege. What was breached or lost stays
// so in the states that follow, in a paler tint.
"use strict";
const { round, rad, dist, times, dice, smooth, ring, box, ribbon, arrow, shape, line, group, shade } = require("./shapes");
const { clip, cut } = require("./map");
const { flame } = require("./paths");
const { geometry } = require("./city");
const labels = require("../../atlas/render/labels");
const { seam, inset, inside, toLine, pointAt, lengthOf, lerp } = geometry;

const INK = "#33271c", PAPER = "#fbf2da", TINTS = ["#24507c", "#a3352c", "#5b7a3a", "#8a6420"];
const facet = (outlines, tint, hatch) => (outlines.length ? shape(seam(outlines), "facet", tint, hatch) : null);
const rimmed = (p, by = 0.9) => inset(p, -by) || p;
const both = (outlines, tint, by) => [facet(outlines.map((p) => rimmed(p, by)), INK), facet(outlines, tint)];
// The second side has a pale core, so that the two can be told apart without colour.
const dye = (tint, pale) => ({ tint, fill: (outlines, by) => [...both(outlines, tint, by), pale && facet(outlines.map((p) => inset(p, 1.25)).filter(Boolean), "#f6d9cf")] });
const strokes = (paths, width, tint = INK) => facet(paths.filter((p) => p.length > 1).map((p) => ribbon(p, width)), tint);

// ---- marks ----
// Each takes the points of the event on the sheet, the dye of its side, the size k and the
// middle of the town, and gives what is drawn. need is how many places the event has to name.
const MARKS = {
  held: { need: 2, says: "Line held", draw(pts, dye, k, heart) {
    // The teeth of the line point away from the town, toward whoever comes.
    const path = pts, l = lengthOf(path), teeth = [];
    for (let s = 4 * k; s < l; s += 8 * k) { const { at, dir } = pointAt(path, s), n = [-dir[1], dir[0]], out = (at[0] - heart[0]) * n[0] + (at[1] - heart[1]) * n[1] > 0 ? 1 : -1; teeth.push([at, [at[0] + n[0] * out * 6.4 * k, at[1] + n[1] * out * 6.4 * k]]); }
    return [strokes(teeth, 1.7 * k, dye.tint), ...dye.fill([ribbon(path, 3.6 * k)])];
  } },
  attack: { need: 2, says: "Attack", draw: (pts, dye, k) => dye.fill([arrow(pts, { tail: 3 * k, neck: 5.6 * k, head: 15 * k, length: 12 * k })]) },
  sortie: { need: 2, says: "Sortie", draw: (pts, dye, k) => dye.fill([arrow(pts, { tail: 1.4 * k, neck: 2.4 * k, head: 9.5 * k, length: 9 * k })], 0.7) },
  move: { need: 2, says: "March", draw(pts, dye, k) {
    const path = smooth(pts, 6), l = lengthOf(path), out = [], e = pointAt(path, l - 0.1), n = [-e.dir[1], e.dir[0]];
    for (let s = 0; s < l - 9 * k; s += 8 * k) out.push([pointAt(path, s).at, pointAt(path, Math.min(l - 9 * k, s + 5 * k)).at]);
    return [strokes(out, 2.4 * k, dye.tint), facet([[e.at, ...[1, -1].map((i) => [e.at[0] - e.dir[0] * 10 * k + n[0] * i * 4.4 * k, e.at[1] - e.dir[1] * 10 * k + n[1] * i * 4.4 * k])]], dye.tint)];
  } },
  breach: { need: 1, says: "Breach", draw([p], dye, k) { const star = times(16, (i) => { const r = (i % 2 ? 4.2 : 9.4) * k, a = rad(i * 22.5 + 8); return [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)]; }); return [...both([star], PAPER), facet([ring(...p, 2.6 * k, 2.6 * k, 8)], dye.tint)]; } },
  loss: { need: 1, says: "Lost", draw(pts, dye, k) { return pts.flatMap(([x, y]) => { const r = 5.2 * k, cross = [[[x - r, y - r], [x + r, y + r]], [[x + r, y - r], [x - r, y + r]]]; return [strokes(cross, 4.6 * k), strokes(cross, 2.6 * k, dye.tint)]; }); } },
  camp: { need: 1, says: "Camp", draw(pts, dye, k) {
    const rnd = dice(5), tents = pts.flatMap(([x, y]) => [[0, 0], [-10, -3], [10, -2], [-5, 7], [6, 7.5], [0, -8.5]].map(([a, b]) => { const u = x + (a + rnd(-0.8, 0.8)) * k, v = y + (b + rnd(-0.8, 0.8)) * k; return [[u - 3.6 * k, v + 2.6 * k], [u, v - 3.4 * k], [u + 3.6 * k, v + 2.6 * k]]; }));
    return [...dye.fill(tents, 0.7), strokes(tents.map(([, top, foot]) => [top, [foot[0] - 3.6 * k, foot[1]]]), 0.8)];
  } },
  battery: { need: 1, says: "Battery", draw(pts, dye, k, heart) {
    const [p] = pts, to = pts[1] || heart, a = Math.atan2(to[1] - p[1], to[0] - p[0]), on = (u, v) => [p[0] + (Math.cos(a) * u - Math.sin(a) * v) * k, p[1] + (Math.sin(a) * u + Math.cos(a) * v) * k];
    return [strokes([-5, 0, 5].map((v) => [on(-1, v), on(9, v)]), 2 * k), ...dye.fill([[on(-5, -9), on(4, -9), on(4, 9), on(-5, 9), on(-5, 6.4), on(1.4, 6.4), on(1.4, -6.4), on(-5, -6.4)]])];
  } },
  trench: { need: 2, says: "Trench", draw(pts, dye, k) {
    const path = smooth(pts, 6), l = lengthOf(path), n = Math.max(3, Math.round(l / (11 * k))), zig = times(n + 1, (i) => { const { at, dir } = pointAt(path, (i * l) / n), o = i && i < n ? (i % 2 ? 5 : -5) * k : 0; return [at[0] - dir[1] * o, at[1] + dir[0] * o]; });
    return [strokes([zig], 3.8 * k), strokes([zig], 2.2 * k, dye.tint)];
  } },
  fleet: { need: 1, says: "Ships", draw(pts, dye, k) { const hulls = pts.flatMap(([x, y]) => [[0, 0], [-14, 6], [13, 7]].map(([a, b]) => [[-8, -2.2], [3, -2.6], [9, 0], [3, 2.6], [-8, 2.2]].map(([u, v]) => [x + (a + u) * k, y + (b + v) * k]))); return [...dye.fill(hulls, 0.7), strokes(hulls.map((h) => { const c = [(h[0][0] + h[2][0]) / 2, h[2][1]]; return [[c[0], c[1] - 5 * k], [c[0], c[1] + 5 * k]]; }), 0.9)]; } },
  fire: { need: 1, says: "Fire", draw: (pts, dye, k) => pts.flatMap(([x, y]) => [...both([flame(x, y + 6 * k, 9 * k, 15 * k, 1.5 * k)], "#c8502e", 0.8), facet([flame(x, y + 5.4 * k, 4.6 * k, 8 * k, 0.6 * k)], "#f0c060")]) },
  note: { need: 1, says: "", draw: () => [] },
};
// Where the number of a mark stands: beside its middle, off the thing itself.
const middleOf = (kind, pts) => (MARKS[kind].need > 1 ? pointAt(kind === "held" ? pts : smooth(pts, 6), lengthOf(kind === "held" ? pts : smooth(pts, 6)) * (kind === "held" ? 0.5 : 0.32)) : { at: pts[0], dir: [0, 1] });

// ---- the sheet ----
const ROMAN = ["I", "II", "III", "IV", "V", "VI"], EDGE = [40, 40, 1320, 880], GAP = 14, SIDE = 284;
// Frames for n states: a grid with the title in an empty cell or in a column on the right,
// whichever draws the plan largest, or one large frame with the others below it.
function frames(n, [, , w, h], { lead, foot }) {
  const [x, y, W, H] = EDGE, cell = (cols, rows, i, width) => { const a = (width - GAP * (cols - 1)) / cols, b = (H - GAP * (rows - 1)) / rows; return [x + (i % cols) * (a + GAP), y + Math.floor(i / cols) * (b + GAP), a, b]; };
  if (lead !== undefined) {
    const tall = Math.round(H * 0.6), few = n - 1, a = (W - GAP * (few - 1)) / few, rest = times(few, (i) => [x + i * (a + GAP), y + tall + GAP, a, H - tall - GAP]);
    return { boxes: times(n, (i) => (i === lead ? [x, y, W - SIDE - GAP, tall] : rest[i < lead ? i : i - 1])), title: [x + W - SIDE, y, SIDE, tall] };
  }
  let best = null;
  for (let cols = 1; cols <= n; cols++) for (const beside of [true, false]) {
    const rows = Math.ceil((beside ? n : n + 1) / cols), width = beside ? W - SIDE - GAP : W, boxes = times(n, (i) => cell(cols, rows, i, width)), k = Math.min(boxes[0][2] / w, (boxes[0][3] - 34 - foot) / h), title = beside ? [x + W - SIDE, y, SIDE, H] : cell(cols, rows, cols * rows - 1, width);
    if ((beside ? cols * rows - n : cols * rows - n - 1) > 0 || title[2] < 230 || title[3] < 260) continue;
    if (!best || k > best.k) best = { k, boxes, title };
  }
  return best;
}

/**
 * plan     what city() gives, or any { draw({ plain, loss }), heart } on the grid of the sheet
 * window   [x, y, w, h], the part of the plan that every state shows
 * sides    { id: { label, tint } }
 * phases   [{ id, title, date, note, marks }], 3 to 6 of them, in order. A mark is
 *          { id, kind, side, points, name, locator, quarter }: kind is a key of MARKS, points are on the
 *          plan, and quarter is the id of a quarter that was lost or burnt
 * lead     the number, from 0, of a state to draw large   heading  { name, title, author, note, scale }
 */
function phases({ plan, window: win, sides = {}, phases: list, lead, heading = {}, names = true }) {
  if (!Array.isArray(list) || list.length < 3 || list.length > 6) throw Error(`phases: a sheet holds 3 to 6 states, not ${list?.length ?? 0}. Draw fewer as one plan, and split more.`);
  for (const p of list) {
    if (!p.date) throw Error(`phases: "${p.title}" has no date. Give the date, hour or chapter that the source gives.`);
    if (!p.marks?.length) throw Error(`phases: "${p.title}" shows nothing that changed. Leave it out.`);
    for (const m of p.marks) {
      if (!MARKS[m.kind]) throw Error(`phases: ${m.id} has no kind "${m.kind}"; use ${Object.keys(MARKS).join(", ")}`);
      if (!m.locator) throw Error(`phases: ${m.id} has no locator. Draw only what a source states.`);
      if ((m.points?.length || 0) < MARKS[m.kind].need) throw Error(`phases: ${m.id} (${m.kind}) needs ${MARKS[m.kind].need} places and has ${m.points?.length || 0}`);
      if (m.side && !sides[m.side]) throw Error(`phases: ${m.id} is on no side called "${m.side}"`);
    }
  }
  const tint = {}, ids = Object.keys(sides), words = {}, stops = [], faults = [], parts = [];
  ids.forEach((id, i) => { tint[id] = sides[id].tint || TINTS[i % TINTS.length]; });
  const dyes = (side) => dye(tint[side] || INK, ids.indexOf(side) === 1);
  const tell = (text, t) => { if (words[text]) throw Error(`phases: two texts read "${text}"`); words[text] = { ...t, at: t.at.map(round) }; };
  // Words set from the left: a title stands on its middle.
  const left = (text, x, y, size, kind = "plain") => { const upper = kind === "polity"; tell(text, { at: [x + width(text, size, kind) / 2, y], size, kind }); return upper; };
  const width = (text, size, kind) => (kind === "polity" ? labels.typeWidth(text.toUpperCase(), size, false, size * 0.115) : labels.typeWidth(text, size, true, size * 0.04));

  // The captions decide how much room is left under each plan.
  let number = 0;
  const told = list.map((p) => ({ ...p, marks: p.marks.map((m) => ({ ...m, n: ++number })) })), LINE = 15.5;
  const fold = (p, w) => {
    const cols = w > 380 && p.marks.length > 2 ? 2 : 1, room = (w - 20) / cols - 24;
    const items = p.marks.map((m) => { let n = 60, lines; do lines = labels.wrapped(m.name, n--); while (n > 8 && lines.some((l) => width(l, 12, "plain") > room)); return { m, lines }; });
    const columns = times(cols, () => []), half = items.reduce((s, i) => s + i.lines.length, 0) / cols;
    let c = 0, sum = 0;
    for (const i of items) { if (sum >= half - 0.01 && c < cols - 1) { c++; sum = 0; } columns[c].push(i); sum += i.lines.length; }
    return { columns, room: (w - 20) / cols, high: Math.max(...columns.map((k) => k.reduce((s, i) => s + i.lines.length, 0))) * LINE + 9 };
  };
  let laid = frames(list.length, win, { lead, foot: 50 });
  const foot = (i) => fold(told[i], laid.boxes[i][2]);
  const same = Math.max(...told.map((_, i) => (i === lead ? 0 : foot(i).high))), lost = [], broken = [], out = [];

  told.forEach((p, i) => {
    const [x, y, w, h] = laid.boxes[i], notes = foot(i), low = i === lead ? notes.high : same, area = [x, y + 30, w, h - 30 - low], scale = Math.min(area[2] / win[2], area[3] / win[3]);
    const off = [area[0] + area[2] / 2 - (win[0] + win[2] / 2) * scale, area[1] + area[3] / 2 - (win[1] + win[3] / 2) * scale], put = ([a, b]) => [a * scale + off[0], b * scale + off[1]], edges = [area[0], area[1], area[0] + area[2], area[1] + area[3]];
    const now = p.marks.filter((m) => m.quarter).map((m) => m.quarter), big = i === lead, k = big ? 1.25 : Math.max(0.8, Math.min(1.1, scale * 1.7));
    const base = plan.draw({ plain: !big, light: true, loss: [...lost, ...now], ground: false, budget: 200 - 22 * list.length });
    const trim = (s) => { const points = clip(s.points.map(put), edges); return points.length > 2 ? [{ ...s, points }] : []; };
    parts.push(shape(box(x, y, w, h), "facet", PAPER), shape(box(...area), "facet", "#f1e4c2"));
    parts.push({ structures: base.structures.flatMap(trim), lines: base.lines.filter((l) => !l.minZoom).flatMap((l) => cut(l.points.map(put), edges).map((points) => ({ ...l, points, weight: Math.max(0.3, (l.weight ?? 1) * scale) }))) });
    const heart = put(plan.heart || [win[0] + win[2] / 2, win[1] + win[3] / 2]), discs = [];
    // What the earlier states left behind, then what is new.
    for (const m of broken) parts.push(MARKS[m.kind].draw(m.points.map(put), dye(shade(tint[m.side] || INK, 1.5)), k * 0.72, heart));
    for (const m of p.marks) {
      const pts = m.points.map(put);
      if (pts.some(([a, b]) => a < edges[0] || a > edges[2] || b < edges[1] || b > edges[3])) faults.push(`${m.name} runs out of the window of "${p.title}".`);
      parts.push(MARKS[m.kind].draw(pts, dyes(m.side), k, heart));
      if (["breach", "loss"].includes(m.kind)) broken.push(m);
      const { at, dir } = middleOf(m.kind, pts), far = ({ note: 0, camp: 25, fleet: 31, battery: 24 }[m.kind] ?? 16) * Math.max(1, k);
      const tries = times(16, (j) => { const a = rad(j * 22.5) + Math.atan2(dir[0], -dir[1]), q = [at[0] + Math.cos(a) * far, at[1] + Math.sin(a) * far]; return { q, cost: j * 0.2 + discs.reduce((s, d) => s + Math.max(0, 19 - dist(d, q)) * 9, 0) + p.marks.reduce((s, o) => { const b = o.points.map(put), d = b.length > 1 ? toLine(q, b).d : dist(q, b[0]); return s + Math.max(0, 13 - d) * 3; }, 0) + (q[0] < edges[0] + 11 || q[0] > edges[2] - 11 || q[1] < edges[1] + 11 || q[1] > edges[3] - 11 ? 500 : 0) }; }).sort((a, b) => a.cost - b.cost);
      const q = m.kind === "note" ? at : tries[0].q;
      discs.push(q);
      parts.push(both([ring(...q, 8.2, 8.2, 18)], PAPER, 0.9));
      tell(String(m.n), { at: [q[0], q[1] + 4.2], size: 12.5, kind: "polity" });
      stops.push({ id: m.id, name: m.name, at: at.map(round), phase: i, n: m.n, side: m.side });
    }
    lost.push(...now);
    // The frame, its heading above and its captions below.
    const rule = (r, t) => { const b = box(x - r, y - r, w + 2 * r, h + 2 * r); return strokes([[...b, b[0], b[1]]], t); };
    parts.push(strokes([[[x, area[1]], [x + w, area[1]]], [[x, edges[3]], [x + w, edges[3]]]], 0.9), rule(0, 0.8), rule(3, 1.8));
    const size = w < 330 ? 12.5 : 14.5, title = `${ROMAN[i]}. ${p.title}`, dated = width(p.date, 12.5, "plain");
    left(title, x + 10, y + 20.5, size, "polity");
    if (words[p.date]) throw Error(`phases: two states have the date "${p.date}". Say how they differ, by the hour or the page.`);
    tell(p.date, { at: [x + w - 10 - dated / 2, y + 20.5], size: 12.5, kind: "warning" });
    if (width(title, size, "polity") + dated + 32 > w) faults.push(`The heading of "${p.title}" is too long for its frame.`);
    notes.columns.forEach((items, c) => {
      let v = edges[3] + 15;
      for (const { m, lines } of items) lines.forEach((text, j) => { left(j ? text : `${m.n}. ${text}`, x + 10 + c * notes.room + (j ? 14 : 0), v, 12); v += LINE; });
    });
    out.push({ id: p.id, title: p.title, box: [x, y, w, h].map(round), area: area.map(round), scale, put: (q) => put(q).map(round) });
  });

  // The names of the plan are written once, on the large state or the first.
  if (names && plan.titles) {
    const f = out[lead ?? 0], size = 11.5, avoid = [...told[lead ?? 0].marks.flatMap((m) => { const p = m.points.map(f.put); return p.length < 2 ? [] : times(Math.ceil(lengthOf(p) / 14) + 1, (i) => { const [a, b] = pointAt(p, i * 14).at; return [a - 7, b - 7, a + 7, b + 7]; }); }), ...stops.filter((s) => s.phase === (lead ?? 0)).map((s) => [s.at[0] - 16, s.at[1] - 16, s.at[0] + 16, s.at[1] + 16]), ...Object.entries(words).filter(([t]) => /^\d+$/.test(t)).map(([, t]) => [t.at[0] - 9, t.at[1] - 13, t.at[0] + 9, t.at[1] + 5])].map(([a, b, c, d]) => { const z = f.put([0, 0]), un = (u, v) => [(u - z[0]) / f.scale, (v - z[1]) / f.scale]; return [...un(a, b), ...un(c, d)]; });
    const set = plan.titles({ size: size / f.scale, avoid, only: Array.isArray(names) ? names : undefined }).titles;
    for (const [text, t] of Object.entries(set)) if (!words[text]) tell(text, { ...t, at: f.put(t.at), ...(t.along && { along: t.along.map(f.put) }), size: Math.max(11, round(t.size * f.scale)) });
  }
  parts.push(block(laid.title, heading, told, { sides, dyes, tell, width, faults }));
  return { part: group(parts), titles: words, frames: out, stops, title: laid.title, faults };
}

// The title piece: what the sheet is, then every sign on it.
function block([x, y, w, h], heading, told, { sides, dyes, tell, width, faults }) {
  const mid = x + w / 2, all = told.flatMap((p) => p.marks), used = Object.keys(sides).filter((id) => all.some((m) => m.side === id)), kinds = Object.keys(MARKS).filter((k) => MARKS[k].says && all.some((m) => m.kind === k)), cols = h < 620 ? 2 : 1, big = cols > 1 ? 30 : 44, step = cols > 1 ? 30 : 40;
  const lines = (text, size, kind) => { let n = 70, out; do out = labels.wrapped(text, n--); while (n > 8 && out.some((l) => width(l, size, kind) > w - 34)); return out; };
  // Set once to see how high it is, then again with the spare room shared out.
  const set = (gap, say) => {
    const parts = [];
    let v = y + 14 + gap;
    const flow = (text, size, kind) => { for (const l of lines(text, size, kind)) { v += size * 1.22; say(l, { at: [mid, v], size, kind }); } v += 4; };
    if (heading.name) flow(heading.name, Math.max(18, Math.min(30, ((w - 40) / width(heading.name, 10, "polity")) * 10)), "polity");
    if (heading.title) flow(heading.title, 14, "plain");
    if (heading.author) flow(heading.author, 12.5, "plain");
    v += 5 + gap / 2;
    parts.push(strokes([[[x + w * 0.2, v], [x + w * 0.8, v]]], 1), facet([[[mid - 5, v], [mid, v - 4], [mid + 5, v], [mid, v + 4]]], INK));
    v += 4 + gap / 2;
    for (const id of used) { v += 22; parts.push(dyes(id).fill([box(x + 24, v - 10, big, 11)])); say(sides[id].label, { at: [x + 34 + big + width(sides[id].label, 13, "plain") / 2, v], size: 13, kind: "plain" }); }
    v += 8 + gap / 2;
    kinds.forEach((kind, i) => {
      const a = x + 24 + (i % cols) * ((w - 34) / cols), b = v + (Math.floor(i / cols) + 0.55) * step, text = MARKS[kind].says;
      parts.push(MARKS[kind].draw(MARKS[kind].need > 1 ? [[a, b], [a + big, b]] : [[a + big / 2, b]], dyes(all.find((m) => m.kind === kind).side), cols > 1 ? 0.72 : 1, [a + big / 2, b + 60]));
      say(text, { at: [a + big + 12 + width(text, 12.5, "plain") / 2, b + 4], size: 12.5, kind: "plain" });
    });
    v += Math.ceil(kinds.length / cols) * step + gap / 2;
    if (heading.note) flow(heading.note, 12, "plain");
    return { parts, spare: y + h - 14 - v };
  };
  const { spare } = set(0, () => {}), { parts } = set(Math.max(0, spare) / 4, tell);
  if (spare < 0) faults.push(`The title piece is ${Math.round(-spare)} too tall. Shorten its words.`);
  const rule = (r, t) => { const b = box(x + r, y + r, w - 2 * r, h - 2 * r); return strokes([[...b, b[0], b[1]]], t); };
  return group(shape(box(x, y, w, h), "facet", PAPER), parts, rule(0, 2), rule(4.5, 0.7));
}

module.exports = { phases, MARKS };
