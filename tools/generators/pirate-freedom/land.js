// Pirate Freedom on the Caribbean chart and its ocean globe.
"use strict";
const path = require("node:path");
const { round } = require("../../kit/shapes");
const P = require("../../kit/paths");
const { weigh, writeJSON: writeText } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { engravedPlaces } = require("../../kit/engraving");
const { loadPirateFreedomSheet, scopeFilter, writeStage, resolveSheetDir, sheetBooks, sheetTours, legNames } = require("./common");
const { main, globe, survey } = require("./land-survey");
const ID = "pirate-freedom", RED = "#a3271f";

// ---- the ways, as bends in degrees, by connection (for dynamic reader routes) ----
const OUT = [[-76.49, 17.44], [-76.11, 17.34], [-75.64, 17.42], [-75.2, 17.73], [-74.9, 18.18], [-74.68, 18.63], [-74.41, 19.02], [-74.02, 19.44], [-73.64, 19.84], [-73.34, 20.07]];
const CRUISE = [[-73.62, 20.18], [-73.92, 20.05], [-74.35, 19.95], [-74.85, 19.86], [-75.5, 19.82], [-76.46, 19.78], [-78.5, 19.65], [-80.2, 20.10], [-81.5, 20.15], [-83.5, 19.95], [-84.55, 20.10], [-84.93, 20.6], [-85.0, 21], [-85.22, 21.16], [-85.44, 21], [-85.48, 20.5], [-85.22, 19.9], [-84.58, 19.35], [-83.46, 18.98], [-81.4, 18.94], [-79.8, 19.16], [-78.5, 19.28], [-77.2, 19.22], [-75.8, 18.98], [-75.15, 18.52], [-74.75, 18.14], [-74.3, 17.92], [-73.73, 17.88]];
// Where the ways touch Tortuga: landing under the turtle, leaving by its tail or its head.
const UNDER = [-72.96, 19.97], TAIL = [-73.3, 20.17], HEAD = [-72.34, 20.36];
const HOME = [[-76.3, 16.9], [-76.72, 17.4]];
const PEARLS = [[-77.7, 17.1], [-80.6, 14.75]];
const COAST = [[-82.61, 11.31], [-81.21, 10.49], [-79.97, 10.21], [-79.26, 10.17], [-78.9, 10.07], [-78.71, 9.86]];
const UP = [[-78.71, 9.68], [-78.69, 9.92], [-78.69, 10.31], [-78.95, 10.75], [-79.95, 11.55], [-81.2, 12.75], [-82, 14.2], [-82.64, 15.49], [-83.95, 16.57], [-85.19, 17.78], [-85.95, 19.3], [-85.95, 21.2], [-86.6, 22.2], [-88.5, 22.42], [-90.6, 21.68], [-92.5, 20.2]];
const DOWN = [[-93, 19.2], [-92.65, 19.4], [-91.5, 20.45], [-89.6, 21.65], [-87.5, 21.95], [-86.45, 21.3], [-86.35, 19.6], [-85.85, 17.95], [-85.05, 16.81]];
const ROUND = [[-70.4, 20.26], [-69.17, 20.39], [-68.04, 20.05], [-67.41, 19.26], [-67.52, 18.36], [-68.56, 17.86]];
const OVERLAND = [[-79.18, 9.4], [-78.55, 9.31], [-77.95, 9.07], [-77.67, 8.68]];

// The navigable channel into the lake narrows quickly at Maracaibo.
const ENTRANCE = [[-71.58, 10.63], [-71.56, 10.71], [-71.61, 10.8]];
const STRAIT = [[-71.54, 10.93], [-71.49, 11.07], [-71.22, 11.32]];
const DEEP = [[-70.86, 11.73], [-70.83, 12.16], [-71.05, 12.49]];
const LAKE = [[-71.52, 10.42], [-71.46, 9.84], [-71.28, 9.47], [-71.15, 9.33]];
const CAPE = [[-80.2, 10.8], [-82, 12.4], [-82.5, 14.8], [-83, 15.68], [-83.85, 15.97]];
const GULF = [[-73.69, 19.46], [-73.64, 19.91], UNDER];
const MARCH = [[-78.937, 9.445], [-79.16, 9.32], [-79.51, 9.34]];
// Keep the journey open when the source leaves the meeting of sea and
// land unspecified. Chris’s projected detour has a separate dashed layer.
const MIXED_BREAK = new Set(["conn-santa-maria-to-honduras-coast", "conn-valentins-cave-to-cow-island"]);

const VIA = {
  "conn-tortuga-to-calm-off-cow-island": [UNDER, [-73.59, 19.93], [-74.29, 19.45], [-74.79, 18.74], [-74.94, 18.27]],
  "conn-port-royal-to-hispaniola-buccaneer-coast": [[-71.92, 19.81], [-72.38, 19.97], [-72.69, 19.95]],
  "conn-veracruz-to-windward-passage": [[-94.21, 21.08], [-90.5, 23.3], [-87.06, 22.4], [-85.66, 21.5], [-85.17, 20.21], [-84.55, 19.95], [-83.5, 19.45], [-81.5, 19.62], [-78.5, 19.24], [-76.46, 19.21], [-75.59, 19.15], [-75.01, 19.17], [-74.6, 19.31]],
  "conn-havana-to-veracruz": [[-83.4, 23.6], [-86, 23.35], [-90, 22.55], [-93.4, 20.95], [-95.2, 19.95]],
  "conn-port-royal-to-tortuga": [...OUT, UNDER],
  "conn-tortuga-to-marooning-beach": [[-72.74, 19.96], [-72.55, 19.92]],
  "conn-tortuga-to-hispaniola-buccaneer-coast": [[-72.73, 19.95], [-72.36, 19.94]],
  "conn-tortuga-to-valentin-s-cave": [[-72.73, 19.95], [-72.36, 19.94], [-71.96, 19.73]],
  "conn-parlay-clearing-to-san-domingo": [HEAD, [-71.9, 20.2], [-71.14, 20.06], ...ROUND],
  "conn-san-domingo-to-fat-virgin-island": [[-69.2, 17.6], [-67.5, 17.45], [-65.6, 17.7]],
  "conn-spanish-town-virgin-gorda-to-rosa-capture-grounds": [[-65.4, 17.15], [-67.4, 16.55]],
  "conn-rosa-capture-grounds-to-castillo-blanco-grounds": [[-72.4, 15.95]],
  "conn-castillo-blanco-grounds-to-port-royal": HOME,
  "conn-port-royal-to-big-cayemite": [[-76.52, 17.74]],
  "conn-castillo-blanco-grounds-to-big-cayemite": [[-75.3, 18.35], [-74.55, 18.75], [-74.15, 18.74], [-73.92, 18.61], [-73.80, 18.575]],
  "conn-big-cayemite-to-tortuga": [[-73.66, 18.58], [-73.52, 18.68], [-73.6, 19], ...GULF],
  "conn-valentins-cave-to-cow-island": [[-71.96, 19.73], [-72.23, 19.92], HEAD, TAIL, ...CRUISE],
  "conn-cow-island-to-calm-off-cow-island": [[-73.78, 17.975]],
  "conn-calm-off-cow-island-to-port-royal": [[-75.34, 17.02], ...HOME],
  // From Port Royal round Portland Point, then into Long Bay off Gut River.
  "conn-santa-maria-to-long-bay": [[-76.86, 17.8], [-76.99, 17.68], [-77.15, 17.59], [-77.30, 17.63], [-77.39, 17.75]],
  "conn-long-bay-to-pearl-islands": [[-77.51, 17.62], [-77.84, 17.19], [-79.06, 16.05], [-80.6, 14.75]],
  "conn-port-royal-to-pearl-islands": [[-76.81, 17.66], ...PEARLS],
  "conn-pearl-islands-to-gulf-of-saint-blaise": COAST,
  "conn-gulf-of-saint-blaise-to-portobelo": MARCH,
  "conn-portobelo-to-santa-maria": OVERLAND,
  "conn-pearl-islands-to-portobelo": [[-79.64, 9.72], [-79.28, 9.78], [-78.95, 9.68]],
  "conn-gulf-of-saint-blaise-to-saint-blaise-islands": [],
  "conn-saint-blaise-islands-to-gulf-of-campeche": UP,
  "conn-gulf-of-campeche-to-honduras-coast": DOWN,
  "conn-santa-maria-to-maracaibo": [...ENTRANCE, ...STRAIT],
  "conn-gibraltar-to-port-royal": [...LAKE.toReversed(), ...ENTRANCE, ...STRAIT],
  "conn-pigeon-island-fort-to-gibraltar": [...ENTRANCE.toReversed(), ...LAKE],
  "conn-pigeon-island-fort-to-maracaibo": ENTRANCE.toReversed(),
  "conn-maracaibo-to-port-royal": [...ENTRANCE, ...STRAIT, ...DEEP, [-71.5, 12.95], [-73.2, 14.5], [-74.9, 15.75], [-75.9, 16.6], ...HOME],
  "conn-rio-hato-to-ambush-road": [],
  "conn-rio-hato-to-puntarenas": [[-81.1, 8.42], [-82.8, 8.72], [-83.7, 9.35], [-84.4, 9.75], [-84.59, 9.96], [-84.78, 9.98]],
  "conn-puntarenas-to-managua": [[-84.8, 9.99], [-84.92, 10.13], [-85.35, 10.55], [-85.57, 11.1], [-85.78, 11.31]],
  "conn-managua-to-mexico-city": [[-86.62, 12.10], [-86.88, 12.42], [-87.05, 12.95], [-87.2, 13.42], [-89, 13.95], [-91, 14.9], [-93, 16.15], [-95, 16.8], [-96.8, 17.4], [-97.9, 18.7]],
  "conn-mexico-city-to-veracruz": [[-98, 19.75], [-97, 19.6]],
  "conn-veracruz-to-bay-of-campeche-shipwreck": [[-95.1, 19.45]],
  "conn-havana-to-our-lady-of-bethlehem": [],
  // the others
  "conn-fat-virgin-island-to-spanish-town-vg": [[-64.37, 18.465], [-64.415, 18.415]],
  "conn-san-domingo-to-spanish-town-vg": [[-69.2, 17.6], [-67.5, 17.45], [-65.6, 17.7], [-64.52, 18.22]],
  "conn-spanish-town-vg-to-castillo-blanco-grounds": [[-65.4, 17.15], [-67.4, 16.55], [-69.6, 16.35], [-72.4, 15.95]],
  "conn-pearl-islands-on-to-portobelo": [[-82.4, 11], [-80.8, 10.2], [-80, 9.85]],
  "conn-saint-blaise-islands-to-honduras-coast": CAPE,
  "conn-gulf-of-saint-blaise-to-honduras-coast": [[-78.95, 9.65], ...CAPE],
  "conn-honduras-coast-to-pigeon-island-fort": [[-82.4, 15.2], [-80.8, 13], [-78.6, 11.95], [-75.6, 12.05], [-73, 12.95], [-71.4, 12.72], [-70.95, 12.1]],
  "conn-marooning-beach-to-rosa-capture-grounds": [[-71.90, 20.12], [-71.2, 20.30], [-69.9, 20.32], [-68.05, 19.25], [-68.08, 17.95]],
  "conn-rosa-capture-grounds-to-pearl-islands": [[-72.4, 16], [-75.6, 16.1], [-77.3, 15.85], [-79.3, 14.9], [-81.9, 13.35]],
  "conn-rosa-capture-grounds-to-cow-island": [[-71.6, 16.7]],
  "conn-cow-island-on-to-pearl-islands": [[-74.8, 17], [-76.9, 16.1], [-79.3, 14.9], [-81.9, 13.35]],
  "conn-pearl-islands-to-santa-maria": OVERLAND,
  "conn-valentin-s-cave-to-cow-island": GULF,
  "conn-cow-island-to-gulf-of-saint-blaise": [[-74.55, 18.75], [-75.3, 18.35], [-76.1, 17.7]],
};
const OFF_GLOBE = {
  "conn-coruna-to-atlantic-ocean": [[-13, 43.7], [-24, 40.2], [-34, 35]],
  "conn-atlantic-ocean-to-sea-lanes-capture": [[-52, 28], [-60, 25.8]],
  "conn-coruna-to-sea-lanes-capture": [[-13, 43.7], [-24, 40.2], [-34, 35], [-52, 28], [-60, 25.8]],
  "conn-strait-of-magellan-to-saddle-islands": [[-76, -51], [-80, -42], [-80, -25], [-88, -8]],
  "conn-saddle-islands-to-pacific-approach-callao": [[-88, -7]],
};

// Dynamic journey tints in the reader.
const TINT = { chris: RED, ignacio: "#6b4a1f", novia: "#1d5a8a", burt: "#6e2c0b", lesage: "#6a3a78", azuka: "#1f6f55" };
// The tour of what really happened keeps to sea lanes and the overland Darien march, breaking where overland return meets the voyage east.
const TRUE = { id: "pf-true-stories", tint: "#0c6672", ways: [
  { mode: "sea", pts: ["tortuga", UNDER, ...OUT.toReversed().slice(0, -2), [-75.9, 16.9], ...PEARLS, ...COAST, [-79.24, 9.73], [-79.68, 9.7], "portobelo"] },
  { mode: "land", pts: ["portobelo", ...OVERLAND, "santa-maria"] },
  { breakKey: "true-break", from: "santa-maria", to: "gulf-of-venezuela" },
  { mode: "sea", pts: ["gulf-of-venezuela", ...STRAIT.toReversed(), "pigeon-island-fort"] },
] };

// The two accounts of the treasure roads share Panama. A gap in scale
// separates the Callao run on the globe from its overland continuation.
function layers(sheet, spot, roads, say) {
  // Set the qualifications beside the journey, outside the numbered stops.
  // A dotted leader joins each note to its point without tracing a course.
  const note = (target, key, x, y, minZoom = 1) => {
    const pt = Array.isArray(target) ? target : spot[target];
    return [
      { points: [pt, [x, y]], width: 1.3, dash: [2.2, 1.8], minZoom },
      { points: [[x - 8, y], [x + 8, y]], width: 1, label: say(key), minZoom },
    ];
  };
  const route = (color, ways, sites, dash) => ({ kind: "route", color,
    lines: ways.map(points => ({ points, width: 1.9, ...(dash && { dash }) })),
    markers: sites.map(id => ({ at: Array.isArray(id) ? id : spot[id], kind: "ring", r: 4.2 })) });
  const part = (name) => VIA["conn-" + name].map(ll => main.at(...ll));
  const darienLabel = sheet.plate.layers.find(l => l.id === "darien-raids")?.label;
  const peruLabel = sheet.plate.layers.find(l => l.id === "peru-crossing")?.label;
  const buccaneerOffshore = main.at(-72.18, 19.95);
  const cayemiteChannel = main.at(-73.75, 18.575);
  const marks = {
    "chriss-passages": { kind: "annotation",
      lines: [
        { points: [[822, 514], main.at(-75.60, 17.55), main.at(-74.65, 18.76), main.at(-74.12, 18.74), main.at(-73.92, 18.61), cayemiteChannel], width: 1.3, dash: [2.2, 1.8], minZoom: 1 },
        { points: [[814, 514], [830, 514]], width: 1, label: say("cayemite-channel"), minZoom: 1 },
        ...note("miami-plane", "miami-flight", 796, 86, 1),
      ],
      markers: [{ at: cayemiteChannel, kind: "ring", r: 3.0 }] },
    "fleet-rendezvous": { kind: "annotation",
      lines: note("curacao", "curacao-plan", 1162, 588),
      markers: [{ at: spot.curacao, kind: "ring", r: 4.2 }] },
    "peru-crossing": route("#166978", [
      [spot.callao, ...[[-81.55, -8], [-82.3, -4], [-81.78, 1], [-80, 5], [-79.32, 7.1], [-79.52, 8.98]].map(ll => globe.at(...ll))],
      roads[0].points,
    ], ["callao", "panama-city", "portobelo"]),
    "burt-gold-road": route("#a9321a", [
      [spot["panama-city"], main.at(-79.83, 8.85), spot["rio-hato"], spot["ambush-road"],
        ...part("rio-hato-to-puntarenas"), spot.puntarenas, ...part("puntarenas-to-managua"),
        spot.managua, ...part("managua-to-mexico-city"), ...roads[1].points],
    ], ["ambush-road", "mexico-city", "veracruz"], [8, 5]),
    "western-cuba": route("#714727", [
      [buccaneerOffshore, ...[HEAD, TAIL, ...CRUISE].map(ll => main.at(...ll)), spot["cow-island"]],
    ], [buccaneerOffshore, "cow-island"], [5, 3.5]),
    "darien-raids": {
      ...route("#643275", [
        [spot["gulf-of-saint-blaise"], ...part("gulf-of-saint-blaise-to-portobelo"), spot.portobelo],
        [spot.portobelo, ...part("portobelo-to-santa-maria"), spot["santa-maria"]],
      ], ["gulf-of-saint-blaise", "santa-maria"], [1.2, 2.3]),
    },
  };
  marks["peru-crossing"].lines.push(
    { points: [spot["panama-city"], [816, 804], [822, 852], [782, 878]], width: 1.2, dash: [2.2, 1.8] },
    { points: [[774, 878], [790, 878]], width: 1, label: peruLabel },
  );
  marks["darien-raids"].lines.push(
    { points: [spot["gulf-of-saint-blaise"], [842, 710]], width: 1.2, dash: [2.2, 1.8] },
    { points: [[834, 710], [850, 710]], width: 1, label: darienLabel },
  );
  marks["western-cuba"].lines[0].label = say("western-cuba");
  marks["peru-crossing"].lines[0].label = say("silver-route");
  return sheet.plate.layers.map(({ id, label, note }) => ({ id, label, note, defaultOn: false, ...marks[id] }));
}

function stopOf(g, stops, visit) {
  const up = (id) => { for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) if (stops.has(p.id)) return p; };
  const at = up(visit.place_id);
  if (at) return at;
  // A ship moves with the scene. A missing stop ashore cannot move with it.
  const scene = g.byId.scenes.get(visit.scene_id);
  const anchorage = [scene?.place_id, ...(scene?.place_ids || [])].map(up).find(Boolean);
  if (!anchorage) return;
  const site = g.byId.places.get(visit.place_id);
  if (site?.kind !== "ship" && g.byId.places.get(site?.within_id)?.kind !== "ship")
    throw Error(`${ID}: unmapped land visit ${visit.id} at ${visit.place_id} would move to ${anchorage.id}`);
  return anchorage;
}

function buildLandMap(outBase) {
  const dir = resolveSheetDir(ID, outBase), { group: g, sheet, buildSourceIndex } = loadPirateFreedomSheet(ID), { say, road } = sheetWords(g, ID);
  const scoped = scopeFilter(g.geography.places, sheet.scope.place_ids), byId = new Map(scoped.map(p => [p.id, p]));
  const { place: spot, onBall, rows, land, measuredRelief, scale } = survey(sheet, g, place => [
    { name: road("road-camino-real"), kind: "highway", minZoom: 2.4,
      points: [place["panama-city"], main.at(-79.6, 9.28), place.portobelo] },
    { name: road("road-camino-de-veracruz"), kind: "highway", minZoom: 2.4,
      points: [place["mexico-city"], ...VIA["conn-mexico-city-to-veracruz"].map(q => main.at(...q)), place.veracruz] },
  ]);
  const places = engravedPlaces(g, sheet, { positions: spot, rows });
  for (const id of sheet.scope.estimate_place_ids) {
    const name = byId.get(id).name, current = places.settlements[name];
    if (!current) continue;
    const { at, minZoom } = current;
    places.estimates[name] = { at, minZoom };
    delete places.settlements[name];
  }

  // The legs of all dynamic journeys, and the bends each takes.
  const stops = new Set(scoped.filter(p => !sheet.scope.title_place_ids.includes(p.id)).map((p) => p.id)), books = sheetBooks(g, ID), ways = scopeFilter(g.geography.connections, sheet.scope.connection_ids);
  const bookSrc = buildSourceIndex([], { autoAdd: true }), used = new Set(), missing = [];
  const soloByItId = new Map();
  const routes = books[0].routes.map((rt) => {
    const visits = rt.visits.flatMap((v) => {
      if (rt.traveler_ids.includes("chris") && g.byId.places.get(v.place_id)?.within_id === "castillo-blanco") return [];
      const at = stopOf(g, stops, v);
      return at ? [{ at: at.id, id: v.id, place: at.name, label: v.label, locator: v.locator, note: v.note,
        refs: bookSrc.refs(v.refs), ...(v.links && { links: v.links }),
        ...(v.certainty && v.certainty !== "canonical" && { certainty: v.certainty }) }] : [];
    });
    visits.slice(1).forEach((v, i) => {
      const a = visits[i].at, b = v.at;
      if (a === b) return;
      const exact = ways.filter((c) => c.from_id === a && c.to_id === b);
      const rev = ways.filter((c) => !c.directed && c.from_id === b && c.to_id === a);
      const fit = exact.length ? exact : rev, own = fit.filter((c) => c.traveler_ids?.some((id) => rt.traveler_ids.includes(id))), way = own[0] || fit.find((c) => !c.traveler_ids);
      if (!way) missing.push(`${rt.name}: ${a} to ${b}`); else used.add(way.id);
    });
    const built = { name: rt.name, ...(rt.major && { major: true }), ...(TINT[rt.traveler_ids[0]] && { tint: TINT[rt.traveler_ids[0]] }), ...(rt.time && { time: rt.time }), note: rt.note, stops: visits.map((v) => v.place), refs: [...new Set(visits.flatMap((v) => v.refs))], visits: visits.map(({ at, ...v }) => v) };
    if (rt.traveler_ids.includes("chris")) built.layer_ids = ["chriss-passages", "fleet-rendezvous"];
    else if (rt.traveler_ids.includes("burt")) built.layer_ids = ["fleet-rendezvous"];
    soloByItId.set(rt.id, built);
    return built;
  });
  if (missing.length) throw Error(`${ID}: no connection for ${missing.join("; ")}`);
  const passages = ways.filter((c) => used.has(c.id)).map((c) => {
    const apart = onBall(c.from_id) !== onBall(c.to_id);
    const why = c.break || ((apart || MIXED_BREAK.has(c.id)) && c.note) ||
      (apart && c.from_id === "veracruz" && say("off-chart"));
    const proj = onBall(c.from_id) ? globe : main;
    const bends = (OFF_GLOBE[c.id] || VIA[c.id] || []).map(q => proj.at(...q));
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

  const box = (r) => { const pts = r.place_ids.filter((id) => spot[id] && !onBall(id)).map((id) => spot[id]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(16, Math.min(...xs) - 60), y0 = Math.max(16, Math.min(...ys) - 60); return [round(x0), round(y0), round(Math.min(1384, Math.max(...xs) + 60) - x0), round(Math.min(944, Math.max(...ys) + 60) - y0)]; };
  const geography = { chart: "land", note: sheet.note, sources: buildSourceIndex(sheet.sources).list,
    scale, engraving: rows, measuredRelief, overlays: layers(sheet, spot, land.roads, say), sets: sheet.plate.sets };
  places.regions = Object.fromEntries(scopeFilter(g.geography.regions, sheet.scope.region_ids).map(r => [r.name, box(r)]));
  const book = { title: books[0].title, unit: books[0].unit, series: books[0].series, limits: books[0].limits, sources: bookSrc.list, routes };
  tagSheet(g, ID, { geography, places, books: [book] });
  for (const cg of sheet.character_groups || []) {
    const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
    if (!matched.length) continue;
    const lead = matched[0];
    for (const passage of passages) if (passage.names?.includes(lead.name)) passage.names.push(cg.label);
    book.routes.push({
      name: cg.label,
      tint: RED,
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      note: cg.note,
      stops: lead.stops,
      layer_ids: lead.layer_ids,
      refs: [...new Set(matched.flatMap((m) => m.refs))],
      members: [...new Set(matched.map((m) => m.name))],
    });
  }
  const map = { version: 1, standard: 4, tier: sheet.tier, id: ID, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), layout: "dense", ...(sheet.companion ? { companion: sheet.companion } : {}), preview: [0, 0, 1400, 960], geography: "geography.json", land: "land.json", places: "places.json", passages: "passages.json", books: ["pirate-freedom.json"] };
  for (const [file, doc] of Object.entries({ map, geography, land, places, passages, "pirate-freedom": book })) writeText(path.join(dir, `${file}.json`), doc);
  writeStage(dir);
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLandMap };
