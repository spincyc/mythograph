// "One Is Always Left": a black tree before a mountain that burns. The trunk is Gerald Tarrant, and the blade in his hands
// has cut back his own family again and again. One shoot goes on, bare for nine centuries, and flowers at its end. The
// right side of the tree bears what he made and did not beget. Over the crater stands another tree, all smoke and colour,
// with the Iezu for its fruit. Names, notes, tours and citations come from sources/coldfire.
//
// Cold blue is his blade and nothing else. A death is a cut in wood and never a body. The youth on the ridge has no face,
// belongs to neither tree and is not named, not even here. Keep it so.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, merge, weigh } = require("../../kit/write");
const { tagSheet, sheetWords } = require("../../kit/source");
const { loadColdfireGroup, loadColdfireSheet, buildSourceIndex, sheetTours, resolveSheetDir, writeCompactJSON, writeStage } = require("./common");
const C = require("./cast");
const W = require("./genealogy-wood");
const T = require("./genealogy-tree");
const M = require("./genealogy-man");
const F = require("./genealogy-fire");
const H = require("./genealogy-people");
const { group, belongs } = K;
const { flat, l } = W;
const { GOLD, STEEL } = C.TINT;

const SHEET = "coldfire-genealogy";
const TINT = ["#4f9fd0", "#d9823a", "#7fae4c", "#c05a86"];

// ---- who stands where: x, y, radius ----
const AT = {
  almea: [186, 738, 40], tory: [100, 862, 27], alix: [262, 852, 27], eric: [212, 468, 29], reginal: [446, 206, 25], andrys: [386, 104, 42], narilka: [482, 100, 36],
  samiel: [648, 64, 27], betrise: [752, 64, 25], dianna: [700, 172, 25], imelia: [806, 160, 25], mark: [786, 268, 25], abechar: [640, 288, 24],
  riven: [806, 520, 37], karril: [934, 232, 36], saris: [1270, 196, 36], calesta: [1294, 318, 34],
};
const CUT = {
  tory: { kind: "child", hair: "curls", flip: true }, alix: { kind: "child", hair: "tied", flip: true }, eric: { kind: "child", hair: "mop", flip: true }, reginal: { hair: "short", beard: true }, samiel: { hair: "short", band: true },
  betrise: { kind: "woman", bust: "broad", hair: "long" }, imelia: { kind: "woman", hair: "knot" }, dianna: { kind: "woman", hair: "tied" }, mark: { hair: "curls" }, abechar: { hair: "short", beard: true },
};
// Seven men, as the portraits in the hall show them (Crown of Shadows, Prologue, p. 16).
const SEVEN = [{ hair: "short", beard: "pointed", ruff: true }, { hair: "curls", beard: true }, { hair: "bald", beard: "great" }, { hair: "short", hat: "cap" }, { hair: "cropped", beard: true, ruff: true }, { hair: "curls", beard: "great" }, { hair: "cropped", beard: "pointed" }];
const disc = (id, more) => { const [x, y, r] = AT[id]; return C.roundel(more.who, { x, y, r, rim: GOLD.leaf, light: "lamp", ...more }); };
const cold = (...ids) => ids.map((id) => H.cut({ x: AT[id][0], y: AT[id][1], r: AT[id][2], ...CUT[id], tint: H.COLDER })), warm = (...ids) => ids.map((id) => H.cut({ x: AT[id][0], y: AT[id][1], r: AT[id][2], ...CUT[id] }));

// ---- the picture ----
const dashes = (line, tint, w = 4.6) => { const pts = K.smooth(line, 5), out = []; for (let i = 0; i + 3 < pts.length; i += 5) out.push(l(pts.slice(i, i + 4), w, tint, [0.9, 0.9])); return out; };
const thread = (a, b, sag = 0) => l([a, [(a[0] + b[0]) / 2 + sag, (a[1] + b[1]) / 2], b], 1.9, "#fff0c4", [1, 1]);
const CLIMB = [[892, 582, 1.25, [912, 262], -8], [956, 522, 1.1, [944, 334], 4], [1000, 476, 0.95], [1206, 512, 1.05], [1252, 562, 1.1], [1322, 626, 1.25, [1319, 342], 12], [1372, 668, 1.3, "saris", 34]];
// Over the centuries hundreds of them went up there. Their road runs along the flank of the mountain.
const ROAD = [[610, 800], [676, 776], [742, 742], [800, 716], [846, 680], [890, 652], [930, 612], [966, 566], [1000, 520]];
const QUEUE = [0.03, 0.12, 0.17, 0.27, 0.34, 0.4, 0.5, 0.56, 0.63, 0.72, 0.79, 0.88];
const LITTLE = [[944, 316, 17, 0, 0], [1088, 150, 18, 2, 1], [1010, 178, 17, 4, 2], [1168, 168, 17, 6, 3], [1180, 262, 16, 1, 1], [1010, 268, 15, 3, 3]];
const LEAVES = [[250, 486, 0.6, 22], [262, 478, -0.7, 22], [160, 462, -2.2, 22], [172, 470, 2.3, 21], [150, 458, 2.6, 17], [238, 446, -0.6, 19], [184, 446, -2.4, 18]];
const SPRAY = [[340, 78, -2.4, 19], [336, 122, 2.7, 18], [420, 60, -1, 18], [522, 124, 0.5, 18], [522, 78, -0.4, 18], [470, 140, 1.6, 18], [446, 62, -1.8, 17], [436, 164, 0.5, 18], [444, 184, -0.3, 17], [430, 150, 2.7, 15], [350, 144, 2.2, 16]];
const BLOOM = [[346, 72, 13], [334, 104, 12], [350, 134, 13], [424, 146, 12], [434, 62, 12], [522, 104, 12], [508, 134, 12], [514, 68, 12], [464, 144, 10]];
const RIDGE = [[1172, 964], [1190, 900], [1222, 868], [1262, 842], [1296, 822], [1330, 812], [1366, 816], [1404, 800], [1404, 964]];

function scene([price, east, spared, mother]) {
  const all = [price, east, spared, mother], of = belongs, man = M.man(), [ax, ay] = AT.andrys, [nx, ny] = AT.narilka;
  return group(
    F.sky(), of([east, mother], F.smoke(), F.wisps(), F.boughs(), F.glow()), F.mountain(), of(mother, F.lava()), of([east, mother], F.crater()),
    flat([[-4, 878], [120, 866], [300, 858], [620, 862], [900, 852], [1100, 858], [1404, 840], [1404, 964], [-4, 964]], "#1f1720"),
    of(price, T.brothers()),
    of([east, mother], LITTLE.map(([x, y, r, hue, i]) => H.nameless(x, y, r, F.HUE[hue], i))),
    of(mother, crowd(), CLIMB.map(([x, y, s, to, sag]) => group(to && thread([x + (x > 1100 ? -4 : 4), y - 30 * s], AT[to] ? [AT[to][0] + sag * 0.6, AT[to][1] + AT[to][2]] : to, sag), H.climber(x, y, s, { flip: x > 1100 })))),
    of([east, mother], disc("karril", { who: "karril", ground: "#1d4a3a", light: "fire", from: [1, 0.3] })), of([east, mother], H.saris(...AT.saris), H.calesta(...AT.calesta)),
    of(mother, dashes([[764, 392], [796, 426], [806, 478]], "#1a1118"), dashes([[1034, 452], [964, 470], [900, 494], [848, 512]], "#1a1118"), H.outline(...AT.riven)),
    of(spared, T.house()), of(all, T.old()),
    of(spared, T.life(1)), of([east, spared], T.life(0), W.leaves(LEAVES)), of(all, T.almea()), of(spared, T.survivorsCuts(), T.flowering(), W.leaves(SPRAY)),
    of(all, man.back), of(all, T.trunk()), of(price, T.fallen()), of(all, man.front), of([price, mother], T.crown()), of(price, H.graft(566, 452, 24, 38), H.church(690, 486, 0.92), H.graft(584, 611, 10, 33), H.wolf(652, 632, 0.86), H.wolf(714, 630, 0.8, { howl: true })),
    of([east, spared], warm("eric")), of(spared, T.SEVEN.map(([x, y], i) => H.cut({ x, y, r: 19.5, ...SEVEN[i], flip: x < 150 })), H.cut({ x: AT.reginal[0], y: AT.reginal[1], r: AT.reginal[2], ...CUT.reginal, tint: H.FATHER }), cold("samiel", "betrise", "dianna", "imelia", "mark", "abechar")),
    of(price, disc("almea", { who: "almea-tarrant", rim: STEEL.dark, ground: "#5f7f9c", light: "cold", from: [0.6, -0.8] }), cold("tory", "alix")),
    of(spared, disc("narilka", { who: "narilka-lessing", flip: true, ground: "#8a5a45" }), disc("andrys", { who: "andrys-tarrant", ground: "#8a5a45" }), M.coronet([[399, 92.6], [388, 90.6], [373, 94]], 4, [394.6, 88.4, 6.4], { tint: "#e9eff4", dark: "#6b7788", core: "#ffffff" }), W.flowers(BLOOM), rings((ax + 42 + nx - 36) / 2, 101)),
    flat(RIDGE, "#0c0a0f"), l([[1190, 900], [1222, 868], [1262, 842], [1296, 822], [1330, 812], [1366, 816], [1404, 800]], 3, "#7a3c2c", [1, 1]), of(mother, C.youth({ x: 1338, y: 814, scale: 1.24, fill: "#2a1a22", w: 1.3 })), key());
}
function crowd() {
  const pts = K.smooth(ROAD, 6), n = pts.length - 1;
  return group(l(pts, 9, "#6a3630", [0.9, 0.2]), QUEUE.map((t, i) => { const p = pts[Math.round(t * n)]; return H.climber(p[0], p[1] + 1, 1.12 - t * 0.42, { up: false, tint: i % 3 ? "#d99a63" : "#f0c48a" }); }));
}
// Two rings, one through the other.
const rings = (x, y) => [[-6, GOLD.leaf], [6, "#eef4f8"]].map(([d, t]) => W.f([...K.ring(x + d, y, 10, 10, 16), [x + d + 10, y], [x + d + 7, y], ...K.ring(x + d, y, 7, 7, 16).reverse()], t));
const KEY = [[990, 890], [990, 928], [1190, 890], [1190, 928]];
const key = () => { const [a, b, c, d] = KEY; return group(W.stub([a[0] - 20, a[1] + 5], [a[0] + 8, a[1] - 3], 17), W.timber([{ line: [[b[0] - 20, b[1]], [b[0], b[1]], [b[0] + 16, b[1]]], w: [12, 10] }], { tint: "#3a2f3a", grain: 0 }), H.graft(b[0] - 2, b[1], 0, 14), [-22, -7, 8].map((d) => l([[c[0] + d, c[1]], [c[0] + d + 10, c[1]]], 4, "#fbe7c2", [1, 1])), l([[d[0] - 22, d[1] + 4], [d[0], d[1] - 5], [d[0] + 16, d[1] + 3]], 2.4, "#fff0c4", [1, 1])); };

// ---- the words ----
// A name takes a heavy outline where the ground under it changes, so each stands where the ground is even.
const NAMES = { // entity: where its name stands
  almea: ["almea-tarrant", [260, 744]], tory: ["tory", [100, 903]], alix: ["alix", [262, 893]], eric: ["eric-tarrant", [212, 517]], reginal: ["reginal-tarrant", [446, 247]], samiel: ["samiel-tarrant", [648, 108]], betrise: ["betrise-tarrant", [752, 107]], dianna: ["dianna", [696, 213]], imelia: ["imelia", [806, 202]], mark: ["mark", [786, 310]], abechar: ["abechar", [702, 298]],
  andrys: ["andrys-tarrant", [382, 42]], narilka: ["narilka-lessing", [482, 42]], church: ["unified-church", [684, 524]], beasts: ["forest-beasts", [664, 674]], riven: ["riven-forrest", [806, 576]], karril: ["karril", [954, 286]], saris: ["saris", [1268, 254]], calesta: ["calesta", [1294, 372]], mother: ["mother-iezu", [1216, 404]], seekers: ["seekers-of-shaitans-power", [812, 768]],
};
const FULL = new Set(["church", "beasts", "riven", "mother", "seekers"]), WRAP = { church: 15, beasts: 18, mother: 12 };
const CAPTIONS = { eldest: [92, 502, 12], brothers: [776, 808], massacre: [838, 74, 18], wedding: [374, 174], centuries: [226, 330, 18], family: [110, 660, 19], story: [1216, 448], riven: [806, 599], ridge: [1250, 792] };
function words(sheet, { byId }, say) {
  const out = {}, put = (text, at, size, kind = "plain", more = {}) => { if (out[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); out[text] = { at: at.map(K.round), size, kind, ...more }; };
  put(sheet.name, [182, 70], 38, "polity", { wrap: 11 });
  put(sheet.subtitle, [182, 124], 17, "plain", { wrap: 30 });
  put(`${sheet.title} · ${sheet.author}`, [182, 168], 15.6);
  put(byId.entities.get("gerald-tarrant").name, [444, 716], 26, "polity", { wrap: 8 });
  for (const [id, [entity, at]] of Object.entries(NAMES)) { const name = byId.entities.get(entity).name; put(FULL.has(id) ? name : name.split(" ")[0], at, ["andrys", "narilka", "almea", "eric", "mother"].includes(id) ? 19 : 17, "plain", WRAP[id] && { wrap: WRAP[id] }); }
  for (const [key, [x, y, wrap]] of Object.entries(CAPTIONS)) put(say(key), [x, y], 16.5, "warning", wrap ? { wrap } : {});
  ["keyCut", "keyGraft", "keyOpen", "keyThread"].forEach((k, i) => { const text = say(k); put(text, [KEY[i][0] + 28 + text.length * 3.5, KEY[i][1] + 1], 15.6); });
  return out;
}

// Where a visit goes: beside the person that it is about.
const STOPS = {
  "price/night": [272, 618], "price/brothers": [752, 842], "price/prophet": [726, 440], "price/face": [318, 384],
  "east/maker": [1088, 420], "east/kind": [972, 208], "east/eldest": [242, 452],
  "spared/massacre": [614, 169], "spared/eighth": [676, 50], "spared/likeness": [336, 90], "spared/armor": [342, 132], "spared/two": [386, 156], "spared/head": [426, 160], "spared/wedding": [436, 84], "spared/title": [404, 56],
  "mother/restless": [1140, 430], "mother/gather": [960, 500], "mother/story": [1110, 300], "mother/alive": [1050, 440], "mother/proposal": [1240, 176], "mother/riven": [850, 508], "mother/ridge": [1290, 734],
};
const between = (a, b) => [K.round((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.12), K.round((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.12)];

function buildGenealogy(out) {
  const dir = resolveSheetDir(SHEET, out), source = loadColdfireGroup(), { sheet } = loadColdfireSheet(SHEET), { say } = sheetWords(source, SHEET), { byId } = source;
  const about = buildSourceIndex(source, sheet.sources), settlements = {}, passages = new Map(), tours = sheetTours(source, SHEET), src = sheet.books.map(() => buildSourceIndex(source));
  const routes = tours.map((tour, i) => {
    const list = src[sheet.books.findIndex((b) => b.work_id === sheet.tours[i].work_id)];
    const visits = tour.stops.map((stop) => {
      const it = stop.item_id ? byId.items.get(stop.item_id) : stop.event_id ? byId.events.get(stop.event_id) : byId.entities.get(stop.entity_id);
      if (!STOPS[stop.id]) throw Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at: STOPS[stop.id], minZoom: 16, kind: "illustrated" };
      return { id: stop.id, place: stop.place, label: stop.heading || it.title || it.name, locator: stop.locator || it.locator, note: stop.note || it.note || it.role_summary, refs: list.refs(stop.refs || it.refs) };
    });
    visits.slice(1).forEach((v, n) => { const from = visits[n].place, to = v.place; if (!passages.has(`${to}>${from}`)) passages.set(`${from}>${to}`, { from, to, via: [between(settlements[from].at, settlements[to].at)], mode: "sea" }); });
    return { name: tour.name, tint: TINT[i], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  const art = tidy(merge(scene(tours.map((t) => t.name)), { crisp: 20, reach: 0.3 })), titles = words(sheet, source, say);
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = sheet.books.map((v, b) => ({ title: v.title, series: v.series, limits: v.limits, sources: src[b].list, routes: routes.filter((_, i) => sheet.tours[i].work_id === v.work_id) }));
  const places = { settlements, titles }, files = books.map((_, i) => `book-0${i + 1}.json`);
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.tier && { tier: sheet.tier }), ...(sheet.kind && { kind: sheet.kind }), ...(sheet.former && { former: sheet.former }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: files };
  tagSheet(source, SHEET, { geography, places, books });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", [...passages.values()]], ...files.map((name, i) => [name, books[i]])]) writeCompactJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildGenealogy };
if (require.main === module) { const { bytes, limit } = buildGenealogy(process.argv[2]); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
