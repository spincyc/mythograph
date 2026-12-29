// Three Weeks under One Moon: the whole of The War of the Worlds as one country under one sky. It begins in the dusk of a Friday on
// Horsell Common and ends in the sunrise on Primrose Hill; the moon of every night is in the sky, seven green stars come down, and
// below the ground lie the fifteen days in the house at Sheen.
// Names, dates, notes and citations come from sources/war-worlds. The sky is in timeline-air.js, the land in timeline-land.js, the
// house in timeline-house.js, and what happens in timeline-acts.js. Machines, ship and people are the cast of the set (cast.js).
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, merge, lean, weigh, faults, writeJSON } = require("../../kit/write");
const { sheetWords, tagSheet, sheetBooks } = require("../../kit/source");
const { getGroup, getSheet, resolveSheetDir, buildSourceIndex, sheetTours, writeStage } = require("./common");
const { scene, TINT } = require("./timeline-scene");
const A = require("./timeline-air");

const SHEET = "war-worlds-timeline";

const slim = (part) => merge(lean(part, { off: 0.29, under: 420 }), { crisp: 0, reach: 0.23, tiny: 1, back: 1500 });

// ---- the words ----
function words(sheet, say) {
  const out = {}, put = (text, x, y, size, more = {}) => { if (out[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); out[text] = { at: [x, y], size, kind: "plain", ...more }; };
  const told = { kind: "warning" }; // what happens there
  const [first, second] = say("name").split(" / ");
  put(first, 932, 58, 37, { kind: undefined }); put(second, 932, 98, 37.2, { kind: undefined }); /* the wider line is the larger, so a phone opens on all of it */ put(`${sheet.title} · ${sheet.author}`, 932, 126, 17.6);
  // The weekdays hang under the moons of their nights.
  for (const [key, x, y] of [["friday", 42, 280], ["saturday", 246, 226], ["sunday", 466, 284], ["monday", 604, 200], ["tuesday", 662, 176], ["wednesday", 732, 164], ["thursday", 800, 178], ["ten-nights", 1096, 214], ["third-wednesday", 1152, 398], ["fourth-friday", 1314, 282]]) put(say(key), x, y, 15.4);
  put(say("moon-thin"), 466, 304, 16.4); put(say("moon-bright"), 764, 255, 17.6, { wrap: 17 }); put(say("moon-late"), 1152, 418, 16.4);
  put(say("mars"), 196, 60, 16.4);
  // Each star carries the name of the place where it falls.
  for (const [key, t] of [["horsell", 0.5], ["pines", 0.5], ["pyrford", 0.8], ["bushey", 0.5], ["sheen", 0.42], ["wimbledon", 0.55], ["primrose", 0.5]]) { const [x, y, angle] = A.along(A.FALLS[key], t, 13); put(say(key), x, y, 17, { angle }); }
  put(say("flag"), 70, 846, 16.4, told); put(say("engine"), 328, 690, 17, { ...told, wrap: 20 }); put(say("church"), 546, 836, 16.4, told); put(say("smoke"), 568, 646, 19, told);
  put(say("brother"), 738, 634, 17, { ...told, wrap: 16 });
  put(say("under"), 868, 764, 22); put(say("one-day-coal"), 1022, 862, 15.4, { ...told, wrap: 12 }); put(say("weed-red"), 1012, 710, 16.4, told); put(say("weed-white"), 1216, 730, 16.4, told);
  put(say("slain"), 1300, 680, 17, { ...told, wrap: 24 }); put(say("lost"), 1228, 802, 17, { ...told, wrap: 11 });
  return out;
}

// ---- the tours ----
// Where each stop stands: beside what it tells of, and never on a face.
const STOPS = {
  "ev-first-flare": [88, 66], "ev-ottershaw-vigil": [70, 92], "ev-cyl1-impact": [142, 800], "ev-heat-ray-deputation": [104, 742], "ev-cyl2-impact": [246, 650], "ev-cyl3-tripods": [388, 868], "ev-shepperton-kill": [592, 742], "ev-halliford-smoke": [548, 626], "ev-cyl4-bushey": [588, 622], "ev-cyl5-sheen": [652, 696], "ev-cyl7-primrose": [722, 534], "ev-thunder-child": [768, 548], "ev-sheen-gunfire": [802, 868], "ev-late-moon": [1062, 616], "ev-cry-stops": [1142, 566], "ev-primrose-hill": [1232, 622], "ev-reunion": [1264, 874],
  "ev-london-sunday": [690, 503], "ev-london-alarm": [640, 568], "ev-barnet-crossing": [715, 585], "ev-cyl6-wimbledon": [668, 540], "ev-steamer": [862, 522], "ev-flying-shape": [764, 450],
  "ev-sheen-first-man": [684, 810], "ev-curate-death": [936, 814], "ev-coal-cellar": [1046, 886], "ev-sheen-stillness": [1092, 850], "ev-sheen-escape": [1104, 712],
};
const bend = ([a, b], [c, d]) => [K.round((a + c) / 2 - (d - b) * 0.08), K.round((b + d) / 2 + Math.abs(c - a) * 0.06)];

function generate(out) {
  const dir = resolveSheetDir(SHEET, out), source = getGroup(), { sheet } = getSheet(SHEET), { say } = sheetWords(source, SHEET), { byId } = source;
  const about = buildSourceIndex(source, sheet.sources), src = buildSourceIndex(source), settlements = {}, passages = new Map();
  const [volume] = sheetBooks(source, SHEET);
  const tours = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      const at = STOPS[stop.event_id]; if (!at) throw Error(`${SHEET}: ${stop.event_id} has no place on the sheet`);
      settlements[stop.place] = { at, minZoom: 16, kind: "illustrated" };
      const event = byId.events.get(stop.event_id);
      return { id: stop.id, place: stop.place, label: stop.place, locator: stop.locator || event.locator, note: stop.note || event.note, refs: src.refs(stop.refs || event.refs) };
    });
    visits.slice(1).forEach((v, n) => { const from = visits[n].place, to = v.place; passages.set(`${from}>${to}`, { from, to, via: [bend(settlements[from].at, settlements[to].at)], mode: "sea" }); });
    return { name: tour.name, tint: TINT[tour.name], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  const art = tidy(slim(scene())), places = { settlements, titles: words(sheet, say) };
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = [{ title: volume.title, unit: volume.unit, series: volume.series, limits: volume.limits, sources: src.list, routes: tours }], legs = [...passages.values()];
  const wrong = faults({ id: sheet.sheet_id, name: sheet.name, note: sheet.note, sources: about.list, geography, places, passages: legs, books });
  if (wrong.length) throw Error(wrong.join("\n"));
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"] };
  tagSheet(source, SHEET, { geography, places, books });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", legs], ["book-01.json", books[0]]]) writeJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return dir;
}

module.exports = { generate, SHEET };
if (require.main === module) { const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json")); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
