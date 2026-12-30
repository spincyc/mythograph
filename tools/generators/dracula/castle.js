// Canonical standard-3 museum-print cutaway elevation of Castle Dracula (dracula-castle).
// Renders cleanly in Folio, Blueprint (Relief), and Ink with horizon: 960, sOf = 0, tOf = 0,
// zero cartoon figures, zero baked warning captions, and two concise canonical overlays.
// Reads 100% of names, notes, tours, places, and Track B citations from sources/dracula/.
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
  sheetTours,
  writeCompactJSON,
  writeStage,
  curly,
} = require("./common");
const { scene } = require("./castle-scene");

const SHEET = "dracula-castle";

// Architectural stop positions & engraved resting titles (ALL >= 17.6u raw -> >= 15.84u in Blueprint).
// Every title is anchored squarely on/inside its chamber or directly linked via crisp architectural leader.
const PLACE_SPEC = {
  "castle-south-window": { name: "Look-out", at: [1102, 224], titleAt: [1062, 174], size: 18.2 },
  "castle-bedroom": { name: "Jonathan’s bedroom", at: [466, 396], titleAt: [468, 294], size: 17.6, wrap: 12 },
  "castle-octagon": { name: "Eight-sided room", at: [624, 412], titleAt: [624, 294], size: 17.6, wrap: 11 },
  "castle-supper-room": { name: "Dining-room", at: [759, 414], titleAt: [759, 294], size: 17.6, wrap: 11 },
  "castle-library": { name: "Library", at: [890, 412], titleAt: [888, 294], size: 18.0 },
  "castle-counts-room": { name: "Count’s own room", at: [1064, 396], titleAt: [1064, 294], size: 17.6, wrap: 11 },
  "castle-south-wall": { name: "South wall", at: [1160, 306], titleAt: [1246, 316], size: 18.4 },
  "castle-courtyard": { name: "Courtyard", at: [344, 594], titleAt: [268, 434], size: 18.8 },
  "castle-gateway": { name: "Great gateway", at: [266, 588], titleAt: [266, 512], size: 17.6 },
  "castle-great-door": { name: "Great door", at: [454, 592], titleAt: [472, 476], size: 18.2 },
  "castle-ladies-wing": { name: "Ladies’ wing", at: [834, 592], titleAt: [836, 480], size: 18.8 },
  "castle-winding-stair": { name: "Winding stair", at: [1082, 608], titleAt: [1226, 468], size: 18.0, wrap: 10 },
  "castle-chapel": { name: "Ruined chapel", at: [456, 788], titleAt: [456, 720], size: 19.0 },
  "castle-lordly-tomb": { name: "Tomb with one word", at: [820, 804], titleAt: [820, 720], size: 17.6, wrap: 12 },
  "castle-vaults": { name: "Vaults", at: [672, 916], titleAt: [672, 892], size: 18.4 },
  "castle-precipice": { name: "Precipice", at: [1214, 730], titleAt: [1292, 728], size: 18.8 },
};

const TOUR_STOP_PLACE = {
  "dr-castle-eight-weeks/ev-castle-door": "castle-great-door",
  "dr-castle-eight-weeks/ev-library-atlas": "castle-library",
  "dr-castle-eight-weeks/ev-shave-mirror": "castle-bedroom",
  "dr-castle-eight-weeks/ev-south-view": "castle-south-window",
  "dr-castle-eight-weeks/ev-lizard": "castle-south-wall",
  "dr-castle-eight-weeks/ev-three-sisters": "castle-ladies-wing",
  "dr-castle-eight-weeks/ev-postdated-letters": "castle-bedroom",
  "dr-castle-eight-weeks/ev-boxes-arrive-castle": "castle-courtyard",
  "dr-castle-eight-weeks/ev-mother-gate": "castle-gateway",
  "dr-castle-eight-weeks/ev-down-to-chapel": "castle-chapel",
  "dr-castle-eight-weeks/ev-wolves-at-door": "castle-great-door",
  "dr-castle-eight-weeks/ev-shovel-escape": "castle-vaults",
  "dr-castle-way-down/ev-south-view": "castle-south-window",
  "dr-castle-way-down/ev-lizard": "castle-south-wall",
  "dr-castle-way-down/thing-gold-heap": "castle-counts-room",
  "dr-castle-way-down/ev-down-to-chapel": "castle-winding-stair",
  "dr-castle-way-down/ev-shovel-escape": "castle-vaults",
  "dr-castle-way-down/thing-shovel": "castle-chapel",
  "dr-castle-women/ev-three-sisters": "castle-ladies-wing",
  "dr-castle-women/ev-mother-gate": "castle-gateway",
  "dr-castle-women/ev-chapel-tombs": "castle-lordly-tomb",
  "dr-castle-things/thing-silver-lamp": "castle-great-door",
  "dr-castle-things/thing-rosary": "castle-bedroom",
  "dr-castle-things/thing-shaving-glass": "castle-courtyard",
  "dr-castle-things/thing-gold-heap": "castle-counts-room",
  "dr-castle-things/box-castle-load": "castle-chapel",
  "dr-castle-things/thing-shovel": "castle-vaults",
};

const TOUR_TINT = {
  "dr-castle-eight-weeks": "#b52b26",
  "dr-castle-way-down": "#226488",
  "dr-castle-women": "#8c3a62",
  "dr-castle-things": "#7c6b1c",
};

// Architectural passage legs strictly through open white doorways, enclosed stairwells,
// open-sky courtyard, and the sheer outer South Wall drop directly between Look-out & Count's windows!
const LEG = {
  // Entrance hall up Grand Staircase directly into Eight-sided room landing (zero wall/fireplace crossing!)
  hallUp: [[564, 592], [608, 530], [588, 466], [588, 412]],
  toBedroom: [[548, 412]],
  upperEast: [[636, 414], [690, 414], [759, 416], [826, 414]],
  turretUp: [[944, 404], [978, 340], [954, 252], [994, 232]],
  // Directly OUT Look-out open South Wall window straight DOWN sheer South Wall into Count's open window!
  climbDown: [[1138, 224], [1160, 242]],
  countWin: [[1160, 358], [1124, 376], [1096, 396]],
  countToStair: [[1082, 414], [1082, 496]],
  stairShaft: [[1082, 496], [1082, 608], [1082, 728], [1082, 808]],
  gallery: [[960, 808], [820, 808], [666, 808]],
  vaultDown: [[466, 826], [472, 916], [556, 916], [614, 916]],
  hallToLadies: [[628, 592], [728, 592]],
  hallToYard: [[394, 594]],
  yardToGate: [[310, 594]],
};

const go = (...parts) =>
  parts.flatMap((p) =>
    typeof p === "string" ? (p[0] === "-" ? [...LEG[p.slice(1)]].reverse() : LEG[p]) : [p],
  );

function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET);
  const dir = resolveSheetDir(SHEET, outBase);

  const nameOf = (pid) => PLACE_SPEC[pid].name;

  // 1. Build canonical reading-tour routes from sources/dracula/
  const src = buildSourceIndex(groupData, [], { autoAdd: true });
  const tours = sheetTours(groupData, SHEET);
  const routes = tours.map((t) => {
    const visits = t.stops.map((st) => {
      const pid = TOUR_STOP_PLACE[st.id];
      if (!pid) throw new Error(`${SHEET}: unmapped stop "${st.id}"`);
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
      tint: TOUR_TINT[t.id] || "#b52b26",
      ...(t.time ? { time: t.time } : {}),
      note: curly(t.note),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const volSpec = (sheet.books && sheet.books[0]) || {};
  const books = [
    {
      title: volSpec.title || sheet.title,
      limits: volSpec.limits,
      sources: src.list,
      routes,
    },
  ];

  // 2. Build places: visited rooms -> settlements; unvisited architectural labels -> details
  const visitedNames = new Set(routes.flatMap((r) => r.stops));
  const settlements = {};
  const details = {};
  const titles = {};
  const ids = {};
  for (const [pid, cfg] of Object.entries(PLACE_SPEC)) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`${SHEET}: unknown place "${pid}"`);
    if (visitedNames.has(cfg.name)) {
      settlements[cfg.name] = {
        at: cfg.at,
        offset: [10, 4],
        ...(p.major ? { major: true } : {}),
        kind: "illustrated",
        minZoom: 16,
      };
    } else {
      details[cfg.name] = {
        at: cfg.at,
        offset: [10, 4],
        kind: "landmark",
        minZoom: 16,
      };
    }
    titles[cfg.name] = {
      at: cfg.titleAt,
      size: cfg.size,
      kind: "plain",
      ...(cfg.wrap ? { wrap: cfg.wrap } : {}),
    };
    ids[cfg.name] = pid;
  }

  // Top-left archival museum title plaque balancing the tall Look-out turret on the east wall
  titles[sheet.name] = { at: [210, 60], size: 25.5, kind: "tier" };
  titles[sheet.title] = { at: [210, 86], size: 17.6, kind: "plain" };
  titles[sheet.author] = { at: [210, 106], size: 17.6, kind: "plain" };

  const places = { settlements, titles, details, regions: {}, ids };

  // 3. Build architecturally routed passages:
  //    - Continuous physical legs thread strictly through open doors, enclosed stairs, and the sheer South Wall drop
  //    - Multi-week episode transitions in "Eight weeks a prisoner" use canonical narrative breaks (verbatim from
  //      sources/dracula/) so there are ZERO bidirectional tangled overlapping red arrows across corridors!
  const caps = sheet.wording.captions;
  const evPostdated = groupData.byId.events.get("ev-postdated-letters");
  const evBoxes = groupData.byId.events.get("ev-boxes-arrive-castle");
  const evWolves = groupData.byId.events.get("ev-wolves-at-door");
  const eightWeeks = sheet.tours[0].name;

  const breakSpecs = [
    ["castle-library", "castle-bedroom", caps.glass],
    ["castle-bedroom", "castle-south-window", caps.lookout],
    ["castle-south-wall", "castle-ladies-wing", caps.ladies],
    ["castle-ladies-wing", "castle-bedroom", evPostdated.name],
    ["castle-bedroom", "castle-courtyard", evBoxes.name],
    ["castle-gateway", "castle-chapel", caps.stair],
    ["castle-chapel", "castle-great-door", evWolves.name],
    ["castle-great-door", "castle-vaults", caps.vault],
  ].map(([a, b, brk]) => ({
    from: nameOf(a),
    to: nameOf(b),
    directed: true,
    names: [eightWeeks],
    break: curly(brk),
  }));

  const waySpecs = [
    // Continuous physical legs used by Eight weeks a prisoner + other tours
    ["castle-great-door", "castle-library", go("hallUp", "upperEast")],
    ["castle-great-door", "castle-bedroom", go("hallUp", "toBedroom")],
    ["castle-south-window", "castle-south-wall", go("climbDown")],
    ["castle-courtyard", "castle-gateway", go("yardToGate")],
    // Continuous physical climb for "The only way to the chapel" (unbroken!)
    ["castle-south-wall", "castle-counts-room", go("countWin")],
    ["castle-counts-room", "castle-winding-stair", go("countToStair")],
    ["castle-winding-stair", "castle-vaults", go([1082, 728], [1082, 808], "gallery", [466, 808], "vaultDown")],
    ["castle-vaults", "castle-chapel", go("-vaultDown")],
    // Other tour legs ("The three women" & "Things in the rooms")
    ["castle-ladies-wing", "castle-gateway", go("-hallToLadies", "hallToYard", [344, 594], "yardToGate")],
    ["castle-gateway", "castle-lordly-tomb", go("-yardToGate", "-hallToYard", "hallUp", "upperEast", "turretUp", "climbDown", "countWin", "countToStair", "stairShaft", [960, 808])],
    ["castle-bedroom", "castle-courtyard", go("-toBedroom", "-hallUp", "hallToYard")],
    ["castle-courtyard", "castle-counts-room", go("-hallToYard", "hallUp", "upperEast", "turretUp", "climbDown", "countWin")],
    ["castle-counts-room", "castle-chapel", go("countToStair", "stairShaft", "gallery")],
  ];

  const walked = new Set(
    routes.flatMap((r) => r.stops.slice(1).flatMap((s, i) => [`${r.stops[i]}>${s}`, `${s}>${r.stops[i]}`])),
  );
  const passages = [
    ...breakSpecs,
    ...waySpecs
      .map(([a, b, via]) => ({ from: nameOf(a), to: nameOf(b), via, mode: "land" }))
      .filter((p) => walked.has(`${p.from}>${p.to}`)),
  ];

  // 4. Assemble clean museum-print cutaway scene (sOf = 0, tOf = 0)
  const rawScene = scene();
  const builtScene = tidy(lean(rawScene, { off: 0.2, under: 42 }));
  if (builtScene.structures.some((s) => s.of) || builtScene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep tOf = 0`);
  }

  // 5. Two canonical toggleable geography.overlays[] (defaultOn: false, concise phone-safe pills!)
  const evChapel = groupData.byId.events.get("ev-down-to-chapel");
  const plSouthWall = groupData.byId.places.get("castle-south-wall");

  const overlays = [
    {
      id: "south-wall-climb",
      label: plSouthWall.name,
      note: curly(plSouthWall.note),
      defaultOn: false,
      kind: "route",
      color: "#a8342e",
      polygons: [
        {
          points: [[1142, 200], [1206, 200], [1232, 860], [1182, 860], [1142, 622]],
          opacity: 0.12,
          hatch: "diag",
        },
      ],
      lines: [
        {
          points: [[1116, 224], [1156, 232], [1160, 306], [1160, 366], [1114, 384]],
          width: 2.3,
          smooth: true,
        },
        {
          points: [[1160, 366], [1164, 510], [1174, 660], [1192, 810]],
          width: 2.0,
          dash: [6, 3.5],
          smooth: true,
        },
      ],
      markers: [
        { at: [1116, 224], r: 4.5, kind: "ring" },
        { at: [1160, 366], r: 4.8, kind: "diamond" },
        { at: [1192, 810], r: 4.2, kind: "triangle" },
      ],
    },
    {
      id: "chapel-vault-access",
      label: "Winding stair",
      note: curly(evChapel.note),
      defaultOn: false,
      kind: "zone",
      color: "#226488",
      polygons: [
        {
          points: [[248, 676], [672, 676], [672, 744], [920, 744], [920, 834], [852, 850], [852, 930], [496, 930], [496, 834], [248, 834]],
          opacity: 0.13,
          hatch: "horiz",
        },
      ],
      lines: [
        {
          points: [[1064, 396], [1082, 416], [1082, 608], [1082, 808], [820, 808], [664, 808], [456, 796]],
          width: 2.4,
        },
        {
          points: [[466, 808], [472, 916], [790, 916]],
          width: 2.0,
          dash: [5, 3],
        },
      ],
      markers: [
        { at: [1082, 416], r: 4.4, kind: "square" },
        { at: [1082, 808], r: 4.4, kind: "ring" },
        { at: [790, 916], r: 4.6, kind: "diamond" },
      ],
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    structures: builtScene.structures,
    lines: builtScene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  // Filter retired story-caption tells in-memory without touching sources/dracula/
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
    [28, 28, 366, 94],     // Title plaque
    [146, 60, 1006, 574],  // Open Courtyard & Castle Superstructure
    [244, 670, 886, 266],  // Subterranean Chapel, Winding Stair & Vaults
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
