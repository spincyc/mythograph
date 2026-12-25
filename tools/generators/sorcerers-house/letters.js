// Who Comes Home?: the last letter of The Sorcerer's House, and the two men who may have
// written it.
//
// The letter is the light between two black likenesses cut from one pattern. From its lines
// threads run into both men, to leaves out of the earlier letters. All forty-four letters stand
// in order along the foot, each as wide as it has pages and cut like the paper of its writer.
//
// Every word comes from sources/sorcerers-house through tools/kit/source.js. This file holds
// where things stand. The great shapes are in letters-twins.js, the small ones in letters-pages.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { tidy, weigh } = require("../../kit/write");
const { tagSheet, sheetWords, sheetTours } = require("../../kit/source");
const letters = require("../../../atlas/render/labels");
const { GROUP_ID, NIGHT, ICE, getSourceGroup, buildSourceIndex, resolveSheetDir, writeJSON, writeStage, script } = require("./common");
const T = require("./letters-twins");
const G = require("./letters-pages");

const SHEET = "sorcerers-house-letters";
const { group, times, dist, round, place, box } = K;
const { MID, over, shore } = T;
const flat = (pts, tint) => P.facet(pts, tint, false);
const wide = (text, size) => letters.typeWidth(text, size * 0.94, true, size * 0.04);

// ── Where the leaves lie in the left man. The right man holds his at the same places ──
// at: the middle of the leaf, w and h its size, turn how it lies, name: where its name stands.
const SLOTS = {
  crown: { at: [226, 172], w: 104, h: 128, turn: -5 }, cheek: { at: [368, 290], w: 92, h: 112, turn: 4 }, nape: { at: [240, 384], w: 92, h: 102, turn: -3 },
  throat: { at: [282, 520], w: 94, h: 100, turn: 3 }, shoulder: { at: [112, 700], w: 98, h: 118, turn: -6 }, breast: { at: [262, 768], w: 104, h: 100, turn: 4 },
};
// ── The lines of the letter that have a thread, in the order of the letter ──
const PEN = 17, LINES = [
  { key: "call", y: 226, right: ["call", "crown"] }, { key: "stays", y: 252, left: ["stays", "crown"] }, { key: "will", y: 304, right: ["will", "cheek"] },
  { key: "trial", y: 408, right: ["trial", "nape"] }, { key: "voice", y: 434, left: ["voice", "cheek"] }, { key: "hours", y: 512, left: ["hours-bax", "nape"], right: ["hours-george", "throat"] },
  { key: "duel", y: 590, right: ["duel", "shoulder"] }, { key: "fox", y: 616, left: ["fox", "throat"] },
];
const SIGN = { y: 700, left: [["name", "shoulder", 0], ["hand", "breast", 9]], right: ["sign", "breast"] };
const BLANK = [278, 330, 356, 382, 460, 486, 538, 564]; // lines of the letter that nobody can read
const PICTURES = { stays: G.promise, voice: G.dwarf, "hours-bax": G.hours, fox: G.tracks, name: () => G.boys(T.boy()), hand: G.pens, call: G.telephone, will: G.wills, trial: G.oath, "hours-george": G.gold, duel: G.pistols, sign: G.challenge };
const KEYED = "#4b5358";
const NUMBERED = new Set([1, 5, 10, 15, 20, 25, 26, 27, 30, 36, 40, 44]);
const SPARE = { voice: [0, 0], sign: [0, 0], fox: [1, 0], trial: [1, 0], "hours-bax": [0, 1], "hours-george": [0, 0] }; // lines at the head and foot of a leaf, where the picture leaves less room

// ── The row of letters along the foot ──
// least: how thin a letter may be. bay: the room that a letter with a photograph has to itself.
const ROW = { foot: 916, high: 54, page: 2.5, least: 6, gap: 1.5, bay: 45.4, halves: [[150, 1, 24], [768, 25, 44]] };
const NIGHT_OF = { l25: ["girl", -3], l26: ["wolves", 2], l27: ["animal", -2], l36: ["man", 3] };
// The paper of each writer: how high it stands, its tint, and how its upper edge is cut.
const PAPER = {
  B: { tint: ICE.paper, high: 1, top: (w) => [[0, 0], [w, 0]] },
  S: { tint: "#aab4b8", high: 0.74, top: (w) => [[0, 0], [w, 0]], ruled: true },
  M: { tint: "#d3a99c", high: 0.74, top: (w) => times(6, (i) => { const t = i / 5; return [w * t, -Math.sin(Math.PI * t) * Math.min(6, w * 0.5)]; }) },
  D: { tint: "#c2a066", high: 0.74, top: (w) => [[0, 5], [w, -4]] },
  O: { tint: "#8f86a0", high: 0.74, top: (w) => [[0, 2], [w / 2, -7], [w, 2]] },
  G: { tint: NIGHT.coal, high: 1.17, top: (w) => [[0, 0], [w, 0]], edged: true },
};
function edge(code, w, high, lift = 0) {
  const p = PAPER[code], h = high * p.high + lift, leaves = Math.round(w / ROW.page), top = p.top(w).map(([x, y]) => [x, y - h]);
  return group(p.edged && flat([[-1.5, 0], [-1.5, -h - 1.5], [w + 1.5, -h - 1.5], [w + 1.5, 0]], ICE.white), flat([[0, 0], ...top, [w, 0]], p.tint), P.strokes([[[w - 0.6, 0], [w - 0.6, top.at(-1)[1]]]], 1.2, code === "G" ? NIGHT.coal : K.shade(p.tint, 0.72)),
    leaves > 2 && P.strokes(times(leaves - 1, (i) => { const x = ((i + 1) * w) / leaves; return [[x, 0], [x, -h + 1.5 + ((i * 7) % 3)]]; }), 0.7, K.shade(p.tint, 0.84)),
    code === "G" && times(T.DEEP, () => P.shadow([[0, 0], ...top, [w, 0]], false)),
    p.ruled && P.strokes(times(Math.floor((h - 4) / 6), (i) => [[0, -h + 6 + i * 6], [w, -h + 6 + i * 6]]), 1.2, NIGHT.slate));
}
// Where each letter stands: as wide as it has pages, and in the middle of its bay.
function row(items) {
  return ROW.halves.flatMap(([x0, a, b]) => {
    let x = x0;
    return items.slice(a - 1, b).map((item) => {
      const [a, b = a] = item.ext.pages_compact.match(/\d+/g), from = +a, to = +(a.slice(0, Math.max(0, a.length - b.length)) + b), last = item.id === "l44", w = last ? 32 : Math.max(ROW.least, (to - from + 1) * ROW.page), room = NIGHT_OF[item.id] ? ROW.bay : w, x1 = x + (room - w) / 2;
      x += room + ROW.gap + (item.id === "l36" ? 4 : 0);
      return { id: item.id, item, code: item.ext.sender_code, x: x1, w, last };
    });
  });
}
const drawRow = (strips, own) => {
  const y = ROW.foot, behind = [], front = [];
  for (const s of strips) {
    if (s.last) front.push(P.strokes([...times(5, (i) => [[s.x + 8 + i * 6, y - ROW.high], [s.x + 11.6 + i * 6, y - ROW.high]]), ...[s.x + 6, s.x + s.w].flatMap((x) => times(6, (i) => [[x, y - 2 - i * 9], [x, y - 7 - i * 9]]))], 1.8, ICE.paper));
    else if (NIGHT_OF[s.id]) { const [thing, turn] = NIGHT_OF[s.id]; behind.push(own(s.id, place(G.drive(thing), s.x + s.w / 2, y - ROW.high + 7, { turn, scale: 0.87 }))); front.push(own(s.id, place(edge("B", s.w, ROW.high), s.x, y))); }
    else front.push(own(s.id, place(edge(s.code, s.w, ROW.high, s.code === "B" ? [0, 3, -2, 1, 4][s.item.ext.letter_number % 5] : 0), s.x, y)));
  }
  return group(behind, front);
};

// ── Threads: linen, pale with a dark edge, so that they are seen on paper and on black ──
const linen = (line, w = 2.1) => group(P.pen(line, w + 1.9, { tint: "#3d3730", press: [1, 1], curved: false }), P.pen(line, w, { tint: "#f5ecd6", press: [1, 1], curved: false }));
const knot = ([x, y]) => group(flat(P.circle(x, y, 4.6, 10), "#3d3730"), flat(P.circle(x, y, 3.2, 10), "#f5ecd6"), flat(P.circle(x, y, 1.1, 8), "#3d3730"));
function hole(slot, down = 0) { // where a thread goes through the leaf: near the middle of the side that looks at the letter
  const { at, w, turn } = SLOTS[slot], r = (turn * Math.PI) / 180, d = w / 2 - 6;
  return [at[0] + Math.cos(r) * d - Math.sin(r) * down, at[1] + Math.sin(r) * d + Math.cos(r) * down];
}
function lay() {
  const threads = [], add = (key, slot, right, line) => threads.push({ key, slot, right, line: (right ? line.map(over) : line).map((p) => p.map(round)) });
  for (const l of LINES) for (const side of ["left", "right"]) {
    if (!l[side]) continue;
    const [key, slot] = l[side], start = [shore(l.y) + 9, l.y + 6], long = l.left && l.right ? MID - start[0] - 3 : wide(l.text, PEN) + 9;
    add(key, slot, side === "right", [[start[0] + long, start[1]], start, hole(slot)]);
  }
  SIGN.left.forEach(([key, slot, d]) => add(key, slot, false, [[MID - 70 + d * 2.4, SIGN.y + d], hole(slot)]));
  add(...SIGN.right, true, [[MID - 70, SIGN.y], hole(SIGN.right[1], 26)]);
  return threads;
}

// ── The writing on the page ──
const NAME = [
  [[31, -28], [25, -33.6], [14, -32], [6, -22], [4.6, -11], [9.6, -3], [18, -2.4], [25.6, -8], [30, -16.6], [29.6, -4], [26.6, 7], [20, 14], [13.4, 12], [15, 5], [25, 0], [36, -4.6], [42.6, -9], [43.4, -13], [39.6, -13.6], [36.6, -8.6], [37.6, -2.6], [42.6, -0.6], [49, -5], [53.6, -11.6]],
  [[59, -11.6], [55, -13.4], [50.6, -8.6], [51, -2.4], [55.4, -0.4], [60, -4.6], [60.4, -10.4], [57.4, -13.2]], [[68.4, -13.4], [67.4, -6.6], [66.4, -0.2]], [[67.2, -6.4], [69.4, -10.8], [73, -13.2], [77.4, -12.2]],
  [[91.6, -10.6], [86.6, -13.4], [81, -9.4], [80.6, -3], [85, -0.8], [90.2, -5], [92.6, -12.4], [91.8, 0], [88.6, 10], [82.2, 14.4], [77.2, 11], [80.6, 4.6], [90.6, -0.4], [100.2, -5.4], [105.2, -10], [105, -13.4], [101, -13.4], [98.2, -8.4], [99.4, -2.4], [105, -0.6], [113, -4], [122, -9.6]],
];
const signature = () => place(group(NAME.map((l) => P.pen(K.smooth(l, 8), 2.6, { tint: G.INK, press: [0.6, 0.6], curved: false }))), MID - 64, SIGN.y - 14, { scale: 1.02 });
function writing(greeting) {
  const line = (y, a, b, i, end = 1) => b - a > 40 && script([a, y], [b, y], { h: 5.1, seed: 100 + i * 7, weight: 0.9, end }), from = (y) => shore(y) + 16;
  return group(
    BLANK.map((y, i) => line(y, from(y), 2 * MID - from(y), i, [1, 1, 0.55, 1, 0.8, 1, 1, 0.62][i])),
    LINES.map((l, i) => { const w = wide(l.text, PEN) + 26, a = from(l.y); return l.left && l.right ? null : l.left ? line(l.y, a + w, 2 * MID - a, 20 + i) : line(l.y, a, 2 * MID - a - w, 20 + i); }),
    line(200, from(200) + wide(greeting, PEN) + 14, 2 * MID - from(200), 40, 0.7));
}

// ── No thread runs through words, and no words lie on others, on a photograph or on the edge of a man ──
function clear(titles, threads, photographs) {
  const boxes = Object.entries(titles).map(([text, { at: [x, y], size, kind }]) => { const half = letters.typeWidth(text, size * 0.94, kind !== "polity", size * (kind === "polity" ? 0.12 : 0.04)) / 2; return { text, x0: x - half, x1: x + half, y0: y - size * 0.62, y1: y + size * 0.16 }; });
  const along = (line) => line.slice(1).flatMap((q, i) => times(60, (k) => P.lerp(line[i], q, k / 59)));
  const faults = boxes.flatMap((b, i) => [
    ...threads.filter((t) => along(t.line).some(([x, y]) => x > b.x0 - 1 && x < b.x1 + 1 && y > b.y0 - 1 && y < b.y1 + 1)).map((t) => `the thread "${t.key}" runs through "${b.text}"`),
    ...boxes.slice(i + 1).filter((o) => o.x0 < b.x1 + 3 && o.x1 > b.x0 - 3 && o.y0 < b.y1 && o.y1 > b.y0).map((o) => `"${o.text}" lies on "${b.text}"`),
  ]);
  for (const b of boxes) {
    if (b.y1 < T.DESK && photographs.some((x) => b.x1 > x - 25 && b.x0 < x + 25 && b.y1 > ROW.foot - ROW.high - 50)) faults.push(`"${b.text}" lies on a photograph`);
    if (b.y1 < T.DESK && [b.y0, b.y1].some((y) => [shore(y), 2 * MID - shore(y)].some((x) => b.x0 < x + 2 && b.x1 > x - 2))) faults.push(`"${b.text}" lies on the edge of a man`);
  }
  if (faults.length) throw new Error(`${SHEET}: ${faults.join("; ")}`);
}

// ── The tours: the leaf at which each stop stands, and the colours of the ways ──
const STOPS = {
  "bax/name": "name", "bax/hands": "hand", "bax/quilp": "voice", "bax/forger": "hours-bax", "bax/promise": "stays", "bax/fox": "fox", "bax/greece": "letter", "bax/letter": "letter",
  "george/challenge": "sign", "george/wills": "will", "george/land": "hours-george", "george/duel": "duel", "george/trial": "trial", "george/call": "call", "george/letter": "letter",
  "after/millie": "basket", "after/fourteen": "fourteen", "after/george": "letter", "after/cabinet": "cabinet", "who/compiler": "cabinet",
};
const TRAIL = { "home-bax": "#2f8f8a", "home-george": "#b9791f", "home-readers": "#6f83c4", "home-witness": "#b4504a", "home-after": "#9a6aa8", "home-order": "#8a7550" };
// Two tours keep to the foot of the row. One of them goes up and down beside the fox.
const footway = (from, to) => times(13, (i) => [Math.round(from + ((to - from) * i) / 12), 906]), UP = [[752, 880], [752, 830], [752, 780], [752, 735]];
const alongFoot = (x, at) => ({ "l24>l37": footway(at("l24"), at("l37")),  "basket>fourteen": footway(112, x - 12), "fourteen>letter": [...footway(x - 12, 766), ...UP], "letter>cabinet": [...[...UP].reverse(), ...footway(766, 1270)] });
const middle = ([s]) => [s.x + s.w / 2];

// ── A way for the tours: out along a thread, down or up the profile, and in along the next ──
// Where a thread crosses the edge of its man.
const brink = (t) => { const left = t.right ? t.line.map(over) : t.line, [a, b] = left.slice(-2); return left.length > 2 ? a : times(80, (i) => P.lerp(b, a, i / 79)).find(([x, y]) => x >= shore(y)) || a; };
function wayBetween(p, q) {
  const side = p.right ? over : (x) => x, from = brink(p)[1], to = q ? brink(q)[1] : SIGN.y, n = Math.max(1, Math.round(Math.abs(to - from) / 16));
  const face = times(n + 1, (i) => { const y = from + ((to - from) * i) / n; return side([shore(y) - 3, y]); });
  return thin([p.line.at(-1), ...face, q ? q.line.at(-1) : side([MID - 74, SIGN.y])]);
}
const thin = (list) => list.map((p) => p.map(Math.round)).filter((p, i) => !i || dist(p, list[i - 1]) > 3);

function buildLettersBoard(outBase) {
  const dir = resolveSheetDir(SHEET, outBase), source = getSourceGroup(), sheet = source.sheets[SHEET], { say } = sheetWords(source, SHEET), named = Object.fromEntries(Object.entries(sheet.wording.captions).filter(([key]) => key.startsWith("page-")).map(([key, text]) => [key.slice(5), text]));
  for (const l of LINES) l.text = say(l.key);
  const items = source.structures.items.filter((i) => i.category === "letter" || /^l\d\d$/.test(i.id)).sort((a, b) => a.ext.letter_number - b.ext.letter_number);
  const strips = row(items), threads = lay(), titles = {}, settlements = {};
  const put = (text, at, size, kind = "warning", more = {}) => { if (titles[text]) throw new Error(`${SHEET}: "${text}" stands twice`); titles[text] = { at: at.map(round), size, kind, ...more }; };
  const spot = (name, at) => { settlements[name] = { at: at.map(round), minZoom: 16, kind: "illustrated" }; };

  // The words of the letter, then the names of the leaves.
  put(sheet.name, [MID, 112], 39, "polity"); put(sheet.title, [MID, 142], 19, "plain"); put(sheet.author, [MID, 164], 14, "plain");
  put(say("greeting"), [shore(200) + 16 + wide(say("greeting"), PEN) / 2, 200], PEN, "plain");
  for (const l of LINES) { const w = wide(l.text, PEN), x = l.left && l.right ? MID : shore(l.y) + 16 + w / 2; put(l.text, [l.left ? x : 2 * MID - x, l.y], PEN, "plain"); }
  put(say("closing"), [MID, 642], PEN, "plain");
  for (const t of threads) { const { at, h } = SLOTS[t.slot], p = [at[0], at[1] + h / 2 + 18]; put(named[t.key], t.right ? over(p) : p, 14.4); spot(named[t.key], t.right ? over(at) : at); }
  [["bax", (p) => p], ["george", over]].forEach(([who, to]) => { put(say(`name-${who}`).toUpperCase(), to([90, 64]), 25, "polity"); put(say(`why-${who}`), to([92, 87]), 15, "plain"); });

  // Who wrote what: each paper once, with the number of letters on it.
  const counted = new Map(); for (const s of strips) if (!s.last) counted.set(s.code, { name: s.item.ext.sender_name, n: (counted.get(s.code)?.n || 0) + 1 });
  const KEYS = [["B", 0, 0], ["S", 0, 1], ["M", 0, 2], ["D", 1, 0], ["O", 1, 1], ["G", 1, 2]], KEY = 18, keyAt = (right, i) => [right ? 1254 : 32, 462 + i * 38];
  put(say("from"), [30 + wide(say("from"), KEY) / 2, 426], KEY, "plain"); put(say("from-too"), [1252 + wide(say("from-too"), KEY) / 2, 426], KEY, "plain");
  for (const s of strips) if (NUMBERED.has(s.item.ext.letter_number)) put(String(s.item.ext.letter_number), [s.x + s.w / 2, 936], 17, "plain");
  KEYS.forEach(([code, right, i]) => { const { name, n } = counted.get(code), text = `${name}, ${n}`, [x, y] = keyAt(right, i); put(text, [x + 26 + wide(text, KEY) / 2, y], KEY, "plain"); });
  put(say("drive"), [820, 781], 14.4, "plain"); put(named.cabinet, [1312, 936], 15); put(named.basket, [78, 936], 15);

  clear(titles, threads, strips.filter((s) => NIGHT_OF[s.id]).map((s) => s.x + s.w / 2));

  // Where the other stops of the tours are.
  spot(named.letter, [MID, SIGN.y - 12]); spot(named.cabinet, [1312, 860]); spot(named.basket, [72, 830]); spot(named.fourteen, [...middle(strips.filter((s) => s.id === "l33")), ROW.foot - 30]);
  for (const s of strips) spot(s.item.name, s.last ? [s.x + 18, ROW.foot - 26] : NIGHT_OF[s.id] ? [s.x + s.w / 2, ROW.foot - ROW.high - 22] : [s.x + s.w / 2, ROW.foot - 26]);

  const src = buildSourceIndex(source), about = buildSourceIndex(source, sheet.sources), passages = new Map(), followed = new Map(), at = (id) => middle(strips.filter((s) => s.id === id))[0], foot = alongFoot(at("l33"), at);
  const routes = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      const key = STOPS[stop.id], item = source.byId.items.get(stop.item_id), own = !key && item, strip = own && strips.find((s) => s.item === item);
      const mark = strip ? strip.id : key;
      for (const m of [mark, item && strips.some((s) => s.item === item) && item.id]) if (m) followed.set(m, new Set([...(followed.get(m) || []), tour.name]));
      return { id: stop.id, key: mark, place: strip ? item.name : named[key], label: stop.label || item.ext.letter_title, locator: stop.locator || item.locator, note: stop.note || item.note, refs: src.refs(stop.refs || item.refs) };
    });
    visits.slice(1).forEach((b, i) => {
      const a = visits[i], [p, q] = [a, b].map((v) => threads.find((t) => t.key === v.key));
      const via = foot[`${a.key}>${b.key}`] || (p && (q || b.key === "letter") && wayBetween(p, q));
      if (via) passages.set(`${a.place}>${b.place}`, { from: a.place, to: b.place, via, mode: "sea" });
    });
    return { name: tour.name, tint: TRAIL[tour.id], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits: visits.map(({ key, ...v }) => v) };
  });
  for (const s of strips) if (s.item.ext.incoming) followed.set(s.id, new Set([...followed.get(s.id), ...followed.get("fourteen")]));
  const own = (key, ...parts) => (followed.has(key) ? K.belongs([...followed.get(key)], ...parts) : group(...parts));

  const art = tidy(group(
    flat([[0, 0], [1400, 0], [1400, 960], [0, 960]], "#9aa5a8"), T.page(), writing(say("greeting")), own("letter", signature()), T.men(),
    flat([[0, T.DESK], [1400, T.DESK], [1400, 960], [0, 960]], "#00140c"), times(T.DEEP, () => P.shadow([[0, T.DESK], [1400, T.DESK], [1400, 960], [0, 960]], false)), flat([[0, T.DESK], [1400, T.DESK], [1400, T.DESK + 3], [0, T.DESK + 3]], NIGHT.slate),
    KEYS.map(([code, right, i]) => { const [x, y] = keyAt(right, i); return group(flat(box(x - 1.8, y - 19.4, 19.6, 28), KEYED), place(edge(code, 16, { B: 24, G: 20.4 }[code] || 30), x, y + 7)); }),
    threads.map((t, i) => { const s = SLOTS[t.slot], [head, foot] = SPARE[t.key] || [1, 1], leaf = G.leaf(s.w, s.h, PICTURES[t.key](), { seed: 7 + i * 11, head, foot }), [x, y] = t.right ? over(s.at) : s.at; return own(t.key, place(leaf, x, y, { turn: t.right ? -s.turn : s.turn })); }),
    threads.map((t) => own(t.key, linen(t.line))), threads.map((t) => own(t.key, knot(t.line[0]), knot(t.line.at(-1)))),
    drawRow(strips, own), place(G.fox(), MID, 884, { scale: 0.98 }), own("basket", place(G.basket(), 72, ROW.foot, { scale: 0.86 })), own("cabinet", place(G.cabinet(), 1332, ROW.foot, { scale: 0.86 })),
  ));

  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const places = { settlements, titles }, book = { title: sheet.title, series: sheet.title, limits: sheet.books[0].limits, sources: src.list, routes };
  const map = {
    version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932],
    companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"],
  };
  tagSheet(source, SHEET, { geography, places, books: [book] });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), [...passages.values()]);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLettersBoard };

if (require.main === module) {
  const { bytes, limit } = buildLettersBoard(process.argv[2]);
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(0)} of ${(limit / 1024).toFixed(0)} KiB`);
}
