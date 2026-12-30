// Standard-3 museum-print archival pedigree plate for coldfire-genealogy ("One Is Always Left").
// Renders The Tarrants of Merentha alongside The Iezu of Mount Shaitan on chart: "elevation"
// (horizon: 960, sOf = 0, tOf = 0, zero cast.js roundels, 1-to-1 keyed archival symbols,
// high-contrast Folio/Blueprint/Ink rendering, and open-gutter non-overlapping tour routing).
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { outBase, sheetWords, tagSheet, tellNames } = require("../../kit/source");
const {
  loadColdfireGroup,
  loadColdfireSheet,
  buildSourceIndex,
  sheetTours,
  resolveSheetDir,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { scene } = require("./genealogy-scene");

const SHEET = "coldfire-genealogy";

// High-contrast archival tour tints legible against parchment, blueprint navy, and ink.
const TINT = ["#0d355e", "#8c430c", "#185930", "#731e4a"];

// Every tour stop seated cleanly in an unobstructed margin/gutter anchor beside its subject card
// (never sitting ambiguously on marriage stems or colliding with card typography!).
const STOPS = {
  // Tour 1: What the first Neocount paid
  "price/night": [154, 276],
  "price/brothers": [694, 276],
  "price/prophet": [694, 398],
  "price/face": [466, 294],
  // Tour 2: Two things told in the east
  "east/maker": [1134, 286],
  "east/kind": [980, 554],
  "east/eldest": [386, 396],
  // Tour 3: The one who is spared
  "spared/massacre": [422, 608],
  "spared/eighth": [286, 500],
  "spared/likeness": [88, 798],
  "spared/armor": [148, 798],
  "spared/two": [208, 798],
  "spared/head": [242, 818],
  "spared/wedding": [278, 868],
  "spared/title": [148, 902],
  // Tour 4: The mother on the mountain
  "mother/restless": [1196, 286],
  "mother/gather": [1134, 650],
  "mother/story": [1134, 406],
  "mother/alive": [1072, 286],
  "mother/proposal": [1057, 562],
  "mother/riven": [692, 798],
  "mother/ridge": [1134, 798],
};

// Explicit clean open-gutter routing for every tour leg so NO selected journey line EVER slices
// across GERALD TARRANT, The Church of the Unification, or any other pedigree card!
const TOUR_WAYS = {
  // Tour 1: What the first Neocount paid (clean open clockwise loop — ZERO overlapping tracks!)
  "price/night>price/brothers": [[386, 276], [540, 276]],
  "price/brothers>price/prophet": [[838, 276], [838, 398]],
  "price/prophet>price/face": [[526, 398], [526, 304]],
  // Tour 2: Two things told in the east
  "east/maker>east/kind": [[936, 304], [936, 450]],
  "east/kind>east/eldest": [[888, 554], [888, 396], [620, 396]],
  // Tour 3: The one who is spared
  "spared/massacre>spared/eighth": [[348, 594], [320, 504]],
  "spared/eighth>spared/likeness": [[88, 594], [88, 710]],
  "spared/likeness>spared/armor": [[118, 794]],
  "spared/armor>spared/two": [[178, 794]],
  "spared/two>spared/head": [[228, 804]],
  "spared/head>spared/wedding": [[262, 846]],
  "spared/wedding>spared/title": [[222, 902]],
  // Tour 4: The mother on the mountain
  "mother/restless>mother/gather": [[1346, 396], [1346, 574], [1234, 608]],
  "mother/gather>mother/story": [[1016, 574], [1016, 412]],
  "mother/story>mother/alive": [[964, 396], [964, 302]],
  "mother/alive>mother/proposal": [[1057, 412]],
  "mother/proposal>mother/riven": [[888, 574], [888, 798]],
  "mother/riven>mother/ridge": [[888, 798]],
};

// Entity name plaques centered cleanly inside their cards (all >= 16.0u).
const NAME_PLAQUES = [
  ["gerald-tarrant", [386, 234], 19.5, "tier", true],
  ["almea-tarrant", [126, 232], 17.5, "plain", false],
  ["neocounts-brothers", [695, 232], 16.0, "plain", true],
  ["tory", [102, 356], 16.5, "plain", false],
  ["alix", [208, 356], 16.5, "plain", false],
  ["eric-tarrant", [386, 356], 17.5, "plain", false],
  ["unified-church", [695, 352], 16.0, "plain", true],
  ["forest-beasts", [695, 450], 16.2, "plain", true],
  ["survivors-of-the-tarrants", [286, 454], 17.5, "plain", true],
  ["reginal-tarrant", [286, 550], 17.5, "plain", false],
  ["samiel-tarrant", [422, 668], 16.5, "plain", false],
  ["betrise-tarrant", [578, 668], 16.5, "plain", false],
  ["imelia", [734, 668], 16.5, "plain", false],
  ["dianna", [422, 756], 16.5, "plain", false],
  ["mark", [578, 756], 16.5, "plain", false],
  ["abechar", [734, 756], 16.5, "plain", false],
  ["andrys-tarrant", [149, 854], 18.5, "tier", false],
  ["narilka-lessing", [407, 854], 18.5, "tier", false],
  ["riven-forrest", [692, 852], 17.5, "plain", true],
  ["mother-iezu", [1134, 236], 18.2, "tier", true],
  ["seekers-of-shaitans-power", [1134, 358], 17.0, "plain", true],
  ["karril", [980, 504], 17.5, "plain", false],
  ["saris", [1134, 504], 17.5, "plain", false],
  ["calesta", [1288, 504], 17.5, "plain", false],
  ["black-ridge-stranger", [1134, 852], 17.0, "plain", true],
];

const between = (a, b) => [
  K.round((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.1),
  K.round((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.1),
];

function buildTitles(source, sheet, say) {
  const { byId } = source;
  const titles = {};
  const ids = {};
  const put = (text, at, size, kind = "plain", extra = {}) => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate resting title "${text}"`);
    titles[text] = { at: at.map(K.round), size, kind, ...extra };
  };

  put(sheet.name, [323, 52], 27, "tier");
  put(sheet.subtitle, [323, 82], 15.8, "plain");
  put(`${sheet.title} · ${sheet.author}`, [323, 104], 15.6, "plain");

  // Four 1-to-1 archival key labels (verbatim from wording.captions)
  put(say("keyCut"), [806, 54], 15.6, "plain");
  put(say("keyGraft"), [800, 90], 15.6, "plain");
  put(say("keyOpen"), [1166, 54], 15.6, "plain");
  put(say("keyThread"), [1186, 90], 15.6, "plain");

  // Wing header banners
  const tarrantHouse = byId.houses.get("tarrant");
  const iezuHouse = byId.houses.get("iezu");
  put(tarrantHouse.name, [454, 160], 19.5, "tier");
  ids[tarrantHouse.name] = "tarrant";
  put(iezuHouse.name, [1134, 160], 19.5, "tier");
  ids[iezuHouse.name] = "iezu";

  // Framed Mount Shaitan landmark plaque inside Right Wing (replaces opaque arcade!)
  const shaitanPlace = byId.places.get("mount-shaitan");
  put(shaitanPlace.name, [1134, 716], 17.5, "tier");
  ids[shaitanPlace.name] = "mount-shaitan";

  // All 25 canonical entity name-plaques
  for (const [eid, at, size, kind, full] of NAME_PLAQUES) {
    const ent = byId.entities.get(eid);
    if (!ent) throw new Error(`${SHEET}: unknown entity "${eid}"`);
    const label = full ? ent.name : ent.name.split(" ")[0];
    put(label, at, size, kind);
    ids[label] = eid;
  }

  return { titles, ids };
}

function buildOverlays(source, sheet) {
  const { byId } = source;
  const tarrantHouse = byId.houses.get("tarrant");
  const iezuHouse = byId.houses.get("iezu");
  const sparedTour = sheet.tours.find((t) => t.id === "kin-spared");
  const motherTour = sheet.tours.find((t) => t.id === "kin-mother");

  return [
    {
      id: "tarrant-cuts-and-survival",
      label: tarrantHouse.name,
      note: sparedTour.note,
      defaultOn: false,
      kind: "fault",
      color: "#c83228",
      lines: [
        // Unbroken survival spine (Gerald -> Eric -> Survivors -> Reginal -> Andrys = Narilka)
        {
          points: [[386, 268], [386, 326], [386, 418], [286, 486], [286, 518], [286, 608], [148, 608], [148, 812]],
          width: 2.8,
        },
        {
          points: [[242, 850], [314, 850]],
          width: 2.6,
        },
        // Three generational Merentha slaughters (Almea + Tory/Alix, 8 brothers, 6 murdered heirs)
        {
          points: [[196, 230], [248, 230], [102, 326], [208, 326]],
          width: 2.0,
          dash: [5, 3],
        },
        {
          points: [[496, 230], [562, 230]],
          width: 2.2,
          dash: [5, 3],
        },
        {
          points: [[422, 608], [734, 608], [734, 728], [422, 728]],
          width: 2.0,
          dash: [5, 3],
        },
      ],
      markers: [
        { at: [214, 230], r: 4.8, kind: "cross" },
        { at: [102, 313], r: 4.4, kind: "cross" },
        { at: [208, 313], r: 4.4, kind: "cross" },
        { at: [529, 230], r: 4.8, kind: "cross" },
        { at: [422, 624], r: 4.6, kind: "cross" },
        { at: [578, 624], r: 4.4, kind: "cross" },
        { at: [734, 624], r: 4.4, kind: "cross" },
        { at: [149, 850], r: 5.0, kind: "ring" },
        { at: [407, 850], r: 4.8, kind: "ring" },
      ],
    },
    {
      id: "iezu-mountain-progeny",
      label: iezuHouse.name,
      note: motherTour.note,
      defaultOn: false,
      kind: "current",
      color: "#1b5c82",
      polygons: [
        {
          points: [[920, 192], [1348, 192], [1348, 750], [920, 750]],
          opacity: 0.1,
          hatch: "dots",
        },
      ],
      lines: [
        {
          points: [[1134, 358], [1134, 236], [1036, 432], [980, 504]],
          width: 2.2,
          smooth: true,
        },
        {
          points: [[1134, 236], [1134, 504]],
          width: 2.2,
        },
        {
          points: [[1134, 236], [1232, 432], [1288, 504]],
          width: 2.2,
          smooth: true,
        },
        {
          points: [[960, 250], [888, 250], [888, 852], [818, 852], [960, 870]],
          width: 2.1,
          dash: [6, 3.5],
        },
      ],
      markers: [
        { at: [1134, 236], r: 5.0, kind: "ring" },
        { at: [1134, 358], r: 4.5, kind: "ring" },
        { at: [980, 504], r: 4.5, kind: "diamond" },
        { at: [1134, 504], r: 4.5, kind: "diamond" },
        { at: [1288, 504], r: 4.5, kind: "diamond" },
        { at: [692, 852], r: 4.6, kind: "diamond" },
        { at: [1134, 852], r: 4.6, kind: "diamond" },
      ],
    },
  ];
}

function buildGenealogy(out) {
  const dir = resolveSheetDir(SHEET, out);
  const source = loadColdfireGroup();
  const { sheet } = loadColdfireSheet(SHEET);
  const { say } = sheetWords(source, SHEET);
  const { byId } = source;

  const about = buildSourceIndex(source, sheet.sources);
  const settlements = {};
  const passages = new Map();
  const tours = sheetTours(source, SHEET);
  const srcByBook = sheet.books.map(() => buildSourceIndex(source));

  const routes = tours.map((tour, i) => {
    const list = srcByBook[sheet.books.findIndex((b) => b.work_id === sheet.tours[i].work_id)];
    const visits = tour.stops.map((stop) => {
      const it = stop.item_id
        ? byId.items.get(stop.item_id)
        : stop.event_id
          ? byId.events.get(stop.event_id)
          : byId.entities.get(stop.entity_id);
      if (!STOPS[stop.id]) throw new Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at: STOPS[stop.id], minZoom: 16, kind: "illustrated" };
      return {
        id: stop.id,
        place: stop.place,
        label: stop.heading || it.title || it.name,
        locator: stop.locator || it.locator,
        note: stop.note || it.note || it.role_summary,
        refs: list.refs(stop.refs || it.refs),
      };
    });
    visits.slice(1).forEach((v, n) => {
      const prev = visits[n];
      const from = prev.place;
      const to = v.place;
      const wayKey = `${prev.id}>${v.id}`;
      const via = TOUR_WAYS[wayKey] || [between(settlements[from].at, settlements[to].at)];
      if (!passages.has(`${to}>${from}`)) {
        passages.set(`${from}>${to}`, { from, to, via, mode: "sea" });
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

  const art = tidy(lean(scene(), { off: 0.22, under: 42 }));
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
    sources: srcByBook[b].list,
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

  const buildings = [[34, 130, 840, 798], [902, 130, 464, 798]];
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
    ...(sheet.former ? { former: sheet.former } : {}),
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
    ...files.map((name, i) => [name, books[i]]),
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
