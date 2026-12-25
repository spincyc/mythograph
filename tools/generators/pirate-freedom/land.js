// The map of Pirate Freedom: one line from the gate near Havana to the altar in Veracruz,
// and the road of the gold that it meets four times. The Caribbean fills the sheet. A globe
// in the empty Pacific carries the line across to Spain and round South America. Seven coins
// hold the seven scenes. Facts and words come from sources/pirate-freedom by id. This file
// holds projections, the bends of sea lanes in degrees, and where things stand on the sheet.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { weigh, writeJSON: writeText } = require("../../kit/write");
const labels = require("../../../atlas/render/labels");
const { sheetWords, tagSheet } = require("../../kit/source");
const { loadPirateFreedomSheet, scopeFilter, readJSON, writeStage, resolveSheetDir, sheetBooks, sheetTours, placeTier, legNames } = require("./common");
const S = require("./land-scenes");

const { group, place, round, dist, times, ring } = K;
const { facet, pen, strokes, shadow } = P;
const ID = "pirate-freedom";
const RED = "#a3271f", PAPER = "#f8efd8", GOLD = "#e0ab2b", DARK = "#4a3110", SEA = "#cbdcd6", LAND = "#ecdcb2";

// ---- the ground ----
const main = M.flat([0, 0, 1400, 960], [-100.6, 3.85, -62.2, 29.1]);
const BALL = { at: [210, 746], r: 178 };
const globe = M.globe(BALL.at, BALL.r, { lon: -60, lat: -6 });
// The coast runs on behind the frame, with points enough that the curve keeps its corners there.
const EDGE = [-90, -90, 1580, 1140];
const beyond = ([x, y]) => x < -20 || y < -20 || x > 1420 || y > 980;
const dense = (o) => o.flatMap((a, i) => { const b = o[(i + 1) % o.length], n = beyond(a) && beyond(b) ? Math.ceil(dist(a, b) / 40) : 1; return times(n, (k) => (k ? P.lerp(a, b, k / n).map(round) : a)); });

const RIDGES = [
  [[-99.9, 24.6], [-99.2, 22.6], [-98.8, 21.2]], [[-94, 16.9], [-92.6, 16.4], [-91.4, 15.5], [-90.5, 15.15]],
  [[-88.4, 14.6], [-87.4, 14.35], [-86.6, 14.15]], [[-83.5, 9.45], [-82.6, 8.9], [-81.8, 8.65]], 
  [[-72.95, 9.2], [-72.9, 10.4]],
  [[-77.1, 20.02], [-75.9, 20.05]], [[-69.5, 18.86], [-68.95, 18.76]], [[-77.2, 18.15], [-76.5, 18.08]],
];

// ---- where the uncertain places stand, by what the book says of them ----
const SPOT = {
  "our-lady-of-bethlehem": [-81.72, 22.78], "sea-lanes-capture": [-67.6, 22.75], "marooning-beach": [-71.05, 19.86], "hispaniola-buccaneer-coast": [-71.96, 19.62], "valentins-cave": [-71.58, 19.04],
  "parlay-clearing": [-72.08, 19.5], "vanderhorsts-plantation": [-64.16, 18.5], "rosa-capture-grounds": [-69.6, 16.35], "castillo-blanco-grounds": [-75.62, 16.4], "calm-off-cow-island": [-74.6, 17.36],
  "pigeon-island-fort": [-71.55, 11.05], "honduras-coast": [-84.17, 15.97], "saint-blaise-islands": [-78.55, 9.72], "ambush-road": [-81.12, 8.55],
};
const ON_BALL = ["coruna", "callao", "strait-of-magellan", "saddle-islands", "pacific-approach-callao"];
const GLOBE_SPOT = { "saddle-islands": [-92, -0.8], "pacific-approach-callao": [-82.2, -12.4] };
// Two ports of one small island, and islets too small for the scale.
const NUDGE = { tortuga: [-2, -13], "fat-virgin-island": [4, -5], "spanish-town-vg": [3, 2], "cow-island": [0, 3], "pearl-islands": [8, 0], "rio-hato": [-6, 1], "gulf-of-saint-blaise": [2, -2], "big-cayemite": [0, -2], "bay-of-campeche-wreck": [2, 2] };

// Islands too small for the coast at this scale, each about its spot, a little larger than life.
const ISLES = {
  // A turtle, seen from above (p. 199).
  tortuga: [[[-15, 0.6], [-10, -2.8], [-12.6, -6.4], [-7.4, -6], [0, -8.4], [7.4, -6], [12.6, -7], [10.4, -2.8], [15, -3.2], [17.6, 0], [15, 3.4], [10.4, 3], [12.6, 7], [7.4, 6.2], [0, 8.2], [-7.4, 6.2], [-12.6, 6.6], [-10, 3.2]]], "cow-island": [[[-7, 1], [-2, -4], [6, -3], [8, 1], [1, 4]]],
  "fat-virgin-island": [[[-4, 5], [-5, -2], [0, -5], [6, -8], [8, -4], [5, 2], [4, 9], [-3, 11], [-6, 8]]],
  "pearl-islands": [[[-5, 3], [-3, -5], [4, -4], [5, 3], [0, 6]], [[8, -9], [11, -12], [14, -9], [11, -6]], [[9, 6], [12, 4], [14, 8], [10, 9]]],
  "saint-blaise-islands": [[[-1, -2], [2, -4], [4, -1], [1, 1]], [[8, 0], [11, -2], [13, 1], [10, 3]]],
};

// ---- the ways, as bends in degrees, by connection ----
// The waters that Chris sails more than once share one stroke, or lie side by side like two lanes.
const IN = [[-71.91, 21.18], [-73.01, 20.8], [-73.61, 20.57], [-74.04, 20.19], [-74.57, 19.71], [-75.07, 19.21], [-75.42, 18.71], [-75.72, 18.23], [-76.05, 17.84], [-76.46, 17.71]];
const OUT = [[-76.49, 17.44], [-76.11, 17.34], [-75.64, 17.42], [-75.2, 17.73], [-74.9, 18.18], [-74.68, 18.63], [-74.41, 19.02], [-74.02, 19.44], [-73.64, 19.84], [-73.34, 20.07]];
const CRUISE = [[-73.56, 20.22], [-73.84, 19.98], [-74.21, 19.61], [-74.6, 19.31], [-75.01, 19.17], [-75.59, 19.15], [-76.46, 19.21], [-78.5, 19.24], [-81.5, 19.28], [-83.5, 19.45], [-84.55, 19.95], [-84.93, 20.6], [-85.0, 21], [-85.22, 21.16], [-85.44, 21], [-85.48, 20.5], [-85.22, 19.9], [-84.58, 19.35], [-83.46, 18.98], [-81.4, 18.86], [-78.5, 18.84], [-76.46, 18.84], [-75.83, 18.84], [-75.34, 18.77], [-75.01, 18.61], [-74.74, 18.34], [-74.46, 18.07], [-74.08, 17.96]];
// Where the roads touch Tortuga: he lands under the turtle, and leaves by its tail or its head.
const UNDER = [-73.08, 20.16], TAIL = [-73.3, 20.35], HEAD = [-72.34, 20.36];
const HOME = [[-76.3, 16.9], [-76.72, 17.4]];
const PEARLS = [[-77.7, 17.1], [-80.6, 14.75]];
const COAST = [[-82.61, 11.31], [-81.21, 10.49], [-79.97, 10.21], [-79.26, 10.17], [-78.9, 10.07], [-78.71, 9.86]];
const UP = [[-79.23, 9.49], [-78.88, 9.61], [-78.69, 9.92], [-78.69, 10.31], [-78.95, 10.75], [-79.95, 11.55], [-81.2, 12.75], [-82, 14.2], [-82.64, 15.49], [-83.95, 16.57], [-85.19, 17.78], [-85.95, 19.3], [-85.95, 21.2], [-86.6, 22.2], [-88.5, 22.42], [-90.6, 21.68], [-92.5, 20.2]];
const DOWN = [[-93, 19.2], [-92.65, 19.4], [-91.5, 20.45], [-89.6, 21.65], [-87.5, 21.95], [-86.45, 21.3], [-86.35, 19.6], [-85.85, 17.95], [-85.05, 16.81]];
const AWAY = [[-83.18, 15.23], [-82.66, 14.21], [-82.45, 13], [-81.9, 12.05]];
const EAST = [[-80.6, 11.65], [-78.6, 11.6], [-75.6, 12], [-73.2, 12.85]];
const ROUND = [[-70.4, 20.26], [-69.17, 20.39], [-68.04, 20.05], [-67.41, 19.26], [-67.52, 18.36], [-68.56, 17.86]];
const OVERLAND = [[-79.18, 9.4], [-78.55, 9.31], [-77.95, 9.07], [-77.67, 8.68]];

const VIA = {
  "conn-havana-to-veracruz": [[-83.4, 23.6], [-86, 23.35], [-90, 22.55], [-93.4, 20.95], [-95.2, 19.95]],
  "conn-veracruz-to-caribbean-sea-lanes-capture": [[-94.2, 21.1], [-90.5, 23.3], [-86, 24.4], [-82.4, 23.98], [-80.1, 23.9], [-77.6, 22.6], [-74.6, 21.4], [-71, 21.7]],
  "conn-caribbean-sea-lanes-capture-to-port-royal": [[-70.4, 21.7], ...IN],
  "conn-port-royal-to-tortuga": [...OUT, UNDER],
  "conn-tortuga-to-marooning-beach": [HEAD, [-71.9, 20.2]],
  "conn-marooning-beach-to-valentins-cave": [[-71.15, 19.45]],
  "conn-tortuga-to-hispaniola-buccaneer-coast": [[-72.35, 20.05]],
  "conn-tortuga-to-valentin-s-cave": [[-72.2, 20.1], [-71.75, 19.75]],
  "conn-parlay-clearing-to-san-domingo": [HEAD, [-71.9, 20.2], [-71.14, 20.06], ...ROUND],
  "conn-san-domingo-to-fat-virgin-island": [[-69.2, 17.6], [-67.5, 17.45], [-65.6, 17.7]],
  "conn-spanish-town-virgin-gorda-to-rosa-capture-grounds": [[-65.4, 17.15], [-67.4, 16.55]],
  "conn-rosa-capture-grounds-to-castillo-blanco-grounds": [[-72.4, 15.95]],
  "conn-castillo-blanco-grounds-to-port-royal": HOME,
  "conn-port-royal-to-big-cayemite": [[-76.5, 17.62]],
  "conn-castillo-blanco-grounds-to-big-cayemite": [[-75.3, 18.35], [-74.55, 18.75]],
  "conn-big-cayemite-to-tortuga": [[-73.3, 19], [-73.55, 19.75]],
  "conn-valentins-cave-to-cow-island": [[-72.2, 19.9], TAIL, ...CRUISE],
  "conn-cow-island-to-calm-off-cow-island": [], "conn-calm-off-cow-island-to-port-royal": [[-75.34, 17.02], ...HOME],
  "conn-santa-maria-to-long-bay": [[-76.35, 17.7], [-76.05, 17.85]],
  "conn-long-bay-to-pearl-islands": [[-76.35, 17.55], ...PEARLS],
  "conn-port-royal-to-pearl-islands": PEARLS,
  "conn-pearl-islands-to-gulf-of-saint-blaise": COAST,
  "conn-gulf-of-saint-blaise-to-portobelo": [[-79.15, 9.7]],
  "conn-portobelo-to-santa-maria": OVERLAND,
  "conn-pearl-islands-to-portobelo": [[-79.15, 9.7]],
  "conn-gulf-of-saint-blaise-to-saint-blaise-islands": [],
  "conn-saint-blaise-islands-to-gulf-of-campeche": UP,
  "conn-gulf-of-campeche-to-honduras-coast": DOWN,
  "conn-honduras-coast-to-gulf-of-venezuela": [...AWAY, ...EAST, [-71.75, 12.75], [-71.15, 12.05]],
  "conn-santa-maria-to-maracaibo": [[-71.75, 11.15]],
  "conn-gibraltar-to-port-royal": [[-71.45, 9.9], [-71.6, 10.6], [-71.45, 11.05]],
  "conn-pigeon-island-fort-to-gibraltar": [[-71.35, 10.3], [-71.4, 9.7]],
  "conn-curacao-to-pigeon-island-fort": [[-69.9, 12.55], [-71.05, 12.1]],
  "conn-pigeon-island-fort-to-maracaibo": [], "conn-curacao-to-maracaibo": [[-69.9, 12.55], [-71.05, 12.1], [-71.5, 11.1]],
  "conn-maracaibo-to-port-royal": [[-71.45, 11.2], [-71.15, 12.05], [-71.5, 12.95], [-73.2, 14.5], [-74.9, 15.75], [-75.9, 16.6], ...HOME],
  "conn-rio-hato-to-ambush-road": [], "conn-rio-hato-to-puntarenas": [[-81.1, 8.42], [-82.8, 8.72], [-83.7, 9.35], [-84.4, 9.75]],
  "conn-puntarenas-to-managua": [[-85.35, 10.55], [-85.9, 11.35]],
  "conn-managua-to-mexico-city": [[-87.2, 13.25], [-89, 13.95], [-91, 14.9], [-93, 16.15], [-95, 16.8], [-96.8, 17.4], [-97.9, 18.7]],
  "conn-mexico-city-to-veracruz": [[-98, 19.75], [-97, 19.6]],
  "conn-veracruz-to-bay-of-campeche-shipwreck": [[-95.1, 19.45]],
  "conn-havana-to-our-lady-of-bethlehem": [],
  // the others
  "conn-san-domingo-to-spanish-town-vg": [[-69.2, 17.6], [-67.5, 17.45], [-65.6, 17.7]],
  "conn-spanish-town-vg-to-castillo-blanco-grounds": [[-65.4, 17.15], [-67.4, 16.55], [-69.6, 16.35], [-72.4, 15.95]],
  "conn-pearl-islands-on-to-portobelo": [[-82.4, 11], [-80.8, 10.2], [-80, 9.85]],
  "conn-santa-maria-to-gulf-of-saint-blaise": [[-78.3, 8.8]],
  "conn-saint-blaise-islands-to-honduras-coast": [[-80.2, 10.8], [-82, 12.4], [-82.9, 14.8]],
  "conn-gulf-of-saint-blaise-to-honduras-coast": [[-80.2, 10.8], [-82, 12.4], [-82.9, 14.8]],
  "conn-honduras-coast-to-pigeon-island-fort": [[-82.4, 15.2], [-81.2, 13], [-78.6, 11.95], [-75.6, 12.05], [-73, 12.95], [-71.4, 12.72], [-70.95, 12.1]],
  "conn-honduras-coast-to-curacao": [[-82.4, 15.2], [-81.2, 13], [-78.6, 11.95], [-75.6, 12.05], [-72.6, 12.85], [-70, 12.75]],
  "conn-marooning-beach-to-rosa-capture-grounds": [[-70.6, 20.2], [-69.6, 20.05], [-68.15, 19], [-68.1, 17.6]],
  "conn-rosa-capture-grounds-to-pearl-islands": [[-72.4, 16], [-75.6, 16.1], [-77.3, 15.85], [-79.3, 14.9], [-81.9, 13.35]],
  "conn-rosa-capture-grounds-to-cow-island": [[-71.6, 16.7]], "conn-cow-island-on-to-pearl-islands": [[-74.8, 17], [-76.9, 16.1], [-79.3, 14.9], [-81.9, 13.35]],
  "conn-pearl-islands-to-santa-maria": OVERLAND,
  "conn-santa-maria-to-honduras-coast": [...OVERLAND.toReversed(), [-79.6, 9.75], [-80.2, 10.8], [-82, 12.4], [-82.9, 14.8]],
  "conn-valentin-s-cave-to-cow-island": [[-73.35, 19.75], [-73.3, 20.05]], "conn-cow-island-to-gulf-of-saint-blaise": [[-74.55, 18.75], [-75.3, 18.35], [-76.1, 17.7]],
};
const OFF_GLOBE = {
  "conn-strait-of-magellan-to-saddle-islands": [[-76, -51], [-80, -42], [-80, -25], [-88, -8]],
  "conn-saddle-islands-to-pacific-approach-callao": [[-88, -7]],
};

// The line on the plate, in ten passages. A stroke runs through places and bends and stands for
// the ways it names. n: where along it a number is set, go: where an arrow is, or [where, how large],
// from, on: the bend before its first and after its last, so that two strokes join without a corner, deck: 1 where it crosses over the others, -1 where it runs under them.
const WIDE = 5;
const ROAD = [
  { ids: ["conn-havana-to-our-lady-of-bethlehem"], through: ["our-lady-of-bethlehem", "havana"] },
  { ids: ["conn-havana-to-veracruz"], through: ["havana", ...VIA["conn-havana-to-veracruz"], "veracruz"], n: [[1, 0.2]], go: [0.58] },
  { ids: ["conn-veracruz-to-coruna"], through: ["veracruz", [-95.2, 20.7], [-92, 22.9], [-87, 24.35], [-82.4, 23.98], [-80.35, 24.4], [-79.6, 25.8], [-78.5, 27.7], [-76.4, 29.7]], n: [[2, 0.12]], go: [0.5] },
  { ids: ["conn-coruna-to-sea-lanes-capture", "conn-caribbean-sea-lanes-capture-to-port-royal"], through: [[-61.4, 23.35], [-64.6, 23.15], "sea-lanes-capture", [-70.4, 21.7], ...IN, "port-royal"], deck: 2, n: [[3, 0.1], [3, 0.6], [3, 0.905]], go: [0.42] },
  { ids: ["conn-port-royal-to-tortuga", "conn-port-royal-to-big-cayemite", "conn-castillo-blanco-grounds-to-big-cayemite", "conn-big-cayemite-to-tortuga"], through: ["port-royal", ...OUT, UNDER], n: [[4, 0.27], [6, 0.385]], go: [[0.76, 0.78]] },
  { ids: ["conn-tortuga-to-marooning-beach", "conn-parlay-clearing-to-san-domingo"], through: [HEAD, [-71.9, 20.2], [-71.14, 20.06], ...ROUND, "san-domingo"], n: [[5, 0.51]], go: [0.62] },
  { ids: ["conn-san-domingo-to-fat-virgin-island"], through: ["san-domingo", ...VIA["conn-san-domingo-to-fat-virgin-island"], "fat-virgin-island"], go: [0.5] },
  { ids: ["conn-spanish-town-virgin-gorda-to-rosa-capture-grounds", "conn-rosa-capture-grounds-to-castillo-blanco-grounds", "conn-castillo-blanco-grounds-to-port-royal"], through: ["spanish-town-vg", [-65.4, 17.15], [-67.4, 16.55], "rosa-capture-grounds", [-72.4, 15.95], "castillo-blanco-grounds", ...HOME, "port-royal"], n: [[5, 0.52]], go: [0.17, 0.7] },
  { ids: ["conn-valentins-cave-to-cow-island"], through: [TAIL, ...CRUISE, "cow-island"], deck: 1, n: [[6, 0.125]], go: [[0.045, 0.78], 0.3, 0.67] },
  { ids: ["conn-cow-island-to-calm-off-cow-island", "conn-calm-off-cow-island-to-port-royal"], on: HOME[1], through: ["cow-island", "calm-off-cow-island", [-75.34, 17.02], [-75.83, 16.88], HOME[0]], n: [[6, 0.655]] },
  { ids: ["conn-port-royal-to-pearl-islands", "conn-santa-maria-to-long-bay", "conn-long-bay-to-pearl-islands"], through: ["port-royal", ...PEARLS, "pearl-islands"], deck: -1, n: [[7, 0.18], [9, 0.24]], go: [0.55] },
  { ids: ["conn-pearl-islands-to-gulf-of-saint-blaise"], on: UP[1], through: ["pearl-islands", ...COAST], deck: 1, n: [[7, 0.2]], go: [0.55] },
  { ids: ["conn-portobelo-to-santa-maria"], through: ["portobelo", ...OVERLAND, "santa-maria"], deck: 1 },
  { ids: ["conn-gulf-of-saint-blaise-to-portobelo", "conn-pearl-islands-to-portobelo", "conn-gulf-of-saint-blaise-to-saint-blaise-islands", "conn-saint-blaise-islands-to-gulf-of-campeche", "conn-gulf-of-campeche-to-honduras-coast"], through: ["portobelo", ...UP, "gulf-of-campeche", ...DOWN, "honduras-coast"], on: AWAY[0], deck: 1, n: [[8, 0.125], [8, 0.765]], go: [0.225, 0.4, 0.905] },
  { ids: ["conn-honduras-coast-to-gulf-of-venezuela", "conn-santa-maria-to-maracaibo"], from: DOWN.at(-1), through: ["honduras-coast", ...AWAY, ...EAST, [-71.75, 12.75], [-71.15, 12.05], [-71.45, 11.2], "maracaibo"], n: [[8, 0.12], [8, 0.47], [9, 0.503]], go: [0.7] },
  { ids: ["conn-pearl-islands-to-strait-of-magellan"], through: ["pearl-islands", [-82.3, 11.95], ...EAST, [-70.4, 13.05], [-61.4, 12.6]], n: [[9, 0.045]], go: [0.75] },
  { ids: ["conn-maracaibo-to-port-royal"], on: [-75.9, 16.6], through: [[-71.45, 11.2], [-71.15, 12.05], [-71.5, 12.95], [-73.2, 14.5], [-74.9, 15.75]], deck: 1, n: [[8, 0.58]], go: [0.9] },
  { ids: ["conn-maracaibo-to-port-royal"], from: [-73.2, 14.5], on: HOME[1], through: [[-74.9, 15.75], [-75.9, 16.6], HOME[0]] },
  { ids: ["conn-pacific-approach-saddle-islands-callao-to-rio-hato"], through: [[-80.75, 3.2], [-80.3, 5], [-79.35, 7], [-79.2, 7.8], [-79.55, 8.28], "rio-hato"], n: [[9, 0.3]], go: [0.5] },
  { ids: ["conn-rio-hato-to-puntarenas", "conn-puntarenas-to-managua", "conn-managua-to-mexico-city"], through: ["rio-hato", ...VIA["conn-rio-hato-to-puntarenas"], "puntarenas", ...VIA["conn-puntarenas-to-managua"], "managua", ...VIA["conn-managua-to-mexico-city"], "mexico-city"], n: [[10, 0.13]], go: [0.34, 0.66] },
  { ids: ["conn-mexico-city-to-veracruz"], through: ["mexico-city", ...VIA["conn-mexico-city-to-veracruz"], "veracruz"], go: [0.62] },
];
// His errands along one shore, and what comes after the altar. They open with his journey.
const ERRANDS = [
  "conn-marooning-beach-to-valentins-cave", "conn-hispaniola-buccaneer-coast-to-valentin-s-cave", "conn-tortuga-to-hispaniola-buccaneer-coast", "conn-tortuga-to-valentin-s-cave", "conn-hispaniola-buccaneer-coast-to-parlay-clearing", "conn-port-royal-to-hispaniola-buccaneer-coast",
  "conn-fat-virgin-island-to-vanderhorsts-plantation", "conn-vanderhorst-s-plantation-to-spanish-town-virgin-gorda", "conn-gibraltar-to-port-royal", "conn-pigeon-island-fort-to-gibraltar", "conn-curacao-to-pigeon-island-fort", "conn-pigeon-island-fort-to-maracaibo",
  "conn-rio-hato-to-ambush-road", "conn-veracruz-to-bay-of-campeche-shipwreck", "conn-bay-of-campeche-wreck-to-miami",
];
// On the globe.
const ROUND_THE_WORLD = [
  { ids: ["conn-veracruz-to-coruna"], through: [[-96.1, 19.2], [-88, 24.5], [-80, 25], [-72, 34], [-45, 41], [-25, 41.8], [-9, 43.3]], n: [[2, 0.55]], go: [0.32, 0.8] },
  { ids: ["conn-coruna-to-sea-lanes-capture"], through: [[-9, 43.2], [-22, 32], [-45, 25], [-67, 22.8], [-74, 20], [-76.8, 17.9]], n: [[3, 0.3]], go: [0.5] },
  { ids: ["conn-pearl-islands-to-strait-of-magellan"], through: [[-76.8, 17.9], [-83.4, 12.4], [-75, 12.5], [-60, 13], [-45, 4], [-32, -6], [-35, -20], [-48, -36], [-63, -50], [-68.5, -52.6], [-71, -53.6]], n: [[9, 0.53]], go: [0.34, 0.74] },
  { ids: ["conn-strait-of-magellan-to-saddle-islands", "conn-saddle-islands-to-pacific-approach-callao", "conn-pacific-approach-saddle-islands-callao-to-rio-hato"], through: [[-71, -53.6], [-76, -51.5], [-80, -42], [-81, -25], [-89.5, -9], [-93.5, -2.5], [-92.4, 0.6], [-90, -0.4], [-86.5, -8], [-82.2, -12.4], [-85.8, -4], [-83, 4], [-80.2, 8.3], [-84.8, 10.2], [-92, 15.6], [-96.1, 19.2]], go: [0.3] },
];
// The other journeys have colours of their own, so that they can be told from his.
const TINT = { chris: RED, ignacio: "#6b4a1f", novia: "#1d5a8a", burt: "#2f2a26", lesage: "#6a3a78", azuka: "#1f6f55" };
// The tour of what really happened keeps to his waters and to his road over land.
const TRUE = { id: "pf-true-stories", tint: "#0c6672", ways: [
  ["tortuga", UNDER, ...OUT.toReversed().slice(0, -2), [-75.9, 16.9], ...PEARLS, ...COAST, [-79.15, 9.7], "portobelo"],
  ["portobelo", ...OVERLAND, "santa-maria"],
  ["santa-maria", ...OVERLAND.toReversed(), [-79.6, 9.75], [-80.15, 10.7], [-79.75, 11.4], ...EAST.slice(1), [-71.75, 12.75], [-71.15, 12.05], "gulf-of-venezuela"],
  ["gulf-of-venezuela", "pigeon-island-fort"],
] };
// The gold: solid where the book has it moving, dotted on the road it was bound for.
const GOLD_WAY = [
  { id: "conn-gold-callao-to-panama-city", main: [[-78.8, 3.2], [-78.84, 5.6], [-78.9, 7.6], [-79.15, 8.4], [-79.5, 8.93]], ball: [[-77.12, -12.06], [-80, -8.5], [-82.2, -4], [-80.2, 1.5], [-79.5, 8.6]] },
  { id: "conn-gold-panama-city-to-portobelo", main: [[-79.5, 9.02], [-79.72, 9.5]] },
  { id: "conn-cow-island-to-santa-maria", main: [[-77.71, 8.11], [-78.35, 8.62], [-79, 8.86], [-79.45, 8.96]] },
  { id: "conn-gold-panama-city-to-rio-hato", main: [[-79.58, 8.95], [-79.95, 8.62], [-80.3, 8.5], [-80.72, 8.62], [-81.12, 8.6]] },
];
const GOLD_ON = { ids: ["conn-gold-rio-hato-to-mexico-city", "conn-mexico-city-to-veracruz"], off: 9 };


// ---- the furniture of the sheet ----
const COINS = {
  gate: { at: [750, 306], to: "our-lady-of-bethlehem", words: [641, 318], wrap: 17, of: ["Chris", "Brother Ignacio"] },
  marooned: { at: [1110, 205], to: "marooning-beach", words: [1262, 178], wrap: 25, of: ["Chris", "Capt. Burt"] },
  burt: { at: [1150, 556], to: "rosa-capture-grounds", words: [1284, 550], wrap: 20, of: ["Chris", "Capt. Burt"] },
  "white-ship": { at: [908, 578], to: "calm-off-cow-island", words: [792, 596], wrap: 15, scene: "whiteShip", of: ["Chris", "Novia"] },
  "santa-maria": { at: [1018, 838], to: "santa-maria", words: [901, 860], wrap: 16, scene: "mules", of: ["Chris", "Novia", "Capt. Burt", "Azuka", "What really happened here"] },
  "rio-hato": { at: [596, 868], to: "ambush-road", words: [484, 868], wrap: 16, scene: "camp", of: ["Chris", "Capt. Burt", "Lesage"] },
  altar: { at: [173, 244], to: "veracruz", words: [206, 152], wrap: 24, of: ["Chris", "Novia"] },
};
const TITLE = { box: [1036, 34, 312, 112] }, KEY = { box: [1092, 746, 256, 176] };
const TITLES = {
  "gulf-of-mexico": [400, 112, -4, 19], "atlantic-ocean": [1282, 306, 0, 17], "caribbean-sea": [712, 494, 0, 17], "pacific-ocean": [472, 744, 0, 17], cuba: [806, 279, 22, 15], hispaniola: [1072, 379, 3, 15],
  jamaica: [764, 412, 0, 15], yucatan: [440, 330, 0, 15], "new-spain": [104, 458, 14, 15], darien: [924, 772, 0, 15],
};
const NAMES = {
  havana: [11, -4], veracruz: [10, 4], "port-royal": [-14, 9], tortuga: [19, -4], "san-domingo": [-10, 0], "cow-island": [8, 17], "long-bay": [-9, -9], "morant-point": [8, 4], "fat-virgin-island": [0, -15], "spanish-town-vg": [-12, 16], "big-cayemite": [8, 12],
  "pearl-islands": [-12, 4], "gulf-of-saint-blaise": [14, -12], portobelo: [-12, -8], "santa-maria": [16, 1], "panama-city": [-10, 1], curacao: [8, 15], maracaibo: [-12, 6], gibraltar: [9, 4], "rio-hato": [0, 20], puntarenas: [9, 4], managua: [12, 2], "mexico-city": [4, -17], miami: [-12, 0],
  coruna: [-10, -10], callao: [9, 5], "saddle-islands": [-8, -10], "strait-of-magellan": [0, 22], "gulf-of-gonave": [0, -4],
};
// What the line only passes is named when the map is seen from closer by. The rest is set large.
const LATER = { "long-bay": 5, "morant-point": 5, "spanish-town-vg": 3, "big-cayemite": 5, miami: 1.6, gibraltar: 1.6, curacao: 1.6, managua: 1.6, puntarenas: 1.6, "gulf-of-saint-blaise": 1.8, "hispaniola-buccaneer-coast": 6, "parlay-clearing": 6, "gulf-of-gonave": 5 };

// Where the small names of the vague places stand when the map is seen from close by.
const CLOSE = {
  "our-lady-of-bethlehem": [14, 3], "sea-lanes-capture": [4, 30], "marooning-beach": [13, 3], "valentins-cave": [0, 21],
  "calm-off-cow-island": [24, 12], "castillo-blanco-grounds": [35, -9], "rosa-capture-grounds": [0, -24], "ambush-road": [0, -20], "saint-blaise-islands": [13, -26],
};

// ---- lines ----
// The hand's own curve through the bends of a road: it neither overshoots nor breaks where they lie close.
function flow(bends, { from, on, step = 2 } = {}) {
  const p = [from || P.lerp(bends[1], bends[0], 2), ...bends, on || P.lerp(bends.at(-2), bends.at(-1), 2)], out = [];
  for (let i = 1; i < p.length - 2; i++) {
    const q = p.slice(i - 1, i + 3), t = [0]; for (let k = 1; k < 4; k++) t.push(t[k - 1] + Math.sqrt(dist(q[k - 1], q[k])));
    const mix = (a, b, ta, tb, at) => P.lerp(a, b, (at - ta) / (tb - ta)), n = Math.max(2, Math.ceil(dist(q[1], q[2]) / step));
    for (let k = 0; k < n; k++) {
      const at = t[1] + ((t[2] - t[1]) * k) / n, a = mix(q[0], q[1], t[0], t[1], at), b = mix(q[1], q[2], t[1], t[2], at), c = mix(q[2], q[3], t[2], t[3], at);
      out.push(mix(mix(a, b, t[0], t[2], at), mix(b, c, t[1], t[3], at), t[1], t[2], at));
    }
  }
  return [...out, bends.at(-1)];
}
// A band along such a curve. It keeps a point wherever the way has turned by so much, and the outline is drawn soft.
// Where another stroke takes the way up, a point close to that end holds its direction.
function band(line, wide, { from, on } = {}, turn = 20, reach = 60) {
  const way = (i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, kept = [0];
  let bent = 0, gone = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const d = way(i) - way(i - 1); bent += Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); gone += dist(line[i - 1], line[i]);
    if (bent > K.rad(turn) || gone > reach || (from && i === 3) || (on && i === line.length - 4)) { kept.push(i); bent = gone = 0; }
  }
  if (!on && gone < 4 && kept.length > 1) kept.pop();
  const side = (w) => [...kept, line.length - 1].map((i) => [line[i][0] - Math.sin(way(i)) * w, line[i][1] + Math.cos(way(i)) * w]);
  return [...side(-wide / 2), ...side(wide / 2).reverse()];
}
const soft = (points, p = main, step = 9) => M.simplify(K.smooth(points.map((q) => p.at(...q)), step), 0.3);
const lengthOf = (line) => line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0);
const disc = ([x, y], r, tint) => facet(ring(x, y, r, r, 10), tint);
// One stroke of red, and the bed of paper that parts it from what it crosses.
const bed = (line, wide = WIDE, ends) => facet(band(line, wide + 3.4, ends), PAPER), red = (line, wide = WIDE, ends) => facet(band(line, wide, ends), RED);
// Where a road crosses over another, its bed swells, so that the lower one is seen to pass under it.
const crossings = (over, under) => over.flatMap((b, i) => { const a = over[i - 1]; return a ? under.flatMap((d, j) => { const c = under[j - 1]; if (!c) return []; const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0 ? [i] : []; }) : []; });
const bridge = (line, i) => { const on = [-7, -3, 3, 7].map((k) => line[Math.max(0, Math.min(line.length - 1, i + k))]); return facet(P.limb(on, [WIDE + 3, WIDE + 6.6, WIDE + 6.6, WIDE + 3]), PAPER); };
const stroke = (line, wide) => group(bed(line, wide), red(line, wide));
// The numbers of the ten passages, drawn as the sign painter would.
const DIGITS = {
  0: [[0, -4], [2.3, -2], [2.3, 2], [0, 4], [-2.3, 2], [-2.3, -2], [0, -4]], 1: [[-1.7, -2.3], [0.5, -4], [0.5, 4]], 2: [[-2.3, -2.2], [-1.5, -3.7], [0.4, -4], [2.1, -2.7], [1.5, -0.5], [-2.4, 4], [2.6, 4]],
  3: [[-2.1, -3.3], [0, -4], [1.9, -2.6], [1.3, -0.7], [-0.5, -0.3], [1.8, 0.4], [2.2, 2.4], [0.4, 4], [-2.3, 3]], 4: [[1.3, 4], [1.3, -4], [-2.7, 1.7], [2.9, 1.7]], 5: [[2.2, -4], [-1.6, -4], [-2, -0.5], [0.4, -1], [2.2, 0.4], [2.2, 2.4], [0.6, 4], [-2.3, 3.3]],
  6: [[1.9, -3.8], [-0.8, -2.5], [-2.3, 0.8], [-1.6, 3.3], [0.2, 4], [2, 3], [2.2, 1.1], [0.8, -0.4], [-1.1, 0], [-2.2, 1.5]], 7: [[-2.5, -4], [2.4, -4], [-0.7, 4]],
  8: [[1.9, -3.3], [0, -4.1], [-1.8, -2.9], [-1.2, -1], [1.4, 0.6], [2.3, 2.3], [0.4, 4.1], [-2, 3.2], [-2, 1.4], [0.6, -0.6], [1.9, -2.2], [1.9, -3.3]], 9: [[-1.9, 3.8], [0.8, 2.5], [2.3, -0.8], [1.6, -3.3], [-0.2, -4], [-2, -3], [-2.2, -1.1], [-0.8, 0.4], [1.1, 0], [2.2, -1.5]],
};
const SHARP = "147";
const number = (n, [x, y], k = 1) => group(disc([x, y], 9.6 * k, PAPER), disc([x, y], 8.2 * k, RED), [...String(n)].map((d, i, all) => { const wide = all.length > 1 ? 0.8 : 1, dx = (i - (all.length - 1) / 2) * 5 * k; return pen(DIGITS[d].map(([a, b]) => [x + dx + a * k * wide * 1.06, y + b * k * 1.06]), 1.5 * k, { tint: PAPER, press: [1, 1], curved: !SHARP.includes(d) }); }));
const head = (line, t, k = 1) => { const { at: [x, y], dir: [u, v] } = P.along(line, t), on = (d, s) => [x + u * d * k - v * s * k, y + v * d * k + u * s * k]; return [facet([on(10, 0), on(-7, 8.4), on(-3.6, 0), on(-7, -8.4)], PAPER, false), facet([on(7.6, 0), on(-5, 6.2), on(-2.4, 0), on(-5, -6.2)], RED, false)]; };
// A road of small gold bars. dots leaves the bars out where the gold never came.
function bars(line, { dots = false, k = 1 } = {}) {
  const total = lengthOf(line), n = Math.max(1, Math.round(total / ((dots ? 16 : 11.5) * k)));
  if (dots) { const at = times(n, (i) => P.along(line, (i + 0.5) / n).at); return [facet(P.joined(at.map((p) => ring(...p, 3.2, 3.2, 7))), DARK, false), facet(P.joined(at.map((p) => ring(...p, 2.1, 2.1, 7))), GOLD, false)]; }
  const rows = times(n, (i) => [P.along(line, (i + 0.1) / n).at, P.along(line, (i + 0.9) / n).at]), row = (inset, wide) => P.joined(rows.map(([a, b]) => K.ribbon([P.lerp(a, b, inset), P.lerp(a, b, 1 - inset)], wide * k)));
  return [facet(K.ribbon(line, 11 * k), PAPER, false), facet(row(0, 7.6), DARK, false), facet(row(0.13, 5), GOLD, false), facet(row(0.24, 1.4), "#f9e08a", false)];
}
// Where Chris comes close to the gold: a ring struck like a coin.
const knot = (at, r = 8.5) => [disc(at, r + 3.2, DARK), disc(at, r + 1.9, GOLD), disc(at, r - 2, DARK), disc(at, r - 3.2, PAPER)];
// A place that the book only hints at: a broken ring.
const vague = ([x, y], r = 8) => facet(P.joined(times(8, (i) => { const on = (q, a) => [x + q * Math.cos(K.rad(i * 45 + a)), y + q * Math.sin(K.rad(i * 45 + a))]; return [on(r + 0.7, 6), on(r + 0.8, 21), on(r + 0.7, 36), on(r - 0.7, 36), on(r - 0.6, 21), on(r - 0.7, 6)]; })), "#5a3a22", false);

/** The globe in its silver ring, without the line and the gold. */
function ball(coast) {
  const [x, y] = BALL.at, r = BALL.r, disc = (q, tint) => facet(ring(x, y, q, q, 20), tint);
  const wires = [...times(12, (i) => times(37, (j) => [-180 + i * 30, -90 + j * 5])), ...times(5, (i) => times(73, (j) => [-180 + j * 5, -60 + i * 30]))];
  return [
    shadow(ring(x + 5, y + 7, r + 12, r + 12, 20)), disc(r + 13, S.INK), disc(r + 11.4, S.SILVER),
    strokes(times(36, (i) => { const a = (i * Math.PI) / 18, on = (q) => [x + q * Math.cos(a), y + q * Math.sin(a)]; return [on(r + 11), on(r + (i % 3 ? 6 : 2))]; }), 1.4), disc(r + 1.6, S.INK), disc(r, SEA),
    M.streams(globe, wires, { box: [0, 0, 1400, 960] }).map((l) => pen(M.simplify(l, 0.4), 0.6, { tint: "#8fa9a6", press: [1, 1], curved: false })),
    M.shores(globe, coast, { smallest: 14 }).map((o) => K.shape(M.simplify([...o, o[0]], 0.7).slice(0, -1), "interior", LAND)),
    shadow([...K.arc(x, y, r, r, -47, 127, 24), ...K.arc(x - r * 0.09, y - r * 0.08, r, r, 133, -53, 24)], false),
  ];
}

/** What a visit's stop is on this sheet: its place, the house or town around it, or the waters where a ship lay. */
function stopOf(g, stops, visit) {
  const up = (id) => { for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) if (stops.has(p.id)) return p; };
  const scene = g.byId.scenes.get(visit.scene_id);
  return [visit.place_id, scene?.place_id, ...(scene?.place_ids || [])].reduce((found, id) => found || (id && up(id)), undefined);
}

function buildLandMap(outBase) {
  const dir = resolveSheetDir(ID, outBase), { group: g, sheet, buildSourceIndex } = loadPirateFreedomSheet(ID), { say } = sheetWords(g, ID);
  const traced = readJSON(path.join(__dirname, "land-coast.json"));
  const scoped = scopeFilter(g.geography.places, sheet.scope.place_ids), byId = new Map(scoped.map((p) => [p.id, p])), tier = (id) => placeTier(sheet, id);

  // Places.
  const onBall = (id) => ON_BALL.includes(id), spot = {};
  for (const p of scoped) {
    const deg = SPOT[p.id] || GLOBE_SPOT[p.id] || (p.real_geo && [p.real_geo.lon, p.real_geo.lat]), move = NUDGE[p.id] || [0, 0];
    if (!deg) { if (tier(p.id) !== "title") throw Error(`${ID}: nothing says where ${p.id} stands`); continue; }
    const at = (onBall(p.id) ? globe : main).at(...deg);
    spot[p.id] = [round(at[0] + move[0]), round(at[1] + move[1])];
  }
  const settlements = {}, estimates = {}, details = {}, titles = {}, tell = (text, spec) => { if (titles[text]) throw Error(`${ID}: "${text}" would stand twice`); titles[text] = spec; };
  for (const p of scoped) {
    // A gulf or a strait is a name on the water and has no sign.
    if (tier(p.id) === "settlement") settlements[p.name] = { at: spot[p.id], offset: NAMES[p.id], ...(LATER[p.id] ? { minZoom: LATER[p.id] } : { major: true }), kind: onBall(p.id) || p.kind === "pass" ? "illustrated" : ["capital", "city", "village", "port"].includes(p.kind) ? p.kind : LATER[p.id] ? "town" : "port" };
    else if (tier(p.id) === "estimate") { estimates[p.name] = LATER[p.id] ? { at: spot[p.id], minZoom: LATER[p.id] } : spot[p.id]; if (CLOSE[p.id]) details[p.name] = { at: spot[p.id], minZoom: 2.15, kind: "landmark", offset: CLOSE[p.id] }; }
    else { const [x, y, angle, size] = TITLES[p.id]; tell(p.name, { at: [x, y], angle, size, kind: { sea: "sea", pass: "sea" }[p.kind] || "polity" }); }
  }

  // The legs of all journeys, and the bends each takes.
  const stops = new Set(scoped.filter((p) => tier(p.id) !== "title").map((p) => p.id)), books = sheetBooks(g, ID), ways = scopeFilter(g.geography.connections, sheet.scope.connection_ids), wayOf = new Map(ways.map((c) => [c.id, c]));
  const bookSrc = buildSourceIndex([], { autoAdd: true }), used = new Set(), his = new Set(), missing = [];
  const routes = books[0].routes.map((rt) => {
    const visits = rt.visits.flatMap((v) => { const at = stopOf(g, stops, v); return at ? [{ at: at.id, id: v.id, place: at.name, label: v.label, locator: v.locator, note: v.note, refs: bookSrc.refs(v.refs), ...(v.links && { links: v.links }) }] : []; });
    visits.slice(1).forEach((v, i) => {
      const a = visits[i].at, b = v.at;
      if (a === b) return;
      const fit = ways.filter((c) => (c.from_id === a && c.to_id === b) || (!c.directed && c.from_id === b && c.to_id === a)), own = fit.filter((c) => c.traveler_ids?.some((id) => rt.traveler_ids.includes(id))), way = own[0] || fit.find((c) => !c.traveler_ids);
      if (!way) missing.push(`${rt.name}: ${a} to ${b}`); else { used.add(way.id); if (rt.traveler_ids[0] === "chris") his.add(way.id); }
    });
    return { name: rt.name, ...(rt.major && { major: true }), ...(TINT[rt.traveler_ids[0]] && { tint: TINT[rt.traveler_ids[0]] }), ...(rt.time && { time: rt.time }), note: rt.note, stops: visits.map((v) => v.place), refs: [...new Set(visits.flatMap((v) => v.refs))], visits: visits.map(({ at, ...v }) => v) };
  });
  if (missing.length) throw Error(`${ID}: no connection for ${missing.join("; ")}`);
  const passages = ways.filter((c) => used.has(c.id)).map((c) => {
    const apart = onBall(c.from_id) !== onBall(c.to_id), why = c.break || (apart && c.note), proj = onBall(c.from_id) ? globe : main, bends = (OFF_GLOBE[c.id] || VIA[c.id] || []).map((q) => proj.at(...q));
    if (apart && !why) throw Error(`${ID}: ${c.id} leaves the map and has no note`);
    return { from: c.from, to: c.to, ...(!why && c.mode && { mode: c.mode }), ...(c.directed && { directed: true }), ...(c.traveler_ids && { names: legNames(books, c) }), ...(why ? { break: why } : { via: bends.length ? bends : [P.lerp(spot[c.from_id], spot[c.to_id], 0.5).map(round)] }) };
  });

  // The tour, with passages of its own.
  const tour = sheetTours(g, ID).find((t) => t.id === TRUE.id), told = tour.stops.map((s, i) => { const at = i ? TRUE.ways[i - 1].at(-1) : TRUE.ways[0][0]; return { id: s.id, place: byId.get(at).name, label: s.label, locator: s.locator, note: s.note, refs: bookSrc.refs(s.refs) }; });
  routes.push({ name: tour.name, tint: TRUE.tint, note: tour.note, stops: told.map((s) => s.place), refs: [...new Set(told.flatMap((s) => s.refs))], visits: told });
  for (const [i, way] of TRUE.ways.entries()) {
    const pts = way.map((q) => spot[q] || main.at(...q));
    passages.push({ from: told[i].place, to: told[i + 1].place, directed: true, names: [tour.name], via: way.length > 2 ? pts.slice(1, -1) : [P.lerp(pts[0], pts[1], 0.5).map(round)] });
  }

  // The plate, from the ground up: globe, gold, line, coins, title, key.
  const scene = [];
  scene.push(ball(traced.globe));
  for (const w of GOLD_WAY) if (!wayOf.has(w.id)) throw Error(`${ID}: unknown way ${w.id}`);
  scene.push(bars(soft(GOLD_WAY[0].ball, globe, 6), { k: 0.72 }));
  // Each way that Chris takes is on the plate, or is an errand.
  const shown = new Set([...ROAD, ...ROUND_THE_WORLD].flatMap((r) => r.ids));
  for (const id of [...shown, ...ERRANDS]) if (!wayOf.has(id)) throw Error(`${ID}: unknown way ${id}`);
  const lost = [...his].filter((id) => !shown.has(id) && !ERRANDS.includes(id));
  if (lost.length) throw Error(`${ID}: Chris's line leaves out ${lost.join(", ")}`);
  const run = (road, p) => road.map((r) => ({ ...r, line: flow(r.through.map((q) => spot[q] || p.at(...q)), { from: r.from && p.at(...r.from), on: r.on && p.at(...r.on) }) }));
  const signs = (rows, k = 1) => [rows.map((r) => (r.go || []).map((g) => head(r.line, g[0] ?? g, k * (g[1] ?? 1)))), rows.map((r) => (r.n || []).map(([n, t]) => number(n, P.along(r.line, t).at, k === 1 ? 1 : 0.8)))];
  const road = run(ROAD, main), far = run(ROUND_THE_WORLD, globe);
  scene.push(K.belongs("Chris", far.map((r) => stroke(r.line, 3.6)), signs(far, 0.66), [...[[-96.1, 19.2], [-76.8, 17.9], [-83.4, 12.4], [-80.2, 8.3]].map((q) => globe.at(...q)), spot.coruna, spot.callao, spot["strait-of-magellan"]].map((q) => [disc(q, 3.6, PAPER), disc(q, 2.4, DARK)])));
  const ride = K.smooth([...["conn-rio-hato-to-puntarenas", "conn-puntarenas-to-managua", "conn-managua-to-mexico-city", "conn-mexico-city-to-veracruz"].flatMap((id) => { const c = wayOf.get(id); return [spot[c.from_id], ...VIA[id].map((q) => main.at(...q))]; }), spot.veracruz], 9);
  scene.push(GOLD_WAY.map((w) => bars(soft(w.main))), bars(M.simplify(K.offset(ride, GOLD_ON.off).filter(([x]) => x < spot["ambush-road"][0] - 6), 0.3), { dots: true }));
  scene.push(K.belongs("Chris", [UNDER, TAIL, HEAD].map((q) => disc(main.at(...q), WIDE / 2 + 1.7, PAPER)), [-1, 0, 1, 2].map((deck) => { const on = road.filter((r) => (r.deck || 0) === deck); return [on.map((r) => [bed(r.line, WIDE, r), road.filter((q) => (q.deck || 0) < deck).flatMap((q) => crossings(r.line, q.line)).filter((i) => i > 9 && i < r.line.length - 9).map((i) => bridge(r.line, i))]), on.map((r) => [red(r.line, WIDE, r), disc(r.line[0], WIDE / 2, RED), disc(r.line[r.line.length - 1], WIDE / 2, RED)])]; }), signs(road)), M.rose(566, 84, 42));
  scene.push(["our-lady-of-bethlehem", "marooning-beach", "rosa-capture-grounds", "calm-off-cow-island", "ambush-road", "saddle-islands"].map((id) => vague(spot[id])));
  tell(byId.get("saddle-islands").name, { at: [spot["saddle-islands"][0] - 22, spot["saddle-islands"][1] - 17], size: 15, kind: "plain" });
  for (const [id, at] of [["gulf-of-campeche", [292, 392]], ["honduras-coast", [546, 522]]]) tell(byId.get(id).name, { at, size: 15, kind: "plain" });
  scene.push([spot.portobelo, spot["santa-maria"], spot["rio-hato"]].map((p) => knot(p, 8)), knot(spot["pacific-approach-callao"], 7));
  for (const [key, c] of Object.entries(COINS)) {
    const to = spot[c.to], l = dist(c.at, to), a = P.lerp(c.at, to, (S.R + 6) / l), b = P.lerp(c.at, to, 1 - 10 / l);
    scene.push(K.belongs(c.of, pen([a, b], 3.4, { tint: PAPER, press: [1, 1], curved: false }), pen([a, b], 1.4, { press: [1, 0.7], curved: false }), place(S[c.scene || key](), ...c.at)));
    tell(say(key), { at: c.words, size: 15, kind: "warning", wrap: c.wrap });
    const rows = labels.wrapped(say(key), c.wrap).length;
    tell(say(`${key}-chapter`), { at: [c.words[0], round(c.words[1] + rows * 9 + 14)], size: 15, kind: "chamber" });
  }
  // Title and key.
  const [tx, ty, tw, th] = TITLE.box, tm = tx + tw / 2;
  scene.push(M.plaque(tx, ty, tw, th));
  [["name", 40, 25, "polity"], ["name-end", 67, 25, "polity"], ["book", 94, 15, "plain"]].forEach(([key, dy, size, kind]) => tell(say(key), { at: [tm, ty + dy], size, kind }));
  const bar = Math.round(300 * main.unit("nmi"));
  const [kx, ky, kw, kh] = KEY.box, beside = (text, size) => round(kx + 62 + labels.typeWidth(text, size) / 2);
  scene.push(M.plaque(kx, ky, kw, kh));
  const rows = [
    ["key-way", (y) => [stroke([[kx + 12, y], [kx + 53, y]]), number(1, [kx + 21, y], 0.86), head([[kx + 12, y], [kx + 53, y]], 0.74, 0.8)]], ["key-gold", (y) => bars([[kx + 14, y], [kx + 50, y]])], ["key-onward", (y) => bars([[kx + 14, y], [kx + 50, y]], { dots: true })],
    ["key-near", (y) => knot([kx + 32, y], 6.5)], ["key-hint", (y) => vague([kx + 32, y], 6.5)],
  ];
  rows.forEach(([key, draw], i) => { const y = ky + 23 + i * 23; scene.push(draw(y)); tell(say(key), { at: [beside(say(key), 15), y + 5], size: 15, kind: "plain" }); });
  const by = ky + kh - 33; scene.push(M.bar(kx + (kw - bar) / 2, by, bar)); tell(sheet.scale_label, { at: [kx + kw / 2, by + 21], size: 15, kind: "plain" });
  // Where the line goes and comes from.
  tell(say("to-spain"), { at: [779, 62], angle: -60, size: 15, kind: "plain" }); tell(say("from-spain"), { at: [1312, 246], angle: -4, size: 15, kind: "plain" }); tell(say("to-strait"), { at: [1288, 652], angle: 2, size: 15, kind: "plain" }); tell(say("from-strait"), { at: [728, 884], angle: -73, size: 15, kind: "plain" }); tell(say("from-callao"), { at: [812, 896], angle: 88, size: 15, kind: "plain" });

  // An islet that lies wholly under the line would leave only its ripples.
  const buried = (o) => { const xs = o.map((q) => q[0]), ys = o.map((q) => q[1]); return Math.max(...xs) - Math.min(...xs) < 16 && Math.max(...ys) - Math.min(...ys) < 10 && road.some((r) => o.some((q) => r.line.some((a, i) => i && dist(P.along([r.line[i - 1], a], Math.max(0, Math.min(1, ((q[0] - r.line[i - 1][0]) * (a[0] - r.line[i - 1][0]) + (q[1] - r.line[i - 1][1]) * (a[1] - r.line[i - 1][1])) / (dist(r.line[i - 1], a) ** 2 || 1)))).at, q) < 3))); };
  // Behind Panama a river mouth without any width would be left as a loose stroke beside the gold.
  const closed = (o) => { const slit = (q, i) => dist(q, spot["panama-city"]) < 24 && [1, 2, 3].some((k) => o[i - k] && o[i + k] && dist(o[i - k], o[i + k]) < 1.3 && dist(q, o[i - k]) > 2); const tips = o.map((q, i) => (slit(q, i) ? i : -1)).filter((i) => i >= 0); return tips.length ? o.filter((_, i) => !tips.some((t) => Math.abs(i - t) < 2)) : o; };
  const isles = Object.entries(ISLES).flatMap(([id, rings]) => rings.map((r) => r.map(([x, y]) => [round(spot[id][0] + x), round(spot[id][1] + y)])));
  // By Río Hato, Port Royal and Panama the roads lie under the red line as well, so that names keep off them.
  const coast = [...M.shores(main, traced.coast, { smallest: 14, box: EDGE }).filter((o) => !buried(o)).map(dense).map(closed), ...isles], lakes = M.shores(main, traced.lakes, { box: EDGE }), land = { coast, lakes, rivers: M.streams(main, Object.entries(traced.rivers).flatMap(([name, line]) => (name === "atrato" ? [] : [line])), { box: EDGE }), ridges: RIDGES.map((r) => M.path(main, r, { step: 18 })), roads: [[-3, "sealane", "rio-hato"], [-2, "road", "rio-hato"], [3, "sealane", "port-royal"], [4, "sealane", "port-royal"], [10, "sealane", "port-royal"], [12, "road", "panama-city", 46]].map(([i, kind, by, reach = 90]) => ({ kind, minZoom: 1.8, points: M.simplify(road.at(i).line.filter((q) => dist(q, spot[by]) < reach), 0.5).map((q) => q.map(round)) })) };
  const drawn = group(scene), geoSrc = buildSourceIndex(sheet.sources), box = (r) => { const pts = r.place_ids.filter((id) => spot[id] && !onBall(id)).map((id) => spot[id]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(16, Math.min(...xs) - 60), y0 = Math.max(16, Math.min(...ys) - 60); return [round(x0), round(y0), round(Math.min(1384, Math.max(...xs) + 60) - x0), round(Math.min(944, Math.max(...ys) + 60) - y0)]; };
  const geography = { chart: "land", climate: "none", symbolScale: 0.5, note: sheet.note, sources: geoSrc.list, structures: drawn.structures.map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) })).filter((s) => s.points.length > 2), ...(drawn.lines.length && { lines: drawn.lines }) };
  const places = { settlements, estimates, details, titles, regions: Object.fromEntries(scopeFilter(g.geography.regions, sheet.scope.region_ids).map((r) => [r.name, box(r)])) };
  const book = { title: books[0].title, unit: books[0].unit, series: books[0].series, limits: books[0].limits, sources: bookSrc.list, routes };
  tagSheet(g, ID, { geography, places, books: [book] });
  places.about[say("santa-maria")] = { stop: "chris/santa-maria" }; // her coin opens his own journey, and not the tour
  const map = { version: 1, standard: 3, id: ID, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), layout: "dense", companion: sheet.companion, preview: [0, 0, 1400, 960], geography: "geography.json", land: "land.json", places: "places.json", passages: "passages.json", books: ["pirate-freedom.json"] };
  for (const [file, doc] of Object.entries({ map, geography, land, places, passages, "pirate-freedom": book })) writeText(path.join(dir, `${file}.json`), doc);
  writeStage(dir);
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLandMap };
