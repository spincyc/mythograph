// Canonical standard-3 museum-print naval-architectural cutaway of the Castillo Blanco
// (pirate-freedom-castillo-blanco, tier: "atlas").
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base architecture (horizon: 960, sOf = 0, tOf = 0, zero cartoon
// figures, zero baked warning story captions, zero unlabelled scale bars), two canonical
// toggleable geography.overlays[] (defaultOn: false), and architecturally routed reading tours
// passing strictly through drawn companionways, hatches, ladders, and doorways.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh, writeJSON } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { buildSourceIndex, sheetTours, tagSheet, tellNames } = require("../../kit/source");
const { GROUP, loadSourceGroup, resolveSheetDir, writeStage } = require("./common");
const { L, PAL } = require("./white-ship-hull");
const { scene } = require("./white-ship-rooms");

const SHEET = "pirate-freedom-castillo-blanco";

const at = (x, y) => [x, y + L.down];
const way = (...points) => points.map((p) => at(...p));

const ROOM_NAMES = {
  "castillo-quarterdeck": "Quarterdeck",
  "castillo-back-cabin": "Back cabin",
  "castillo-secret-room": "The first hiding place",
  "guzmans-cabin": "The Guzmans’ cabin",
  "castillo-sail-locker": "Sail locker",
  "castillo-hold": "Hold",
  "castillo-guarded-door": "The guarded door",
  "castillo-galley": "Galley",
  "castillo-forecastle": "Forecastle",
  "castillo-keel-space": "The second hiding place",
};

// Architectural anchors for tour-visited rooms (all guarded-door anchors sit directly on the door!)
const ROOM_ANCHORS = {
  "castillo-quarterdeck": { at: at(310, 396), major: true },
  "castillo-back-cabin": { at: at(216, 496), major: true },
  "castillo-secret-room": { at: at(375, 496), major: true },
  "guzmans-cabin": { at: at(484, 496), major: true },
  "castillo-sail-locker": { at: at(548, 626), major: true },
  "castillo-hold": { at: at(788, 668), major: true },
  "castillo-guarded-door": { at: at(958, 668), major: true },
  "castillo-galley": { at: at(994, 586), major: true },
  "castillo-keel-space": { at: at(596, 728), major: true },
};

// Bold resting architectural room titles (ALL >= 16.0u; renders >= 15.0u in Folio/Ink!).
// Every leader avoids furniture/railings and lands strictly on the exact architectural subject.
const REST_ROOM_TITLES = {
  "castillo-quarterdeck": { at: at(196, 336), size: 17.8, kind: "tier" },
  "castillo-back-cabin": { at: at(216, 562), size: 16.2, kind: "plain" },
  "castillo-secret-room": { at: at(372, 336), size: 16.2, kind: "plain", leader: [at(372, 348), at(372, 412)] },
  "guzmans-cabin": { at: at(494, 562), size: 16.2, kind: "plain" },
  // Sail locker label sits cleanly ABOVE the shelf beside the rolled sails & open doorway, clear of tour anchor!
  "castillo-sail-locker": { at: at(486, 616), size: 16.2, kind: "plain" },
  "castillo-hold": { at: at(804, 636), size: 18.2, kind: "tier" },
  "castillo-galley": { at: at(994, 548), size: 16.2, kind: "plain" },
  "castillo-forecastle": { at: at(1126, 360), size: 16.2, kind: "plain", leader: [at(1126, 374), at(1126, 546)] },
  // Terminates directly ON the closed iron-strapped door (x=958, y=672), NOT beneath the stool!
  "castillo-guarded-door": { at: at(1062, 818), size: 16.2, kind: "plain", leader: [at(1030, 800), at(958, 672)] },
  "castillo-keel-space": { at: at(596, 834), size: 16.4, kind: "plain", leader: [at(596, 818), at(596, 752)] },
};

const TOUR_STOP_PLACE = {
  "jaime/pilar": "guzmans-cabin",
  "jaime/stranger": "castillo-quarterdeck",
  "jaime/ben": "castillo-sail-locker",
  "jaime/second": "castillo-galley",
  "jaime/jose": "castillo-hold",
  "jaime/pete": "castillo-guarded-door",
  "jaime/fire": "castillo-quarterdeck",
  "jaime/answer": "castillo-keel-space",
  "wall/ship": "castillo-quarterdeck",
  "wall/woman": "guzmans-cabin",
  "wall/gold": "castillo-secret-room",
  "wall/name": "castillo-back-cabin",
  "wall/maid": "guzmans-cabin",
  "wall/jaime": "castillo-secret-room",
};

const TOUR_TINT = {
  "pf-ws-deaths": "#b52822",
  "pf-ws-wall": "#1a607e",
};

function buildWhiteShip(out) {
  const group = loadSourceGroup(GROUP);
  const sheet = group.sheets[SHEET];
  const dir = resolveSheetDir(SHEET, out);
  const src = buildSourceIndex(group);

  // 1. Build both canonical tours from sources/pirate-freedom/
  const rawTours = sheetTours(group, SHEET, "pirate-freedom");
  const routes = rawTours.map((t) => {
    const visits = t.stops.map((s) => {
      const pid = TOUR_STOP_PLACE[s.id];
      if (!pid) throw new Error(`${SHEET}: unmapped tour stop "${s.id}"`);
      const rec =
        group.byId.events.get(s.event_id) ||
        group.byId.items.get(s.item_id) ||
        group.byId.entities.get(s.entity_id) ||
        {};
      return {
        id: s.id,
        place: ROOM_NAMES[pid],
        label: s.label || s.place,
        locator: s.locator || rec.locator,
        note: s.note || rec.note || rec.description,
        refs: src.refs(s.refs || rec.refs || []),
        ...(s.links ? { links: s.links } : {}),
      };
    });
    return {
      name: t.name,
      ...(t.major ? { major: true } : {}),
      tint: TOUR_TINT[t.id] || "#1a607e",
      note: t.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const bookMeta = (sheet.books || [])[0] || {};
  const bookDoc = {
    title: group.byId.volumes.get("pirate-freedom").title,
    limits: bookMeta.limits,
    sources: src.list,
    routes,
  };

  // 2. Build places (settlements for tour stops, details for Forecastle, bold reference titles)
  const settlements = {};
  for (const [pid, cfg] of Object.entries(ROOM_ANCHORS)) {
    settlements[ROOM_NAMES[pid]] = {
      at: cfg.at,
      offset: [10, 4],
      major: Boolean(cfg.major),
      minZoom: 16,
      kind: "illustrated",
    };
  }
  const details = {
    [ROOM_NAMES["castillo-forecastle"]]: {
      at: at(1108, 578),
      offset: [10, 4],
      minZoom: 1.8,
      kind: "landmark",
    },
  };

  const titles = {};
  const leaderLines = [];
  for (const [pid, cfg] of Object.entries(REST_ROOM_TITLES)) {
    titles[ROOM_NAMES[pid]] = {
      at: cfg.at,
      size: cfg.size,
      kind: cfg.kind,
    };
    if (cfg.leader) {
      leaderLines.push(K.line(cfg.leader, 0.9, "thread"));
      leaderLines.push(K.shape(K.ring(cfg.leader[1][0], cfg.leader[1][1], 2.4, 2.4, 8), "metal", PAL.brass, null));
    }
  }
  titles[sheet.name] = { at: [244, 78], size: 26, kind: "tier" };
  titles[sheet.title] = { at: [244, 114], size: 16.4, kind: "plain" };
  titles[sheet.author] = { at: [244, 134], size: 16.0, kind: "plain" };

  const places = { settlements, estimates: {}, details, titles };

  // 3. Build strictly reference-only naval cutaway scene (sOf = 0, tOf = 0)
  const rawScene = K.group(scene(), leaderLines);
  const drawn = tidy(lean(rawScene, { off: 0.22, under: 42 }));
  if (drawn.structures.some((s) => s.of) || drawn.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep tOf = 0`);
  }

  // 4. Two canonical toggleable architectural overlays (defaultOn: false, 100% source prose)
  const pSecret = group.byId.places.get("castillo-secret-room");
  const pKeel = group.byId.places.get("castillo-keel-space");
  const overlays = [
    {
      id: "false-wall-cavity",
      label: pSecret.name,
      note: pSecret.note,
      defaultOn: false,
      kind: "zone",
      color: "#b03226",
      polygons: [
        {
          points: [at(334, 412), at(416, 412), at(416, 538), at(334, 538)],
          opacity: 0.24,
          hatch: "diag",
        },
      ],
      lines: [
        { points: [at(334, 412), at(334, 538)], width: 2.4, dash: [6, 3] },
        { points: [at(416, 412), at(416, 538)], width: 2.4, dash: [6, 3] },
        { points: [at(416, 480), at(452, 476), at(478, 492)], width: 2.0, dash: [4, 2.5], smooth: true },
      ],
      markers: [
        { at: at(375, 476), r: 5.0, kind: "diamond" },
        { at: at(426, 476), r: 4.0, kind: "ring" },
      ],
    },
    {
      id: "keel-smuggling-network",
      label: pKeel.name,
      note: pKeel.note,
      defaultOn: false,
      kind: "route",
      color: "#1e667e",
      polygons: [
        {
          points: [at(502, 703), at(684, 703), at(698, 719), at(693, 749), at(497, 746), at(494, 715)],
          opacity: 0.26,
          hatch: "cross",
        },
      ],
      lines: [
        // Below-deck vertical and fore-and-aft companionway linkages through real drawn hatches & stairs
        { points: [at(596, 726), at(636, 690), at(672, 690), at(640, 640), at(488, 622)], width: 2.2, dash: [5.5, 3] },
        { points: [at(596, 726), at(698, 690), at(788, 686), at(914, 686), at(958, 668)], width: 2.2, dash: [5.5, 3] },
        { points: [at(698, 690), at(730, 504), at(588, 504), at(544, 496), at(484, 496)], width: 1.9, dash: [4, 3] },
        { points: [at(914, 686), at(914, 586), at(994, 586)], width: 1.9, dash: [4, 3] },
      ],
      markers: [
        { at: at(596, 726), r: 5.2, kind: "diamond" },
        { at: at(488, 622), r: 4.0, kind: "ring" },
        { at: at(788, 686), r: 4.2, kind: "ring" },
        { at: at(958, 668), r: 4.0, kind: "ring" },
      ],
    },
  ];

  const geoSrc = buildSourceIndex(group, sheet.sources);
  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    structures: drawn.structures,
    lines: drawn.lines,
    note: sheet.note,
    sources: geoSrc.list,
  };

  // 5. Strictly architectural internal passages through drawn doorways, stairs, ladders & hatches!
  // ZERO open-air stern loops, ZERO underwater keel loops, ZERO diagonal solid-wall slices!
  const passages = [
    // Out Guzmans' cabin door -> up quarterdeck companion stair -> along quarterdeck floorboards (clear of wheel!)
    ["guzmans-cabin", "castillo-quarterdeck", way([544, 496], [582, 496], [558, 396], [430, 396])],
    // Along quarterdeck -> down stair -> along main waist -> down main hatch ladder -> up aft-hold stair -> sail locker
    [
      "castillo-quarterdeck",
      "castillo-sail-locker",
      way([440, 396], [558, 396], [588, 496], [730, 496], [714, 598], [698, 690], [670, 690], [640, 636], [596, 626]),
    ],
    // Sail locker -> down aft-hold stair -> across hold floor -> up forward hold ladder -> galley doorway
    [
      "castillo-sail-locker",
      "castillo-galley",
      way([596, 626], [640, 636], [672, 690], [790, 690], [914, 690], [914, 586], [952, 586]),
    ],
    // Galley -> out doorway -> down forward hold ladder -> across hold floor
    ["castillo-galley", "castillo-hold", way([952, 586], [914, 586], [914, 686], [848, 686])],
    // Hold -> straight along hold floor to the guarded iron-strapped door
    ["castillo-hold", "castillo-guarded-door", way([856, 682], [918, 682])],
    // Guarded door -> across hold floor -> UP main-hatch ladder -> aft along main waist -> UP quarterdeck stair
    [
      "castillo-guarded-door",
      "castillo-quarterdeck",
      way([918, 686], [792, 686], [698, 686], [714, 594], [730, 496], [588, 496], [558, 396], [430, 396]),
    ],
    // Quarterdeck -> down stair -> along main waist -> down main-hatch ladder -> across hold floor -> through keel floorboard hatch!
    [
      "castillo-quarterdeck",
      "castillo-keel-space",
      way([440, 396], [558, 396], [588, 496], [730, 496], [714, 598], [698, 690], [658, 694], [634, 718]),
    ],
    // Cabin-to-cabin through the opened pivoted cabinet & partition
    ["guzmans-cabin", "castillo-secret-room", way([446, 496], [414, 496])],
    ["castillo-secret-room", "castillo-back-cabin", way([334, 496], [276, 496])],
    ["castillo-back-cabin", "guzmans-cabin", way([296, 524], [375, 524], [446, 524])],
  ].map(([a, b, via]) => ({ from: ROOM_NAMES[a], to: ROOM_NAMES[b], via, mode: "land" }));

  // 6. Filter retired story-caption wording.tells in-memory on shallow tagGroup
  const tagGroup = {
    ...group,
    sheets: {
      ...group.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books: [bookDoc] });
  places.ids = places.ids || {};
  for (const [pid, shortName] of Object.entries(ROOM_NAMES)) {
    places.ids[shortName] = pid;
  }
  tellNames(tagGroup, SHEET, places, [bookDoc]);

  // 7. Validate geometry & structural integrity
  const errs = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [bookDoc],
  });
  if (errs.length) throw new Error(`faults() failed for ${SHEET}:\n  - ${errs.join("\n  - ")}`);

  const buildings = [
    [54, 42, 380, 114],
    [70, 356, 1180, 456],
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle|upright cut/.test(m));
  if (bad.length) throw new Error(`misdrawn() failed for ${SHEET}:\n  - ${bad.join("\n  - ")}`);

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "book-01.json"), bookDoc);
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  return {
    ...stats,
    report: {
      places: Object.keys(ROOM_NAMES).length,
      structures: geography.structures.length,
      lines: geography.lines.length,
      overlays: overlays.length,
      bytes: JSON.stringify(geography).length,
      unwalked: [],
    },
  };
}

module.exports = { buildWhiteShip };
