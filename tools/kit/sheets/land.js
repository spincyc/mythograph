// Builds a whole land sheet from its sources, drawn to standard 3 or 4.
//
//   const { landSheet, writeLand } = require("../../kit/sheets/land");
//   const built = landSheet("coldfire", "coldfire", {
//     ground: { coast, lakes, rivers, ridges, hills, forests, deserts, marshes },
//     roads: [{ id: "road-kale", through: ["jaggonath", "briand", "kale"] }],
//     at: { jaggonath: [312, 688], … },
//     story: { from: "bsr-damien/ganji", to: "bsr-damien/faraday", captions: { "bsr-damien/kale": "Battle on the roof" } },
//   });
//   writeLand("data/coldfire", built);
//
// The sources say what stands where, who went where and what happened. The layout says
// where it goes on the page. The ground comes from kit/terrain.js. The builder leads the
// roads and journeys over it, finds room for every name and caption, and reports what is
// still wrong in built.report.faults.
"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const base = require("../../../atlas/render/base");
const labels = require("../../../atlas/render/labels");
const terrain = require("../../../atlas/render/terrain");
const { buildSourceIndex, legNames, loadSourceGroup, loadSheetSource, placeTier, sheetBooks, tagSheet, tellNames } = require("../source");
const { writeJSON } = require("../write");
const K = require("../shapes");
const P = require("../paths");
const M = require("../map");
const T = require("../terrain");
const { network, road, drawn } = require("../route");

const { round, dist, times, group, offset, smooth } = K;
const PAPER = "#fbf2da", TINTS = ["#93302b", "#285884", "#2e6f54", "#a4601f", "#6f4a80", "#4d6470", "#8a7420", "#7c3f5a"];
// By night a journey is a light line on a dark bed, or the lamps would drown it.
const NIGHT = { trail: "#ff9f8c", ground: "#0b1730" };
const DATA = path.join(__dirname, "../../../data");
const list = (v) => v || [], two = (points) => points.map((p) => p.map(round));
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length)));
const figures = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
const runOf = (line) => { const run = [0]; line.slice(1).forEach((p, i) => run.push(run[i] + dist(line[i], p))); return run; };
// The part of a line between two lengths along it.
function stretch(line, from, to, run = runOf(line)) {
  const at = (s) => { const i = Math.max(1, run.findIndex((r) => r >= s)), t = (s - run[i - 1]) / (run[i] - run[i - 1] || 1); return P.lerp(line[i - 1], line[i], Math.max(0, Math.min(1, t))); };
  const a = Math.max(0, from), b = Math.min(run.at(-1), to);
  return b - a < 0.2 ? [] : [at(a), ...line.filter((_, i) => run[i] > a + 0.1 && run[i] < b - 0.1), at(b)];
}

const pale = (tint, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(tint.slice(i, i + 2), 16) * (1 - t) + parseInt(PAPER.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// ---- what the plate says, against the sources ----
const WORTH = new Map(["zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ").map((w, i) => [w, i]), "twenty thirty forty fifty sixty seventy eighty ninety".split(" ").map((w, i) => [w, 20 + i * 10])].flat());
const POWER = new Map([["dozen", 12], ["score", 20], ["hundred", 100], ["thousand", 1000], ["million", 1e6]]);
/** The numbers a text gives, in figures or in words: "7 million", "120,000", "a hundred and twenty thousand". */
function numbersIn(text) {
  const words = String(text ?? "").toLowerCase().replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(?:\.\d+)?|\p{L}+/gu) || [], out = new Set();
  const value = (w) => (/^\d/.test(w) ? Number(w) : WORTH.get(w)), some = (w) => w !== undefined && (value(w) !== undefined || POWER.has(w));
  for (let i = 0; i < words.length; i++) {
    if (!some(words[i])) continue;
    let whole = 0, part = 0; // the thousands so far, and what stands below them
    for (let first = i; i < words.length; i++) {
      const w = words[i], v = value(w), last = words[i - 1];
      if (POWER.has(w)) { const n = (part || 1) * POWER.get(w); if (POWER.get(w) < 1000) part = n; else { whole += n; part = 0; } }
      else if (w === "and") { if (!POWER.has(last) || !some(words[i + 1])) break; }
      // "forty two" is one number, "two three" and "3 1812" are two.
      else if (v === undefined || (i > first && !(POWER.has(last) || last === "and" || (WORTH.get(last) >= 20 && v < 10)))) break;
      else part += v;
    }
    out.add(whole + part);
    i--;
  }
  out.delete(1); // "the one who", "one night"
  return out;
}
// Any record of a group by its id, a visit included.
function recordOf(group, id) {
  for (const index of Object.values(group.byId)) if (index.get(id)) return index.get(id);
  return list(group.itineraries.itineraries).flatMap((it) => it.visits).find((v) => v.id === id);
}
const NOTHING = "words of which none is in it";
const NAME = /(?<![\p{L}’'-])\p{Lu}[\p{L}’'-]+/gu, stem = (w) => w.toLowerCase().replace(/[’']s?$/, "").replace(/(ing|ed|es|s)$/, "");
/**
 * What a few words on the plate say that their record does not: a number, a name, or
 * nothing in common with it at all. The record's own note has been judged against the
 * book, so words that keep to it can be trusted, and words that do not cannot.
 */
function untold(text, record, group) {
  const near = [...list(record.place_ids), ...list(record.entity_ids), ...list(record.people).map((p) => p.entity_id), record.place_id, record.theater_id].filter(Boolean).map((k) => recordOf(group, k)).filter(Boolean);
  const own = [record.name, record.title, record.label, record.note, record.calendar_date, ...list(record.aliases)].filter(Boolean).join(" . "), all = [own, ...near.flatMap((r) => [r.name, ...list(r.aliases)])].join(" . ");
  const known = numbersIn(all), stems = new Set((all.match(/\p{L}[\p{L}’'-]*/gu) || []).map(stem)), out = [];
  for (const n of numbersIn(text)) if (!known.has(n)) out.push(`the number ${figures(n)}`);
  // The first word has its capital from the sentence.
  for (const m of text.matchAll(NAME)) if (m.index > 0 && !stems.has(stem(m[0]))) out.push(`the name ${m[0]}`);
  if (!out.length && !(text.match(/\p{L}{4,}/gu) || []).some((w) => stems.has(stem(w)))) out.push(NOTHING);
  return out;
}
/**
 * The proof behind a text that the layout puts on the plate: { source: a record's id },
 * or { locator, refs } for a passage that no record holds. loose is for a caption, which may
 * use words that its note does not. Returns { fault } or { text, source, locator, refs, note }.
 */
function evidence(what, { text, source, locator, refs }, group, { place, loose = false } = {}) {
  if (source) {
    const r = recordOf(group, source);
    if (!r) return { fault: `${what} rests on "${source}", which the sources do not have.` };
    if (!r.locator || !list(r.refs).length) return { fault: `${what} rests on ${source}, which cites nothing.` };
    const at = [...list(r.place_ids), ...(r.place_id ? [r.place_id] : [])], says = text || r.name || r.label || r.title, found = untold(says, r, group), wrong = loose ? found.filter((w) => w !== NOTHING) : found;
    if (place && at.length && !at.includes(place)) return { fault: `${what} is drawn at ${recordOf(group, place)?.name || place}, but ${source} happens at ${at.map((p) => recordOf(group, p)?.name || p).join(" and ")}.` };
    if (wrong.length) return { fault: `${what} gives ${wrong.join(" and ")}, which ${source} does not.` };
    // A caption says in its own words what a note tells at length, so it need share none with it.
    return { text: says, source, locator: r.locator, refs: r.refs, ...(found.length && { note: `${what} shares no word with the note of ${source}. Check that the note says it.` }) };
  }
  if (!locator || !list(refs).length) return { fault: `${what} does not say where it comes from. Give it source, the id of an event, scene or visit, or a locator with refs.` };
  const lost = refs.filter((r) => !group.citations.sources[r]);
  if (lost.length) return { fault: `${what} cites ${lost.join(" and ")}, which the sources do not have.` };
  const bare = [...numbersIn(text)];
  if (bare.length) return { fault: `${what} gives the number ${figures(bare[0])} with a locator alone. Write the number into a record of the sources, and name that record as source.` };
  // A locator points at a page and says nothing. Some record of that passage has to tell of the same thing.
  const near = everyRecord(group).filter((r) => list(r.refs).some((k) => refs.includes(k))), told = near.find((r) => !untold(text, r, group).length);
  if (!told) return { fault: `${what} names a passage where the sources record nothing like it. Give it source, the id of the record that says so.` };
  return { text, source: told.id, locator, refs };
}
const everyRecord = (group) => [...Object.values(group.byId).flatMap((index) => [...index.values()]), ...list(group.itineraries.itineraries).flatMap((it) => it.visits)].filter((r) => r?.id);

// ---- the other words on the plate ----
const wordsIn = (text) => (text.match(/\p{L}[\p{L}’'-]*/gu) || []), plainStem = (w) => stem(w.replace(/^(?:l’|d’)/i, ""));
const LITTLE = new Set("the and for from with into onto over under upon near this that these those his her their its who whom whose day days way road here there above below beyond within".split(" "));
/**
 * The words of a title that the given records do not hold. A title names what a record
 * names, so every weighty word of it has to stand in one of them.
 */
function unnamed(title, records) {
  const held = new Set(records.flatMap((r) => wordsIn([r.name, r.title, r.label, r.kind, r.note, ...list(r.aliases)].filter(Boolean).join(" "))).map(plainStem));
  return wordsIn(title).filter((w) => w.length > 3 && !LITTLE.has(w.toLowerCase()) && !held.has(plainStem(w)));
}
/** A sentence about the scale. What it gives in numbers and names has to come from a record. */
function scaleFault(scale, group) {
  const text = typeof scale === "string" ? scale : scale?.label;
  if (!text) return null;
  if (scale.source) {
    const r = recordOf(group, scale.source);
    return r ? evidence(`The scale "${text}"`, { text, source: scale.source }, group, { loose: true }).fault || null : `The scale "${text}" rests on "${scale.source}", which the sources do not have.`;
  }
  const said = [...[...numbersIn(text)].map((n) => `the number ${figures(n)}`), ...[...text.matchAll(NAME)].filter((m) => m.index > 0).map((m) => `the name ${m[0]}`)];
  return said.length ? `The scale "${text}" gives ${said.join(" and ")} and no source. Write scale: { label, source }, with the id of the record that gives the measure, or say only how the distances were judged.` : null;
}
/** The key of the drawn journey names who walks it and in which book, and nobody else. */
function storyKeyFault(key, route, book, group) {
  if (!key) return null;
  const E = [...group.byId.entities.values()], walkers = new Set([route.entity_id, ...list(route.traveler_ids), ...list(route.visits).flatMap((v) => list(v.traveler_ids))].flat()), own = E.filter((e) => walkers.has(e.id));
  const held = new Set(wordsIn([route.name, route.note, book.title, ...own.flatMap((e) => [e.name, ...list(e.aliases)])].filter(Boolean).join(" ")).map(plainStem));
  const others = new Set(E.filter((e) => !walkers.has(e.id)).flatMap((e) => wordsIn(e.name)).filter((w) => /^\p{Lu}/u.test(w)).map(plainStem));
  // The first word has its capital from the sentence, unless it is somebody's name.
  const strange = [...key.matchAll(NAME)].filter((m) => !held.has(plainStem(m[0])) && (m.index > 0 || others.has(plainStem(m[0])))).map((m) => m[0]);
  return strange.length ? `The key "${key}" names ${strange.join(" and ")}, and the drawn journey is "${route.name}" in ${book.title}.` : null;
}
/** What a march counts, and what its columns are called, against the notes of the counts. */
function marchFaults(march, columns) {
  const out = [], said = (c) => c.visits.flatMap((v) => [v.label, v.note, v.count?.said, v.count?.why]).filter(Boolean).join(" . "), all = columns.map(said), stems = (t) => new Set(wordsIn(t).map(plainStem));
  if (march.unit && !wordsIn(march.unit).every((w) => stems(all.join(" . ")).has(plainStem(w)))) out.push(`The march counts "${march.unit}", and no note of a count speaks of them.`);
  // A name that fits another column better than its own has been given to the wrong one.
  columns.forEach((c, i) => {
    if (!c.name) return;
    const own = wordsIn(c.name).filter((w) => w.length > 2 && !LITTLE.has(w.toLowerCase())).map(plainStem), hits = all.map((t) => own.filter((w) => stems(t).has(w)).length), best = Math.max(...hits);
    if (best > hits[i]) out.push(`The column from ${c.visits[0].place} is called "${c.name}", which is what the notes say of the column from ${columns[hits.indexOf(best)].visits[0].place}.`);
  });
  return out;
}

// ---- the story on the plate ----
// One stretch of a journey: long dashes on land, short ones at sea, dots in the air, and
// a chevron now and then to say which way.
const DASH = { land: [9, 4.4, 3], sea: [4.6, 4.6, 2.8], river: [4.6, 4.6, 2.8], air: [2, 5.6, 2.4] };
function trail(legs, tint, ground = PAPER) {
  const under = [], dashes = [], heads = [];
  let since = 60;
  for (const { line, mode } of legs) {
    const [on, off, wide] = DASH[mode] || DASH.air, run = runOf(line), total = run.at(-1), n = Math.max(1, Math.round((total + off) / (on + off))), step = (total + off) / n;
    under.push(P.facet(K.ribbon(M.simplify(line, 0.5), wide + 2.6), ground, false));
    for (let i = 0; i < n; i++) {
      const piece = stretch(line, i * step, i * step + step - off, run);
      if (piece.length > 1) dashes.push(K.ribbon(M.simplify(piece, 0.35), wide));
    }
    since += total;
    if (total > 34 && since > 90) {
      const a = stretch(line, total * 0.5 - 4, total * 0.5 + 5, run), q = a.at(-1), l = dist(a[0], q) || 1, u = [(q[0] - a[0][0]) / l, (q[1] - a[0][1]) / l], on2 = (d, s) => [q[0] + u[0] * d - u[1] * s, q[1] + u[1] * d + u[0] * s];
      heads.push(P.facet([on2(5, 0), on2(-5, 5), on2(-2.6, 0), on2(-5, -5)], tint, false));
      since = 0;
    }
  }
  const lots = times(Math.ceil(dashes.length / 24), (i) => P.facet(P.joined(dashes.slice(i * 24, i * 24 + 24)), tint, false));
  return group(under, lots, heads);
}

// The counts of one column against the sources: each a number that a cited note gives, and
// none larger than the one before it unless its why says who joined.
function tally({ visits }, group, id, faults) {
  const out = [];
  let last;
  for (const v of visits) {
    if (v.count === undefined) continue;
    const { value, said, why, source } = v.count, r = source ? recordOf(group, source) : recordOf(group, v.id) || v, at = `The count at ${v.place}`;
    if (typeof value !== "number" || !(value > 0)) throw Error(`${id}: ${at.toLowerCase()} (${v.id}) is ${JSON.stringify(value)}. It must be a number above 0, such as 104000.`);
    if (!r) faults.push(`${at} rests on "${source}", which the sources do not have.`);
    else if (!r.locator || !list(r.refs).length) faults.push(`${at} rests on ${source || v.id}, which cites nothing.`);
    else {
      if (!numbersIn([r.name, r.title, r.label, r.note].filter(Boolean).join(" . ")).has(value)) faults.push(`${at} is ${figures(value)}, and the note of ${source || v.id} does not give that number. Write it into the note, where it is judged against the book, or leave the count out.`);
      for (const text of [said, why].filter(Boolean)) { const wrong = untold(text, r, group).filter((w) => w !== NOTHING); if (wrong.length) faults.push(`${at} says "${text}", with ${wrong.join(" and ")} that ${source || v.id} does not give.`); }
      out.push({ text: `${figures(value)} at ${v.place}`, source: source || v.id, locator: r.locator, refs: r.refs });
    }
    if (last && value > last.value && !why) faults.push(`The host grows from ${figures(last.value)} at ${last.place} to ${figures(value)} at ${v.place}. If the text says who joined it, give the count a why. If not, one of the two is wrong.`);
    last = { value, place: v.place };
  }
  return out;
}

/**
 * An army on the march, as a band whose width is its number. stops: [{ s, value }] along
 * the line, in order, each a number that the text gives. The band is solid at those points
 * and hatched between them, where nobody counted. k is units of width for one man.
 */
function column(line, stops, k, tint) {
  const run = runOf(line), total = run.at(-1), out = [];
  stops.slice(1).forEach((b, i) => { const a = stops[i], part = stretch(line, a.s, b.s, run); 
    if (part.length < 2) return;
    out.push(P.facet(K.ribbon(part, a.value * k, b.value * k), pale(tint, 0.5), false));
    // Ruled across at a slant, from one edge to the other.
    const long = b.s - a.s, wide = (s) => (a.value + ((b.value - a.value) * s) / long) * k, edge = (s, side) => { const p = P.along(part, s / long); return [p.at[0] - p.dir[1] * side * wide(s) * 0.5, p.at[1] + p.dir[0] * side * wide(s) * 0.5]; }, rules = [];
    for (let s = 3; s < long; s += 5.5) { const lean = Math.min(long - s, wide(s) * 0.55); rules.push([edge(s, -1), edge(s + lean, 1)]); }
    for (let i = 0; i < rules.length; i += 40) out.push(P.strokes(rules.slice(i, i + 40), 0.8, K.shade(tint, 0.8)));
  });
  stops.forEach(({ s, value }) => { const reach = Math.max(5, Math.min(13, value * k * 0.4)), part = stretch(line, s - (s < 1 ? 0 : reach), s + (s > total - 1 ? 0 : reach), run); if (part.length > 1) out.push(P.facet(K.ribbon(part, value * k), tint, false)); });
  // The edge is ruled once, down both sides.
  for (const sign of [1, -1]) {
    const edge = line.map((p, i) => { const s = run[i], j = Math.max(1, stops.findIndex((q) => q.s >= s)), a = stops[j - 1] || stops[0], b = stops[j] || stops.at(-1), t = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1))); return (sign * (a.value + (b.value - a.value) * t) * k) / 2; });
    const from = stops[0].s, to = stops.at(-1).s, rim = line.flatMap((p, i) => { if (run[i] < from - 0.1 || run[i] > to + 0.1) return []; const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = dist(a, b) || 1; return [[p[0] - ((b[1] - a[1]) / l) * edge[i], p[1] + ((b[0] - a[0]) / l) * edge[i]]]; });
    if (rim.length > 1) out.push(P.pen(rim, 0.8, { press: [1, 1], curved: false }));
  }
  return group(out);
}
// Where a stop lies along a line, and the line with its corners eased for a wide band.
const along = (line, p) => { const run = runOf(line); let best = 0; line.forEach((q, i) => { if (dist(q, p) < dist(line[best], p)) best = i; }); return run[best]; };
function eased(line, wide) {
  const even = [line[0]], run = runOf(line), n = Math.max(4, Math.round(run.at(-1) / 6)), reach = Math.max(1, Math.round(wide / 7));
  for (let i = 1; i <= n; i++) even.push(stretch(line, 0, (i / n) * run.at(-1), run).at(-1));
  return even.map((_, i) => { const w = Math.min(i, n - i, reach), some = even.slice(i - w, i + w + 1); return [some.reduce((s, p) => s + p[0], 0) / some.length, some.reduce((s, p) => s + p[1], 0) / some.length]; });
}

// ---- another scale, or another world ----
// A framed inset. ground: "void" is a night of stars, "sky" a bank of cloud, "dream" a
// slow whorl, or pass { coast, rivers, ridges, forests } in the sheet's own units to draw
// a piece of country larger than the map does.
function inset({ box: [x, y, w, h], ground = "void", seed = 5, parts }) {
  const { facet, pen, strokes } = P, rnd = K.dice(seed), frame = [x, y, x + w, y + h], cut = (points) => M.clip(points, frame), out = [P.shadow(K.box(x + 4, y + 5, w, h), false)];
  const field = (tint) => out.push(facet(K.box(x, y, w, h), tint, false));
  if (typeof ground === "string") {
    const shades = { void: ["#8f98b4", "#a3abc3", "#b7bfd2"], sky: ["#a9c3cf", "#bfd3d9", "#d8e3e0"], dream: ["#b59bb0", "#c7b2c2", "#d9c9d3"] }[ground];
    if (!shades) throw Error(`No inset ground called ${ground}: use void, sky or dream, or give its land`);
    field(shades[0]);
    for (const k of [1, 2]) out.push(facet(cut([[x, y + h], ...times(9, (i) => [x + (i * w) / 8, y + h * (0.34 * k + 0.06) + rnd(-0.07, 0.07) * h]), [x + w, y + h]]), shades[k], false));
    if (ground === "void") out.push(times(Math.round((w * h) / 700), () => { const p = [rnd(x + 7, x + w - 7), rnd(y + 7, y + h - 7)], r = rnd(0.7, 2.1); return facet(P.star(...p, r * 1.5, r * 0.5, 4), "#fdf8e6", false); }));
    if (ground === "sky") out.push(times(5, () => { const p = [rnd(x + 26, x + w - 26), rnd(y + 16, y + h - 12)]; return [pen(K.arc(...p, 15, 7, 180, 350, 7), 0.9), pen(K.arc(p[0] + 15, p[1] + 1, 10, 5, 200, 370, 6), 0.9)]; }));
    if (ground === "dream") out.push(times(4, (i) => { const r = (Math.min(w, h) / 2) * (0.3 + i * 0.2); return pen(times(15, (j) => { const a = 0.6 + i + j * 0.36; return [x + w / 2 + r * 1.35 * Math.cos(a) * (1 - j * 0.02), y + h / 2 + r * 0.8 * Math.sin(a)]; }), 0.9); }));
  } else {
    const keep = (points, tint) => { const c = cut(points); if (c.length > 2) out.push(facet(c, tint, false)); };
    field(ground.coast ? "#cddbd6" : "#efe2bd");
    for (const o of list(ground.coast)) { const c = smooth(o, 5, true); keep(c, "#efe2bd"); M.cut([...c, c[0]], frame).forEach((p) => out.push(pen(p, 1.4, { press: [1, 1], curved: false }))); }
    for (const c of list(ground.forests)) keep(smooth(c, 6, true), "#c3c795");
    for (const c of list(ground.lakes)) keep(smooth(c, 6, true), "#b5ccca");
    for (const r of list(ground.rivers)) M.cut(r, frame).forEach((p) => out.push(pen(p, 1.9, { tint: "#41697a", press: [0.5, 1], curved: false })));
    for (const r of list(ground.roads)) M.cut(smooth(r, 6), frame).forEach((p) => out.push(pen(p, 1.3, { tint: "#8a5a34", press: [1, 1], curved: false })));
    for (const r of list(ground.ridges)) smooth(r, 15).forEach(([a, b]) => { const k = rnd(0.75, 1.2); if (a > x + 12 && a < x + w - 12 && b > y + 18 && b < y + h - 6) out.push(facet([[a - 9 * k, b], [a, b - 13 * k], [a + 9 * k, b]], "#e2cfa3", false), facet([[a, b - 13 * k], [a + 9 * k, b], [a + 1, b]], "#a98d66", false), pen([[a - 9 * k, b], [a, b - 13 * k], [a + 9 * k, b]], 1.1, { press: [0.6, 0.6], curved: false })); });
  }
  if (parts) out.push(parts);
  // Its title stands on a strip of paper, clear of the ground.
  out.push(facet(K.box(x, y, w, 23), PAPER, false), pen([[x, y + 23], [x + w, y + 23]], 0.9, { press: [1, 1] }));
  const rule = (d, t) => pen([...K.box(x - d, y - d, w + 2 * d, h + 2 * d), [x - d, y - d]], t, { press: [1, 1], curved: false });
  out.push(rule(0, 0.7), rule(3.5, 1.9));
  return group(out);
}

// ---- finding room ----
const inBox = ([x, y], [l, t, w, h], pad = 0) => x > l - pad && x < l + w + pad && y > t - pad && y < t + h + pad;
const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

// The point on a caption that is nearest to its stop.
function nearest([x, y], boxes) {
  const b = [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...boxes.map((q) => q[k])));
  return [Math.max(b[0], Math.min(b[2], x)), Math.max(b[1], Math.min(b[3], y))];
}
function rooms(style, geom, markers, towns) {
  const taken = [], marks = geom.roadGeoms._ground, FRAME = [18, 18, 1382, 942];
  const cost = (boxes) => boxes.reduce((s, b) => {
    const out = b[0] < FRAME[0] || b[1] < FRAME[1] || b[2] > FRAME[2] || b[3] > FRAME[3] ? 3000 : 0;
    return s + out + labels.inkUnder(marks, b) + markers.reduce((t, m) => t + (over(b, m) ? 60 : 0), 0) + taken.reduce((t, m) => { const o = over(b, m); return t + (o ? 90 + o : 0); }, 0);
  }, 0);
  const bodies = (name, t) => labels.bodyOf(labels.setTitle(style, name, [...t.at, t.angle || 0, t.size, t.kind, t.along, t.wrap], 1));
  const keep = (boxes) => taken.push(...boxes);
  // The line from a stop to its caption should cross no other words.
  const tied = (stop, boxes) => {
    const to = nearest(stop, boxes), l = dist(stop, to);
    return times(Math.floor(l / 6), (i) => P.lerp(stop, to, ((i + 1) * 6) / (l + 6))).reduce((s, p) => s + (taken.some((b) => p[0] > b[0] && p[0] < b[2] && p[1] > b[1] && p[1] < b[3]) ? 26 : 0), 0);
  };
  // Ground beside a town is worth leaving to the town, and a caption nearer to another town than its own misleads.
  const best = (name, tries, { spare = [], stop } = {}) => {
    let win = null;
    const gap = (p, b) => Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[2]), Math.max(b[1] - p[1], 0, p[1] - b[3]));
    for (const t of tries) {
      const boxes = bodies(name, t), near = stop ? Math.min(...boxes.map((b) => gap(stop, b))) : 0;
      const c = cost(boxes) + (t.cost || 0) + boxes.reduce((s, b) => s + spare.reduce((q, m) => q + (over(b, m) ? 34 : 0), 0), 0) + (stop ? towns.reduce((s, m) => s + (dist(m, stop) > 2 && Math.min(...boxes.map((b) => gap(m, b))) < near + 3 ? 40 : 0), 0) + tied(stop, boxes) : 0);
      if (!win || c < win.c) win = { c, t, boxes };
    }
    keep(win.boxes);
    return { ...win.t, room: Math.round(win.c - (win.t.cost || 0)), boxes: win.boxes };
  };
  return { best, keep, taken };
}
// A title may move a little from the place given to it, but never far enough to name something else.
const about = (t, reach = 26) => [t, ...[0.34, 0.67, 1].flatMap((k) => times(12, (i) => { const a = (i * Math.PI) / 6; return { ...t, at: [round(t.at[0] + reach * 1.5 * k * Math.cos(a)), round(t.at[1] + reach * k * Math.sin(a))], cost: 5 + 14 * k }; }))];

/**
 * layout:
 *   ground     the land, from kit/terrain.js. It may also hold gorges for groundFaults(), and
 *              theaters, the ids of those it shows. A place of any other needs an inset
 *   at         { place_id: [x, y] or { at, kind, minZoom, size } }, or project: a projection
 *              of kit/map.js that places everything with real_geo, with nudge for the exceptions
 *   roads      [{ id or name, kind, through: [place ids and points], points, minZoom }]
 *   features   { feature_id: { at or along, size, kind, angle } or false }; along is a line
 *   regions    { region_id: [left, top, width, height] }; left out, they fit their places
 *   legs       { connection_id: { via, mode, off: [names of roads it does not take] } }, sparingly
 *   story      { from, to: visit ids, tint, captions: { visit_id: text or { text, at, wrap } } }
 *   march      { columns: [{ from, to: visit ids, name, tint, side }], counts, unit, widest }. counts is
 *              { visit id: { value, said, source, why } }. The note of the visit, or of the record in
 *              source, must give the number. why is the reason a host grows, such as a corps that joins it
 *   battles    [{ place or at, text, source }], arrows  [{ points, tint, text, source, at }]
 *              source is the id of an event, scene or visit. Without one, give locator and refs
 *   insets     [{ title, box, ground, parts, at: { place_id: [x, y] } }]
 *   block      { at, width, kind, name } the title piece; scale { width, label } or a sentence
 *   compass    { at, r, kind }, marks [{ kind, at, scale, flip }], scene [parts]
 *   relations  false to skip the check of bearings and distances in the sources
 */
function landSheet(groupOrId, sheetOrId, layout = {}) {
  const group_ = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group_, sheetOrId).sheet : sheetOrId;
  const id = layout.id || sheet.sheet_id, geo = group_.geography, faults = [], notes = [], src = buildSourceIndex(group_, sheet.sources || []);
  if (!layout.ground) throw Error(`${id}: the layout needs ground, the land from kit/terrain.js`);
  const { gorges, theaters, ...solid } = layout.ground, land = { coast: [], lakes: [], rivers: [], ridges: [], hills: [], forests: [], deserts: [], marshes: [], ...solid };
  faults.push(...T.groundFaults(land, { gorges }));
  const on = T.ground(land);
  // An id that the sources do not have would drop out of the drawing without a word.
  const ids = (what, keys, has) => { for (const k of keys) if (!has(k)) faults.push(`layout.${what} names "${k}", which the sources do not have.`); };
  for (const what of ["at", "nudge"]) ids(what, Object.keys(layout[what] || {}), (k) => group_.byId.places.get(k));
  for (const i of list(layout.insets)) ids(`insets, "${i.title}"`, Object.keys(i.at || {}), (k) => group_.byId.places.get(k));
  ids("features", Object.keys(layout.features || {}), (k) => group_.byId.named_features.get(k));
  ids("regions", Object.keys(layout.regions || {}), (k) => group_.byId.regions.get(k));
  ids("legs", Object.keys(layout.legs || {}), (k) => group_.byId.connections.get(k));
  ids("ground.theaters", list(theaters), (k) => group_.byId.theaters.get(k));

  // Places.
  const scoped = geo.places.filter((p) => !sheet.scope?.place_ids || sheet.scope.place_ids.includes(p.id)), byId = new Map(scoped.map((p) => [p.id, p]));
  const pinned = layout.project ? M.pins(layout.project, scoped, { nudge: layout.nudge }) : { at: {}, moved: [] };
  const insets = list(layout.insets), spot = {}, own = {}, away = new Map();
  for (const p of scoped) { const v = layout.at?.[p.id]; own[p.id] = Array.isArray(v) ? { at: v } : v || {}; spot[p.id] = own[p.id].at || pinned.at[p.id]; }
  for (const i of insets) for (const [pid, at] of Object.entries(i.at || {})) { if (!byId.has(pid)) throw Error(`${id}: the inset "${i.title}" holds ${pid}, which is not on the sheet`); spot[pid] = at; away.set(pid, i); }
  const missing = scoped.filter((p) => !spot[p.id]).map((p) => p.id);
  if (missing.length) throw Error(`${id}: the layout gives no place on the page for ${missing.join(", ")}`);
  for (const p of scoped) {
    const box = insets.find((i) => inBox(spot[p.id], i.box, 4));
    if (box && away.get(p.id) !== box) faults.push(`${p.name} stands inside the inset "${box.title}" but belongs to the map.`);
    if (away.has(p.id) && !box) faults.push(`${p.name} belongs to the inset "${away.get(p.id).title}" but stands outside it.`);
    // An orbit, a hell or a dream is nowhere on this ground, and a town of another world is not either.
    if (!away.has(p.id) && placeTier(sheet, p.id) !== "title" && (ELSEWHERE.has(p.kind) || (theaters && !theaters.includes(p.theater_id)))) faults.push(`${p.name} is ${ELSEWHERE.has(p.kind) ? `a place of the kind "${p.kind}"` : `in ${group_.byId.theaters.get(p.theater_id)?.name || p.theater_id}`} and stands on the ground of this map. Give it an inset with ground of its own.`);
  }
  const realms = new Set(scoped.map((p) => p.theater_id));
  if (!theaters && realms.size > 1) faults.push(`The sheet holds places of ${realms.size} theaters: ${[...realms].join(", ")}. Say in ground.theaters which of them this ground shows. The others need insets.`);
  if (pinned.moved.length) notes.push(...pinned.moved.map((m) => `${m.name} is moved ${m.by} ${m.units} from its true place.`));
  if (layout.relations !== false) faults.push(...M.contradictions(list(layout.relations || (geo.bearings || []).filter((b) => (b.bearing || b.distance) && !["disputed", "false-belief"].includes(b.certainty))), spot, { notes, names: Object.fromEntries(geo.places.map((p) => [p.id, p.name])) }));

  // Roads, then the journeys that use them.
  const point = (v) => { if (Array.isArray(v)) return v; if (!spot[v]) throw Error(`${id}: a road goes through ${v}, which is not on the sheet`); return spot[v]; };
  const roads = list(layout.roads).map((r, i) => {
    const said = r.id && list(geo.named_roads).find((n) => n.id === r.id), kind = r.kind || said?.kind || "road";
    if (r.id && !said) throw Error(`${id}: the sources have no road called ${r.id}`);
    return clean({ name: r.name || said?.name, kind, points: r.points || road(r.through.map(point), { on, kind, seed: r.seed ?? i + 2 }), minZoom: r.minZoom });
  });
  const net = network({ on, roads, rivers: land.rivers });
  const reads = sheetBooks(group_, sheet.sheet_id), legs = [], line = new Map();
  const passages = geo.connections.filter((c) => byId.has(c.from_id) && byId.has(c.to_id) && (!sheet.scope?.connection_ids || sheet.scope.connection_ids.includes(c.id))).map((c, i) => {
    const mine = layout.legs?.[c.id] || {}, ends = { from: c.from || byId.get(c.from_id).name, to: c.to || byId.get(c.to_id).name }, walkers = c.traveler_ids?.length ? legNames(reads, c) : [];
    const jump = c.break || (away.get(c.from_id) !== away.get(c.to_id) ? `The story passes between the map and the inset “${(away.get(c.from_id) || away.get(c.to_id)).title}”.` : null);
    if (jump) return clean({ ...ends, directed: c.directed || Boolean(c.break) || undefined, break: jump, names: walkers });
    const from = spot[c.from_id], to = spot[c.to_id], mode = mine.mode || c.mode, inside = away.has(c.from_id);
    const via = mine.via && mine.exact ? mine.via : inside ? net.way(from, to, "air", { seed: i }) : net.way(from, to, mode, { via: mine.via, seed: i });
    const safe = via.length ? via : [two([P.lerp(from, to, 0.5)])[0]];
    if (!inside) legs.push({ id: `${ends.from} to ${ends.to}`, from, to, mode, via: safe, off: mine.off });
    const pts = drawn(from, safe, to);
    line.set(ends.from + "\n" + ends.to, { line: pts, mode });
    if (!c.directed) line.set(ends.to + "\n" + ends.from, { line: pts.slice().reverse(), mode });
    return clean({ ...ends, directed: c.directed || undefined, mode, names: walkers, via: safe });
  });
  const wrongLegs = net.faults(legs);
  faults.push(...wrongLegs.map((f) => f.text));

  // The books as the reader opens them.
  const books = {}, used = new Set();
  let hue = 0;
  reads.forEach((bk, n) => {
    const own = buildSourceIndex(group_), routes = bk.routes.map((r) => {
      const visits = r.visits.map((v) => clean({ id: v.id, place: v.place, label: v.label, locator: v.locator, note: v.note, refs: own.refs(list(v.refs)), links: v.links }));
      return clean({ name: r.name, major: r.major || undefined, tint: layout.tints?.[r.itinerary_id] || layout.tints?.[r.key] || TINTS[hue++ % TINTS.length], time: r.time, note: r.note, refs: own.refs(list(r.refs)), stops: visits.map((v) => v.place), visits });
    }).filter((r) => list(r.stops).length > 1);
    if (routes.length) books[bk.file || `book-${String(n + 1).padStart(2, "0")}.json`] = clean({ title: bk.title, unit: bk.unit || "book", series: bk.series, limits: bk.limits, sources: own.list, routes });
    routes.forEach((r) => r.stops.forEach((s) => used.add(s)));
  });
  const walks = reads.flatMap((b) => b.routes), walkOf = (visit) => { for (const r of walks) { const at = r.visits.findIndex((v) => v.id === visit); if (at >= 0) return { r, at, v: r.visits[at] }; } throw Error(`${id}: no journey on this sheet has a visit called ${visit}`); };
  const between = (from, to) => { const a = walkOf(from), b = walkOf(to); if (a.r !== b.r || b.at <= a.at) throw Error(`${id}: ${to} does not follow ${from} on one journey`); return a.r.visits.slice(a.at, b.at + 1); };
  const wayOf = (visits) => visits.slice(1).map((v, i) => ({ ...line.get(visits[i].place + "\n" + v.place), to: v })).filter((l) => l.line);

  // What is drawn on the ground, from the bottom up.
  const scene = [...list(layout.scene)], titles = {}, marks = [], solidBoxes = [], tell = (name, t) => { if (titles[name]) throw Error(`${id}: two titles read "${name}"`); titles[name] = t; };
  const story = layout.story || {}, march = layout.march;
  if (layout.story) faults.push("Base maps are reference-only and may not bake layout.story paths or story captions onto the plate; supply character routes dynamically through books and passages.");
  // Every word on the plate that the sheet's own records do not carry has to say where it comes from.
  const proofs = [], behind = {}, prove = (what, a, place, loose) => {
    const { fault, note, ...proof } = evidence(what, a, group_, { place, loose });
    if (fault) faults.push(fault); else proofs.push(proof);
    if (note) notes.push(note);
    if (!fault && proof.source) behind[proof.text] = proof.source;
    return clean({ ...a, text: proof.text || a.text });
  };
  const scaled = scaleFault(layout.scale, group_);
  if (scaled) faults.push(scaled);
  for (const i of insets) {
    // An inset may be named for what happens at its places, or for the region they lie in.
    const about = (k) => { const p = byId.get(k), t = group_.byId.theaters.get(p?.theater_id) || {}; return [p, { name: t.name, note: [t.note, t.scale_clues, t.lighting_and_atmosphere].filter(Boolean).join(" ") }, ...everyRecord(group_).filter((r) => r.place_id === k || list(r.place_ids).includes(k))]; };
    const own = i.source ? [recordOf(group_, i.source)].filter(Boolean) : Object.keys(i.at || {}).flatMap(about).filter(Boolean), held = own.length ? own : [...scoped, ...list(geo.named_features), ...list(geo.named_roads)].map((r) => ({ name: r.name, aliases: r.aliases })), lost = unnamed(i.title, held);
    if (lost.length) faults.push(`The inset "${i.title}" speaks of ${lost.join(" and ")}, which ${own.length ? "the sources do not tell of its places" : "no name on the sheet holds"}. Name what the inset shows, or give it source, the id of the record that says so.`);
  }
  const battles = list(layout.battles).map((b) => { if (b.place && !spot[b.place]) throw Error(`${id}: a battle is set at ${b.place}, which is not on the sheet`); return prove(`The battle ${b.text ? `"${b.text}"` : `at ${b.place || b.at}`}`, b, b.place); });
  const sweeps = list(layout.arrows).map((a) => prove(`The arrow ${a.text ? `"${a.text}"` : `from ${a.points[0]}`}`, a));
  if (!march && (battles.length || sweeps.length)) {
    faults.push("Base reference maps cannot bake layout.battles or layout.arrows onto the plate; reserve them for a march or phases sheet.");
  }
  const arrows = sweeps.map((a) => { const shape = K.arrow(a.points, { tail: 4, neck: 8, head: 19, length: 20, ...a.size }), part = group(P.facet(shape, a.tint || TINTS[1], false), P.pen([...shape, shape[0]], 0.9, { press: [1, 1], curved: false })); marks.push(smooth(a.points, 8)); return part; });
  let widest = 0, perMan = 0;
  const counts = [];
  if (march) {
    if (!layout.scale) faults.push("The march does not say how its stages are spaced. Give a scale, or a sentence that says they are not to scale.");
    const columns = march.columns.map((c, n) => ({ ...c, tint: c.tint || TINTS[n], visits: between(c.from, c.to).map((v) => clean({ ...v, count: march.counts?.[v.id] ?? v.count })) }));
    for (const k of Object.keys(march.counts || {})) if (!columns.some((c) => c.visits.some((v) => v.id === k))) faults.push(`march.counts names "${k}", which is no visit of the columns.`);
    if (new Set(columns.map((c) => c.tint)).size > 1) for (const c of columns) if (!c.name) faults.push(`The column from ${c.from} has a colour of its own and no name for the key.`);
    for (const c of columns) { const told = tally(c, group_, id, faults); proofs.push(...told); }
    faults.push(...marchFaults(march, columns));
    widest = Math.max(...columns.flatMap((c) => c.visits.map((v) => v.count?.value || 0)));
    // One scale for every column on the sheet.
    perMan = (march.widest || 44) / widest;
    columns.forEach((c) => {
      const parts = wayOf(c.visits), whole = parts.flatMap((l, i) => (i ? l.line.slice(1) : l.line)), soft = offset(eased(whole, widest * perMan * 0.5), c.side || 0), run = runOf(soft).at(-1);
      let last = 0;
      const stops = c.visits.filter((v) => v.count).map((v) => { const p = spot[byName(v.place)], s = v === c.visits[0] ? 0 : v === c.visits.at(-1) ? run : Math.max(last, along(soft, p)); last = s; return { s, value: v.count.value, v }; });
      if (stops.length < 5) faults.push(`The column from ${c.visits[0].place} has ${stops.length} counts from the text. A march needs at least 5; draw it as a journey.`);
      if (stops.length > 1) {
        scene.push(column(soft, stops, perMan, c.tint));
        stops.forEach((q) => { const p = stretch(soft, 0, Math.max(0.3, q.s)).at(-1) || soft[0]; counts.push({ ...q, p, wide: q.value * perMan }); });
        for (const sign of [-1, 0, 1]) marks.push(offset(soft, (sign * widest * perMan) / 4));
      }
    });
  }
  scene.push(...arrows);
  const stretchOf = story.from ? between(story.from, story.to) : [];
  if (stretchOf.length && !march) {
    faults.push("Base reference maps cannot bake layout.story paths onto the plate; let the reader add character paths dynamically.");
  }
  if (stretchOf.length) { const { r } = walkOf(story.from), wrong = storyKeyFault(story.key, r, reads.find((b) => b.routes.includes(r)), group_); if (wrong) faults.push(wrong); }
  if (stretchOf.length) { const parts = wayOf(stretchOf); scene.push(trail(parts, story.tint || (layout.night ? NIGHT.trail : TINTS[0]), layout.night ? NIGHT.ground : PAPER)); parts.forEach((l) => marks.push(l.line)); }
  for (const i of insets) { scene.push(inset(i)); solidBoxes.push(i.box); }
  for (const b of battles) scene.push(M.swords(...(b.at || spot[b.place]), b.size || 8, b.tint));
  for (const m of list(layout.marks)) { scene.push(M.seaMark(m.kind, ...m.at, m)); const k = m.scale || 1; solidBoxes.push([m.at[0] - 38 * k, m.at[1] - 40 * k, 80 * k, 48 * k]); }
  function byName(name) { return scoped.find((p) => p.name === name).id; }

  // The title piece, with the scale and the keys that the plate needs.
  const piece = titleBlock(layout, sheet, { story: stretchOf.length ? story : null, march: march && { ...march, columns: march.columns.map((c, n) => ({ ...c, tint: c.tint || TINTS[n] })), perMan, widest } });
  if (piece) { scene.push(piece.part); solidBoxes.push(piece.box); for (const [k, t] of piece.titles) tell(k, t); }
  for (const [x, y, w, h] of [...insets.map((i) => i.box), ...(piece ? [piece.box] : [])]) if (marks.some((l) => l.some((p) => p[0] > x && p[0] < x + w && p[1] > y && p[1] < y + h))) faults.push(`The panel at ${round(x)}, ${round(y)} covers part of the story. Move it to empty ground.`);
  if (layout.compass) { const { at, r = 34, ...how } = layout.compass; scene.push(M.rose(...at, r, how)); tell("N", { at: M.north(...at, r), size: 13, kind: "polity" }); solidBoxes.push([at[0] - r, at[1] - r - 16, 2 * r, 2 * r + 16]); }

  // Names. First what is fixed, then what may move a little, then the captions, then the towns.
  const settlements = {}, estimates = {}, details = {};
  for (const p of scoped) {
    const o = own[p.id], tier = o.tier || placeTier(sheet, p.id) || "settlement";
    // A place in an inset is named there, whatever its tier on the map.
    if (tier === "estimate" && away.has(p.id)) settlements[p.name] = { at: spot[p.id], offset: [9, 4], kind: "landmark" };
    else if (tier === "detail") details[p.name] = [...spot[p.id], o.minZoom ?? 1.8, o.kind || (["town", "village", "fort", "ruin", "port", "bridge", "pass", "landmark", "station", "battlefield"].includes(p.kind) ? p.kind : "landmark")];
    else if (tier === "estimate") estimates[p.name] = o.minZoom ? { at: spot[p.id], minZoom: o.minZoom } : spot[p.id];
    else if (tier === "settlement") settlements[p.name] = clean({ at: spot[p.id], offset: [o.kind === "illustrated" ? 28 : 9, 4], major: p.major || undefined, minZoom: o.minZoom, kind: o.kind || (SETTLEMENT.has(p.kind) ? p.kind : "landmark") });
  }
  const { geometry } = require("../../../engine/geography"), style = require("../../../engine/styles").loadStyles().land.parchment;
  const geom = terrain.prepare({ land: { ...land, roads: roads.map((r) => ({ ...r })), blocks: [] }, geography: { standard: layout.standard ?? 3, symbolScale: layout.symbolScale } }, { maxLod: 0 });
  const there = (pts) => [...pts, ...pts.slice(1, -1).reverse()], ink = geom.roadGeoms._ground;
  ink.marks = base.buildEdgeIndex(marks.map(there), 32);
  const rest = Object.values(settlements).filter((s) => !(s.minZoom > 1)), markers = rest.map(({ at: [x, y], major }) => [x - (major ? 7 : 5), y - (major ? 13 : 5), x + (major ? 7 : 5), y + 5]);
  const room = rooms(style, geom, markers, rest.map((s) => s.at));
  const spare = Object.entries(settlements).filter(([, s]) => !(s.minZoom > 1)).map(([name, { at: [x, y], major }]) => [x + 8, y - 8, x + 10 + labels.typeWidth(name, major ? 14.8 : 12.2), y + 6]);
  room.keep(solidBoxes.map(([x, y, w, h]) => [x - 3, y - 3, x + w + 3, y + h + 3]));
  for (const f of list(geo.named_features)) {
    const t = layout.features?.[f.id];
    if (t === false || (!t && !scoped.some((p) => p.theater_id === f.theater_id))) continue;
    if (!t) { notes.push(`${f.name} has no title on the plate.`); continue; }
    const set = { size: 13, kind: f.kind, ...t };
    set.at ||= set.along[Math.floor(set.along.length / 2)];
    const { room: tight, boxes, cost, ...won } = room.best(f.name, set.fixed ? [set] : set.along ? [0, -6, 6, -12, 12, -18, 18].map((d) => ({ ...set, along: two(offset(set.along, d)), cost: Math.abs(d) })) : about(set));
    delete won.fixed;
    if (tight > 150 && !set.along) faults.push(`${f.name} has no clear room at ${set.at}.`);
    const [fx, fy] = won.at || set.at, wet = !on.dry(fx, fy), near = scoped.filter((p) => !away.has(p.id)).map((p) => ({ p, d: dist(spot[p.id], [fx, fy]) })).sort((a, b) => a.d - b.d), mine = near.find((n) => n.p.theater_id === f.theater_id);
    if (WATERS.has(f.kind) && (land.coast.length || land.lakes.length) && !wet) faults.push(`${f.name} is a ${f.kind}, and its title stands on land at ${round(fx)}, ${round(fy)}.`);
    // Two seas may change places without either running aground. The places of its own region say where it lies.
    else if (mine && near[0].p.theater_id !== f.theater_id && mine.d > 90 && mine.d > 2 * near[0].d) faults.push(`${f.name} belongs to ${group_.byId.theaters.get(f.theater_id)?.name || f.theater_id}, and its title stands beside ${near[0].p.name}, ${Math.round(mine.d)} units from the nearest place of its own.`);
    tell(f.name, won);
  }
  for (const c of counts) {
    const text = `${figures(c.value)} ${c.v.count.said || "at " + c.v.place}${c.v.count.why ? `, ${c.v.count.why}` : ""}`, r = c.wide / 2 + 14;
    // One column may begin with the count that ended the last.
    if (titles[text]) continue;
    behind[text] = c.v.count.source || c.v.id;
    const { room: tight, boxes, cost, ...won } = room.best(text, [15, 22].flatMap((wrap) => [r, r + 16, r + 34].flatMap((far) => times(12, (i) => { const a = (i * Math.PI) / 6; return { at: [round(c.p[0] + (far + 26 * Math.abs(Math.cos(a))) * Math.cos(a)), round(c.p[1] + far * Math.sin(a))], size: 13.5, kind: "plain", wrap, cost: (far - r) * 1.2 }; }))));
    tell(text, won);
  }
  const captions = Object.entries(story.captions || {});
  if (stretchOf.length && (captions.length < 4 || captions.length > 7)) faults.push(`The story has ${captions.length} captions. Give it 4 to 7, at its turning points.`);
  captions.forEach(([visit, said]) => {
    const c = typeof said === "string" ? { text: said } : said, { v } = walkOf(visit), stop = spot[byName(v.place)], text = c.text || v.label, sizes = { size: c.size || 13, kind: "warning" };
    if (!stretchOf.includes(v)) faults.push(`The caption "${text}" is not on the stretch that is drawn.`);
    prove(`The caption "${text}"`, { text, source: c.source || visit }, undefined, true);
    const tries = c.at ? about({ ...sizes, at: c.at, wrap: c.wrap || 20 }, 12) : (c.wrap ? [c.wrap] : [17, 23]).flatMap((wrap) => [40, 58, 80, 106].flatMap((far) => times(16, (i) => { const a = (i * Math.PI) / 8; return { ...sizes, wrap, at: [round(stop[0] + (far + 22 * Math.abs(Math.cos(a))) * Math.cos(a)), round(stop[1] + far * Math.sin(a))], cost: far * 0.75 }; })));
    const { room: tight, boxes, cost, ...won } = room.best(text, tries, { spare, stop });
    if (tight > 190) faults.push(`The caption "${text}" has no clear room.`);
    tell(text, won);
    // A thin line ties it to the place.
    const to = nearest(stop, boxes), l = dist(stop, to);
    if (l > 16) { const a = P.lerp(stop, to, 7 / l), z = P.lerp(stop, to, 1 - 2 / l); scene.push(P.pen([a, z], 1.1, { tint: story.tint || (layout.night ? NIGHT.trail : TINTS[0]), press: [1, 0.7], curved: false })); marks.push([a, P.lerp(a, z, 0.5), z]); }
  });
  for (const b of battles) if (b.text) { const p = b.at || spot[b.place], { room: tight, boxes, cost, ...won } = room.best(b.text, [14, 22].flatMap((wrap) => [22, 34, 50].flatMap((far) => times(12, (i) => { const a = (i * Math.PI) / 6; return { at: [round(p[0] + (far + 28 * Math.abs(Math.cos(a))) * Math.cos(a)), round(p[1] + far * Math.sin(a))], size: 12.5, kind: "warning", wrap, cost: far }; })))); tell(b.text, won); }
  for (const a of sweeps) if (a.text) { const { room: tight, boxes, cost, ...won } = room.best(a.text, about({ at: a.at || a.points[Math.floor(a.points.length / 2)], size: 12.5, kind: "range", wrap: a.wrap || 18 }, 30)); tell(a.text, won); }
  for (const i of insets) tell(i.title, { at: [round(i.box[0] + i.box[2] / 2), round(i.box[1] + 16.5)], size: i.size || 13, kind: "polity" });

  // The towns take what is left. The solver runs once here, with all it needs to avoid, and its choice is kept.
  ink.marks = base.buildEdgeIndex(marks.map(there), 32);
  const geography = clean({ chart: "land", allEstimated: sheet.all_estimated || undefined, climate: layout.climate || "north", symbolScale: layout.symbolScale, forestDensity: layout.forestDensity, boundaries: layout.boundaries, night: layout.night, polar: layout.polar, march: march ? true : undefined, note: [sheet.note, ...list(layout.notes)].filter(Boolean).join(" "), sources: src.list });
  const spec = { standard: layout.standard ?? 3, geography, land: { ...land, roads }, places: { settlements, estimates, details, titles: Object.fromEntries(Object.entries(titles).map(([k, t]) => [k, clean(t)])), regions: regionBoxes(geo, layout, byId, spot, away) } };
  ink.blocks = solidBoxes.map(([x, y, w, h]) => [x, y, x + w, y + h]);
  const laid = labels.layout(style, { ...geometry(spec, id).places }, undefined, 1, { roads: geom.roadGeoms, peaks: geom.peaks, trees: geom.trees, far: true, passes: 8 });
  for (const s of laid.settlements) {
    if (s.label) settlements[s.name].offset = [round(s.label.ox), round(s.label.oy)];
    if (!s.label || s.cost > 230) faults.push(`${s.name} has no clear room for its name.`);
  }
  if (roads.length) spec.land.roads = roads;
  Object.assign(geography, group(scene));
  if (!geography.lines.length) delete geography.lines;
  geography.structures = geography.structures.map((s) => ({ ...s, points: two(s.points) })).filter((s) => s.points.length > 2);
  const shore = laid.settlements.filter((s) => s.label && labels.inkUnder({ shore: ink.shore }, s.label.lb) > 20).map((s) => s.name);
  const bends = land.rivers.map((r) => { const flat = dist(r[0], r.at(-1)); return flat > 60 ? r.slice(1).reduce((s, p, i) => s + dist(r[i], p), 0) / flat : 0; }).filter(Boolean).sort((a, b) => a - b);

  const map = clean({ version: 1, standard: layout.standard ?? 3, id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, kind: sheet.kind, former: sheet.former, lead: sheet.lead || undefined, layout: "dense", preview: layout.preview, geography: "geography.json", land: "land.json", places: "places.json", passages: "passages.json", books: Object.keys(books) });
  const built = { map, geography, land: Object.fromEntries(Object.entries(spec.land).filter(([, v]) => v.length)), places: Object.fromEntries(Object.entries(spec.places).filter(([, v]) => v && Object.keys(v).length)), passages, books };
  tagSheet(group_, sheet.sheet_id, { geography, places: built.places, books: Object.values(books) });
  vouch(built.places, behind);
  if (group_.sheets[sheet.sheet_id]) tellNames(group_, sheet.sheet_id, built.places, Object.values(books));
  return { ...built, report: { faults, notes, proofs, told: toldBeside(proofs, group_), moved: pinned.moved, numbers: { captions: captions.length, legs: legs.length, wrongLegs: wrongLegs.length, names: laid.settlements.length, onShore: shore, riverBend: bends.length ? +bends[Math.floor(bends.length / 2)].toFixed(2) : null } } };
}
// The record behind each printed text goes with the sheet, so that the review can ask it
// again and the judge can read what it says.
function vouch(places, behind) {
  const own = Object.entries(behind).filter(([text]) => places.titles?.[text]);
  if (own.length) places.ids = { ...places.ids, ...Object.fromEntries(own) };
}
// Each printed text beside the words of its source, for whoever has to say whether they agree.
const toldBeside = (proofs, group) => proofs.map(({ text, source, locator }) => { const r = source && recordOf(group, source); return clean({ text, says: r?.note || r?.name || r?.title, source, locator }); });
const WATERS = new Set(["sea", "ocean", "strait", "bay", "gulf", "lake"]);
const ELSEWHERE = new Set(["orbit", "orbital", "planet", "world", "metaphysical", "dream", "afterlife", "portal-realm", "astral-road", "void"]);
const SETTLEMENT = new Set(["capital", "city", "fortress", "port", "ruin", "temple", "camp", "pass", "battlefield", "landmark", "cross", "illustrated"]);

function regionBoxes(geo, layout, byId, spot, away) {
  const out = {};
  for (const r of list(geo.regions)) {
    const given = layout.regions?.[r.id], here = list(r.place_ids).filter((p) => byId.has(p) && !away.has(p)).map((p) => spot[p]);
    if (given === false || (!given && !here.length)) continue;
    const xs = here.map((p) => p[0]), ys = here.map((p) => p[1]), pad = 44, x0 = Math.max(14, Math.min(...xs) - pad), y0 = Math.max(14, Math.min(...ys) - pad);
    out[r.name] = given || [round(x0), round(y0), round(Math.min(1386, Math.max(...xs) + pad) - x0), round(Math.min(946, Math.max(...ys) + pad) - y0)];
  }
  return out;
}

// The title piece: who and what, then the scale, then a line for each thing the plate uses.
function titleBlock(layout, sheet, { story, march }) {
  const b = layout.block;
  if (!b) return null;
  const { at: [x, y], width: w = 250, kind = "plate", small = 11.5 } = b, parts = [], titles = [], mid = x + w / 2, put = (text, dy, size, type) => titles.push([text, { at: [round(mid), round(dy)], size, kind: type }]);
  // Titles are set about their middle; a key reads better from its left edge.
  const beside = (left, text, size) => round(left + labels.typeWidth(text, size) / 2);
  let h = 14;
  // A long name is set in two lines and not in small type.
  const whole = (w - 40) / (sheet.name.length * 0.8), lines = b.size || whole >= 15 ? [sheet.name] : labels.wrapped(sheet.name, Math.ceil(sheet.name.length * 0.56));
  const big = b.size || Math.min(34, (w - 40) / (Math.max(...lines.map((t) => t.length)) * 0.8));
  for (const t of lines) { h += big * (t === lines[0] ? 0.92 : 1.12); put(t, y + h - big * 0.12, big, "polity"); }
  if (sheet.title && sheet.title !== sheet.name) { h += 19; put(sheet.title, y + h, 14, "plain"); }
  if (sheet.author) { h += 17; put(sheet.author, y + h, 12, "plain"); }
  h += 9;
  if (layout.scale?.width) {
    const { width: s, label } = layout.scale, x0 = mid - s / 2;
    h += 9; parts.push(M.bar(x0, y + h, s)); h += 5 + 14;
    put(label, y + h, 11.5, "plain"); h += 6;
  } else if (typeof layout.scale === "string") for (const t of labels.wrapped(layout.scale, Math.floor(((w - 24) / 5.4) * (11.5 / small)))) { h += small + 2.5; put(t, y + h, small, "plain"); }
  if (march) {
    // The samples are drawn at the same scale as the band.
    const steps = [march.widest, march.widest / 4].map((n) => { const p = 10 ** Math.floor(Math.log10(n)); return Math.floor(n / p) * p; });
    const tints = march.columns.filter((c, i, all) => all.findIndex((o) => o.tint === c.tint) === i);
    if (tints.length > 1) for (const c of tints.filter((k) => k.name)) { h += 17; parts.push(P.facet(K.box(x + 20, y + h - 9, 40, 9), pale(c.tint, 0.5), false), P.strokes(times(7, (i) => [[x + 21 + i * 5.6, y + h], [x + 26 + i * 5.6, y + h - 9]]), 0.8, K.shade(c.tint, 0.8)), P.facet(K.box(x + 20, y + h - 9, 10, 9), c.tint, false)); titles.push([c.name, { at: [beside(x + 70, c.name, 12), round(y + h)], size: 12, kind: "plain" }]); }
    for (const n of steps) { const t = n * march.perMan; h += Math.max(16, t + 5); parts.push(P.facet(K.box(x + 20, y + h - t, 40, t), march.columns[0].tint, false)); titles.push([`${figures(n)} ${march.unit || "men"}`, { at: [beside(x + 70, `${figures(n)} ${march.unit || "men"}`, 12), round(y + h - t / 2 + 4)], size: 12, kind: "plain" }]); }
    for (const t of labels.wrapped("Solid where the text gives a number, hatched between", Math.floor((w - 24) / 5.4))) { h += 15; put(t, y + h, 11.5, "plain"); }
  }
  if (story?.key) {
    const words = labels.wrapped(story.key, Math.floor((w - 76) / 5.6));
    h += 7; parts.push(trail([{ line: [[x + 18, y + h + words.length * 7], [x + 50, y + h + words.length * 7]], mode: "land" }], story.tint || TINTS[0]));
    for (const t of words) { h += 14; titles.push([t, { at: [beside(x + 58, t, 11.5), round(y + h)], size: 11.5, kind: "warning" }]); }
  }
  h += 13;
  if (y + h > 952) throw Error(`the title piece "${sheet.name}" is ${Math.round(h)} high and runs off the sheet; move block.at up by ${Math.ceil(y + h - 948)}`);
  return { part: group(kind === "open" ? [] : M.plaque(x, y, w, h, { kind }), parts), titles, box: [x, y, w, h] };
}

/**
 * Writes a sheet only when nothing on it must be fixed: neither what the builder found
 * nor what tools/review.js finds on the finished plate. put(dir) writes the files. The
 * review reads them from a folder of their own, so a sheet that fails leaves no trace.
 * draft writes it all the same, to be looked at while it is being drawn, but never in data/.
 */
function proved(dir, { id, faults = [] }, put, { draft = false } = {}) {
  const { compile } = require("../../data"), { review } = require("../../review"), room = fs.mkdtempSync(path.join(os.tmpdir(), "sheet-"));
  let wrong = [...faults];
  try {
    const spec = put(room), [world] = compile({ ids: [], spec, reliefTier: "none" }).worlds;
    wrong.push(...review(world, { full: true }).filter((f) => f.level === "must").map((f) => `${f.kind}: ${f.what}. ${f.fix}`));
  } catch (e) {
    if (!wrong.length) throw e;
    wrong.push(e.message); // a sheet with faults may be too broken to draw
  } finally { fs.rmSync(room, { recursive: true, force: true }); }
  if (wrong.length && draft && path.resolve(dir).startsWith(DATA + path.sep)) throw Error(`${id}: a draft does not go into data/`);
  if (wrong.length && !draft) throw Error(`${id} was not written:\n  - ${wrong.join("\n  - ")}`);
  if (wrong.length) console.error(`${id} is a draft. To fix:\n  - ${wrong.join("\n  - ")}`);
  return put(dir);
}

function writeLand(dir, built, options) {
  return proved(dir, { id: built.map.id, faults: built.report.faults }, (to) => {
    fs.mkdirSync(to, { recursive: true });
    const put = (file, doc) => writeJSON(path.join(to, file), doc);
    for (const file of ["map", "geography", "land", "places", "passages"]) put(file + ".json", built[file]);
    for (const [file, doc] of Object.entries(built.books)) put(file, doc);
    return path.join(to, "map.json");
  }, options);
}

module.exports = { landSheet, writeLand, trail, NIGHT, recordOf, unnamed, scaleFault, storyKeyFault, vouch, toldBeside, column, inset, titleBlock, proved, evidence, untold, numbersIn };
