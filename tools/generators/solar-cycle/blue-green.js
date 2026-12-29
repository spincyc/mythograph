// Pure visual cartographic renderer for Sheet 3: solar-blue-green (Blue & Green, standard: 3).
// Renders strictly the timeless geographic reference base map at rest: Blue's archipelago and
// Main coastline (Shadelow, Lizard Island, New Viron, Mucor's Rock, Floating Green Plain,
// The Island, Dorp, Blanko, Soldo, Gaon, Nadi River), paired on the right with Green's jungle
// continent and compact bordered threshold insets for the orbital Whorl and Red Sun Dream-Shore.
// All solo character routes, character_groups, and guided tours layer dynamically in the reader
// from books/*.json and passages.json; every fact, name, note, and citation loads strictly from
// sources/solar-cycle/ via ./common and tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const K = require("../../kit/shapes");
const T = require("../../kit/terrain");
const { faults, weigh } = require("../../kit/write");
const { sheetWords, tagSheet, outBase: parseOutBase } = require("../../kit/source");
const {
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  curly,
  shortLabel,
  legNames,
  sheetBooks,
  sheetTours,
} = require("./common");
const G = require("./blue-green-geo");

const SHEET_ID = "solar-blue-green";
const { round, dist, group } = K;

// ── 1. Canonical Semantic Place Coordinates, Offsets & Zoom Tiers ────────────
// River and sea-zone route anchors whose names already appear in places.titles sit in
// ESTIMATE_AT so routes connect accurately while atlas/render/labels.js never draws a
// duplicate zoomed label beside the italic water/river title.
const ESTIMATE_AT = {
  "becalmed-sea-off-main": [520, 396],
  "open-sea-off-blue": [370, 536],
  // Upstream above Wichote past the first river fork (On Blue's Waters Ch. 12–13).
  "great-river-shadelow": [160, 408],
  "nadi-river": [756, 774],
};

// All visited stops. Resting anchors carry major: true (>= 14.8u crisp typography at rest);
// natural/estimated landmarks use kind: "illustrated" with broken rings (no castles on weed mats!).
const SETTLEMENT_LAYOUT = {
  // Shadelow & Western Ocean (Blue)
  "pajarocu": { at: [106, 398], offset: [0, -14], kind: "city", major: true },
  "wichote": { at: [216, 420], offset: [0, 16], kind: "city", major: true },
  "land-of-fires": { at: [264, 538], offset: [-12, 12], kind: "illustrated", major: true, estimatedRing: true, ringDot: true },
  "the-island": { at: [262, 698], offset: [14, 14], kind: "ruin", major: true, estimatedRing: true, ringRadius: 9.2 },
  "the-pit-on-the-island": { at: [230, 712], offset: [-10, 10], minZoom: 1.55, kind: "ruin" },
  "floating-green-plain": { at: [456, 750], offset: [-14, 4], kind: "illustrated", major: true, estimatedRing: true, ringDot: true },

  // Main's Seafront (Blue)
  "dorp": { at: [494, 146], offset: [-12, -4], kind: "port", major: true },
  "roadside-inn-dorp": { at: [570, 206], offset: [10, -4], minZoom: 1.5, kind: "town" },
  "lizard-island": { at: [504, 326], offset: [-18, -8], kind: "port", major: true },
  "horns-paper-mill": { at: [492, 342], offset: [-10, 10], minZoom: 1.55, kind: "town" },
  "new-viron": { at: [564, 446], offset: [-12, 8], kind: "port", major: true },
  "grand-manteion-new-viron": { at: [586, 444], offset: [10, 4], minZoom: 1.95, kind: "temple" },
  "mucors-rock": { at: [498, 566], offset: [-14, -12], kind: "illustrated", major: true, estimatedRing: true, ringDot: true },

  // Main's Interior: Frozen Marsh, Blanko, Soldo, High & Snowy Hills, Gaon & Nadi (Blue)
  "frozen-marsh-cave": { at: [648, 266], offset: [10, -10], minZoom: 1.5, kind: "landmark" },
  "soldo": { at: [842, 232], offset: [12, 4], kind: "fortress", major: true },
  "high-hills-camp": { at: [746, 326], offset: [-10, -6], minZoom: 1.5, kind: "camp" },
  "neighbors-hilltop-altar": { at: [778, 366], offset: [10, -6], minZoom: 1.6, kind: "temple" },
  "blanko-battlefield": { at: [732, 408], offset: [-12, -4], kind: "battlefield", major: true },
  "snowy-hills-camp": { at: [846, 422], offset: [10, 6], minZoom: 1.5, kind: "camp" },
  "favas-grave": { at: [790, 424], offset: [10, 4], minZoom: 1.6, kind: "cross" },
  "blanko": { at: [724, 502], offset: [12, 4], kind: "city", major: true },
  "moras-palaestra": { at: [712, 514], offset: [-10, 8], minZoom: 1.8, kind: "temple" },
  "inclitos-farmhouse": { at: [792, 538], offset: [10, 6], minZoom: 1.5, kind: "town" },
  "cuginos-forest-village": { at: [738, 606], offset: [12, 4], minZoom: 1.5, kind: "town" },
  "orphans-forest-hovel": { at: [768, 674], offset: [-10, 8], minZoom: 1.5, kind: "camp" },
  "gaon": { at: [826, 738], offset: [12, 4], kind: "capital", major: true },
  "gaon-front-line": { at: [834, 804], offset: [10, -4], minZoom: 1.5, kind: "camp" },

  // Compact Bordered Inset 1: The Whorl (x: 978..1342, y: 34..186; cylinder y: 89..119)
  "west-pole-whorl": { at: [1014, 104], offset: [8, -22], minZoom: 1.5, kind: "illustrated" },
  "bloods-villa-whorl": { at: [1148, 86], offset: [-12, -10], minZoom: 1.6, kind: "ruin" },
  "old-viron-whorl": { at: [1160, 117], offset: [0, 19], kind: "illustrated", major: true },
  "ermines-whorl": { at: [1226, 112], offset: [10, 14], minZoom: 1.9, kind: "town" },
  "endroad-whorl": { at: [1284, 96], offset: [-8, -24], minZoom: 1.5, kind: "town" },

  // Compact Bordered Inset 2: Urth — Red Sun Dream-Shore (x: 978..1342, y: 204..322)
  "red-sun-dream-shore": { at: [1160, 286], offset: [0, 19], kind: "ruin", major: true },

  // Sister World Green (x: 956..1400, y: 344..960)
  "city-of-the-inhumi": { at: [1148, 466], offset: [12, -4], kind: "ruin", major: true },
  "inhumi-prison-pit": { at: [1132, 488], offset: [-10, 8], minZoom: 1.6, kind: "ruin" },
  "greens-jungle-river": { at: [1082, 548], offset: [-10, -6], minZoom: 1.5, kind: "landmark" },
  "inhumi-clearing": { at: [1256, 548], offset: [10, 4], minZoom: 1.5, kind: "landmark" },
  "stagnant-jungle-pool": { at: [1284, 646], offset: [-10, 8], minZoom: 1.6, kind: "landmark" },
  "ruined-lander-green": { at: [1124, 692], offset: [12, 4], kind: "ruin", major: true, estimatedRing: true, ringRadius: 9.2 },
  "qarya-sinews-village": { at: [1224, 764], offset: [-12, 12], kind: "city", major: true },
  "cliff-tower-green": { at: [1248, 864], offset: [-12, -4], kind: "ruin", major: true, estimatedRing: true, ringRadius: 9.2 },
};

// Zoom-gated local detail sub-sites & mentioned regional towns (explicit [x, y, minZoom, kind, ox?, oy?]).
const DETAIL_LAYOUT = {
  "tail-bay": [504, 370, 2.0, "landmark"],
  "the-tor": [498, 326, 2.0, "landmark"],
  "marrows-house": [580, 428, 2.0, "town"],
  "new-viron-lander-site": [594, 466, 1.9, "ruin"],
  "gyrfalcons-estate": [574, 480, 1.9, "fort"],
  "conical-driftwood-hut": [504, 558, 2.0, "landmark"],
  "salt-tarn-green-plain": [500, 758, 1.9, "landmark", 8, 3],
  "dry-cave-island": [248, 686, 2.0, "landmark"],
  "he-pen-sheeps-camp": [182, 514, 1.9, "village", -7, -4],
  "the-bush-tavern": [92, 426, 2.0, "town", -8, 6],
  "downriver-berry-bank": [176, 434, 1.95, "landmark", 0, 10],
  "palace-of-the-rajan": [836, 728, 2.0, "fort"],
  "gaon-market-square": [816, 748, 2.0, "town"],
  "nadi-river-isle": [738, 804, 1.9, "landmark", 8, 6],
  "attenos-stationery-shop": [716, 510, 2.0, "town"],
  "blanko-earthworks": [728, 442, 1.9, "battlefield"],
  "palace-of-justice-dorp": [506, 152, 2.0, "fort"],
  "obsidian-sewer-green": [1158, 492, 2.0, "ruin"],
  "qarya-gate-well": [1214, 748, 2.0, "fort"],
  // Mentioned regional towns & orbital landmarks (all Whorl labels strictly inside x: 984..1336)
  "three-rivers": [624, 398, 1.65, "town"],
  "urbasecundus": [636, 524, 1.7, "town"],
  "beled": [520, 248, 1.55, "port"],
  "howling-mountain": [638, 474, 1.65, "landmark"],
  "han": [842, 862, 1.55, "town"],
  "skany": [896, 814, 1.65, "town"],
  "olmo": [896, 192, 1.6, "town"],
  "novella-citta": [906, 268, 1.6, "town"],
  "poliso": [864, 520, 1.65, "town"],
  "mura": [168, 224, 1.7, "port"],
  "grandecitta": [1052, 162, 1.85, "town", 7, 3],
  "blue-green-trivigaunte": [1142, 164, 1.85, "town", 7, 3],
  "mainframe": [1284, 138, 1.85, "station", 7, 3],
  "nabeanntan": [1234, 162, 1.9, "village", 7, 3],
};

function allPlaceCoords() {
  const out = {};
  for (const [id, at] of Object.entries(ESTIMATE_AT)) out[id] = at;
  for (const [id, cfg] of Object.entries(SETTLEMENT_LAYOUT)) out[id] = cfg.at;
  for (const [id, tup] of Object.entries(DETAIL_LAYOUT)) out[id] = [tup[0], tup[1]];
  return out;
}

const WHORL_IDS = new Set(["west-pole-whorl", "bloods-villa-whorl", "old-viron-whorl", "ermines-whorl", "endroad-whorl", "grandecitta", "blue-green-trivigaunte", "mainframe", "nabeanntan"]);
const URTH_IDS = new Set(["red-sun-dream-shore"]);
const GREEN_IDS = new Set(["city-of-the-inhumi", "inhumi-prison-pit", "greens-jungle-river", "inhumi-clearing", "stagnant-jungle-pool", "ruined-lander-green", "qarya-sinews-village", "cliff-tower-green", "obsidian-sewer-green", "qarya-gate-well"]);
function realmOf(id) {
  if (WHORL_IDS.has(id)) return "whorl";
  if (URTH_IDS.has(id)) return "urth";
  if (GREEN_IDS.has(id)) return "green";
  return "blue";
}

const REGION_BOX = {
  "reg-lizard-new-viron": [430, 250, 240, 356],
  "reg-shadelow-pajarocu": [16, 200, 340, 560],
  "reg-blanko-soldo-hills": [624, 184, 324, 444],
  "reg-dorp-gaon-nadi": [442, 114, 506, 826],
  "reg-southern-sea-mother": [186, 480, 396, 434],
  "reg-green-jungles-crossings": [960, 18, 424, 924],
};

const ROUTE_TINT = {
  "horn-silkhorn": "#204e78",
  "silkhorn": "#204e78",
  "sinew": "#a0422b",
  "seawrack": "#247362",
  "krait": "#5f2639",
  "babbie": "#8b5d32",
  "nettle": "#684d85",
  "oreb": "#3b4954",
  "fava": "#a64566",
  "general-inclito": "#466942",
  "mora": "#b07b28",
  "duko-rigoglio": "#7c2644",
  "hide": "#2c7484",
  "jahlee": "#732e54",
  "pig": "#8a6738",
  "hoof": "#3a698a",
  "daisy": "#8c6e42",
  "bg-blues-waters": "#1a4a72",
  "bg-greens-jungles": "#266844",
  "bg-return-home": "#7a3048",
  "horns-voyage": "#204e78",
  "lizard-household": "#5a4b7d",
  "mothers-waters": "#1e6e5e",
  "inhumi-of-green": "#6d2948",
  "blanko-and-soldo": "#4b693d",
};

function sliceAlongRoads(roads, a, b) {
  const landRoads = roads.filter((r) => r.kind !== "sealane");
  for (const r of landRoads) {
    const pts = r.points;
    let ia = -1, ib = -1, da = Infinity, db = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const d1 = dist(pts[i], a), d2 = dist(pts[i], b);
      if (d1 < da) { da = d1; ia = i; }
      if (d2 < db) { db = d2; ib = i; }
    }
    if (da <= 8 && db <= 8 && ia !== ib) {
      const step = ia < ib ? 1 : -1;
      const mid = [];
      for (let i = ia + step; i !== ib; i += step) mid.push(pts[i]);
      return mid;
    }
  }
  return null;
}

// Explicit coast-rounding sea, river, air, and overland bends (zero ship-over-land, zero land-over-water!).
const EXPLICIT_VIA = {
  // Blue coastal & open-sea passages (strictly clearing Lizard Island's Tail peninsula!)
  "lizard-island||becalmed-sea-off-main": { mode: "sea", via: [[538, 340], [538, 378]] },
  "horns-paper-mill||becalmed-sea-off-main": { mode: "sea", via: [[470, 368], [486, 396]] },
  "becalmed-sea-off-main||new-viron": { mode: "sea", via: [[542, 424]] },
  "lizard-island||new-viron": { mode: "sea", via: [[538, 340], [540, 384], [546, 424]] },
  "new-viron||lizard-island": { mode: "sea", via: [[546, 424], [540, 384], [538, 340]] },
  "lizard-island||grand-manteion-new-viron": { mode: "sea", via: [[538, 340], [540, 384], [548, 428], [564, 446]] },
  "new-viron||grand-manteion-new-viron": { mode: "land", via: [[575, 445]] },
  "grand-manteion-new-viron||new-viron": { mode: "land", via: [[575, 445]] },
  "grand-manteion-new-viron||new-viron#tour": { mode: "land", via: [[575, 445]] },
  "horns-paper-mill||new-viron": { mode: "sea", via: [[472, 376], [516, 412]] },
  "new-viron||horns-paper-mill": { mode: "sea", via: [[516, 412], [472, 376]] },
  "new-viron||mucors-rock": { mode: "sea", via: [[528, 504]] },
  "mucors-rock||lizard-island": { mode: "sea", via: [[466, 458], [464, 384]] },
  "lizard-island||mucors-rock": { mode: "air", via: [[488, 446]] },
  "new-viron||floating-green-plain": { mode: "sea", via: [[534, 578], [496, 676]] },
  "floating-green-plain||open-sea-off-blue": { mode: "sea", via: [[442, 652], [414, 562]] },
  "lizard-island||open-sea-off-blue": { mode: "sea", via: [[428, 466]] },
  "open-sea-off-blue||the-island": { mode: "sea", via: [[328, 562], [320, 648], [304, 702]] },
  "open-sea-off-blue||the-pit-on-the-island": { mode: "sea", via: [[328, 566], [318, 668], [286, 744], [234, 742]] },
  "the-island||land-of-fires": { mode: "sea", via: [[302, 690], [332, 620], [314, 554]] },
  "the-pit-on-the-island||land-of-fires": { mode: "sea", via: [[228, 744], [298, 742], [326, 646], [312, 558]] },
  "land-of-fires||great-river-shadelow": { mode: "river", via: [[332, 476], [292, 410], [254, 416], [192, 414]] },
  // Legs entering Shadelow's Great River upriver to Wichote & Pajarocu use mode: "river".
  "land-of-fires||wichote": { mode: "river", via: [[332, 476], [294, 412], [256, 418]] },
  "land-of-fires||pajarocu": { mode: "river", via: [[332, 476], [294, 412], [216, 420], [160, 408]] },
  "open-sea-off-blue||wichote": { mode: "river", via: [[342, 488], [296, 412], [256, 418]] },
  "dorp||new-viron": { mode: "sea", via: [[448, 212], [456, 326], [506, 412]] },
  "new-viron||open-sea-off-blue": { mode: "sea", via: [[456, 526]] },
  "new-viron||pajarocu": { mode: "river", via: [[454, 436], [358, 418], [292, 410], [216, 420], [160, 408]] },
  "dorp||lizard-island": { mode: "sea", via: [[456, 232]] },
  "lizard-island||dorp": { mode: "sea", via: [[456, 232]] },
  // Shadelow river legs (monotonically upstream: Wichote -> Great River of Shadelow -> Pajarocu)
  "wichote||great-river-shadelow": { mode: "river", via: [[188, 412]] },
  "great-river-shadelow||wichote": { mode: "river", via: [[188, 412]] },
  "great-river-shadelow||pajarocu": { mode: "river", via: [[134, 404]] },
  "wichote||pajarocu": { mode: "river", via: [[160, 408]] },
  // Tour coastal/river legs on Blue
  "lizard-island||mucors-rock#tour": { mode: "sea", via: [[462, 376], [462, 468]] },
  "mucors-rock||the-island#tour": { mode: "sea", via: [[402, 646], [326, 682]] },
  "the-island||pajarocu#tour": { mode: "river", via: [[322, 616], [334, 474], [292, 410], [216, 420]] },
  // Main river & overland legs not on a single road segment
  "gaon||gaon-front-line": { mode: "land", via: [[832, 772]] },
  "gaon-front-line||nadi-river": { mode: "river", via: [[826, 738], [790, 750]] },
  "gaon||nadi-river": { mode: "river", via: [[790, 750]] },
  "nadi-river||orphans-forest-hovel": { mode: "land", via: [[760, 722]] },
  "lizard-island||horns-paper-mill": { mode: "land", via: [[498, 334]] },
  "the-island||the-pit-on-the-island": { mode: "land", via: [[236, 706]] },
  "blanko||moras-palaestra": { mode: "land", via: [[718, 508]] },
  "inclitos-farmhouse||moras-palaestra": { mode: "land", via: [[752, 528]] },
  "moras-palaestra||inclitos-farmhouse": { mode: "land", via: [[752, 528]] },
  "inclitos-farmhouse||high-hills-camp": { mode: "land", via: [[778, 434]] },
  "inclitos-farmhouse||snowy-hills-camp": { mode: "land", via: [[826, 474]] },
  "high-hills-camp||snowy-hills-camp": { mode: "land", via: [[802, 366]] },
  "snowy-hills-camp||blanko": { mode: "land", via: [[788, 462]] },
  "snowy-hills-camp||high-hills-camp": { mode: "land", via: [[802, 366]] },
  "blanko-battlefield||neighbors-hilltop-altar": { mode: "land", via: [[756, 386]] },
  "neighbors-hilltop-altar||favas-grave": { mode: "land", via: [[786, 396]] },
  "favas-grave||blanko-battlefield": { mode: "land", via: [[760, 418]] },
  "blanko-battlefield||favas-grave": { mode: "land", via: [[760, 418]] },
  "soldo||blanko": { mode: "land", via: [[808, 260], [774, 294], [746, 326], [740, 366], [732, 408], [728, 442]] },
  "soldo||blanko-battlefield": { mode: "land", via: [[808, 260], [774, 294], [746, 326], [740, 366]] },
  "nadi-river||blanko-battlefield": { mode: "air", via: [[746, 594]] },
  "frozen-marsh-cave||blanko-battlefield": { mode: "land", via: [[682, 316], [712, 364]] },
  // Krait, Fava, Oreb air legs
  "open-sea-off-blue||new-viron#air": { mode: "air", via: [[476, 488]] },
  "new-viron||lizard-island#air": { mode: "air", via: [[534, 386]] },
  "lizard-island||the-pit-on-the-island#air": { mode: "air", via: [[376, 514]] },
  "wichote||pajarocu#air": { mode: "air", via: [[162, 396]] },
  "inclitos-farmhouse||soldo#air": { mode: "air", via: [[828, 384]] },
  "dorp||lizard-island#air": { mode: "air", via: [[496, 236]] },
  "lizard-island||dorp#air": { mode: "air", via: [[496, 236]] },
  // Green local legs
  "inhumi-prison-pit||city-of-the-inhumi": { mode: "land", via: [[1140, 476]] },
  "city-of-the-inhumi||greens-jungle-river": { mode: "river", via: [[1116, 506]] },
  "greens-jungle-river||inhumi-clearing": { mode: "land", via: [[1168, 554]] },
  // Whorl framed-inset internal legs (mode: "air" inside framed orbital inset, arched off hull lines!)
  "endroad-whorl||bloods-villa-whorl": { mode: "air", via: [[1216, 73]] },
  "bloods-villa-whorl||old-viron-whorl": { mode: "air", via: [[1142, 104]] },
  "old-viron-whorl||ermines-whorl": { mode: "air", via: [[1192, 106]] },
  "ermines-whorl||old-viron-whorl": { mode: "air", via: [[1192, 106]] },
};

const BREAK_MAP = {
  "lizard-island||blanko": { capKey: "break-hide-lizard-blanko" },
  "gaon||frozen-marsh-cave": { capKey: "break-gaon-frozen-marsh" },
  "open-sea-off-blue||roadside-inn-dorp": { capKey: "break-oreb-sea-inn" },
  "ruined-lander-green||cuginos-forest-village": { capKey: "break-silkhorn-lander-cugino" },
  "moras-palaestra||stagnant-jungle-pool": { capKey: "break-palaestra-pool" },
  "stagnant-jungle-pool||high-hills-camp": { capKey: "break-pool-high-hills" },
  "stagnant-jungle-pool||inclitos-farmhouse": { conn: "conn-inclito-to-jungle-pool-dream" },
  "stagnant-jungle-pool||soldo": { capKey: "break-fava-pool-soldo" },
  "soldo||stagnant-jungle-pool": { capKey: "break-fava-pool-soldo" },
  "stagnant-jungle-pool||snowy-hills-camp": { conn: "conn-snowy-camp-to-green-pit-dream" },
  "city-of-the-inhumi||favas-grave": { capKey: "break-fava-city-grave" },
  "red-sun-dream-shore||frozen-marsh-cave": { capKey: "break-urth-frozen-marsh" },
  "red-sun-dream-shore||soldo": { capKey: "break-rigoglio-urth-soldo" },
  "favas-grave||red-sun-dream-shore": { conn: "conn-battlefield-to-urth-dream" },
  "red-sun-dream-shore||mucors-rock": { conn: "conn-new-viron-to-urth-dream" },
  "mucors-rock||red-sun-dream-shore": { conn: "conn-open-sea-to-urth-dream" },
  "qarya-sinews-village||roadside-inn-dorp": { capKey: "break-qarya-roadside-inn" },
  "greens-jungle-river||moras-palaestra": { capKey: "break-fava-green-palaestra" },
  "west-pole-whorl||open-sea-off-blue": { capKey: "break-oreb-west-pole-sea" },
  "west-pole-whorl||roadside-inn-dorp": { capKey: "break-oreb-west-pole-sea" },
  "dorp||red-sun-dream-shore": { capKey: "break-jahlee-dorp-urth" },
  "red-sun-dream-shore||new-viron": { conn: "conn-new-viron-to-urth-dream" },
};

const TOUR_STOP_PLACE = {
  "bg-ss1/lizard": "lizard-island",
  "bg-ss1/mucor": "mucors-rock",
  "bg-ss1/pit": "the-island",
  "bg-ss1/pajarocu": "pajarocu",
  "bg-ss1/gaon": "gaon",
  "bg-ss2/green": "city-of-the-inhumi",
  "bg-ss2/blanko": "blanko",
  "bg-ss2/dream": "red-sun-dream-shore",
  "bg-ss3/dorp": "dorp",
  "bg-ss3/lizard": "lizard-island",
  "bg-ss3/urth": "red-sun-dream-shore",
  "bg-ss3/wedding": "grand-manteion-new-viron",
  "bg-ss3/afterword": "new-viron",
};

// Source-backed label & narrative-note polish keys (in sheets/solar-blue-green.json wording.captions)
// replacing mid-phrase truncations and raw Return-to-the-Whorl itinerary stub lines.
const VISIT_LABEL_KEYS = {
  "horn-ss1/land-of-fires": "visit-land-of-fires",
  "jahlee-ss2/nadi-airspace": "visit-jahlee-nadi",
  "silkhorn/ch05-roadside-inn-dorp": "vl-sh-inn",
  "silkhorn/ch05-beroep-and-aanvagens-house-dorp": "vl-sh-aanvagen",
  "silkhorn/ch09-beroep-and-aanvagens-house-dorp": "vl-sh-aanvagen2",
  "silkhorn/ch11-open-sea-off-blue": "vl-sh-sea1",
  "silkhorn/ch13-new-viron-sandy-field": "vl-sh-sandy",
  "silkhorn/ch13-marrows-house": "vl-sh-marrow",
  "silkhorn/ch13-open-sea-off-blue": "vl-sh-sea2",
  "silkhorn/ch15-mucors-rock-tiny-harbor": "vl-sh-mucor",
  "silkhorn/ch15-horns-log-house": "vl-sh-loghouse",
  "silkhorn/ch17-uncle-calfs-house-new-viron": "vl-sh-calf",
  "silkhorn/ch19-capsicums-house-new-viron": "vl-sh-capsicum",
  "silkhorn/ch20-grand-manteion-new-viron": "vl-sh-manteion",
  "hoof/ch13-new-viron-sandy-field": "vl-hoof-sandy",
  "hoof/ch17-uncle-calfs-house-new-viron": "vl-hoof-calf",
  "hoof/ch19-capsicums-house-new-viron": "vl-hoof-capsicum",
  "hoof/afterword-lizard-island": "vl-hoof-after",
  "hide/ch15-mucors-rock-tiny-harbor": "vl-hide-mucor",
  "hide/ch19-new-viron": "vl-hide-nv",
  "hide/afterword-lizard-island": "vl-hide-after",
  "jahlee/ch13-new-viron-sandy-field": "vl-jahlee-sandy",
  "jahlee/ch15-mucors-rock-tiny-harbor": "vl-jahlee-mucor",
  "oreb/ch01-open-sea-off-blue": "vl-oreb-sea",
  "oreb/ch05-beroep-and-aanvagens-house-dorp": "vl-oreb-aanvagen",
  "oreb/ch13-new-viron": "vl-oreb-nv1",
  "oreb/ch15-horns-paper-mill": "vl-oreb-mill",
  "oreb/ch17-new-viron": "vl-oreb-nv2",
  "oreb/ch19-capsicums-house-new-viron": "vl-oreb-capsicum",
  "oreb/ch20-grand-manteion-new-viron": "vl-oreb-manteion",
  "hoof/ch20-grand-manteion-new-viron": "vl-hoof-manteion",
  "hide/ch20-grand-manteion-new-viron": "vl-hide-manteion",
  "daisy/ch20-grand-manteion-new-viron": "vl-daisy-manteion",
};

const VISIT_NOTE_KEYS = {
  "silkhorn/ch05-roadside-inn-dorp": "vn-sh-inn",
  "silkhorn/ch05-beroep-and-aanvagens-house-dorp": "vn-sh-aanvagen",
  "silkhorn/ch13-new-viron-sandy-field": "vn-sh-sandy",
  "silkhorn/ch13-open-sea-off-blue": "vn-sh-sea2",
  "silkhorn/ch15-mucors-rock-tiny-harbor": "vn-sh-mucor",
  "silkhorn/ch17-uncle-calfs-house-new-viron": "vn-sh-calf",
  "silkhorn/ch19-capsicums-house-new-viron": "vn-sh-capsicum",
  "silkhorn/ch20-grand-manteion-new-viron": "vn-sh-manteion",
  "hoof/ch13-new-viron-sandy-field": "vn-hoof-sandy",
  "hoof/ch17-uncle-calfs-house-new-viron": "vn-hoof-calf",
  "hoof/ch19-capsicums-house-new-viron": "vn-hoof-capsicum",
  "hoof/ch20-grand-manteion-new-viron": "vn-hoof-manteion",
  "hoof/afterword-lizard-island": "vn-hoof-after",
  "hide/ch20-grand-manteion-new-viron": "vn-hide-manteion",
  "hide/afterword-lizard-island": "vn-hide-after",
  "jahlee/ch15-mucors-rock-tiny-harbor": "vn-jahlee-mucor",
  "oreb/ch05-beroep-and-aanvagens-house-dorp": "vn-oreb-aanvagen",
  "oreb/ch15-horns-paper-mill": "vn-oreb-mill",
  "oreb/ch17-new-viron": "vn-oreb-nv2",
  "oreb/ch19-capsicums-house-new-viron": "vn-oreb-capsicum",
  "oreb/ch20-grand-manteion-new-viron": "vn-oreb-manteion",
  "daisy/ch20-grand-manteion-new-viron": "vn-daisy-manteion",
};

function cleanShortLabel(s, maxWords = 7) {
  let out = shortLabel(s, maxWords);
  while (/\s+\b(?:the|a|an|of|to|in|at|by|for|on|with|and|or)$/i.test(out)) {
    out = out.replace(/\s+\S+$/, "").replace(/[,;:\s]+$/, "");
  }
  return out;
}

const TOUR_BREAK_CAPTIONS = {
  "pajarocu||gaon": "break-tour-pajarocu-gaon",
  "city-of-the-inhumi||blanko": "break-tour-green-blanko",
  "blanko||red-sun-dream-shore": "break-tour-blanko-urth",
  "lizard-island||red-sun-dream-shore": "break-tour-lizard-urth",
  "red-sun-dream-shore||grand-manteion-new-viron": "break-tour-urth-new-viron",
  "red-sun-dream-shore||new-viron": "break-tour-urth-new-viron",
};

function buildSpec() {
  const { group: g, sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(g, SHEET_ID);
  const AT = allPlaceCoords();

  const scopedPlaces = scopeFilter(g.geography.places, sheet.scope.place_ids);
  const byPlaceId = new Map(scopedPlaces.map((p) => [p.id, p]));
  const byPlaceName = new Map(scopedPlaces.map((p) => [curly(p.name), p]));
  const scopedRegions = scopeFilter(g.geography.regions, sheet.scope.region_ids);
  const scopedConns = scopeFilter(g.geography.connections, sheet.scope.connection_ids);
  const connById = new Map(scopedConns.map((c) => [c.id, c]));

  const terrainData = G.buildTerrain();
  const roads = G.buildRoads(AT);

  const stopPlaceSet = new Set([...Object.keys(SETTLEMENT_LAYOUT), ...Object.keys(ESTIMATE_AT)]);
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (stopPlaceSet.has(cur)) return cur;
      seen.add(cur);
      cur = g.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  const rawBooks = sheetBooks(g, SHEET_ID);
  const orderedBooks = rawBooks.map((bk, bIdx) => {
    const sheetBook = sheet.books[bIdx];
    const routes = sheetBook.routes.map((rSpec, rIdx) => {
      const baseRoute = bk.routes[rIdx];
      const fullIt = g.byId.itineraries.get(rSpec.itinerary_id);
      const visits = fullIt.visits
        .map((v) => {
          const pid = projectPlace(v.place_id);
          return pid ? { ...v, place_id: pid, place: byPlaceId.get(pid).name } : null;
        })
        .filter(Boolean)
        .filter((v, i, all) => i === 0 || all[i - 1].place_id !== v.place_id);
      return { ...baseRoute, itinerary_id: rSpec.itinerary_id, visits };
    }).filter((r) => r.visits.length >= 2);
    return { ...bk, routes };
  });

  const routeByBookAndItId = orderedBooks.map(() => new Map());
  const books = orderedBooks.map((bk, bIdx) => {
    const bSrc = buildSourceIndex(g);
    const routes = bk.routes.map((r) => {
      const visits = r.visits.map((v) => ({
        id: v.id,
        place: curly(v.place),
        label: cleanShortLabel(
          VISIT_LABEL_KEYS[v.id]
            ? curly(say(VISIT_LABEL_KEYS[v.id]))
            : curly(v.label).replace(/^Strikes (?=West Pole\b)/, ""),
        ),
        locator: curly(v.locator),
        note: VISIT_NOTE_KEYS[v.id]
          ? curly(say(VISIT_NOTE_KEYS[v.id]))
          : curly(v.note).replace(/\bsilk-(?=folded\b)/g, ""),
        refs: bSrc.refs(v.refs),
      }));
      const routeRefs = bSrc.refs(r.refs || []);
      const tint = ROUTE_TINT[r.key];
      const outRoute = {
        name: curly(r.name),
        ...(r.major ? { major: true } : {}),
        ...(tint ? { tint } : {}),
        ...(r.aliases?.length ? { aliases: r.aliases.map(curly) } : {}),
        time: curly(r.time),
        note: curly(r.note),
        refs: routeRefs.length ? routeRefs : [...new Set(visits.flatMap((v) => v.refs))],
        stops: visits.map((v) => v.place),
        visits,
      };
      routeByBookAndItId[bIdx].set(r.itinerary_id, { route: outRoute, rawVisits: r.visits });
      return outRoute;
    });

    const volTours = sheetTours(g, SHEET_ID, bk.work_id);
    for (const tour of volTours) {
      const visits = tour.stops.map((s) => {
        const pid = TOUR_STOP_PLACE[s.id];
        if (!pid) throw new Error(`Missing TOUR_STOP_PLACE for tour stop "${s.id}"`);
        const placeName = curly(byPlaceId.get(pid).name);
        const ev = s.event_id ? g.byId.events.get(s.event_id) : null;
        return {
          id: s.id,
          place: placeName,
          label: shortLabel(curly(s.label || ev?.name || placeName)),
          locator: curly(s.locator || ev?.locator || ""),
          note: curly(s.note || ev?.note || ""),
          refs: bSrc.refs(s.refs || ev?.refs || []),
        };
      });
      routes.push({
        name: curly(tour.name),
        ...(tour.major ? { major: true } : {}),
        tint: ROUTE_TINT[tour.id] || "#2a4e6e",
        note: curly(tour.note),
        refs: [...new Set(visits.flatMap((v) => v.refs))],
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    const cleanLimits = curly(bk.limits).replace(/,\s*Apparatus\b/g, "");
    return {
      work_id: bk.work_id,
      title: curly(bk.title),
      unit: bk.unit || "book",
      series: curly(bk.series || sheet.title),
      limits: cleanLimits,
      sources: bSrc.list,
      routes,
    };
  });

  const tourNames = new Set(sheetTours(g, SHEET_ID).map((t) => curly(t.name)));
  const walkedByLeg = new Map();
  for (const bk of books) {
    for (const rt of bk.routes) {
      if (tourNames.has(rt.name)) continue;
      for (let i = 1; i < rt.stops.length; i++) {
        const a = rt.stops[i - 1], b = rt.stops[i];
        if (a === b) continue;
        const key = `${a}||${b}`;
        if (!walkedByLeg.has(key)) walkedByLeg.set(key, new Set());
        walkedByLeg.get(key).add(rt.name);
      }
    }
  }

  const visitedNames = new Set(books.flatMap((bk) => bk.routes.flatMap((rt) => rt.stops)));
  const settlements = {};
  const estimates = {};
  const details = {};
  const within = {};
  const estimatedRings = [];

  for (const p of scopedPlaces) {
    const name = curly(p.name);
    if (p.id in ESTIMATE_AT) {
      estimates[name] = ESTIMATE_AT[p.id];
    } else if (p.id in SETTLEMENT_LAYOUT && visitedNames.has(name)) {
      const lay = SETTLEMENT_LAYOUT[p.id];
      settlements[name] = {
        at: lay.at,
        offset: lay.offset,
        ...(lay.major && !lay.minZoom ? { major: true } : {}),
        ...(lay.minZoom !== undefined ? { minZoom: lay.minZoom } : {}),
        ...(lay.kind ? { kind: lay.kind } : {}),
      };
      if (lay.estimatedRing && !lay.minZoom) {
        estimatedRings.push({ at: lay.at, r: lay.ringRadius || 7.2, dot: !!lay.ringDot });
      }
    } else if (p.id in DETAIL_LAYOUT) {
      const tup = DETAIL_LAYOUT[p.id];
      details[name] = tup.length >= 6
        ? { at: [tup[0], tup[1]], minZoom: tup[2], kind: tup[3], offset: [tup[4], tup[5]] }
        : tup;
    } else if (p.id in SETTLEMENT_LAYOUT) {
      const lay = SETTLEMENT_LAYOUT[p.id];
      details[name] = [lay.at[0], lay.at[1], lay.minZoom || 1.6, "landmark"];
    }
  }

  const allStops = new Set([...Object.keys(settlements), ...Object.keys(estimates)]);
  for (const p of scopedPlaces) {
    if (!p.within_id) continue;
    const childName = curly(p.name);
    const parent = byPlaceId.get(p.within_id);
    if (!parent) continue;
    const parentName = curly(parent.name);
    if (allStops.has(childName) && allStops.has(parentName)) {
      within[childName] = parentName;
    }
  }

  const passages = [];
  const coveredGeneral = new Set();
  const coveredNamed = new Set();

  const resolveBreakText = (fromId, toId, conn) => {
    if (conn?.break) return curly(conn.break);
    const bSpec = BREAK_MAP[`${fromId}||${toId}`] || BREAK_MAP[`${toId}||${fromId}`];
    if (bSpec?.conn) {
      const rc = connById.get(bSpec.conn);
      if (rc?.break) return curly(rc.break);
    }
    if (bSpec?.capKey) return curly(say(bSpec.capKey));
    if (conn?.note) return curly(conn.note);
    return curly(say("break-cross-world"));
  };

  const makeVia = (fromId, toId, mode, explicitKey) => {
    const a = AT[fromId], b = AT[toId];
    const exp = EXPLICIT_VIA[explicitKey] || EXPLICIT_VIA[`${fromId}||${toId}`] ||
      (EXPLICIT_VIA[`${toId}||${fromId}`]
        ? { mode: EXPLICIT_VIA[`${toId}||${fromId}`].mode, via: [...EXPLICIT_VIA[`${toId}||${fromId}`].via].reverse() }
        : null);
    let viaPts = null;
    let outMode = mode;
    if (exp) {
      viaPts = exp.via;
      outMode = exp.mode || mode;
    } else if (mode === "land") {
      const roadMid = sliceAlongRoads(roads, a, b);
      if (roadMid?.length) viaPts = roadMid;
    }
    if (!viaPts || !viaPts.length) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      viaPts = [[round((a[0] + b[0]) / 2 - dy * 0.08), round((a[1] + b[1]) / 2 + dx * 0.08)]];
    }
    const clean = G.cleanPolyline([a, ...viaPts, b], { minStep: 1.5, maxTurn: 128 }).slice(1, -1);
    return { mode: outMode, via: clean.length ? clean : [viaPts[0]] };
  };

  const AIR_OVERRIDE_IDS = new Set([
    "conn-krait-open-sea-new-viron",
    "conn-krait-new-viron-lizard-pit",
    "conn-krait-wichote-pajarocu",
    "conn-fava-inclito-soldo",
    "conn-oreb-dorp-lizard",
  ]);
  const SKIP_DUPLICATE_IDS = new Set(["conn-blanko-battlefield-river"]);

  for (const c of scopedConns) {
    if (SKIP_DUPLICATE_IDS.has(c.id)) continue;
    const from = curly(c.from), to = curly(c.to);
    if (!allStops.has(from) || !allStops.has(to)) continue;
    const isAirOverride = AIR_OVERRIDE_IDS.has(c.id);
    const names = isAirOverride ? legNames(orderedBooks, c).map(curly) : null;

    const walkedFwd = walkedByLeg.get(`${from}||${to}`);
    const walkedRev = !c.directed ? walkedByLeg.get(`${to}||${from}`) : null;
    const used = names
      ? (walkedFwd && names.some((n) => walkedFwd.has(n))) ||
        (walkedRev && names.some((n) => walkedRev.has(n)))
      : Boolean(walkedFwd || walkedRev);
    if (!used) continue;

    const crossRealm = realmOf(c.from_id) !== realmOf(c.to_id);
    if (c.break || crossRealm || `${c.from_id}||${c.to_id}` in BREAK_MAP) {
      // Preserve undirected symmetry on cross-realm breaks so return hops also break cleanly!
      passages.push({
        from,
        to,
        ...(c.directed ? { directed: true } : {}),
        ...(names ? { names } : {}),
        break: resolveBreakText(c.from_id, c.to_id, c),
      });
    } else {
      const expKey = isAirOverride ? `${c.from_id}||${c.to_id}#air` : `${c.from_id}||${c.to_id}`;
      const baseMode = realmOf(c.from_id) === "whorl" ? "air" : (c.mode || "land");
      const { mode, via } = makeVia(c.from_id, c.to_id, baseMode, expKey);
      passages.push({
        from,
        to,
        ...(c.directed ? { directed: true } : {}),
        ...(names ? { names } : {}),
        mode,
        via,
      });
    }

    if (names) {
      for (const n of names) {
        coveredNamed.add(`${from}||${to}||${n}`);
        if (!c.directed) coveredNamed.add(`${to}||${from}||${n}`);
      }
    } else {
      coveredGeneral.add(`${from}||${to}`);
      if (!c.directed) coveredGeneral.add(`${to}||${from}`);
    }
  }

  for (const [legKey, travelers] of walkedByLeg.entries()) {
    const [from, to] = legKey.split("||");
    if (coveredGeneral.has(legKey)) continue;
    if ([...travelers].every((t) => coveredNamed.has(`${legKey}||${t}`))) continue;

    const fp = byPlaceName.get(from), tp = byPlaceName.get(to);
    const idPair = `${fp.id}||${tp.id}`;
    const crossRealm = realmOf(fp.id) !== realmOf(tp.id);
    if (crossRealm || idPair in BREAK_MAP) {
      passages.push({
        from,
        to,
        directed: true,
        break: resolveBreakText(fp.id, tp.id, null),
      });
    } else {
      const SEA_NODES = new Set(["open-sea-off-blue", "becalmed-sea-off-main", "lizard-island", "horns-paper-mill", "mucors-rock", "the-island", "the-pit-on-the-island", "floating-green-plain", "dorp", "new-viron"]);
      const defaultMode = realmOf(fp.id) === "whorl"
        ? "air"
        : (SEA_NODES.has(fp.id) || SEA_NODES.has(tp.id)) ? "sea" : "land";
      const { mode, via } = makeVia(fp.id, tp.id, defaultMode, idPair);
      passages.push({ from, to, directed: true, mode, via });
    }
    coveredGeneral.add(legKey);
  }

  for (const tour of sheetTours(g, SHEET_ID)) {
    const tName = curly(tour.name);
    const pids = tour.stops.map((s) => TOUR_STOP_PLACE[s.id]);
    for (let i = 1; i < pids.length; i++) {
      const aId = pids[i - 1], bId = pids[i];
      if (aId === bId) continue;
      const from = curly(byPlaceId.get(aId).name), to = curly(byPlaceId.get(bId).name);
      const idPair = `${aId}||${bId}`;
      const breakCap = TOUR_BREAK_CAPTIONS[idPair];
      if (breakCap || realmOf(aId) !== realmOf(bId)) {
        passages.push({
          from,
          to,
          directed: true,
          names: [tName],
          break: curly(say(breakCap || "break-cross-world")),
        });
      } else {
        const expKey = `${idPair}#tour`;
        const { mode, via } = makeVia(aId, bId, "sea", expKey);
        passages.push({
          from,
          to,
          directed: true,
          names: [tName],
          mode,
          via,
        });
      }
    }
  }

  // ── 2. Reference-Only Geographic Titles & Engraved Chrome ───────────────────
  const titles = {};
  const tell = (text, spec) => {
    const k = curly(text);
    if (titles[k]) throw new Error(`${SHEET_ID}: duplicate title "${k}"`);
    titles[k] = spec;
  };

  const bluesSea = curly(byPlaceId.get("open-sea-off-blue").name);
  const bigRiverShadelow = curly(byPlaceId.get("great-river-shadelow").name);
  const riverNadi = curly(byPlaceId.get("nadi-river").name);
  const highlandsHan = curly(byPlaceId.get("highlands-of-han").name);
  const underseaMother = curly(byPlaceId.get("undersea-realm-mother").name);

  const nadiCurve = T.beside(terrainData.nadiRiver, { off: -13, from: 0.56, to: 0.96 });
  tell(say("title-shadelow"), { at: [122, 248], size: 20, kind: "polity" });
  tell(say("title-main"), { at: [684, 90], size: 23, kind: "polity" });
  tell(bluesSea, { at: [378, 594], angle: -18, size: 19, kind: "sea" });
  tell(underseaMother, { at: [526, 868], angle: 0, size: 15, kind: "sea" });
  // Crisp unclipped river title in the open glade north of Wichote & Great River fork.
  tell(bigRiverShadelow, { at: [212, 378], angle: -5, size: 15, kind: "river" });
  tell(say("title-high-hills"), { at: [834, 282], angle: 0, size: 15, kind: "range" });
  tell(say("title-snowy-hills"), { at: [884, 456], angle: 8, size: 15, kind: "range" });
  tell(say("title-cuginos-forest"), { at: [682, 668], angle: -10, size: 15, kind: "forest" });
  tell(highlandsHan, { at: [866, 886], angle: 0, size: 15, kind: "range" });
  tell(riverNadi, { at: nadiCurve[Math.floor(nadiCurve.length / 2)], along: nadiCurve, size: 15, kind: "river" });
  tell(say("title-green"), { at: [1032, 376], size: 22, kind: "polity" });
  tell(say("title-green-s-jungles"), { at: [1234, 586], angle: -7, size: 15.5, kind: "forest" });

  const refScene = group(
    G.buildReferenceScene({ say, tell, sheet }),
    ...estimatedRings.map(({ at, r, dot }) => G.vagueRing(at, r, dot)),
  );

  const regions = {};
  for (const reg of scopedRegions) {
    const box = REGION_BOX[reg.id];
    if (!box) throw new Error(`Missing REGION_BOX for region "${reg.id}"`);
    regions[curly(reg.name)] = box;
  }

  const geoSrc = buildSourceIndex(g, sheet.sources);
  const geography = {
    chart: "land",
    allEstimated: true,
    climate: "north",
    symbolScale: 0.82,
    forestDensity: 0.78,
    panels: { x: [G.PANEL_X] },
    note: curly(sheet.note),
    sources: geoSrc.list,
    structures: refScene.structures
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    ...(refScene.lines.length ? { lines: refScene.lines } : {}),
  };

  const land = {
    coast: terrainData.coast,
    lakes: terrainData.lakes,
    rivers: terrainData.rivers,
    ridges: terrainData.ridges,
    hills: terrainData.hills,
    forests: terrainData.forests,
    marshes: terrainData.marshes,
    roads,
  };

  const places = {
    settlements,
    estimates,
    details,
    titles,
    within,
    regions,
  };

  const cleanBooks = books.map(({ work_id, ...bk }) => bk);
  tagSheet(g, SHEET_ID, { geography, places, books: cleanBooks });

  for (const cg of sheet.character_groups || []) {
    for (let bIdx = 0; bIdx < cleanBooks.length; bIdx++) {
      const bookMap = routeByBookAndItId[bIdx];
      const active = cg.itinerary_ids.map((id) => bookMap.get(id)).filter(Boolean);
      if (!active.length) continue;
      const memberNames = [...new Set(active.map((a) => a.route.name))];
      const leadRoute = active[0].route;
      const refs = [...new Set(active.flatMap((a) => a.route.refs))];
      cleanBooks[bIdx].routes.push({
        name: curly(cg.label),
        tint: ROUTE_TINT[cg.id] || leadRoute.tint || "#2b5a80",
        note: curly(cg.note),
        refs,
        stops: [...leadRoute.stops],
        members: memberNames,
        ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      });
    }
  }

  return {
    id: sheet.sheet_id,
    tier: sheet.tier || "atlas",
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: sheet.category,
    layout: "dense",
    preview: [0, 0, 1400, 960],
    note: geography.note,
    sources: geography.sources,
    geography,
    land,
    places,
    passages,
    books: cleanBooks,
  };
}

function generate(outBase) {
  const spec = buildSpec();
  const wrong = faults(spec);
  if (wrong.length) {
    throw new Error(`solar-blue-green faults (${wrong.length}):\n  ` + wrong.join("\n  "));
  }

  const dir = resolveSheetDir(SHEET_ID, outBase);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) {
    if (/^book-\d\d\.json$/.test(f)) fs.rmSync(path.join(dir, f));
  }

  const bookFiles = ["books/short-01.json", "books/short-02.json", "books/short-03.json"];
  const mapDoc = {
    version: 1,
    standard: 3,
    tier: spec.tier || "atlas",
    id: spec.id,
    name: spec.name,
    title: spec.title,
    author: spec.author,
    category: spec.category,
    layout: spec.layout,
    preview: spec.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), spec.geography);
  writeCompactJSON(path.join(dir, "land.json"), spec.land);
  writeCompactJSON(path.join(dir, "places.json"), spec.places);
  writeCompactJSON(path.join(dir, "passages.json"), spec.passages);
  spec.books.forEach((bk, i) => writeCompactJSON(path.join(dir, bookFiles[i]), bk));
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  return { id: SHEET_ID, dir, spec: mapPath, ...weigh(mapPath) };
}

if (require.main === module) {
  const outDir = parseOutBase() || (process.argv[2] && !process.argv[2].startsWith("-") ? path.resolve(process.argv[2]) : undefined);
  const res = generate(outDir);
  console.log(
    `${SHEET_ID} built -> ${res.dir} (${(res.bytes / 1024).toFixed(1)} KiB / ${(res.limit / 1024).toFixed(0)} KiB)`,
  );
}

module.exports = { generate };
