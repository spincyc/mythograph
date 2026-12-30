// Canonical standard-3 museum-print coastal elevation of Whitby Harbour (dracula-whitby).
// Renders cleanly in Folio, Blueprint (Relief), and Ink with horizon: 960, sOf = 0, tOf = 0,
// zero cartoon figures, zero baked warning captions, and two genuine non-journey canonical overlays.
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
const { scene } = require("./whitby-scene");

const SHEET = "dracula-whitby";

// All 11 Whitby stops with crisp anchored resting titles (>= 17.6u raw -> >= 15.84u in Blueprint)
// and balanced vertical framing (generous top headroom above Whitby Abbey + sleek bottom plinth).
const PLACE_SPEC = {
  "whitby-seat": { name: "The seat", at: [574, 334], titleAt: [568, 302], size: 18.4 },
  "whitby-st-marys": { name: "St. Mary’s Church", at: [736, 336], titleAt: [736, 218], size: 18.8 },
  "whitby-abbey-ruin": { name: "Whitby Abbey", at: [1132, 336], titleAt: [1132, 146], size: 19.6 },
  "whitby-church-steps": { name: "Church steps", at: [876, 482], titleAt: [984, 462], size: 18.4 },
  "whitby-tate-hill": { name: "Tate Hill Pier", at: [540, 616], titleAt: [540, 666], size: 18.2 },
  "whitby-bridge": { name: "The bridge", at: [1152, 624], titleAt: [1142, 742], size: 18.6 },
  "whitby-west-cliff": { name: "West Cliff", at: [346, 750], titleAt: [346, 842], size: 18.8 },
  "whitby-crescent": { name: "The Crescent", at: [134, 750], titleAt: [134, 842], size: 18.8 },
  "whitby-piers": { name: "The two piers", at: [298, 568], titleAt: [322, 434], size: 18.4 },
  "whitby-reef": { name: "The reef", at: [114, 566], titleAt: [114, 508], size: 17.8 },
  "whitby": { name: "Whitby", at: [1316, 650], titleAt: [1316, 746], size: 19.0 },
};

const TOUR_STOP_PLACE = {
  "dr-whitby-run/ev-mina-wakes": "whitby-crescent",
  // Mina looks across the harbour from West Cliff before racing down to the bridge!
  "dr-whitby-run/ev-lucy-cliff": "whitby-west-cliff",
  "dr-whitby-run/ev-mina-runs": "whitby-bridge",
  "dr-whitby-run/ev-lucy-found": "whitby-seat",
  "dr-whitby-run/thing-shawl-pin": "whitby-st-marys",
  "dr-whitby-run/ev-mud-shoes": "whitby-church-steps",
  "dr-whitby-ship/ev-demeter-wreck": "whitby-piers",
  "dr-whitby-ship/thing-wheel-beads": "whitby-tate-hill",
  "dr-whitby-ship/ev-swales-dead": "whitby-church-steps",
  "dr-whitby-ship/ev-boxes-rail-london": "whitby",
  "dr-whitby-summer/ev-mina-whitby": "whitby-crescent",
  "dr-whitby-summer/ev-lying-stones": "whitby-st-marys",
  "dr-whitby-summer/thing-canon-stone": "whitby-seat",
  "dr-whitby-summer/ev-two-bands": "whitby-st-marys",
  "dr-whitby-summer/ev-swales-dead": "whitby-seat",
  "dr-whitby-summer/ev-lucy-cliff": "whitby-west-cliff",
  "dr-whitby-summer/ev-bat-crescent": "whitby-crescent",
  "dr-whitby-summer/ev-red-eyes": "whitby-seat",
  "dr-whitby-summer/ev-lucy-dream": "whitby-piers",
};

const TOUR_TINT = {
  "dr-whitby-run": "#b52b26",
  "dr-whitby-ship": "#226488",
  "dr-whitby-summer": "#8c3a62",
};

// Foot, bridge, stair, and harbour channel legs — strictly on West Cliff terrace, curved West Quay,
// straight across the open Swing Bridge deck (x=1234 -> x=1072), Church Street, 199 Church Steps, or harbour channel.
// ZERO hairpin U-turn, ZERO crossing bridge truss!
const LEG = {
  terrace: [[240, 750]],
  westQuayToBridge: [[422, 752], [504, 796], [700, 794], [920, 774], [1086, 736], [1186, 676], [1234, 626]],
  bridgeWestToSteps: [[1072, 624], [944, 624]],
  stepsLower: [[930, 588], [904, 536]],
  stepsUpper: [[852, 434], [822, 384], [798, 344]],
  churchPath: [[770, 340], [736, 340]],
  toSeat: [[654, 340]],
  strand: [[624, 624], [760, 624], [916, 624], [944, 624]],
  harbourIn: [[376, 586], [460, 604]],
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

  // 1. Build canonical reading tours from sources/dracula/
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

  // 2. Build places: visited stops -> settlements; unvisited landmarks -> details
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
    };
    ids[cfg.name] = pid;
  }

  titles[sheet.name] = { at: [214, 60], size: 25.5, kind: "tier" };
  titles[sheet.title] = { at: [214, 86], size: 17.6, kind: "plain" };
  titles[sheet.author] = { at: [214, 106], size: 17.6, kind: "plain" };

  const places = { settlements, titles, details, regions: {}, ids };

  // 3. Build cleanly routed passages (smooth harbour S-curve across West Quay -> Swing Bridge -> Church Steps!)
  const waySpecs = [
    ["whitby-crescent", "whitby-west-cliff", go("terrace"), "land"],
    ["whitby-west-cliff", "whitby-bridge", go("westQuayToBridge"), "land"],
    ["whitby-bridge", "whitby-seat", go("bridgeWestToSteps", "stepsLower", [876, 482], "stepsUpper", "churchPath", "toSeat"), "land"],
    ["whitby-seat", "whitby-st-marys", [[654, 332]], "land"],
    ["whitby-st-marys", "whitby-church-steps", [[796, 334], [830, 384], [858, 438]], "land"],
    ["whitby-piers", "whitby-tate-hill", go("harbourIn"), "sea"],
    ["whitby-tate-hill", "whitby-church-steps", go("strand", "stepsLower"), "land"],
    ["whitby-church-steps", "whitby", go("-stepsLower", "-bridgeWestToSteps", [1152, 624], [1234, 628], [1274, 642]), "land"],
    ["whitby-crescent", "whitby-st-marys", go("terrace", [346, 750], "westQuayToBridge", [1152, 624], "bridgeWestToSteps", "stepsLower", [876, 482], "stepsUpper", "churchPath"), "land"],
    ["whitby-seat", "whitby-west-cliff", go("-toSeat", "-churchPath", "-stepsUpper", [876, 482], "-stepsLower", "-bridgeWestToSteps", [1152, 624], "-westQuayToBridge"), "land"],
    ["whitby-crescent", "whitby-seat", go("terrace", [346, 750], "westQuayToBridge", [1152, 624], "bridgeWestToSteps", "stepsLower", [876, 482], "stepsUpper", "churchPath", "toSeat"), "land"],
    ["whitby-seat", "whitby-piers", [[482, 376], [386, 462], [326, 524]], "air"],
  ];

  const walked = new Set(
    routes.flatMap((r) => r.stops.slice(1).flatMap((s, i) => [`${r.stops[i]}>${s}`, `${s}>${r.stops[i]}`])),
  );
  const passages = waySpecs
    .map(([a, b, via, mode]) => ({ from: nameOf(a), to: nameOf(b), via, mode }))
    .filter((p) => walked.has(`${p.from}>${p.to}`));

  // 4. Assemble clean museum-print elevation scene (sOf = 0, tOf = 0)
  const rawScene = scene();
  const builtScene = tidy(lean(rawScene, { off: 0.2, under: 42 }));
  if (builtScene.structures.some((s) => s.of) || builtScene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep tOf = 0`);
  }

  // 5. Two genuine non-journey canonical world-phenomenon overlays (defaultOn: false, concise phone-safe pills!)
  const evDemeter = groupData.byId.events.get("ev-demeter-wreck");
  const evLucyCliff = groupData.byId.events.get("ev-lucy-cliff");

  const overlays = [
    {
      id: "demeter-approach",
      label: "Demeter Wreck",
      note: curly(evDemeter.note),
      defaultOn: false,
      kind: "current",
      color: "#226488",
      lines: [
        {
          points: [[36, 558], [114, 564], [216, 570], [298, 570], [418, 598], [540, 616]],
          width: 2.4,
          smooth: true,
        },
        {
          points: [[540, 616], [516, 514], [534, 412], [574, 334]],
          width: 1.9,
          dash: [5, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [114, 564], r: 4.5, kind: "triangle" },
        { at: [298, 570], r: 4.4, kind: "ring" },
        { at: [540, 616], r: 4.8, kind: "diamond" },
      ],
    },
    {
      id: "moonlight-band",
      label: "Band of light",
      note: curly(evLucyCliff.note),
      defaultOn: false,
      kind: "zone",
      color: "#9a6c22",
      polygons: [
        {
          points: [[528, 344], [856, 344], [1264, 344], [1120, 174], [640, 220], [326, 750], [374, 750]],
          opacity: 0.12,
          hatch: "diag",
        },
      ],
      lines: [
        {
          points: [[346, 750], [460, 542], [574, 334]],
          width: 2.1,
          dash: [6, 3.5],
        },
        {
          points: [[574, 334], [736, 336], [1132, 336]],
          width: 1.8,
          dash: [4, 3],
        },
      ],
      markers: [
        { at: [346, 750], r: 4.4, kind: "ring" },
        { at: [574, 334], r: 4.8, kind: "diamond" },
        { at: [1132, 336], r: 4.2, kind: "triangle" },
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

  // Filter retired story-caption tells in-memory without modifying sources/dracula/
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
    [28, 30, 370, 92],     // Title plaque
    [630, 214, 220, 120],  // St. Mary's Church
    [956, 132, 326, 204],  // Whitby Abbey
    [790, 320, 186, 302],  // 199 Church Steps
    [906, 540, 170, 98],   // East Side Old Town
    [1060, 604, 186, 98],  // Swing Bridge
    [1246, 578, 136, 124], // Whitby Railway Terminus
    [24, 610, 220, 146],   // Royal Crescent
    [486, 604, 110, 24],   // Tate Hill Pier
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
