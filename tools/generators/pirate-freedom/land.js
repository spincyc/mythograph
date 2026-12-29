// The reference map of Pirate Freedom: the Caribbean, New Spain, and the Spanish Main fill
// the sheet, with a reference globe inset in the empty Pacific showing Coruña, Callao, the
// Saddle Islands, and the Strait of Magellan. Facts and words come from sources/pirate-freedom
// by id. Character paths and the true-history tour live in books[].routes and passages.json so
// the reader layers each traveller dynamically over the clean geographic base plate.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { weigh, writeJSON: writeText } = require("../../kit/write");
const labels = require("../../../atlas/render/labels");
const { sheetWords, tagSheet } = require("../../kit/source");
const { loadPirateFreedomSheet, scopeFilter, readJSON, writeStage, resolveSheetDir, sheetBooks, sheetTours, placeTier, legNames } = require("./common");
const { INK, SILVER } = require("./land-scenes");

const { group, round, dist, times, ring } = K;
const { facet, pen, strokes, shadow } = P;
const ID = "pirate-freedom";
const RED = "#a3271f", PAPER = "#f8efd8", DARK = "#4a3110", SEA = "#cbdcd6", LAND = "#ecdcb2";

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
  "our-lady-of-bethlehem": [-81.72, 22.78], "sea-lanes-capture": [-67.6, 22.75], "marooning-beach": [-72.26, 19.8], "hispaniola-buccaneer-coast": [-71.96, 19.62], "valentins-cave": [-71.32, 19.48],
  "parlay-clearing": [-72.08, 19.5], "vanderhorsts-plantation": [-64.16, 18.5], "rosa-capture-grounds": [-69.6, 16.35], "castillo-blanco-grounds": [-75.62, 16.4], "calm-off-cow-island": [-74.6, 17.36],
  "pigeon-island-fort": [-71.55, 11.05], "honduras-coast": [-84.17, 15.97], "saint-blaise-islands": [-78.55, 9.72], "ambush-road": [-81.12, 8.55],
};
const ON_BALL = ["coruna", "callao", "strait-of-magellan", "saddle-islands", "pacific-approach-callao"];
const GLOBE_SPOT = { "saddle-islands": [-92, -0.8], "pacific-approach-callao": [-83.4, -12.6] };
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

// ---- the ways, as bends in degrees, by connection (for dynamic reader routes) ----
const IN = [[-71.91, 21.18], [-73.01, 20.8], [-73.61, 20.57], [-74.04, 20.19], [-74.57, 19.71], [-75.07, 19.21], [-75.42, 18.71], [-75.72, 18.23], [-76.05, 17.84], [-76.46, 17.71]];
const OUT = [[-76.49, 17.44], [-76.11, 17.34], [-75.64, 17.42], [-75.2, 17.73], [-74.9, 18.18], [-74.68, 18.63], [-74.41, 19.02], [-74.02, 19.44], [-73.64, 19.84], [-73.34, 20.07]];
const CRUISE = [[-73.56, 20.22], [-73.84, 19.98], [-74.21, 19.61], [-74.6, 19.31], [-75.01, 19.17], [-75.59, 19.15], [-76.46, 19.21], [-78.5, 19.24], [-81.5, 19.28], [-83.5, 19.45], [-84.55, 19.95], [-84.93, 20.6], [-85.0, 21], [-85.22, 21.16], [-85.44, 21], [-85.48, 20.5], [-85.22, 19.9], [-84.58, 19.35], [-83.46, 18.98], [-81.4, 18.86], [-78.5, 18.84], [-76.46, 18.84], [-75.83, 18.84], [-75.34, 18.77], [-75.01, 18.61], [-74.74, 18.34], [-74.46, 18.07], [-74.08, 17.96]];
// Where the ways touch Tortuga: landing under the turtle, leaving by its tail or its head.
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

// Mixed overland-plus-sea jumps that cannot be drawn as one sea stroke without sailing across dry land.
const MIXED_BREAK = new Set(["conn-santa-maria-to-honduras-coast"]);

const VIA = {
  "conn-havana-to-veracruz": [[-83.4, 23.6], [-86, 23.35], [-90, 22.55], [-93.4, 20.95], [-95.2, 19.95]],
  "conn-veracruz-to-caribbean-sea-lanes-capture": [[-94.2, 21.1], [-90.5, 23.3], [-86, 24.4], [-82.4, 23.98], [-80.1, 23.9], [-77.6, 22.6], [-74.6, 21.4], [-71, 21.7]],
  "conn-caribbean-sea-lanes-capture-to-port-royal": [[-70.4, 21.7], ...IN],
  "conn-port-royal-to-tortuga": [...OUT, UNDER],
  "conn-tortuga-to-marooning-beach": [[-72.42, 19.96]],
  "conn-marooning-beach-to-valentins-cave": [[-71.8, 19.62]],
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
  "conn-marooning-beach-to-rosa-capture-grounds": [[-71.4, 20.15], [-70.1, 20.15], [-68.4, 19.2], [-68.1, 17.6]],
  "conn-rosa-capture-grounds-to-pearl-islands": [[-72.4, 16], [-75.6, 16.1], [-77.3, 15.85], [-79.3, 14.9], [-81.9, 13.35]],
  "conn-rosa-capture-grounds-to-cow-island": [[-71.6, 16.7]], "conn-cow-island-on-to-pearl-islands": [[-74.8, 17], [-76.9, 16.1], [-79.3, 14.9], [-81.9, 13.35]],
  "conn-pearl-islands-to-santa-maria": OVERLAND,
  "conn-valentin-s-cave-to-cow-island": [[-73.35, 19.75], [-73.3, 20.05]], "conn-cow-island-to-gulf-of-saint-blaise": [[-74.55, 18.75], [-75.3, 18.35], [-76.1, 17.7]],
};
const OFF_GLOBE = {
  "conn-strait-of-magellan-to-saddle-islands": [[-76, -51], [-80, -42], [-80, -25], [-88, -8]],
  "conn-saddle-islands-to-pacific-approach-callao": [[-88, -7]],
};

// Dynamic journey tints in the reader.
const TINT = { chris: RED, ignacio: "#6b4a1f", novia: "#1d5a8a", burt: "#6e2c0b", lesage: "#6a3a78", azuka: "#1f6f55" };
// The tour of what really happened keeps to sea lanes and the overland Darien march, breaking where overland return meets the voyage east.
const TRUE = { id: "pf-true-stories", tint: "#0c6672", ways: [
  { mode: "sea", pts: ["tortuga", UNDER, ...OUT.toReversed().slice(0, -2), [-75.9, 16.9], ...PEARLS, ...COAST, [-79.15, 9.7], "portobelo"] },
  { mode: "land", pts: ["portobelo", ...OVERLAND, "santa-maria"] },
  { breakKey: "true-break", from: "santa-maria", to: "gulf-of-venezuela" },
  { mode: "sea", pts: ["gulf-of-venezuela", "pigeon-island-fort"] },
] };

// ---- the furniture of the sheet ----
const TITLE = { box: [1036, 34, 312, 112] }, KEY = { box: [1112, 832, 236, 90] };
const TITLES = {
  "gulf-of-mexico": [400, 112, -4, 19], "atlantic-ocean": [1282, 306, 0, 17], "caribbean-sea": [712, 494, 0, 17], "pacific-ocean": [472, 744, 0, 17], cuba: [788, 274, 24, 15], hispaniola: [1072, 388, 3, 15],
  jamaica: [764, 412, 0, 15], yucatan: [440, 330, 0, 15], "new-spain": [104, 458, 14, 15], darien: [924, 772, 0, 15],
};
const NAMES = {
  havana: [-11, -5], veracruz: [10, 4], "port-royal": [-14, 9], tortuga: [19, -4], "san-domingo": [10, 14], "cow-island": [8, 17], "long-bay": [-9, -9], "morant-point": [8, 4], "fat-virgin-island": [0, -15], "spanish-town-vg": [-12, 16], "big-cayemite": [8, 12],
  "pearl-islands": [-12, 4], "gulf-of-saint-blaise": [14, -12], portobelo: [-12, -8], "santa-maria": [16, 1], "panama-city": [-10, 1], curacao: [8, 15], maracaibo: [-12, 6], gibraltar: [9, 4], "rio-hato": [10, 14], puntarenas: [9, 4], managua: [12, 2], "mexico-city": [4, -17], miami: [-12, 0],
  coruna: [-14, -4], callao: [9, 5], "saddle-islands": [-8, -10], "strait-of-magellan": [0, 22], "gulf-of-gonave": [0, -4],
};
// Lesser ports and waypoints appear at regional zoom; main ports stand at rest.
const LATER = { "long-bay": 5, "morant-point": 5, "spanish-town-vg": 3, "big-cayemite": 5, miami: 1.6, gibraltar: 1.6, curacao: 1.6, managua: 1.6, puntarenas: 1.6, "gulf-of-saint-blaise": 1.8, "hispaniola-buccaneer-coast": 6, "parlay-clearing": 6, "gulf-of-gonave": 5, "pacific-approach-callao": 5 };

// ---- reference marks ----
const disc = ([x, y], r, tint) => facet(ring(x, y, r, r, 10), tint);
// A place that the book only hints at: a broken ring.
const vague = ([x, y], r = 8) => facet(P.joined(times(8, (i) => { const on = (q, a) => [x + q * Math.cos(K.rad(i * 45 + a)), y + q * Math.sin(K.rad(i * 45 + a))]; return [on(r + 0.7, 6), on(r + 0.8, 21), on(r + 0.7, 36), on(r - 0.7, 36), on(r - 0.6, 21), on(r - 0.7, 6)]; })), "#5a3a22", false);

/** The reference globe in its silver ring, showing the Atlantic and Pacific reaches. */
function ball(coast) {
  const [x, y] = BALL.at, r = BALL.r, circle = (q, tint) => facet(ring(x, y, q, q, 20), tint);
  const wires = [...times(12, (i) => times(37, (j) => [-180 + i * 30, -90 + j * 5])), ...times(5, (i) => times(73, (j) => [-180 + j * 5, -60 + i * 30]))];
  return [
    shadow(ring(x + 5, y + 7, r + 12, r + 12, 20)), circle(r + 13, INK), circle(r + 11.4, SILVER),
    strokes(times(36, (i) => { const a = (i * Math.PI) / 18, on = (q) => [x + q * Math.cos(a), y + q * Math.sin(a)]; return [on(r + 11), on(r + (i % 3 ? 6 : 2))]; }), 1.4), circle(r + 1.6, INK), circle(r, SEA),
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
  const dir = resolveSheetDir(ID, outBase), { group: g, sheet, buildSourceIndex } = loadPirateFreedomSheet(ID), { say, road } = sheetWords(g, ID);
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
    else if (tier(p.id) === "estimate") estimates[p.name] = LATER[p.id] ? { at: spot[p.id], minZoom: LATER[p.id] } : spot[p.id];
    else { const [x, y, angle, size] = TITLES[p.id]; tell(p.name, { at: [x, y], angle, size, kind: { sea: "sea", pass: "sea" }[p.kind] || "polity" }); }
  }

  // The legs of all dynamic journeys, and the bends each takes.
  const stops = new Set(scoped.filter((p) => tier(p.id) !== "title").map((p) => p.id)), books = sheetBooks(g, ID), ways = scopeFilter(g.geography.connections, sheet.scope.connection_ids);
  const bookSrc = buildSourceIndex([], { autoAdd: true }), used = new Set(), missing = [];
  const soloByItId = new Map();
  const routes = books[0].routes.map((rt) => {
    const visits = rt.visits.flatMap((v) => { const at = stopOf(g, stops, v); return at ? [{ at: at.id, id: v.id, place: at.name, label: v.label, locator: v.locator, note: v.note, refs: bookSrc.refs(v.refs), ...(v.links && { links: v.links }) }] : []; });
    visits.slice(1).forEach((v, i) => {
      const a = visits[i].at, b = v.at;
      if (a === b) return;
      const fit = ways.filter((c) => (c.from_id === a && c.to_id === b) || (!c.directed && c.from_id === b && c.to_id === a)), own = fit.filter((c) => c.traveler_ids?.some((id) => rt.traveler_ids.includes(id))), way = own[0] || fit.find((c) => !c.traveler_ids);
      if (!way) missing.push(`${rt.name}: ${a} to ${b}`); else used.add(way.id);
    });
    const built = { name: rt.name, ...(rt.major && { major: true }), ...(TINT[rt.traveler_ids[0]] && { tint: TINT[rt.traveler_ids[0]] }), ...(rt.time && { time: rt.time }), note: rt.note, stops: visits.map((v) => v.place), refs: [...new Set(visits.flatMap((v) => v.refs))], visits: visits.map(({ at, ...v }) => v) };
    soloByItId.set(rt.id, built);
    return built;
  });
  if (missing.length) throw Error(`${ID}: no connection for ${missing.join("; ")}`);
  const passages = ways.filter((c) => used.has(c.id)).map((c) => {
    const apart = onBall(c.from_id) !== onBall(c.to_id), why = c.break || ((apart || MIXED_BREAK.has(c.id)) && c.note), proj = onBall(c.from_id) ? globe : main, bends = (OFF_GLOBE[c.id] || VIA[c.id] || []).map((q) => proj.at(...q));
    if (apart && !why) throw Error(`${ID}: ${c.id} leaves the map and has no note`);
    return { from: c.from, to: c.to, ...(!why && c.mode && { mode: c.mode }), ...(c.directed && { directed: true }), ...(c.traveler_ids && { names: legNames(books, c) }), ...(why ? { break: why } : { via: bends.length ? bends : [P.lerp(spot[c.from_id], spot[c.to_id], 0.5).map(round)] }) };
  });

  // The tour, with passages of its own.
  const tour = sheetTours(g, ID).find((t) => t.id === TRUE.id), told = tour.stops.map((s, i) => {
    const leg = i ? TRUE.ways[i - 1] : TRUE.ways[0], at = i ? (leg.to || leg.pts.at(-1)) : leg.pts[0];
    return { id: s.id, place: byId.get(at).name, label: s.label, locator: s.locator, note: s.note, refs: bookSrc.refs(s.refs) };
  });
  routes.push({ name: tour.name, tint: TRUE.tint, note: tour.note, stops: told.map((s) => s.place), refs: [...new Set(told.flatMap((s) => s.refs))], visits: told });
  for (const [i, way] of TRUE.ways.entries()) {
    if (way.breakKey) {
      passages.push({ from: told[i].place, to: told[i + 1].place, directed: true, names: [tour.name], break: say(way.breakKey) });
      continue;
    }
    const pts = way.pts.map((q) => spot[q] || main.at(...q));
    passages.push({ from: told[i].place, to: told[i + 1].place, mode: way.mode, directed: true, names: [tour.name], via: way.pts.length > 2 ? pts.slice(1, -1) : [P.lerp(pts[0], pts[1], 0.5).map(round)] });
  }

  // The resting reference plate: globe inset, compass rose, labeled uncertain landmarks, title, compact key.
  const scene = [];
  scene.push(ball(traced.globe));
  scene.push([spot.coruna, spot.callao, spot["strait-of-magellan"]].map((q) => [disc(q, 3.6, PAPER), disc(q, 2.4, DARK)]));
  scene.push(M.rose(566, 84, 42));
  // Resting broken rings stand only on named, labeled estimated landmarks; zoomed capture/landing sites render their own broken rings on zoom.
  scene.push(["our-lady-of-bethlehem", "valentins-cave", "saddle-islands"].map((id) => vague(spot[id])));
  tell(byId.get("our-lady-of-bethlehem").name, { at: [722, 205], size: 15, kind: "plain", wrap: 14 });
  tell(byId.get("valentins-cave").name, { at: [1132, 342], size: 15, kind: "plain" });
  tell(byId.get("saddle-islands").name, { at: [spot["saddle-islands"][0] - 22, spot["saddle-islands"][1] - 17], size: 15, kind: "plain" });
  for (const [id, at] of [["gulf-of-campeche", [274, 344]], ["honduras-coast", [546, 522]]]) tell(byId.get(id).name, { at, size: 15, kind: "plain" });

  // Title plaque.
  const [tx, ty, tw, th] = TITLE.box, tm = tx + tw / 2;
  scene.push(M.plaque(tx, ty, tw, th));
  [["name", 40, 25, "polity"], ["name-end", 67, 25, "polity"], ["book", 94, 15, "plain"]].forEach(([key, dy, size, kind]) => tell(say(key), { at: [tm, ty + dy], size, kind }));

  // Compact reference-only key plaque: broken ring for uncertain places + scale bar.
  const bar = Math.round(300 * main.unit("nmi"));
  const [kx, ky, kw, kh] = KEY.box, hintText = say("key-hint"), hintW = labels.typeWidth(hintText, 15);
  scene.push(M.plaque(kx, ky, kw, kh));
  const hy = ky + 26, ringX = round(kx + (kw - (13 + 12 + hintW)) / 2 + 6.5);
  scene.push(vague([ringX, hy], 6.5));
  tell(hintText, { at: [round(ringX + 18.5 + hintW / 2), hy + 5], size: 15, kind: "plain" });
  const by = ky + 50;
  scene.push(M.bar(kx + (kw - bar) / 2, by, bar));
  tell(sheet.scale_label, { at: [kx + kw / 2, by + 22], size: 15, kind: "plain" });

  // Behind Panama a river mouth without any width would leave a stray hairline.
  const closed = (o) => { const slit = (q, i) => dist(q, spot["panama-city"]) < 24 && [1, 2, 3].some((k) => o[i - k] && o[i + k] && dist(o[i - k], o[i + k]) < 1.3 && dist(q, o[i - k]) > 2); const tips = o.map((q, i) => (slit(q, i) ? i : -1)).filter((i) => i >= 0); return tips.length ? o.filter((_, i) => !tips.some((t) => Math.abs(i - t) < 2)) : o; };
  const isles = Object.entries(ISLES).flatMap(([id, rings]) => rings.map((r) => r.map(([x, y]) => [round(spot[id][0] + x), round(spot[id][1] + y)])));
  const coast = [...M.shores(main, traced.coast, { smallest: 14, box: EDGE }).map(dense).map(closed), ...isles];
  const lakes = M.shores(main, traced.lakes, { box: EDGE });
  const roads = [
    { name: road("road-camino-real"), kind: "highway", minZoom: 6, points: [spot["panama-city"], main.at(-79.6, 9.28), spot.portobelo].map((q) => q.map(round)) },
    { name: road("road-camino-de-veracruz"), kind: "highway", minZoom: 2.8, points: [spot["mexico-city"], ...VIA["conn-mexico-city-to-veracruz"].map((q) => main.at(...q)), spot.veracruz].map((q) => q.map(round)) },
  ];
  const land = { coast, lakes, rivers: M.streams(main, Object.entries(traced.rivers).flatMap(([name, line]) => (name === "atrato" ? [] : [line])), { box: EDGE }), ridges: RIDGES.map((r) => M.path(main, r, { step: 18 })), roads };
  const drawn = group(scene), geoSrc = buildSourceIndex(sheet.sources), box = (r) => { const pts = r.place_ids.filter((id) => spot[id] && !onBall(id)).map((id) => spot[id]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(16, Math.min(...xs) - 60), y0 = Math.max(16, Math.min(...ys) - 60); return [round(x0), round(y0), round(Math.min(1384, Math.max(...xs) + 60) - x0), round(Math.min(944, Math.max(...ys) + 60) - y0)]; };
  const geography = { chart: "land", climate: "none", symbolScale: 0.5, note: sheet.note, sources: geoSrc.list, structures: drawn.structures.map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) })).filter((s) => s.points.length > 2), ...(drawn.lines.length && { lines: drawn.lines }) };
  const places = { settlements, estimates, details, titles, regions: Object.fromEntries(scopeFilter(g.geography.regions, sheet.scope.region_ids).map((r) => [r.name, box(r)])) };
  const book = { title: books[0].title, unit: books[0].unit, series: books[0].series, limits: books[0].limits, sources: bookSrc.list, routes };
  tagSheet(g, ID, { geography, places, books: [book] });
  for (const cg of sheet.character_groups || []) {
    const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
    if (!matched.length) continue;
    const lead = matched[0];
    book.routes.push({
      name: cg.label,
      tint: RED,
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      note: cg.note,
      stops: lead.stops,
      refs: [...new Set(matched.flatMap((m) => m.refs))],
      members: [...new Set(matched.map((m) => m.name))],
    });
  }
  const map = { version: 1, standard: 3, id: ID, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), layout: "dense", companion: sheet.companion, preview: [0, 0, 1400, 960], geography: "geography.json", land: "land.json", places: "places.json", passages: "passages.json", books: ["pirate-freedom.json"] };
  for (const [file, doc] of Object.entries({ map, geography, land, places, passages, "pirate-freedom": book })) writeText(path.join(dir, `${file}.json`), doc);
  writeStage(dir);
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLandMap };
