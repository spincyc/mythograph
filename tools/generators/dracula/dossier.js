// Canonical standard-3 museum-print cutaway elevation of Carfax Abbey & Dr. Seward's Asylum
// (dracula-dossier). Renders cleanly in Folio, Blueprint (Relief), and Ink with horizon: 960,
// sOf = 0, tOf = 0, zero cartoon figures, zero baked warning captions, and two concise canonical overlays.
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
const { scene } = require("./dossier-scene");

const SHEET = "dracula-dossier";

// Primary architectural rooms & grounds carry engraved resting titles (>= 17.6u raw -> >= 15.84u in Blueprint);
// the 3 study micro-objects (safe, study fire, typed papers) reveal cleanly on zoom (>= 2.6x) clear of floors/borders.
const PLACE_SPEC = {
  "carfax": { name: "Carfax", at: [166, 786], titleAt: [274, 394], size: 21.0, kindTitle: "tier" },
  "carfax-chapel": { name: "The chapel", at: [276, 774], titleAt: [276, 574], size: 18.6 },
  "carfax-keep": { name: "The old part", at: [466, 396], titleAt: [466, 224], size: 18.4 },
  "carfax-hall": { name: "The hall", at: [446, 774], titleAt: [446, 646], size: 18.6 },
  "carfax-pond": { name: "The dark pond", at: [110, 828], titleAt: [114, 864], size: 18.2 },
  "purfleet-wall": { name: "The wall", at: [609, 704], titleAt: [609, 538], size: 18.4 },
  "asylum-lawn": { name: "The lawn", at: [716, 804], titleAt: [712, 862], size: 18.6 },
  "sewards-asylum": { name: "Seward’s Asylum", at: [1114, 784], titleAt: [1092, 182], size: 20.5, kindTitle: "tier" },
  "asylum-harkers-room": { name: "The Harkers’ room", at: [958, 492], titleAt: [958, 336], size: 18.2 },
  "asylum-library": { name: "Dr. Seward’s library", at: [1248, 468], titleAt: [1248, 336], size: 17.8, wrap: 12 },
  "asylum-window": { name: "Renfield’s window", at: [830, 688], titleAt: [754, 688], size: 17.6, wrap: 10 },
  "asylum-renfield-room": { name: "Renfield’s room", at: [966, 774], titleAt: [966, 578], size: 18.4 },
  "asylum-study": { name: "Dr. Seward’s study", at: [1248, 666], titleAt: [1248, 578], size: 18.2, wrap: 12 },
  "asylum-safe": { name: "The safe", at: [1178, 772], minZoom: 2.6, offset: [0, -56] },
  "asylum-hearth": { name: "The study fire", at: [1248, 776], minZoom: 2.6, offset: [0, 50] },
  "asylum-papers": { name: "The typed papers", at: [1314, 756], minZoom: 2.6, offset: [0, -48] },
};

const TOUR_STOP_PLACE = {
  "dr-house-one-night/ev-bat-shot": "asylum-study",
  "dr-house-one-night/ev-renfield-pleads": "asylum-renfield-room",
  "dr-house-one-night/ev-carfax-29": "carfax-chapel",
  "dr-house-one-night/thing-terriers": "carfax",
  "dr-house-one-night/ev-renfield-lets-him-in": "asylum-window",
  "dr-house-one-night/ev-mist-in-room": "asylum-harkers-room",
  "dr-house-renfield/ev-seward-renfield": "asylum-renfield-room",
  "dr-house-renfield/ev-renfield-carfax": "carfax",
  "dr-house-renfield/ev-renfield-pleads": "asylum-renfield-room",
  "dr-house-renfield/ev-renfield-lets-him-in": "asylum-window",
  "dr-house-renfield/ev-fire-and-blood": "asylum-renfield-room",
  "dr-house-papers/doc-seward-cylinders": "asylum-study",
  "dr-house-papers/ev-manifold-reunion": "asylum-papers",
  "dr-house-papers/doc-mina-manifold": "asylum-study",
  "dr-house-papers/ev-fire-and-blood": "asylum-hearth",
  "dr-house-papers/doc-fire-ch21": "asylum-safe",
  "dr-house-papers/ev-closing-note": "asylum-papers",
  "dr-house-boxes/ev-boxes-rail-london": "carfax",
  "dr-house-boxes/ev-carfax-29": "carfax-chapel",
  "dr-house-boxes/thing-breast-lamps": "carfax",
  "dr-house-boxes/ev-sweep-49": "carfax-chapel",
};

const TOUR_TINT = {
  "dr-house-one-night": "#b52b26",
  "dr-house-renfield": "#b8641e",
  "dr-house-papers": "#226488",
  "dr-house-boxes": "#7c6b1c",
};

// Every passage threads strictly through drawn doorways, Renfield's open sash, the dividing wall,
// and the ACTUAL DIAGONAL SWITCHBACK FLIGHTS of the enclosed central asylum staircase!
const LEG = {
  studyToHall: [[1194, 680], [1152, 708], [1144, 782], [1114, 782]],
  hallToRenfield: [[1084, 782]],
  // Diagonal switchback strictly tracing Flight 1 (bottom-left -> mid-right), pivot on mid-landing, Flight 2 (mid-right -> top-left)!
  stairSwitchbackUp: [
    [1092, 796], [1134, 672], [1134, 662], [1130, 654], [1092, 534], [1078, 506],
  ],
  renfieldOutLawn: [[830, 688], [786, 792], [716, 804], [648, 802]],
  overWallTop: [[609, 590]],
  intoCarfaxHall: [[546, 782], [446, 780], [392, 782]],
  chapelWestDoor: [[212, 784], [178, 786]],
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

  // 2. Build places: visited rooms -> settlements; unvisited architectural rooms/landmarks -> details
  const visitedNames = new Set(routes.flatMap((r) => r.stops));
  const settlements = {};
  const details = {};
  const titles = {};
  const ids = {};
  for (const [pid, cfg] of Object.entries(PLACE_SPEC)) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`${SHEET}: unknown place "${pid}"`);
    const titled = Boolean(cfg.titleAt);
    if (visitedNames.has(cfg.name)) {
      settlements[cfg.name] = {
        at: cfg.at,
        offset: cfg.offset || [10, 4],
        ...(p.major ? { major: true } : {}),
        kind: "illustrated",
        minZoom: titled ? 16 : cfg.minZoom ?? 2.6,
      };
    } else {
      details[cfg.name] = {
        at: cfg.at,
        offset: cfg.offset || [10, 4],
        kind: "landmark",
        minZoom: 16,
      };
    }
    if (titled) {
      titles[cfg.name] = {
        at: cfg.titleAt,
        size: cfg.size,
        kind: cfg.kindTitle || "plain",
        ...(cfg.wrap ? { wrap: cfg.wrap } : {}),
      };
    }
    ids[cfg.name] = pid;
  }

  titles[sheet.name] = { at: [217, 60], size: 25.5, kind: "tier" };
  titles[sheet.title] = { at: [217, 86], size: 17.6, kind: "plain" };
  titles[sheet.author] = { at: [217, 106], size: 17.6, kind: "plain" };

  const places = { settlements, titles, details, regions: {}, ids };

  // 3. Build cleanly routed passages:
  //    - "One night, two houses" uses canonical directed breaks between the Asylum scene, the Carfax raid,
  //      and Dracula's entry at Renfield's window — ZERO double-arc tangle inside Renfield's room and ZERO
  //      vertical plunge down the outside brick wall!
  //    - Ascent to The Harkers' room strictly climbs the drawn diagonal switchback stair flights!
  const oneNight = sheet.tours[0].name;
  const evRenfield = groupData.byId.events.get("ev-renfield-lets-him-in");

  const breakSpecs = [
    {
      from: nameOf("asylum-renfield-room"),
      to: nameOf("carfax-chapel"),
      directed: true,
      names: [oneNight],
      break: curly(sheet.tours[0].note),
    },
    {
      from: nameOf("carfax"),
      to: nameOf("asylum-window"),
      directed: true,
      names: [oneNight],
      break: curly(evRenfield.name),
    },
  ];

  const waySpecs = [
    ["asylum-study", "asylum-renfield-room", go("studyToHall", "hallToRenfield")],
    ["carfax-chapel", "carfax", go("chapelWestDoor")],
    // Dracula enters through Renfield's open barred sash, crosses Renfield's room & climbs diagonal switchback stairs!
    ["asylum-window", "asylum-harkers-room", go([894, 706], [966, 766], [1082, 784], "stairSwitchbackUp")],
    ["asylum-window", "asylum-renfield-room", [[896, 742]]],
    ["asylum-renfield-room", "carfax", go("renfieldOutLawn", "overWallTop", "intoCarfaxHall", [276, 780], "chapelWestDoor")],
    ["asylum-study", "asylum-papers", [[1292, 712]]],
    ["asylum-study", "asylum-hearth", [[1248, 722]]],
    ["asylum-hearth", "asylum-safe", [[1212, 774]]],
    ["asylum-safe", "asylum-papers", [[1248, 742]]],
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
  const itRail = groupData.byId.items.get("box-rail-carfax");
  const itCarfax29 = groupData.byId.items.get("box-carfax-29");

  const overlays = [
    {
      id: "carfax-earth-boxes",
      label: "Carfax (29)",
      note: curly(`${itRail.note} ${itCarfax29.note}`),
      defaultOn: false,
      kind: "zone",
      color: "#8f4a22",
      polygons: [
        {
          points: [[170, 726], [382, 726], [382, 806], [170, 806]],
          opacity: 0.14,
          hatch: "horiz",
        },
      ],
      lines: [
        {
          points: [[44, 788], [166, 786], [276, 784], [446, 780], [546, 782]],
          width: 2.3,
        },
      ],
      markers: [
        { at: [166, 786], r: 4.4, kind: "square" },
        { at: [276, 784], r: 4.8, kind: "diamond" },
        { at: [446, 780], r: 4.2, kind: "ring" },
      ],
    },
    {
      id: "asylum-breach-lines",
      label: "Streak of mist",
      note: curly(evRenfield.note),
      defaultOn: false,
      kind: "front",
      color: "#a8342e",
      lines: [
        {
          points: [
            [446, 780], [546, 782], [609, 590], [716, 804], [786, 792],
            [830, 688], [966, 766], [1082, 784], [1092, 796], [1134, 672], [1130, 654], [1092, 534], [958, 492],
          ],
          width: 2.2,
          smooth: false,
        },
        {
          points: [[1114, 782], [1144, 782], [1152, 708], [1248, 774]],
          width: 2.0,
          dash: [5, 3],
        },
      ],
      markers: [
        { at: [609, 590], r: 4.4, kind: "triangle" },
        { at: [830, 688], r: 4.8, kind: "diamond" },
        { at: [958, 492], r: 4.6, kind: "ring" },
        { at: [1248, 774], r: 4.4, kind: "cross" },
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
    [28, 28, 378, 94],     // Title plaque
    [146, 232, 410, 586],  // Carfax Chapel, Hall & Keep
    [590, 580, 36, 232],   // Dividing wall
    [810, 178, 566, 640],  // Seward's Asylum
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
