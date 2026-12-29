// "Four Miles of Moor": the country of Wuthering Heights as one looks at it from high above Thrushcross Grange, on the evening of
// September 1802 when Lockwood walks up for the last time. The sun has gone down behind the Grange. Only Penistone Crags still
// have it, so gold belongs to them and to nothing else. The farm stands black before the last of the sky, and between it and the
// pale house in the trees lie the road with the white stones, the guide-post, the kirk and two miles of park.
// Names, dates, notes and citations come from sources/wuthering-heights. The land is in moors-land.js, the houses and the trees
// in moors-built.js, the people of the tours in moors-tours.js, and moors-scene.js puts it all together.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, merge, lean, weigh, faults } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { getGroup, getSheet, resolveSheetDir, buildSourceIndex, sheetBooks, sheetTours, writeCompactJSON, writeStage } = require("./common");
const L = require("./moors-land");
const { NIGHT, YARD, ROCKS } = require("./moors-tours");
const { scene } = require("./moors-scene");

const SHEET = "wuthering-heights-moors";
const slim = (part) => merge(lean(part, { off: 0.24, under: 420 }), { crisp: 0, reach: 0.2, tiny: 1, back: 1500 });
const TINT = { [NIGHT]: "#8fb0c4", [YARD]: "#9aa88f", [ROCKS]: "#b9869f", Heathcliff: "#7d6b8f", Catherine: "#c46a5a", Cathy: "#d8d0b8", Hareton: "#a9764a", Nelly: "#7f9a78", Lockwood: "#6fa3b8" };

// ---- where the places are ----
const SPOTS = {
  "wuthering-heights": [462, 345], "thrushcross-grange": [452, 884], "penistone-crags": [824, 338], "the-nab": [520, 424], "limed-stones-road": [582, 582], "sand-pillar-guidepost": [764, 622], "gimmerton-kirk": [1060, 630],
  "three-headstones": [922, 622], liverpool: [30, 470], "london-and-south": [1366, 876],
};
// The visits that a journey makes on this sheet, in the order of the book. Rooms count as the house they are in, and of two
// visits that follow each other at one house the sheet takes one.
const HOUSE = (id) => (id.startsWith("wh-") ? "wuthering-heights" : id.startsWith("grange-") ? "thrushcross-grange" : id);
const VISITS = {
  heathcliff: ["liverpool-foundling", "grange-window-spy", "three-year-vanish", "grange-return", "mortgage-seizure", "grave-opening", "lattice-death", "burial-corner"],
  "catherine-earnshaw": ["garret-rebel", "crags-wild", "grange-five-weeks", "kitchen-confession", "kirk-wedding", "sickroom-death", "corner-grave"],
  "cathy-linton": ["birth-grange", "crags-trespass", "lintel-taunt", "guidepost-ambush", "prison-garret", "edgar-vigil", "widow-garden", "grange-return"],
  "hareton-earnshaw": ["birth", "moor-meetings", "name-over-door", "grange-future"],
  "nelly-dean": ["foster-childhood", "grange-post", "isabella-check", "fireside-tale", "heights-return"],
  "mr-lockwood": ["grange-lease", "storm-box-bed", "snow-road", "illness-listening", "jan-notice", "london-break", "sept-return", "headstones-close"],
};
// The stretches of road between two places, each in the direction in which moors-land.js lists it, or backwards with a minus.
const WAY = {
  "thrushcross-grange>wuthering-heights": ["drive", "wall", "low", "steep", "brow"], "wuthering-heights>penistone-crags": ["beyond"], "penistone-crags>thrushcross-grange": ["-beyond", "-brow", "-steep", "-low", "-wall", "-drive"],
  "wuthering-heights>gimmerton-kirk": ["-brow", "-steep", "-low", "high"], "gimmerton-kirk>thrushcross-grange": ["-high", "-wall", "-drive"], "thrushcross-grange>three-headstones": ["drive", "wall", "high"], "wuthering-heights>three-headstones": ["-brow", "-steep", "-low", "high"],
  "wuthering-heights>the-nab": ["-brow"], "wuthering-heights>limed-stones-road": ["-brow", "-steep", "-low"], "limed-stones-road>thrushcross-grange": ["-low", "-wall", "-drive"],
};
// The road from a to b: whole stretches, cut off where the two places are.
function route(a, b) {
  const line = WAY[`${a}>${b}`].flatMap((k) => (k[0] === "-" ? [...L.WAYS[k.slice(1)][0]].reverse() : L.WAYS[k][0])).filter((p, i, all) => !i || String(p) !== String(all[i - 1]));
  const near = (p) => line.reduce((best, q, i) => (K.dist(p, q) < K.dist(p, line[best]) ? i : best), 0), [i, j] = [near(SPOTS[a]), near(SPOTS[b])];
  return line.slice(i + 1, j);
}

// ---- the words ----
function words(sheet, byId, say) {
  const out = {}, put = (text, x, y, size, kind = "plain", more = {}) => { if (out[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); out[text] = { at: [x, y], size, ...(kind && { kind }), ...more }; };
  const name = (id, x, y, size, kind = "plain") => put(byId.places.get(id).name, x, y, size, kind);
  put(sheet.name, 214, 62, 30, ""); put(`${sheet.title} · ${sheet.author}`, 214, 92, 17.6);
  name("penistone-crags", 1118, 98, 21, "polity"); put(say("crags"), 1118, 121, 17.6); put(say("cave"), 962, 316, 17); put(say("beyond"), 724, 359, 17);
  name("wuthering-heights", 440, 208, 21, "polity"); put(say("heights"), 440, 231, 17.6);
  name("the-nab", 424, 426, 18); put(say("nab"), 398, 458, 17); put(say("liverpool"), 46, 498, 17, "plain", { align: "left" }); put(say("london"), 1246, 905, 17);
  put(say("stones"), 634, 548, 17, "plain", { wrap: 20 }); name("blackhorse-marsh", 206, 552, 17.6); put(say("marsh"), 420, 649, 17);
  name("sand-pillar-guidepost", 752, 567, 17.6); put(say("north"), 734, 588, 16.4); put(say("east"), 807, 645, 16.4); put(say("south"), 766, 658, 16.4);
  put(say("graves"), 926, 497, 17, "plain", { wrap: 14 }); name("gimmerton-kirk", 1066, 502, 17.6); name("gimmerton-village", 1316, 430, 17.6); name("gimmerton-beck", 1206, 692, 17.6);
  name("thrushcross-park", 806, 782, 18); put(say("park"), 806, 804, 17);
  name("thrushcross-grange", 446, 914, 21, "polity"); put(say("window"), 446, 934, 17);
  return out;
}

// ---- the tours ----
// Where each stop stands, beside its people and never on them.
const STOPS = {
  "tour-crossings/ev-08": [204, 650], "tour-crossings/ev-22": [360, 562], "tour-crossings/ev-35": [684, 590], "tour-crossings/ev-38": [1002, 594],
  "tour-kirkyard/ev-48": [1012, 676], "tour-kirkyard/ev-46": [868, 532], "tour-kirkyard/ev-32": [988, 574], "tour-kirkyard/ev-38": [1027, 598],
  "tour-crags-road/ev-25": [894, 410], "tour-crags-road/ev-27": [238, 406], "tour-crags-road/ev-29": [660, 400], "tour-crags-road/ev-45": [448, 522],
};

function generate(out) {
  const dir = resolveSheetDir(SHEET, out), source = getGroup(), { sheet } = getSheet(SHEET), { say } = sheetWords(source, SHEET), { byId } = source;
  const about = buildSourceIndex(source, sheet.sources), src = buildSourceIndex(source), settlements = {}, passages = new Map(), nameOf = (id) => byId.places.get(id).name;
  const [volume] = sheetBooks(source, SHEET);
  const journeys = volume.routes.map((r) => {
    const own = byId.itineraries.get(`wuthering-heights/${r.key}`).visits, legs = VISITS[r.key].map((id) => own.find((v) => v.id.endsWith(`/${id}`)) || (() => { throw Error(`${SHEET}: ${r.key} has no visit ${id}`); })());
    const visits = legs.map((v) => { const id = HOUSE(v.place_id); settlements[nameOf(id)] = { at: SPOTS[id], minZoom: 16, kind: "illustrated" }; return { id: v.id, place: nameOf(id), label: v.label, locator: v.locator, note: v.note, refs: src.refs(v.refs) }; });
    legs.slice(1).forEach((v, n) => {
      const [a, b] = [HOUSE(legs[n].place_id), HOUSE(v.place_id)], key = `${nameOf(a)}>${nameOf(b)}`;
      if (passages.has(key) || passages.has(`${nameOf(b)}>${nameOf(a)}`)) return;
      const far = [a, b].includes("liverpool") ? "conn-wh-liverpool" : [a, b].includes("london-and-south") && "conn-grange-london";
      passages.set(key, { from: nameOf(a), to: nameOf(b), ...(far ? { break: byId.connections.get(far).break } : { via: WAY[`${a}>${b}`] ? route(a, b) : route(b, a).reverse(), mode: "land" }) });
    });
    return { name: r.name, tint: TINT[r.name], ...(r.major && { major: true }), ...(r.time && { time: r.time }), ...(r.aliases?.length && { aliases: r.aliases }), note: r.note, refs: src.refs(r.refs), stops: visits.map((v) => v.place), visits };
  });
  const tours = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      if (!STOPS[stop.id]) throw Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at: STOPS[stop.id], minZoom: 16, kind: "illustrated" };
      const event = byId.events.get(stop.event_id);
      return { id: stop.id, place: stop.place, label: stop.place, locator: stop.locator || event.locator, note: stop.note || event.note, refs: src.refs(stop.refs || event.refs) };
    });
    // Between two stops lie years or a night, and nobody goes from one to the next. So the line breaks, and the reader comes close to every scene.
    visits.slice(1).forEach((v, n) => { const from = visits[n].place, to = v.place, toId = tour.stops[n + 1].event_id; passages.set(`${from}>${to}`, { from, to, break: sheet.wording?.breaks?.[toId] || byId.events.get(toId).calendar_date }); });
    return { name: tour.name, tint: TINT[tour.name], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  const art = tidy(slim(scene())), places = { settlements, titles: words(sheet, byId, say) };
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = [{ title: volume.title, unit: volume.unit, series: volume.series, limits: volume.limits, sources: src.list, routes: [...tours, ...journeys] }], legs = [...passages.values()];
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
