// "Let Me In": one stone window of three lights, seen from inside the oak bed on the night in November 1801 on
// which Lockwood breaks a pane (Ch. 3, ¶26–32). The lead bends round eleven other hours at which somebody
// stands at a window of this book. Outside is blue and dark, inside is red and bright.
// The three lights, the diamonds and the break in the middle one are those of the drawing that Emily Brontë made
// at ten; it is drawn anew here. Names, dates, notes and citations come from sources/wuthering-heights. The stone,
// the glass and the ledge are in window-glass.js, the hours in window-scenes.js, the hands in window-hands.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { tidy, merge, lean, weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { getGroup, getSheet, resolveSheetDir, buildSourceIndex, sheetTours, writeCompactJSON, writeStage } = require("./common");
const G = require("./window-glass");
const V = require("./window-scenes");
const H = require("./window-hands");
const { child } = require("./cast-child");
const { f, l } = require("./cast-room");
const { group, belongs: of, box } = K;
const { LIGHTS: { left: L, middle: M, right: R }, TOP, FOOT, HOLE, came, cell, bent, band } = G;

const SHEET = "wuthering-heights-window";
const HIM = "Heathcliff outside", THEM = "Two Catherines at the window", BED = "One lattice, three nights";
const TINT = { [HIM]: "#5f819a", [THEM]: "#c8502a", [BED]: "#b98a2e" };
// Single-stop ownership: each vignette and its caption light up on their own stop (and on full-tour view)
// and dim cleanly when viewing any other stop or tour.
const H_OUT = "tour-heathcliff-outside", C_GLS = "tour-catherines-glass", SAME = "tour-same-lattice";
const OWN = {
  raid: `${H_OUT}/ev-08`,
  stranger: `${H_OUT}/ev-15`,
  coffin: `${H_OUT}/ev-39`,
  face: `${H_OUT}/ev-40`,
  calling: `${H_OUT}/ev-35`,
  rain: [`${H_OUT}/ev-37`, `${SAME}/ev-37`],
  delirium: `${C_GLS}/ev-17`,
  crags: `${C_GLS}/ev-41`,
  casement: `${C_GLS}/ev-28`,
  fir: [`${C_GLS}/ev-50`, `${SAME}/ev-50`],
  pane: `${C_GLS}/ev-42`,
  last: `${C_GLS}/ev-38`,
  hand: `${SAME}/ev-35`,
};

const slim = (part) => merge(lean(part, { off: 0.36, under: 420 }), { crisp: 0, reach: 0.3, tiny: 1.5, back: 1500 });
// The lead between the scenes. A broad band carries words.
const B = {
  l1: bent([[L[0], 292], [130, 306], [230, 314], [330, 306], [L[1], 290]]), l2: bent([[L[0], 470], [140, 462], [230, 459], [330, 455], [L[1], 440]]), l3: bent([[L[0], 606], [130, 620], [230, 624], [330, 622], [L[1], 632]]), l4: bent([[L[0], 772], [L[1], 772]], 2),
  r1: bent([[R[0], 342], [1080, 332], [1170, 330], [1270, 336], [R[1], 350]]), r2: bent([[R[0], 482], [1080, 494], [1170, 500], [1270, 498], [R[1], 488]]), r3: bent([[R[0], 772], [R[1], 772]], 2),
  a: bent([[262, 446], [246, 500], [226, 560], [232, 634]]), b: bent([[204, 612], [212, 660], [232, 720], [226, 790]]), c: bent([[1134, 322], [1114, 380], [1120, 440], [1144, 508]]),
  m1: bent([[M[1] + 4, 556], [868, 574], [800, 616], [748, 676], [722, 734], [712, 792]]), m2: bent([[704, 772], [M[1], 772]], 2), m3: bent([[618, TOP - 4], [615, 120], [611, 160], [604, 188], [598, 209]]), m4: bent([[M[0], 206], [520, 208], [601, 203]]),
};
// What stands out there, seen through old glass: hair in the wind, a face, and a frock that the dark takes back.
function outside() {
  const [x, y] = [694, 262], c = child("catherine-earnshaw", { state: "child", x, y, scale: 1.5, turn: 3, much: 1, change: { style: "tresses", mouth: "soft", flush: 0, brow: "worn" } });
  const grey = (t) => C.mix("#1b3042", "#cfdfe8", 0.05 + 0.44 * [1, 3, 5].reduce((n, i, k) => n + (parseInt(t.slice(i, i + 2), 16) / 255) * [0.3, 0.59, 0.11][k], 0));
  const seen = C.within(merge(c, { crisp: 60, reach: 0.4, tiny: 6 }), [M[0], TOP, M[1], 392]), low = (part) => Math.min(...part.points.map((p) => p[1])) > y - 22; // the frock is hardly there
  // Her hair is blown out to the left, thin and uneven, and the snow goes with it.
  const wind = [[-104, 150, 3.4, 0.2], [-78, 212, 5, 0.34], [-70, 120, 2.4, 0.1], [-34, 184, 4.6, 0.12], [-26, 232, 2.6, 0.3], [6, 138, 3.6, 0.42], [24, 200, 2.4, 0.16]].map(([b, far, w, drop], i) => { const n = 9, p = K.times(n, (k) => { const t = k / (n - 1), d = t * (far + 50); return [x - 40 - d, y + b + d * drop + 8 * Math.sin(d / (30 + i * 3) + i * 1.1) * t ** 0.5]; }); return f(P.limb(K.smooth(p, 4), K.times(33, (k) => w * Math.min(1, 1.5 - k / 22) * (k > 30 ? 0.3 : 1) + 0.3)), ["#4a667c", "#3d596f", "#58758b"][i % 3]); });
  const gust = [[-150, -92, 30], [-204, -34, 40], [-118, -30, 22], [-186, 34, 34], [-128, 48, 26], [-226, -96, 24]].map(([a, b, k]) => f([[x + a, y + b + 1.4], [x + a + k * 0.7, y + b - 5], [x + a + k, y + b - 9], [x + a + k * 0.72, y + b - 2.6]], "#b9cad6"));
  const frock = [f([[x - 74, 330], [x - 30, 296], [x + 34, 296], [x + 74, 330], [x + 104, 560], [x + 134, FOOT], [x - 140, FOOT], [x - 106, 560]], "#22394b"), f([[x - 40, 340], [x - 16, 330], [x - 50, 600], [x - 60, FOOT], [x - 104, FOOT]], "#2b4558")];
  return { lines: [], structures: [...group(wind, gust, frock).structures, ...seen.structures.map((s) => ({ ...s, tint: low(s) ? C.mix(grey(s.tint || "#888888"), "#22394b", 0.72) : grey(s.tint || "#888888") })), ...V.snow(56, 3, [M[0], TOP, M[1], FOOT], 3.6, 1).structures] };
}
const hold = (part) => K.place(part, HOLE[0] + 14, HOLE[1] - 34, { scale: 1.26, turn: 19 });
// The broken pane: black, with a rim of splinters and a star of cracks in the panes beside it.
function hole() {
  const [x, y] = HOLE, [w, h] = G.PANE, pane = [[x, y - h / 2], [x + w / 2, y], [x, y + h / 2], [x - w / 2, y]];
  const bit = (a, b, c, t = "#8fb0c4") => group(f([a, b, c], t), l([a, c], 2, "#ffffff", [0.6, 0.6]), l([c, b], 1.4, "#dfe9ee", [0.6, 0.6]));
  return group(f(pane, "#060b10"), hold(H.wrist()), bit([x - 4, y - h / 2 + 4], [x - 34, y - 42], [x - 17, y - 34]), bit([x + 4, y - h / 2 + 4], [x + 36, y - 38], [x + 15, y - 44], "#5f819a"), bit([x - 38, y - 34], [x - w / 2 + 4, y], [x - 34, y - 6]), bit([x + 40, y - 32], [x + w / 2 - 4, y - 2], [x + 38, y - 4], "#8fb0c4"), bit([x + w / 2 - 6, y + 6], [x + 30, y + 44], [x + 40, y + 8], "#5f819a"), bit([x - w / 2 + 6, y + 6], [x - 36, y + 34], [x - 42, y + 8]),
    [[-64, -6, -104, -26], [-64, -6, -96, 12], [62, -4, 100, -30], [62, -4, 112, 6], [40, 44, 76, 66], [-40, -44, -66, -78], [36, -44, 52, -92]].map(([a, b, c, d]) => l([[x + a, y + b], [x + (a + c) / 2 + 3, y + (b + d) / 2 - 3], [x + c, y + d]], 1.8, "#dfe9ee", [0.8, 0.1])));
}
// A scene fills the panes between its bands (13 or 15 from the middle of the lead) and its narrow leads (4), and nothing
// of it lies beyond them, so that it stands in its own frame when a tour lights it alone.
const HALF = { l1: 15 }, off = (curve, d) => curve.map(([x, y]) => [x, y + d]), aside = (curve, d) => curve.map(([x, y]) => [x + d, y]);
function pane(part, [x0, x1], { top, foot, left, right }) {
  const inner = C.within(part, [x0, TOP, x1, FOOT]);
  return cell(inner, { top: top && off(B[top], (HALF[top] || 13) - 0.5), foot: foot && off(B[foot], 0.5 - (HALF[foot] || 13)), left: left && aside(B[left], 3.4), right: right && aside(B[right], -3.4) });
}
function scene() {
  const near = (x, y) => Math.abs(x - HOLE[0]) < 2 && Math.abs(y - HOLE[1]) < 2;
  return group(
    of(OWN.raid, pane(V.children(L[0], L[1], TOP, 314), L, { foot: "l1" })), of(OWN.stranger, pane(V.stranger(L[0], L[1], 292, 462), L, { top: "l1", foot: "l2" })),
    of(OWN.delirium, pane(V.leaning(L[0], 264, 440, 624), L, { top: "l2", foot: "l3", right: "a" })), of(OWN.coffin, pane(V.coffin(226, L[1], 440, 622), L, { top: "l2", foot: "l3", left: "a" })),
    of(OWN.crags, pane(V.nursery(L[0], 234, 606, 768), L, { top: "l3", foot: "l4", right: "b" })), of(OWN.casement, pane(V.climbing(204, L[1], 620, 768), L, { top: "l3", foot: "l4", left: "b" })),
    of(OWN.face, pane(V.face(R[0], R[1], TOP, 344), R, { foot: "r1" })), of(OWN.fir, pane(V.escape(966, 1148, 330, 500), R, { top: "r1", foot: "r2", right: "c" })), of(OWN.pane, pane(V.drawing(1114, R[1], 330, 494), R, { top: "r1", foot: "r2", left: "c" })), of(OWN.last, pane(V.evening(R[0], R[1], 482, 762), R, { top: "r2", foot: "r3" })),
    came(B.a, 9), came(B.b, 9), came(B.c, 9), of(OWN.raid, band(B.l1, 31), V.fists((L[0] + L[1]) / 2, 299)), of(OWN.stranger, band(B.l2)), of([OWN.delirium, OWN.coffin], band(B.l3)), of([OWN.crags, OWN.casement], band(B.l4)), of(OWN.face, band(B.r1)), of([...OWN.fir, OWN.pane], band(B.r2)), of(OWN.last, band(B.r3)),
    of(OWN.hand, f(box(M[0], TOP, M[1] - M[0], FOOT - TOP), "#0b131b"), G.diamonds(M, [TOP, FOOT], outside(), { skip: near, plain: (x, y) => Math.abs(x - 700) < 100 && y < 330 }), hole(), G.leading(M, [TOP, FOOT])),
    of(OWN.calling, C.within(cell(V.calling(M[0], 624, TOP, 210), { foot: off(B.m4, -12.5), right: aside(B.m3, -3.4) }), [M[0], TOP, M[1], FOOT]), band(B.m4), came(B.m3, 9)), of(OWN.rain, C.within(cell(V.rain(706, M[1], 552, 762), { left: aside(B.m1, 3) }), [M[0], TOP, M[1], 759]), came(B.m1, 9), band(B.m2)),
    G.stone(), G.ledge(), K.place(G.books(0, 0), 1212, 882, { scale: 0.84 }), G.candle(434, 890),
    of(OWN.hand, hold(H.thumb()), K.place(H.his(), HOLE[0] - 62, HOLE[1] - 26, { scale: 1.2, turn: 6 }), hold(H.hers())));
}
// The wall that the three lights are let into. It lies behind everything that is drawn in them.
const wall = () => group([[14, 452], [420, 546], [934, 452]].map(([x, w]) => K.shape(box(x, 40, w, 916), "masonry", G.STONE.mid)));

// ---- the words ----
const NOTES = { // in the lead under each hour: the middle, the line and the size
  hand: [700, 33, 24], raid: [230, 322.6, 16.4], stranger: [230, 464.4, 16.4], delirium: [138, 624.6, 15.6], coffin: [324, 627.6, 15.6], crags: [130, 777.4, 15.6], casement: [314, 777.4, 15.6],
  face: [1170, 335.6, 16.4], fir: [1060, 496.4, 15.6], pane: [1254, 503.6, 15.6], last: [1170, 777.6, 16.4], rain: [820, 777.6, 16], calling: [530, 212.6, 16],
};
function words(sheet, say) {
  const out = {}, put = (text, x, y, size, kind = "plain", more = {}) => { if (out[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); out[text] = { at: [K.round(x), K.round(y)], size, ...(kind && { kind }), ...more }; };
  put(sheet.name, 796, 930, 34, "");
  put(sheet.subtitle, 206, 936, 17);
  put(`${sheet.title} · ${sheet.author}`, 1180, 936, 17.4);
  for (const [key, [x, y, size]] of Object.entries(NOTES)) put(say(key), x, y, size, "plain", { of: OWN[key] });
  return out;
}

// ---- the tours ----
const STOPS = {
  "tour-heathcliff-outside/ev-08": [232, 226], "tour-heathcliff-outside/ev-15": [272, 402], "tour-heathcliff-outside/ev-39": [312, 520], "tour-heathcliff-outside/ev-40": [1318, 190], "tour-heathcliff-outside/ev-35": [566, 174], "tour-heathcliff-outside/ev-37": [894, 728],
  "tour-catherines-glass/ev-17": [196, 536], "tour-catherines-glass/ev-41": [158, 706], "tour-catherines-glass/ev-28": [352, 700], "tour-catherines-glass/ev-50": [1097, 464], "tour-catherines-glass/ev-42": [1226, 440], "tour-catherines-glass/ev-38": [1112, 742],
  "tour-same-lattice/ev-50": [1078, 462], "tour-same-lattice/ev-35": [706, 366], "tour-same-lattice/ev-37": [908, 742],
};
const bend = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 - 14)];
function generate(out) {
  const dir = resolveSheetDir(SHEET, out), source = getGroup(), { sheet } = getSheet(SHEET), { say } = sheetWords(source, SHEET), { byId } = source;
  const about = buildSourceIndex(source, sheet.sources), src = buildSourceIndex(source), settlements = {}, passages = new Map();
  const routes = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      const event = byId.events.get(stop.event_id), at = STOPS[stop.id];
      if (!at) throw Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      if (settlements[stop.place]) throw Error(`${SHEET}: two stops are called ${stop.place}`);
      settlements[stop.place] = { at, minZoom: 16, kind: "illustrated" };
      return { id: stop.id, place: stop.place, label: stop.place, locator: stop.locator || event.locator, note: stop.note || event.note, refs: src.refs(stop.refs || event.refs) };
    });
    visits.slice(1).forEach((v, n) => { const from = visits[n].place, to = v.place; passages.set(`${from}>${to}`, { from, to, via: [bend(settlements[from].at, settlements[to].at)], mode: "sea" }); });
    return { name: tour.name, tint: TINT[tour.name], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  const art = tidy(group(wall(), slim(scene()))), titles = words(sheet, say), volume = sheet.books?.[0] || {};
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = [{ title: volume.title || sheet.title, ...(volume.limits && { limits: volume.limits }), sources: src.list, routes }], places = { settlements, titles };
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"] };
  tagSheet(source, SHEET, { geography, places, books });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", [...passages.values()]], ["book-01.json", books[0]]]) writeCompactJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return dir;
}

module.exports = { generate, scene: () => tidy(group(wall(), slim(scene()))) };
if (require.main === module) { const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json")); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
