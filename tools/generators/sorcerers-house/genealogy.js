// Canonical standard-3 museum-print archival pedigree & household-relations plate for
// The Sorcerer's House ("Strangers and Kin", sorcerers-house-genealogy, tier: "relations",
// chart: "elevation"). Renders cleanly across Folio (Parchment), Blueprint (Relief), and
// monochrome Ink styles with strictly reference-only base layout (horizon: 960, sOf = 0, tOf = 0,
// ZERO folk.js cartoons, ZERO K.belongs(), ZERO baked warning story captions), two canonical
// toggleable geography.overlays[] (defaultOn: false), unobstructed perimeter stop anchors &
// clean gutter-routed journey legs, and all 4 canonical tours loaded strictly from sources/.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh, writeJSON } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { sheetWords, sheetTours, sheetBooks, tagSheet, resolveCitations } = require("../../kit/source");
const { getSourceGroup, buildSourceIndex, resolveSheetDir, writeStage } = require("./common");
const { CARDS, cx, cy, drawGenealogyScene } = require("./genealogy-layout");

const SHEET = "sorcerers-house-genealogy";
const { round } = K;

const TINTS = {
  "kin-strangers": "#b87420",
  "kin-truth": "#b4362c",
  "kin-names": "#2a7556",
  "kin-town": "#386894",
};

// Place EVERY tour stop anchor cleanly on an unobstructed card perimeter corner/edge
// (NEVER dead-center over card text!) so Stop 1..N badges never obscure names or epithets.
function spotOf({ id, entity_id }) {
  const C = CARDS;
  const [tour] = id.split("/");
  if (tour === "meets") {
    const map = {
      thelma_naber: [C.guiseMower.x + 22, C.guiseMower.y],
      emlyn_black: [C.guiseCandle.x + 22, C.guiseCandle.y],
      martha_murrey: [C.guiseDeed.x + 22, C.guiseDeed.y],
      ieuan_black: [C.guiseFists.x + 22, C.guiseFists.y],
      // Bottom edges facing cleanly into the open horizontal gutter (y=288) between rows!
      zwart_black: [C.guiseSkotos.x + C.guiseSkotos.w - 22, C.guiseSkotos.y + C.guiseSkotos.h],
      nick: [C.guiseTramp.x + 22, C.guiseTramp.y + C.guiseTramp.h],
    };
    return map[entity_id];
  }
  if (tour === "truth") {
    const map = {
      thelma_naber: [C.thelma.x + 20, C.thelma.y],
      martha_murrey: [C.martha.x + 20, C.martha.y],
      zwart_black: [C.zwart.x + 20, C.zwart.y],
      emlyn_black: [C.emlyn.x + 20, C.emlyn.y],
    };
    return map[entity_id];
  }
  if (tour === "names") {
    const map = {
      zwart_black: [C.zwart.x + C.zwart.w - 20, C.zwart.y],
      nick: [C.guiseTramp.x + C.guiseTramp.w - 22, C.guiseTramp.y + C.guiseTramp.h],
      the_greek: [C.guiseGreek.x + 22, C.guiseGreek.y + C.guiseGreek.h],
      nicholas_butler: [C.nicholas.x + C.nicholas.w - 20, C.nicholas.y],
    };
    return map[entity_id];
  }
  const townMap = {
    ray_finn: [C.ray.x + 20, C.ray.y],
    biddy_finn: [C.biddy.x + 20, C.biddy.y],
    kate_finn: [C.kate.x + 20, C.kate.y],
    doris_griffin: [C.doris.x + 20, C.doris.y],
    ted_griffin: [C.ted.x + 20, C.ted.y],
    vicki: [C.vicki.x + 20, C.vicki.y],
    sheldon_hawes: [C.shell.x + 20, C.shell.y],
  };
  return townMap[entity_id];
}

// Route EVERY tour passage cleanly through open horizontal/vertical gutters & breaks (NEVER slicing through card text!)
const WAYS = {
  "meets/thelma_naber>meets/emlyn_black": "way-dawn",
  "meets/emlyn_black>meets/martha_murrey": "way-eight",
  "meets/martha_murrey>meets/ieuan_black": "way-face",
  "meets/ieuan_black>meets/zwart_black": "way-lawyer",
  "meets/zwart_black>meets/nick": [[1012, 290], [1048, 290]],
  "truth/thelma_naber>truth/martha_murrey": [[340, 184]],
  "truth/martha_murrey>truth/zwart_black": [[536, 184]],
  "truth/zwart_black>truth/emlyn_black": [[610, 196], [610, 452], [996, 452], [996, 468], [1024, 468]],
  "names/zwart_black>names/nick": [[788, 189], [1226, 189], [1226, 290], [1196, 290]],
  "names/nick>names/the_greek": [[1216, 290]],
  "names/the_greek>names/nicholas_butler": [[1244, 294], [1024, 294]],
  "town/ray_finn>town/biddy_finn": [[148, 734]],
  "town/biddy_finn>town/kate_finn": [[198, 744], [198, 834], [138, 834]],
  "town/kate_finn>town/doris_griffin": [[312, 846], [312, 756], [402, 756]],
  "town/doris_griffin>town/ted_griffin": [[486, 754]],
  "town/ted_griffin>town/vicki": [[570, 734], [1022, 734]],
  "town/vicki>town/sheldon_hawes": [[1115, 734]],
};

function hop(a, b, bend = 0.08) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return [[round((a[0] + b[0]) / 2 + (dy / l) * l * bend), round((a[1] + b[1]) / 2 - (Math.abs(dx) / l) * l * bend)]];
}

function buildGenealogy(out) {
  const source = getSourceGroup();
  const sheet = source.sheets[SHEET];
  const dir = resolveSheetDir(SHEET, out);
  const { say } = sheetWords(source, SHEET);
  const src = buildSourceIndex(source, [], { autoAdd: true });

  const C = CARDS;
  const settlements = {};
  const titles = {};
  const passages = [];

  const putTitle = (text, x, y, size, kind = "plain", wrap) => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate title "${text}"`);
    titles[text] = { at: [round(x), round(y)], size, kind, ...(wrap ? { wrap } : {}) };
  };

  // ── 1. Header Strip: Title Plaque, Ancestral Murrays & Complete 8-Item Archival Key (ALL >= 15.5u!) ──
  putTitle(sheet.name, cx(C.title), C.title.y + 35, 22.4, "tier");
  putTitle(sheet.title, cx(C.title), C.title.y + 70, 17.0, "plain");
  putTitle(sheet.author, cx(C.title), C.title.y + 90, 16.6, "plain");

  putTitle(say("name-murrays"), cx(C.murrays), C.murrays.y + 38, 19.2, "tier");
  putTitle(source.byId.entities.get("murray_parents").epithet, cx(C.murrays), C.murrays.y + 74, 16.6, "plain");

  // Complete 8-item Key labels (2 rows x 4 columns — 100% verbatim source vocabulary!)
  const marriageWord = source.entities.unions.find((u) => u.id === "martha_zwart").kind; // "marriage"
  const adoptiveWord = source.entities.relationships.find((r) => r.id === "rel-mama-bax").kind; // "adoptive"
  putTitle(say("key-child"), 752, 59, 16.6, "plain");
  putTitle(say("key-proves"), 740, 99, 16.6, "plain");
  putTitle(say("key-perhaps"), 914, 59, 16.6, "plain");
  putTitle(adoptiveWord, 918, 99, 16.6, "plain");
  putTitle(marriageWord, 1076, 59, 16.6, "plain");
  putTitle("companion", 1084, 99, 16.6, "plain");
  putTitle(say("key-other"), 1276, 59, 16.6, "plain");
  putTitle("dead", 1236, 99, 16.6, "plain");

  // ── 2. Section Bay Headings (ALL 3 bands headed cleanly using verified source titles!) ──
  const twoPairsTitle = sheet.annotations.find((a) => a.id === "two-pairs").title; // "Two pairs of twins"
  putTitle(source.byId.houses.get("bloodline").name, 128, 168, 18.2, "tier");
  putTitle(source.byId.houses.get("faerie").name, 944, 168, 18.2, "tier");
  putTitle(twoPairsTitle, 152, 438, 17.8, "tier");
  putTitle(say("note-orphanage"), 508, 438, 16.6, "plain");
  putTitle(source.byId.houses.get("town").name, 128, 722, 18.2, "tier");
  putTitle(source.byId.houses.get("archive").name, 1094, 722, 18.2, "tier");

  // ── 3. Person & Guise Card Titles (zero kind: "warning", zero split labels!) ──
  const cardPair = (card, nameText, roleText, nameSize = 18.6) => {
    putTitle(nameText, cx(card), card.y + 31, nameSize, "tier");
    putTitle(roleText, cx(card), card.y + 60, 16.6, "plain");
  };

  // Band I — Black & Dunn Elders
  cardPair(C.mama, say("name-mama"), say("is-mama"));
  cardPair(C.thelma, say("name-thelma"), say("is-thelma"));
  cardPair(C.martha, say("name-martha"), say("is-martha"));
  cardPair(C.zwart, say("name-zwart"), say("is-zwart"));
  putTitle(say("first-mower"), cx(C.guiseMower), cy(C.guiseMower) + 5, 16.6, "plain");
  putTitle(say("first-deed"), cx(C.guiseDeed), cy(C.guiseDeed) + 5, 16.6, "plain");

  // Band I — Faerie Masks & Servants
  putTitle(say("first-skotos"), cx(C.guiseSkotos), cy(C.guiseSkotos) + 5, 16.6, "plain");
  putTitle(say("first-tramp"), cx(C.guiseTramp), cy(C.guiseTramp) + 5, 16.6, "plain");
  putTitle(say("first-greek"), cx(C.guiseGreek), cy(C.guiseGreek) + 3, 16.6, "plain", 14);
  cardPair(C.nicholas, say("name-nicholas"), say("is-nicholas"));
  putTitle(say("first-trunk"), cx(C.guiseTrunk), cy(C.guiseTrunk) + 5, 16.6, "plain");
  putTitle(source.byId.entities.get("skinny_torpedo").name, cx(C.torpedo), cy(C.torpedo) + 3, 16.6, "plain", 12);

  // Band II — Two pairs of twins & companions (complete standalone roles for IEUAN & EMLYN!)
  const emlynTruthLabel = sheet.tours.find((t) => t.id === "kin-truth").stops.find((s) => s.id === "truth/emlyn_black").label;
  cardPair(C.winkle, say("name-winker"), say("is-winker"));
  cardPair(C.bax, say("name-bax"), say("is-bax"), 19.6);
  cardPair(C.george, say("name-george"), say("is-george"));
  cardPair(C.millie, say("name-millie"), say("is-millie"));
  cardPair(C.ieuan, say("name-ieuan"), source.byId.entities.get("ieuan_black").epithet);
  cardPair(C.emlyn, say("name-emlyn"), emlynTruthLabel.toLowerCase());
  cardPair(C.lupine, say("name-lupine"), say("is-lupine"));
  putTitle(say("first-fists"), cx(C.guiseFists), cy(C.guiseFists) + 5, 16.6, "plain");
  putTitle(say("first-candle"), cx(C.guiseCandle), cy(C.guiseCandle) + 5, 16.6, "plain");

  // Band III — Town Households & Archive
  putTitle(source.byId.entities.get("ray_finn").name, cx(C.ray), cy(C.ray) + 5, 16.6, "plain");
  cardPair(C.biddy, say("name-biddy_finn"), say("is-biddy_finn"), 18.2);
  cardPair(C.kate, say("name-kate_finn"), say("is-kate_finn"), 18.2);
  cardPair(C.doris, say("name-doris_griffin"), say("is-doris_griffin"), 18.4);
  putTitle(source.byId.entities.get("ted_griffin").name, cx(C.ted), cy(C.ted) + 5, 16.6, "plain");
  putTitle(source.byId.entities.get("dick_quist").name, cx(C.dick), cy(C.dick) + 5, 16.6, "plain");
  putTitle(source.byId.entities.get("louisa_quist").name, cx(C.louisa), cy(C.louisa) + 5, 16.6, "plain");
  putTitle(source.byId.entities.get("robert").name, cx(C.robert), cy(C.robert) + 5, 16.6, "plain");
  putTitle(source.byId.entities.get("cathy_ruth").name, cx(C.cathy), cy(C.cathy) + 5, 16.6, "plain");
  cardPair(C.vicki, say("name-vicki"), say("is-vicki"), 18.2);
  cardPair(C.shell, say("name-sheldon_hawes"), say("is-sheldon_hawes"), 18.2);
  putTitle(source.byId.entities.get("tina_kojac").name, cx(C.tina), cy(C.tina) + 5, 16.6, "plain");

  // ── 4. Build All 4 Canonical Tours & Clean Gutter-Routed Passages ──
  const person = (id) => source.byId.entities.get(id);
  const putStop = (name, at) => {
    settlements[name] = { at: at.map(round), minZoom: 16, kind: "illustrated" };
  };

  const tours = sheetTours(source, SHEET).map((t) => {
    t.stops.forEach((s) => putStop(s.place, spotOf(s)));
    t.stops.slice(1).forEach((s, i) => {
      const last = t.stops[i];
      const way = WAYS[`${last.id}>${s.id}`];
      const ends = { from: last.place, to: s.place };
      passages.push(
        typeof way === "string"
          ? { ...ends, directed: true, break: say(way) }
          : { ...ends, directed: true, via: way || hop(spotOf(last), spotOf(s)), mode: "sea" },
      );
    });
    const visits = t.stops.map((s) => {
      const p = person(s.entity_id);
      return {
        id: s.id.replace(/_/g, "-"),
        place: s.place,
        label: s.label || p.epithet,
        locator: s.locator || p.locator,
        note: s.note || p.note || p.role_summary,
        refs: src.refs(s.refs || p.refs),
      };
    });
    return {
      name: t.name,
      ...(t.major ? { major: true } : {}),
      tint: TINTS[t.id],
      note: t.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  // ── 5. Assemble Strictly Reference-Only Scene (sOf = 0, tOf = 0) + 2 Toggleable Overlays ──
  const art = tidy(lean(drawGenealogyScene(), { off: 0.2, under: 40 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference relations plate must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference relations plate must keep tOf = 0`);
  }

  const namesTour = sheet.tours.find((t) => t.id === "kin-names");
  const faerieHouse = source.byId.houses.get("faerie");
  const overlays = [
    {
      id: "masks-and-true-identities",
      label: namesTour.name,
      note: namesTour.note,
      defaultOn: false,
      kind: "route",
      color: "#a6342a",
      lines: [
        { points: [[cx(C.zwart), cy(C.zwart)], [cx(C.guiseSkotos), cy(C.guiseSkotos)]], width: 2.3, smooth: true },
        { points: [[cx(C.zwart), C.zwart.y + 8], [942, 189], [cx(C.guiseTramp), C.guiseTramp.y + 8]], width: 2.3, smooth: true },
        { points: [[cx(C.zwart), C.zwart.y], [1030, 180], [cx(C.guiseGreek), C.guiseGreek.y + 8]], width: 1.9, dash: [5, 3], smooth: true },
        { points: [[cx(C.nicholas), cy(C.nicholas)], [cx(C.guiseTrunk), cy(C.guiseTrunk)]], width: 2.1 },
        { points: [[cx(C.thelma), cy(C.thelma)], [cx(C.guiseMower), cy(C.guiseMower)]], width: 2.0 },
        { points: [[cx(C.martha), cy(C.martha)], [cx(C.guiseDeed), cy(C.guiseDeed)]], width: 2.0 },
        { points: [[cx(C.ieuan), cy(C.ieuan)], [cx(C.guiseFists), cy(C.guiseFists)]], width: 2.0 },
        { points: [[cx(C.emlyn), cy(C.emlyn)], [cx(C.guiseCandle), cy(C.guiseCandle)]], width: 2.0 },
      ],
      markers: [
        { at: [cx(C.zwart), cy(C.zwart)], r: 5.2, kind: "nexus" },
        { at: [cx(C.guiseSkotos), cy(C.guiseSkotos)], r: 4.4, kind: "ring" },
        { at: [cx(C.guiseTramp), cy(C.guiseTramp)], r: 4.4, kind: "ring" },
        { at: [cx(C.guiseGreek), cy(C.guiseGreek)], r: 4.4, kind: "diamond" },
        { at: [cx(C.nicholas), cy(C.nicholas)], r: 4.6, kind: "ring" },
      ],
    },
    {
      id: "faerie-cross-realm-ties",
      label: faerieHouse.name,
      note: faerieHouse.note,
      defaultOn: false,
      kind: "zone",
      color: "#2a6e54",
      polygons: [
        {
          points: [[412, 186], [1366, 186], [1366, 386], [848, 386], [848, 286], [412, 286]],
          opacity: 0.13,
          hatch: "diag",
        },
        {
          points: [[808, 476], [1364, 476], [1364, 574], [808, 574]],
          opacity: 0.13,
          hatch: "diag",
        },
        {
          points: [[34, 476], [222, 476], [222, 574], [34, 574]],
          opacity: 0.13,
          hatch: "diag",
        },
      ],
      lines: [
        { points: [[cx(C.winkle), cy(C.winkle)], [cx(C.bax), cy(C.bax)]], width: 2.2 },
        { points: [[cx(C.emlyn), cy(C.emlyn)], [cx(C.lupine), cy(C.lupine)]], width: 2.2 },
        { points: [[cx(C.zwart), cy(C.zwart)], [cx(C.nicholas), cy(C.nicholas)]], width: 1.9, dash: [5, 3], smooth: true },
      ],
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    brief: sheet.brief,
    overlays,
    note: sheet.note,
    sources: resolveCitations(source, sheet.sources),
    structures: art.structures,
    lines: art.lines,
  };
  const places = { settlements, titles };
  const [volume] = sheetBooks(source, SHEET);
  const book = { title: volume.title, limits: volume.limits, sources: src.list, routes: tours };

  tagSheet(source, SHEET, { geography, places, books: [book] });

  const wrong = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [book],
  });
  if (wrong.length) throw new Error(`${SHEET}: faults() failed:\n  - ${wrong.join("\n  - ")}`);

  const buildings = [
    [20, 20, 1360, 112],
    [20, 138, 1360, 262],
    [20, 408, 1360, 276],
    [20, 690, 1360, 250],
  ];
  const bad = misdrawn({ geography, places, buildings });
  if (bad.length) throw new Error(`${SHEET}: misdrawn() failed:\n  - ${bad.join("\n  - ")}`);

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "relations",
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  return { ...stats, report: { routes: tours.length, overlays: overlays.length } };
}

module.exports = { buildGenealogy };

if (require.main === module) {
  const { report, ...size } = buildGenealogy(process.argv[2]);
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(1)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.routes} routes, ${report.overlays} overlays`);
}
