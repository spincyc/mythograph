// Canonical standard-3 museum-print architectural & naval elevation for war-worlds-thunder-child.
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base geometry (horizon: 960, sOf = 0, tOf = 0, zero cast.js figures,
// zero baked story captions), canonical Sunday-Thames / Wednesday-Sea theater bay headers,
// two canonical toggleable geography.overlays[] (defaultOn: false), and both canonical reading
// tours loaded strictly from sources/war-worlds/.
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
const { buildThunderChildScene } = require("./thunder-child-scene");

const SHEET_ID = "war-worlds-thunder-child";

// Visited stops and architectural detail anchors on the 1400x960 comparative elevation.
// Anchors sit strictly on open embankments, lock gates, and the sea-surface waterline (y=612)
// so naval legs stay cleanly separated above lower-hull cutaway rooms (y=646..688) and below rigging!
const PLACE_LAYOUT = {
  weybridge: { at: [100, 566], offset: [0, -14], kind: "town" },
  "st-georges-hill": { at: [148, 342], offset: [0, -16], kind: "landmark" },
  shepperton: { at: [436, 578], offset: [0, -16], kind: "camp" },
  "shepperton-lock": { at: [370, 608], offset: [0, 18], kind: "pass" },
  "shepperton-church": { at: [478, 412], offset: [0, -16], kind: "landmark" },
  "blackwater-estuary": { at: [662, 612], offset: [0, 18], kind: "port" },
  "off-blackwater": { at: [924, 612], offset: [0, -18], kind: "battlefield" },
  "paddle-steamer-deck": { at: [1268, 612], offset: [0, -16], kind: "port" },
};

// Strictly reference-only engraved resting titles (ALL >= 16.2u -> >= 14.5u after titleScale).
// Zero warning captions, zero `of` story ownership!
const REST_PLACE_TITLES = {
  "st-georges-hill": { at: [146, 266], size: 17.5, kind: "plain" },
  weybridge: { at: [118, 496], size: 17.0, kind: "plain" },
  shepperton: { at: [364, 434], size: 19.2, kind: "tier" },
  "shepperton-church": { at: [478, 286], size: 17.2, kind: "plain", wrap: 14 },
  "shepperton-lock": { at: [382, 668], size: 17.0, kind: "plain" },
  "blackwater-estuary": { at: [672, 686], size: 17.6, kind: "sea", wrap: 12 },
  "off-blackwater": { at: [960, 774], size: 18.2, kind: "sea" },
  "paddle-steamer-deck": { at: [1268, 392], size: 17.2, kind: "plain", wrap: 14 },
};

// Canonical reading tour stop -> place_id mapping (100% grounded in sources/war-worlds/)
const TOUR_STOP_PLACE = {
  "tc-two-waters/shepperton-kill": "shepperton",
  "tc-two-waters/shepperton-boil": "shepperton-lock",
  "tc-two-waters/steamer": "paddle-steamer-deck",
  "tc-two-waters/thunder-child": "off-blackwater",
  "tc-two-waters/thunder-child-wreck": "blackwater-estuary",
  "tc-two-waters/flying-shape": "paddle-steamer-deck",
  "tc-how-one-falls/shepperton-kill": "shepperton",
  "tc-how-one-falls/st-georges-hill": "st-georges-hill",
  "tc-how-one-falls/thunder-child": "off-blackwater",
  "tc-how-one-falls/thunder-child-wreck": "blackwater-estuary",
};

const TOUR_TINT = {
  "tc-two-waters": "#9c2f24",
  "tc-how-one-falls": "#1f5c6e",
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

  // Visited places -> settlements; unvisited scoped landmarks -> details + bold resting titles
  const visitedNames = new Set(routes.flatMap((r) => r.stops));
  const settlements = {};
  const details = {};

  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    const lay = PLACE_LAYOUT[pid];
    if (!p || !lay) throw new Error(`${SHEET_ID}: missing place/layout for "${pid}"`);
    const titledAtRest = Boolean(REST_PLACE_TITLES[pid]);
    if (visitedNames.has(p.name)) {
      settlements[p.name] = {
        at: lay.at,
        offset: lay.offset,
        ...(p.major ? { major: true } : {}),
        kind: titledAtRest ? "illustrated" : lay.kind,
        minZoom: titledAtRest ? 16 : 1.8,
      };
    } else {
      details[p.name] = {
        at: lay.at,
        offset: lay.offset,
        kind: lay.kind,
        minZoom: 16,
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
  const foulness = groupData.byId.places.get("foulness");
  const sysRam = groupData.byId.systems_and_motifs.get("sys-thunder-child");
  titles[thames.name] = { at: [176, 668], size: 18.6, kind: "sea" };
  titles[foulness.name] = { at: [670, 514], size: 17.2, kind: "plain" };
  titles[sysRam.name] = { at: [924, 294], size: 19.6, kind: "tier" };

  // Canonical geographic & temporal theater bay headers (verbatim from sources/war-worlds/!)
  // Immediately clarify the 60-mile / 3-day Surrey Thames <-> Essex Blackwater section break!
  titles[sheet.wording.captions.river] = { at: [298, 156], size: 17.6, kind: "plain" };
  titles[sheet.wording.captions.sea] = { at: [994, 156], size: 17.6, kind: "plain" };

  // Archival museum plaque titles centered in upper sky
  titles[sheet.name] = { at: [700, 58], size: 25.0, kind: "tier" };
  titles[sheet.title] = { at: [700, 88], size: 16.8, kind: "plain" };
  titles[sheet.author] = { at: [700, 108], size: 16.2, kind: "plain" };

  const places = { settlements, titles, details, regions: {} };

  // Assemble strictly reference-only cutaway scene (sOf = 0, tOf = 0)
  const rawScene = buildThunderChildScene();
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical, text-grounded toggleable overlays (defaultOn: false)
  const sysHeatRay = groupData.byId.systems_and_motifs.get("sys-heat-ray");
  const overlays = [
    {
      id: "heat-ray-and-smoke",
      label: sysHeatRay.name,
      note: curly(sysHeatRay.textual_mechanics),
      defaultOn: false,
      kind: "front",
      color: "#a83828",
      polygons: [
        // Black Smoke low drift bank rolling off Foulness over the estuary waterline
        {
          points: [
            [616, 554], [692, 540], [768, 556], [836, 578], [846, 612], [616, 612],
          ],
          opacity: 0.16,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        // Heat-Ray sweep over Weybridge & boiling reach at Shepperton Lock
        { points: [[286, 496], [198, 554], [100, 588]], width: 2.2, dash: [7, 3] },
        { points: [[286, 496], [344, 578], [398, 612]], width: 2.2, dash: [7, 3] },
        // Heat-Ray beam striking HMS Thunder Child off the Blackwater
        { points: [[732, 502], [818, 558], [876, 586]], width: 2.4, dash: [7, 3] },
      ],
      markers: [
        { at: [370, 612], r: 4.5, kind: "front" },
        { at: [876, 586], r: 4.8, kind: "front" },
      ],
    },
    {
      id: "thunder-child-ramming-course",
      label: sysRam.name,
      note: curly(sysRam.textual_mechanics),
      defaultOn: false,
      kind: "route",
      color: "#2a6484",
      lines: [
        // HMS Thunder Child full-speed charge past the paddle steamer into the wading line
        { points: [[1268, 622], [1106, 618], [924, 612], [728, 612]], width: 2.6, smooth: true },
        // Paddle steamer escape lane eastward toward Ostend
        { points: [[1268, 612], [1328, 612], [1372, 612]], width: 2.0, dash: [6, 3] },
        // Twilight sweep arc of the broad flying-machine overhead
        { points: [[744, 246], [964, 206], [1196, 224], [1342, 294]], width: 1.8, dash: [5, 4], smooth: true },
      ],
      markers: [
        { at: [924, 612], r: 4.8, kind: "diamond" },
        { at: [728, 612], r: 4.8, kind: "diamond" },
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

  // Filter retired story-caption tells in-memory so tagSheet / tellNames keep tOf = 0 without mutating sources/
  const tagGroup = {
    ...groupData,
    sheets: {
      ...groupData.sheets,
      [SHEET_ID]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };

  tagSheet(tagGroup, SHEET_ID, { geography, places, books });
  tellNames(tagGroup, SHEET_ID, places, books);

  // Cleanly separated river, sea-surface waterline, and three-day time-break passages:
  // - Shepperton Church embankment -> Shepperton Lock glides smoothly along the riverbank
  // - Parallel westbound (y=608) & eastbound (y=628) naval lanes (20u vertical separation!) stay
  //   strictly ABOVE the cutaway hull chambers (y=646..688) and BELOW the armored casemate & rigging!
  const breaks = sheet.wording.breaks;
  const pName = (pid) => groupData.byId.places.get(pid).name;
  const passages = [
    { from: pName("shepperton"), to: pName("shepperton-lock"), via: [[402, 594]], mode: "land" },
    { from: pName("shepperton-lock"), to: pName("paddle-steamer-deck"), directed: true, break: breaks["ev-steamer"] },
    {
      from: pName("paddle-steamer-deck"),
      to: pName("off-blackwater"),
      via: [[1142, 608], [1034, 608]],
      mode: "sea",
      directed: true,
    },
    {
      from: pName("off-blackwater"),
      to: pName("blackwater-estuary"),
      via: [[824, 608], [734, 608]],
      mode: "sea",
      directed: true,
    },
    {
      from: pName("blackwater-estuary"),
      to: pName("paddle-steamer-deck"),
      via: [[738, 628], [924, 628], [1142, 628]],
      mode: "sea",
      directed: true,
    },
    { from: pName("shepperton"), to: pName("st-georges-hill"), via: [[346, 514], [248, 396]], mode: "land" },
    { from: pName("st-georges-hill"), to: pName("off-blackwater"), directed: true, break: breaks["ev-thunder-child"] },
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
    [448, 20, 504, 110],    // Museum title plaque
    [572, 168, 34, 784],    // Straight architectural diptych bay gutter
    [24, 480, 540, 150],    // Weybridge & Shepperton buildings & lock
    [432, 320, 136, 260],   // Shepperton Church tower & nave
    [700, 320, 448, 390],   // HMS Thunder Child elevation
    [1136, 420, 246, 224],  // Paddle Steamer elevation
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
