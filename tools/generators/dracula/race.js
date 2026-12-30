// Canonical standard-3 museum-print panoramic elevation of the Eastern Carpathian pursuit (dracula).
// Renders cleanly in Folio, Blueprint (Relief), and Ink with horizon: 960, sOf = 0, tOf = 0,
// zero cartoon horses/wheels/figures, zero baked warning captions, zero baked mystery ring/ellipse,
// two concise canonical toggleable overlays, all 5 converging pursuit routes, and both reading tours.
"use strict";

const path = require("node:path");
const zlib = require("node:zlib");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { tagSheet, tellNames } = require("../../kit/source");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  sheetBooks,
  sheetTours,
  writeCompactJSON,
  writeStage,
  curly,
} = require("./common");
const { scene } = require("./race-scene");

const SHEET = "dracula";

// Primary Carpathian & Moldavian landmarks carry engraved resting titles (>= 17.6u raw -> >= 15.84u in Blueprint);
// intermediate pass/river stops reveal cleanly on zoom (>= 2.4x) with clear non-colliding offsets.
// Note: "The hollow" is anchored directly at the climactic crossroads amphitheatre [586, 654]!
const PLACE_SPEC = {
  "castle-dracula": { name: "Castle Dracula", at: [648, 250], titleAt: [648, 106], size: 20.5, kindTitle: "tier" },
  "klausenburgh": { name: "Klausenburgh", at: [78, 628], titleAt: [88, 556], size: 18.4 },
  "bistritz": { name: "Bistritz", at: [208, 570], titleAt: [194, 492], size: 18.6 },
  "borgo-prund": { name: "Borgo Prund", at: [322, 492], titleAt: [316, 378], size: 18.2 },
  "borgo-pass": { name: "Borgo Pass", at: [916, 350], titleAt: [906, 252], size: 19.4, kindTitle: "tier" },
  "veresti": { name: "Veresti", at: [1248, 412], titleAt: [1216, 344], size: 18.8 },
  "fundu": { name: "Fundu", at: [1174, 782], titleAt: [1180, 730], size: 18.6 },
  "strasba": { name: "Strasba", at: [902, 646], titleAt: [950, 594], size: 18.6 },
  "galatz": { name: "Galatz", at: [1282, 858], titleAt: [1260, 926], size: 19.4, kindTitle: "tier" },
  "sunset-hollow": { name: "The hollow", at: [586, 654], titleAt: [586, 706], size: 19.2, kindTitle: "tier" },
  "borgo-by-road": { name: "By-road", at: [826, 336], minZoom: 2.4, offset: [0, -18] },
  "holy-circle": { name: "The ring in the snow", at: [784, 472], minZoom: 2.4, offset: [18, 16] },
  "sereth-bistritza": { name: "Bistritza", at: [1028, 726], minZoom: 2.4, offset: [-18, 20] },
};

const TOUR_STOP_PLACE = {
  "dr-map-last-week/ev-three-prongs": "galatz",
  "dr-map-last-week/ev-veresti-carriage": "veresti",
  "dr-map-last-week/ev-fundu-flag": "fundu",
  "dr-map-last-week/ev-pass-sunrise": "borgo-pass",
  "dr-map-last-week/ev-rapids": "sereth-bistritza",
  "dr-map-last-week/ev-ring-in-snow": "holy-circle",
  "dr-map-last-week/ev-szgany-dawn": "strasba",
  "dr-map-last-week/ev-chapel-tombs": "castle-dracula",
  "dr-map-last-week/ev-borgo-sunset": "sunset-hollow",
  "dr-map-first-ride/ev-crucifix-bistritz": "bistritz",
  "dr-map-first-ride/ev-borgo-caleche": "borgo-pass",
  "dr-map-first-ride/ev-blue-flames": "borgo-by-road",
  "dr-map-first-ride/ev-castle-door": "castle-dracula",
};

const ROUTE_TINT = {
  "the-box": "#9c3028",
  "the-launch": "#226488",
  "the-riders": "#2e7854",
  "the-carriage": "#8c3a62",
  "first-ride": "#b06a1e",
  "dr-map-last-week": "#b52b26",
  "dr-map-first-ride": "#7c6b1c",
};

// Reference road, railway, pass, and river waypoints strictly tracing race-scene.js infrastructure.
const PATHS = {
  klausBistritz: [[148, 608]],
  bistritzPrund: [[264, 540]],
  prundPass: [[444, 438], [614, 400], [776, 376]],
  passByRoad: [[870, 342]],
  byRoadCastle: [[742, 316], [684, 276]],
  byRoadRing: [[802, 404]],
  ringHollow: [[702, 566]],
  galatzVeresti: [[1296, 826], [1344, 716], [1348, 578], [1322, 474]],
  verestiPass: [[1142, 392], [1032, 368]],
  galatzFunduRiver: [[1232, 826]],
  funduRapidsRiver: [[1096, 756]],
  rapidsStrasbaRiver: [[962, 686]],
  strasbaHollowWagon: [[818, 636], [706, 644]],
  strasbaHollowRiders: [[824, 696], [718, 692], [634, 672]],
  rapidsHollowLaunch: [[964, 614], [856, 568], [704, 588]],
  funduStrasbaBank: [[1106, 804], [1014, 756], [922, 718]],
};

function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET);
  const dir = resolveSheetDir(SHEET, outBase);

  const nameOf = (pid) => PLACE_SPEC[pid].name;
  const fullToShort = new Map(
    Object.entries(PLACE_SPEC).map(([pid, cfg]) => [groupData.byId.places.get(pid).name, cfg.name]),
  );
  const called = (full) => fullToShort.get(full) || full;

  // 1. Build all 5 converging pursuit routes + 2 reading tours from sources/dracula/
  const src = buildSourceIndex(groupData, [], { autoAdd: true });
  const rawBooks = sheetBooks(groupData, SHEET);
  const volSpec = (sheet.books && sheet.books[0]) || {};

  const itinRoutes = rawBooks.flatMap((b) =>
    b.routes.map((r) => {
      const visits = r.visits
        .map((v) => ({ ...v, place: called(v.place) }))
        .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place);
      return {
        name: r.name,
        ...(r.major ? { major: true } : {}),
        tint: ROUTE_TINT[r.key] || "#9c3028",
        ...(r.time ? { time: r.time } : {}),
        note: curly(r.note),
        refs: src.refs(r.refs || []),
        stops: visits.map((v) => v.place),
        visits: visits.map((v) => ({
          id: v.id,
          place: v.place,
          label: curly(v.label),
          locator: v.locator,
          note: curly(v.note),
          refs: src.refs(v.refs || []),
          ...(v.links ? { links: v.links } : {}),
        })),
      };
    }),
  );

  const tourRoutes = sheetTours(groupData, SHEET).map((t) => {
    const visits = t.stops.map((st) => {
      const pid = TOUR_STOP_PLACE[st.id];
      if (!pid) throw new Error(`${SHEET}: unmapped tour stop "${st.id}"`);
      const rec =
        groupData.byId.events.get(st.event_id) ||
        groupData.byId.items.get(st.item_id) ||
        groupData.byId.entities.get(st.entity_id) ||
        {};
      return {
        id: st.id,
        place: nameOf(pid),
        label: curly(st.label || rec.name || rec.title || nameOf(pid)),
        locator: st.locator || rec.locator,
        note: curly(st.note || rec.note || rec.description),
        refs: src.refs(st.refs || rec.refs || []),
        ...(st.links ? { links: st.links } : {}),
      };
    });
    return {
      name: t.name,
      ...(t.major ? { major: true } : {}),
      tint: ROUTE_TINT[t.id] || "#b52b26",
      ...(t.time ? { time: t.time } : {}),
      note: curly(t.note),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const routes = [...itinRoutes, ...tourRoutes];
  const books = [
    {
      title: volSpec.title || sheet.title,
      limits: volSpec.limits,
      sources: src.list,
      routes,
    },
  ];

  // 2. Build places (settlements + reference-only resting titles >= 17.6u + canonical named river!)
  const settlements = {};
  const titles = {};
  const ids = {};
  for (const [pid, cfg] of Object.entries(PLACE_SPEC)) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`${SHEET}: unknown place "${pid}"`);
    const titled = Boolean(cfg.titleAt);
    settlements[cfg.name] = {
      at: cfg.at,
      offset: cfg.offset || [10, 4],
      ...(p.major ? { major: true } : {}),
      kind: "illustrated",
      minZoom: titled ? 16 : cfg.minZoom ?? 2.4,
    };
    if (titled) {
      titles[cfg.name] = {
        at: cfg.titleAt,
        size: cfg.size,
        kind: cfg.kindTitle || "plain",
      };
    }
    ids[cfg.name] = pid;
  }

  // Canonical italicized river title naming the Sereth & Bistritza gorge cleanly south of the valley road!
  titles["Sereth & Bistritza"] = { at: [1028, 826], size: 17.8, kind: "sea" };

  titles[sheet.name] = { at: [232, 60], size: 25.5, kind: "tier" };
  titles[sheet.title] = { at: [232, 86], size: 17.6, kind: "plain" };
  titles[sheet.author] = { at: [232, 106], size: 17.6, kind: "plain" };

  const places = { settlements, titles, details: {}, regions: {}, ids };

  // 3. Build cleanly routed passages along drawn railways, double-cased pass roads, river gorge, and mountain tracks
  const passages = [
    { from: nameOf("klausenburgh"), to: nameOf("bistritz"), via: PATHS.klausBistritz, mode: "land" },
    { from: nameOf("bistritz"), to: nameOf("borgo-prund"), via: PATHS.bistritzPrund, mode: "land" },
    { from: nameOf("borgo-prund"), to: nameOf("borgo-pass"), via: PATHS.prundPass, mode: "land" },
    { from: nameOf("bistritz"), to: nameOf("borgo-pass"), via: [...PATHS.bistritzPrund, [322, 492], ...PATHS.prundPass], mode: "land" },
    { from: nameOf("borgo-pass"), to: nameOf("borgo-by-road"), via: PATHS.passByRoad, mode: "land" },
    { from: nameOf("borgo-by-road"), to: nameOf("castle-dracula"), via: PATHS.byRoadCastle, mode: "land" },
    { from: nameOf("borgo-by-road"), to: nameOf("holy-circle"), via: PATHS.byRoadRing, mode: "land" },
    { from: nameOf("holy-circle"), to: nameOf("sunset-hollow"), via: PATHS.ringHollow, mode: "land" },
    { from: nameOf("galatz"), to: nameOf("veresti"), via: PATHS.galatzVeresti, mode: "land" },
    { from: nameOf("veresti"), to: nameOf("borgo-pass"), via: PATHS.verestiPass, mode: "land" },
    { from: nameOf("galatz"), to: nameOf("fundu"), via: PATHS.galatzFunduRiver, mode: "river" },
    { from: nameOf("fundu"), to: nameOf("sereth-bistritza"), via: PATHS.funduRapidsRiver, mode: "river" },
    { from: nameOf("sereth-bistritza"), to: nameOf("strasba"), via: PATHS.rapidsStrasbaRiver, mode: "river" },
    { from: nameOf("fundu"), to: nameOf("strasba"), via: PATHS.funduStrasbaBank, mode: "land" },
    { from: nameOf("sereth-bistritza"), to: nameOf("sunset-hollow"), via: PATHS.rapidsHollowLaunch, mode: "land" },
    { from: nameOf("strasba"), to: nameOf("sunset-hollow"), via: PATHS.strasbaHollowWagon, mode: "land" },
    { from: nameOf("strasba"), to: nameOf("sunset-hollow"), names: ["The riders"], via: PATHS.strasbaHollowRiders, mode: "land" },
    { from: nameOf("veresti"), to: nameOf("fundu"), via: [[1322, 474], [1348, 578], [1296, 716]], mode: "land" },
    { from: nameOf("fundu"), to: nameOf("borgo-pass"), via: [[1096, 756], [1028, 722], [964, 614], [932, 474]], mode: "land" },
    { from: nameOf("borgo-pass"), to: nameOf("sereth-bistritza"), via: [[932, 474], [964, 614]], mode: "land" },
    { from: nameOf("sereth-bistritza"), to: nameOf("holy-circle"), via: [[964, 614], [876, 540]], mode: "land" },
    { from: nameOf("holy-circle"), to: nameOf("strasba"), via: [[836, 558], [872, 608]], mode: "land" },
    { from: nameOf("strasba"), to: nameOf("castle-dracula"), via: [[868, 586], [802, 446], [826, 320], [728, 282]], mode: "land" },
    { from: nameOf("castle-dracula"), to: nameOf("sunset-hollow"), via: [[728, 282], [802, 392], [784, 466], [702, 564]], mode: "land" },
  ];

  // 4. Assemble clean museum-print panoramic elevation scene (sOf = 0, tOf = 0)
  const rawScene = scene();
  const builtScene = tidy(lean(rawScene, { off: 0.2, under: 42 }));
  if (builtScene.structures.some((s) => s.of) || builtScene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep tOf = 0`);
  }

  // 5. Two canonical toggleable geography.overlays[] (defaultOn: false, concise phone-safe pills!)
  //    Note: The Wafer "Ring in the snow" sanctuary circle lives STRICTLY inside overlay #2 (NOT baked onto base plate!)
  const evProngs = groupData.byId.events.get("ev-three-prongs");
  const evRing = groupData.byId.events.get("ev-ring-in-snow");

  const overlays = [
    {
      id: "pursuit-corridors",
      label: "Three ways",
      note: curly(evProngs.note),
      defaultOn: false,
      kind: "route",
      color: "#226488",
      lines: [
        {
          points: [[1296, 826], [1348, 578], [1248, 412], [1046, 368], [916, 350], [826, 320], [784, 466], [586, 654]],
          width: 2.2,
          smooth: true,
        },
        {
          points: [[1282, 858], [1174, 782], [1028, 722], [902, 646], [740, 648], [586, 654]],
          width: 2.2,
          dash: [6, 3],
          smooth: true,
        },
        {
          points: [[1254, 876], [1192, 852], [1106, 804], [1014, 756], [922, 718], [824, 696], [718, 692], [586, 654]],
          width: 1.9,
          dash: [3.5, 3.5],
          smooth: true,
        },
      ],
      markers: [
        { at: [1282, 858], r: 4.6, kind: "square" },
        { at: [1248, 412], r: 4.2, kind: "ring" },
        { at: [916, 350], r: 4.4, kind: "ring" },
        { at: [586, 654], r: 5.0, kind: "diamond" },
      ],
    },
    {
      id: "ring-and-sunset",
      label: "Ring in the snow",
      note: curly(evRing.note),
      defaultOn: false,
      kind: "zone",
      color: "#b05e1a",
      polygons: [
        {
          points: [
            [758, 466], [766, 454], [784, 450], [802, 454], [810, 466],
            [802, 478], [784, 482], [766, 478],
          ],
          opacity: 0.22,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[648, 250], [784, 466], [586, 654]],
          width: 2.2,
          dash: [6, 3.5],
        },
      ],
      markers: [
        { at: [648, 250], r: 4.4, kind: "triangle" },
        { at: [784, 466], r: 5.2, kind: "ring" },
        { at: [586, 654], r: 5.0, kind: "diamond" },
      ],
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: false,
    overlays,
    structures: builtScene.structures,
    lines: builtScene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  // Filter any retired wording tells in-memory without modifying sources/dracula/
  const tagGroup = {
    ...groupData,
    sheets: {
      ...groupData.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books });
  for (const [name, pid] of Object.entries(ids)) {
    (places.ids ||= {})[name] ??= pid;
  }
  tellNames(tagGroup, SHEET, places, books);

  const errs = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  });
  if (errs.length) throw new Error(`${SHEET} faults:\n  - ${errs.join("\n  - ")}`);

  const buildings = [
    [28, 28, 408, 94],    // Title plaque
    [600, 128, 96, 130],  // Castle Dracula summit
    [48, 570, 94, 64],    // Klausenburgh
    [172, 512, 86, 64],   // Bistritz
    [290, 452, 64, 46],   // Borgo Prund
    [890, 330, 52, 24],   // Borgo Pass bridge
    [1216, 376, 86, 42],  // Veresti
    [1146, 744, 56, 36],  // Fundu
    [874, 610, 56, 36],   // Strasba
    [1230, 774, 98, 66],  // Galatz
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw new Error(`${SHEET} misdrawn:\n  - ${bad.join("\n  - ")}`);

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    kind: sheet.kind,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  writeCompactJSON(path.join(dir, "book-01.json"), books[0]);
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  console.log(
    `[${SHEET}] structs=${builtScene.structures.length} lines=${builtScene.lines.length} overlays=${overlays.length} passages=${passages.length} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip`,
  );
  return { dir, spec: mapPath, ...stats, gzipBytes };
}

module.exports = { generate, SHEET };

if (require.main === module) generate(process.argv[2]);
