// "Three Harvest Moons": thirty years of Wuthering Heights as one moor under one sky, from the harvest of 1771 to September 1802.
// The book prints hardly a date, but Nelly always knows what the weather was, so the years stand here in their weather. Three great
// moons hang over them. Below the ridge lie the lands of the two houses, and the shadow of the man who takes them both.
// Names, dates, notes and citations come from sources/wuthering-heights. The sky is in timeline-sky.js, the ridge and the lands in
// timeline-ground.js, the people in timeline-people.js, the scenes of the tours in timeline-tours.js; timeline-scene.js joins them.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, merge, lean, weigh, faults } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { getGroup, getSheet, resolveSheetDir, buildSourceIndex, sheetBooks, sheetTours, writeCompactJSON, writeStage } = require("./common");
const { MOONS, WEEK, HOUSES, HEARD, WEATHER } = require("./timeline-tours");
const S = require("./timeline-sky");
const { scene } = require("./timeline-scene");

const SHEET = "wuthering-heights-timeline";
const slim = (part) => merge(lean(part, { off: 0.24, under: 420 }), { crisp: 0, reach: 0.2, tiny: 1, back: 1500 });
const TINT = { [MOONS]: "#d9d2ae", [WEEK]: "#9cc0c9", [HOUSES]: "#a3939a", [HEARD]: "#c98d5e", [WEATHER]: "#7fa8bd" };

// ---- the words ----
function words(sheet, say) {
  const out = {}, put = (text, x, y, size, kind = "plain", more = {}) => { if (out[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); out[text] = { at: [x, y], size, ...(kind && { kind }), ...more }; };
  put(sheet.name, 246, 64, 31, ""); put(`${sheet.title} · ${sheet.author}`, 246, 95, 17.6);
  // Each moon has its words above it. Under every other scene stands its season, and below that what happened, in one line or two.
  for (const [key, x, y] of [["moon-1", 594, 152], ["moon-2", 1046, 50], ["moon-3", 1292, 54]]) { put(say(`${key}-when`), x, y, 17.6); put(say(key), x, y + 24, 17); }
  for (const [key, x, wrap] of [["harvest", 68, 13], ["christmas", 180, 13], ["hay", 286, 8], ["storm", 386, 14], ["away", 496, 13], ["dark", 680], ["drift", 792, 15], ["park", 934, 12], ["blizzard", 1150, 11], ["rain", 1258, 10]]) { put(say(`${key}-when`), x, 690, 17.6); put(say(key), x, wrap ? 721 : 712, 17, "plain", wrap && { wrap }); }
  put(say("land-1"), 232, 800, 18, "plain", { align: "left" }); put(say("land-2"), 232, 872, 18, "plain", { align: "left" });
  put(say("fire"), 34, 934, 17, "plain", { align: "left" }); put(say("one"), 846, 930, 17); put(say("two"), 1052, 930, 17); put(say("next"), 1258, 930, 17);
  return out;
}

// ---- the tours ----
// Where each stop stands, beside its people and never on them.
const STOPS = {
  "tour-three-moons/ev-15": [540, 452], "tour-three-moons/ev-31": [1160, 520], "tour-three-moons/ev-51": [1168, 560], "tour-three-moons/ev-38": [1296, 470],
  "tour-march-1784/ev-20": [450, 818], "tour-march-1784/ev-21": [586, 820], "tour-march-1784/ev-48": [688, 790], "tour-march-1784/ev-46": [820, 800], "tour-march-1784/ev-40": [926, 776], "tour-march-1784/ev-22": [1166, 800],
  "tour-property-capture/ev-23": [796, 784], "tour-property-capture/ev-24": [906, 868], "tour-property-capture/ev-30": [1090, 862], "tour-property-capture/ev-31": [1184, 836], "tour-property-capture/ev-33": [1292, 844], "tour-property-capture/ev-37": [1346, 812],
  "tour-frame-vs-history/ev-35": [1098, 520], "tour-frame-vs-history/ev-07": [142, 556], "tour-frame-vs-history/ev-04": [206, 772], "tour-frame-vs-history/ev-12": [512, 560], "tour-frame-vs-history/ev-20": [716, 566], "tour-frame-vs-history/ev-36": [1222, 540], "tour-frame-vs-history/ev-38": [1290, 552],
  "tour-weather/ev-06": [142, 560], "tour-weather/ev-10": [286, 548], "tour-weather/ev-47": [352, 526], "tour-weather/ev-17": [690, 530], "tour-weather/ev-41": [882, 556], "tour-weather/ev-27": [1062, 566], "tour-weather/ev-37": [1200, 566], "tour-weather/ev-45": [1296, 552],
};
// Between two moons the way goes over the top of the next one and down to the ridge, so that the reader's view takes in both.
const OVER = Object.fromEntries([["ev-31", 1], ["ev-51", 1], ["ev-38", 2]].map(([id, i]) => [`tour-three-moons/${id}`, [[S.MOONS[i].x, S.MOONS[i].y - S.MOONS[i].r - 10], [S.MOONS[i].x, 658]]]));
const bend = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 + 14)];

function generate(out) {
  const dir = resolveSheetDir(SHEET, out), source = getGroup(), { sheet } = getSheet(SHEET), { say } = sheetWords(source, SHEET), { byId } = source;
  const about = buildSourceIndex(source, sheet.sources), src = buildSourceIndex(source), settlements = {}, passages = new Map();
  const [volume] = sheetBooks(source, SHEET);
  const tours = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      if (!STOPS[stop.id]) throw Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at: STOPS[stop.id], minZoom: 16, kind: "illustrated" };
      const event = byId.events.get(stop.event_id);
      return { id: stop.id, place: stop.place, label: stop.place, locator: stop.locator || event.locator, note: stop.note || event.note, refs: src.refs(stop.refs || event.refs) };
    });
    visits.slice(1).forEach((v, n) => { const from = visits[n].place, to = v.place; passages.set(`${from}>${to}`, { from, to, via: OVER[v.id] || [bend(settlements[from].at, settlements[to].at)], mode: "sea" }); });
    return { name: tour.name, tint: TINT[tour.name], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  const art = tidy(slim(scene())), places = { settlements, titles: words(sheet, say) };
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = [{ title: volume.title, unit: volume.unit, series: volume.series, limits: volume.limits, sources: src.list, routes: tours }], legs = [...passages.values()];
  const wrong = faults({ id: sheet.sheet_id, name: sheet.name, note: sheet.note, sources: about.list, geography, places, passages: legs, books });
  if (wrong.length) throw Error(wrong.join("\n"));
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"] };
  tagSheet(source, SHEET, { geography, places, books });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", legs], ["book-01.json", books[0]]]) writeCompactJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return dir;
}

module.exports = { generate, scene: () => tidy(slim(scene())) };
if (require.main === module) { const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json")); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
