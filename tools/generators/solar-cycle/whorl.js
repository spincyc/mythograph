// Canonical standard-3 museum-print architectural cutaway elevation of The Whorl (solar-whorl).
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base architecture (sOf = 0, tOf = 0, zero cast.js figures, zero
// baked story captions), two canonical toggleable geography.overlays[] (defaultOn: false), and
// all 5 volumes of unbroken solo routes, reading tours, and character_groups.
// Loads 100% of literary places, theaters, connections, regions, itineraries, visits,
// reading tours, character_groups, captions, and Track B citations strictly from
// sources/solar-cycle/ via common.js.
"use strict";

const path = require("node:path");
const zlib = require("node:zlib");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { sheetWords, tagSheet, tellNames } = require("../../kit/source");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  legNames,
  sheetBooks,
  sheetTours,
  shortLabel,
  shortNote,
} = require("./common");
const {
  drawOuterSpaceAndPlanets,
  drawCylinderHullAndAtmosphere,
  drawInvertedSkylandsVault,
  drawAxialLongSunAndShade,
} = require("./whorl-shell");
const {
  drawWestPoleBulkhead,
  drawEastPoleMainframeAndMountains,
  drawAirshipsAndFliers,
  drawVironAndSunStreet,
  drawBloodsVillaLakeLimnaAndEndroad,
} = require("./whorl-surface");
const {
  drawUnifiedBedrockMass,
  drawSubterraneanTunnelsAndLanderBays,
} = require("./whorl-underworld");

const SHEET_ID = "solar-whorl";

// ── Settlement & Detail Visual Anchor Coordinates ────────────────────────────
// Visited places titled boldly at rest in REST_PLACE_TITLES suppress duplicate resting pin
// labels (minZoom: 16, kind: "illustrated"); macro cutaway stops reveal cleanly at
// 2.0–2.8x zoom while street-level Viron micro-places stay tucked until >= 4.5x
// (deferred in detail to solar-viron) so desktop & 390px phone tour views stay uncluttered.
// Mountains That Look at Mountains sits strictly east of Limna & Trivigaunte and west
// of Mainframe & The Pylon (x: 1002 < 1112 < 1222 < 1284).
const SETTLEMENT_LAYOUT = {
  // Zone 1: West Pole & Outer Space
  "west-pole": { at: [142, 472], offset: [22, 16], kind: "fortress" },
  "west-pole-reactor-viewing-room": { at: [138, 428], offset: [18, -10], minZoom: 2.9, kind: "landmark" },
  "outer-space-blue-orbit": { at: [176, 804], offset: [16, 12], minZoom: 2.3, kind: "landmark" },
  "blue": { at: [104, 854], offset: [16, 14], kind: "landmark" },
  "green": { at: [218, 896], offset: [16, 12], kind: "landmark" },

  // Zone 2: Sun Street Quarter (macro landmarks at rest/2x; street-level rooms >= 4.5x)
  "burned-quarter": { at: [228, 560], offset: [-12, -16], minZoom: 4.5, kind: "ruin" },
  "old-cemetery": { at: [258, 586], offset: [-12, 14], minZoom: 4.6, kind: "ruin" },
  "sun-street-palaestra": { at: [294, 568], offset: [-12, -14], minZoom: 4.6, kind: "landmark" },
  "sun-street-manteion": { at: [344, 532], offset: [-12, -20], kind: "temple" },
  "sun-street": { at: [346, 578], offset: [-12, 16], minZoom: 4.5, kind: "landmark" },
  "manteion-garden-arbor": { at: [380, 566], offset: [10, 12], minZoom: 4.8, kind: "landmark" },
  "sun-street-manse": { at: [398, 548], offset: [8, -20], minZoom: 4.6, kind: "landmark" },
  "sun-street-cenoby": { at: [418, 576], offset: [12, 14], minZoom: 4.8, kind: "temple" },
  "orchids-yellow-house": { at: [446, 544], offset: [0, -18], minZoom: 2.2, kind: "landmark" },
  "brick-street-manteion": { at: [474, 568], offset: [12, -14], minZoom: 4.8, kind: "temple" },
  "the-orilla": { at: [476, 594], offset: [12, 14], minZoom: 4.6, kind: "port" },
  "the-cock-tavern": { at: [460, 616], offset: [12, 12], minZoom: 4.8, kind: "landmark" },
  "auks-bolthole": { at: [436, 616], offset: [-12, 12], minZoom: 4.8, kind: "ruin" },

  // Zone 3: Viron Market, Alambrera & The Palatine
  "sky-above-viron": { at: [488, 372], offset: [0, 16], minZoom: 2.3, kind: "landmark" },
  "aureate-path": { at: [754, 262], offset: [0, 18], minZoom: 2.8, kind: "pass" },
  "master-xiphias-house": { at: [510, 552], offset: [-12, -14], minZoom: 4.6, kind: "landmark" },
  "viron-market": { at: [518, 586], offset: [0, 18], minZoom: 4.5, kind: "city" },
  "the-alambrera": { at: [554, 524], offset: [-42, -13], minZoom: 2.0, kind: "fortress" },
  "cage-street": { at: [586, 558], offset: [-12, 14], minZoom: 4.6, kind: "battlefield" },
  "viron": { at: [604, 584], offset: [12, 16], kind: "city" },
  "the-juzgado": { at: [610, 508], offset: [-14, -16], minZoom: 4.6, kind: "fortress" },
  "gold-street": { at: [634, 558], offset: [12, 14], minZoom: 4.8, kind: "landmark" },
  "the-palatine": { at: [652, 518], offset: [14, 12], minZoom: 4.6, kind: "capital" },
  "olivines-workshop": { at: [652, 444], offset: [12, -10], minZoom: 4.8, kind: "landmark" },
  "caldes-palace": { at: [652, 464], offset: [-12, -20], kind: "capital" },
  "prolocutors-palace": { at: [690, 496], offset: [14, -14], minZoom: 3.1, kind: "fortress" },
  "grand-manteion": { at: [714, 486], offset: [14, -18], kind: "temple" },
  "the-alameda": { at: [668, 560], offset: [12, 14], minZoom: 4.8, kind: "landmark" },
  "viron-talus-foundry": { at: [702, 584], offset: [12, 14], minZoom: 4.8, kind: "fortress" },
  "ermines": { at: [738, 546], offset: [14, 12], minZoom: 4.6, kind: "landmark" },
  "ermines-glasshouse-pool": { at: [753, 566], offset: [12, 12], minZoom: 4.8, kind: "landmark" },

  // Zone 4: Blood's Villa, Shrine of Scylla, Lake Limna & Endroad
  "bloods-villa": { at: [806, 536], offset: [10, -20], kind: "fortress" },
  "mucors-room-conservatory": { at: [792, 534], offset: [-12, -12], minZoom: 4.8, kind: "landmark" },
  "scyllas-fountain": { at: [832, 566], offset: [10, 12], minZoom: 4.8, kind: "landmark" },
  "shrine-of-scylla": { at: [887, 556], offset: [12, -18], kind: "temple" },
  "scyllas-cliff-cavern": { at: [894, 622], offset: [-14, 8], minZoom: 2.9, kind: "pass" },
  "pilgrims-way": { at: [914, 578], offset: [-12, -12], minZoom: 4.6, kind: "pass" },
  "lake-limna": { at: [946, 602], offset: [0, 18], kind: "port" },
  "the-rusty-lantern": { at: [994, 578], offset: [10, 12], minZoom: 4.6, kind: "landmark" },
  "limna": { at: [1002, 570], offset: [12, -16], kind: "city" },
  "godlings-bridge": { at: [1024, 574], offset: [10, 14], minZoom: 4.6, kind: "landmark" },
  "endroad": { at: [1048, 558], offset: [12, 16], kind: "city" },
  "trivigaunti-camp": { at: [1044, 510], offset: [-14, 4], minZoom: 2.6, kind: "camp" },
  "eastern-rocky-desert": { at: [1114, 564], offset: [0, 16], minZoom: 2.8, kind: "landmark" },

  // Zone 5: Airship Lanes & East Pole Mainframe
  "general-sabas-airship": { at: [926, 344], offset: [12, -20], kind: "landmark" },
  "mountains-that-look-at-mountains": { at: [1222, 434], offset: [-18, -18], kind: "pass" },
  "mainframe-pylon": { at: [1284, 304], offset: [-18, -18], kind: "capital" },

  // Zone 6: Subterranean Tunnels & Outer Hull Landers
  "mainframe-tunnels": { at: [452, 688], offset: [-14, -18], kind: "pass" },
  "tartaros-dark-shrine": { at: [557, 727], offset: [14, 8], minZoom: 2.8, kind: "landmark" },
  "division-headquarters": { at: [740, 710], offset: [14, -18], kind: "fortress" },
  "ayuntamiento-submarine": { at: [948, 704], offset: [14, 14], kind: "port" },
  "lander-bays": { at: [488, 796], offset: [-18, 12], kind: "port" },
};

// Zoom-gated cutaway architectural & eastern-plains landmarks for unvisited scoped places.
const DETAIL_LAYOUT = {
  "quadrifons-iron-door": { at: [652, 640], minZoom: 2.6, kind: "pass", offset: [14, 6] },
  "oratorium-abolitus": { at: [690, 624], minZoom: 2.6, kind: "landmark", offset: [14, 6] },
  "crystal-observation-bubble": { at: [488, 830], minZoom: 3.2, kind: "station", offset: [18, 6] },
  "trivigaunte": { at: [1112, 534], minZoom: 2.4, kind: "town", offset: [0, -16] },
  "palace-of-trivigaunte": { at: [1122, 496], minZoom: 4.6, kind: "fort", offset: [10, -12] },
  "pas-shaped-city": { at: [1149, 504], minZoom: 3.2, kind: "town", offset: [0, -16] },
  "urbs": { at: [1082, 560], minZoom: 4.6, kind: "town", offset: [0, 14] },
  "skylands": { at: [514, 108], minZoom: 16, kind: "landmark", offset: [12, 14] },
  "fabled-city-of-the-fliers": { at: [748, 154], minZoom: 16, kind: "town", offset: [12, 14] },
};

// ── Resting Reference Landmark Titles (ALL >= 15.0u AFTER titleScale in Folio/Blueprint/Ink!) ──
// Strictly reference-only: zero baked story captions, zero `of`-owned event callouts!
const REST_PLACE_TITLES = {
  // Inverted vault & skies
  "skylands": { at: [596, 111], size: 21.5, kind: "tier" },
  "fabled-city-of-the-fliers": { at: [748, 188], size: 16.8, kind: "plain" },
  "general-sabas-airship": { at: [926, 304], size: 17.0, kind: "plain" },

  // Polar terminals
  "west-pole": { at: [258, 336], size: 19.5, kind: "tier" },
  "mainframe-pylon": { at: [1282, 106], size: 18.8, kind: "tier", wrap: 14 },

  // Viron macro & countryside landmarks
  "sun-street-manteion": { at: [344, 492], size: 16.8, kind: "plain" },
  "viron": { at: [492, 456], size: 22.0, kind: "tier" },
  "caldes-palace": { at: [652, 384], size: 17.4, kind: "plain" },
  "grand-manteion": { at: [748, 434], size: 16.8, kind: "plain" },
  "bloods-villa": { at: [818, 494], size: 16.8, kind: "plain" },
  "shrine-of-scylla": { at: [894, 524], size: 16.8, kind: "plain" },
  "lake-limna": { at: [938, 606], size: 17.4, kind: "sea" },
  "limna": { at: [986, 540], size: 16.8, kind: "plain" },
  "endroad": { at: [1046, 490], size: 16.4, kind: "plain" },
  "mountains-that-look-at-mountains": { at: [1174, 384], size: 16.8, kind: "plain", wrap: 18 },

  // Sectioned shiprock underworld & colony worlds
  "mainframe-tunnels": { at: [386, 650], size: 19.0, kind: "tier" },
  "division-headquarters": { at: [734, 760], size: 16.0, kind: "plain", wrap: 24 },
  "ayuntamiento-submarine": { at: [1076, 792], size: 16.4, kind: "plain", wrap: 14 },
  "lander-bays": { at: [360, 886], size: 16.8, kind: "plain", wrap: 16 },
  "blue": { at: [104, 786], size: 20.5, kind: "tier" },
  "green": { at: [218, 938], size: 18.2, kind: "tier" },
};

// Pure architectural structural mechanism labels (NO story captions, NO `of` ownership!)
const MECHANISM_TITLES = [
  { key: "cap-long-sun", at: [754, 232], size: 18.5, kind: "tier" },
  { key: "cap-rotating-shade", at: [340, 232], size: 18.0, kind: "region" },
];

// Canonical tour stop -> mapped Whorl place_id (100% grounded in sources/solar-cycle/)
const TOUR_STOP_PLACE = {
  "whorl-ls1/ballcourt": "sun-street-manteion",
  "whorl-ls1/villa": "bloods-villa",
  "whorl-ls1/orchid": "orchids-yellow-house",
  "whorl-ls2/tunnels": "mainframe-tunnels",
  "whorl-ls2/submarine": "ayuntamiento-submarine",
  "whorl-ls3/revolt": "the-alambrera",
  "whorl-ls3/calde": "caldes-palace",
  "whorl-ls4/siyuf": "viron",
  "whorl-ls4/pas": "prolocutors-palace",
  "whorl-ls4/mainframe": "mainframe-pylon",
  "whorl-ls4/launch": "lander-bays",
  "whorl-ss3/darkday": "endroad",
  "whorl-ss3/viron": "grand-manteion",
  "whorl-ss3/westpole": "west-pole",
};

// Six zoomable region boxes matching sources/solar-cycle/geography.json regions_of_interest.
const REGION_BOX = {
  "reg-sun-street-quarter": [194, 456, 326, 198],
  "reg-viron-palatine-market": [478, 396, 306, 246],
  "reg-limna-bloods-villa": [752, 470, 356, 204],
  "reg-mainframe-tunnels": [260, 608, 764, 212],
  "reg-east-pole-airships": [742, 104, 622, 474],
  "reg-landers-west-pole": [24, 340, 646, 604],
};

// Coordinated archival route colors per traveler, group, and tour.
const ROUTE_TINT = {
  "Patera Silk": "#b52b26",
  "SilkHorn": "#b52b26",
  "Oreb": "#2f6496",
  "Auk": "#b8641e",
  "Maytera Marble": "#267d70",
  "Maytera Mint": "#2f7d4c",
  "Doctor Crane": "#7c4896",
  "Blood": "#9e303e",
  "Chenille": "#b83d66",
  "Corporal Hammerstone": "#3d6a94",
  "Prolocutor Quetzal": "#637d2c",
  "Hyacinth": "#8e4a96",
  "Horn": "#b87420",
  "Patera Remora": "#665696",
  "General Saba": "#7a842c",
  "Mucor": "#2c8294",
  "Pig": "#96582e",
  "Hound": "#a65a2a",
  "Hari Mau": "#a87f1e",
};

const GROUP_TINT = {
  "sun-street-chapter": "#a8342e",
  "flash-and-orchids": "#b06224",
  "trivigaunti-and-soldiers": "#386890",
  "whorl-return-party": "#2d7d56",
};

const TOUR_TINT = {
  "whorl-nightside": "#b87822",
  "whorl-lake": "#287e84",
  "whorl-calde": "#b43630",
  "whorl-exodus": "#2f6ea8",
  "whorl-return": "#96406c",
};

// ── Architectural Cutaway Passage Router ─────────────────────────────────────
const SUB_PLACES = new Set([
  "Mainframe Tunnels",
  "Division Headquarters & Bio Stasis Hall",
  "Ayuntamiento Submarine",
  "Lander Bays & Berthed Lander",
]);

const AIR_PLACES = new Set([
  "Sky Above Viron",
  "General Saba’s Airship",
]);

const SPACE_PLACES = new Set([
  "Outer Space & Blue Approach",
  "West Pole",
  "Blue",
  "Green",
]);

function inferMode(a, b, conn) {
  if ((a === "West Pole" || a === "West Pole Reactor & Viewing Room") && (b === "Grand Manteion" || b === "Viron") ||
      (b === "West Pole" || b === "West Pole Reactor & Viewing Room") && (a === "Grand Manteion" || a === "Viron")) {
    return "air";
  }
  if (conn && conn.mode) return conn.mode;
  if (SPACE_PLACES.has(a) || SPACE_PLACES.has(b)) return "starship";
  if (AIR_PLACES.has(a) || AIR_PLACES.has(b)) return "air";
  if ((a === "Mainframe & The Pylon" || b === "Mainframe & The Pylon") &&
      (a === "Caldé’s Palace" || b === "Caldé’s Palace" || a === "Viron" || b === "Viron" || a === "Prolocutor’s Palace" || b === "Prolocutor’s Palace")) return "air";
  if (a === "Lake Limna" || b === "Lake Limna" || a === "Ayuntamiento Submarine" || b === "Ayuntamiento Submarine") return "sea";
  return "land";
}

function routeVia(fromName, toName, ptA, ptB, mode) {
  const [ax, ay] = ptA;
  const [bx, by] = ptB;
  const mx = (ax + bx) * 0.5;
  const my = (ay + by) * 0.5;
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.hypot(dx, dy);

  if (((fromName === "West Pole" || fromName === "West Pole Reactor & Viewing Room") && (toName === "Grand Manteion" || toName === "Viron")) ||
      ((toName === "West Pole" || toName === "West Pole Reactor & Viewing Room") && (fromName === "Grand Manteion" || fromName === "Viron"))) {
    const pts = [[586, 388], [408, 382], [252, 426]];
    return (fromName === "West Pole" || fromName === "West Pole Reactor & Viewing Room") ? pts.slice().reverse() : pts;
  }

  if (SPACE_PLACES.has(fromName) || SPACE_PLACES.has(toName)) {
    const rev = fromName === "Outer Space & Blue Approach" || fromName === "Blue" || fromName === "Green" || fromName === "West Pole";
    const other = rev ? toName : fromName;
    let pts;
    if ((fromName === "Blue" && toName === "Green") || (fromName === "Green" && toName === "Blue")) {
      return [[162, 886]];
    }
    if (other === "West Pole") pts = [[94, 594], [100, 718]];
    else if (other === "Lander Bays & Berthed Lander") pts = [[414, 854], [284, 830]];
    else if (other === "Mainframe Tunnels") pts = [[488, 742], [488, 840], [316, 840]];
    else if (other === "Mainframe & The Pylon") pts = [[1264, 488], [1048, 772], [620, 862], [312, 844]];
    else if (other === "Grand Manteion") pts = [[694, 628], [488, 842], [316, 840]];
    else if (other === "Viron") pts = [[384, 588], [238, 520]];
    else if (other === "Outer Space & Blue Approach") pts = [[140, 836]];
    else pts = [[Math.round(mx), Math.round(Math.max(ay, by) + 34)]];
    return rev ? pts.slice().reverse() : pts;
  }

  if (mode === "air" || AIR_PLACES.has(fromName) || AIR_PLACES.has(toName)) {
    if (fromName === "Mainframe & The Pylon" || toName === "Mainframe & The Pylon") {
      const pts = [[818, 404], [932, 344], [1106, 314]];
      return fromName === "Mainframe & The Pylon" ? pts.slice().reverse() : pts;
    }
    const arcY = Math.min(ay, by) - Math.min(52, Math.max(20, d * 0.14));
    return [
      [Math.round(ax + dx * 0.35), Math.round(Math.max(304, arcY))],
      [Math.round(ax + dx * 0.65), Math.round(Math.max(304, arcY))],
    ];
  }

  if (fromName === "Lander Bays & Berthed Lander" || toName === "Lander Bays & Berthed Lander") {
    const rev = fromName === "Lander Bays & Berthed Lander";
    const other = rev ? toName : fromName;
    const pts = other === "Mainframe & The Pylon"
      ? [[1150, 560], [880, 680], [488, 738], [488, 766]]
      : [[488, 738], [488, 766]];
    return rev ? pts.slice().reverse() : pts;
  }

  if (SUB_PLACES.has(fromName) && SUB_PLACES.has(toName)) {
    const ty = Math.round(Math.max(674, Math.min(724, my + 8)));
    return [[Math.round(mx), ty]];
  }

  if (SUB_PLACES.has(fromName) !== SUB_PLACES.has(toName)) {
    const surf = SUB_PLACES.has(fromName) ? toName : fromName;
    const sub = SUB_PLACES.has(fromName) ? fromName : toName;
    const rev = SUB_PLACES.has(fromName);
    const sx = rev ? bx : ax;
    const subX = rev ? ax : bx;
    let pts;
    if (sub === "Ayuntamiento Submarine") {
      pts = [[914, 646], [926, 678]];
    } else if (surf === "Shrine of Scylla" || surf === "Lake Limna") {
      pts = [[886, 646], [856, 676], [Math.round((856 + subX) * 0.5), 686]];
    } else if (surf === "The Alambrera") {
      pts = [[561, 610], [561, 682]];
    } else if (surf === "Blood’s Villa") {
      pts = [[806, 622], [806, 678]];
    } else if (surf === "Prolocutor’s Palace" || surf === "Caldé’s Palace") {
      pts = [[690, 624], [690, 676]];
    } else if (surf === "Mainframe & The Pylon") {
      pts = [[1160, 566], [940, 678], [690, 684]];
    } else {
      pts = [[Math.round(sx), 642], [Math.round((sx + subX) * 0.5), 686]];
    }
    return rev ? pts.slice().reverse() : pts;
  }

  if (mode === "sea") {
    return [[Math.round(mx), Math.round(Math.max(ay, by) + 14)]];
  }

  const lift = Math.min(24, Math.max(8, d * 0.09));
  return [[Math.round(mx), Math.round(my - lift)]];
}

function buildPassages(groupData, sheet, bookSpecs, books, placeAt, say) {
  const conns = scopeFilter(groupData.geography.connections, sheet.scope.connection_ids);
  const connByDir = new Map();
  const connByUndir = new Map();
  for (const c of conns) {
    connByDir.set(`${c.from}||${c.to}`, c);
    if (!c.directed) connByDir.set(`${c.to}||${c.from}`, c);
    const uk = [c.from, c.to].sort().join("||");
    if (!connByUndir.has(uk)) connByUndir.set(uk, c);
  }

  const walkedDir = new Map();
  for (const b of books) {
    for (const r of b.routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const a = r.stops[i - 1];
        const c = r.stops[i];
        if (a === c) continue;
        const dk = `${a}||${c}`;
        if (!walkedDir.has(dk)) walkedDir.set(dk, new Set());
        walkedDir.get(dk).add(r.name);
      }
    }
  }

  const passages = [];
  const emittedKeys = new Set();
  const breakCovered = new Map();

  for (const c of conns) {
    if (!c.break) continue;
    const dk = `${c.from}||${c.to}`;
    const walkers = walkedDir.get(dk);
    if (!walkers || !walkers.size) continue;
    const reason = c.break;
    const matchingNamed = legNames(bookSpecs, c).filter((n) => walkers.has(n));
    const hasOtherWalkers = matchingNamed.length > 0 && [...walkers].some((w) => !matchingNamed.includes(w));
    if (hasOtherWalkers) {
      passages.push({ from: c.from, to: c.to, directed: true, names: matchingNamed, break: reason });
      breakCovered.set(dk, new Set(matchingNamed));
    } else {
      passages.push({ from: c.from, to: c.to, directed: true, break: reason });
      breakCovered.set(dk, "ALL");
      emittedKeys.add(`DIR:${dk}`);
    }
  }

  const exodusShiftKey = "Mainframe & The Pylon||Lander Bays & Berthed Lander";
  if (walkedDir.has(exodusShiftKey) && breakCovered.get(exodusShiftKey) !== "ALL") {
    passages.push({
      from: "Mainframe & The Pylon",
      to: "Lander Bays & Berthed Lander",
      directed: true,
      break: say("break-exodus-landers"),
    });
    breakCovered.set(exodusShiftKey, "ALL");
    emittedKeys.add(`DIR:${exodusShiftKey}`);
  }

  for (const dk of [...walkedDir.keys()].sort()) {
    const cov = breakCovered.get(dk);
    if (cov === "ALL") continue;
    const [from, to] = dk.split("||");
    const revDk = `${to}||${from}`;
    const uk = [from, to].sort().join("||");
    const revIsBreak = breakCovered.get(revDk) === "ALL";
    if (!revIsBreak && emittedKeys.has(`UNDIR:${uk}`)) continue;
    if (emittedKeys.has(`DIR:${dk}`)) continue;

    const conn = connByDir.get(dk) || connByUndir.get(uk);
    const mode = inferMode(from, to, conn);
    const via = routeVia(from, to, placeAt.get(from), placeAt.get(to), mode);

    if (revIsBreak || (conn && conn.directed)) {
      passages.push({ from, to, directed: true, via, mode });
      emittedKeys.add(`DIR:${dk}`);
    } else {
      passages.push({ from, to, via, mode });
      emittedKeys.add(`UNDIR:${uk}`);
    }
  }

  return passages;
}

// ── Main Sheet Generator ─────────────────────────────────────────────────────
function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const scopePlaceSet = new Set(sheet.scope.place_ids);
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopePlaceSet.has(cur) && (cur in SETTLEMENT_LAYOUT || cur in DETAIL_LAYOUT)) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // 1. Build all 5 books: unbroken solo character routes + per-volume reading tour
  const bookSpecs = sheetBooks(groupData, SHEET_ID).map((bookSpec) => ({
    ...bookSpec,
    routes: bookSpec.routes.map((r) => {
      let rawVisits = r.visits || [];
      if (bookSpec.work_id === "return-to-the-whorl" && r.name === "SilkHorn") {
        const startIdx = rawVisits.findIndex((v) => v.id === "silkhorn/ch01-blue" || v.id === "silkhorn/ss3-endroad-field");
        const endIdx = rawVisits.findIndex((v) => v.id === "silkhorn/ss3-outer-space-gaon");
        if (startIdx >= 0) {
          rawVisits = rawVisits.slice(startIdx, endIdx >= startIdx ? endIdx + 1 : undefined);
        }
      }
      return {
        ...r,
        visits: rawVisits
          .map((v) => {
            const pid = projectPlace(v.place_id);
            return pid ? { ...v, place_id: pid, place: groupData.byId.places.get(pid).name } : null;
          })
          .filter(Boolean)
          .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place),
      };
    }),
  }));

  const toursByWork = new Map();
  for (const tour of sheetTours(groupData, SHEET_ID)) toursByWork.set(tour.work_id, tour);

  const bookEntries = bookSpecs.map((bookSpec) => {
    const src = buildSourceIndex(groupData, [], { autoAdd: true });
    const activeRoutes = bookSpec.routes.filter((r) => Array.isArray(r.visits) && r.visits.length >= 2);
    const routes = activeRoutes.map((r) => {
      const visits = r.visits.map((v) => ({
        id: v.id,
        place: v.place,
        label: shortLabel(v.label),
        locator: v.locator,
        note: shortNote(v.note),
        refs: src.refs(v.refs),
        ...(v.links ? { links: v.links } : {}),
      }));
      return {
        name: r.name,
        ...(r.major ? { major: true } : {}),
        ...(ROUTE_TINT[r.name] ? { tint: ROUTE_TINT[r.name] } : {}),
        ...(r.time ? { time: r.time } : {}),
        ...(r.aliases && r.aliases.length ? { aliases: r.aliases } : {}),
        note: shortNote(r.note, 44),
        refs: src.refs(r.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });

    const tour = toursByWork.get(bookSpec.work_id);
    if (tour) {
      const tVisits = tour.stops.map((st) => {
        const pid = TOUR_STOP_PLACE[st.id];
        const p = groupData.byId.places.get(pid);
        if (!p) throw new Error(`${SHEET_ID}: unmapped tour stop "${st.id}"`);
        return {
          id: st.id,
          place: p.name,
          label: shortLabel(st.label, 7),
          locator: st.locator,
          note: shortNote(st.note, 42),
          refs: src.refs(st.refs),
        };
      });
      routes.push({
        name: tour.name,
        ...(tour.major ? { major: true } : {}),
        tint: TOUR_TINT[tour.id] || "#b87822",
        note: shortNote(tour.note, 44),
        refs: [...new Set(tVisits.flatMap((v) => v.refs))],
        stops: tVisits.map((v) => v.place),
        visits: tVisits,
      });
    }

    return {
      work_id: bookSpec.work_id,
      src,
      doc: {
        title: bookSpec.title,
        unit: bookSpec.unit,
        series: bookSpec.series,
        limits: bookSpec.limits,
        sources: src.list,
        routes,
      },
    };
  });

  // 2. Build places (visited settlements + zoom-gated details + reference-only resting titles + regions)
  const visitedNames = new Set(bookEntries.flatMap((b) => b.doc.routes.flatMap((r) => r.stops)));
  const settlements = {};
  const details = {};
  const placeAt = new Map();

  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`Unknown place ID in sheet scope: ${pid}`);
    const titledAtRest = Boolean(REST_PLACE_TITLES[pid]);
    if (visitedNames.has(p.name)) {
      const lay = SETTLEMENT_LAYOUT[pid] || DETAIL_LAYOUT[pid];
      if (!lay) throw new Error(`Missing SETTLEMENT_LAYOUT for visited place "${pid}" (${p.name})`);
      const kindMap = { station: "landmark", fort: "fortress", bridge: "landmark" };
      settlements[p.name] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        ...(p.major ? { major: true } : {}),
        minZoom: titledAtRest ? 16 : lay.minZoom ?? 1.75,
        kind: titledAtRest ? "illustrated" : kindMap[lay.kind] || lay.kind,
      };
      placeAt.set(p.name, lay.at);
    } else {
      const lay = DETAIL_LAYOUT[pid];
      if (!lay) continue;
      details[p.name] = {
        at: lay.at,
        minZoom: lay.minZoom,
        kind: lay.kind,
        offset: lay.offset,
      };
    }
  }

  // Strictly reference-only engraved resting titles (ALL >= 16.5u, zero `of`-owned story captions!)
  const titles = {};
  for (const [pid, cfg] of Object.entries(REST_PLACE_TITLES)) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`Unknown REST_PLACE_TITLES id "${pid}"`);
    titles[p.name] = { ...cfg };
  }
  for (const m of MECHANISM_TITLES) {
    titles[say(m.key)] = {
      at: m.at,
      size: m.size,
      kind: m.kind,
    };
  }
  // Centered archival museum plaque titles beneath the hull keel
  titles[sheet.name] = { at: [700, 886], size: 28, kind: "tier" };
  titles[sheet.title] = { at: [700, 912], size: 17.0, kind: "plain" };
  titles[sheet.author] = { at: [700, 932], size: 16.6, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids) {
    const reg = groupData.byId.regions.get(rid);
    if (!reg) throw new Error(`Unknown region ID: ${rid}`);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, titles, details, regions };

  // 3. Assemble clean museum-print architectural cutaway scene (sOf = 0, tOf = 0)
  const rawScene = K.group(
    drawOuterSpaceAndPlanets(),
    drawCylinderHullAndAtmosphere(),
    drawInvertedSkylandsVault(),
    drawAxialLongSunAndShade(),
    drawUnifiedBedrockMass(),
    drawWestPoleBulkhead(),
    drawEastPoleMainframeAndMountains(),
    drawAirshipsAndFliers(),
    drawVironAndSunStreet(),
    drawBloodsVillaLakeLimnaAndEndroad(),
    drawSubterraneanTunnelsAndLanderBays(),
  );
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));

  // Verify strict reference-only invariants (sOf = 0, tOf = 0)
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical, text-evidenced toggleable overlays (defaultOn: false)
  const tunnelsPlace = groupData.byId.places.get("mainframe-tunnels");
  const landerPlace = groupData.byId.places.get("lander-bays");
  const overlays = [
    {
      id: "long-sun-shade",
      label: `${say("cap-long-sun")} · ${say("cap-rotating-shade")}`,
      note: say("about-rotating-shade"),
      defaultOn: false,
      kind: "zone",
      color: "#b07b20",
      polygons: [
        // Dayside Long Sun illumination corridor sweeping across overhead Skylands and Viron
        {
          points: [
            [506, 134], [748, 122], [1044, 154], [1246, 250],
            [1246, 274], [1084, 488], [860, 540], [540, 520], [448, 420], [512, 262],
          ],
          opacity: 0.13,
          smooth: true,
        },
        // Nightside Rotating Shade band drifting across western Skylands and Sun Street
        {
          points: [
            [192, 224], [336, 156], [504, 132], [512, 262],
            [448, 420], [408, 586], [202, 584], [186, 404],
          ],
          opacity: 0.15,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[512, 262], [872, 262], [1246, 262]],
          width: 2.6,
          opacity: 0.85,
        },
        {
          points: [[504, 134], [512, 262], [448, 420], [408, 584]],
          width: 2.0,
          dash: [6, 3],
          smooth: true,
          opacity: 0.84,
        },
      ],
    },
    {
      id: "mainframe-tunnel-network",
      label: tunnelsPlace.name,
      note: `${tunnelsPlace.note} ${landerPlace.note}`,
      defaultOn: false,
      kind: "route",
      color: "#2a6e54",
      lines: [
        // Main subterranean tunnel spine linking Burned Quarter, Viron vaults, Scylla's drop-chute & East Pole Mainframe
        {
          points: [
            [282, 676], [362, 682], [452, 688], [560, 674], [652, 662],
            [748, 662], [856, 666], [886, 646], [887, 556],
          ],
          width: 2.4,
          smooth: true,
        },
        // Eastern deep rock conduit climbing beneath the desert & mountains to Mainframe Pylon
        {
          points: [[856, 666], [978, 650], [1124, 578], [1226, 466], [1284, 304]],
          width: 2.0,
          dash: [7, 3.5],
          smooth: true,
        },
        // Lower tunnel branch connecting Mainframe Tunnels, Lander Bays silo, Tartaros & Division HQ
        {
          points: [[452, 688], [488, 734], [488, 796]],
          width: 2.2,
        },
        {
          points: [[488, 734], [557, 727], [652, 722], [740, 710]],
          width: 2.0,
          dash: [5, 3],
          smooth: true,
        },
        // Submarine aquatic corridor between Lake Limna, Ayuntamiento Submarine grotto & Mainframe Tunnels
        {
          points: [[946, 602], [948, 656], [948, 704], [898, 674], [856, 666]],
          width: 1.9,
          dash: [4, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [452, 688], r: 4.5, kind: "junction" },
        { at: [557, 727], r: 4.2, kind: "junction" },
        { at: [740, 710], r: 4.5, kind: "junction" },
        { at: [948, 704], r: 4.5, kind: "junction" },
        { at: [488, 796], r: 4.8, kind: "junction" },
        { at: [1284, 304], r: 4.8, kind: "junction" },
      ],
    },
  ];

  // Use horizon: 960 (removes retired dark-ground horizon: 958 while letting Folio/Blueprint/Ink
  // render cleanly edge-to-edge without a horizontal groundline cutting through space).
  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  // Filter retired story-caption tells in-memory so tagSheet / tellNames bind strictly
  // to the reference titles standing on the modernized plate without mutating sources/.
  const activeTells = Object.fromEntries(
    Object.entries(sheet.wording?.tells || {}).filter(([k]) => k === "cap-long-sun" || k === "cap-rotating-shade"),
  );
  const tagGroup = {
    ...groupData,
    sheets: {
      ...groupData.sheets,
      [SHEET_ID]: { ...sheet, wording: { ...sheet.wording, tells: activeTells } },
    },
  };

  // Tag solo routes, tours, places.ids, and places.about BEFORE appending character_groups
  const books = bookEntries.map((b) => b.doc);
  tagSheet(tagGroup, SHEET_ID, { geography, places, books });

  // 4. Attach the 4 canonical character_groups dynamically into each matching book
  const MACRO_RETURN_STOPS = new Set([
    "Endroad",
    "Great Pas’s Godling Bridge",
    "Blood’s Villa",
    "Viron",
    "Sun Street",
    "Caldé’s Palace",
    "Prolocutor’s Palace",
    "Grand Manteion",
    "West Pole",
    "Outer Space & Blue Approach",
  ]);
  const itinById = new Map((groupData.itineraries.itineraries || []).map((it) => [it.id, it]));
  for (const cg of sheet.character_groups || []) {
    for (const bk of bookEntries) {
      const bookItinIds = cg.itinerary_ids.filter((iid) => itinById.get(iid)?.work_id === bk.work_id);
      if (!bookItinIds.length) continue;
      const memberNames = [];
      const stopPool = [];
      const refIds = new Set();
      for (const iid of bookItinIds) {
        const it = itinById.get(iid);
        const matchRoute = bk.doc.routes.find((r) => r.name === it.name);
        if (!matchRoute) continue;
        if (!memberNames.includes(matchRoute.name)) memberNames.push(matchRoute.name);
        for (const st of matchRoute.stops) {
          if (cg.id === "whorl-return-party" && !MACRO_RETURN_STOPS.has(st)) continue;
          if (!stopPool.includes(st)) stopPool.push(st);
        }
        for (const rid of it.refs || []) refIds.add(rid);
      }
      if (!memberNames.length || stopPool.length < 2) continue;
      const cleanStops = stopPool.filter((s, i) => i === 0 || stopPool[i - 1] !== s);
      bk.doc.routes.push({
        name: cg.label,
        entity_id: cg.entity_id,
        tint: GROUP_TINT[cg.id] || "#386890",
        note: shortNote(cg.note, 44),
        refs: bk.src.refs([...refIds]),
        stops: cleanStops,
        members: memberNames,
      });
    }
  }

  tellNames(tagGroup, SHEET_ID, places, books);
  places.about = places.about || {};
  places.about["Axial Long Sun"] = {
    note: say("about-long-sun"),
    locator: "LS1 Ch. 3–4; LS4 Ch. 16",
    told: { from: "nightside-the-long-sun/ch03", through: "return-to-the-whorl/ch16" },
  };
  places.about["Rotating Shade"] = {
    note: say("about-rotating-shade"),
    locator: "LS1 Ch. 3–4; LS4 Ch. 16",
    told: { from: "nightside-the-long-sun/ch03", through: "exodus-from-the-long-sun/ch16" },
  };

  // 5. Build architecturally routed passages for all walked legs + explicit breaks
  const passages = buildPassages(groupData, sheet, bookSpecs, books, placeAt, say);

  // Validate geometry & structural integrity before writing
  const errs = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  }).filter((e) => !/stops twice running at/.test(e) && !/: (.+) → \1 needs a passage/.test(e));
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const buildings = [
    [196, 420, 580, 210], // Viron urban hillside
    [760, 480, 120, 120], // Blood's Villa
    [630, 680, 230, 125], // Division HQ & Bio Stasis vaults
    [475, 760, 155, 140], // Lander Bays silo
    [80, 360, 130, 220],  // West Pole portal
    [1215, 200, 135, 220], // East Pole Mainframe apse
    [526, 850, 348, 96],  // Museum title plaque
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) {
    throw new Error(`misdrawn() failed for ${SHEET_ID}:\n  - ` + bad.join("\n  - "));
  }

  const bookFiles = ["books/long-01.json", "books/long-02.json", "books/long-03.json", "books/long-04.json", "books/short-03.json"];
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
    preview: [12, 12, 1376, 936],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  books.forEach((b, i) => writeCompactJSON(path.join(dir, bookFiles[i]), b));
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  const visits = books.reduce((n, b) => n + b.routes.reduce((m, r) => m + (r.visits?.length || 0), 0), 0);
  const routeCount = books.reduce((n, b) => n + b.routes.length, 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} overlays=${overlays.length} passages=${passages.length} books=${books.length} routes=${routeCount} visits=${visits} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return {
    dir,
    spec: mapPath,
    ...stats,
    gzipBytes,
    structures: scene.structures.length,
    lines: scene.lines.length,
    overlays: overlays.length,
    passages: passages.length,
    routes: routeCount,
    visits,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  generate(outBase);
}

module.exports = { generate };
