// "The Black Sword and the Gray": Eterne and the stolen sword lie crossed over the whole sheet and
// part it into four fields. On the black blade stand those who have her, in their order, and out
// of her edge rise the dead; on the edge of the gray one stand those who have it. Where the two
// cross, two men change them. Names, notes, tours and citations come from sources/wizard-knight.
// The swords are in oaths-swords.js, what lies behind them in oaths-fields.js, the dead in
// oaths-dead.js, the bearers in oaths-borne.js and oaths-stolen.js, the tent in oaths-tent.js,
// and the promise in the forest in oaths-promise.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { lean, tidy, weigh } = require("../../kit/write");
const { tagSheet, sheetWords } = require("../../kit/source");
const letters = require("../../../atlas/render/labels");
const { loadWKGroup, loadWKSheet, buildSourceIndex, sheetTours, resolveSheetDir, writeCompactJSON, writeStage } = require("./common");
const B = require("./oaths-swords");
const G = require("./oaths-fields");
const D = require("./oaths-dead");
const T = require("./oaths-tent");
const E = require("./oaths-borne");
const R = require("./oaths-stolen");
const V = require("./oaths-promise");
const { group, belongs } = K;

const SHEET = "wizard-knight-oaths";
const { eterne, gray } = B;
const over = (x, up = 44) => [x, Math.round(eterne.at(x) + 18 - up + 26)], beside = (x, up = 46) => [x, Math.round(R.edge(x) - up)];

// Where a visit goes.
const STOPS = {
  "promised/ravd": [424, 860], "promised/vow": [600, 838], "promised/broken": [1206, 862], "promised/mace": [1300, 812], "promised/tale": over(284), "promised/voice": [738, 852], "promised/well": [518, 620], "promised/dead": [398, 530], "promised/unworthy": [280, 556],
  "given/svon": [664, 580], "given/thrown": [746, 497], "given/leort": over(716), "given/ships": [82, 396], "given/loth": [74, 470], "given/taken": over(780), "given/bridge": [1128, 112], "given/tent": [832, 262], "given/ford": over(1072),
  "stolen/uri": beside(384), "stolen/escan": beside(488), "stolen/redhall": beside(612, 80), "stolen/fates": [1102, 516], "stolen/wall": beside(656), "stolen/tent": [912, 262], "stolen/caan": beside(1242),
};

function scene([promised, given, stolen]) {
  const black = [promised, given], both = [given, stolen], of = belongs, last = R.caan();
  return group(G.night(), G.mist(), G.evening(), G.wood(), of(given, T.maidens()), of(both, T.tent()), of(given, D.ships(), D.riders()), of(black, D.far(), D.third(), D.second()), D.closing(), of(black, D.front(), D.breath()),
    of(promised, V.scabbard(), V.fire(), V.vow(), V.mace(), V.broken(), V.toug()),
    of(black, B.blackHilt(), B.blackBlade(E.STONES)), of(promised, E.weland(), E.skoll(), E.dragon(), E.able()), of(given, E.svon(), E.leort(), E.king(), E.ford()),
    of(stolen, R.chest(), R.uri(), R.escan(), R.rain(), R.redhall(), R.wall(), R.helms(), last.men), R.flood(), of(stolen, last.splash, B.grayBlade(), B.grayHilt()), of(both, T.men()), G.unknown());
}

// ---- the words ----
// The two swords have their names; so has everybody who bears one. A caption says what a picture
// cannot, and all the rest is told where a visit is opened.
const SWORD = 25, NAME = 17.6, SAID = 17;
// Along the blades the names lean with the steel: x is where the middle stands under the edge.
const LEANING = {
  weland: [eterne, 304, 84], skoll: [eterne, 402, 84], grengarm: [eterne, 494, 84], able: [eterne, 580, 84], svon: [eterne, 656, 84], leort: [eterne, 722, 84], arnthor: [eterne, 810, 84],
  helms: [gray, 1106, 50], caan: [gray, 1250, 48],
};
// Elsewhere they stand level: x, the first line, the most letters in a line, and the size.
const LEVEL = {
  eterne: [112, 700, 20, SWORD], stolen: [82, 241, 10, SWORD - 3], owner: [82, 286, 16, 15.4], dead: [122, 602, 14, 18.4],
  chest: [296, 86, 14, SAID], uri: [408, 112, 18, NAME], escan: [526, 162, 18, NAME], redhall: [632, 144, 24, NAME], tent: [832, 363, 18, 16.2], maidens: [1118, 184, 22, SAID], end: [1296, 128, 20, SAID],
  ravd: [420, 919, 20, SAID], vow: [600, 919, 16, SAID], toug: [738, 919, 18, SAID], broken: [1192, 919, 14, SAID], mace: [1312, 884, 15, SAID],
};
const TELLS = new Set(["dead", "tent", "maidens", "ravd", "vow", "toug"]); // what happens, and not who or what stands there
function words(titles, say) {
  const put = (text, at, size, kind, more = {}) => { if (titles[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); titles[text] = { at: at.map(K.round), size, kind, ...more }; };
  for (const [key, [on, x, v]] of Object.entries(LEANING)) put(say(key), on(on.u(x), v), NAME, "plain", { angle: on === eterne ? -23.3 : 23.3 });
  for (const [key, [x, y, wrap, size]] of Object.entries(LEVEL)) put(say(key), [x, y + ((letters.wrapped(say(key), wrap).length - 1) * size * 1.16) / 2], size, TELLS.has(key) ? "warning" : "plain", { wrap });
}

const between = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 + 6)];
function buildOaths(out) {
  const dir = resolveSheetDir(SHEET, out), source = loadWKGroup(), { sheet } = loadWKSheet(SHEET), { say } = sheetWords(source, SHEET), { byId } = source;
  const about = buildSourceIndex(source, sheet.sources), settlements = {}, passages = new Map(), tours = sheetTours(source, SHEET), src = sheet.books.map(() => buildSourceIndex(source));
  const routes = tours.map((tour, i) => {
    const list = src[sheet.books.findIndex((b) => b.work_id === sheet.tours[i].work_id)];
    const visits = tour.stops.map((stop) => {
      const it = stop.item_id ? byId.items.get(stop.item_id) : byId.events.get(stop.event_id);
      if (!STOPS[stop.id]) throw Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at: STOPS[stop.id], minZoom: 16, kind: "illustrated" };
      return { id: stop.id, place: stop.place, label: stop.heading || it.title || it.name, locator: it.locator, note: stop.note || it.note, refs: list.refs(it.refs) };
    });
    visits.slice(1).forEach((v, n) => { const from = visits[n].place, to = v.place; if (!passages.has(`${to}>${from}`)) passages.set(`${from}>${to}`, { from, to, via: [between(settlements[from].at, settlements[to].at)], mode: "sea" }); });
    return { name: tour.name, tint: ["#1f7a3a", "#e2b13a", "#8fb6de"][i], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  const titles = { [sheet.name]: { at: [962, 738], size: 49, kind: "polity", wrap: 16 }, [sheet.subtitle]: { at: [962, 809], size: 18, kind: "plain" }, [`${sheet.title} · ${sheet.author}`]: { at: [962, 834], size: 15.4, kind: "plain" } };
  words(titles, say);

  const art = tidy(lean(scene(tours.map((t) => t.name)), { off: 0.26 }));
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = sheet.books.map((v, b) => ({ title: v.title, series: v.series, limits: v.limits, sources: src[b].list, routes: routes.filter((_, i) => sheet.tours[i].work_id === v.work_id) }));
  const places = { settlements, titles }, files = books.map((_, i) => `book-0${i + 1}.json`);
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: files };
  tagSheet(source, SHEET, { geography, places, books });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", [...passages.values()]], ...files.map((f, i) => [f, books[i]])]) writeCompactJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildOaths };
if (require.main === module) { const { bytes, limit } = buildOaths(process.argv[2]); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
