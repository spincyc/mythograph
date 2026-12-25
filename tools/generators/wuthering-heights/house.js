// "The House on the Hill Top": Wuthering Heights cut open in the snow. Outside it is the night in November
// 1801 on which a child wants to come in, and the storm over the roof is her hair. Inside every room shows its
// own hour, round one red hearth. The two meet at the broken pane (Ch. 3, ¶27) and over the chimney.
// Names, dates, notes and citations come from sources/wuthering-heights. The outside is in house-setting.js,
// the rooms in house-rooms.js, the people in cast.js and cast-room.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, merge, lean, weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { getGroup, getSheet, resolveSheetDir, buildSourceIndex, sheetTours, writeCompactJSON, writeStage } = require("./common");
const S = require("./house-setting");
const R = require("./house-rooms");
const { f, l } = require("./cast-room");
const { group, belongs, box } = K;

const SHEET = "wuthering-heights-house";
const HEARTH = "One hearth, four masters", CHILDREN = "The Earnshaw children", STRANGERS = "Strangers for one night", BED = "The oak bed";
const TINT = { [HEARTH]: "#c8502a", [CHILDREN]: "#b98a2e", [STRANGERS]: "#8fa6b6", [BED]: "#7f9a62" };

// ---- the stones that carry a name: the middle, the width and the line of the words ----
const SILLS = {
  "wh-1500-lintel": [297, 170, 846], "wh-the-house": [644, 92, 846], "stairs-name": [956, 88, 846], "wh-back-kitchen": [1168, 142, 846],
  "wh-oak-bed-closet": [345, 186, 598], "parlour-name": [545, 118, 598], "wh-best-room": [781, 158, 598], "wh-zillahs-chamber": [1168, 108, 598],
  "wh-twin-garrets": [1020, 130, 430],
};
const sills = () => group(Object.values(SILLS).map(([x, w, y]) => group(f(box(x - w / 2, y - 14, w, 19), "#ddd0b2"), l([[x - w / 2, y - 13], [x + w / 2, y - 13]], 2, "#fbf4e2"), l([[x - w / 2, y + 4.4], [x + w / 2, y + 4.4]], 1.8, "#6b543c"))));

// Two shapes of one colour are painted in one stroke, and where they lie over each other they must turn the same way
// round, or the sky shows through. Cut letters are many outlines in one already and stay as they are.
const turned = (part) => ({ ...part, structures: part.structures.map((s) => (new Set(s.points.map(String)).size >= s.points.length - 1 && s.points.reduce((n, [x, y], i) => { const [a, b] = s.points[(i + 1) % s.points.length]; return n + x * b - a * y; }, 0) < 0 ? { ...s, points: [...s.points].reverse() } : s)) });
const slim = (part, off = 0.5, tiny = 1.9) => merge(lean(turned(part), { off, under: 420 }), { crisp: 0, reach: off * 0.85, tiny, back: 1500 });
function scene() {
  const of = belongs;
  return group(slim(group(S.sky(), of(BED, S.storm("back")), S.thorns(), of(BED, S.firs()), S.shell(), S.snow(), of(CHILDREN, S.broken()), of(HEARTH, S.flue(), R.room()))),
    // four later hours of the main room lie under its evening of 1777, and each stop of the hearth brings one out
    slim(R.hours(), 0.66, 1.9), slim(group(of("tour-main-room/ev-06", R.evening(), R.family()), R.parlour(), of([BED, STRANGERS], R.oak()), of(STRANGERS, R.best()), of(CHILDREN, R.stairs()), of(STRANGERS, R.zillah()), of(CHILDREN, R.kitchen(), R.lumber(), R.josephs()),
      R.front(), of([BED, STRANGERS], R.pane()), of(BED, R.climber()), of([BED, STRANGERS], R.ghost()), of(BED, S.storm("front")), of(HEARTH, S.sparks()), of(CHILDREN, R.creeping()), S.flurry(), S.ground(), S.doorstep(), sills())));
}

// ---- the words ----
const NOTES = { // where a caption stands: its middle, its line, and how many letters fit when it is broken
  house: [644, 869], stairs: [956, 465, 17], settle: [1146, 640, 22], bed: [345, 461], hindley: [781, 458], zillah: [1172, 453], parlour: [566, 470, 12], garret: [893, 318], roof: [1160, 322], fir: [98, 861, 20], door: [297, 869],
};
function words(sheet, byId, say) {
  const out = {}, put = (text, x, y, size, kind = "plain", more = {}) => { if (out[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); out[text] = { at: [K.round(x), K.round(y)], size, ...(kind && { kind }), ...more }; };
  put(sheet.name, 375, 937, 31, "");
  put(sheet.subtitle, 842, 935, 17);
  put(`${sheet.title} · ${sheet.author}`, 1172, 934, 17.4);
  for (const [id, [x, , y]] of Object.entries(SILLS)) put(byId.places.get(id)?.name || say(id), x, y, 16.4);
  for (const [key, [x, y, wrap]] of Object.entries(NOTES)) put(say(key), x, y, 16, "plain", wrap && { wrap });
  return out;
}

// ---- the tours ----
const STOPS = {
  "tour-main-room/ev-06": [596, 752], "tour-main-room/ev-40": [424, 686], "tour-main-room/ev-23": [563, 712], "tour-main-room/ev-30": [823, 704], "tour-main-room/ev-38": [482, 790],
  "tour-stairs-up/ev-07": [779, 398], "tour-stairs-up/ev-09": [1072, 262], "tour-stairs-up/ev-44": [988, 744], "tour-stairs-up/ev-12": [1090, 752], "tour-stairs-up/ev-47": [1254, 226],
  "tour-strangers/ev-18": [730, 556], "tour-strangers/ev-30": [1126, 540], "tour-strangers/ev-35": [286, 520],
  "tour-oak-bed/ev-35": [252, 516], "tour-oak-bed/ev-50": [142, 738], "tour-oak-bed/ev-37": [300, 556],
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
  const art = tidy(scene()), titles = words(sheet, byId, say), volume = sheet.books?.[0] || {};
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = [{ title: volume.title || sheet.title, ...(volume.limits && { limits: volume.limits }), sources: src.list, routes }], places = { settlements, titles };
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"] };
  tagSheet(source, SHEET, { geography, places, books });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", [...passages.values()]], ["book-01.json", books[0]]]) writeCompactJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return dir;
}

module.exports = { generate, scene: () => tidy(scene()) };
if (require.main === module) { const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json")); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
