// Reference base world chart of Jules Verne's Around the World in Eighty Days (`eighty-days`).
// Full-plate Standard-3 equirectangular (Plate Carree) archival museum chart centered on
// 0 deg Greenwich with the 180th meridian seam cleanly marked at the eastern and western edges.
// All literary names, notes, solo routes, groups, tours, overlays, and citations come strictly
// from sources/eighty-days/ via tools/kit/source.js. At rest, the plate renders strictly the
// timeless 1872 geographic reference layer (Natural Earth coastlines, rivers, lakes, mountain
// ranges, reference graticule, title plaque, equatorial scale bar, wind compass rose, and
// reference-only chart key); dynamic world phenomena toggle through geography.overlays[] and
// all character journeys layer dynamically through books[].routes and passages.json.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { weigh, writeJSON } = require("../../kit/write");
const {
  loadSourceGroup,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  sheetWords,
  tagSheet,
  toldOf,
} = require("../../kit/source");

const COAST_DATA = require("../../../examples/kit/eighty-days-coast.json");

const { group, round, dist, times, ring, box } = K;
const { facet, pen } = P;

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "eighty-days";
const SHEET = "eighty-days";

const PAPER = "#f3e6c6";
const INK = "#2e241b";
const RAIL_INK = "#5a4532";
const SEA_INK = "#2d5a73";
const SEAM_INK = "#8f3428";

// Full-plate Northern-Hemisphere-weighted equirectangular (Plate Carree) frame:
// lon [-180, +180] (0 deg Greenwich at center x = 700, 180th meridian at both left & right neatlines),
// lat [-58, +76] (gives near-conformal 1:1 proportions around 50N Britain and crisp room across India & China Seas).
const FRAME = [36, 54, 1328, 836];
const BOUNDS = [-180, -58, 180, 76];
const [FX, FY, FW, FH] = FRAME;
const [LON_W, LAT_S, LON_E, LAT_N] = BOUNDS;

function at(lon, lat) {
  return [
    round(FX + ((lon - LON_W) / (LON_E - LON_W)) * FW),
    round(FY + ((LAT_N - lat) / (LAT_N - LAT_S)) * FH),
  ];
}

// Equatorial scale factor in sheet units per statute mile (1 deg longitude at equator = 69.093 mi).
function unit(u = "mi") {
  const degPerUnit = u === "km" ? 111.195 : u === "nmi" ? 60.0 : 69.093;
  return (FW / (LON_E - LON_W)) / degPerUnit;
}

const PROJ = {
  kind: "flat",
  box: FRAME,
  bounds: BOUNDS,
  at,
  unit,
};

// Natural Earth world rivers & lakes in WGS84 lon/lat degrees (public-domain hydrography).
const WORLD_RIVERS = [
  [[82.41, 30.41], [84.7, 29.3], [87.65, 29.16], [93.24, 29.08], [95.27, 29.84], [94.86, 28.84], [95.38, 27.89], [94.41, 27.03], [89.92, 25.86], [89.73, 23.86], [90.51, 22.78]],
  [[94.08, 33.16], [96.95, 31.97], [98.27, 29.68], [99.24, 25.68], [100.49, 24.54], [100.16, 23.11], [101.16, 21.84], [100.11, 20.43], [100.57, 19.89], [102.19, 20.05], [101.57, 17.81], [103.97, 18.24], [104.73, 17.43], [105.97, 13.86], [105.92, 12.41], [104.95, 11.59], [106.35, 9.43]],
  [[90.32, 47.65], [89.41, 47.08], [84.35, 47.73], [83.54, 48.3], [83.89, 49.35], [78.54, 50.76], [73.38, 54.89], [73.11, 55.3], [74.7, 56.19], [74.27, 57.03], [68.22, 58.16], [69.81, 60.51], [65.41, 62.84], [65.92, 64.22], [65.38, 65.16], [66.68, 66.57], [71.46, 66.65]],
  [[-124.84, 56.76], [-123.54, 56.03], [-117.78, 56.05], [-116.54, 58.3], [-111.41, 59], [-111.57, 59.84], [-113.46, 61.24], [-119.76, 61.32], [-123.03, 62.24], [-125.03, 64.7], [-128.68, 65.73], [-130.54, 67.3], [-133.84, 67.51], [-135.3, 69.38]],
  [[8.22, 48.05], [12.03, 49.03], [18.7, 47.89], [19.08, 45.51], [22.46, 44.7], [22.95, 43.81], [25.57, 43.7], [28.05, 44.41], [28.22, 45.46], [29.59, 45.3]],
  [[-55.08, -14.32], [-56.32, -14.86], [-55.92, -16.22], [-58.16, -20.19], [-57.14, -24.65], [-60.7, -32.05], [-60.24, -33.24], [-58.43, -34]],
  [[26.24, -11.73], [25.51, -9.46], [26.92, -7.92], [26.95, -5], [26, -3.73], [25.41, 0.35], [22.35, 2.14], [19.14, 1.57], [16.41, -1.73], [15.76, -3.86], [12.32, -6.11]],
  [[107.97, 54], [105.3, 54.38], [106.24, 56.49], [105.86, 56.76], [114.95, 60.73], [118.32, 59.81], [129.73, 61.92], [129.38, 63.49], [124.81, 65.03], [123.16, 67.65], [125.95, 70.43], [127.46, 70.86], [127.11, 71.84], [122.76, 72.92]],
  [[90.78, 34.3], [94.68, 34.68], [97.03, 33.24], [98.76, 31.35], [99.24, 28.43], [99.81, 27.16], [100.46, 27.57], [100.62, 26.22], [102.89, 26.38], [103.84, 28.68], [105.81, 28.89], [108.86, 30.95], [110.84, 30.92], [113.14, 29.46], [114.3, 30.59], [116.27, 29.84], [119, 32.16], [121.86, 31.41]],
  [[33.22, 0.27], [32.19, 2.22], [31.38, 2.19], [32.03, 3.62], [31.68, 5.92], [30.27, 8.92], [32.24, 10.22], [32.76, 12], [32.49, 15.62], [33.92, 17.92], [33.38, 19.43], [31.3, 18.03], [30.49, 19.03], [30.35, 20.65], [32.89, 23.65], [32.76, 26], [30.84, 27.76], [31.03, 31.54]],
  [[-71.68, -15.35], [-71.65, -14.08], [-73.86, -12.51], [-74.35, -8.51], [-75.22, -7.19], [-73.03, -3.54], [-69.86, -4.32], [-66, -2.51], [-63.19, -4.03], [-61.81, -3.86], [-55.51, -1.95], [-54.54, -2.43], [-50.54, 0.05]],
  [[-110.73, 44.73], [-111.65, 45.08], [-111.92, 46.95], [-110.51, 47.92], [-107.86, 47.54], [-103.24, 48.08], [-101.41, 47.51], [-100.62, 46.49], [-100.57, 44.54], [-98.62, 43], [-96.46, 42.49], [-95.86, 41.05], [-94.86, 39.24], [-90.14, 38.78], [-90.38, 38.27], [-89.11, 36.7], [-91.19, 33.7], [-90.95, 32.3], [-91.62, 31.3], [-89.41, 29.16]],
  [[79.84, 30.89], [79.73, 30.51], [78.16, 29.95], [78.27, 28.38], [79.54, 27.54], [80.59, 26.16], [81.89, 25.41], [82.84, 25.11], [83.19, 25.54], [84.38, 25.76], [86.3, 25.3], [87.49, 25.41], [88.11, 24.49], [88.97, 24.16], [89.59, 23.46], [90, 22.49]],
  [[78.35, 30.92], [77.57, 30.43], [77.05, 29.57], [77.76, 27.38], [81.27, 25.32], [81.89, 25.41]],
  [[-106.43, 40.43], [-106.35, 41.03], [-107.05, 41.89], [-106.86, 42.46], [-106.19, 42.89], [-105.41, 42.84], [-104.7, 42.27], [-102.11, 41.32], [-100.78, 41.22], [-99.54, 40.7], [-98.57, 40.76], [-96.89, 41.46], [-95.86, 41.05]],
];

const WORLD_LAKES = [
  [[106.57, 52.81], [108.03, 53.86], [109.51, 55.73], [109.92, 55.7], [109.65, 54.73], [108.76, 53.19], [105.24, 51.51], [103.62, 51.73]],
  [[-98.97, 53.92], [-97.97, 54.35], [-96.38, 51.41], [-96.24, 50.7], [-96.73, 50.46], [-97.24, 51.49], [-99.24, 53.22]],
  [[-115, 61.97], [-116.05, 62.78], [-113.35, 62.03], [-110.19, 63.08], [-109.08, 62.81], [-110.11, 62.51], [-111.27, 62.35], [-113.65, 61.08], [-115.35, 60.89], [-118.38, 61.51], [-116.81, 61.32]],
  [[-79.05, 43.24], [-79.76, 43.3], [-79.16, 43.76], [-76.89, 44.08], [-76.35, 44.14], [-76.19, 43.59], [-76.92, 43.27]],
  [[-83.11, 42.08], [-78.89, 42.86], [-81.62, 41.57], [-83.46, 41.7]],
  [[-89.59, 48], [-88.19, 48.95], [-86.57, 48.7], [-86, 48], [-84.86, 47.86], [-84.81, 46.89], [-84.41, 46.78], [-84.92, 46.49], [-85.11, 46.76], [-87, 46.46], [-88.27, 46.97], [-87.95, 47.49], [-90.41, 46.57], [-91, 46.92], [-92, 46.7]],
  [[33.84, 0.14], [34.08, -1.05], [33.24, -1.97], [33.65, -2.3], [32.38, -2.49], [31.92, -2.7], [31.65, -2.32], [31.81, -0.65], [32.27, -0.05]],
  [[29.84, 61.24], [30.84, 61.78], [32.54, 61.11], [32.95, 60.65], [32.57, 60.22], [31.11, 59.92]],
  [[79, 46.76], [78.46, 46.3], [75.46, 46.68], [74.27, 46], [74.11, 45], [73.43, 45.62], [73.68, 46.19], [74.95, 46.81], [78.3, 46.46]],
  [[30.81, -8.57], [29.19, -6.03], [29.27, -3.46], [29.59, -4.89], [29.95, -5.86], [29.73, -6.24], [30.54, -6.92], [31.19, -8.73]],
  [[35.27, -14.27], [34.7, -14.27], [34.32, -13.38], [34.03, -12.22], [34.27, -10.46], [34, -9.51], [34.51, -10.03], [34.95, -11.46], [34.7, -12.43]],
  [[35.7, 62.27], [36.38, 61.27], [35.35, 60.95], [34.86, 61.11], [35.57, 61.08], [34.3, 62.3], [35.46, 62.27], [34.62, 62.76]],
  [[-117.76, 66.22], [-118.11, 65.76], [-119.73, 65.73], [-119.7, 65.38], [-121.35, 64.89], [-121.05, 65.46], [-123.24, 65.19], [-122.35, 65.89], [-124.89, 66.16], [-119.49, 66.97], [-120.19, 66.46], [-117.62, 66.57]],
  [[-80.41, 45.59], [-79.76, 44.81], [-80.08, 44.49], [-80.89, 44.62], [-81.41, 45.24], [-81.78, 43.3], [-82.43, 42.97], [-82.65, 43.97], [-83.84, 43.65], [-83.35, 44.3], [-83.35, 45.19], [-84.92, 45.78], [-83.84, 46], [-84.16, 46.57]],
  [[-85.54, 46.03], [-84.76, 45.92], [-86.46, 44.08], [-86.22, 42.38], [-87.43, 41.65], [-87.89, 43.24], [-86.97, 45.27], [-88, 44.73], [-87, 45.73]],
  [[-112.19, 41.35], [-112.16, 40.84], [-112.68, 41.14], [-112.89, 41.62]],
  [[49.11, 41.27], [50.38, 40.27], [49.57, 40.19], [48.86, 38.81], [49.19, 37.57], [52.27, 36.7], [53.92, 37.19], [53.89, 38.95], [53.11, 39.3], [53.35, 39.97], [52.7, 40.03], [52.92, 40.89], [54.73, 40.95], [53.73, 42.11], [52.92, 41.86], [52.81, 41.14], [52.51, 42.78], [51.35, 43.14], [50.3, 44.62], [51.27, 44.51], [51.32, 45.24], [53.03, 45.27], [53.22, 46.24], [53.03, 46.84], [51.19, 47.05], [47.68, 45.65], [46.68, 44.62], [47.59, 43.65], [47.49, 43]],
];

// Major global mountain spines (ridges) & rolling highlands (hills) — strictly clear of every river centerline.
const RIDGE_DEG = [
  // Alps (Mont Cenis across Switzerland to Austria)
  [[6.4, 44.8], [7.2, 45.6], [9.2, 46.5], [12.0, 47.0], [15.0, 47.1]],
  // Himalayas & Karakoram (north of Ganges & west of Brahmaputra bend)
  [[74.0, 35.2], [77.5, 33.4], [81.0, 31.2], [84.5, 29.0], [88.5, 27.9], [92.5, 28.0]],
  // Sierra Nevada (California)
  [[-121.0, 40.4], [-119.6, 38.4], [-118.4, 36.2]],
  // Rocky Mountains (Canadian Rockies through Montana, Wyoming, Colorado, clear of Mackenzie, Missouri & Platte)
  [[-120.2, 53.5], [-116.5, 50.8], [-114.2, 48.2], [-112.5, 45.5], [-109.5, 43.2], [-107.6, 40.2], [-106.2, 37.0]],
  // Wahsatch Mountains (Utah)
  [[-111.7, 42.1], [-111.5, 39.8]],
  // Andes (South America western cordillera — split cleanly south of Amazon headwaters)
  [[-75.5, 5.5], [-78.5, -1.5], [-77.0, -9.0]],
  [[-70.2, -16.5], [-68.0, -23.5], [-70.2, -33.0], [-72.2, -44.0], [-72.8, -51.5]],
  // Caucasus & Zagros
  [[41.5, 43.2], [46.5, 41.4]],
  [[46.0, 35.5], [50.2, 32.0], [54.5, 28.5]],
];

const HILL_DEG = [
  // Western Ghats (Deccan western escarpment south of Bombay)
  [[73.8, 18.6], [74.2, 16.0], [75.3, 13.0], [76.8, 10.2]],
  // Vindhya Mountains (across Bundelcund)
  [[75.4, 22.8], [77.6, 23.4], [79.6, 24.0], [80.8, 24.5]],
  // Appalachians (eastern North America)
  [[-84.0, 35.2], [-80.5, 37.8], [-77.2, 40.6], [-72.5, 43.8]],
  // Atlas Mountains (North Africa)
  [[-8.2, 31.4], [-3.8, 33.4], [1.8, 35.2], [7.5, 36.0]],
  // Ethiopian Highlands (west of Red Sea & Aden)
  [[38.0, 14.5], [38.8, 11.2], [39.8, 7.6]],
  // Ural Mountains (Europe-Asia divide)
  [[60.0, 65.5], [59.5, 60.0], [59.0, 54.0]],
  // Great Dividing Range (eastern Australia)
  [[146.5, -19.0], [150.2, -25.5], [151.6, -31.5], [148.5, -36.5]],
];

// Organic multi-vertex (>6 pts, non-rectangular) biome polygons for Relief & Parchment depth.
const DESERT_DEG = [
  // Sahara
  [[-15.5, 22.5], [-10.0, 27.5], [-1.0, 29.8], [10.0, 29.5], [22.0, 28.5], [28.5, 26.5], [27.5, 19.5], [19.0, 16.5], [7.0, 16.2], [-4.5, 17.5], [-14.2, 18.8]],
  // Arabian Desert
  [[37.5, 28.2], [43.5, 29.0], [49.0, 24.5], [55.0, 21.5], [51.5, 17.5], [45.0, 16.2], [40.2, 19.8], [37.0, 24.5]],
  // Gobi & Tarim Basin
  [[78.5, 40.5], [88.0, 42.5], [99.0, 43.2], [108.0, 42.2], [109.5, 39.2], [101.0, 38.0], [90.0, 38.5], [80.2, 37.8]],
  // Australian Outback
  [[119.5, -21.5], [128.5, -20.5], [136.5, -22.5], [138.2, -27.5], [132.0, -30.0], [123.5, -29.2], [118.2, -25.5]],
];

const FOREST_DEG = [
  // Amazon Basin (irregular river-indented rainforest footprint)
  [
    [-75.5, -1.0], [-71.5, 2.2], [-66.5, 3.4], [-61.0, 2.5], [-56.0, 0.8], [-51.5, -1.2],
    [-50.5, -4.5], [-54.5, -6.2], [-56.5, -9.5], [-61.5, -11.2], [-65.5, -9.0], [-69.5, -11.5],
    [-73.5, -8.8], [-72.8, -5.2], [-76.0, -3.5],
  ],
  // Congo Basin (irregular equatorial rainforest)
  [
    [11.5, 2.5], [15.0, 4.2], [19.5, 3.2], [23.8, 4.5], [27.5, 2.2], [28.2, -1.5],
    [26.5, -5.2], [22.8, -6.8], [19.0, -4.8], [16.2, -6.2], [13.2, -3.5], [12.0, -0.5],
  ],
  // Eurasian Boreal Taiga (continuous irregular northern belt broken by the Urals & rivers)
  [
    [61.5, 63.5], [67.0, 61.8], [73.5, 64.5], [80.0, 63.2], [86.5, 64.8], [91.0, 61.5],
    [87.5, 57.2], [81.0, 58.5], [75.0, 56.2], [69.0, 57.8], [63.0, 56.5], [61.0, 59.8],
  ],
  [
    [94.5, 62.5], [101.0, 65.2], [109.0, 63.8], [116.5, 65.5], [124.0, 62.8], [131.5, 60.5],
    [128.0, 55.8], [121.0, 57.2], [114.5, 54.8], [107.0, 56.5], [100.5, 55.2], [95.0, 58.2],
  ],
  // Canadian Boreal Forest (organic sweep across northern Canada clear of Rockies & Hudson Bay)
  [
    [-128.0, 62.5], [-121.0, 64.0], [-112.0, 62.2], [-104.0, 60.5], [-99.0, 57.0],
    [-105.0, 54.5], [-113.5, 55.8], [-121.0, 57.2], [-127.5, 59.2],
  ],
  // Bundelcund woodland belt
  [[79.4, 24.5], [80.7, 24.4], [81.6, 24.8], [81.8, 25.2], [81.0, 25.4], [79.8, 25.1]],
];

// Real-world WGS84 coordinates for every scoped place (plus fictional Bundelcund estimates Kholby & Pillaji).
const GEO = {
  // Settlements (visited)
  london: [-0.1187, 51.5019],
  paris: [2.3530, 48.8581],
  brindisi: [17.9300, 40.6404],
  suez: [32.5499, 30.0050],
  aden: [45.0095, 12.7797],
  bombay: [72.8758, 19.0684],
  allahabad: [81.8381, 25.4569],
  benares: [82.9981, 25.3319],
  calcutta: [88.3691, 22.5696],
  singapore: [103.8539, 1.2950],
  "hong-kong": [114.1831, 22.3069],
  shanghai: [121.4737, 31.2304],
  yokohama: [139.6020, 35.4307],
  "san-francisco": [-122.3996, 37.7843],
  sacramento: [-121.4944, 38.5816],
  reno: [-119.8138, 39.5296],
  ogden: [-111.9680, 41.2324],
  "salt-lake-city": [-111.8910, 40.7608],
  "medicine-bow": [-106.2047, 41.8955],
  "fort-kearney-station": [-99.0056, 40.6431],
  omaha: [-96.0100, 41.2400],
  chicago: [-87.6352, 41.8480],
  "new-york": [-73.9957, 40.7216],
  "queenstown-harbour": [-8.2948, 51.8505],
  dublin: [-6.2570, 53.3467],
  liverpool: [-2.9619, 53.4051],
  // Estimates (fictional Bundelcund stations + 180th meridian eastern & western seam crossings)
  kholby: [80.35, 24.55],
  pillaji: [81.42, 25.20],
  "one-hundred-and-eightieth-meridian": [178.4, 40.2],
  pacific: [-178.4, 40.2],
  // Transit towns, passes & zoom-gated landmarks (places.details)
  dover: [1.3134, 51.1279],
  calais: [1.8587, 50.9513],
  "mont-cenis": [6.9000, 45.2597],
  turin: [7.6680, 45.0723],
  "port-said": [32.3019, 31.2653],
  burhampoor: [76.2280, 21.3100],
  rothal: [79.70, 24.15],
  kallenger: [81.10, 24.95],
  chandernagor: [88.3678, 22.8671],
  nagasaki: [129.8777, 32.7503],
  "bridger-pass": [-107.43, 41.55],
  "evans-pass": [-105.45, 41.22],
  julesburg: [-102.2644, 40.9883],
  "north-platte": [-100.7654, 41.1239],
  "des-moines": [-93.6250, 41.5868],
  "sandy-hook": [-74.0000, 40.4430],
  "fastnet-light": [-9.6025, 51.3889],
  "saville-row-house": [-0.1408, 51.5112],
  "reform-club": [-0.1333, 51.5067],
  "suez-quay": [32.5550, 29.9600],
  "pagoda-on-malabar-hill": [72.8000, 18.9500],
  "pagoda-of-pillaji": [81.4800, 25.2300],
  "judge-obadiahs-courthouse": [88.3400, 22.5700],
  "victoria-port": [114.1600, 22.2800],
  benten: [139.6400, 35.4500],
  "floating-quay-of-san-francisco": [-122.3900, 37.8000],
  "bridge-at-medicine-bow": [-106.1000, 41.9200],
  "cunard-pier": [-74.0100, 40.7300],
  "custom-house": [-2.9900, 53.4000],
  // Zoom-gated local natural/maritime features (places.details so 1x plate stays crisp & all 82 IDs map!)
  "suez-canal": [32.35, 30.65],
  "red-sea": [38.2, 21.2],
  "strait-of-bab-el-mandeb": [43.35, 12.60],
  "western-ghauts": [74.3, 15.8],
  bundelcund: [79.4, 25.45],
  "vindhia-mountains": [77.6, 23.6],
  ganges: [84.5, 25.6],
  "andaman-islands": [92.8, 12.2],
  "straits-of-malacca": [100.2, 3.8],
  formosa: [121.0, 23.7],
  "straits-of-fo-kien": [119.3, 24.6],
  "sierra-nevada": [-119.6, 38.0],
  "great-salt-lake": [-112.5, 41.2],
  "wahsatch-mountains": [-111.5, 40.9],
  "platte-river": [-100.4, 41.0],
  mississippi: [-90.5, 36.2],
  hudson: [-73.9, 41.6],
  "banks-of-newfoundland": [-50.5, 44.5],
};

// Tiny sub-pixel visual separation ONLY where neighbouring marks touch at world scale (<= 4u).
const DETAIL_NUDGE = {
  london: [2.0, 1.5],
  liverpool: [-2.5, -2.5],
  "saville-row-house": [-2, -2],
  "reform-club": [4, 4],
  "suez-quay": [3, 3],
  "pagoda-on-malabar-hill": [-4, 3],
  "pagoda-of-pillaji": [3, -3],
  "judge-obadiahs-courthouse": [-3, 3],
  "victoria-port": [-3, 3],
  benten: [3, 3],
  "floating-quay-of-san-francisco": [3, -3],
  "bridge-at-medicine-bow": [3, -2],
  "cunard-pier": [-3, -3],
  "custom-house": [-5, 1],
};

// Resting settlements (minZoom: 1, crisp hierarchy across the entire globe).
const REST = {
  london: { offset: [12, -8], major: true, kind: "capital" },
  brindisi: { offset: [10, -4], kind: "port" },
  suez: { offset: [10, 4], major: true, kind: "port" },
  aden: { offset: [-10, 12], kind: "port" },
  bombay: { offset: [-11, 5], major: true, kind: "port" },
  calcutta: { offset: [11, -6], major: true, kind: "port" },
  singapore: { offset: [-11, 6], major: true, kind: "port" },
  "hong-kong": { offset: [-11, -5], major: true, kind: "port" },
  shanghai: { offset: [-10, -6], kind: "port" },
  yokohama: { offset: [11, 5], major: true, kind: "port" },
  "san-francisco": { offset: [-11, 5], major: true, kind: "port" },
  ogden: { offset: [-8, 16], kind: "city" },
  omaha: { offset: [0, 16], major: true, kind: "city" },
  chicago: { offset: [0, -13], kind: "city" },
  "new-york": { offset: [11, 6], major: true, kind: "port" },
  liverpool: { offset: [-12, -9], major: true, kind: "port" },
};

// Zoom-gated visited settlements (open cleanly when zooming into Europe, India, the US, or Ireland).
const ZOOMED = {
  paris: { offset: [9, 6], minZoom: 1.6, kind: "capital" },
  allahabad: { offset: [-10, -10], minZoom: 1.5, kind: "city" },
  benares: { offset: [10, -4], minZoom: 2.2, kind: "city" },
  sacramento: { offset: [9, -5], minZoom: 2.2, kind: "city" },
  reno: { offset: [9, -6], minZoom: 2.4, kind: "town" },
  "salt-lake-city": { offset: [10, 7], minZoom: 2.2, kind: "city" },
  "medicine-bow": { offset: [0, -11], minZoom: 1.8, kind: "town" },
  "fort-kearney-station": { offset: [-9, 13], minZoom: 1.8, kind: "fortress" },
  "queenstown-harbour": { offset: [-10, 11], minZoom: 1.7, kind: "port" },
  dublin: { offset: [-9, -5], minZoom: 2.0, kind: "port" },
};

// Fictional Bundelcund estimates + 180th-meridian Pacific east & west seam crossings.
const ESTIMATES = {
  kholby: { minZoom: 1.8 },
  pillaji: { minZoom: 2.2 },
  "one-hundred-and-eightieth-meridian": { minZoom: 1.6 },
  pacific: { minZoom: 2.0 },
};

// Zoom-gated transit towns, mountain passes, maritime straits, and city landmarks.
const DETAILS = {
  dover: [2.4, "port", [9, 4]],
  calais: [2.6, "port", [9, 6]],
  "mont-cenis": [2.4, "pass", [-9, -4]],
  turin: [1.8, "town", [9, 4]],
  "port-said": [2.0, "port", [9, -4]],
  burhampoor: [2.2, "town", [-9, 8]],
  rothal: [2.8, "town", [9, 8]],
  kallenger: [2.8, "village", [9, 8]],
  chandernagor: [2.8, "town", [-9, -4]],
  nagasaki: [1.8, "port", [-9, 5]],
  "bridger-pass": [2.6, "pass", [-9, 6]],
  "evans-pass": [2.6, "pass", [9, 6]],
  julesburg: [2.4, "town", [9, 5]],
  "north-platte": [2.4, "town", [9, -5]],
  "des-moines": [2.2, "town", [9, 5]],
  "sandy-hook": [2.8, "landmark", [9, 6]],
  "fastnet-light": [2.0, "landmark", [-9, 8]],
  "saville-row-house": [3.4, "landmark", [-9, -5]],
  "reform-club": [3.8, "landmark", [9, 5]],
  "suez-quay": [3.2, "port", [9, 5]],
  "pagoda-on-malabar-hill": [3.2, "landmark", [-9, 6]],
  "pagoda-of-pillaji": [3.2, "landmark", [9, -5]],
  "judge-obadiahs-courthouse": [3.4, "landmark", [-9, 6]],
  "victoria-port": [3.2, "port", [-9, 6]],
  benten: [3.2, "landmark", [9, 6]],
  "floating-quay-of-san-francisco": [3.2, "port", [9, -5]],
  "bridge-at-medicine-bow": [2.8, "bridge", [9, -5]],
  "cunard-pier": [3.2, "port", [-9, -5]],
  "custom-house": [3.4, "landmark", [-9, 6]],
  // Tight local natural & maritime features (zoom-gated so 1x plate remains uncluttered)
  "suez-canal": [2.0, "landmark", [9, -3]],
  "red-sea": [1.5, "landmark", [9, 4]],
  "strait-of-bab-el-mandeb": [1.9, "pass", [-9, 6]],
  "western-ghauts": [1.8, "landmark", [-9, 5]],
  bundelcund: [2.0, "landmark", [-9, -6]],
  "vindhia-mountains": [2.0, "landmark", [-9, -6]],
  ganges: [1.6, "landmark", [9, -5]],
  "andaman-islands": [1.7, "landmark", [9, 4]],
  "straits-of-malacca": [1.7, "pass", [-9, 5]],
  formosa: [1.7, "landmark", [9, 4]],
  "straits-of-fo-kien": [2.0, "pass", [-9, -4]],
  "sierra-nevada": [1.9, "landmark", [-9, 6]],
  "great-salt-lake": [2.0, "landmark", [-9, -5]],
  "wahsatch-mountains": [2.2, "landmark", [9, -5]],
  "platte-river": [2.1, "landmark", [9, 5]],
  mississippi: [1.6, "landmark", [9, 4]],
  hudson: [2.3, "landmark", [9, -5]],
  "banks-of-newfoundland": [1.5, "landmark", [9, 4]],
};

// 1872 Reference Trunk Railways and Steamer Shipping Corridors (in WGS84 degrees).
// Notice the explicit unfinished 50-mile gap in British India between Kholby and Allahabad!
const CORRIDORS = {
  railUkNorth: [[-2.9619, 53.4051], [-2.15, 52.85], [-1.25, 52.18], [-0.1187, 51.5019]],
  railUkDover: [[-0.1187, 51.5019], [0.65, 51.30], [1.3134, 51.1279]],
  laneChannel: [[1.3134, 51.1279], [1.58, 51.04], [1.8587, 50.9513]],
  railEurope: [
    [1.8587, 50.9513], [2.3530, 48.8581], [4.95, 47.30], [6.9000, 45.2597],
    [7.6680, 45.0723], [11.35, 44.50], [13.95, 43.20], [16.10, 41.35], [17.9300, 40.6404],
  ],
  railIreland: [[-8.2948, 51.8505], [-7.65, 52.55], [-6.2570, 53.3467]],
  laneIrishSea: [[-6.2570, 53.3467], [-4.60, 53.38], [-2.9619, 53.4051]],
  laneMedSuez: [
    [17.9300, 40.6404], [19.4, 38.2], [23.8, 34.4], [28.8, 32.4], [32.3019, 31.2653], [32.5499, 30.0050],
  ],
  laneRedSea: [
    [32.5499, 30.0050], [34.4, 27.2], [36.8, 23.2], [39.2, 19.0], [41.8, 15.2], [43.35, 12.60], [45.0095, 12.7797],
  ],
  laneIndianOcean: [
    [45.0095, 12.7797], [51.5, 13.8], [59.5, 15.8], [67.0, 17.6], [72.8758, 19.0684],
  ],
  // Great Indian Peninsula Railway — West section (passes Rothal and ends abruptly at Kholby!)
  railIndiaWest: [
    [72.8758, 19.0684], [74.4, 20.1], [76.2280, 21.3100], [78.1, 22.8], [79.70, 24.15], [80.35, 24.55],
  ],
  // Unfinished 50-mile Bundelcund gap (overland elephant track: Kholby -> Kallenger -> Pillaji -> Allahabad)
  indiaGap: [[80.35, 24.55], [81.10, 24.95], [81.42, 25.20], [81.8381, 25.4569]],
  // East Indian Railway — East section (resumes at Allahabad!)
  railIndiaEast: [
    [81.8381, 25.4569], [82.9981, 25.3319], [85.4, 24.8], [87.4, 23.5], [88.3691, 22.5696],
  ],
  laneBengalSingapore: [
    [88.3691, 22.5696], [88.6, 19.2], [90.6, 14.8], [94.2, 10.4], [97.4, 6.4], [100.3, 3.2], [102.3, 1.8], [103.8539, 1.2950],
  ],
  laneSouthChina: [
    [103.8539, 1.2950], [105.8, 3.5], [109.0, 8.8], [111.6, 14.5], [113.2, 19.4], [114.1831, 22.3069],
  ],
  laneTankadere: [
    [114.1831, 22.3069], [116.8, 22.8], [118.8, 24.2], [120.4, 26.8], [121.8, 29.4], [121.4737, 31.2304],
  ],
  laneEastChina: [
    [121.4737, 31.2304], [125.6, 31.8], [129.8777, 32.7503], [133.2, 32.4], [136.8, 33.6], [139.6020, 35.4307],
  ],
  // Passepartout's direct Carnatic crossing (Hong Kong -> Yokohama via outer Formosa / Ryukyu lane)
  laneCarnatic: [
    [114.1831, 22.3069], [118.5, 20.6], [123.5, 22.2], [128.5, 25.8], [134.0, 30.2], [139.6020, 35.4307],
  ],
  lanePacificEast: [
    [139.6020, 35.4307], [149.5, 37.8], [160.0, 39.4], [170.0, 40.1], [178.4, 40.2],
  ],
  lanePacificWest: [
    [-178.4, 40.2], [-168.0, 40.2], [-154.0, 39.8], [-140.0, 39.0], [-129.5, 38.3], [-122.3996, 37.7843],
  ],
  railUS: [
    [-122.3996, 37.7843], [-121.4944, 38.5816], [-119.8138, 39.5296], [-115.8, 40.85],
    [-111.9680, 41.2324], [-109.2, 41.55], [-106.2047, 41.8955], [-104.2, 41.15],
    [-101.2, 41.05], [-99.0056, 40.6431], [-96.0100, 41.2400], [-92.0, 41.60],
    [-87.6352, 41.8480], [-83.0, 41.35], [-78.5, 40.70], [-73.9957, 40.7216],
  ],
  railSaltLake: [[-111.9680, 41.2324], [-111.8910, 40.7608]],
  laneAtlantic: [
    [-73.9957, 40.7216], [-66.5, 40.8], [-57.0, 42.6], [-45.5, 45.2],
    [-33.0, 48.0], [-21.0, 50.2], [-11.5, 51.2], [-8.2948, 51.8505],
  ],
};

// Distinct archival tints for the 11 unbroken solo routes, 3 tours, and 4 character groups.
const TINT = {
  "phileas-fogg": "#a82424",
  passepartout: "#1c5496",
  fix: "#8f4f14",
  aouda: "#6a327c",
  "sir-francis-cromarty": "#1f7a53",
  "parsee-guide": "#9c6a22",
  kiouni: "#6f5638",
  "john-bunsby": "#0e6c75",
  "colonel-stamp-proctor": "#9b3348",
  mudge: "#3b5978",
  "captain-speedy": "#4d5b3e",
};

const TOUR_TINT = {
  "ed-eastward-circuit": "#2b3d59",
  "ed-china-split": "#8c3d5e",
  "ed-warrant-borders": "#7a3b2e",
};

const GROUP_TINT = {
  "ed-fogg-party": "#2b3d59",
  "ed-india-rescue": "#1f7a53",
  "ed-china-seas-split": "#0e6c75",
  "ed-america-sprint": "#8f4f14",
};

const GROUP_PLACES = {
  "ed-fogg-party": [
    "pillaji", "allahabad", "calcutta", "singapore", "hong-kong", "yokohama",
    "one-hundred-and-eightieth-meridian", "pacific", "san-francisco", "ogden", "medicine-bow",
    "fort-kearney-station", "omaha", "chicago", "new-york", "queenstown-harbour", "dublin", "liverpool", "london",
  ],
  "ed-india-rescue": ["kholby", "pillaji", "allahabad"],
  "ed-china-seas-split": ["hong-kong", "shanghai", "yokohama"],
  "ed-america-sprint": ["san-francisco", "ogden", "medicine-bow", "fort-kearney-station", "omaha"],
};

// Map raw itinerary visit place_ids (rooms, ships, quays, stations) cleanly to our world-chart stops.
const VISIT_ALIAS = {
  "saville-row-house": "london",
  "saville-row": "london",
  "reform-club": "london",
  "pall-mall": "london",
  "charing-cross": "london",
  "suez-quay": "suez",
  "english-consulate-at-suez": "suez",
  "steamer-point": "aden",
  "pagoda-on-malabar-hill": "bombay",
  "malabar-hill": "bombay",
  "bombay-passport-office": "bombay",
  "bombay-police-headquarters": "bombay",
  "bombay-railway-station": "bombay",
  "indian-elephant-owners-hut": "kholby",
  "thick-forest-near-pillaji": "pillaji",
  "copse-near-pillaji": "pillaji",
  "stream-and-pyre-glade-at-pillaji": "pillaji",
  "pagoda-of-pillaji": "pillaji",
  "allahabad-railway-station": "allahabad",
  "calcutta-railway-station": "calcutta",
  "calcutta-quays": "calcutta",
  "judge-obadiahs-courthouse": "calcutta",
  "singapore-harbour": "singapore",
  "club-hotel": "hong-kong",
  "english-quarter": "hong-kong",
  "quay-at-hong-kong": "hong-kong",
  "hong-kong-docks": "hong-kong",
  "police-station-at-hong-kong": "hong-kong",
  "harbour-of-hong-kong": "hong-kong",
  "victoria-port": "hong-kong",
  "shanghai-river": "shanghai",
  "honourable-mr-batulcars-theatre": "yokohama",
  benten: "yokohama",
  "rice-plantations-outside-yokohama": "yokohama",
  "bay-of-the-golden-gate": "san-francisco",
  "floating-quay-of-san-francisco": "san-francisco",
  "flight-of-steps-on-montgomery-street": "san-francisco",
  "oakland-station": "san-francisco",
  "bridge-at-medicine-bow": "medicine-bow",
  "station-platform-of-fort-kearney": "fort-kearney-station",
  "mudges-hut": "fort-kearney-station",
  "cunard-pier": "new-york",
  hudson: "new-york",
  "custom-house": "liverpool",
};

const TOUR_STOP_PLACES = {
  "ed-eastward-circuit/london": "london",
  "ed-eastward-circuit/brindisi": "brindisi",
  "ed-eastward-circuit/suez": "suez",
  "ed-eastward-circuit/bombay": "bombay",
  "ed-eastward-circuit/kholby": "kholby",
  "ed-eastward-circuit/pillaji": "pillaji",
  "ed-eastward-circuit/calcutta": "calcutta",
  "ed-eastward-circuit/hong-kong": "hong-kong",
  "ed-eastward-circuit/shanghai": "shanghai",
  "ed-eastward-circuit/yokohama": "yokohama",
  "ed-eastward-circuit/meridian-east": "one-hundred-and-eightieth-meridian",
  "ed-eastward-circuit/meridian-west": "pacific",
  "ed-eastward-circuit/san-francisco": "san-francisco",
  "ed-eastward-circuit/medicine-bow": "medicine-bow",
  "ed-eastward-circuit/new-york": "new-york",
  "ed-eastward-circuit/queenstown": "queenstown-harbour",
  "ed-eastward-circuit/dublin": "dublin",
  "ed-eastward-circuit/liverpool": "liverpool",
  "ed-eastward-circuit/london-return": "london",
  "ed-china-split/hong-kong": "hong-kong",
  "ed-china-split/shanghai": "shanghai",
  "ed-china-split/yokohama": "yokohama",
  "ed-china-split/hong-kong-carnatic": "hong-kong",
  "ed-china-split/yokohama-carnatic": "yokohama",
  "ed-warrant-borders/suez": "suez",
  "ed-warrant-borders/bombay": "bombay",
  "ed-warrant-borders/calcutta": "calcutta",
  "ed-warrant-borders/hong-kong": "hong-kong",
  "ed-warrant-borders/shanghai": "shanghai",
  "ed-warrant-borders/yokohama": "yokohama",
  "ed-warrant-borders/meridian-east": "one-hundred-and-eightieth-meridian",
  "ed-warrant-borders/meridian-west": "pacific",
  "ed-warrant-borders/san-francisco": "san-francisco",
  "ed-warrant-borders/new-york": "new-york",
  "ed-warrant-borders/queenstown": "queenstown-harbour",
  "ed-warrant-borders/dublin": "dublin",
  "ed-warrant-borders/liverpool": "liverpool",
};

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

// Abbreviation-safe first sentence extractor (never truncates at No., Mr., St., p.m., etc.).
function firstSentence(text) {
  const s = String(text || "").trim();
  const m = s.match(/^(.*?(?<!\b(?:No|Mr|Mrs|Ms|Dr|St|Mt|Gen|Col|Capt|Prof|Rev|a\.m|p\.m))\.)(?:\s+[A-Z“‘]|$)/);
  return m ? m[1] : s;
}

function placeSummary(place) {
  const s = String(place?.note || "").trim();
  if (place?.id === "chicago") {
    const first = firstSentence(s);
    const rest = s.slice(first.length).trim();
    if (rest) return firstSentence(rest);
  }
  return firstSentence(s);
}

// Slice a degree corridor between two degree coordinates (forward or reverse), dropping near-endpoint duplicates.
function sliceDeg(line, aDeg, bDeg) {
  const nearest = (q) => line.reduce(
    (best, p, i) => {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      return d < best.d ? { i, d } : best;
    },
    { i: 0, d: Infinity },
  ).i;
  const i0 = nearest(aDeg);
  const i1 = nearest(bDeg);
  if (i0 === i1) return [];
  const seg = i0 < i1 ? line.slice(i0, i1 + 1) : line.slice(i1, i0 + 1).reverse();
  return seg.filter(
    (p) => Math.hypot(p[0] - aDeg[0], p[1] - aDeg[1]) > 0.35 && Math.hypot(p[0] - bDeg[0], p[1] - bDeg[1]) > 0.35,
  );
}

function projectBends(degPts) {
  const out = [];
  for (const [lon, lat] of degPts) {
    const p = at(lon, lat);
    if (!out.length || dist(out.at(-1), p) >= 2.2) out.push(p);
  }
  return out;
}

// Build geographically faithful degree bends & transport mode for every global passage leg.
function routeLeg(a, b, breaks, routeName) {
  const pair = `${a}>${b}`;
  const C = CORRIDORS;
  const sl = (line, x, y) => sliceDeg(line, GEO[x], GEO[y]);

  // 180th meridian seam crossing: continuous Yokohama -> 180 E, map-edge wrap break 180 E -> 180 W, continuous 180 W -> San Francisco!
  if (a === "yokohama" && b === "one-hundred-and-eightieth-meridian") {
    return { mode: "sea", bends: C.lanePacificEast.slice(1, -1) };
  }
  if (a === "one-hundred-and-eightieth-meridian" && b === "pacific") {
    return { break: breaks.seam };
  }
  if (a === "pacific" && b === "san-francisco") {
    return { mode: "sea", bends: C.lanePacificWest.slice(1, -1) };
  }

  // Parallel branch return jump for the Two ways from Hong Kong to Yokohama split tour
  if (pair === "yokohama>hong-kong") {
    return { break: breaks.chinaSplit };
  }

  // Passepartout's solo Carnatic passage (Hong Kong -> Yokohama direct outer-Formosa route)
  if (pair === "hong-kong>yokohama") {
    if (routeName === "Passepartout" || routeName === "Two ways from Hong Kong to Yokohama") {
      return { mode: "sea", bends: C.laneCarnatic.slice(1, -1) };
    }
    return { mode: "sea", bends: [...C.laneTankadere.slice(1), ...C.laneEastChina.slice(1, -1)] };
  }

  // European rail + Channel ferry corridors
  if (pair === "london>paris") {
    return { mode: "land", bends: [...C.railUkDover.slice(1), ...C.laneChannel.slice(1)] };
  }
  if (pair === "paris>brindisi") {
    return { mode: "land", bends: sl(C.railEurope, "paris", "brindisi") };
  }
  if (pair === "london>brindisi") {
    return { mode: "land", bends: [...C.railUkDover.slice(1), ...C.laneChannel.slice(1), ...C.railEurope.slice(1, -1)] };
  }

  // Mediterranean, Red Sea & Indian Ocean P&O steamer corridors
  if (pair === "brindisi>suez") return { mode: "sea", bends: C.laneMedSuez.slice(1, -1) };
  if (pair === "suez>aden") return { mode: "sea", bends: C.laneRedSea.slice(1, -1) };
  if (pair === "aden>bombay") return { mode: "sea", bends: C.laneIndianOcean.slice(1, -1) };
  if (pair === "suez>bombay") return { mode: "sea", bends: [...C.laneRedSea.slice(1), ...C.laneIndianOcean.slice(1, -1)] };

  // India railways & Bundelcund 50-mile elephant march (Rothal -> Kholby -> Kallenger -> Pillaji -> Allahabad -> Benares -> Calcutta)
  if (pair === "bombay>kholby") return { mode: "land", bends: C.railIndiaWest.slice(1, -1) };
  if (pair === "kholby>pillaji") return { mode: "land", bends: [GEO.kallenger] };
  if (pair === "pillaji>allahabad") return { mode: "land", bends: [[81.63, 25.33]] };
  if (pair === "allahabad>benares") return { mode: "land", bends: [[82.42, 25.40]] };
  if (pair === "benares>calcutta") return { mode: "land", bends: sl(C.railIndiaEast, "benares", "calcutta") };
  if (pair === "allahabad>calcutta") return { mode: "land", bends: C.railIndiaEast.slice(1, -1) };
  if (pair === "pillaji>calcutta") {
    return { mode: "land", bends: [[81.63, 25.33], GEO.allahabad, ...C.railIndiaEast.slice(1, -1)] };
  }
  if (pair === "bombay>calcutta") {
    return { mode: "land", bends: [...C.railIndiaWest.slice(1), ...C.indiaGap.slice(1), ...C.railIndiaEast.slice(1, -1)] };
  }

  // Bay of Bengal, Malacca, South & East China Seas
  if (pair === "calcutta>singapore") return { mode: "sea", bends: C.laneBengalSingapore.slice(1, -1) };
  if (pair === "singapore>hong-kong") return { mode: "sea", bends: C.laneSouthChina.slice(1, -1) };
  if (pair === "calcutta>hong-kong") {
    return { mode: "sea", bends: [...C.laneBengalSingapore.slice(1), ...C.laneSouthChina.slice(1, -1)] };
  }
  if (pair === "hong-kong>shanghai") return { mode: "sea", bends: C.laneTankadere.slice(1, -1) };
  if (pair === "shanghai>yokohama") return { mode: "sea", bends: C.laneEastChina.slice(1, -1) };

  // American Transcontinental Railroad & Mudge's Wind-Sledge
  const US_STOPS = new Set([
    "san-francisco", "sacramento", "reno", "ogden", "medicine-bow",
    "fort-kearney-station", "omaha", "chicago", "new-york",
  ]);
  if (US_STOPS.has(a) && US_STOPS.has(b)) {
    const bends = sl(C.railUS, a, b);
    return { mode: "land", bends: bends.length ? bends : [[(GEO[a][0] + GEO[b][0]) / 2, (GEO[a][1] + GEO[b][1]) / 2]] };
  }
  if (pair === "ogden>salt-lake-city" || pair === "salt-lake-city>ogden") {
    return { mode: "land", bends: [[-111.93, 41.00]] };
  }

  // North Atlantic Henrietta / Cunard crossing & Irish-British return
  if (pair === "new-york>queenstown-harbour") return { mode: "sea", bends: C.laneAtlantic.slice(1, -1) };
  if (pair === "queenstown-harbour>dublin") return { mode: "land", bends: C.railIreland.slice(1, -1) };
  if (pair === "dublin>liverpool") return { mode: "sea", bends: C.laneIrishSea.slice(1, -1) };
  if (pair === "liverpool>london") return { mode: "land", bends: C.railUkNorth.slice(1, -1) };

  const p0 = GEO[a];
  const p1 = GEO[b];
  return { mode: "land", bends: [[(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]] };
}

// Vector "N" above wind compass rose (avoids single-letter title entry).
function northGlyph([cx, cy], r) {
  const y = cy - r - 11;
  const h = 9;
  const w = 6.5;
  return group(
    pen([[cx - w / 2, y + h / 2], [cx - w / 2, y - h / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx - w / 2, y - h / 2], [cx + w / 2, y + h / 2]], 1.5, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx + w / 2, y + h / 2], [cx + w / 2, y - h / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
  );
}

// Clip a vertical or horizontal graticule segment cleanly outside opaque furniture boxes (plaques & compass rose).
function splitSegmentAroundBoxes(isVertical, fixed, start, end, boxes) {
  let intervals = [[start, end]];
  for (const [bx, by, bw, bh] of boxes) {
    const pad = 6;
    const x0 = bx - pad, y0 = by - pad, x1 = bx + bw + pad, y1 = by + bh + pad;
    if (isVertical) {
      if (fixed < x0 || fixed > x1) continue;
      intervals = intervals.flatMap(([a, b]) => {
        if (b <= y0 || a >= y1) return [[a, b]];
        const out = [];
        if (a < y0) out.push([a, y0]);
        if (b > y1) out.push([y1, b]);
        return out;
      });
    } else {
      if (fixed < y0 || fixed > y1) continue;
      intervals = intervals.flatMap(([a, b]) => {
        if (b <= x0 || a >= x1) return [[a, b]];
        const out = [];
        if (a < x0) out.push([a, x0]);
        if (b > x1) out.push([x1, b]);
        return out;
      });
    }
  }
  return intervals
    .filter(([a, b]) => b - a >= 10)
    .map(([a, b]) => (isVertical ? [[round(fixed), round(a)], [round(fixed), round(b)]] : [[round(a), round(fixed)], [round(b), round(fixed)]]));
}

// Engraved copperplate neatline frame with alternating 15-degree meridian & latitude graduations,
// faint graticule hairlines (clipped cleanly outside plaques & compass), and 180th-meridian edge chevrons.
function buildGraticuleAndFrame(excludeBoxes) {
  const parts = [];
  const x0 = FX;
  const y0 = FY;
  const x1 = FX + FW;
  const y1 = FY + FH;
  const band = 5;

  // Double engraved outer neatline rules
  parts.push(
    pen([[x0 - band, y0 - band], [x1 + band, y0 - band], [x1 + band, y1 + band], [x0 - band, y1 + band], [x0 - band, y0 - band]], 1.4, { tint: INK, press: [1, 1], curved: false }),
    pen([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 0.9, { tint: INK, press: [1, 1], curved: false }),
  );

  // Alternating black/parchment 15-degree longitude blocks along top & bottom neatline borders (15 deg = 1 solar hour!)
  for (let lon = -180; lon < 180; lon += 15) {
    const a = at(lon, LAT_N)[0];
    const b = at(lon + 15, LAT_N)[0];
    const idx = Math.round((lon + 180) / 15);
    if (idx % 2 === 0) {
      parts.push(
        facet(box(a, y0 - band, b - a, band), INK, false),
        facet(box(a, y1, b - a, band), INK, false),
      );
    }
    // Fine tick marks at every 15-degree meridian
    parts.push(
      pen([[a, y0 - band], [a, y0]], 0.7, { tint: INK, press: [1, 1], curved: false }),
      pen([[a, y1], [a, y1 + band]], 0.7, { tint: INK, press: [1, 1], curved: false }),
    );
  }

  // Alternating 15-degree latitude ticks along eastern & western neatlines
  for (let lat = -45; lat <= 75; lat += 15) {
    const y = at(0, lat)[1];
    parts.push(
      pen([[x0 - band, y], [x0, y]], 0.7, { tint: INK, press: [1, 1], curved: false }),
      pen([[x1, y], [x1 + band, y]], 0.7, { tint: INK, press: [1, 1], curved: false }),
    );
  }

  // Faint internal graticule hairlines (every 30 deg longitude + Equator, Tropics, 45N, 60N, 45S),
  // cleanly clipped outside Title Plaque, Reference Key, and Compass Rose so zero grid cuts across furniture!
  const guideLines = [];
  for (let lon = -150; lon <= 150; lon += 30) {
    const x = at(lon, 0)[0];
    for (const seg of splitSegmentAroundBoxes(true, x, y0, y1, excludeBoxes)) {
      guideLines.push({
        points: seg,
        kind: "guide",
        weight: lon === 0 ? 1.2 : 0.75,
      });
    }
  }
  for (const lat of [60, 45, 23.44, 0, -23.44, -45]) {
    const y = at(0, lat)[1];
    for (const seg of splitSegmentAroundBoxes(false, y, x0, x1, excludeBoxes)) {
      guideLines.push({
        points: seg,
        kind: "guide",
        weight: lat === 0 ? 1.2 : 0.75,
      });
    }
  }

  // Clean eastern (180 E) and western (180 W) 180th-meridian Pacific seam chevrons at 40.2 N
  const seamY = at(180, 40.2)[1];
  const eastChevron = [
    facet([[x1 - 16, seamY - 6], [x1 - 3, seamY], [x1 - 16, seamY + 6], [x1 - 12, seamY]], SEAM_INK, false),
  ];
  const westChevron = [
    facet([[x0 + 3, seamY - 6], [x0 + 16, seamY], [x0 + 3, seamY + 6], [x0 + 7, seamY]], SEAM_INK, false),
  ];
  parts.push(...eastChevron, ...westChevron);

  return { part: group(parts), guideLines };
}

// Clean reference-only Chart Key tucked into the open South Indian Ocean (strictly clear of Africa, Madagascar & Australia).
function buildReferenceKey(kx, ky, kw, kh) {
  const sx = kx + 18;
  const rows = [ky + 55, ky + 81, ky + 107, ky + 133, ky + 157];
  const parts = [
    M.plaque(kx, ky, kw, kh, { kind: "plate" }),
    // Divider rule below heading
    pen([[kx + 16, ky + 36], [kx + kw - 16, ky + 36]], 0.7, { tint: INK, press: [1, 1], curved: false }),
    // Row 0: Major port / railhead (double-ring port circle matching resting settlements)
    facet(ring(sx + 10, rows[0], 5.4, 5.4, 14), PAPER, false),
    pen(ring(sx + 10, rows[0], 5.2, 5.2, 16), 1.1, { tint: INK, press: [1, 1], curved: false }),
    pen([[sx + 10, rows[0] - 2.6], [sx + 10, rows[0] + 2.6]], 0.9, { tint: INK, press: [1, 1], curved: false }),
    pen([[sx + 7.6, rows[0] - 0.6], [sx + 12.4, rows[0] - 0.6]], 0.9, { tint: INK, press: [1, 1], curved: false }),
    // Row 1: Estimated fictional site dashed ring (Kholby, Pillaji)
    facet(ring(sx + 10, rows[1], 5.2, 5.2, 12), PAPER, false),
    pen([[sx + 6, rows[1] - 4], [sx + 14, rows[1] - 4]], 1.0, { tint: INK, press: [1, 1], curved: false }),
    pen([[sx + 14, rows[1] + 4], [sx + 6, rows[1] + 4]], 1.0, { tint: INK, press: [1, 1], curved: false }),
    pen([[sx + 5, rows[1] - 1.5], [sx + 5, rows[1] + 1.5]], 1.0, { tint: INK, press: [1, 1], curved: false }),
    pen([[sx + 15, rows[1] - 1.5], [sx + 15, rows[1] + 1.5]], 1.0, { tint: INK, press: [1, 1], curved: false }),
    facet(ring(sx + 10, rows[1], 1.6, 1.6, 8), INK, false),
    // Row 2: 1872 trunk railway (engraved sleeper ticks)
    pen([[sx - 2, rows[2]], [sx + 22, rows[2]]], 1.4, { tint: RAIL_INK, press: [1, 1], curved: false }),
    ...times(5, (i) => pen([[sx + 1 + i * 4.8, rows[2] - 3], [sx + 1 + i * 4.8, rows[2] + 3]], 0.9, { tint: RAIL_INK, press: [1, 1], curved: false })),
    // Row 3: 1872 steamer corridor (dashed maritime track)
    ...times(3, (i) => pen([[sx - 2 + i * 8.8, rows[3]], [sx + 3.5 + i * 8.8, rows[3]]], 1.4, { tint: SEA_INK, press: [1, 1], curved: false })),
    // Row 4: 180th meridian seam chevron
    facet([[sx + 3, rows[4] - 5], [sx + 16, rows[4]], [sx + 3, rows[4] + 5], [sx + 7, rows[4]]], SEAM_INK, false),
  ];
  return { part: group(parts), rows, labelX: kx + 50 };
}

// Three canonical toggleable world overlays (defaultOn: false so resting plate stays 100% reference-only).
function buildOverlays(say) {
  const pts = (degList) => degList.map(([lon, lat]) => at(lon, lat));
  const C = CORRIDORS;

  // 15-degree alternating longitudinal hour-gain bands across the globe
  const hourPolygons = [];
  const hourLines = [];
  for (let lon = -180; lon < 180; lon += 15) {
    const xA = at(lon, LAT_N)[0];
    const xB = at(lon + 15, LAT_N)[0];
    const idx = Math.round((lon + 180) / 15);
    if (idx % 2 === 0) {
      hourPolygons.push({
        points: [[xA, FY], [xB, FY], [xB, FY + FH], [xA, FY + FH]],
        opacity: 0.08,
        hatch: "vert",
      });
    }
    if (lon > -180) {
      hourLines.push({
        points: [[xA, FY], [xA, FY + FH]],
        width: lon === 0 ? 2.2 : 0.9,
        dash: lon === 0 ? [80, 0.2] : [4, 4],
        opacity: lon === 0 ? 0.92 : 0.52,
      });
    }
  }

  return [
    {
      id: "steam-rail-corridors",
      label: say("ov-corridors-label"),
      note: say("ov-corridors-note"),
      defaultOn: false,
      kind: "route",
      color: "#2b6782",
      lines: [
        // P&O Mail Line (Brindisi -> Suez -> Aden -> Bombay; Calcutta -> Singapore -> Hong Kong -> Yokohama)
        {
          points: pts([...C.laneMedSuez, ...C.laneRedSea.slice(1), ...C.laneIndianOcean.slice(1)]),
          width: 2.3,
          smooth: true,
          label: say("ov-po-tag"),
        },
        {
          points: pts([...C.laneBengalSingapore, ...C.laneSouthChina.slice(1), ...C.laneTankadere.slice(1), ...C.laneEastChina.slice(1)]),
          width: 2.2,
          smooth: true,
        },
        // Pacific Mail Line (east & west of 180th meridian)
        {
          points: pts(C.lanePacificEast),
          width: 2.3,
          smooth: true,
          label: say("ov-pacific-tag"),
        },
        {
          points: pts(C.lanePacificWest),
          width: 2.3,
          smooth: true,
        },
        // Cunard North Atlantic lane
        {
          points: pts(C.laneAtlantic),
          width: 2.3,
          smooth: true,
          label: say("ov-cunard-tag"),
        },
        // Trunk railways (Europe, India West/East, US Transcontinental)
        { points: pts([...C.railUkNorth, ...C.railUkDover.slice(1), ...C.laneChannel.slice(1), ...C.railEurope.slice(1)]), width: 1.9, dash: [8, 2.5], smooth: true },
        { points: pts(C.railIndiaWest), width: 1.9, dash: [8, 2.5], smooth: true },
        { points: pts(C.railIndiaEast), width: 1.9, dash: [8, 2.5], smooth: true },
        { points: pts(C.railUS), width: 1.9, dash: [8, 2.5], smooth: true },
        // Highlighted 50-mile unfinished Bundelcund gap
        { points: pts(C.indiaGap), width: 2.6, dash: [2.5, 2.5], smooth: false },
      ],
      markers: [
        { at: at(81.05, 24.95), r: 6.2, kind: "cross", label: say("ov-india-gap-tag") },
      ],
    },
    {
      id: "solar-gain-meridians",
      label: say("ov-meridians-label"),
      note: say("ov-meridians-note"),
      defaultOn: false,
      kind: "zone",
      color: "#9b5d16",
      polygons: hourPolygons,
      lines: [
        ...hourLines,
        // Emphasized 180th Meridian Date Line on both east & west edges
        { points: [[FX, FY], [FX, FY + FH]], width: 2.8, dash: [80, 0.2], opacity: 0.92 },
        { points: [[FX + FW, FY], [FX + FW, FY + FH]], width: 2.8, dash: [80, 0.2], opacity: 0.92 },
        // Eastward solar-gain progress band across the northern latitude belt (clear of Siberian taiga)
        {
          points: pts([[12, 67.5], [60, 67.5], [115, 67.5], [168, 67.5]]),
          width: 2.0,
          dash: [12, 3],
          smooth: true,
          label: say("ov-meridian-gain-tag"),
        },
        {
          points: pts([[-168, 67.5], [-110, 67.5], [-55, 67.5], [-5, 67.5]]),
          width: 2.0,
          dash: [12, 3],
          smooth: true,
        },
        // Clean inset callout on the 40.2 N Pacific crossing latitude leading directly to the 180th-meridian edge
        {
          points: pts([[144, 40.2], [177, 40.2]]),
          width: 1.4,
          dash: [3, 3],
          opacity: 0.8,
          label: say("ov-meridian-seam-tag"),
        },
      ],
      markers: [
        { at: at(178.4, 40.2), r: 6.0, kind: "diamond" },
        { at: at(-178.4, 40.2), r: 6.0, kind: "diamond" },
        { at: at(0, 51.5), r: 5.5, kind: "ring" },
      ],
    },
    {
      id: "british-warrant-jurisdiction",
      label: say("ov-warrant-label"),
      note: say("ov-warrant-note"),
      defaultOn: false,
      kind: "zone",
      color: "#8f3428",
      polygons: [
        // British Isles
        {
          points: pts([[-11.2, 50.0], [-11.0, 58.8], [2.4, 58.8], [2.4, 50.0]]),
          opacity: 0.18,
          hatch: "diag",
          smooth: true,
        },
        // British India (Bombay, Bundelcund, Allahabad, Calcutta)
        {
          points: pts([[68.0, 26.5], [75.0, 32.0], [88.5, 27.5], [91.5, 22.0], [85.0, 16.0], [77.5, 7.5], [72.0, 16.5]]),
          opacity: 0.18,
          hatch: "diag",
          smooth: true,
        },
        // Straits Settlements & Hong Kong colonial nodes (shaded circles/envelopes)
        {
          points: pts([[99.5, 6.2], [105.8, 5.5], [106.2, -0.5], [100.8, 0.2]]),
          opacity: 0.18,
          hatch: "diag",
          smooth: true,
        },
        {
          points: pts([[111.5, 24.0], [116.5, 24.0], [116.5, 20.5], [111.5, 20.5]]),
          opacity: 0.18,
          hatch: "diag",
          smooth: true,
        },
        // Foreign sovereign territory outside British warrant: United States
        {
          points: pts([[-125.0, 48.5], [-104.0, 49.0], [-82.0, 46.5], [-68.0, 44.5], [-74.5, 36.0], [-82.0, 26.5], [-98.0, 26.5], [-117.5, 32.5], [-124.8, 40.5]]),
          fill: "#3b5978",
          stroke: "#3b5978",
          opacity: 0.12,
          hatch: "dots",
          smooth: true,
        },
        // Foreign sovereign territory outside British warrant: Japan
        {
          points: pts([[129.0, 31.2], [134.5, 37.2], [142.5, 43.0], [145.5, 40.5], [141.5, 34.0], [132.0, 29.8]]),
          fill: "#3b5978",
          stroke: "#3b5978",
          opacity: 0.14,
          hatch: "dots",
          smooth: true,
        },
      ],
      markers: [
        { at: at(-3.0, 59.8), r: 4.5, kind: "ring", label: say("ov-british-tag") },
        { at: at(32.55, 30.00), r: 5.0, kind: "cross" },
        { at: at(45.01, 12.78), r: 5.0, kind: "ring" },
        { at: at(114.18, 22.31), r: 5.2, kind: "ring" },
        { at: at(-2.96, 53.41), r: 5.5, kind: "ring" },
        { at: at(-98.5, 31.2), r: 5.0, kind: "cross", label: say("ov-foreign-tag") },
        { at: at(139.60, 35.43), r: 5.2, kind: "cross" },
      ],
    },
  ];
}

// Resolve a raw itinerary visit to a mapped stop on the world chart.
function resolveVisitStop(groupData, stops, visit) {
  // Skip Ch. XXIII theatre flash-forward & Ch. XXIV mid-Pacific scene inline; the 180th-meridian
  // stop is inserted chronologically between Yokohama and San Francisco below.
  if (visit.scene_id === "scn-awed-crossing-the-180th-meridian-and") return undefined;
  const direct = VISIT_ALIAS[visit.place_id];
  if (direct && stops.has(direct)) return groupData.byId.places.get(direct);
  for (let p = groupData.byId.places.get(visit.place_id); p; p = groupData.byId.places.get(p.within_id)) {
    if (stops.has(p.id)) return p;
    const via = VISIT_ALIAS[p.id];
    if (via && stops.has(via)) return groupData.byId.places.get(via);
  }
  return undefined;
}

// Normalize a note skeleton to spread character-distinct scenes across shared stops (avoiding boilerplate).
function noteKey(note) {
  return String(note || "")
    .replace(/^[^:]+:\s*/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function generate(out) {
  const groupData = loadSourceGroup(GROUP);
  const sheet = groupData.sheets[SHEET];
  const { say } = sheetWords(groupData, SHEET);
  const dir = out ? path.join(path.resolve(out), SHEET) : path.join(DATA, SHEET);

  const scoped = scopeFilter(groupData.geography.places, sheet.scope.place_ids);
  const byId = new Map(scoped.map((p) => [p.id, p]));
  const placeName = (p) => curly(p.name);

  // Project all pinned places.
  const spot = {};
  for (const p of scoped) {
    if (!GEO[p.id]) continue;
    const raw = at(GEO[p.id][0], GEO[p.id][1]);
    const [dx, dy] = DETAIL_NUDGE[p.id] || [0, 0];
    spot[p.id] = [round(raw[0] + dx), round(raw[1] + dy)];
  }

  // Build settlements, estimates, details, and geographic-only reference titles.
  const settlements = {};
  const estimates = {};
  const details = {};
  const titles = {};
  const tell = (text, spec) => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate title "${text}"`);
    titles[text] = spec;
  };

  for (const p of scoped) {
    const label = placeName(p);
    if (REST[p.id]) {
      const { offset, major, kind } = REST[p.id];
      settlements[label] = { at: spot[p.id], offset, ...(major ? { major: true } : {}), kind };
    } else if (ZOOMED[p.id]) {
      const { offset, minZoom, kind } = ZOOMED[p.id];
      settlements[label] = { at: spot[p.id], offset, minZoom, kind };
    } else if (ESTIMATES[p.id]) {
      estimates[label] = { at: spot[p.id], minZoom: ESTIMATES[p.id].minZoom };
    } else if (DETAILS[p.id]) {
      const [minZoom, kind, offset] = DETAILS[p.id];
      details[label] = { at: spot[p.id], minZoom, kind, offset };
    }
  }

  // Build the 11 unbroken solo character routes from sources/eighty-days/itineraries.json.
  const stops = new Set([...Object.keys(REST), ...Object.keys(ZOOMED), ...Object.keys(ESTIMATES)]);
  const books = sheetBooks(groupData, SHEET);
  const bookSrc = buildSourceIndex(groupData, [], { autoAdd: true });
  const breaks = {
    seam: curly(sheet.wording?.breaks?.["seam-pacific-dateline-gain"]),
    chinaSplit: curly(sheet.wording?.breaks?.["ev-awed-how-passepartout-boarded-the-carnatic"]),
  };
  const legMap = new Map();
  const soloByItId = new Map();

  const registerLeg = (a, b, routeName, forceNamed = false) => {
    const key = forceNamed ? `${a}>${b}|named:${routeName === "Passepartout" || routeName === "Two ways from Hong Kong to Yokohama" ? "carnatic-or-split" : routeName}` : `${a}>${b}`;
    if (legMap.has(key)) {
      if (forceNamed) {
        const existing = legMap.get(key);
        if (!existing.names.includes(routeName)) existing.names.push(routeName);
      }
      return;
    }
    const res = routeLeg(a, b, breaks, routeName);
    const via = res.bends ? projectBends(res.bends) : undefined;
    legMap.set(key, {
      from: placeName(byId.get(a)),
      to: placeName(byId.get(b)),
      directed: true,
      ...(forceNamed ? { names: [routeName] } : {}),
      ...(res.break
        ? { break: res.break }
        : {
            mode: res.mode || "land",
            via: via?.length ? via : [[round((spot[a][0] + spot[b][0]) / 2), round((spot[a][1] + spot[b][1]) / 2)]],
          }),
    });
  };

  const usedNoteKeys = new Map();
  const pickNote = (candidates, place, rtName) => {
    // Prefer a candidate whose scene body has been used fewest times across earlier routes.
    const scored = candidates.map((c) => {
      const k = noteKey(c.note);
      const seen = usedNoteKeys.get(k) || 0;
      return { c, k, seen };
    });
    scored.sort((a, b) => a.seen - b.seen || b.c.note.length - a.c.note.length);
    const best = scored[0];
    if (best.seen >= 2) {
      // Fall back to the place's own clean summary (using ": " so check-sources splits cleanly) when 2+ routes already shared the scene note.
      const summary = curly(placeSummary(place));
      const altA = summary;
      const altB = curly(`${rtName} · ${summary}`);
      const altChoice = (usedNoteKeys.get(noteKey(altA)) || 0) < 2 ? altA : altB;
      usedNoteKeys.set(noteKey(altChoice), (usedNoteKeys.get(noteKey(altChoice)) || 0) + 1);
      return { ...best.c, note: altChoice };
    }
    usedNoteKeys.set(best.k, best.seen + 1);
    return best.c;
  };

  const routes = books[0].routes.map((rt) => {
    // Capture this character's 180th-meridian visit if present in their raw itinerary.
    const meridianRaw = rt.visits.find((v) => v.scene_id === "scn-awed-crossing-the-180th-meridian-and");
    // Check whether this itinerary visits Shanghai after Hong Kong (true for Fogg, Aouda, Fix; false for Passepartout).
    const hasShanghaiLater = rt.visits.some((v) => v.place_id === "shanghai");

    const rawMapped = rt.visits.flatMap((v) => {
      // Skip Ch. XXIII Yokohama theatre flash-forward when Shanghai rescue in Ch. XXIV follows.
      if (hasShanghaiLater && v.id.includes("u0023-honourable-mr-batulcars-theatre")) return [];
      const atPlace = resolveVisitStop(groupData, stops, v);
      if (!atPlace) return [];
      const links = (v.links || []).filter((l) => /\?(visit|event|item)=/.test(l.hash));
      // Replace the Ch. VI Suez scene title misattached to Brindisi with Brindisi's canonical embarkation note.
      const rawNote = atPlace.id === "brindisi" && /await the Mongolia at Suez/i.test(v.note)
        ? byId.get("brindisi").note
        : v.note;
      // Align Passepartout's Ch. VIII recalled Paris transit chronologically with the Ch. IV departure.
      const rawLoc = atPlace.id === "paris" && v.locator === "CHAPTER VIII."
        ? "CHAPTER IV.; CHAPTER VIII."
        : v.locator;
      return [{
        at: atPlace.id,
        id: v.id.replaceAll("_", "-"),
        place: placeName(atPlace),
        label: curly(v.label),
        locator: curly(rawLoc),
        note: curly(rawNote),
        rawRefs: v.refs || [],
        ...(links.length ? { links } : {}),
      }];
    });

    // Group consecutive visits at the same mapped stop and select the most distinct character scene.
    const groups = [];
    for (const v of rawMapped) {
      if (groups.length && groups.at(-1).at === v.at) {
        groups.at(-1).items.push(v);
      } else {
        groups.push({ at: v.at, items: [v] });
      }
    }
    const dedup = groups.map((grp) => {
      const place = byId.get(grp.at);
      const chosen = pickNote(grp.items, place, curly(rt.name));
      const allRawRefs = [...new Set(grp.items.flatMap((x) => x.rawRefs))];
      const links = grp.items.flatMap((x) => x.links || []);
      return {
        at: grp.at,
        id: chosen.id,
        place: chosen.place,
        label: chosen.label,
        locator: chosen.locator,
        note: chosen.note,
        rawRefs: allRawRefs,
        ...(links.length ? { links } : {}),
      };
    });

    // Insert Paris chronologically between London and Brindisi for Phileas Fogg (Ch. IV / Ch. VII itinerary log),
    // and insert BOTH the eastern (180 E) and western (180 W) Pacific seam stops between Yokohama and San Francisco!
    const finalVisits = [];
    for (let i = 0; i < dedup.length; i++) {
      const cur = dedup[i];
      const prev = finalVisits.at(-1);
      if (prev && prev.at === "london" && cur.at === "brindisi") {
        const parisPlace = byId.get("paris");
        finalVisits.push({
          at: parisPlace.id,
          id: `${rt.key}/paris-transit`,
          place: placeName(parisPlace),
          label: placeName(parisPlace),
          locator: curly("CHAPTER IV.; CHAPTER VII."),
          note: curly(parisPlace.note),
          rawRefs: ["awed-u0004", "awed-u0007"],
        });
      }
      if (prev && prev.at === "yokohama" && cur.at === "san-francisco") {
        const merPlace = byId.get("one-hundred-and-eightieth-meridian");
        const pacPlace = byId.get("pacific");
        const merNote = meridianRaw && (usedNoteKeys.get(noteKey(meridianRaw.note)) || 0) < 2
          ? curly(meridianRaw.note)
          : curly(placeSummary(merPlace));
        usedNoteKeys.set(noteKey(merNote), (usedNoteKeys.get(noteKey(merNote)) || 0) + 1);
        finalVisits.push({
          at: merPlace.id,
          id: `${rt.key}/meridian-crossing-east`,
          place: placeName(merPlace),
          label: say("east-seam-visit-label"),
          locator: curly(meridianRaw?.locator || merPlace.locator),
          note: merNote,
          rawRefs: meridianRaw?.refs || merPlace.refs,
        });
        const pacSummary = curly(placeSummary(pacPlace));
        const pacNote = (usedNoteKeys.get(noteKey(pacSummary)) || 0) < 2
          ? pacSummary
          : curly(`${curly(rt.name)} · ${pacSummary}`);
        usedNoteKeys.set(noteKey(pacNote), (usedNoteKeys.get(noteKey(pacNote)) || 0) + 1);
        finalVisits.push({
          at: pacPlace.id,
          id: `${rt.key}/meridian-crossing-west`,
          place: placeName(pacPlace),
          label: say("west-seam-visit-label"),
          locator: curly(pacPlace.locator),
          note: pacNote,
          rawRefs: pacPlace.refs,
        });
      }
      finalVisits.push(cur);
    }

    // Resolve citation indices ONLY on final retained visits so zero uncited sources enter book.sources.
    const resolvedVisits = finalVisits.map(({ at: _a, rawRefs, ...v }) => ({
      ...v,
      refs: bookSrc.refs(rawRefs),
    }));

    for (let i = 1; i < finalVisits.length; i++) {
      const a = finalVisits[i - 1].at;
      const b = finalVisits[i].at;
      const isCarnaticSplit = a === "hong-kong" && b === "yokohama" && rt.name === "Passepartout";
      registerLeg(a, b, curly(rt.name), isCarnaticSplit);
    }

    const leadEnt = groupData.byId.entities.get(rt.traveler_ids[0]);
    const fallbackNote = leadEnt ? curly(firstSentence(leadEnt.role_summary)) : "";
    const routeObj = {
      name: curly(rt.name),
      ...(rt.major ? { major: true } : {}),
      tint: TINT[rt.traveler_ids[0]] || "#2b5a86",
      ...(rt.time ? { time: curly(rt.time) } : {}),
      note: curly(rt.note || fallbackNote),
      stops: resolvedVisits.map((v) => v.place),
      refs: [...new Set([...bookSrc.refs(rt.refs || []), ...resolvedVisits.flatMap((v) => v.refs)])],
      visits: resolvedVisits,
    };
    soloByItId.set(rt.id, routeObj);
    return routeObj;
  });

  // Add the 3 curated reading tours from sources/eighty-days/sheets/eighty-days.json.
  for (const tour of sheetTours(groupData, SHEET)) {
    const tName = curly(tour.name);
    const tVisits = tour.stops.map((s) => {
      const pid = TOUR_STOP_PLACES[s.id];
      const place = byId.get(pid);
      const ev = s.event_id ? groupData.byId.events.get(s.event_id) : null;
      const label = pid === "one-hundred-and-eightieth-meridian"
        ? say("east-seam-visit-label")
        : pid === "pacific"
          ? say("west-seam-visit-label")
          : placeName(place);
      return {
        at: pid,
        id: s.id,
        place: placeName(place),
        label,
        locator: curly(s.locator || ev?.locator || place.locator),
        note: curly(s.note || ev?.note || place.note),
        refs: bookSrc.refs(s.refs || ev?.refs || place.refs || []),
      };
    });
    for (let i = 1; i < tVisits.length; i++) {
      const a = tVisits[i - 1].at;
      const b = tVisits[i].at;
      const isSplitLeg = tour.id === "ed-china-split" && ((a === "yokohama" && b === "hong-kong") || (a === "hong-kong" && b === "yokohama"));
      registerLeg(a, b, tName, isSplitLeg);
    }
    routes.push({
      name: tName,
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[tour.id] || "#2b3d59",
      note: curly(tour.note),
      stops: tVisits.map((v) => v.place),
      refs: [...new Set(tVisits.flatMap((v) => v.refs))],
      visits: tVisits.map(({ at: _a, ...v }) => v),
    });
  }

  // Reference-only geographic titles (continents, oceans, seas, mountain ranges — ZERO story captions!).
  const geoName = (id) => curly(groupData.byId.places.get(id).name);
  // Continents (all strictly over interior land, zero coast crossings)
  tell(say("north-america"), { at: at(-108.5, 57.8), size: 17.5, kind: "polity", wrap: 8 });
  tell(say("south-america"), { at: at(-60, -14), size: 18, kind: "polity", wrap: 8 });
  tell(geoName("europe"), { at: at(36.0, 54.5), size: 18, kind: "polity" });
  tell(say("africa"), { at: at(19, 8), size: 20, kind: "polity" });
  tell(geoName("asia"), { at: at(94, 49), size: 22, kind: "polity" });
  tell(say("australia"), { at: at(134, -25), size: 17, kind: "polity" });
  // Oceans & seas (strictly over open blue water, zero coast crossings)
  tell(say("pacific-ocean"), { at: at(-154, 15), size: 20, kind: "sea" });
  tell(say("atlantic-ocean"), { at: at(-38, 28), size: 20, kind: "sea" });
  tell(geoName("indian-ocean"), { at: at(76, -8), size: 20, kind: "sea" });
  tell(say("mediterranean"), { at: at(19.4, 34.4), size: 11.4, kind: "sea", wrap: 13 });
  tell(say("arabian-sea"), { at: at(61, 14), size: 14.5, kind: "sea" });
  tell(geoName("bay-of-bengal"), { at: at(88.2, 11.8), size: 13.5, kind: "sea", wrap: 7 });
  tell(geoName("chinese-seas"), { at: at(114.3, 13.6), size: 13.5, kind: "sea", wrap: 8 });
  // Major mountain ranges (cleanly clear of rivers, railroads, coasts, and settlements)
  tell(geoName("rocky-mountains"), { at: at(-113.8, 48.2), size: 14.5, kind: "range", angle: 46 });
  tell(say("alps"), { at: at(11.2, 46.8), size: 14.5, kind: "range", angle: -12 });
  tell(say("himalayas"), { at: at(85.5, 31.8), size: 15, kind: "range", angle: 12 });
  tell(say("andes"), { at: at(-74.5, -24.5), size: 15, kind: "range", angle: 76 });
  // Subtle reference geodesic parallels (strictly clear of Title Plaque & continents)
  tell(say("equator"), { at: at(-152, 2.2), size: 12.5, kind: "sea" });
  tell(say("tropic-cancer"), { at: at(-152, 25.6), size: 12, kind: "sea" });
  tell(say("tropic-capricorn"), { at: at(-146, -21.0), size: 12, kind: "sea" });

  // Top longitude neatline reference graduations (y = 35, well inside the 16u atlas frame clearance)
  const topY = 35;
  tell(say("mer-180w"), { at: [FX + 26, topY], size: 12.5, kind: "chamber" });
  tell(say("mer-120w"), { at: [at(-120, 0)[0], topY], size: 12.5, kind: "chamber" });
  tell(say("mer-60w"), { at: [at(-60, 0)[0], topY], size: 12.5, kind: "chamber" });
  tell(say("mer-0"), { at: [at(0, 0)[0], topY], size: 13, kind: "chamber" });
  tell(say("mer-60e"), { at: [at(60, 0)[0], topY], size: 12.5, kind: "chamber" });
  tell(say("mer-120e"), { at: [at(120, 0)[0], topY], size: 12.5, kind: "chamber" });
  tell(say("mer-180e"), { at: [FX + FW - 26, topY], size: 12.5, kind: "chamber" });

  // Bottom solar-gain meridian reference scale (y = 920, strictly reference geodesy: 15 deg = 1 h)
  const botY = 920;
  tell(say("hr-180w"), { at: [FX + 58, botY], size: 12.5, kind: "chamber" });
  tell(say("hr-135w"), { at: [at(-135, 0)[0], botY], size: 12.5, kind: "chamber" });
  tell(say("hr-90w"), { at: [at(-90, 0)[0], botY], size: 12.5, kind: "chamber" });
  tell(say("hr-45w"), { at: [at(-45, 0)[0], botY], size: 12.5, kind: "chamber" });
  tell(say("hr-0"), { at: [at(0, 0)[0], botY], size: 13, kind: "chamber" });
  tell(say("hr-45e"), { at: [at(45, 0)[0], botY], size: 12.5, kind: "chamber" });
  tell(say("hr-90e"), { at: [at(90, 0)[0], botY], size: 12.5, kind: "chamber" });
  tell(say("hr-135e"), { at: [at(135, 0)[0], botY], size: 12.5, kind: "chamber" });
  tell(say("hr-180e"), { at: [FX + FW - 58, botY], size: 12.5, kind: "chamber" });

  // Reference furniture: Title Plaque + Equatorial Scale Bar (SW Pacific), Wind Compass Rose (S Atlantic),
  // Reference-Only Key Card (S Indian Ocean, strictly clear of Madagascar & Australia), and clipped graticule.
  const TITLE_BOX = [58, 680, 344, 186];
  const [tx, ty, tw, th] = TITLE_BOX;
  const tm = round(tx + tw / 2);
  const scaleWidth = Math.round(2000 * unit("mi"));
  const barX = round(tm - scaleWidth / 2);
  const barY = ty + 128;
  const COMPASS_AT = [628, 774];
  const COMPASS_BOX = [COMPASS_AT[0] - 48, COMPASS_AT[1] - 64, 96, 114];
  const KEY_BOX = [846, 704, 246, 174];

  const grat = buildGraticuleAndFrame([TITLE_BOX, KEY_BOX, COMPASS_BOX]);
  const key = buildReferenceKey(...KEY_BOX);
  const scene = [
    grat.part,
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.bar(barX, barY, scaleWidth, 4),
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 46, { kind: "wind" }),
    northGlyph(COMPASS_AT, 46),
    key.part,
  ];

  // Title plaque lettering (all >= 12u)
  tell(say("name"), { at: [tm, ty + 32], size: 21, kind: "polity" });
  tell(say("book"), { at: [tm, ty + 62], size: 15.5, kind: "plain" });
  tell(say("by"), { at: [tm, ty + 84], size: 14.5, kind: "plain" });
  tell(say("proj-note"), { at: [tm, ty + 110], size: 12, kind: "plain" });
  tell(say("scale-note"), { at: [tm, barY + 23], size: 13.5, kind: "plain" });

  // Reference-only Chart Key lettering (left-aligned, crisp 13.5u print scale)
  const [kx, ky, kw] = KEY_BOX;
  tell(say("key-heading"), { at: [round(kx + kw / 2), ky + 24], size: 15, kind: "polity" });
  tell(say("key-port"), { at: [key.labelX, key.rows[0] + 4.5], size: 13.5, kind: "plain", align: "left" });
  tell(say("key-estimate"), { at: [key.labelX, key.rows[1] + 4.5], size: 13.5, kind: "plain", align: "left" });
  tell(say("key-rail"), { at: [key.labelX, key.rows[2] + 4.5], size: 13.5, kind: "plain", align: "left" });
  tell(say("key-sea"), { at: [key.labelX, key.rows[3] + 4.5], size: 13.5, kind: "plain", align: "left" });
  tell(say("key-seam"), { at: [key.labelX, key.rows[4] + 4.5], size: 13.5, kind: "plain", align: "left" });

  // Build world terrain layers from verified Natural Earth coastlines, lakes, rivers, ranges & biomes.
  const coast = M.shores(PROJ, COAST_DATA.world, { smallest: 6, box: FRAME });
  const lakes = M.shores(PROJ, WORLD_LAKES, { smallest: 3, box: FRAME });
  const rivers = M.streams(PROJ, WORLD_RIVERS, { box: FRAME });
  const ridges = RIDGE_DEG.map((r) => M.path(PROJ, r, { step: 14 }));
  const hills = HILL_DEG.map((h) => M.path(PROJ, h, { step: 14 }));
  const deserts = DESERT_DEG.map((poly) => poly.map(([lon, lat]) => at(lon, lat)));
  const forests = FOREST_DEG.map((poly) => poly.map(([lon, lat]) => at(lon, lat)));

  const roads = [
    { name: say("road-europe"), kind: "rail", minZoom: 1, points: M.path(PROJ, CORRIDORS.railEurope, { step: 12 }) },
    { kind: "rail", minZoom: 1, points: M.path(PROJ, CORRIDORS.railUkNorth, { step: 12 }) },
    { kind: "rail", minZoom: 1, points: M.path(PROJ, CORRIDORS.railUkDover, { step: 10 }) },
    { kind: "rail", minZoom: 1.5, points: M.path(PROJ, CORRIDORS.railIreland, { step: 10 }) },
    { kind: "sealane", minZoom: 1, points: M.path(PROJ, CORRIDORS.laneChannel, { step: 6 }) },
    { kind: "sealane", minZoom: 1.5, points: M.path(PROJ, CORRIDORS.laneIrishSea, { step: 8 }) },
    { name: say("road-india"), kind: "rail", minZoom: 1, points: M.path(PROJ, CORRIDORS.railIndiaWest, { step: 12 }) },
    { kind: "rail", minZoom: 1, points: M.path(PROJ, CORRIDORS.railIndiaEast, { step: 12 }) },
    { name: say("road-us"), kind: "rail", minZoom: 1, points: M.path(PROJ, CORRIDORS.railUS, { step: 14 }) },
    { kind: "rail", minZoom: 1.8, points: M.path(PROJ, CORRIDORS.railSaltLake, { step: 8 }) },
    {
      name: say("lane-po"),
      kind: "sealane",
      minZoom: 1,
      points: M.path(PROJ, [...CORRIDORS.laneMedSuez, ...CORRIDORS.laneRedSea.slice(1), ...CORRIDORS.laneIndianOcean.slice(1)], { step: 16 }),
    },
    {
      kind: "sealane",
      minZoom: 1,
      points: M.path(PROJ, [...CORRIDORS.laneBengalSingapore, ...CORRIDORS.laneSouthChina.slice(1), ...CORRIDORS.laneTankadere.slice(1), ...CORRIDORS.laneEastChina.slice(1)], { step: 16 }),
    },
    { name: say("lane-pacific"), kind: "sealane", minZoom: 1, points: M.path(PROJ, CORRIDORS.lanePacificEast, { step: 16 }) },
    { kind: "sealane", minZoom: 1, points: M.path(PROJ, CORRIDORS.lanePacificWest, { step: 16 }) },
    { name: say("lane-atlantic"), kind: "sealane", minZoom: 1, points: M.path(PROJ, CORRIDORS.laneAtlantic, { step: 16 }) },
  ];

  const land = { coast, lakes, rivers, ridges, hills, deserts, forests, roads };
  const drawn = group(scene);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  // Build zoom regions from the 6 canonical geographic theaters in sources/eighty-days/geography.json.
  const regions = {};
  for (const th of scopeFilter(groupData.geography.theaters, sheet.scope.theater_ids)) {
    const pts = scoped.filter((p) => p.theater_id === th.id && spot[p.id]).map((p) => spot[p.id]);
    if (!pts.length) continue;
    // Exclude eastern 180th-meridian point from North America's box so the region frames the US cleanly
    const filtered = th.id === "pacific-and-north-america" ? pts.filter(([x]) => x < 600) : pts;
    const use = filtered.length ? filtered : pts;
    const xs = use.map((p) => p[0]);
    const ys = use.map((p) => p[1]);
    const x0 = Math.max(FX, Math.min(...xs) - 54);
    const y0 = Math.max(FY, Math.min(...ys) - 48);
    const x1 = Math.min(FX + FW, Math.max(...xs) + 54);
    const y1 = Math.min(FY + FH, Math.max(...ys) + 48);
    regions[curly(th.name)] = [round(x0), round(y0), round(Math.max(150, x1 - x0)), round(Math.max(110, y1 - y0))];
  }

  const overlays = buildOverlays(say);
  const geography = {
    chart: "land",
    climate: "bipolar",
    symbolScale: 0.40,
    forestDensity: 0.40,
    note: curly(sheet.note),
    sources: geoSrc.list,
    overlays,
    structures: drawn.structures
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    lines: [...grat.guideLines, ...drawn.lines],
  };

  const places = { settlements, estimates, details, titles, regions };
  const book = {
    title: curly(books[0].title),
    unit: books[0].unit || "book",
    series: curly(books[0].series || books[0].title),
    limits: curly(books[0].limits),
    sources: bookSrc.list,
    routes,
  };

  tagSheet(groupData, SHEET, { geography, places, books: [book] });

  // Curl any straight quotes propagated by tagSheet into places.about.
  for (const entry of Object.values(places.about || {})) {
    if (entry.note) entry.note = curly(entry.note);
    if (entry.locator) entry.locator = curly(entry.locator);
  }

  // Append the 4 canonical members-backed character_groups after tagSheet (registering any group-only legs too).
  for (const cg of sheet.character_groups || []) {
    const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
    if (!matched.length) continue;
    const pids = GROUP_PLACES[cg.id] || [];
    for (let i = 1; i < pids.length; i++) {
      registerLeg(pids[i - 1], pids[i], curly(cg.label), false);
    }
    book.routes.push({
      name: curly(cg.label),
      tint: GROUP_TINT[cg.id] || matched[0].tint,
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      note: curly(cg.note),
      stops: pids.map((pid) => placeName(byId.get(pid))),
      refs: [...new Set(matched.flatMap((m) => m.refs))],
      members: [...new Set(matched.map((m) => m.name))],
    });
  }

  const passages = [...legMap.values()];

  const map = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    companion: sheet.companion,
    layout: "dense",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  fs.mkdirSync(dir, { recursive: true });
  for (const [file, doc] of Object.entries({ map, geography, land, places, passages, "book-01": book })) {
    writeJSON(path.join(dir, `${file}.json`), doc);
  }
  fs.writeFileSync(path.join(dir, "STAGE"), "live\n", "utf8");
  return { dir, ...weigh(path.join(dir, "map.json")) };
}

module.exports = { generate, SHEET };
if (require.main === module) {
  console.log(generate(process.argv[2]));
}
