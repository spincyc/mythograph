// "Two Families and a Stranger": the family tree of Wuthering Heights as a picture. The two families
// look out of two houses that are one shape and its reflection, dark stone with fire behind the windows
// and pale stone with moonlight on it. Between them stands a man in black with nothing above him. The
// lines are living wood: a thorn for the Earnshaws, honeysuckle for the Lintons (Ch. 10, ¶12). The three
// cousins stand in front, and at the foot is the ledge with the three names (Ch. 3, ¶5).
// Names, dates, notes and citations come from sources/wuthering-heights. The people are in cast.js and
// cast-front.js, the houses in genealogy-walls.js, the stems in genealogy-stems.js, the rest in genealogy-foot.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { tidy, merge, lean, weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { getGroup, getSheet, resolveSheetDir, buildSourceIndex, sheetTours, writeCompactJSON, writeStage } = require("./common");
const C = require("./cast");
const { between } = require("./cast-front");
const W = require("./genealogy-walls");
const S = require("./genealogy-stems");
const F = require("./genealogy-foot");
const { group, belongs, box } = K;
const { mirror, over } = W;

const SHEET = "wuthering-heights";
const EYES = "The Earnshaw eyes", TWO = "Two Catherines", NAME = "A name for a stranger", DOOR = "From the door to the book";
const TINT = { [EYES]: "#c8502a", [TWO]: "#b98a2e", [NAME]: "#8fa6b6", [DOOR]: "#7f9a62" };

// ---- where everything stands: the left house, and the right one is its mirror ----
const ROOM = { // x, y, width and height of the opening, then how high the sill is
  parents: [64, 110, 234, 112, 38], elder: [44, 324, 140, 154, 44], inner: [234, 306, 180, 188, 42], guest: [84, 612, 132, 142, 44], blind: [366, 174, 54, 42, 54],
};
const MAN = { x: 700, y: 412, scale: 1.72, low: 236, wide: [120, 92] };
const ROW = { "hareton-earnshaw": { x: 482, y: 752, scale: 1.03 }, "cathy-linton": { x: 706, y: 752, scale: 1.03, flip: true }, "linton-heathcliff": { x: 918, y: 756, scale: 1, flip: true } };
const RING = { old: [390, 574], love: [700, 575], stranger: [1010, 574], forced: [813, 728], open: [592, 742] };

// ---- the picture ----
const light = (part, crisp = 24, reach = 0.32) => merge(part, { crisp, reach, tiny: 1.3, back: 900 });
// The whole plate once more: curves as straight steps wherever nobody could tell them apart.
const slim = (part) => merge(lean(part, { off: 0.36, under: 420 }), { crisp: 0, reach: 0.3, tiny: 1.4, back: 1500 });
function room(side, key, people, more = {}) {
  const [x, y, w, h, sill] = ROOM[key], X = side === "heights" ? x : mirror(x) - w, mullion = key === "parents" && X + w / 2;
  return group(W.hollow(side, X, y, w, h, more), people.map(([who, bx, by, scale, tours]) => (tours ? (part) => belongs(tours, part) : (part) => part)(C.within(light(C.bust(who, { x: side === "heights" ? bx : mirror(bx), y: by, scale, flip: side !== "heights" }), scale < 0.8 ? 40 : 28, scale < 0.8 ? 0.4 : 0.34), [X - 1, y - 40, X + w + 1, y + h + 2]))), W.frame(side, X, y, w, h, { sill, mullion }));
}
function scene() {
  const of = belongs, E = "heights", G = "grange";
  const hid = Object.values(ROOM).map(([x, y, w, h, s]) => [x - 20, y - 20, x + w + 20, y + h + s]);
  return group(F.sky(290, 1110), F.moor(440, 960), of([EYES, NAME], light(between({ ...MAN, only: "back" }), 20, 0.3)), C.within(light(between({ ...MAN, only: "body" }), 20, 0.3), [0, 0, 1400, F.COPING[0]]), of([EYES, NAME], light(between({ ...MAN, only: "face" }), 20, 0.3)),
    W.heights([...hid, [30, 12, 300, 70]]), W.grange(), of(DOOR, W.lintel(38, 20, 252, 45)), W.garland(mirror(290), 20, 252, 45),
    // the old people
    room(E, "parents", [["old-mrs-earnshaw", 122, 210, 0.64], ["old-mr-earnshaw", 240, 210, 0.66, NAME]], { hot: [0.5, 0.7] }), room(G, "parents", [["old-mrs-linton", 122, 210, 0.64], ["old-mr-linton", 240, 210, 0.66]], { hot: [0.5, 0.7] }),
    of(NAME, W.blind(...ROOM.blind)),
    // their children, and the wife from nowhere
    of([EYES, DOOR], room(E, "elder", [["hindley-earnshaw", 116, 462, 0.9]])), of([EYES, TWO], room(E, "inner", [["catherine-earnshaw", 321, 468, 1.1]])), of(TWO, room(G, "inner", [["edgar-linton", 321, 468, 1.08]])), of(NAME, room(G, "elder", [["isabella-linton", 116, 462, 0.9]])), of(DOOR, room(E, "guest", [["frances-earnshaw", 148, 738, 0.82]])),
    stems(), F.wall(), cousins(), F.ledge(), key());
}
// Linton is the child of a bare stem and a honeysuckle, as Cathy is of a thorn and a honeysuckle.
const half = (points, more) => S.twined(points, { ...more, core: (p, w) => S.bare(p, { w, twigs: 1, tip: 0.9, reach: 0.7 }) });
function stems() {
  const of = belongs, down = [[180, 259], [181, 268], [172, 278], [140, 288], [116, 300]], across = [[181, 264], [190, 274], [214, 278], [244, 283]];
  return group(S.thorn([[186, 270], [226, 264], [290, 268], [346, 258]], { w: 4.6, seed: 4, tip: 0.35 }), S.thorn(down, { w: 6.4 }), S.thorn(across, { w: 6.4, seed: 8 }), S.vine(over(down), { w: 4.6, blooms: [[0.72, 12]] }), S.vine(over(across), { w: 4.6, seed: 8 }),
    // Hindley and Frances, and across from them Isabella and a man with a dead stem
    of(DOOR, S.bare([[234, 632], [280, 624], [334, 604], [379, 583]], { w: 4.6, tint: { dark: "#1a110b", mid: "#3b2c22", light: "#b7a488" } })), of([EYES, DOOR], S.thorn([[118, 519], [160, 546], [256, 562], [377, 571]], { w: 7, seed: 5 }), S.thorn([[402, 578], [436, 584], [462, 598], [474, 614]], { w: 6.6, seed: 6 }), S.bare([[401, 584], [418, 577], [434, 588], [452, 587], [462, 602], [478, 606]], { w: 3.4, twigs: 2, tip: 0.6, reach: 0.6, tint: { dark: "#1a110b", mid: "#3b2c22", light: "#b7a488" } })), of(DOOR, S.ring(...RING.old, 13)),
    of(NAME, S.bare([[806, 612], [866, 594], [936, 579], [998, 573]], { w: 6 }), S.vine(over([[118, 519], [160, 546], [256, 562], [377, 571]]), { w: 5, blooms: [[0.3, 13], [0.72, 12, 3]] }), half([[998, 581], [964, 587], [938, 598], [926, 613]], { w: 5, seed: 6, turns: 2, swing: 6, leafy: 9 }), S.ring(...RING.stranger, 13)),
    // Catherine and Edgar meet across his breast
    of(TWO, S.thorn([[436, 514], [500, 549], [592, 571], [687, 575]], { w: 7, seed: 3 }), S.vine(over([[436, 514], [500, 549], [592, 571], [687, 575]]), { w: 5, seed: 9, blooms: [[0.24, 13], [0.66, 14, -2]] }), S.twined([[700, 589], [702, 602], [700, 616]], { w: 6 }), S.ring(...RING.love, 14)),
    of(NAME, S.broken([[321, 142], [366, 148], [432, 162], [470, 208], [481, 290], [492, 356], [528, 404], [582, 430]]), S.thin([[438, 214], [456, 238], [464, 300], [470, 366], [496, 418], [545, 453]])),
    of([TWO, EYES], S.red([[372, 478], [430, 462], [486, 474], [560, 496], [630, 495], [674, 474]])));
}
function cousins() {
  const of = belongs, who = (id) => light(C.bust(id, ROW[id]), 28, 0.34), skin = C.SKIN;
  const brown = { sleeve: "#553a25", under: "#35241a", light: "#8b6a48", cuff: "#efe6d2", skin: skin.weathered.base }, white = { sleeve: "#e3dccb", shade: "#a69d8b", cuff: "#fbf6ea", skin: skin.linton.base, line: "#a0705f" };
  const front = (part) => C.within(part, [0, 560, 1400, F.COPING[0] + 1]);
  return group(of([NAME, TWO], front(who("linton-heathcliff"))), of([EYES, TWO, DOOR], front(who("hareton-earnshaw"))), of([EYES, TWO, DOOR], front(who("cathy-linton"))),
    of(TWO, S.twined([[770, 712], [784, 722], [800, 727]], { w: 5, turns: 1, swing: 5 }), half([[868, 715], [847, 725], [826, 728]], { w: 4.6, seed: 3, turns: 1, swing: 5, leafy: 8 }), S.ring(...RING.forced, 12), S.ring(...RING.open, 14, { open: true })), of([TWO, DOOR], F.hands(592, 797, brown, white)));
}

// ---- the key, on a smooth stone where the other house has a window ----
const KEY = [1138, 586, 240, 212], LINE = 21.6;
const signs = ["key-thorn", "key-vine", "key-both", "key-bare", "key-ring", "key-open", "key-broken", "key-thin", "key-red"];
const signAt = (i) => KEY[1] + 20 + i * LINE;
function key() {
  const [x, y, w, h] = KEY, c = W.GRANGE, a = x + 12, b = x + 52, at = (i) => [[a, signAt(i) + 1], [(a + b) / 2, signAt(i) - 1], [b, signAt(i) + 1]], m = (a + b) / 2;
  return group(W.f(box(x - 5, y + h - 3, w + 10, 8), c.shade), W.f(box(x, y, w, h), "#dbe4e8"), W.l([[x, y + 1.5], [x + w, y + 1.5]], 3, "#fbfdfc"), W.l([[x + 1.5, y], [x + 1.5, y + h]], 2.4, "#fbfdfc"), W.l([[x + w - 1.5, y], [x + w - 1.5, y + h]], 2.4, c.shade),
    S.thorn(at(0), { w: 5 }), S.vine(at(1), { w: 3.6, size: 0.7, blooms: [[0.55, 8]] }), S.twined(at(2), { w: 4, turns: 2, swing: 3.6, leafy: 5 }), S.bare(at(3), { w: 4, twigs: 2, reach: 0.5 }), S.ring(m, signAt(4), 6.6), S.ring(m, signAt(5), 6.8, { open: true }), S.broken(at(6), { w: 3 }), S.thin(at(7)), S.red(at(8), 5));
}

// ---- the words ----
// "1757–Sept 1784" is too much under a face: the years alone.
const years = (dates) => dates.replace(/\b(?:\d{1,2} )?(?:Jan|Feb|Mar|Apr|May|June|July|Aug|Sept|Oct|Nov|Dec|late|spring|summer|autumn|winter) (?=\d)/g, "").replace(/^d\. c\. /, "died about ").replace(/^d\. /, "died ").replace(/^b\. /, "born ").replace(/^c\. /, "about ");
function words(sheet, byId, say) {
  const out = {}, put = (text, x, y, size, kind = "plain", more = {}) => { if (out[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); out[text] = { at: [K.round(x), K.round(y)], size, ...(kind && { kind }), ...more }; };
  const who = (id) => byId.entities.get(id), dateOf = (id) => sheet.wording?.dates?.[id] || years(who(id).dates), named = (id, x, y, size = 17.6) => { put(who(id).name, x, y, size); put(dateOf(id), x, y + 16.6, 16); };
  const mid = (key, flip) => { const [x, y, w, h] = ROOM[key], m = x + w / 2; return [flip ? mirror(m) : m, y + h + 17]; };
  put(sheet.name, 700, 931, 31, "");
  put(`${sheet.title} · ${sheet.author}`, 1122, 928, 17.4);
  put(say("ledge"), 278, 928, 17);
  named("old-mrs-earnshaw", 114, 235.6, 16.6); named("old-mr-earnshaw", 249, 235.6, 16.6);
  put(who("old-mrs-linton").name, mirror(114), 235.6, 16.6); put(who("old-mr-linton").name, mirror(249), 235.6, 16.6); put(say("lintons"), mirror(181), 252.4, 16);
  named("hindley-earnshaw", ...mid("elder")); named("isabella-linton", ...mid("elder", true)); named("catherine-earnshaw", ...mid("inner")); named("edgar-linton", ...mid("inner", true)); named("frances-earnshaw", ...mid("guest"));
  put(say("dead-boy"), 393, 239, 16, "plain", { wrap: 10 }); put(who("first-heathcliff").dates, 393, 263.8, 16);
  put(who("heathcliff").name, 700, 520, 27, ""); put(dateOf("heathcliff"), 700, 537, 16.4);
  for (const [id, x] of [["wuthering-heights", 212], ["thrushcross-grange", mirror(212)]]) put(byId.places.get(id).name, x, 838, 17.4, "polity");
  for (const [id, x] of [["hareton-earnshaw", 477], ["cathy-linton", 700], ["linton-heathcliff", 920]]) named(id, x, 829, 18);
  put(say("love"), 536, 256, 17.4, "plain", { wrap: 12 }); put(say("stranger"), 874, 254, 17.4, "plain", { wrap: 11 });
  put(say("eyes"), 372, 672, 17.4, "plain", { wrap: 11 }); put(say("hair"), 1079, 668, 17.4, "plain", { wrap: 10 });
  put(say("door"), 180, 80, 16.4); put(say("wedding"), 592, 706, 16.6, "plain", { wrap: 11 });
  signs.forEach((k, i) => put(say(k), KEY[0] + 62, signAt(i) + 5, 16, "plain", { align: "left" }));
  return out;
}

// ---- the tours ----
const STOPS = {
  "hareton-of-1500": [292, 32], "old-mr-earnshaw": [286, 204], "first-heathcliff": [386, 206], "hindley-earnshaw": [44, 462], "catherine-earnshaw": [246, 352], "frances-earnshaw": [100, 738], "edgar-linton": [1154, 478], "isabella-linton": [1356, 462],
  heathcliff: [774, 484], "tour-eyes/heathcliff": [798, 262], "tour-two-catherines/hareton-earnshaw": [592, 770], "tour-hareton-door/hareton-earnshaw": [652, 770], "hareton-earnshaw": [420, 786], "cathy-linton": [742, 786], "linton-heathcliff": [972, 786],
};
const bend = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 + 10)];
function generate(out) {
  const dir = resolveSheetDir(SHEET, out), source = getGroup(), { sheet } = getSheet(SHEET), { say } = sheetWords(source, SHEET), { byId } = source;
  const about = buildSourceIndex(source, sheet.sources), src = buildSourceIndex(source), settlements = {}, passages = new Map(), tours = sheetTours(source, SHEET);
  const routes = tours.map((tour) => {
    const visits = tour.stops.map((stop) => {
      const who = byId.entities.get(stop.entity_id), at = STOPS[stop.id] || STOPS[stop.entity_id];
      if (!at) throw Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at, minZoom: 16, kind: "illustrated" };
      return { id: stop.id, place: stop.place, label: stop.place, locator: stop.locator || who.locator, note: stop.note || who.note || who.role_summary, refs: src.refs(stop.refs || who.refs) };
    });
    visits.slice(1).forEach((v, n) => { const from = visits[n].place, to = v.place; if (!passages.has(`${to}>${from}`)) passages.set(`${from}>${to}`, { from, to, via: [bend(settlements[from].at, settlements[to].at)], mode: "sea" }); });
    return { name: tour.name, tint: TINT[tour.name], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  const art = tidy(slim(scene())), titles = words(sheet, byId, say), volume = sheet.books?.[0] || {};
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = [{ title: volume.title || sheet.title, sources: src.list, routes }], places = { settlements, titles };
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, ...(sheet.lead && { lead: true }), geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"] };
  tagSheet(source, SHEET, { geography, places, books });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", [...passages.values()]], ["book-01.json", books[0]]]) writeCompactJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return dir;
}

module.exports = { generate, scene: () => tidy(slim(scene())) };
if (require.main === module) { const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json")); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
