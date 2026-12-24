// "Children of Two Worlds": three old trees in one meadow, and on each of them one limb of another
// kind, bound on with cord. An oak in autumn is Griffinsford, and its strange limb is Able; the
// bough that was cut out for him grows on the little tree of his family, in a square of mown grass
// from America. The giants are a tree of ice that is rooted in Ymir, and a young oak is bound to it.
// The kings of Celidon are a copper beech with a limb that burns. Names, notes, tours and citations
// come from sources/wizard-knight. How wood, leaves, ice and fire are drawn is in genealogy-trees.js,
// the trees are in genealogy-limbs.js, the faces in genealogy-faces.js, and Ymir and the lawn in
// genealogy-meadow.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, weigh } = require("../../kit/write");
const { tagSheet, sheetWords } = require("../../kit/source");
const { loadWKGroup, loadWKSheet, buildSourceIndex, sheetTours, resolveSheetDir, writeCompactJSON, writeStage } = require("./common");
const C = require("./cast");
const L = require("./genealogy-limbs");
const M = require("./genealogy-meadow");
const N = require("./genealogy-faces");
const { lean } = require("./timeline-river");
const { group, belongs } = K;

const SHEET = "wizard-knight-genealogy";
const TINT = ["#23a455", "#e2b13a", "#ee7a2c", "#b3cd76"];

// Where a visit goes: beside the face or on the limb that it is about.
const STOPS = {
  "two-boys/cabin": [164, 862], "two-boys/name": [150, 490], "two-boys/hut": [368, 470], "two-boys/taken": [338, 784], "two-boys/again": [440, 612],
  "mothers/beach": [236, 610], "mothers/scroll": [150, 640], "mothers/speaks": [268, 716], "mothers/dream": [113, 786], "mothers/fire": [256, 540], "mothers/signed": [196, 822],
  "dragon/born": [1254, 512], "dragon/brother": [1240, 446], "dragon/sun": [1262, 398], "dragon/sister": [1262, 300], "dragon/dies": [1322, 502], "dragon/pleads": [1226, 226], "dragon/learns": [1110, 398], "dragon/ends": [1172, 414],
  "gerda/mice": [566, 350], "gerda/tale": [562, 408], "gerda/hela": [512, 352], "gerda/heimir": [656, 312], "gerda/young": [470, 650],
};

// ---- the picture ----
const DISIRI = { x: 224, y: 556, scale: 0.8, flip: true, to: [207, 510], hold: null }, MOTHER = [234, 868, 24], BEN_ONCE = [458, 384, 28], LOTHUR = [524, 700, 29];
const disiri = () => lean(C.person("disiri", DISIRI), { crisp: 60, reach: 0.4, tiny: 1.6 });
// Everybody's name hangs under his face.
const PLACE = { ...Object.fromEntries(Object.entries(N.FACES).map(([id, [x, y, r]]) => [id, [x, y + r + 9]])), mother: [MOTHER[0], MOTHER[1] + MOTHER[2] + 9], lothur: [LOTHUR[0], LOTHUR[1] + LOTHUR[2] + 13], ymir: [710, 934] };
const LATER = "The Wizard"; // whom only the second volume tells of
function scene([boys, mothers, dragon, gerda], name) {
  const of = belongs, both = [boys, mothers], faces = (...ids) => ids.map(N.face), named = (...ids) => ids.map((id) => N.scroll(name[id], ...PLACE[id]));
  const clear = Object.values(TREES).map(([x, y]) => [x, y, 118]);
  return group(M.sky([[36, 22, 392, 200], [446, 104, 660, 152]]), M.far(), M.meadow(clear), M.fallen("oak", [326, 560, 812, 940], 40, { clear }), M.fallen("beech", [980, 1236, 806, 940], 38, { seed: 9, clear }),
    L.oak.back(), of(gerda, L.young.back()), L.ice.back(), L.beech.back(), L.beech.wood(), L.ice.wood(), L.oak.wood(), of([boys, gerda], L.young.wood()), M.feet(), L.oak.front(), L.beech.front(),
    of(gerda, L.young.cord()), of(dragon, L.serpent(), L.fire(), L.fireCord()), of(both, L.orange(), disiri(), L.orangeCord(C.spots("disiri", DISIRI).hand), L.exchange([[58, 486], [55, 462], [59, 438]], [[60, 556], [60, 590], [69, 622]])),
    M.ymir(), M.overgrown(), of(LATER, named("ymir")), of(both, M.lawn(), M.small(), M.cutting(), M.smallCord()),
    of(mothers, N.maybe([[250, 694], [286, 736], [300, 792], [284, 836], [262, 856]]), N.glimpse("ben", ...BEN_ONCE, { flip: true })),
    of(both, faces("mag", "berthold-black")), of(boys, faces("bold-berthold")), of(both, faces("able", "lost-able", "ben", "father"), N.nobody(...MOTHER)),
    N.maybe([[554, 676], [582, 650]], { gap: 10 }), of(LATER, N.hearsay("lothur", ...LOTHUR, { ground: "#6d2233" })), faces("angr"), of(gerda, faces("hymir")), of([boys, gerda], faces("gerda")), of(gerda, faces("hela", "heimir")),
    faces("angrborn"), of(LATER, faces("bergelmir")), faces("gilling"), of(LATER, faces("idnn")), faces("beel", "beels-father", "pholsung"), of(dragon, faces("uthor", "dragon", "arnthor", "setr", "morcaine")),
    of(both, named("mag", "berthold-black", "able", "lost-able", "ben", "father", "mother")), of(boys, named("bold-berthold")), of([boys, gerda], named("gerda")), of(gerda, named("hymir", "hela", "heimir")),
    of(LATER, named("lothur")), named("angr", "angrborn"), of(LATER, named("bergelmir")), named("gilling"), of(LATER, named("idnn")), named("beel", "beels-father", "pholsung"), of(dragon, named("uthor", "arnthor", "setr", "morcaine")));
}

// ---- the words ----
// Whose name stands under whom. What is not a name in the sources is a caption of the sheet.
const WHO = {
  able: "able_art:Able", "bold-berthold": "bold_berthold", mag: "mag", "berthold-black": "berthold_black", ben: "ben", father: "ables_father", mother: "ables_mother", gerda: "gerda", hymir: "hymir", hela: "hela", heimir: "heimir",
  lothur: "lothur", angr: "angr", angrborn: "angrborn", bergelmir: "bergelmir", gilling: "king_gilling", beel: "lord_beel", pholsung: "pholsung", uthor: "uthor", arnthor: "arnthor", morcaine: "morcaine", ymir: "ymir",
};
const SAID = { "lost-able": "the_other_able", setr: "setr", idnn: "idnn", "beels-father": "beels_father" };
function namesOf(byId, say) {
  const of = (ref) => { const [id, alias] = ref.split(":"), who = byId.entities.get(id); if (alias && !who.aliases.includes(alias)) throw Error(`${SHEET}: ${id} is not called ${alias}`); return alias || who.name; };
  return Object.fromEntries([...Object.entries(WHO).map(([id, ref]) => [id, of(ref)]), ...Object.entries(SAID).map(([id, key]) => [id, say(key)])]);
}
// x, y and where a line breaks.
const CAPTIONS = { changed: [60, 521, 11], betrothed: [408, 550, 13], ben: [470, 444, 21], mother: [236, 922], green: [556, 134], lothur: [524, 772], dragon: [1284, 752, 14] };
const TREES = { griffinsford: [400, 866], giants: [836, 748], kings: [1118, 866] };
function words(sheet, name, say) {
  const out = {}, put = (text, at, size, kind = "plain", more = {}) => { if (out[text]) throw Error(`${SHEET}: "${text}" stands on the sheet twice`); out[text] = { at: at.map(K.round), size, kind, ...more }; };
  put(sheet.name, [212, 88], 44, "polity", { wrap: 11 });
  put(sheet.subtitle, [212, 149], 17, "plain", { wrap: 36 });
  put(`${sheet.title} · ${sheet.author}`, [212, 186], 16);
  for (const [id, text] of Object.entries(name)) put(text, [PLACE[id][0], PLACE[id][1] + 3], N.NAME);
  for (const [key, [x, y, wrap]] of Object.entries(CAPTIONS)) put(say(key), [x, y], 16.2, "warning", wrap ? { wrap } : {});
  for (const [key, at] of Object.entries(TREES)) put(say(key), at, 17.6, "polity");
  put(say("america"), [84, 926], 16, "polity");
  return out;
}

const between = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 + 6)];
function buildGenealogy(out) {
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
    return { name: tour.name, tint: TINT[i], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });
  const name = namesOf(byId, say), titles = words(sheet, name, say);
  const art = tidy(lean(scene(tours.map((t) => t.name), name), { crisp: 20, reach: 0.3 }));
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const books = sheet.books.map((v, b) => ({ title: v.title, series: v.series, limits: v.limits, sources: src[b].list, routes: routes.filter((_, i) => sheet.tours[i].work_id === v.work_id) }));
  const places = { settlements, titles }, files = books.map((_, i) => `book-0${i + 1}.json`);
  const map = { version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: files };
  tagSheet(source, SHEET, { geography, places, books });
  for (const [file, data] of [["map.json", map], ["geography.json", geography], ["places.json", places], ["passages.json", [...passages.values()]], ...files.map((f, i) => [f, books[i]])]) writeCompactJSON(path.join(dir, file), data);
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildGenealogy };
if (require.main === module) { const { bytes, limit } = buildGenealogy(process.argv[2]); console.log(`${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`); }
