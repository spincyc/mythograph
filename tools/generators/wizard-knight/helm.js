// "Through the Old Helm": the inside of the helm that Borda gave away. In the light of its eye
// slit stand the people whom Able looks at, and scratched into the iron under each is the same
// one as everybody else sees them. Names, notes, tours and citations come from
// sources/wizard-knight. The iron and its fire are in helm-iron.js, those in the light in
// helm-seen.js, and the scratches in helm-scratch.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, weigh } = require("../../kit/write");
const { tagSheet, sheetWords } = require("../../kit/source");
const { loadWKGroup, loadWKSheet, buildSourceIndex, sheetTours, resolveSheetDir, writeCompactJSON, writeStage } = require("./common");
const C = require("./cast");
const I = require("./helm-iron");
const V = require("./helm-seen");
const S = require("./helm-scratch");

const SHEET = "wizard-knight-helm";
const { group, belongs } = K;

// Who is scratched where: key of the words, x and foot of the figure, what is drawn, and the
// place in the light above that a visit goes to. The feet stand at two heights, as if somebody
// had cut one after another wherever there was room.
const SIZE = 1.06;
const cut = (who, state, more) => (x, y, seed) => S.person(who, seed, { state, x, y, scale: SIZE, ...more });
// The same stance on the iron as in the light, wherever the light keeps it.
const posed = (hands, pose = "stand") => ({ pose: { ...C.POSES[pose], hands } });
const SCRATCHED = {
  uri: { at: [168, 764], light: [204, 470], draw: (x, y, n) => group(S.scratch(C.org({ x: x - 58, y, scale: 1.0 }), { seed: n + 40, tint: "#6d5f4e", w: 1 }), cut("uri", "aelf", { pose: { hip: [0, -47], chest: [-3, -75], legs: [[[8, -28], [14, -8], 20], [[-4, -26], [-12, -8], 30]], hands: [[20, -88], [-18, -70]], tilt: 14 } })(x, y, n)) },
  gylf: { at: [288, 798], light: [304, 545], draw: (x, y, n) => S.scratch(C.gylf({ x: x - 4, y, scale: 0.86 }), { seed: n }) },
  uns: { at: [394, 764], light: [398, 500], draw: cut("uns", "bent") },
  escan: { at: [470, 798], light: [462, 510], draw: cut("escan", null, posed([[13, -46], [14, -70]])) },
  baki: { at: [546, 764], light: [526, 500], draw: cut("baki", "aelf") },
  svon: { at: [622, 798], light: [612, 470], draw: (x, y, n) => group(cut("svon", "knight", { shieldOff: true, ...posed([[13, -56], [-21, -84]], "strike") })(x, y, n), S.halfShield(x + 13, y - 53, 1.5, n)) },
  arnthor: { at: [702, 764], draw: cut("arnthor") },
  morcaine: { at: [788, 798], light: [800, 470], draw: cut("morcaine", "princess") },
  lothur: { at: [872, 764], light: [893, 500], draw: cut("lothur") },
  gaynor: { at: [952, 798], light: [968, 540], draw: cut("gaynor", null, posed([[8, -48], [-2, -47]])) },
  ironmouth: { at: [1038, 764], light: [1050, 480], draw: cut("ironmouth", null, posed([[17, -50], [-19, -90]], "strike")) },
  disiri: { at: [1124, 798], light: [1136, 480], draw: cut("disiri", "queen") },
  valfather: { at: [1208, 764], light: [1236, 480], draw: cut("valfather", "wanderer") },
  gerda: { at: [1306, 798], light: [1330, 500], draw: (x, y, n) => group(S.scratch(S.log(x + 2, y), { seed: n }), cut("berthold", "young", { pose: "sit", flip: true })(x + 32, y, n + 1), cut("gerda", "young", { pose: "sit" })(x - 30, y + 1, n)) },
};
const GIFT = [92, 868], RIVER = [1300, 886];
// Where a visit goes. Those of the first tour are in the light, those of the second on the iron.
const lit = (key) => SCRATCHED[key].light, iron = (key) => { const [x, y] = SCRATCHED[key].at; return [x, y - 60]; };
const STOPS = {
  "seen/uri": lit("uri"), "seen/org": [90, 440], "seen/gylf": lit("gylf"), "seen/uns": lit("uns"), "seen/escan": lit("escan"), "seen/svon": lit("svon"), "seen/morcaine": lit("morcaine"), "seen/lothur": lit("lothur"), "seen/gaynor": lit("gaynor"), "seen/ironmouth": lit("ironmouth"), "seen/disiri": lit("disiri"), "seen/valfather": lit("valfather"), "seen/ben": lit("gerda"),
  "off/gift": GIFT, "off/baki": iron("baki"), "off/glad": iron("disiri"), "off/king": iron("arnthor"), "off/lothur": iron("lothur"), "off/scarecrow": [SCRATCHED.disiri.at[0], SCRATCHED.disiri.at[1] - 30], "off/river": RIVER,
};

const between = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 + 6)];

function scene(seen, off) {
  const both = [seen, off], of = { baki: both, lothur: both, disiri: both, arnthor: off }, own = (key, ...parts) => belongs(of[key] || seen, ...parts), inside = (key, ...parts) => own(key, I.through(group(...parts)));
  return group(I.light(),
    inside("uri", V.org(), V.uri(), V.grip()), inside("svon", V.svon()), inside("uns", V.uns()), inside("escan", V.escan()), inside("baki", V.baki()), inside("gylf", V.gylf()),
    inside("lothur", V.inferno()), inside("morcaine", V.morcaine()), inside("gaynor", V.gaynor()), inside("valfather", V.valfather()), inside("ironmouth", V.ironmouth()), inside("disiri", V.disiri()), inside("gerda", V.ben(), V.gerda()),
    I.iron(), I.leather(),
    Object.entries(SCRATCHED).map(([key, { at, draw }], i) => own(key, draw(...at, i + 3))),
    belongs(off, S.scratch(S.helm(...GIFT, 0.86, -7), { seed: 31 }), S.scratch(S.helm(RIVER[0], RIVER[1] - 2, 0.86, 24), { seed: 32 }), S.waves(RIVER[0], RIVER[1] + 16)));
}

const WRAP = 18;
// A name stands under its scratch, and what the caption adds to it one line lower.
function words(titles, say) {
  const put = (text, at, size, kind, wrap) => { if (titles[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); titles[text] = { at, size, kind, ...(wrap ? { wrap } : {}) }; };
  for (const [key, { at: [x, y] }] of Object.entries(SCRATCHED)) {
    const [name, rest] = say(key).split(/, (.*)/s), dx = key === "uri" ? -26 : 0;
    put(name, [x + dx, y + 21], 17, "plain");
    // A caption of two lines hangs from the same height as one of a single line.
    if (rest) put(rest, [x + dx, y + (rest.length > WRAP ? 43.5 : 36.5)], 12.6, "warning", WRAP);
  }
  put(say("ben"), [1323, 419], 12.4, "warning", 13);
  put(say("gift"), [GIFT[0], GIFT[1] + 46], 12.6, "warning", 20);
  put(say("river"), [RIVER[0], RIVER[1] + 50], 12.6, "warning", 26);
}

function buildHelm(out) {
  const dir = resolveSheetDir(SHEET, out), source = loadWKGroup(), { sheet } = loadWKSheet(SHEET), { say } = sheetWords(source, SHEET), { byId } = source;
  const [seen, off] = sheet.tours.map((t) => t.name), src = buildSourceIndex(source), about = buildSourceIndex(source, sheet.sources), settlements = {}, passages = new Map(), titles = {};
  const routes = sheetTours(source, SHEET).map((tour, i) => {
    const visits = tour.stops.map((stop) => {
      const it = stop.item_id ? byId.items.get(stop.item_id) : byId.events.get(stop.event_id);
      settlements[stop.place] = { at: STOPS[stop.id], minZoom: 16, kind: "illustrated" };
      return { id: stop.id, place: stop.place, label: stop.heading || it.title || it.name, locator: it.locator, note: stop.note || it.note, refs: src.refs(it.refs) };
    });
    visits.slice(1).forEach((v, n) => { const from = visits[n].place, to = v.place; if (!passages.has(`${to}>${from}`)) passages.set(`${from}>${to}`, { from, to, via: [between(settlements[from].at, settlements[to].at)], mode: "sea" }); });
    return { name: tour.name, tint: ["#e2b13a", "#8fb6de"][i], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  Object.assign(titles, { [sheet.name]: { at: [700, 164], size: 52, kind: "polity" }, [sheet.subtitle]: { at: [700, 192], size: 18, kind: "plain" }, [`${sheet.title} · ${sheet.author}`]: { at: [700, 216], size: 15, kind: "plain" } });
  words(titles, say);

  const art = tidy(scene(seen, off));
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const places = { settlements, titles }, volume = sheet.books[0], book = { title: volume.title, series: volume.series, limits: volume.limits, sources: src.list, routes };
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"] };
  tagSheet(source, SHEET, { geography, places, books: [book] });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", [...passages.values()]], ["book-01.json", book]]) writeCompactJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildHelm };
if (require.main === module) { const { bytes, limit } = buildHelm(process.argv[2]); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
