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
const { loadGround, onPlan } = require("../../kit/ground");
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
// Each inset is a separate fit. Keep even the deep-zoom sites in the fit so that
// selecting a volume or a route never changes the scale. Period names keep their
// own source IDs, including the Short Sun names on the Viron ground.
function projectSheet({ group, scope, axes }) {
  const ground = Object.assign({}, ...Object.values(loadGround(group)).map((g) => g.at));
  const [green, whorl, urth] = axes.insets;
  const frames = new Map(axes.insets.flatMap((f) => f.place_ids.map((id) => [id, f])));
  const main = scope.place_ids.filter((id) => !frames.has(id));
  const at = {
    ...onPlan(ground, { axes, ids: main, box: [92, 146, 814, 740] }),
    ...onPlan(ground, { axes: green, ids: green.place_ids, box: [1082, 466, 202, 398] }),
    ...onPlan(ground, { axes: whorl, ids: [...whorl.place_ids, "lake-limna"], box: [1014, 78, 290, 90] }),
    // A single dream shore has a position within its frame, no compass bearing.
    ...onPlan(ground, { ids: urth.place_ids, box: [1159, 285, 2, 2] }),
  };
  return { at, realmOf: (id) => frames.get(id) || axes };
}

// All visited stops. Resting anchors carry major: true (>= 14.8u crisp typography at rest);
// natural/estimated landmarks use kind: "illustrated" with broken rings (no castles on weed mats!).
const SETTLEMENT_LAYOUT = {
  // Shadelow & Western Ocean (Blue)
  "pajarocu": { offset: [0, -14], kind: "city", major: true },
  "wichote": { offset: [0, 16], kind: "city", major: true },
  "land-of-fires": { offset: [-12, 12], kind: "illustrated", major: true, ringDot: true },
  "the-island": { offset: [14, 14], kind: "ruin", major: true, ringRadius: 9.2 },
  "the-pit-on-the-island": { offset: [-10, 10], minZoom: 1.55, kind: "ruin" },
  "floating-green-plain": { offset: [-14, 4], kind: "illustrated", major: true, ringDot: true },

  // Main's Seafront (Blue)
  "dorp": { offset: [-12, -4], kind: "port", major: true },
  "roadside-inn-dorp": { offset: [10, -4], minZoom: 1.5, kind: "town" },
  "lizard-island": { offset: [-19, -6], kind: "port", major: true },
  "horns-paper-mill": { offset: [-10, 10], minZoom: 1.55, kind: "town" },
  "new-viron": { offset: [-12, 8], kind: "port", major: true },
  "grand-manteion-new-viron": { offset: [10, 4], minZoom: 1.95, kind: "temple" },
  "mucors-rock": { offset: [-14, -12], kind: "illustrated", major: true, ringDot: true },

  // Main's Interior: Frozen Marsh, Blanko, Soldo, High & Snowy Hills, Gaon & Nadi (Blue)
  "frozen-marsh-cave": { offset: [10, -10], minZoom: 1.5, kind: "landmark" },
  "soldo": { offset: [12, 4], kind: "fortress", major: true },
  "high-hills-camp": { offset: [-10, -6], minZoom: 1.5, kind: "camp" },
  "neighbors-hilltop-altar": { offset: [10, -6], minZoom: 1.6, kind: "temple" },
  "blanko-battlefield": { offset: [-12, -4], kind: "battlefield", major: true },
  "snowy-hills-camp": { offset: [10, 6], minZoom: 1.5, kind: "camp" },
  "favas-grave": { offset: [10, 4], minZoom: 1.6, kind: "cross" },
  "blanko": { offset: [12, 4], kind: "city", major: true },
  "moras-palaestra": { offset: [-10, 8], minZoom: 1.8, kind: "temple" },
  "inclitos-farmhouse": { offset: [10, 6], minZoom: 1.5, kind: "town" },
  "cuginos-forest-village": { offset: [12, 4], minZoom: 1.5, kind: "town" },
  "orphans-forest-hovel": { offset: [-10, 8], minZoom: 1.5, kind: "camp" },
  "gaon": { offset: [12, 4], kind: "capital", major: true },
  "gaon-front-line": { offset: [10, -4], minZoom: 1.5, kind: "camp" },

  // Whorl marks have short titles drawn with the plan. The visits carry the
  // full period names. Ermine’s is just inside the city and needs a closer look.
  "old-viron-whorl": { offset: [12, 4], minZoom: 16, kind: "illustrated" },
  "ermines-whorl": { offset: [12, -4], minZoom: 2.2, kind: "town" },

  // Compact Bordered Inset 2: Urth — Red Sun Dream-Shore (x: 978..1342, y: 204..322)
  "red-sun-dream-shore": { offset: [0, 19], kind: "illustrated", major: true, ringDot: true, ringRadius: 5.5 },

  // Sister World Green (x: 956..1400, y: 344..960)
  "city-of-the-inhumi": { offset: [12, -4], kind: "ruin", major: true, ringRadius: 9.2 },
  "inhumi-prison-pit": { offset: [-10, 8], minZoom: 1.6, kind: "ruin" },
  "greens-jungle-river": { offset: [-10, -6], minZoom: 1.5, kind: "landmark" },
  "inhumi-clearing": { offset: [10, 4], minZoom: 1.5, kind: "landmark" },
  "stagnant-jungle-pool": { offset: [-10, 8], minZoom: 1.6, kind: "landmark" },
  "ruined-lander-green": { offset: [12, 4], kind: "ruin", major: true, ringRadius: 9.2 },
  "qarya-sinews-village": { offset: [-12, 12], kind: "city", major: true },
  "cliff-tower-green": { offset: [-12, -4], kind: "ruin", major: true, ringRadius: 9.2 },
};

// Local details [minZoom, kind, ox?, oy?].
const DETAIL_LAYOUT = {
  "tail-bay": [2.0, "landmark"],
  "the-tor": [2.0, "landmark"],
  "marrows-house": [2.0, "town", 9, -5],
  "new-viron-lander-site": [1.9, "ruin"],
  "gyrfalcons-estate": [1.9, "fort", 9, 5],
  "conical-driftwood-hut": [2.0, "landmark"],
  "salt-tarn-green-plain": [1.9, "landmark", 8, 3],
  "dry-cave-island": [2.0, "landmark"],
  "he-pen-sheeps-camp": [1.9, "village", -7, -4],
  "the-bush-tavern": [2.0, "town", -8, 6],
  "downriver-berry-bank": [1.95, "landmark", 0, 10],
  "palace-of-the-rajan": [2.0, "fort"],
  "gaon-market-square": [2.0, "town"],
  "nadi-river-isle": [1.9, "landmark", 8, 6],
  "attenos-stationery-shop": [2.0, "town"],
  "blanko-earthworks": [1.9, "battlefield"],
  "palace-of-justice-dorp": [2.0, "fort"],
  "obsidian-sewer-green": [2.0, "ruin"],
  "qarya-gate-well": [2.0, "fort"],
  // Mentioned regional towns & orbital landmarks (all Whorl labels strictly inside x: 984..1336)
  "three-rivers": [1.65, "town"],
  "urbasecundus": [1.7, "town"],
  "beled": [1.55, "port"],
  "howling-mountain": [1.65, "landmark"],
  "han": [1.55, "town"],
  "skany": [1.65, "town"],
  "olmo": [1.6, "town"],
  "novella-citta": [1.6, "town"],
  "poliso": [1.65, "town"],
  "mura": [1.7, "port"],
  "grandecitta": [1.85, "town", 7, 3],
  "blue-green-trivigaunte": [16, "town", 7, 3],
  "mainframe": [16, "station", 7, 3],
  "nabeanntan": [1.9, "village", 7, 3],
};

// Most titled estimates use their canonical name. The three abbreviated
// Whorl titles link to the full names so they need no second label at zoom.
const ESTIMATE_ZOOM = {
  "becalmed-sea-off-main": 2.15,
  "open-sea-off-blue": 2.15,
  "great-river-shadelow": 2.15,
  "nadi-river": 2.15,
  "west-pole-whorl": 16,
  "endroad-whorl": 16,
  "bloods-villa-whorl": 16,
};

const REGION_BOX = {
  "reg-lizard-new-viron": [430, 250, 240, 356],
  "reg-shadelow-pajarocu": [16, 200, 340, 560],
  "reg-blanko-soldo-hills": [624, 184, 324, 444],
  "reg-dorp-gaon-nadi": [442, 114, 506, 826],
  "reg-southern-sea-mother": [250, 166, 320, 512],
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

// Shared harbour approaches, from open water to land. The short overland
// portions to the mill, pit and temple remain part of the same visit.
function waterRoutes(at, { shadelowMain, nadiRiver, greenRiver }) {
  const shift = (id, dx, dy) => [at[id][0] + dx, at[id][1] + dy];
  const sea = (...via) => ({ mode: "sea", via });
  const river = (...via) => ({ mode: "river", via });
  const cove = [shift("the-island", -1, -48), shift("the-island", 0, -18)];
  const cleft = [shift("mucors-rock", 26, 8), shift("mucors-rock", 10, 4)];
  const tail = [shift("tail-bay", -26, -3), shift("horns-paper-mill", -3, 8)];
  const channel = [shift("lizard-island", 16, 7), [538, 343], [540, 384], [543, 432], shift("new-viron", -12, 0)];
  const headland = [[232, 573], [279, 562], [292, 538], [273, 520], shift("land-of-fires", 14, -4)];
  const pitLanding = [shift("dry-cave-island", 9, -42), shift("dry-cave-island", -7, -5)];
  // North along Main, then offshore into the channel between the mats.
  const pastLizard = [...channel.slice(1).reverse(), [533, 325], [519, 289], [505, 253],
    [477, 220], [437, 214], shift("floating-green-plain", 12, -24)];
  // The gale carries Horn well south before the WNW course to Strik.
  const storm = [shift("floating-green-plain", 10, 7), [408, 281], [401, 356], [392, 470],
    [384, 553], shift("open-sea-off-blue", 76, 31)];
  const west = [shift("open-sea-off-blue", -45, -7), shift("the-island", 33, -42)];
  const courses = {
    "dorp||lizard-island": sea([481, 202], [488, 266], [473, 324]),
    "lizard-island||new-viron": sea(...channel),
    "new-viron||mucors-rock": sea([538, 510], [532, 552], ...cleft),
    "new-viron||floating-green-plain": sea(...pastLizard),
    "floating-green-plain||open-sea-off-blue": sea(...storm),
    "open-sea-off-blue||the-island": sea(...west, ...cove),
    "the-island||land-of-fires": sea(...cove.toReversed(), ...headland),
  };
  // Slice the actual river, including its meanders, between the nearest
  // vertices. This keeps upstream and downstream journeys on one course.
  const nearest = (line, id) => line.reduce((best, p, i) =>
    dist(p, at[id]) < dist(line[best], at[id]) ? i : best, 0);
  const up = shadelowMain.toReversed();
  const wichote = nearest(up, "wichote"), fork = nearest(up, "great-river-shadelow");
  const port = nearest(up, "pajarocu");
  const spit = [headland.at(-1), [307, 490], [334, 474], [322, 428]];
  const fromRock = [...cleft.toReversed(), [532, 584], [490, 596], [456, 540], [456, 400]];
  const extra = {
    "horns-paper-mill||becalmed-sea-off-main": sea(...tail.toReversed(), [486, 396]),
    "becalmed-sea-off-main||new-viron": sea([542, 424]),
    "lizard-island||grand-manteion-new-viron": sea(...channel, at["new-viron"]),
    "horns-paper-mill||new-viron": sea(...tail.toReversed(), [516, 412]),
    "mucors-rock||lizard-island": sea(...fromRock, [472, 324]),
    "mucors-rock||horns-paper-mill": sea(...fromRock, ...tail),
    "lizard-island||open-sea-off-blue": sea([472, 324], [428, 466]),
    "open-sea-off-blue||the-pit-on-the-island": sea(...west, ...pitLanding),
    "the-pit-on-the-island||land-of-fires": sea(...pitLanding.toReversed(), ...headland),
    "land-of-fires||wichote": river(...spit, ...up.slice(0, wichote + 1)),
    "land-of-fires||pajarocu": river(...spit, ...up.slice(0, port + 1)),
    "open-sea-off-blue||wichote": river([342, 488], [322, 428], ...up.slice(0, wichote + 1)),
    "dorp||new-viron": sea([481, 202], [488, 266], [456, 326], [506, 412]),
    "dorp||open-sea-off-blue": sea([455, 163], [332, 195], [308, 258], [344, 427], [334, 518]),
    "new-viron||open-sea-off-blue": sea([456, 526]),
    "great-river-shadelow||wichote": river(...up.slice(wichote, fork).reverse()),
    "great-river-shadelow||pajarocu": river(...up.slice(fork + 1, port + 1)),
    "wichote||pajarocu": river(...up.slice(wichote, port + 1)),
    "lizard-island||mucors-rock#tour": sea([472, 324], ...fromRock.toReversed()),
    "mucors-rock||the-island#tour": sea(...cleft.toReversed(), [520, 592], [392, 639], ...west, ...cove),
    "the-island||pajarocu#tour": river(...cove.toReversed(), ...headland.slice(0, 3), ...spit.slice(1), ...up.slice(0, port + 1)),
    "gaon-front-line||nadi-river": river(...nadiRiver.slice(nearest(nadiRiver, "gaon-front-line"), nearest(nadiRiver, "nadi-river"))),
    "gaon||nadi-river": river(...nadiRiver.slice(nearest(nadiRiver, "gaon") + 1, nearest(nadiRiver, "nadi-river"))),
    "city-of-the-inhumi||greens-jungle-river": river(...greenRiver.slice(0, nearest(greenRiver, "greens-jungle-river"))),
  };
  return { courses, extra, spit };
}

const EXPLICIT_VIA = {
  "gaon||gaon-front-line": { mode: "land", via: [[821, 712], [830, 686]] },
  "new-viron||grand-manteion-new-viron": { mode: "land", via: [[575, 445]] },
  "nadi-river||orphans-forest-hovel": { mode: "land", via: [[760, 722]] },
  "lizard-island||horns-paper-mill": { mode: "land", via: [[498, 334]] },
  "the-island||the-pit-on-the-island": { mode: "land", via: [[174, 646]] },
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
  "greens-jungle-river||inhumi-clearing": { mode: "land", via: [[1168, 554]] },
};

const BREAK_MAP = {
  "city-of-the-inhumi||gaon": { capKey: "break-tour-pajarocu-gaon" },
  "red-sun-dream-shore||grand-manteion-new-viron": { capKey: "break-tour-urth-new-viron" },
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
  const { at: AT, realmOf } = projectSheet(sheet);

  const scopedPlaces = scopeFilter(g.geography.places, sheet.scope.place_ids);
  const byPlaceId = new Map(scopedPlaces.map((p) => [p.id, p]));
  const byPlaceName = new Map(scopedPlaces.map((p) => [curly(p.name), p]));
  const scopedRegions = scopeFilter(g.geography.regions, sheet.scope.region_ids);
  const scopedConns = scopeFilter(g.geography.connections, sheet.scope.connection_ids);
  const connById = new Map(scopedConns.map((c) => [c.id, c]));

  const terrainData = G.buildTerrain(AT);
  const { courses, extra, spit } = waterRoutes(AT, terrainData);
  const paths = { ...EXPLICIT_VIA, ...courses, ...extra };
  const roads = G.buildRoads(AT, terrainData, courses, spit);
  paths["soldo||blanko"] = { mode: "land", via: [
    ...sliceAlongRoads(roads, AT.soldo, AT["blanko-battlefield"]), AT["blanko-battlefield"],
    ...sliceAlongRoads(roads, AT["blanko-battlefield"], AT.blanko),
  ] };

  const stopPlaceSet = new Set([...Object.keys(SETTLEMENT_LAYOUT), ...Object.keys(ESTIMATE_ZOOM)]);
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
  const approximate = new Set(sheet.scope.estimate_place_ids);

  for (const p of scopedPlaces) {
    const name = curly(p.name);
    if (p.id in ESTIMATE_ZOOM) {
      estimates[name] = { at: AT[p.id], minZoom: ESTIMATE_ZOOM[p.id] };
    } else if (p.id in SETTLEMENT_LAYOUT && visitedNames.has(name)) {
      const lay = SETTLEMENT_LAYOUT[p.id];
      settlements[name] = {
        at: AT[p.id],
        offset: lay.offset,
        ...(lay.major && !lay.minZoom ? { major: true } : {}),
        ...(lay.minZoom !== undefined ? { minZoom: lay.minZoom } : {}),
        ...(lay.kind ? { kind: lay.kind } : {}),
      };
      if (approximate.has(p.id) && !lay.minZoom) {
        estimatedRings.push({ at: AT[p.id], r: lay.ringRadius || 7.2, dot: !!lay.ringDot });
      }
    } else if (p.id in DETAIL_LAYOUT) {
      const tup = DETAIL_LAYOUT[p.id];
      details[name] = tup.length >= 4
        ? { at: AT[p.id], minZoom: tup[0], kind: tup[1], offset: tup.slice(2) }
        : [...AT[p.id], ...tup];
    } else if (p.id in SETTLEMENT_LAYOUT) {
      const lay = SETTLEMENT_LAYOUT[p.id];
      details[name] = [...AT[p.id], lay.minZoom || 1.6, "landmark"];
    }
  }

  const allStops = new Set([...Object.keys(settlements), ...Object.keys(estimates)]);
  for (const p of scopedPlaces) {
    // Keep the harbour and the inland pit as separate visits. Absorbing
    // the landing into the pit would send the boat up the footpath.
    if (!p.within_id || p.id === "the-pit-on-the-island") continue;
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
    const exp = paths[explicitKey] || paths[`${fromId}||${toId}`] ||
      (paths[`${toId}||${fromId}`]
        ? { mode: paths[`${toId}||${fromId}`].mode, via: [...paths[`${toId}||${fromId}`].via].reverse() }
        : null);
    let viaPts = null;
    let outMode = mode;
    if (exp) {
      viaPts = exp.via;
      outMode = exp.mode || mode;
    } else if (mode === "land") {
      const roadMid = sliceAlongRoads(roads, a, b);
      if (roadMid) viaPts = roadMid.length ? roadMid
        : [[round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)]];
    }
    if (!viaPts || !viaPts.length) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      viaPts = [[round((a[0] + b[0]) / 2 - dy * 0.08), round((a[1] + b[1]) / 2 + dx * 0.08)]];
    }
    const clean = G.cleanPolyline([a, ...viaPts, b], { minStep: 1.5, maxTurn: 128 }).slice(1, -1);
    return { mode: outMode, via: clean.length ? clean : [viaPts[0]] };
  };

  // Use named flight paths only for the travellers on that connection.
  // In particular, the conjunction crossing is Jahlee’s, never Horn’s.
  const AIR_OVERRIDE_IDS = new Set([
    "conn-green-blue-conjunction",
    "conn-krait-lizard-pit",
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
      const baseMode = c.mode || "land";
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
      const defaultMode = SEA_NODES.has(fp.id) || SEA_NODES.has(tp.id) ? "sea" : "land";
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

  const shift = (id, x, y) => [AT[id][0] + x, AT[id][1] + y];
  const nadiCurve = T.beside(terrainData.nadiRiver, { off: -13, from: 0.56, to: 0.96 });
  tell(say("title-shadelow"), { at: [122, 268], size: 20, kind: "polity" });
  tell(say("title-main"), { at: [684, 90], size: 23, kind: "polity" });
  tell(bluesSea, { at: shift("open-sea-off-blue", 82, 90), angle: -18, size: 19, kind: "sea" });
  tell(underseaMother, { at: AT["undersea-realm-mother"], angle: 0, size: 15, kind: "sea" });
  // Crisp unclipped river title in the open glade north of Wichote & Great River fork.
  tell(bigRiverShadelow, { at: shift("great-river-shadelow", 52, -30), angle: -5, size: 15, kind: "river" });
  tell(say("title-high-hills"), { at: shift("high-hills-camp", 88, -44), angle: 0, size: 15, kind: "range" });
  tell(say("title-snowy-hills"), { at: shift("snowy-hills-camp", 38, 34), angle: 8, size: 15, kind: "range" });
  tell(say("title-cuginos-forest"), { at: shift("cuginos-forest-village", -56, 62), angle: -10, size: 15, kind: "forest" });
  tell(highlandsHan, { at: AT["highlands-of-han"], angle: 0, size: 15, kind: "range" });
  tell(riverNadi, { at: nadiCurve[Math.floor(nadiCurve.length / 2)], along: nadiCurve, size: 15, kind: "river" });
  tell(say("title-green"), { at: [1032, 376], size: 22, kind: "polity" });
  tell(say("title-green-s-jungles"), { at: [1234, 586], angle: -7, size: 15.5, kind: "forest" });

  const refScene = group(
    G.buildReferenceScene({ say, tell, sheet, at: AT, byPlaceId }),
    ...estimatedRings.map(({ at, r, dot }) => G.vagueRing(at, r, dot)),
  );

  // Frame a journey wholly in the Whorl on the plan, ahead of the
  // encompassing region for all three crossings in the right column.
  const [x, y, w, h] = G.WHORL_BOX;
  const regions = { [say("title-whorl")]: [x - 14, y - 14, w + 28, h + 28] };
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
      // A party follows the lead route’s named passages as well as its stops.
      // Otherwise a traveller who flies over a coast can default to sailing.
      const groupName = curly(cg.label);
      for (const leg of passages) {
        if (leg.names?.includes(leadRoute.name) && !leg.names.includes(groupName)) leg.names.push(groupName);
      }
      cleanBooks[bIdx].routes.push({
        name: groupName,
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
