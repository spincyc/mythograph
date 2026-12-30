// Canonical standard-3 museum-print architectural cross-section for war-worlds-sheen.
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base architecture (horizon: 960, sOf = 0, tOf = 0, zero cast.js
// figures, zero baked story captions), two canonical toggleable geography.overlays[] (defaultOn: false),
// all three canonical solo character routes + both reading tours, and all four zoomable regions
// loaded strictly from sources/war-worlds/.
"use strict";

const path = require("node:path");
const zlib = require("node:zlib");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { tagSheet, tellNames, sheetBooks, sheetTours } = require("../../kit/source");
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
const { buildSheenScene } = require("./sheen-scene");

const SHEET_ID = "war-worlds-sheen";

// All 11 scoped Sheen places mapped onto their exact architectural anchors (all visited across solo routes + tours).
// Interior anchors sit cleanly on the uncluttered foreground flagged floor strip (y=708) well below the
// recessed back-wall stove, boiler, and pump (y=690); "Collapsed Gable & Rubble Slope" sits inside the
// open upper-story collapse breach EAST of the brick chimney stack so escape routes strictly indoors!
const PLACE_LAYOUT = {
  "sheen-mortlake-road": { at: [62, 378], offset: [0, -16], kind: "pass" },
  "sheen-first-villa": { at: [148, 356], offset: [0, -16], kind: "ruin" },
  "sheen-pit-rim": { at: [274, 340], offset: [0, -16], kind: "landmark" },
  "sheen-crater-floor": { at: [364, 682], offset: [0, 16], kind: "battlefield" },
  "sheen-rubble-slope": { at: [894, 354], offset: [0, -16], kind: "ruin" },
  "sheen-walled-garden": { at: [1248, 418], offset: [0, -16], kind: "landmark" },
  "sheen-peep-hole": { at: [544, 566], offset: [0, -14], kind: "pass" },
  "sheen-wash-up-kitchen": { at: [686, 708], offset: [0, 16], kind: "landmark" },
  "sheen-scullery-pump": { at: [956, 708], offset: [0, 16], kind: "landmark" },
  "sheen-rear-pantry": { at: [958, 624], offset: [0, -16], kind: "landmark" },
  "sheen-coal-cellar": { at: [1152, 708], offset: [0, 16], kind: "landmark" },
};

// Strictly reference-only engraved resting titles (ALL >= 16.2u -> >= 14.5u after titleScale).
// Positioned cleanly inside uninterrupted sky / cutaway / style-native stratum bands — ZERO line crossings!
const REST_PLACE_TITLES = {
  "sheen-mortlake-road": { at: [72, 224], size: 16.4, kind: "plain", wrap: 14 },
  "sheen-first-villa": { at: [176, 232], size: 16.4, kind: "plain", wrap: 14 },
  "sheen-pit-rim": { at: [306, 282], size: 16.6, kind: "plain", wrap: 14 },
  "sheen-crater-floor": { at: [368, 796], size: 20.5, kind: "tier" },
  "sheen-rubble-slope": { at: [646, 128], size: 16.8, kind: "plain", wrap: 18 },
  "sheen-walled-garden": { at: [1248, 280], size: 16.6, kind: "plain", wrap: 15 },
  "sheen-peep-hole": { at: [446, 336], size: 16.4, kind: "plain", wrap: 12 },
  "sheen-wash-up-kitchen": { at: [690, 796], size: 19.5, kind: "tier" },
  "sheen-scullery-pump": { at: [960, 796], size: 19.0, kind: "tier" },
  "sheen-rear-pantry": { at: [958, 488], size: 16.6, kind: "plain" },
  "sheen-coal-cellar": { at: [1202, 796], size: 19.0, kind: "tier" },
};

const REGION_BOX = {
  "reg-sheen-crater": [28, 238, 504, 520],
  "reg-sheen-kitchen-line": [512, 438, 340, 318],
  "reg-sheen-lower-refuge": [840, 440, 492, 336],
  "reg-sheen-escape-crest": [518, 148, 846, 304],
};

// Canonical tour stop -> place_id mapping (100% grounded in sources/war-worlds/)
const TOUR_STOP_PLACE = {
  "sh-fifteen-days/cyl5-sheen": "sheen-wash-up-kitchen",
  "sh-fifteen-days/sheen-watch": "sheen-peep-hole",
  "sh-fifteen-days/sheen-first-man": "sheen-crater-floor",
  "sh-fifteen-days/sheen-tunnel": "sheen-scullery-pump",
  "sh-fifteen-days/sheen-gunfire": "sheen-pit-rim",
  "sh-fifteen-days/curate-death": "sheen-wash-up-kitchen",
  "sh-fifteen-days/coal-cellar": "sheen-coal-cellar",
  "sh-fifteen-days/sheen-stillness": "sheen-scullery-pump",
  "sh-fifteen-days/sheen-escape": "sheen-rubble-slope",
  "sh-ninth-day/curate-death": "sheen-wash-up-kitchen",
  "sh-ninth-day/curate-dragged": "sheen-peep-hole",
  "sh-ninth-day/coal-cellar": "sheen-coal-cellar",
};

const ROUTE_TINT = {
  "The narrator in the house": "#9c2f24",
  "The curate in the house": "#6e3d8c",
  "The Martians in the pit": "#1f5c6e",
  "Martian Handling-Machine Pit & Probe": "#1f5c6e",
};

const TOUR_TINT = {
  "sh-fifteen-days": "#8f5418",
  "sh-ninth-day": "#285880",
};

// Architecturally faithful directed passages:
// - Pre-impact road crossing & multi-day trapped-episode transitions use clean source-grounded
//   narrative breaks so the lower floor NEVER stacks 4-5 densely braided back-and-forth tracks!
// - Garden entry walks through the real rear garden doorway (x=1132) & down the solid 12-step staircase.
// - Day 15 escape routes strictly INDOORS from The Hole in the Wall across the uncluttered foreground
//   Kitchen floor (y=700), UP the framed staircase through the open stairwell into the collapsed upper
//   story breach (x=894, well EAST of the solid brick chimney at x=688..716!), and cleanly down the
//   eastern rubble slope into the Walled Garden — ZERO exterior brick-wall climbing, ZERO chimney piercing!
const DIRECTED_LEG = {
  "Mortlake Road Bend||Shattered First Villa": { via: [[104, 368]] },
  "Shattered First Villa||Walled Garden & Red Weed": { breakText: "Crossing to the white house" },
  "Shattered First Villa||The Kitchen": { breakText: "Crossing to the white house" },
  "Walled Garden & Red Weed||The Kitchen": {
    via: [[1132, 428], [984, 428], [856, 434], [816, 478], [766, 608], [744, 708]],
  },
  "The Kitchen||The Scullery": { via: [[840, 712]] },
  "The Scullery||The Kitchen": { via: [[840, 698]] },
  "The Scullery||The Hole in the Wall": { via: [[840, 698], [628, 698], [576, 626]] },
  "The Hole in the Wall||The Scullery": { breakKey: "break-hole-scullery" },
  "The Scullery||The Pantry": { via: [[956, 666]] },
  "The Pantry||The Scullery": { via: [[950, 666]] },
  "The Pantry||The Kitchen": { breakText: "The ninth day" },
  "The Kitchen||The Pantry": { via: [[840, 704], [944, 700]] },
  "The Kitchen||Coal Cellar": { via: [[840, 716], [964, 716], [1082, 716]] },
  "Coal Cellar||The Kitchen": { via: [[1082, 700], [956, 700], [840, 700]] },
  "The Scullery||Coal Cellar": { via: [[1082, 714]] },
  "Coal Cellar||The Scullery": { via: [[1082, 700]] },
  "Coal Cellar||The Pantry": { via: [[1082, 698], [968, 696]] },
  "Coal Cellar||The Hole in the Wall": { breakText: "The fifteenth day" },
  "The Hole in the Wall||Coal Cellar": { via: [[584, 646], [642, 714], [840, 714], [964, 714], [1082, 714]] },
  "The Kitchen||The Hole in the Wall": { via: [[614, 698], [574, 624]] },
  "The Hole in the Wall||The Kitchen": { via: [[582, 644], [628, 706]] },
  "The Hole in the Wall||The Pit": { via: [[478, 608], [420, 650]] },
  "The Pit||The Hole in the Wall": { via: [[422, 632], [482, 592]] },
  "Pit Rim Shrubbery||The Pit": { via: [[292, 496], [326, 608]] },
  "The Pit||The Scullery": { via: [[462, 620], [544, 566], [590, 652], [654, 712], [840, 712]] },
  "The Scullery||Pit Rim Shrubbery": { breakKey: "break-scullery-rim" },
  "Pit Rim Shrubbery||The Kitchen": { breakText: "The ninth day" },
  "The Hole in the Wall||Collapsed Gable & Rubble Slope": {
    via: [[586, 648], [636, 702], [748, 702], [776, 606], [824, 466], [848, 412]],
  },
  "The Scullery||Collapsed Gable & Rubble Slope": {
    via: [[840, 700], [752, 700], [778, 604], [826, 464], [850, 410]],
  },
  "Collapsed Gable & Rubble Slope||Walled Garden & Red Weed": { via: [[988, 368], [1114, 404]] },
};

function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const scopeSet = new Set(sheet.scope.place_ids);
  const src = buildSourceIndex(groupData, [], { autoAdd: true });

  // 1. Canonical solo character routes from sheet.books (all 3 itineraries in Sheen)
  const bookSpec = sheetBooks(groupData, SHEET_ID)[0];
  const routes = [];
  for (const r of bookSpec.routes) {
    const visits = (r.visits || [])
      .filter((v) => scopeSet.has(v.place_id))
      .filter((v, i, all) => i === 0 || all[i - 1].place_id !== v.place_id)
      .map((v) => ({
        id: v.id,
        place: groupData.byId.places.get(v.place_id).name,
        label: curly(v.label),
        locator: v.locator,
        note: curly(v.note),
        refs: src.refs(v.refs || []),
      }));
    if (visits.length < 2) continue;
    routes.push({
      name: curly(r.name),
      ...(r.major ? { major: true } : {}),
      tint: ROUTE_TINT[r.name] || "#9c2f24",
      ...(r.time ? { time: curly(r.time) } : {}),
      note: curly(r.note),
      refs: [...new Set([...src.refs(r.refs || []), ...visits.flatMap((v) => v.refs)])].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  // 2. Both canonical reading tours ("Fifteen days", "The ninth day")
  for (const tour of sheetTours(groupData, SHEET_ID)) {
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
    routes.push({
      name: curly(tour.name),
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[tour.id] || "#8f5418",
      note: curly(tour.note),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const books = [
    {
      title: sheet.title,
      series: bookSpec.series || sheet.title,
      limits: curly(bookSpec.limits || ""),
      sources: src.list,
      routes,
    },
  ];

  // 3. Build places: all 11 scoped places are visited -> settlements (illustrated + minZoom 16 for titled landmarks)
  const settlements = {};
  const placeAt = new Map();
  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    const lay = PLACE_LAYOUT[pid];
    if (!p || !lay) throw new Error(`${SHEET_ID}: missing place/layout for "${pid}"`);
    const titled = Boolean(REST_PLACE_TITLES[pid]);
    settlements[p.name] = {
      at: lay.at,
      offset: lay.offset,
      ...(p.major ? { major: true } : {}),
      kind: titled ? "illustrated" : lay.kind,
      minZoom: titled ? 16 : 1.8,
    };
    placeAt.set(p.name, lay.at);
  }

  // Strictly reference-only engraved resting titles (ALL >= 16.2u, ZERO warning captions, ZERO tOf!)
  const titles = {};
  for (const [pid, cfg] of Object.entries(REST_PLACE_TITLES)) {
    const p = groupData.byId.places.get(pid);
    titles[p.name] = { ...cfg };
  }
  // Archival museum plaque titles in top-right sky
  titles[sheet.name] = { at: [1096, 65], size: 23.5, kind: "tier" };
  titles[sheet.title] = { at: [1096, 95], size: 16.6, kind: "plain" };
  titles[sheet.author] = { at: [1096, 116], size: 16.2, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (!reg) throw new Error(`${SHEET_ID}: unknown region "${rid}"`);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, titles, details: {}, regions };

  // 4. Assemble strictly reference-only architectural cross-section (sOf = 0, tOf = 0)
  const rawScene = buildSheenScene();
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical toggleable overlays (defaultOn: false) grounded strictly in sources/war-worlds/
  // All Martian handling-machine / clay smelter machinery & tentacle probe live strictly here!
  const sysRedWeed = groupData.byId.systems_and_motifs.get("sys-red-weed");
  const cap = (sheet.wording && sheet.wording.captions) || {};
  const overlays = [
    {
      id: "sheen-sightlines-and-probe",
      label: curly(cap["ov-probe-label"]),
      note: curly(cap["ov-probe-note"]),
      defaultOn: false,
      kind: "zone",
      color: "#2b6782",
      polygons: [
        // Optical sightline cone cast through The Hole in the Wall across the cylinder & pit rim
        {
          points: [[544, 566], [274, 340], [184, 558], [292, 720], [486, 714]],
          opacity: 0.13,
          smooth: false,
        },
        // Handling-machine & clay-smelter excavation footprint inside The Pit
        {
          points: [[324, 620], [486, 616], [490, 720], [326, 722]],
          opacity: 0.18,
          hatch: "cross",
          smooth: true,
        },
      ],
      lines: [
        { points: [[544, 566], [274, 340]], width: 1.7, dash: [5, 3] },
        { points: [[544, 566], [372, 680]], width: 1.4, dash: [4, 3] },
        { points: [[544, 566], [252, 622]], width: 1.7, dash: [5, 3] },
        // Handling-machine tentacle probe path reaching indoors along open floor to coal-cellar latch
        {
          points: [[412, 662], [544, 566], [620, 702], [840, 702], [956, 702], [1082, 702], [1152, 708]],
          width: 2.3,
          dash: [6, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [372, 680], r: 5.0, kind: "diamond" },
        { at: [428, 668], r: 5.0, kind: "ring" },
        { at: [544, 566], r: 4.5, kind: "ring" },
        { at: [1088, 656], r: 4.5, kind: "diamond" },
      ],
    },
    {
      id: "sheen-red-weed-spread",
      label: sysRedWeed.name,
      note: curly(cap["ov-weed-note"]),
      defaultOn: false,
      kind: "zone",
      color: "#9c2f24",
      polygons: [
        // Red Weed encroaching across the crater slope, sealing The Hole in the Wall & rubble crest
        {
          points: [
            [474, 626], [506, 504], [548, 396], [614, 294], [728, 250],
            [828, 296], [716, 346], [576, 444], [568, 610], [516, 652],
          ],
          opacity: 0.19,
          hatch: "diag",
          smooth: true,
        },
        // Red Weed choking the Walled Garden east of the house
        {
          points: [[1150, 344], [1354, 340], [1362, 438], [1148, 440]],
          opacity: 0.21,
          hatch: "diag",
          smooth: true,
        },
      ],
      markers: [
        { at: [544, 566], r: 4.5, kind: "cross" },
        { at: [1248, 412], r: 4.5, kind: "cross" },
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

  // Build directed architecturally routed passages for every walked leg across all 5 routes
  const walked = new Set();
  const passages = [];
  for (const r of routes) {
    for (let i = 1; i < r.stops.length; i++) {
      const a = r.stops[i - 1], b = r.stops[i];
      if (a === b) continue;
      const dk = `${a}||${b}`;
      if (walked.has(dk)) continue;
      walked.add(dk);
      const spec = DIRECTED_LEG[dk];
      if (!spec) {
        const pa = placeAt.get(a), pb = placeAt.get(b);
        passages.push({
          from: a,
          to: b,
          directed: true,
          via: [[Math.round((pa[0] + pb[0]) / 2), Math.round((pa[1] + pb[1]) / 2)]],
          mode: "land",
        });
      } else if (spec.breakText || spec.breakKey) {
        passages.push({ from: a, to: b, directed: true, break: curly(spec.breakKey ? cap[spec.breakKey] : spec.breakText) });
      } else {
        passages.push({ from: a, to: b, directed: true, via: spec.via, mode: "land" });
      }
    }
  }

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
    [828, 24, 536, 114],   // Museum title plaque
    [96, 232, 108, 158],   // Shattered First Villa
    [152, 534, 210, 180],  // Fifth Martian Cylinder cross-section
    [516, 140, 854, 620],  // Ruined Sheen House, gable, garden & ground-floor suite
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
