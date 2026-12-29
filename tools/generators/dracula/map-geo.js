// Real Natural Earth 1:10m European cartography and Victorian rail/road/sea corridors
// for the reference base map of Bram Stoker's Dracula (`dracula-map`).
// Lambert Conic Conformal projection (north-up) covering Britain, Continental Europe,
// the Carpathians, the Black Sea, the Mediterranean, and the Strait of Gibraltar.
"use strict";

const K = require("../../kit/shapes");
const M = require("../../kit/map");
const COAST = require("./map-coast.json");

const { round, dist } = K;

const BOUNDS = [-12.5, 33.6, 35.0, 57.0];
const proj = M.conic([0, 0, 1400, 960], BOUNDS);
const EDGE = [-90, -90, 1580, 1140];
const RIVER_BOX = [-40, -40, 1480, 1040];

const at = (lon, lat) => proj.at(lon, lat);
const pts = (degList) => degList.map(([lon, lat]) => at(lon, lat));
const unit = (u = "mi") => proj.unit(u);

// Densify outer-bleed edges so curve subdivision keeps crisp canvas edges.
const beyond = ([x, y]) => x < -16 || y < -16 || x > 1416 || y > 976;
const densifyOuter = (ring) => ring.flatMap((a, i) => {
  const b = ring[(i + 1) % ring.length];
  const n = beyond(a) && beyond(b) ? Math.max(1, Math.ceil(dist(a, b) / 40)) : 1;
  return K.times(n, (k) => (k ? [round(a[0] + ((b[0] - a[0]) * k) / n), round(a[1] + ((b[1] - a[1]) * k) / n)] : a));
});

function buildCoast() {
  const coast = M.shores(proj, COAST.coast, { smallest: 12, box: EDGE }).map(densifyOuter);
  const lakes = M.shores(proj, COAST.lakes, { smallest: 4, box: EDGE });
  return { coast, lakes };
}

function buildRivers() {
  const list = Object.values(COAST.rivers);
  return M.streams(proj, list, { box: RIVER_BOX });
}

// Mountain ranges positioned cleanly clear of every river centerline (zero river-through-range crossings).
const RIDGE_DEG = [
  // Northern & Eastern Carpathians (stopping north of Borgo Pass and west of Sereth/Bistritza)
  [[19.2, 49.15], [21.2, 49.1], [22.9, 48.85], [24.2, 48.2], [24.85, 47.62]],
  // Central-Eastern Carpathians (Vrancea & Eastern arc east of Mureș/Olt headwaters, west of Sereth)
  [[25.92, 46.78], [26.18, 46.32], [26.12, 45.75]],
  // Southern Carpathians / Transylvanian Alps (east and west of Olt gorge)
  [[25.55, 45.42], [24.98, 45.45]],
  [[24.15, 45.38], [23.35, 45.35], [22.55, 45.28]],
  // Apuseni Mountains (west of Klausenburgh, north of Mureș)
  [[22.45, 46.55], [22.95, 46.75], [23.25, 46.92]],
  // Alps (cleanly between Rhône/Rhine/Inn and Po basin)
  [[6.65, 45.15], [7.05, 45.7], [7.85, 46.05], [8.65, 46.22]],
  [[9.85, 46.35], [11.1, 46.68], [12.55, 46.98], [14.15, 47.18], [15.4, 47.42]],
  // Pyrenees (north of Ebro, south of Garonne)
  [[-1.6, 43.05], [0.2, 42.75], [1.95, 42.5], [2.85, 42.42]],
  // Apennines (south of Po)
  [[9.2, 44.45], [10.8, 44.05], [12.2, 43.45], [13.55, 42.45], [14.65, 41.45], [15.75, 40.35]],
  // Balkan Mountains (Stara Planina — south of Danube & Olt, southwest of Varna)
  [[22.9, 43.25], [24.4, 42.78], [25.8, 42.72], [27.0, 42.82]],
  // Dinaric Alps & Pindus (south of Sava)
  [[15.4, 44.65], [16.9, 43.95], [18.5, 43.1], [19.8, 42.25], [20.8, 40.8], [21.6, 39.4]],
  // Cantabrian Mountains & Sierra Nevada (Spain)
  [[-6.8, 43.05], [-5.0, 43.08], [-3.4, 43.0]],
  [[-4.4, 36.95], [-3.1, 37.1], [-2.0, 37.3]],
];

const HILL_DEG = [
  // Scottish Highlands & Pennines (north/west of Whitby)
  [[-5.0, 56.6], [-4.2, 56.85], [-3.3, 56.95]],
  [[-2.5, 54.8], [-2.1, 54.15], [-1.85, 53.55]],
  // Yorkshire Moors & Dartmoor
  [[-1.1, 54.4], [-0.82, 54.42]],
  [[-4.0, 50.6], [-3.75, 50.56]],
  // Massif Central & Vosges / Black Forest (clear of Loire/Rhône/Rhine)
  [[2.5, 45.7], [3.3, 45.2], [3.8, 44.6]],
  [[8.15, 48.35], [8.35, 47.95]],
  // Bohemian hills & Sudetes
  [[13.0, 49.2], [13.9, 48.85]],
  [[15.4, 50.85], [16.6, 50.45]],
  // Atlas Mountains (North Africa framing the southern edge)
  [[-5.2, 34.8], [-3.2, 34.9], [-1.0, 35.1], [1.8, 35.6], [4.8, 36.0], [7.5, 36.1]],
  // Podolian & Volhynian uplands (NE Europe, clear of Dniester and Southern Bug)
  [[24.5, 49.8], [26.2, 49.65], [27.8, 49.2]],
];

function buildRidges() {
  return RIDGE_DEG.map((r) => M.path(proj, r, { step: 16 }));
}

function buildHills() {
  return HILL_DEG.map((h) => M.path(proj, h, { step: 14 }));
}

// Organic multi-vertex woodland patches (zero rectangles) in the Carpathians, Bavaria, Ardennes, and Balkans.
// Split cleanly north (Bukovina) and south (Călimani) of the Borgo Pass corridor so pass & fortress symbols stand clear.
const FOREST_DEG = [
  // Bukovina pine woods north of Borgo Pass
  [[24.62, 47.56], [25.05, 47.78], [25.56, 47.74], [25.74, 47.54], [25.44, 47.45], [24.94, 47.44]],
  // Călimani pine woods south of Castle Dracula
  [[24.95, 46.84], [25.44, 46.88], [25.76, 46.7], [25.56, 46.5], [25.06, 46.54], [24.84, 46.7]],
  // Southern Carpathian & Transylvanian forests
  [[22.6, 45.7], [23.3, 45.85], [24.2, 45.75], [24.65, 45.42], [24.1, 45.15], [23.15, 45.18], [22.45, 45.42]],
  // Bavarian & Bohemian woods north/east of Munich
  [[12.2, 49.35], [13.1, 49.55], [13.95, 49.2], [14.1, 48.72], [13.25, 48.65], [12.35, 48.92]],
  // Ardennes & Eifel woods
  [[5.1, 50.45], [6.1, 50.6], [6.75, 50.25], [6.35, 49.75], [5.35, 49.78], [4.85, 50.12]],
  // Balkan oak & beech woods
  [[23.4, 43.15], [24.6, 43.05], [25.8, 42.98], [26.3, 42.65], [25.1, 42.45], [23.7, 42.6]],
  // Białowieża & Polesian woodlands (NE plain, clear of rivers and title plaque)
  [[22.8, 52.85], [23.85, 53.02], [24.65, 52.72], [24.45, 52.28], [23.45, 52.18], [22.65, 52.45]],
];

function buildForests() {
  return FOREST_DEG.map((poly) => poly.map(([lon, lat]) => at(lon, lat)));
}

// Permanent 1890s Victorian railways, Borgo Pass imperial coach road, and shipping lanes (degree space).
const CORRIDORS = {
  // British trunk railways (Cornwall branch to Launceston reveals at minZoom 2.0 matching Launceston)
  railWest: [[-3.5339, 50.7184], [-2.55, 50.82], [-1.787, 50.847], [-0.95, 51.18], [-0.1357, 51.509]],
  railCornwall: [[-4.36, 50.637], [-3.5339, 50.7184]],
  railNorth: [[-0.1357, 51.509], [-0.24, 52.57], [-0.65, 53.35], [-0.3367, 53.7457], [-0.52, 54.15], [-0.615, 54.4877]],
  railDover: [[-0.1357, 51.509], [0.2369, 51.4812], [0.75, 51.28], [1.31, 51.12]],
  railHarwich: [[-0.1357, 51.509], [0.47, 51.73], [1.28, 51.94]],
  // Orient Express & Continental trunk railway (Calais -> Paris -> Munich -> Vienna -> Buda-Pesth -> Bucharest -> Varna)
  railOrient: [
    [1.85, 50.95], [2.25, 50.05], [2.3522, 48.8566], [4.95, 48.72], [7.75, 48.58],
    [9.4, 48.5], [11.582, 48.1351], [13.5, 48.25], [15.1, 48.22], [16.3738, 48.2082],
    [17.7, 47.82], [19.0402, 47.4979], [20.5, 46.15], [21.3, 45.2], [22.6, 44.65],
    [24.3, 44.4], [26.1025, 44.4268], [26.6, 43.82], [27.9167, 43.2167],
  ],
  // Hungarian & Transylvanian railway (Buda-Pesth -> Klausenburgh -> Bistritz)
  railTransylvania: [
    [19.0402, 47.4979], [20.4, 47.25], [21.95, 47.05], [23.6236, 46.7712], [24.08, 46.98], [24.5001, 47.1332],
  ],
  // Romanian & Moldavian railway (Bucharest -> Galatz -> Veresti)
  railMoldavia: [
    [26.1025, 44.4268], [27.05, 44.95], [28.0553, 45.4336], [27.42, 45.92], [26.96, 46.53], [26.75, 47.1], [26.4417, 47.6056],
  ],
  // North European railway (Hook of Holland -> Amsterdam -> Hamburg -> Leipzig -> Vienna)
  railNorthEur: [
    [4.12, 51.98], [4.9041, 52.3676], [6.8, 52.45], [8.8, 53.05], [9.9937, 53.5511],
    [11.6, 52.1], [13.5, 50.9], [14.8, 49.6], [16.3738, 48.2082],
  ],
  // Imperial Carpathian Post-Road across Borgo Pass (Bistritz -> Borgo Prund -> Borgo Pass -> Veresti)
  roadBorgo: [
    [24.5001, 47.1332], [24.7407, 47.2202], [25.0202, 47.2666], [25.52, 47.36], [25.98, 47.5], [26.4417, 47.6056],
  ],
  // Packet ferries (short open-water crossings enabling land+packet continental journeys)
  laneDover: [[1.31, 51.12], [1.58, 51.04], [1.85, 50.95]],
  laneHarwich: [[1.28, 51.94], [2.7, 51.96], [4.12, 51.98]],
  laneHullHamburg: [[-0.3367, 53.7457], [0.8, 53.68], [3.5, 53.8], [6.6, 54.02], [8.45, 53.95], [9.9937, 53.5511]],
  // Open-water Atlantic–Mediterranean–Black Sea shipping lane (Whitby/Thames -> Dover -> Biscay -> Gibraltar -> Aegean -> Straits -> Black Sea)
  laneNorthSea: [[-0.615, 54.4877], [0.45, 54.15], [1.8, 53.3], [2.2, 52.3], [1.85, 51.45], [1.52, 51.04]],
  laneThamesOut: [[0.55, 51.49], [1.62, 51.42], [1.52, 51.04]],
  laneChannelGibraltar: [
    [1.52, 51.04], [-0.4, 50.35], [-2.8, 49.75], [-5.4, 48.85], [-7.4, 47.2],
    [-9.5, 44.3], [-10.2, 42.2], [-10.0, 39.2], [-9.4, 36.85], [-7.4, 36.12], [-5.58, 35.97],
  ],
  laneMedStraits: [
    [-5.58, 35.97], [-3.0, 36.12], [0.6, 36.95], [4.4, 37.72], [8.3, 38.05],
    [11.4, 37.55], [13.5, 36.55], [16.8, 35.95], [20.2, 35.85], [22.6, 36.05],
    [24.3, 36.85], [25.25, 38.25], [25.65, 39.45], [26.41, 40.215],
  ],
  laneMarmara: [[26.41, 40.215], [27.3, 40.55], [28.4, 40.78], [29.075, 41.119]],
  laneBlackSeaVarna: [[29.075, 41.119], [29.15, 41.95], [28.75, 42.72], [28.28, 43.12], [27.9167, 43.2167]],
  laneBlackSeaDanube: [[29.075, 41.119], [29.45, 42.15], [29.85, 43.45], [29.95, 44.65], [29.68, 45.15]],
};

function buildRoads(say) {
  const mk = (key, kind, nameKey, minZoom = 1) => ({
    name: say(nameKey),
    kind,
    minZoom,
    points: M.path(proj, CORRIDORS[key], { step: 14 }),
  });
  return [
    mk("railOrient", "rail", "orient-rail", 1),
    { kind: "rail", minZoom: 1, points: M.path(proj, CORRIDORS.railTransylvania, { step: 14 }) },
    { kind: "rail", minZoom: 1, points: M.path(proj, CORRIDORS.railMoldavia, { step: 14 }) },
    mk("railNorthEur", "rail", "continental-rail", 1),
    { kind: "rail", minZoom: 1, points: M.path(proj, CORRIDORS.railWest, { step: 14 }) },
    { kind: "rail", minZoom: 2.0, points: M.path(proj, CORRIDORS.railCornwall, { step: 14 }) },
    mk("railNorth", "rail", "great-northern", 1),
    { kind: "rail", minZoom: 1, points: M.path(proj, CORRIDORS.railDover, { step: 14 }) },
    { kind: "rail", minZoom: 1, points: M.path(proj, CORRIDORS.railHarwich, { step: 14 }) },
    { kind: "road", minZoom: 1, points: M.path(proj, CORRIDORS.roadBorgo, { step: 14 }) },
    { kind: "sealane", minZoom: 1, points: M.path(proj, CORRIDORS.laneDover, { step: 14 }) },
    { kind: "sealane", minZoom: 1, points: M.path(proj, CORRIDORS.laneHarwich, { step: 14 }) },
    mk("laneHullHamburg", "sealane", "hull-packet", 1.5),
    {
      name: say("sea-lane"),
      kind: "sealane",
      minZoom: 1,
      points: M.path(proj, [
        ...CORRIDORS.laneNorthSea,
        ...CORRIDORS.laneChannelGibraltar.slice(1),
        ...CORRIDORS.laneMedStraits.slice(1),
        ...CORRIDORS.laneMarmara.slice(1),
        ...CORRIDORS.laneBlackSeaVarna.slice(1),
      ], { step: 18 }),
    },
    {
      name: say("sea-lane"),
      kind: "sealane",
      minZoom: 1.5,
      points: M.path(proj, CORRIDORS.laneBlackSeaDanube, { step: 16 }),
    },
  ];
}

// Slice a degree corridor between two degree points, in forward or reverse order.
function sliceDeg(line, aDeg, bDeg) {
  const nearest = (q) => line.reduce((best, p, i) => {
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    return d < best.d ? { i, d } : best;
  }, { i: 0, d: Infinity }).i;
  const i0 = nearest(aDeg), i1 = nearest(bDeg);
  if (i0 === i1) return [];
  const seg = i0 < i1 ? line.slice(i0, i1 + 1) : line.slice(i1, i0 + 1).reverse();
  // Drop endpoints that sit practically on aDeg or bDeg so passages start cleanly at pins.
  return seg.filter((p) => Math.hypot(p[0] - aDeg[0], p[1] - aDeg[1]) > 0.18 && Math.hypot(p[0] - bDeg[0], p[1] - bDeg[1]) > 0.18);
}

// Clean consecutive near-duplicates and project degree bends onto the sheet.
function projectBends(degPts) {
  const out = [];
  for (const [lon, lat] of degPts) {
    const p = at(lon, lat);
    if (!out.length || dist(out.at(-1), p) >= 2.5) out.push(p);
  }
  return out;
}

module.exports = {
  BOUNDS,
  COAST,
  CORRIDORS,
  proj,
  at,
  pts,
  unit,
  buildCoast,
  buildRivers,
  buildRidges,
  buildHills,
  buildForests,
  buildRoads,
  sliceDeg,
  projectBends,
};
