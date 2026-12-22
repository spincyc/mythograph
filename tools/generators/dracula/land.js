// Sheet 1: dracula (Britain, Europe & the Carpathians) — Pure Visual Renderer.
// Reads all places, real_geo coordinates, connections, regions, routes, visits, notes,
// locators, and citations strictly from sources/dracula/ via ./common.js.
// Holds only Natural Earth coastline projection, cartographic relief vectors, polyline
// bends, transport corridors, zoom tiers, label offsets, region box padding, and chrome.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const map = require("../../kit/map");
const { round } = require("../../kit/shapes");
const { faults, weigh } = require("../../kit/write");
const {
  ROOT,
  getGroup,
  getSheet,
  resolveSheetDir,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  curly,
} = require("./common");

const COAST_FILE = path.join(ROOT, "examples", "kit", "eighty-days-coast.json");
const SHEET_BOX = [0, 0, 1400, 960];
const MAP_BOX = [16, 16, 1368, 928];
const BOUNDS = [-13.0, 33.4, 34.0, 57.6];

// Projection helper: Lambert conformal conic over Great Britain, Europe, Mediterranean & Black Sea.
const PROJ = map.conic(MAP_BOX, BOUNDS);
const pt = (lon, lat) => PROJ.at(lon, lat);

// Refined Mediterranean island polygons replacing coarse entries (23=Sicily, 24=merged Corsica+Sardinia)
// and adding Crete + Mallorca so the southern Aegean and western Mediterranean read accurately.
const EXTRA_ISLANDS_LONLAT = [
  // Sicily (10-vertex triangular outline)
  [
    [15.65, 38.26], [15.46, 37.82], [15.22, 37.45], [15.14, 36.68], [14.32, 36.96],
    [13.55, 37.25], [12.44, 37.75], [12.78, 38.18], [13.68, 38.05], [14.65, 38.15],
  ],
  // Corsica (separated cleanly from Sardinia by the Strait of Bonifacio)
  [
    [9.36, 43.00], [9.45, 42.65], [9.56, 42.20], [9.41, 41.68], [9.21, 41.40],
    [8.87, 41.52], [8.55, 41.94], [8.56, 42.45], [8.75, 42.65], [9.06, 42.73], [9.31, 42.90],
  ],
  // Sardinia
  [
    [9.27, 41.22], [9.72, 40.95], [9.82, 40.48], [9.66, 39.85], [9.56, 39.13],
    [9.11, 39.18], [8.78, 38.89], [8.38, 39.15], [8.40, 39.85], [8.14, 40.55],
    [8.20, 40.96], [8.76, 40.92],
  ],
  // Crete (anchors the southern Aegean Sea)
  [
    [23.52, 35.56], [24.08, 35.54], [24.75, 35.42], [25.25, 35.34], [25.75, 35.22], [26.30, 35.26],
    [26.25, 35.02], [25.68, 34.96], [25.00, 34.93], [24.48, 35.09], [23.95, 35.22], [23.53, 35.25],
  ],
  // Mallorca (Balearic archipelago anchor in western Mediterranean)
  [
    [2.36, 39.58], [2.70, 39.80], [3.15, 39.96], [3.47, 39.72],
    [3.18, 39.32], [2.88, 39.36], [2.56, 39.48],
  ],
];
const REPLACED_COAST_INDICES = new Set([23, 24]);

// Canonical place-ID visual layout metadata (no literary text).
// minZoom gates keep zoom-1 uncluttered across the grand continental arc while zooming
// into London & Purfleet or Whitby cleanly separates every local site.
const PLACE_LAYOUT = {
  // Tier 1.0 — iconic continental arc + complete sea-voyage & rail-junction terminals
  "exeter": { minZoom: 1.0, offset: [-2, -11] },
  "london-piccadilly": { minZoom: 1.0, offset: [-4, -20] },
  "whitby": { minZoom: 1.0, offset: [11, -5] },
  "hull": { minZoom: 1.0, offset: [-10, 4] },
  "hamburg": { minZoom: 1.0, offset: [11, -5] },
  "amsterdam": { minZoom: 1.0, offset: [11, -6] },
  "paris": { minZoom: 1.0, offset: [-12, 8] },
  "munich": { minZoom: 1.0, offset: [0, 15] },
  "vienna": { minZoom: 1.0, offset: [-18, -11] },
  "buda-pesth": { minZoom: 1.0, offset: [-14, 15] },
  "klausenburgh": { minZoom: 1.0, offset: [-10, -6] },
  "bistritz": { minZoom: 1.0, offset: [-11, 5] },
  "borgo-pass": { minZoom: 1.0, offset: [0, 18] },
  "castle-dracula": { minZoom: 1.0, offset: [0, -20], nudge: [1.5, -8.5], forceSettlement: true },
  "veresti": { minZoom: 1.0, offset: [11, 4], nudge: [6.0, -1.0] },
  "galatz": { minZoom: 1.0, offset: [11, -8], nudge: [0.0, 0.0] },
  "bucharest": { minZoom: 1.5, offset: [-10, 4], detailKind: "town" },
  "varna": { minZoom: 1.0, offset: [-12, -8] },
  "bosphorus": { minZoom: 1.0, offset: [12, 6], nudge: [-3.0, 1.0] },
  "dardanelles": { minZoom: 1.0, offset: [12, 10] },
  "gibraltar": { minZoom: 1.0, offset: [-12, 5], nudge: [-2.0, 3.0] },

  // Tier 1.5 — regional reference hubs (detail marks non-visited reference places)
  "launceston": { minZoom: 1.5, offset: [-10, -9], detailKind: "town" },
  "ring": { minZoom: 1.5, offset: [-8, 13] },
  "fundu": { minZoom: 1.5, offset: [10, 4] },
  "sereth-bistritza": { minZoom: 1.5, offset: [10, -9] },

  // Tier 2.2 — Greater London / Purfleet siege & Yorkshire cliff walk
  "kingstead": { minZoom: 2.2, offset: [-10, -7], nudge: [-11.5, -11.5] },
  "hillingham": { minZoom: 2.2, offset: [-11, -2], nudge: [-10.0, -5.0] },
  "zoo-regents-park": { minZoom: 2.2, offset: [9, -6], nudge: [-2.0, -9.5], detailKind: "landmark" },
  "mile-end": { minZoom: 2.2, offset: [9, -6], nudge: [10.0, -5.0] },
  "bermondsey": { minZoom: 2.2, offset: [9, 8], nudge: [9.5, 6.5] },
  "doolittles-wharf": { minZoom: 2.2, offset: [8, -7], nudge: [10.5, -0.5] },
  "carfax": { minZoom: 2.2, offset: [-8, 12], nudge: [15.0, 2.0] },
  "sewards-asylum": { minZoom: 2.2, offset: [6, -7], nudge: [17.0, -3.5] },
  "robin-hoods-bay": { minZoom: 2.2, offset: [10, 6], nudge: [5.5, 7.0], detailKind: "village" },
};

// Region zoom-box padding [padX, padY] keyed by canonical region ID.
const REGION_PAD = {
  "reg-transylvania-borgo": [52, 42],
  "reg-whitby-coast": [48, 34],
  "reg-london-purfleet": [40, 32],
  "reg-danube-blacksea": [75, 58],
  "reg-galatz-pincer": [58, 46],
  "reg-exeter-budapesth": [70, 56],
};

// Major geographic rivers traced in real lon/lat (Natural Earth coast file lacks Europe rivers).
// Lower Danube stays well north of Varna (~44.0-44.3°N -> Cernavoda -> Galatz -> Delta).
// Sereth, Bistritza & Pruth remain strictly east of Borgo Pass (26.2°E+ vs 25.02°E).
// Rhine, Seine, Thames & Danube extend slightly seaward so clipLand cuts them flush at coasts.
const RIVER_LONLAT = {
  danube: [
    [8.15, 48.05], [9.99, 48.40], [11.15, 48.78], [12.10, 49.02], [13.46, 48.57],
    [14.29, 48.31], [16.37, 48.21], [17.11, 48.14], [18.90, 47.78], [19.04, 47.50],
    [18.95, 46.18], [19.80, 45.25], [20.46, 44.82], [21.60, 44.70], [22.65, 44.52],
    [23.60, 43.95], [24.85, 43.86], [26.05, 43.88], [27.25, 44.08], [28.00, 44.38],
    [28.05, 44.95], [28.0553, 45.4336], [28.85, 45.28], [29.95, 45.14],
  ],
  sereth: [
    [26.30, 47.82], [26.52, 47.58], [26.92, 46.85], [27.28, 46.08],
    [27.62, 45.65], [27.98, 45.44],
  ],
  bistritza: [
    [26.52, 47.02], [26.74, 46.90], [26.92, 46.85],
  ],
  pruth: [
    [27.85, 48.20], [28.35, 47.25], [28.50, 46.25], [28.42, 45.44],
  ],
  thames: [
    [-1.25, 51.72], [-0.62, 51.48], [-0.30, 51.46], [-0.135, 51.505], [-0.068, 51.508],
    [-0.02, 51.505], [0.12, 51.49], [0.24, 51.475], [0.55, 51.47], [1.28, 51.47],
  ],
  rhine: [
    [9.40, 46.70], [7.60, 47.56], [7.78, 48.57], [8.27, 50.00], [6.96, 50.94],
    [6.78, 51.43], [5.85, 51.85], [4.50, 51.92], [3.85, 51.96],
  ],
  elbe: [
    [15.80, 50.45], [14.40, 50.55], [13.74, 51.05], [12.30, 51.84], [11.63, 52.13],
    [10.40, 53.35], [9.99, 53.55], [8.60, 53.95],
  ],
  seine: [
    [4.07, 48.30], [2.35, 48.86], [1.10, 49.44], [0.11, 49.49], [-0.38, 49.46],
  ],
  po: [
    [6.95, 44.75], [7.68, 45.07], [8.85, 45.16], [9.75, 45.05],
    [10.80, 45.04], [11.62, 44.84], [12.38, 44.96],
  ],
};

// 1890s European rail corridors (clipped cleanly flush to coasts via slight seaward tips).
// Orient Express runs continuously Buda-Pesth -> Klausenburgh -> Predeal/Brasov -> Bucharest -> Varna,
// branching cleanly at Bucharest -> Galatz -> Veresti (zero dead-end stubs, zero orphaned hubs).
// Hub endpoints snap to exact posById coordinates inside buildLand().
const SEALANE_LONLAT = [
  // The Demeter voyage: Varna -> Bosphorus -> Dardanelles -> Aegean -> Mediterranean ->
  // Strait of Gibraltar -> Atlantic -> Bay of Biscay -> English Channel -> North Sea -> Whitby
  [
    [27.92, 43.22], [28.75, 42.30], [29.08, 41.15], [28.05, 40.78], [26.41, 40.22],
    [25.25, 38.45], [23.60, 36.25], [19.80, 36.05], [15.40, 36.10], [11.95, 37.65],
    [6.40, 38.35], [1.20, 37.40], [-4.20, 36.10], [-5.58, 35.97], [-8.80, 36.25],
    [-10.10, 37.75], [-10.20, 40.80], [-9.95, 43.75], [-7.20, 47.35], [-3.70, 49.65],
    [-0.40, 50.30], [1.65, 51.00], [2.25, 52.50], [1.55, 53.85], [0.25, 54.45], [-0.62, 54.49],
  ],
  // The Czarina Catherine voyage: Thames Estuary -> English Channel -> Gibraltar ->
  // Mediterranean -> Dardanelles -> Bosphorus -> Black Sea fog arc east of Varna -> Danube Delta
  [
    [0.45, 51.48], [1.72, 51.28], [1.45, 50.85], [-0.90, 49.90], [-4.50, 49.30],
    [-7.90, 46.85], [-10.75, 43.20], [-10.90, 39.40], [-9.85, 36.75], [-7.80, 35.90],
    [-5.58, 35.90], [-4.00, 35.75], [1.20, 36.90], [6.20, 37.80], [11.60, 37.15],
    [15.20, 35.40], [19.50, 35.35], [23.40, 35.65], [25.00, 38.05], [26.41, 40.15],
    [27.80, 40.62], [29.08, 41.10], [29.95, 42.30], [30.35, 43.55], [30.25, 44.55], [29.75, 45.15],
  ],
  // Dover <-> Calais English Channel packet (links London and Paris boat-trains flush coast-to-coast)
  [[0.85, 51.14], [1.58, 51.04], [2.15, 50.85]],
  // Harwich <-> Hook of Holland North Sea packet (bows clearly north across open water straight to Dutch rail spur)
  [[0.95, 51.94], [2.45, 52.34], [3.95, 52.26], [4.65, 52.32]],
  // Hull <-> Hamburg North Sea packet (links Mina's Ch. 9 sea crossing)
  [[-0.34, 53.75], [0.95, 53.74], [3.60, 53.98], [6.95, 54.08], [8.65, 53.92], [9.99, 53.55]],
];

// Authentic European mountain arcs for land.ridges via map.range().
// Carpathians form TWO crisp passes:
//  (1) Borgo Pass saddle between the Northern ridge (under Castle Dracula!) and Eastern ridge;
//  (2) Predeal/Brasov Pass saddle between the Eastern ridge and Southern ridge for the Orient Express.
const MOUNTAIN_SPECS = [
  // Northern / Maramures Carpathians (main chain stays NW of Castle Dracula text;
  // tight lower crag spur supports the fortress icon cleanly without poking into its label)
  { pts: [[19.5, 49.05], [21.1, 49.00], [22.2, 48.72], [23.05, 48.42]], rows: 2, gap: 11, length: 22, seed: 11 },
  { pts: [[24.55, 47.48], [25.10, 47.34]], rows: 1, gap: 9, length: 18, seed: 13 },
  // Eastern Carpathians (north of Predeal pass, SE of Borgo Pass)
  { pts: [[25.75, 46.52], [25.70, 45.98]], rows: 1, gap: 10, length: 18, seed: 17 },
  // Southern Carpathians (west of Predeal pass, south of Transylvania basin)
  { pts: [[24.85, 45.44], [23.55, 45.28], [22.25, 45.14]], rows: 2, gap: 10, length: 22, seed: 18 },
  // Alps
  { pts: [[6.4, 44.8], [7.9, 46.1], [10.2, 46.6], [12.5, 46.9], [14.6, 47.2]], rows: 2, gap: 12, length: 24, seed: 19 },
  // Pyrenees
  { pts: [[-1.3, 43.1], [0.8, 42.65], [2.7, 42.45]], rows: 1, gap: 10, length: 20, seed: 23 },
  // Apennines
  { pts: [[10.2, 44.3], [12.2, 43.6], [14.1, 42.4], [15.9, 40.9]], rows: 1, gap: 10, length: 24, seed: 29 },
  // Dinaric Alps (western Balkans — enriches relief framing along Adriatic)
  { pts: [[15.2, 45.1], [17.0, 43.9], [18.9, 42.7]], rows: 1, gap: 10, length: 22, seed: 31 },
  // Balkan range (Stara Planina; ends west of Varna plain so Varna label stays inland)
  { pts: [[22.8, 43.15], [24.5, 42.82], [26.0, 42.72]], rows: 1, gap: 10, length: 20, seed: 37 },
  // Scottish Highlands & Pennines
  { pts: [[-4.8, 56.8], [-3.8, 57.1]], rows: 1, gap: 9, length: 18, seed: 41 },
  { pts: [[-2.35, 54.85], [-2.05, 54.05]], rows: 1, gap: 9, length: 16, seed: 43 },
];

// Rolling uplands & plateaus for land.hills (adds naturalistic shaded topography in relief
// and gentle contour mounds across Spain, France, North Africa, Anatolia, and eastern Europe).
const HILLS_LONLAT = [
  // Iberian Cordillera Central & Sierra Nevada
  [[-6.8, 40.3], [-4.8, 40.7], [-2.9, 41.2]],
  [[-5.2, 37.2], [-3.2, 37.1], [-1.9, 37.5]],
  // Massif Central (France)
  [[1.8, 45.4], [3.2, 45.2], [4.1, 44.7]],
  // Bohemian / Sudeten uplands
  [[12.6, 49.9], [14.2, 50.6], [16.1, 50.3]],
  // Apuseni / western Transylvania hills (west of Klausenburgh)
  [[22.1, 46.9], [22.6, 46.5]],
  // Atlas Mountains (North Africa)
  [[-6.2, 34.4], [-3.0, 34.8], [0.2, 35.1]],
  // Western Anatolia / Taurus flanks
  [[29.8, 39.2], [32.0, 39.5], [33.5, 38.8]],
  // Podolian / Valdai upland swells in eastern margin
  [[26.5, 49.4], [28.6, 49.1], [30.8, 48.8]],
  // Welsh uplands (tucked south-west of GREAT BRITAIN label)
  [[-4.15, 52.3], [-3.75, 51.8]],
];

// Six organic, elongated mountain/valley woodland belts (pruned from 10 plain-sticker ovals).
// Kept clear of Castle Dracula text, Borgo Pass, Galatz, cartouche, and rail corridors.
const FOREST_POLYS_LONLAT = [
  // 1. Maramures / Northern Carpathian ridge belt (shifted west well clear of Castle Dracula text)
  [[20.9, 49.12], [21.9, 49.26], [22.8, 49.02], [23.35, 48.62], [23.15, 48.18], [22.35, 48.14], [21.45, 48.42], [20.75, 48.78]],
  // 2. Southern Carpathian / Oltenian foothills (elongated ridge belt, west of Predeal pass rail)
  [[22.1, 45.48], [23.0, 45.58], [23.95, 45.52], [24.65, 45.32], [24.35, 44.98], [23.45, 44.96], [22.55, 45.05], [21.95, 45.24]],
  // 3. Bavarian & Bohemian Forest (elongated belt NE of Munich, north of Danube)
  [[11.8, 49.95], [12.9, 50.10], [13.9, 49.72], [14.1, 49.18], [13.45, 48.90], [12.55, 48.96], [11.95, 49.28], [11.55, 49.64]],
  // 4. Black Forest (elongated N-S ridge belt cleanly east of the Rhine Graben)
  [[8.60, 49.22], [9.20, 49.28], [9.63, 48.80], [9.75, 48.15], [9.40, 47.72], [8.80, 47.78], [8.47, 48.25], [8.41, 48.78]],
  // 5. Ardennes / Vosges woodlands (NE France / Belgium, clear of Paris rail & Rhine)
  [[4.55, 50.28], [5.45, 50.42], [6.25, 50.05], [6.48, 49.50], [6.08, 49.06], [5.20, 49.02], [4.58, 49.38], [4.32, 49.85]],
  // 6. Dinaric / Bosnian highlands belt (NW-SE along the Adriatic ridge)
  [[15.75, 44.82], [16.65, 44.90], [17.75, 44.32], [18.55, 43.62], [18.10, 43.25], [17.15, 43.55], [16.25, 44.08], [15.65, 44.48]],
];

// Geographic & atmospheric titles placed on open water or calm land negative space.
const TITLES = [
  // Seas
  ["Atlantic Ocean", -11.2, 44.5, -58, 17, "sea"],
  ["Bay of Biscay", -4.7, 45.8, -14, 12, "sea"],
  ["North Sea", 3.6, 55.5, 10, 14, "sea"],
  ["Baltic Sea", 15.6, 55.3, 12, 10, "sea"],
  ["English Channel", -1.9, 49.65, -8, 10, "sea"],
  ["Mediterranean Sea", 4.6, 38.4, -14, 15, "sea"],
  ["Tyrrhenian Sea", 12.2, 40.3, -12, 9, "sea"],
  ["Ionian Sea", 18.0, 37.6, -12, 9, "sea"],
  ["Adriatic Sea", 15.8, 43.2, 48, 11, "sea"],
  ["Aegean Sea", 25.0, 38.55, 0, 10, "sea"],
  ["Black Sea", 31.1, 44.05, -4, 14, "sea"],
  // Subtle voyage labels along the twin maritime lanes (dates strictly from itineraries.json)
  ["Demeter · July–Aug", -8.2, 47.25, -40, 7.2, "sea"],
  ["Czarina Catherine · Oct", 19.6, 34.85, 0, 7.2, "sea"],
  // Major Rivers (italic river hierarchy)
  ["Danube", 20.6, 44.62, -8, 8.5, "river"],
  ["Rhine", 7.0, 49.85, -58, 8.5, "river"],
  ["Elbe", 12.6, 52.05, -28, 8.0, "river"],
  ["Po", 9.6, 44.82, 0, 8.0, "river"],
  ["Sereth", 27.08, 45.92, -56, 8.2, "river"],
  // Lands & ranges
  ["GREAT BRITAIN", -2.65, 52.68, -2, 6.7, "polity"],
  ["IRELAND", -7.9, 53.35, 0, 9, "polity"],
  ["FRANCE", 2.8, 46.55, 0, 15, "polity"],
  ["SPAIN", -4.15, 39.96, 0, 14, "polity"],
  ["GERMAN EMPIRE", 10.9, 50.85, 0, 11, "polity"],
  ["AUSTRIA-HUNGARY", 17.50, 46.30, -4, 9.2, "polity"],
  ["ITALY", 11.45, 42.95, 48, 12, "polity"],
  ["ROUMANIA", 24.30, 44.45, -3, 8.8, "polity"],
  ["TRANSYLVANIA", 22.90, 46.02, -3, 8.0, "region"],
  ["CARPATHIANS", 21.85, 49.82, -8, 9, "range"],
  ["ALPS", 9.6, 45.55, -14, 10, "range"],
  ["OTTOMAN EMPIRE", 22.4, 41.35, -4, 10, "polity"],
  ["RUSSIAN EMPIRE", 29.5, 49.35, 0, 12, "polity"],
  ["NORTH AFRICA", 3.8, 34.4, 0, 11, "region"],
];

// Mythograph settlementKinds symbol mapping by canonical place ID / kind.
const CAPITAL_IDS = new Set(["london-piccadilly", "amsterdam", "paris", "vienna", "buda-pesth", "bucharest"]);
function symbolKind(place) {
  if (CAPITAL_IDS.has(place.id)) return "capital";
  if (place.id === "castle-dracula") return "fortress";
  if (place.id === "borgo-pass") return "pass";
  if (place.kind === "port") return "port";
  if (place.kind === "settlement") return "city";
  return "landmark";
}

// Geographic waypoint curves (in lon/lat) keyed by canonical undirected place-ID pair ("a|b", sorted).
// Every sea crossing stays strictly over water and every rail/river leg follows real European corridors.
const SEA_ROUTE_KEYS = new Set();
const WAYPOINTS_LONLAT = {
  // === Major sea voyages (*Demeter* & *Czarina Catherine*) ===
  "gibraltar|varna": [
    [-4.2, 36.05], [1.2, 37.3], [6.4, 38.2], [11.8, 37.6], [15.4, 35.9],
    [19.8, 35.9], [23.4, 36.1], [25.1, 38.4], [26.41, 40.22], [27.9, 40.75],
    [29.08, 41.15], [28.95, 42.15],
  ],
  "dardanelles|gibraltar": [
    [25.2, 38.1], [23.5, 35.7], [19.5, 35.4], [15.2, 35.4], [11.6, 37.3],
    [6.2, 37.9], [1.2, 37.0], [-4.1, 35.85],
  ],
  "bosphorus|dardanelles": [[27.4, 40.68], [28.25, 40.92]],
  "bosphorus|galatz": [
    [29.8, 42.3], [30.2, 43.5], [30.25, 44.5], [29.75, 45.16], [28.85, 45.28],
  ],
  "gibraltar|whitby": [
    [-8.9, 36.2], [-10.0, 37.5], [-10.1, 40.5], [-9.9, 43.5], [-7.2, 47.4],
    [-3.7, 49.7], [-0.4, 50.3], [1.65, 51.0], [2.25, 52.5], [1.55, 53.85], [0.35, 54.45],
  ],
  "doolittles-wharf|gibraltar": [
    [0.95, 51.48], [1.75, 51.3], [1.45, 50.9], [-0.9, 49.95], [-4.5, 49.4],
    [-7.8, 46.8], [-10.7, 43.1], [-10.8, 39.2], [-9.8, 36.75], [-7.8, 35.95],
  ],
  "hamburg|hull": [[0.65, 53.65], [3.6, 53.95], [7.2, 54.05], [8.75, 53.88]],
  "amsterdam|hillingham": [[4.15, 52.28], [2.75, 52.08], [1.4, 51.92], [0.55, 51.72]],

  // === Transcontinental Orient Express & European rail corridors ===
  "exeter|munich": [[-2.0, 51.1], [0.2, 51.3], [2.35, 48.86], [6.5, 48.55], [9.3, 48.35]],
  "munich|vienna": [[13.05, 47.92], [14.8, 48.22]],
  "buda-pesth|vienna": [[17.15, 48.12], [18.1, 47.82]],
  "buda-pesth|exeter": [
    [16.37, 48.21], [11.58, 48.14], [7.75, 48.58], [2.35, 48.86], [-0.14, 51.51], [-2.0, 51.1],
  ],
  "buda-pesth|hamburg": [[10.6, 52.9], [13.4, 52.52], [14.42, 50.08], [16.37, 48.21]],
  "doolittles-wharf|paris": [[0.65, 51.3], [1.65, 50.95], [2.1, 49.9]],
  "paris|sewards-asylum": [[0.85, 51.25], [1.75, 50.95], [2.15, 49.9]],
  "paris|varna": [
    [6.8, 48.6], [11.58, 48.14], [16.37, 48.21], [19.04, 47.5], [22.2, 45.7], [26.1, 44.43],
  ],
  "london-piccadilly|varna": [
    [1.8, 50.9], [2.35, 48.86], [7.5, 48.58], [11.58, 48.14], [16.37, 48.21],
    [19.04, 47.5], [22.6, 45.55], [26.1, 44.43],
  ],
  "bermondsey|varna": [
    [1.85, 50.85], [2.5, 48.82], [7.7, 48.5], [11.65, 48.05], [16.45, 48.12],
    [19.1, 47.42], [22.7, 45.45], [26.15, 44.36],
  ],
  "doolittles-wharf|varna": [
    [1.9, 50.95], [2.6, 48.92], [7.8, 48.66], [11.7, 48.22], [16.5, 48.28],
    [19.15, 47.58], [22.8, 45.64], [26.2, 44.5],
  ],
  "galatz|varna": [[26.6, 43.95], [26.1, 44.43], [27.05, 45.0]],
  "castle-dracula|varna": [[26.0, 46.85], [26.8, 45.6], [27.4, 44.35]],

  // === Transylvania, Moldavia & Three-Prong Pincer ===
  "buda-pesth|klausenburgh": [[20.9, 47.05], [22.4, 46.92]],
  "bistritz|klausenburgh": [[23.92, 47.06]],
  "bistritz|borgo-pass": [[24.76, 47.22]],
  "borgo-pass|castle-dracula": [[25.07, 47.31]],
  "castle-dracula|veresti": [[25.65, 47.58]],
  "borgo-pass|veresti": [[25.6, 47.38], [26.12, 47.5]],
  "galatz|veresti": [[27.45, 46.15], [26.95, 46.92]],
  "fundu|galatz": [[27.55, 45.62], [27.2, 46.02]],
  "fundu|sereth-bistritza": [[26.68, 46.72]],
  "borgo-pass|sereth-bistritza": [[25.82, 47.05], [25.4, 47.18]],
  "borgo-pass|fundu": [[26.35, 46.82], [25.75, 47.08]],
  "galatz|sereth-bistritza": [[27.42, 45.92], [26.95, 46.46]],
  "borgo-pass|galatz": [[27.48, 45.9], [26.88, 46.52], [26.1, 46.92], [25.55, 47.12]],

  // === British regional rail & coastal legs ===
  "exeter|london-piccadilly": [[-2.4, 51.18], [-1.1, 51.42]],
  "exeter|sewards-asylum": [[-2.2, 51.2], [-0.5, 51.35]],
  "exeter|hillingham": [[-2.1, 51.25], [-1.0, 51.46]],
  "exeter|kingstead": [[-2.05, 51.3], [-0.95, 51.52]],
  "london-piccadilly|whitby": [[-0.5, 52.6], [-1.08, 53.96]],
  "carfax|whitby": [[-0.35, 52.55], [-0.95, 53.92]],
  "kingstead|whitby": [[-0.6, 52.65], [-1.12, 53.98]],
  "sewards-asylum|whitby": [[-0.32, 52.55], [-0.92, 53.9]],
  "hull|whitby": [[-0.25, 54.15]],
  "hillingham|ring": [[-1.15, 51.15]],
};

function pairKey(a, b) {
  return [a, b].sort().join("|");
}

function resolvePlacePos(place) {
  const lay = PLACE_LAYOUT[place.id] || {};
  const [x, y] = pt(place.real_geo.lon, place.real_geo.lat);
  const [dx, dy] = lay.nudge || [0, 0];
  return [round(x + dx), round(y + dy)];
}

function midpointBend(a, b, mag = 0.08) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const k = Math.min(8, len * mag);
  return [round(mx - (dy / len) * k), round(my + (dx / len) * k)];
}

function buildLand(posById) {
  const rawCoast = JSON.parse(fs.readFileSync(COAST_FILE, "utf8"));
  const coastInput = [
    ...rawCoast.world.filter((_, i) => !REPLACED_COAST_INDICES.has(i)),
    ...EXTRA_ISLANDS_LONLAT,
  ];
  const coast = map.shores(PROJ, coastInput, { smallest: 16, box: SHEET_BOX, minVertices: 5 });

  const riverLines = Object.values(RIVER_LONLAT).map((line) => line.map(([lo, la]) => [lo, la]));
  const rivers = map.streams(PROJ, riverLines, { box: SHEET_BOX });

  // Snap every rail/road terminus to exact projected hub positions so zero gaps or stubs appear.
  const exeterPt = posById.get("exeter");
  const londonPt = posById.get("london-piccadilly");
  const whitbyPt = posById.get("whitby");
  const hullPt = posById.get("hull");
  const hamburgPt = posById.get("hamburg");
  const amsterdamPt = posById.get("amsterdam");
  const parisPt = posById.get("paris");
  const munichPt = posById.get("munich");
  const viennaPt = posById.get("vienna");
  const budaPt = posById.get("buda-pesth");
  const klausPt = posById.get("klausenburgh");
  const bistritzPt = posById.get("bistritz");
  const borgoPt = posById.get("borgo-pass");
  const castlePt = posById.get("castle-dracula");
  const verestiPt = posById.get("veresti");
  const galatzPt = posById.get("galatz");
  const bucharestPt = posById.get("bucharest");
  const varnaPt = posById.get("varna");

  const railRoads = [
    // Orient Express main spine: Calais(sea) -> Paris -> Munich -> Vienna -> Buda-Pesth ->
    // Klausenburgh -> Predeal/Brasov pass -> Bucharest -> Varna
    [pt(1.68, 51.35), parisPt, pt(5.10, 48.60), pt(7.75, 48.58), pt(9.99, 48.40), munichPt,
     pt(13.40, 47.95), viennaPt, budaPt, pt(21.32, 46.17), klausPt,
     pt(24.55, 46.54), pt(25.55, 45.65), pt(25.58, 45.45), bucharestPt, pt(27.05, 43.82), varnaPt],
    // Moldavian branch from Bucharest Y-junction -> Galatz -> Veresti (kept cleanly east of Sereth & Borgo Pass label)
    [bucharestPt, pt(27.05, 44.88), galatzPt, pt(28.05, 45.80), pt(27.80, 46.28), pt(27.52, 46.80), pt(27.05, 47.28), verestiPt],
    // Transylvanian rail spur: Klausenburgh -> Bistritz
    [klausPt, bistritzPt],
    // Northern German Express: Hamburg -> Berlin -> Prague -> Vienna
    [hamburgPt, pt(13.40, 52.52), pt(14.42, 50.08), viennaPt],
    // Great Western: London -> Bath -> Exeter
    [londonPt, pt(-1.15, 51.44), pt(-2.36, 51.20), exeterPt],
    // Great Northern & North Eastern: London -> Peterborough/Midlands -> York -> Whitby
    // (curved slightly west so Hull and GREAT BRITAIN labels sit completely clear)
    [londonPt, pt(-1.35, 52.55), pt(-1.60, 53.45), pt(-1.08, 53.96), whitbyPt],
    // York -> Hull spur
    [pt(-1.08, 53.96), hullPt],
    // London boat-trains extending slightly seaward so clipLand cuts them flush at Kent/Essex coasts
    [londonPt, pt(1.58, 51.10)],
    [londonPt, pt(1.68, 51.96)],
    // Hook of Holland -> Amsterdam rail spur (joins Harwich <-> Hook sea lane flush at Dutch coast)
    [pt(3.55, 52.16), pt(4.15, 52.22), amsterdamPt],
  ].map((points) => ({
    points,
    kind: "rail",
    minZoom: 1.0,
  }));

  // Imperial Carpathian carriage post-roads (double-inked `avenue` renders crisply across parchment, relief & ink)
  // connecting Bistritz -> Borgo Pass -> Castle Dracula and Veresti -> Borgo Pass continuously at zoom 1!
  const carriageRoads = [
    [bistritzPt, pt(24.76, 47.21), borgoPt],
    [borgoPt, castlePt],
    [verestiPt, pt(26.12, 47.34), pt(25.52, 47.24), borgoPt],
  ].map((points) => ({
    points,
    kind: "avenue",
    minZoom: 1.0,
  }));

  const seaLanes = map.streams(PROJ, SEALANE_LONLAT, { box: SHEET_BOX }).map((points) => ({
    points,
    kind: "sealane",
    minZoom: 1.0,
  }));

  const roads = [...railRoads, ...carriageRoads, ...seaLanes];

  const ridges = MOUNTAIN_SPECS.flatMap((spec) =>
    map.range(spec.pts.map(([lo, la]) => pt(lo, la)), {
      rows: spec.rows,
      gap: spec.gap,
      length: spec.length,
      seed: spec.seed,
    }),
  );

  const hills = HILLS_LONLAT.map((line) => line.map(([lo, la]) => pt(lo, la)));
  const forests = FOREST_POLYS_LONLAT.map((poly) => poly.map(([lo, la]) => pt(lo, la)));

  return { coast, rivers, roads, ridges, hills, forests };
}

function generate(outBase) {
  const outDir = resolveSheetDir("dracula", outBase);
  const group = getGroup();
  const { sheet, buildSourceIndex } = getSheet("dracula");

  const scopedPlaces = scopeFilter(group.geography.places, sheet.scope.place_ids);
  const placeByName = new Map(scopedPlaces.map((p) => [p.name, p]));
  const placeById = new Map(scopedPlaces.map((p) => [p.id, p]));

  const settlements = {};
  const estimates = {};
  const details = {};
  const posByName = new Map();
  const posById = new Map();
  const displayName = (name) => curly(name);

  for (const place of scopedPlaces) {
    const lay = PLACE_LAYOUT[place.id];
    if (!lay) throw new Error(`Missing PLACE_LAYOUT for ${place.id}`);
    const at = resolvePlacePos(place);
    const labelName = displayName(place.name);
    posByName.set(place.name, at);
    posById.set(place.id, at);

    // Non-visited reference sites become places.details so zoom reveals them
    // cleanly without triggering unvisited-settlement warnings.
    if (lay.detailKind) {
      details[labelName] = {
        at,
        minZoom: lay.minZoom,
        kind: lay.detailKind,
        offset: lay.offset,
      };
    } else if (place.estimated && lay.minZoom < 2.0 && !lay.forceSettlement) {
      estimates[labelName] = at;
    } else {
      settlements[labelName] = {
        at,
        offset: lay.offset,
        ...(place.major ? { major: true } : {}),
        ...(lay.minZoom > 1 ? { minZoom: lay.minZoom } : {}),
        kind: symbolKind(place),
      };
    }
  }

  // Compute all 6 region boxes directly from their member places' projected coordinates.
  const scopedRegions = scopeFilter(group.geography.regions_of_interest, sheet.scope.region_ids);
  const regions = {};
  for (const reg of scopedRegions) {
    const pts = reg.place_ids.map((id) => {
      const p = placeById.get(id);
      if (!p) throw new Error(`Region ${reg.id} references unknown place ${id}`);
      return posByName.get(p.name);
    });
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const [padX, padY] = REGION_PAD[reg.id] || [50, 40];
    const x0 = Math.max(0, round(Math.min(...xs) - padX));
    const y0 = Math.max(0, round(Math.min(...ys) - padY));
    const x1 = Math.min(1400, round(Math.max(...xs) + padX));
    const y1 = Math.min(960, round(Math.max(...ys) + padY));
    regions[reg.name] = [x0, y0, round(x1 - x0), round(y1 - y0)];
  }

  const titles = {};
  for (const [label, lon, lat, angle, size, kind] of TITLES) {
    const [x, y] = pt(lon, lat);
    titles[label] = [x, y, angle, size, kind];
  }

  const geoSrc = buildSourceIndex(sheet.sources);
  const geography = {
    chart: "land",
    brief: sheet.brief,
    climate: "none",
    symbolScale: 0.60,
    compass: [122, 342],
    cartouche: [1155, 124],
    scale: map.scale(PROJ, 300, "mi"),
    ships: [
      [...pt(-10.5, 40.6), 0.44],
      [...pt(18.6, 36.2), 0.40],
      [...pt(31.4, 42.35), 0.34],
    ],
    note: curly(sheet.note),
    sources: geoSrc.list.map(curly),
  };

  // Load all 7 canonical routes verbatim from sources/dracula/itineraries.json.
  const bookSrc = buildSourceIndex([], { autoAdd: true });
  const srcBook = group.itineraries.books.find((b) => sheet.scope.book_ids.includes(b.id));
  if (!srcBook) throw new Error("Missing itinerary book for dracula");

  const breakReasons = new Map();
  const routes = srcBook.routes.map((rt) => {
    const visits = rt.visits.map((v, idx) => {
      if (v.break && idx > 0) {
        const aName = rt.visits[idx - 1].place;
        const bName = v.place;
        const pa = placeByName.get(aName);
        const pb = placeByName.get(bName);
        if (pa && pb && pa.id !== pb.id) {
          const key = pairKey(pa.id, pb.id);
          if (!breakReasons.has(key)) breakReasons.set(key, curly(v.label || v.locator));
        }
      }
      return {
        id: v.id,
        place: displayName(v.place),
        label: curly(v.label),
        locator: curly(v.locator),
        note: curly(v.note),
        refs: bookSrc.refs(v.refs),
        ...(v.cross_links ? { links: v.cross_links } : {}),
      };
    });
    const refs = [...new Set(visits.flatMap((v) => v.refs))];
    return {
      name: curly(rt.name),
      ...(rt.major ? { major: true } : {}),
      time: curly(rt.time),
      note: curly(rt.note),
      stops: visits.map((v) => v.place),
      refs,
      visits,
    };
  });

  // Ensure Jonathan Harker is routes[0].
  const jhIdx = routes.findIndex((r) => r.name === "Jonathan Harker");
  if (jhIdx > 0) routes.unshift(routes.splice(jhIdx, 1)[0]);

  // Build connection mode lookup from canonical geography.json connections.
  const connByPair = new Map();
  for (const c of scopeFilter(group.geography.connections, sheet.scope.connection_ids)) {
    const pa = placeByName.get(c.from);
    const pb = placeByName.get(c.to);
    if (!pa || !pb) continue;
    const key = pairKey(pa.id, pb.id);
    if (!connByPair.has(key)) connByPair.set(key, c);
  }

  // Emit one curved undirected passage per unique consecutive stop pair walked by the 7 routes.
  const placeByDisplay = new Map(scopedPlaces.map((p) => [displayName(p.name), p]));
  const walkedPairs = new Map();
  for (const rt of routes) {
    for (let i = 1; i < rt.visits.length; i++) {
      const aName = rt.visits[i - 1].place;
      const bName = rt.visits[i].place;
      if (aName === bName) continue;
      const pa = placeByDisplay.get(aName);
      const pb = placeByDisplay.get(bName);
      if (!pa || !pb) throw new Error(`Route ${rt.name} references unknown place ${aName} / ${bName}`);
      const key = pairKey(pa.id, pb.id);
      if (!walkedPairs.has(key)) walkedPairs.set(key, [pa, pb]);
    }
  }

  const sortedKeys = [...walkedPairs.keys()].sort();
  const passages = sortedKeys.map((key) => {
    const [pa, pb] = walkedPairs.get(key);
    const conn = connByPair.get(key);
    const isSea = SEA_ROUTE_KEYS.has(key) || conn?.mode === "sea";

    if (breakReasons.has(key)) {
      return {
        from: displayName(pa.name),
        to: displayName(pb.name),
        break: breakReasons.get(key),
      };
    }

    const rawVia = WAYPOINTS_LONLAT[key];
    let via;
    if (rawVia) {
      via = rawVia.map(([lo, la]) => pt(lo, la));
    } else {
      const pA = posByName.get(pa.name);
      const pB = posByName.get(pb.name);
      via = [midpointBend(pA, pB, 0.14)];
    }

    if (pa.id > pb.id) via = [...via].reverse();

    return {
      from: displayName(pa.name),
      to: displayName(pb.name),
      ...(isSea ? { mode: "sea" } : {}),
      via,
    };
  });

  const passageSet = new Set(
    passages.map((p) => pairKey(placeByDisplay.get(p.from).id, placeByDisplay.get(p.to).id)),
  );
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      const a = placeByDisplay.get(rt.stops[i - 1]);
      const b = placeByDisplay.get(rt.stops[i]);
      if (a.id !== b.id && !passageSet.has(pairKey(a.id, b.id))) {
        throw new Error(`Missing passage for ${rt.name}: ${a.name} <-> ${b.name}`);
      }
    }
  }

  const book = {
    title: curly(srcBook.title),
    series: curly(srcBook.series),
    limits: curly(srcBook.limits),
    sources: bookSrc.list.map(curly),
    routes,
  };

  const places = {
    settlements,
    estimates,
    details,
    regions,
    titles,
    within: {},
  };

  const land = buildLand(posById);

  const wrong = faults({
    id: sheet.sheet_id,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [book],
  });
  if (wrong.length) throw new Error("dracula faults:\n  " + wrong.join("\n  "));

  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [70, 20, 1260, 910],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["dracula.json"],
  };

  writeCompactJSON(path.join(outDir, "map.json"), mapDoc);
  writeCompactJSON(path.join(outDir, "geography.json"), geography);
  writeCompactJSON(path.join(outDir, "land.json"), land);
  writeCompactJSON(path.join(outDir, "places.json"), places);
  writeCompactJSON(path.join(outDir, "passages.json"), passages);
  writeCompactJSON(path.join(outDir, "dracula.json"), book);
  writeStage(outDir, "live");

  const stats = weigh(path.join(outDir, "map.json"));
  const totalVisits = routes.reduce((n, r) => n + r.visits.length, 0);
  return {
    outDir,
    spec: path.join(outDir, "map.json"),
    settlements: Object.keys(settlements).length,
    estimates: Object.keys(estimates).length,
    details: Object.keys(details).length,
    passages: passages.length,
    roads: land.roads.length,
    routes: routes.length,
    visits: totalVisits,
    regions: Object.keys(regions).length,
    ...stats,
  };
}

module.exports = { generate };

if (require.main === module) {
  const result = generate(process.argv[2]);
  console.log(
    `dracula generated -> ${result.outDir}\n` +
    `  settlements=${result.settlements} estimates=${result.estimates} details=${result.details} passages=${result.passages} roads=${result.roads} ` +
    `routes=${result.routes} visits=${result.visits} regions=${result.regions}\n` +
    `  plate=${(result.bytes / 1024).toFixed(2)} KiB / ${(result.limit / 1024).toFixed(0)} KiB`
  );
}
