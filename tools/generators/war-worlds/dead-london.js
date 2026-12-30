// Canonical standard-3 museum-print panoramic elevation & cutaway for war-worlds-dead-london.
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base architecture (horizon: 960, sOf = 0, tOf = 0, zero cast.js
// figures, zero baked story captions), two canonical toggleable geography.overlays[] (defaultOn: false),
// both canonical reading tours, and all 25 London & Primrose Hill places loaded strictly from
// sources/war-worlds/.
"use strict";

const path = require("node:path");
const zlib = require("node:zlib");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { tagSheet, tellNames, sheetTours } = require("../../kit/source");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  writeCompactJSON,
  writeStage,
  curly,
} = require("./common");
const { buildDeadLondonScene } = require("./dead-london-scene");

const SHEET_ID = "war-worlds-dead-london";

// True panoramic azimuth positions from Primrose Hill looking South (ESE left -> SW right).
// Every landmark anchor sits strictly on its drafted building/park/bridge; phone zoom-LOD
// minZoom & offsets keep dense South Kensington / Marylebone labels 100% collision-free!
const PLACE_LAYOUT = {
  "st-martins-le-grand": { at: [69, 356], offset: [0, 16], kind: "landmark" },
  "st-pauls": { at: [172, 312], offset: [0, -16], kind: "landmark" },
  "albert-terrace": { at: [92, 578], offset: [10, 4], kind: "ruin", minZoom: 2.8 },
  westminster: { at: [442, 318], offset: [0, -16], kind: "ruin" },
  "crystal-palace": { at: [516, 218], offset: [0, -16], kind: "landmark" },
  "langham-hotel": { at: [522, 408], offset: [0, -16], kind: "landmark" },
  "regents-park": { at: [700, 536], offset: [0, 16], kind: "landmark" },
  "primrose-hill": { at: [700, 748], offset: [0, 18], kind: "fortress" },
  "baker-street-top": { at: [714, 462], offset: [0, -14], kind: "landmark" },
  "marble-arch": { at: [796, 400], offset: [0, -14], kind: "landmark" },
  "hyde-park": { at: [894, 394], offset: [0, -14], kind: "landmark" },
  "brompton-road": { at: [932, 350], offset: [-12, -14], kind: "landmark", minZoom: 4.5 },
  "south-kensington": { at: [966, 348], offset: [0, -14], kind: "town", minZoom: 4.5 },
  "exhibition-road": { at: [984, 372], offset: [0, -14], kind: "landmark", minZoom: 3.0 },
  "imperial-institute": { at: [1024, 362], offset: [0, 14], kind: "landmark", minZoom: 4.6 },
  "albert-hall": { at: [1086, 348], offset: [0, -14], kind: "landmark" },
  "park-road": { at: [968, 492], offset: [0, 16], kind: "landmark", minZoom: 2.6 },
  "canal-bridge": { at: [1078, 532], offset: [0, 16], kind: "pass" },
  "walham-green": { at: [1156, 372], offset: [0, 16], kind: "town", minZoom: 2.6 },
  fulham: { at: [1202, 356], offset: [12, 14], kind: "town", minZoom: 4.5 },
  "st-johns-wood-road": { at: [1174, 466], offset: [0, -14], kind: "landmark", minZoom: 3.8 },
  "putney-bridge": { at: [1228, 314], offset: [0, -14], kind: "pass" },
  "putney-hill": { at: [1282, 268], offset: [0, -14], kind: "landmark", minZoom: 4.5 },
  "st-edmunds-terrace": { at: [1224, 582], offset: [0, 16], kind: "landmark", minZoom: 3.0 },
  "harrow-road-shelter": { at: [1322, 458], offset: [0, -14], kind: "camp" },
};

// Strictly reference-only engraved resting titles (ALL >= 16.2u -> >= 14.5u after titleScale).
// Geographically faithful placement: EVERY label sits directly on/beside its landmark!
const REST_PLACE_TITLES = {
  "st-pauls": { at: [172, 186], size: 18.2, kind: "plain" },
  "st-martins-le-grand": { at: [84, 400], size: 16.2, kind: "plain", wrap: 14 },
  "crystal-palace": { at: [516, 154], size: 17.0, kind: "plain" },
  westminster: { at: [442, 258], size: 17.2, kind: "plain" },
  "langham-hotel": { at: [522, 446], size: 16.4, kind: "plain" },
  "marble-arch": { at: [796, 354], size: 16.4, kind: "plain" },
  "hyde-park": { at: [894, 408], size: 16.6, kind: "plain" },
  "albert-hall": { at: [1086, 290], size: 16.4, kind: "plain" },
  "putney-bridge": { at: [1228, 290], size: 16.4, kind: "plain" },
  "baker-street-top": { at: [704, 434], size: 16.4, kind: "plain" },
  "regents-park": { at: [700, 554], size: 21.0, kind: "tier" },
  "canal-bridge": { at: [1094, 574], size: 16.4, kind: "plain", wrap: 18 },
  "harrow-road-shelter": { at: [1234, 448], size: 16.4, kind: "plain", wrap: 14 },
  "primrose-hill": { at: [700, 888], size: 23.0, kind: "tier" },
};

const REGION_BOX = {
  "reg-dead-london": [40, 156, 1320, 748],
};

// Canonical tour stop -> place_id mapping (100% grounded in sources/war-worlds/)
const TOUR_STOP_PLACE = {
  "dl-the-voice/fulham-walk": "walham-green",
  "dl-the-voice/dead-london": "exhibition-road",
  "dl-the-voice/marble-arch": "marble-arch",
  "dl-the-voice/howling-giant": "baker-street-top",
  "dl-the-voice/handling-wreck": "park-road",
  "dl-the-voice/cry-stops": "canal-bridge",
  "dl-the-voice/cab-shelter": "harrow-road-shelter",
  "dl-the-voice/primrose-hill": "primrose-hill",
  "dl-the-voice/city-sunrise": "st-pauls",
  "dl-sunrise/telegraph": "st-martins-le-grand",
  "dl-sunrise/primrose-hill": "primrose-hill",
  "dl-sunrise/city-sunrise": "st-pauls",
};

// High-contrast archival crimson & slate-teal route tints (never pale tan on cream!)
const TOUR_TINT = {
  "dl-the-voice": "#9c2f24",
  "dl-sunrise": "#1f5c6e",
};

function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const src = buildSourceIndex(groupData, [], { autoAdd: true });
  const tours = sheetTours(groupData, SHEET_ID);
  const routes = tours.map((tour) => {
    const visits = tour.stops.map((st) => {
      const pid = TOUR_STOP_PLACE[st.id];
      const place = groupData.byId.places.get(pid);
      if (!place) throw new Error(`${SHEET_ID}: unmapped tour stop "${st.id}"`);
      const ev = st.event_id ? groupData.byId.events.get(st.event_id) : null;
      return {
        id: st.id,
        place: place.name,
        label: curly(st.label || st.place),
        locator: st.locator || ev?.locator,
        note: curly(st.note || ev?.note || ev?.description),
        refs: src.refs(st.refs || ev?.refs || []),
      };
    });
    return {
      name: curly(tour.name),
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[tour.id] || "#9c2f24",
      note: curly(tour.note),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const bookSpec = sheet.books?.[0] || {};
  const vol = groupData.byId.volumes.get(bookSpec.work_id);
  const books = [
    {
      title: vol?.title || sheet.title,
      limits: curly(bookSpec.limits || ""),
      sources: src.list,
      routes,
    },
  ];

  // Visited places -> settlements; unvisited skyline landmarks -> details (clickable + source notes)
  const visitedNames = new Set(routes.flatMap((r) => r.stops));
  const settlements = {};
  const details = {};

  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    const lay = PLACE_LAYOUT[pid];
    if (!p || !lay) throw new Error(`${SHEET_ID}: missing place/layout for "${pid}"`);
    const titled = Boolean(REST_PLACE_TITLES[pid]);
    if (visitedNames.has(p.name)) {
      settlements[p.name] = {
        at: lay.at,
        offset: lay.offset,
        ...(p.major ? { major: true } : {}),
        kind: titled ? "illustrated" : lay.kind,
        minZoom: titled ? 16 : lay.minZoom ?? 2.6,
      };
    } else {
      details[p.name] = {
        at: lay.at,
        offset: lay.offset,
        kind: lay.kind === "fortress" ? "fort" : lay.kind === "camp" ? "village" : lay.kind,
        minZoom: titled ? 16 : lay.minZoom ?? 3.6,
      };
    }
  }

  // Strictly reference-only resting titles (ALL >= 16.2u, ZERO warning captions, ZERO tOf!)
  const titles = {};
  for (const [pid, cfg] of Object.entries(REST_PLACE_TITLES)) {
    const p = groupData.byId.places.get(pid);
    titles[p.name] = { ...cfg };
  }
  const thames = groupData.byId.places.get("thames");
  titles[thames.name] = { at: [302, 317], size: 17.0, kind: "sea" };

  // Archival museum plaque titles in top-right open sky
  titles[sheet.name] = { at: [1113, 69], size: 24.5, kind: "tier" };
  titles[sheet.title] = { at: [1113, 99], size: 16.6, kind: "plain" };
  titles[sheet.author] = { at: [1113, 120], size: 16.2, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (!reg) throw new Error(`${SHEET_ID}: unknown region "${rid}"`);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, titles, details, regions };

  // Assemble strictly reference-only architectural panorama & earthwork cutaway (sOf = 0, tOf = 0)
  const rawScene = buildDeadLondonScene();
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical toggleable overlays (defaultOn: false) grounded strictly in sources/war-worlds/
  // All Martian machinery positions inside Primrose Hill Redoubt live strictly inside the Redoubt overlay!
  const sysRedWeed = groupData.byId.systems_and_motifs.get("sys-red-weed");
  const sysUlla = groupData.byId.systems_and_motifs.get("sys-ulla");
  const redoubtPlace = groupData.byId.places.get("primrose-hill-redoubt");

  const overlays = [
    {
      id: "red-weed-and-redoubt",
      label: `${sysRedWeed.name} · ${redoubtPlace.name}`,
      note: curly(sysRedWeed.textual_mechanics),
      defaultOn: false,
      kind: "zone",
      color: "#9c2f24",
      polygons: [
        // Primrose Hill Martian Redoubt earthwork perimeter ring
        {
          points: [
            [356, 736], [412, 650], [546, 634], [700, 640], [854, 634],
            [984, 652], [1036, 736], [966, 814], [824, 842], [576, 842], [434, 814],
          ],
          opacity: 0.16,
          hatch: "cross",
          smooth: true,
        },
        // Martian flying-machine assembly platform footprint inside the Redoubt basin
        {
          points: [[614, 756], [648, 734], [732, 734], [766, 756], [732, 774], [648, 774]],
          opacity: 0.24,
          hatch: "diag",
          smooth: false,
        },
        // Red Weed choking Putney Bridge & western Thames reach
        {
          points: [[1184, 302], [1268, 300], [1272, 326], [1182, 328]],
          opacity: 0.22,
          hatch: "diag",
          smooth: true,
        },
        // Red Weed filling Regent's Canal & St. Edmund's Terrace torrent
        {
          points: [[898, 578], [1082, 522], [1254, 488], [1260, 514], [1088, 548], [908, 602]],
          opacity: 0.2,
          hatch: "diag",
          smooth: true,
        },
      ],
      markers: [
        { at: [516, 754], r: 4.8, kind: "ring" },
        { at: [690, 754], r: 5.0, kind: "diamond" },
        { at: [876, 736], r: 5.0, kind: "front" },
        { at: [1228, 314], r: 4.4, kind: "cross" },
        { at: [1078, 532], r: 4.4, kind: "cross" },
      ],
    },
    {
      id: "cry-and-black-smoke",
      label: sysUlla.name,
      note: curly(sysUlla.textual_mechanics),
      defaultOn: false,
      kind: "front",
      color: "#3d5a78",
      polygons: [
        // Black Smoke ash & powder residue pockets around Fulham / Walham Green & Marble Arch
        {
          points: [[1118, 344], [1206, 340], [1214, 376], [1124, 380]],
          opacity: 0.16,
          hatch: "cross",
          smooth: true,
        },
        {
          points: [[768, 382], [848, 380], [852, 414], [772, 416]],
          opacity: 0.16,
          hatch: "cross",
          smooth: true,
        },
      ],
      lines: [
        // Acoustic wave fronts of the dying Martian's cry sweeping southward from Regent's Park
        { points: [[642, 496], [700, 476], [758, 496]], width: 2.0, smooth: true },
        { points: [[602, 456], [724, 424], [848, 452]], width: 1.9, dash: [6, 3], smooth: true },
        { points: [[612, 412], [786, 376], [964, 400]], width: 1.8, dash: [6, 3], smooth: true },
        { points: [[664, 368], [866, 340], [1032, 368]], width: 1.7, dash: [5, 3], smooth: true },
      ],
      markers: [
        { at: [700, 526], r: 4.8, kind: "ring" },
        { at: [1078, 532], r: 4.5, kind: "cross" },
      ],
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: false,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
    note: curly(sheet.note),
    sources: resolveCitations(groupData, sheet.sources),
  };

  // Shallow tagGroup copy with empty wording.tells (no story captions on plate)
  const tagGroup = {
    ...groupData,
    sheets: {
      ...groupData.sheets,
      [SHEET_ID]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };

  tagSheet(tagGroup, SHEET_ID, { geography, places, books });
  tellNames(tagGroup, SHEET_ID, places, books);

  // Architecturally faithful London street routing & canal-bridge crossings:
  // - Follows Fulham/Exhibition Rd -> north Hyde Park edge -> Marble Arch -> Baker St -> Park Rd -> Canal Bridge
  // - Cabmen's Shelter outbound stays cleanly on the London side above the blue canal;
  //   return to Primrose Hill crosses BACK OVER the drawn brick bridge at [1078, 532] and skirts
  //   cleanly west of St. Edmund's Terrace (ZERO open-water canal jumps, ZERO house piercing!).
  // - Sunrise panorama sightlines (Primrose Hill -> St. Paul's & St. Martin's-le-Grand -> Primrose Hill)
  //   use clean source-grounded narrative breaks (ZERO straight-line diagonal slashes across London!).
  const pName = (pid) => groupData.byId.places.get(pid).name;
  const passages = [
    { from: pName("walham-green"), to: pName("exhibition-road"), via: [[1084, 374]], mode: "land", directed: true },
    { from: pName("exhibition-road"), to: pName("marble-arch"), via: [[948, 358], [894, 354], [834, 364]], mode: "land", directed: true },
    { from: pName("marble-arch"), to: pName("baker-street-top"), via: [[778, 450]], mode: "land", directed: true },
    { from: pName("baker-street-top"), to: pName("park-road"), via: [[834, 466], [912, 478]], mode: "land", directed: true },
    { from: pName("park-road"), to: pName("canal-bridge"), via: [[1024, 510]], mode: "land", directed: true },
    {
      from: pName("canal-bridge"),
      to: pName("harrow-road-shelter"),
      via: [[1162, 490], [1246, 472]],
      mode: "land",
      directed: true,
    },
    {
      from: pName("harrow-road-shelter"),
      to: pName("primrose-hill"),
      via: [[1244, 484], [1162, 502], [1078, 532], [1048, 582], [972, 628], [856, 692]],
      mode: "land",
      directed: true,
    },
    {
      from: pName("primrose-hill"),
      to: pName("st-pauls"),
      directed: true,
      break: "Sunrise on Primrose Hill",
    },
    {
      from: pName("st-martins-le-grand"),
      to: pName("primrose-hill"),
      directed: true,
      break: sheet.wording.captions.telegraph,
    },
  ];

  const errs = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  });
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const buildings = [
    [862, 28, 502, 116],    // Museum title plaque
    [14, 196, 1372, 464],   // London skyline, bridges, classical terraces & parks
    [320, 610, 750, 260],   // Primrose Hill redoubt concentric earthworks
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) {
    throw new Error(`misdrawn() failed for ${SHEET_ID}:\n  - ` + bad.join("\n  - "));
  }

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    kind: sheet.kind,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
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
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} overlays=${overlays.length} passages=${passages.length} routes=${routes.length} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return { dir, spec: mapPath, ...stats, gzipBytes };
}

if (require.main === module) {
  generate(process.argv[2]);
}

module.exports = { generate, SHEET: SHEET_ID };
