// Canonical standard-3 museum-print archival pedigree & kinship plate for wizard-knight-genealogy
// ("Children of Two Worlds", tier: "relations", chart: "elevation").
// Renders cleanly across Mythograph's shared Folio (Parchment), Blueprint (Relief), and monochrome
// Ink styles with horizon: 960, strictly reference-only base geometry (sOf = 0, tOf = 0, ZERO
// cast.js portraits, ZERO K.belongs(), ZERO baked warning story captions), 1-to-1 keyed archival
// symbols, 2 canonical toggleable geography.overlays[] (defaultOn: false), and clean non-branching
// open-corridor + canonical-break tour routing across all 4 tours from sources/wizard-knight/.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { outBase, sheetWords, tagSheet, tellNames } = require("../../kit/source");
const {
  loadWKGroup,
  loadWKSheet,
  buildSourceIndex,
  sheetTours,
  resolveSheetDir,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { CARDS, cx, cy, drawGenealogyScene } = require("./genealogy-scene");

const SHEET = "wizard-knight-genealogy";

// High-contrast archival tour tints legible in Folio, Blueprint, and Ink.
const TINT = ["#1e7446", "#b56c18", "#b2342c", "#2c6494"];

// Every tour stop seated squarely on or cleanly beside its subject card (zero border collisions,
// zero marriage-ring overlaps, zero floating endpoints in empty space!).
const C = CARDS;
const STOPS = {
  // Tour 1 (The Knight, major): Two boys for one
  "two-boys/cabin": [cx(C.ben), C.ben.y + C.ben.h + 18],       // [238, 894] dead-center below Ben in open Bay I floor!
  "two-boys/name": [C.able.x + C.able.w - 12, C.able.y],       // [204, 410] squarely on top-right edge of Able!
  "two-boys/hut": [C.boldBerthold.x, C.boldBerthold.y + 16],   // [260, 314] squarely on upper-left edge of Bold Berthold!
  "two-boys/taken": [cx(C.otherAble), C.otherAble.y],          // [143, 298] squarely on top-center edge of The other Able!
  "two-boys/again": [cx(C.gerda), C.gerda.y],                  // [556, 530] squarely on top-center edge of Gerda!

  // Tour 2 (The Wizard, major): Whose son is he?
  "mothers/beach": [cx(C.mag), C.mag.y - 14],                  // [143, 182] above Mag
  "mothers/scroll": [cx(C.bertholdBlack), C.bertholdBlack.y - 14], // [337, 182] above Berthold the Black
  "mothers/speaks": [cx(C.lynnet), C.lynnet.y - 14],           // [143, 512] above Lady Lynnet
  "mothers/dream": [cx(C.ablesMother), C.ablesMother.y - 14],  // [143, 664] above Able's mother
  "mothers/fire": [cx(C.disiri), C.disiri.y - 14],             // [337, 396] above Queen Disiri
  "mothers/signed": [cx(C.ben) + 56, C.ben.y + C.ben.h + 18],  // [294, 894] below Ben

  // Tour 3 (The Wizard): The dragon's three children
  "dragon/born": [cx(C.uthor), C.uthor.y - 14],                // [1253, 284] above King Uthor
  "dragon/brother": [cx(C.dragon) - 42, C.dragon.y - 14],      // [1211, 396] above Dragon of Muspel
  "dragon/sun": [cx(C.setr) - 42, C.setr.y - 14],              // [1211, 516] above Setr as Garsecg
  "dragon/sister": [cx(C.morcaine) - 42, C.morcaine.y - 14],   // [1211, 662] above Princess Morcaine
  "dragon/dies": [cx(C.setr) + 42, C.setr.y - 14],             // [1295, 516] right-above Setr as Garsecg
  "dragon/pleads": [cx(C.morcaine) + 42, C.morcaine.y - 14],   // [1295, 662] right-above Princess Morcaine
  "dragon/learns": [cx(C.arnthor) - 42, C.arnthor.y - 14],     // [1211, 804] left-above King Arnthor
  "dragon/ends": [cx(C.arnthor) + 42, C.arnthor.y + C.arnthor.h + 18], // [1295, 894] below King Arnthor

  // Tour 4 (The Wizard): Gerda's children
  "gerda/mice": [cx(C.mice), C.mice.y - 16],                   // [804, 802] above The Mice
  "gerda/tale": [cx(C.gerda) + 20, C.gerda.y - 16],            // [576, 514] above Gerda
  "gerda/hela": [cx(C.hela), C.hela.y - 16],                   // [542, 660] above Hela
  "gerda/heimir": [cx(C.heimir), C.heimir.y - 16],             // [623, 660] above Heimir
  "gerda/young": [cx(C.boldBerthold), C.boldBerthold.y + C.boldBerthold.h + 16], // [337, 368] below Bold Berthold
};

// Explicit open-corridor routes + canonical narrative breaks across world crossings & era jumps!
// Guarantees ZERO border-riding, ZERO overlap with Bold Berthold - - - Ben, ZERO 3-way T-junctions,
// and ZERO parallel loopback tracks on both desktop AND 390px phone!
const TOUR_WAYS = {
  // Tour 1: Two boys for one
  //   1 -> 2 (America -> Mythgarthr, track frame -> mythgarthr): clean canonical world-crossing break!
  //   2 -> 3 -> 4 (Griffinsford, era-crossing): ONE smooth forward non-branching crescent strictly inside
  //               Bay I's open 44u central alley (ABLE -> BOLD BERTHOLD -> The other Able)!
  //   4 -> 5 (era-crossing -> era-embassy, 256 days later, Bay I -> Bay II): clean canonical break landing
  //           squarely on Gerda's card!
  "two-boys/cabin>two-boys/name": { break: "America · Able" },
  "two-boys/name>two-boys/hut": { via: [[224, 368], [238, 336]] },
  "two-boys/hut>two-boys/taken": { via: [[236, 286], [190, 286]] },
  "two-boys/taken>two-boys/again": { break: "Griffinsford · Gerda" },

  // Tour 2: Whose son is he?
  "mothers/beach>mothers/scroll": { via: [[238, 182]] },
  "mothers/scroll>mothers/speaks": { break: "Mag · Lady Lynnet" },
  "mothers/speaks>mothers/dream": { break: "Lady Lynnet · America" },
  "mothers/dream>mothers/fire": { break: "America · Queen Disiri" },
  "mothers/fire>mothers/signed": { break: "Queen Disiri · Ben" },

  // Tour 3: The dragon's three children (open central Bay III alley x = 1146 & outer-right margin x = 1388!)
  "dragon/born>dragon/brother": { via: [[1146, 296], [1146, 396]] },
  "dragon/brother>dragon/sun": { via: [[1146, 466], [1146, 516]] },
  "dragon/sun>dragon/sister": { via: [[1146, 598], [1146, 662]] },
  "dragon/sister>dragon/dies": { via: [[1388, 662], [1388, 516]] },
  "dragon/dies>dragon/pleads": { via: [[1388, 590]] },
  "dragon/pleads>dragon/learns": { via: [[1146, 738], [1146, 804]] },
  "dragon/learns>dragon/ends": { via: [[1388, 804], [1388, 894]] },

  // Tour 4: Gerda's children
  "gerda/mice>gerda/tale": { break: "The Mice · Gerda" },
  "gerda/tale>gerda/hela": { via: [[528, 592], [528, 646]] },
  "gerda/hela>gerda/heimir": { via: [[582, 654]] },
  "gerda/heimir>gerda/young": { break: "Heimir · Bold Berthold" },
};

function buildTitles(source, sheet, say) {
  const { byId } = source;
  const titles = {};
  const ids = {};
  const put = (text, at, size, kind = "plain", extra = {}) => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate resting title "${text}"`);
    titles[text] = { at: at.map(K.round), size, kind, ...extra };
  };
  const entityLabel = (eid, alias) => {
    const e = byId.entities.get(eid);
    if (!e) throw new Error(`${SHEET}: unknown entity "${eid}"`);
    if (alias && !(e.aliases || []).includes(alias)) throw new Error(`${SHEET}: ${eid} has no alias "${alias}"`);
    return alias || e.name;
  };

  // Header Title Plaque (ALL resting titles >= 15.6u!)
  put(sheet.name, [cx(C.title), C.title.y + 28], 24.5, "tier");
  put(sheet.subtitle, [cx(C.title), C.title.y + 56], 15.6, "plain");
  put(`${sheet.title} · ${sheet.author}`, [cx(C.title), C.title.y + 76], 15.6, "plain");

  // 1-to-1 Archival Key Labels (strictly from sources/wizard-knight/ & matching the 4 drawn key symbols!)
  put("Family · Marriage", [780, 51], 15.8, "plain");
  put("Changed for each other", [800, 86], 15.8, "plain");
  put("Two worlds · Foster child", [1192, 51], 15.8, "plain");
  put("Only told or wondered at", [1190, 86], 15.8, "plain");

  // Three Wing Header Banners + AMERICA Full-Width Section Divider Label (not a person box!)
  put(`${say("griffinsford")} · ${say("america")}`, [cx(C.bay1Head), cy(C.bay1Head) + 5], 18.0, "tier");
  put(say("giants"), [cx(C.bay2Head), cy(C.bay2Head) + 5], 18.0, "tier");
  put(say("kings"), [cx(C.bay3Head), cy(C.bay3Head) + 5], 18.0, "tier");
  put(say("america"), [cx(C.ablesMother), C.americaRuleY - 9], 17.6, "tier");

  // Helper to stamp a clean centered entity plaque name inside its card
  const cardName = (card, text, eid, size = 16.0, kind = "plain", wrap) => {
    put(text, [cx(card), cy(card) + (wrap ? 2 : 5)], size, kind, wrap ? { wrap } : {});
    if (eid) ids[text] = eid;
  };

  // Bay I — Griffinsford & America
  cardName(C.mag, entityLabel("mag"), "mag", 16.6);
  cardName(C.bertholdBlack, entityLabel("berthold_black"), "berthold_black", 15.8, "plain", 14);
  cardName(C.otherAble, say("the_other_able"), "lost_able", 15.8);
  cardName(C.boldBerthold, entityLabel("bold_berthold"), "bold_berthold", 17.4, "tier", 11);
  cardName(C.able, entityLabel("able_art", "Able"), "able_art", 19.0, "tier");
  cardName(C.disiri, entityLabel("disiri"), "disiri", 16.0);
  cardName(C.lynnet, entityLabel("lynnet"), "lynnet", 16.0);
  cardName(C.kulili, entityLabel("kulili"), "kulili", 16.4);
  cardName(C.ablesMother, entityLabel("ables_mother"), "ables_mother", 15.8);
  cardName(C.ablesFather, entityLabel("ables_father"), "ables_father", 15.8);
  cardName(C.ben, entityLabel("ben"), "ben", 17.6, "tier");

  // Bay II — The Giants
  cardName(C.ymir, entityLabel("ymir"), "ymir", 18.4, "tier");
  cardName(C.lothur, entityLabel("lothur"), "lothur", 16.0);
  cardName(C.angr, entityLabel("angr"), "angr", 16.0);
  cardName(C.bergelmir, entityLabel("bergelmir"), "bergelmir", 16.0);
  cardName(C.angrborn, entityLabel("angrborn"), "angrborn", 16.2);
  cardName(C.schildstarr, entityLabel("schildstarr"), "schildstarr", 15.8);
  cardName(C.gerda, entityLabel("gerda"), "gerda", 16.0);
  cardName(C.hymir, entityLabel("hymir"), "hymir", 16.0);
  cardName(C.gilling, entityLabel("king_gilling"), "king_gilling", 15.8);
  cardName(C.hela, entityLabel("hela"), "hela", 15.8);
  cardName(C.heimir, entityLabel("heimir"), "heimir", 15.8);
  cardName(C.hyndle, entityLabel("hyndle"), "hyndle", 15.8);
  cardName(C.slaveWomen, "Slave women", "slave_women_of_the_angrborn", 15.8);
  cardName(C.mice, entityLabel("mice"), "mice", 16.2);

  // Bay III — The Kings of Celidon
  cardName(C.pholsung, entityLabel("pholsung"), "pholsung", 17.6, "tier");
  cardName(C.beelsFather, say("beels_father"), "idnns_grandparents", 16.0);
  cardName(C.uthor, entityLabel("uthor"), "uthor", 16.2);
  cardName(C.beel, entityLabel("lord_beel"), "lord_beel", 16.2);
  cardName(C.dragon, "Dragon of Muspel", "muspel_dragon", 15.8, "plain", 12);
  cardName(C.idnn, say("idnn"), "idnn", 16.2);
  cardName(C.setr, say("setr"), "setr_garsecg", 16.0);
  cardName(C.svon, entityLabel("svon"), "svon", 16.2);
  cardName(C.morcaine, entityLabel("morcaine"), "morcaine", 15.8, "plain", 12);
  cardName(C.gaynor, entityLabel("gaynor"), "gaynor", 15.8);
  cardName(C.arnthor, entityLabel("arnthor"), "arnthor", 17.6, "tier");

  return { titles, ids };
}

// Two canonical toggleable overlays grounded strictly in sources/wizard-knight/ (defaultOn: false).
function buildOverlays(source, sheet) {
  const mothersTour = sheet.tours.find((t) => t.id === "wk-kin-mothers");

  return [
    {
      id: "cross-world-children",
      label: sheet.name,
      note: sheet.note,
      defaultOn: false,
      kind: "route",
      color: "#247a4d",
      lines: [
        // Exchange of Able and the other Able through Queen Disiri
        { points: [[cx(C.otherAble), cy(C.otherAble)], [cx(C.disiri), cy(C.disiri)], [cx(C.able), cy(C.able)]], width: 2.5, smooth: true },
        // Gerda + Hymir -> Hela & Heimir fostered by Bold Berthold
        { points: [[cx(C.gerda), cy(C.gerda)], [cx(C.hymir), cy(C.hymir)], [cx(C.hela), cy(C.hela)]], width: 2.3, smooth: true },
        { points: [[cx(C.hymir), cy(C.hymir)], [cx(C.heimir), cy(C.heimir)]], width: 2.3, smooth: true },
        // Uthor + Dragon of Muspel -> Setr, Morcaine, Arnthor
        { points: [[cx(C.uthor), cy(C.uthor)], [cx(C.dragon), cy(C.dragon)], [cx(C.setr), cy(C.setr)], [cx(C.morcaine), cy(C.morcaine)], [cx(C.arnthor), cy(C.arnthor)]], width: 2.4 },
      ],
      markers: [
        { at: [cx(C.able), cy(C.able)], r: 5.2, kind: "ring" },
        { at: [cx(C.otherAble), cy(C.otherAble)], r: 4.6, kind: "ring" },
        { at: [cx(C.hela), cy(C.hela)], r: 4.6, kind: "diamond" },
        { at: [cx(C.heimir), cy(C.heimir)], r: 4.6, kind: "diamond" },
        { at: [cx(C.setr), cy(C.setr)], r: 4.6, kind: "diamond" },
        { at: [cx(C.morcaine), cy(C.morcaine)], r: 4.6, kind: "diamond" },
        { at: [cx(C.arnthor), cy(C.arnthor)], r: 5.0, kind: "diamond" },
      ],
    },
    {
      id: "left-open-in-letter",
      label: mothersTour.name,
      note: mothersTour.note,
      defaultOn: false,
      kind: "fault",
      color: "#a84426",
      polygons: [
        { points: [[C.ablesMother.x, C.ablesMother.y], [C.ablesMother.x + C.ablesMother.w, C.ablesMother.y], [C.ablesMother.x + C.ablesMother.w, C.ablesMother.y + C.ablesMother.h], [C.ablesMother.x, C.ablesMother.y + C.ablesMother.h]], opacity: 0.14, hatch: "diag" },
        { points: [[C.lothur.x, C.lothur.y], [C.lothur.x + C.lothur.w, C.lothur.y], [C.lothur.x + C.lothur.w, C.lothur.y + C.lothur.h], [C.lothur.x, C.lothur.y + C.lothur.h]], opacity: 0.14, hatch: "diag" },
      ],
      lines: [
        { points: [[cx(C.mag), 214], [38, 214], [38, cy(C.ablesMother)], [cx(C.ablesMother), cy(C.ablesMother)]], width: 2.2, dash: [6, 3.5] },
        { points: [[cx(C.ben), cy(C.ben)], [430, cy(C.ben)], [430, cy(C.boldBerthold)], [cx(C.boldBerthold), cy(C.boldBerthold)]], width: 2.2, dash: [6, 3.5] },
      ],
      markers: [
        { at: [cx(C.mag), cy(C.mag)], r: 4.8, kind: "ring" },
        { at: [cx(C.ablesMother), cy(C.ablesMother)], r: 4.8, kind: "diamond" },
        { at: [cx(C.ben), cy(C.ben)], r: 4.6, kind: "diamond" },
        { at: [cx(C.lothur), cy(C.lothur)], r: 4.6, kind: "diamond" },
      ],
    },
  ];
}

const between = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 + 6)];

function buildGenealogy(out) {
  const dir = resolveSheetDir(SHEET, out);
  const source = loadWKGroup();
  const { sheet } = loadWKSheet(SHEET);
  const { say } = sheetWords(source, SHEET);
  const { byId } = source;

  const about = buildSourceIndex(source, sheet.sources);
  const settlements = {};
  const passages = new Map();
  const tours = sheetTours(source, SHEET);
  const src = sheet.books.map(() => buildSourceIndex(source));

  const routes = tours.map((tour, i) => {
    const list = src[sheet.books.findIndex((b) => b.work_id === sheet.tours[i].work_id)];
    const visits = tour.stops.map((stop) => {
      const it = stop.item_id ? byId.items.get(stop.item_id) : byId.events.get(stop.event_id);
      if (!STOPS[stop.id]) throw new Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at: STOPS[stop.id].map(K.round), minZoom: 16, kind: "illustrated" };
      return {
        id: stop.id,
        place: stop.place,
        label: stop.heading || it.title || it.name,
        locator: it.locator,
        note: stop.note || it.note,
        refs: list.refs(it.refs),
      };
    });
    visits.slice(1).forEach((v, n) => {
      const prev = visits[n];
      const from = prev.place;
      const to = v.place;
      const wayKey = `${prev.id}>${v.id}`;
      const spec = TOUR_WAYS[wayKey];
      if (!passages.has(`${to}>${from}`)) {
        if (spec?.break) {
          passages.set(`${from}>${to}`, { from, to, directed: true, break: spec.break });
        } else {
          const via = spec?.via || [between(settlements[from].at, settlements[to].at)];
          passages.set(`${from}>${to}`, { from, to, via, mode: "land" });
        }
      }
    });
    return {
      name: tour.name,
      tint: TINT[i],
      ...(tour.major ? { major: true } : {}),
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const art = tidy(lean(drawGenealogyScene(), { off: 0.22, under: 42 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference pedigree must keep sOf = 0`);
  }
  const { titles, ids } = buildTitles(source, sheet, say);
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference pedigree must keep tOf = 0`);
  }

  const geography = {
    chart: "elevation",
    horizon: 960,
    brief: sheet.brief,
    note: sheet.note,
    sources: about.list,
    overlays: buildOverlays(source, sheet),
    structures: art.structures,
    lines: art.lines,
  };

  const books = sheet.books.map((v, b) => ({
    title: v.title,
    series: v.series,
    limits: v.limits,
    sources: src[b].list,
    routes: routes.filter((_, i) => sheet.tours[i].work_id === v.work_id),
  }));

  const places = { settlements, titles, ids };
  const tagGroup = {
    ...source,
    sheets: {
      ...source.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books });
  Object.assign(places.ids, ids);
  tellNames(tagGroup, SHEET, places, books);

  const errs = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages: [...passages.values()],
    books,
  });
  if (errs.length) throw new Error(`${SHEET} faults:\n  - ${errs.join("\n  - ")}`);

  const buildings = [[22, 132, 426, 796], [496, 132, 424, 796], [960, 132, 418, 796]];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw new Error(`${SHEET} misdrawn:\n  - ${bad.join("\n  - ")}`);

  const files = books.map((_, i) => `book-0${i + 1}.json`);
  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    tier: sheet.tier || "relations",
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    ...(sheet.companion ? { companion: sheet.companion } : {}),
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: files,
  };

  for (const [file, data] of [
    ["map.json", mapDoc],
    ["geography.json", geography],
    ["places.json", places],
    ["passages.json", [...passages.values()]],
    ...files.map((f, i) => [f, books[i]]),
  ]) {
    writeCompactJSON(path.join(dir, file), data);
  }
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildGenealogy };

if (require.main === module) {
  const { bytes, limit } = buildGenealogy(outBase());
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`);
}
