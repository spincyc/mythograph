// node tools/generators/baroque-cycle.js [data/baroque-cycle[-VIEW]]
// No argument rebuilds the four views from the checked sources and the shore below.
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const M = require("../kit/map");
const { tree, bands } = require("../kit/tree");
const { fitProjection } = require("../fit-projection");
const locations = require("../../data/volume-locations.json");
const plates = require("../../data/plates/stephenson.json");
const ids = ["quicksilver", "the-confusion", "the-system-of-the-world"];
const titles = ["Quicksilver", "The Confusion", "The System of the World"];
const common = {
  title: "The Baroque Cycle", author: "Neal Stephenson", category: "Science fiction",
  companion: "baroque-cycle", preview: [0, 0, 1400, 960],
};
const url = (book, i) => plates[ids[book]].sources[i][1];
const [boston, memory, beach, letters, coach, juncto] = [url(0,0), url(0,1), url(1,0), url(1,1), url(2,0), url(1,3)];
const primary = [boston, memory, beach, letters, coach];
const claim = (book, locator, refs, note) => ({ books: [titles[book]], locator, refs, note });
const volume = (i, sources, limits, routes = []) => ({ title: titles[i], sources, limits, routes });
const unique = xs => [...new Set(xs)];
const points = (x, y, r, n) => K.ring(x, y, r, r, n).map(p => p.map(K.round));

// Natural Earth v5.1.2, ne_50m_land.geojson. Keep the clipped degrees offline.
// M.trace(file, [-13,48,4,56], { reach: 0.016, islands: 0.012 }).land
const shores =
[
  [
    [-3.47,56], [-3.05,55.95], [-2.91,56], [-2.5,56], [-2.15,55.9], [-1.66,55.57], [-1.42,55.03], [-1.23,54.7],
    [-1.15,54.65], [-0.67,54.5], [-0.37,54.28], [-0.08,54.12], [-0.21,54.02], [-0.17,53.94], [0.12,53.61],
    [0.04,53.64], [-0.07,53.64], [-0.27,53.74], [-0.66,53.72], [-0.29,53.69], [0.13,53.47], [0.27,53.34],
    [0.36,53.16], [0.3,53.08], [0.05,52.91], [0.28,52.81], [0.38,52.83], [0.56,52.97], [1.06,52.96], [1.27,52.92],
    [1.38,52.89], [1.66,52.75], [1.72,52.68], [1.74,52.58], [1.75,52.47], [1.59,52.12], [1.41,51.99], [1.32,51.96],
    [1.23,51.97], [1.27,51.9], [1.27,51.85], [1.1,51.79], [0.96,51.81], [0.75,51.73], [0.9,51.69], [0.93,51.65],
    [0.89,51.57], [0.8,51.54], [0.51,51.5], [0.42,51.47], [0.53,51.48], [0.6,51.47], [0.69,51.39], [0.89,51.36],
    [1.41,51.36], [1.4,51.18], [1.04,51.05], [0.96,50.93], [0.77,50.93], [0.68,50.89], [0.21,50.76], [-0.2,50.81],
    [-0.45,50.81], [-0.79,50.77], [-1.42,50.9], [-1.33,50.82], [-1.52,50.75], [-1.87,50.72], [-2.03,50.73],
    [-1.96,50.63], [-2.04,50.6], [-2.35,50.64], [-2.43,50.6], [-2.55,50.62], [-2.78,50.71], [-3,50.72],
    [-3.4,50.63], [-3.49,50.55], [-3.58,50.32], [-3.68,50.24], [-3.79,50.23], [-4.19,50.39], [-4.73,50.29],
    [-5.01,50.16], [-5.12,50.04], [-5.23,50.02], [-5.32,50.08], [-5.43,50.1], [-5.62,50.05], [-5.66,50.08],
    [-5.66,50.13], [-5.57,50.2], [-5.34,50.25], [-5.14,50.37], [-5,50.5], [-4.89,50.53], [-4.86,50.58],
    [-4.58,50.78], [-4.52,50.98], [-4.3,51.03], [-4.19,51.19], [-3.84,51.23], [-3.38,51.2], [-3.14,51.21],
    [-3.04,51.25], [-2.88,51.41], [-2.43,51.74], [-2.74,51.58], [-2.98,51.54], [-3.29,51.39], [-3.56,51.41],
    [-3.89,51.59], [-4.23,51.57], [-4.17,51.63], [-4.09,51.66], [-4.28,51.68], [-4.39,51.74], [-4.6,51.74],
    [-4.9,51.63], [-5.12,51.71], [-5.17,51.74], [-5.17,51.81], [-5.2,51.86], [-5.26,51.88], [-5.09,52],
    [-4.38,52.2], [-4.15,52.33], [-3.98,52.54], [-4.05,52.56], [-4.08,52.61], [-4.04,52.7], [-4.12,52.82],
    [-4.1,52.92], [-4.36,52.9], [-4.58,52.81], [-4.68,52.81], [-4.68,52.84], [-4.64,52.89], [-4.41,53.01],
    [-4.27,53.14], [-4.11,53.22], [-3.76,53.31], [-3.65,53.3], [-3.33,53.35], [-3.1,53.26], [-3.17,53.39],
    [-3.06,53.43], [-2.92,53.31], [-2.75,53.31], [-2.91,53.35], [-3.06,53.51], [-3.06,53.59], [-2.93,53.73],
    [-3.03,53.77], [-3.05,53.84], [-3.03,53.91], [-2.9,53.96], [-2.85,54.14], [-2.87,54.18], [-3.17,54.13],
    [-3.32,54.23], [-3.57,54.47], [-3.59,54.56], [-3.46,54.77], [-3.27,54.91], [-3.04,54.95], [-3.55,54.95],
    [-3.66,54.89], [-3.78,54.87], [-3.96,54.78], [-4.13,54.78], [-4.25,54.85], [-4.52,54.76], [-4.82,54.85],
    [-4.89,54.77], [-4.91,54.69], [-5.03,54.76], [-5.14,54.86], [-5.17,54.92], [-5.17,54.99], [-5.12,55.01],
    [-5.06,54.99], [-4.97,55.15], [-4.72,55.42], [-4.68,55.5], [-4.68,55.55], [-4.72,55.6], [-4.89,55.7],
    [-4.87,55.87], [-4.83,55.93], [-4.58,55.94], [-4.74,56], [-5.09,55.99], [-5.11,55.94], [-5.2,55.93],
    [-5.23,55.89], [-5.25,56], [-5.41,56], [-5.42,55.95], [-5.37,55.83], [-5.39,55.77], [-5.56,55.39],
    [-5.65,55.33], [-5.73,55.33], [-5.77,55.36], [-5.68,55.62], [-5.5,55.8], [-5.57,55.79], [-5.62,55.81],
    [-5.61,56]
  ],
  [
    [-7.18,55.06], [-7.1,55.05], [-7.03,55.08], [-6.95,55.18], [-6.7,55.19], [-6.48,55.24], [-6.13,55.22],
    [-6.04,55.14], [-5.99,55.03], [-5.87,54.92], [-5.72,54.82], [-5.71,54.76], [-5.88,54.68], [-5.88,54.64],
    [-5.74,54.67], [-5.58,54.66], [-5.53,54.62], [-5.47,54.5], [-5.48,54.44], [-5.57,54.51], [-5.67,54.55],
    [-5.65,54.48], [-5.66,54.38], [-5.56,54.37], [-5.61,54.27], [-5.83,54.24], [-5.94,54.09], [-6.02,54.05],
    [-6.22,54.09], [-6.16,54.02], [-6.31,54.01], [-6.35,53.99], [-6.32,53.88], [-6.27,53.84], [-6.19,53.64],
    [-6.14,53.58], [-6.13,53.39], [-6.15,53.37], [-6.05,53.09], [-6.03,52.93], [-6.17,52.74], [-6.22,52.54],
    [-6.35,52.4], [-6.46,52.35], [-6.32,52.25], [-6.56,52.19], [-6.78,52.21], [-6.89,52.16], [-6.97,52.25],
    [-7,52.17], [-7.08,52.14], [-7.22,52.14], [-7.53,52.1], [-7.62,51.99], [-7.87,51.94], [-7.95,51.87],
    [-8.06,51.83], [-8.15,51.81], [-8.29,51.89], [-8.41,51.89], [-8.35,51.85], [-8.35,51.74], [-8.59,51.65],
    [-8.73,51.64], [-8.81,51.58], [-9.3,51.5], [-9.46,51.53], [-9.74,51.47], [-9.84,51.48], [-9.71,51.6],
    [-9.52,51.68], [-9.9,51.65], [-10.12,51.6], [-10.07,51.66], [-9.75,51.82], [-9.6,51.87], [-10.08,51.77],
    [-10.21,51.78], [-10.24,51.81], [-10.34,51.8], [-10.38,51.87], [-10.23,51.97], [-9.95,52.08], [-9.91,52.12],
    [-10.39,52.13], [-10.36,52.21], [-10.13,52.28], [-9.94,52.24], [-9.77,52.25], [-9.84,52.29], [-9.85,52.38],
    [-9.91,52.4], [-9.63,52.55], [-8.78,52.68], [-8.92,52.71], [-8.99,52.76], [-9.18,52.63], [-9.39,52.62],
    [-9.56,52.65], [-9.76,52.58], [-9.92,52.57], [-9.74,52.65], [-9.46,52.82], [-9.39,52.9], [-9.46,52.95],
    [-9.3,53.1], [-9,53.16], [-8.93,53.21], [-9.14,53.25], [-9.51,53.24], [-9.58,53.27], [-9.63,53.33],
    [-9.83,53.32], [-9.88,53.34], [-9.8,53.39], [-10.09,53.41], [-10.09,53.45], [-10.05,53.48], [-10.11,53.51],
    [-10.12,53.55], [-9.72,53.6], [-9.91,53.66], [-9.9,53.73], [-9.58,53.81], [-9.58,53.88], [-9.75,53.89],
    [-9.91,53.86], [-9.86,54], [-9.86,54.1], [-9.93,54.08], [-9.98,54.19], [-10.09,54.16], [-10.09,54.22],
    [-10.06,54.26], [-9.56,54.31], [-9.32,54.3], [-9.15,54.21], [-9,54.29], [-8.55,54.24], [-8.57,54.3],
    [-8.62,54.35], [-8.47,54.44], [-8.23,54.51], [-8.13,54.64], [-8.46,54.61], [-8.76,54.68], [-8.72,54.73],
    [-8.54,54.78], [-8.53,54.81], [-8.38,54.89], [-8.41,54.97], [-8.39,55.02], [-8.33,55.06], [-8.27,55.15],
    [-8.01,55.2], [-7.75,55.19], [-7.76,55.25], [-7.67,55.26], [-7.57,55.17], [-7.56,55.12], [-7.63,55.05],
    [-7.59,55.03], [-7.66,54.97], [-7.48,55.05], [-7.53,55.19], [-7.52,55.25], [-7.46,55.28], [-7.3,55.3],
    [-7.37,55.36], [-7.31,55.37], [-6.96,55.24], [-7.17,55.14], [-7.22,55.09]
  ],
  [[-2.02,49.23], [-2.01,49.18], [-2.17,49.19], [-2.24,49.18], [-2.22,49.27]],
  [
    [-4.41,54.19], [-4.61,54.06], [-4.79,54.07], [-4.7,54.22], [-4.61,54.27], [-4.51,54.38], [-4.4,54.4],
    [-4.34,54.27]
  ],
  [
    [-5.11,55.45], [-5.23,55.45], [-5.33,55.48], [-5.39,55.62], [-5.32,55.71], [-5.25,55.72], [-5.16,55.67],
    [-5.1,55.57]
  ],
  [
    [-6.13,55.93], [-6.06,55.72], [-6.09,55.66], [-6.31,55.61], [-6.27,55.67], [-6.3,55.73], [-6.29,55.77],
    [-6.33,55.77], [-6.49,55.7], [-6.45,55.83], [-6.37,55.87], [-6.31,55.86]
  ],
  [[-5.97,55.81], [-6.06,55.82], [-6.07,55.89], [-6.04,55.93], [-5.91,55.97], [-5.97,56], [-5.8,56]],
  [
    [-4.2,53.32], [-4.05,53.31], [-4.08,53.26], [-4.37,53.13], [-4.42,53.18], [-4.47,53.18], [-4.55,53.26],
    [-4.57,53.39], [-4.46,53.42], [-4.32,53.42]
  ],
  [[-9.95,53.91], [-9.95,53.88], [-10.06,53.96], [-10.27,53.98], [-10.18,54.02], [-9.96,53.99]],
  [
    [-1.07,50.69], [-1.15,50.66], [-1.2,50.6], [-1.25,50.59], [-1.31,50.59], [-1.52,50.67], [-1.56,50.67],
    [-1.52,50.7], [-1.31,50.77], [-1.14,50.73]
  ],
  [[3.95,51.74], [4,51.71], [4,51.64], [3.95,51.63], [3.82,51.69], [3.73,51.68], [3.7,51.73]],
  [
    [4,48], [-4.54,48], [-4.68,48.04], [-4.63,48.09], [-4.38,48.13], [-4.33,48.17], [-4.51,48.23], [-4.58,48.29],
    [-4.53,48.31], [-4.24,48.3], [-4.3,48.35], [-4.39,48.37], [-4.72,48.36], [-4.76,48.45], [-4.72,48.54],
    [-4.53,48.62], [-4.06,48.71], [-3.71,48.71], [-3.47,48.81], [-3.23,48.84], [-3,48.79], [-2.69,48.54],
    [-2.45,48.65], [-2.08,48.65], [-2,48.58], [-1.91,48.7], [-1.82,48.63], [-1.38,48.65], [-1.48,48.7],
    [-1.57,48.81], [-1.58,49.2], [-1.81,49.49], [-1.88,49.63], [-1.86,49.68], [-1.59,49.67], [-1.37,49.71],
    [-1.26,49.68], [-1.26,49.6], [-1.23,49.49], [-1.14,49.39], [-0.52,49.35], [-0.16,49.3], [-0.01,49.33],
    [0.14,49.4], [0.42,49.45], [0.44,49.47], [0.28,49.46], [0.13,49.51], [0.11,49.56], [0.19,49.7], [0.62,49.86],
    [0.92,49.91], [1.25,50], [1.41,50.09], [1.51,50.21], [1.59,50.25], [1.55,50.29], [1.58,50.74], [1.61,50.82],
    [1.67,50.89], [1.91,50.99], [2.45,51.07], [3.23,51.35], [3.59,51.4], [3.88,51.35], [4,51.39], [4,51.44],
    [3.82,51.41], [3.59,51.45], [3.45,51.54], [3.55,51.59], [3.74,51.6], [3.89,51.57], [4,51.52], [4,51.77],
    [3.95,51.81], [4,51.88]
  ]
];

// Natural Earth v5.1.2, ne_10m_rivers_lake_centerlines and ne_10m_lakes.
// M.trace(file, [-12,49.4,2,55.4], {reach:.009, names:["Thames","Shannon","Trent","Severn"]}).
// Join the Shannon's seven reaches through the loughs in downstream order.
// Each line ends with a tie to its estuary vertex on the 50m coast above.
const waterways = [
  [
    [-2.05,51.84], [-2,51.82], [-1.98,51.8], [-1.97,51.74], [-1.94,51.69], [-1.83,51.66], [-1.74,51.66],
    [-1.69,51.69], [-1.64,51.68], [-1.56,51.7], [-1.44,51.71], [-1.39,51.71], [-1.36,51.76], [-1.3,51.78],
    [-1.26,51.75], [-1.24,51.7], [-1.22,51.69], [-1.23,51.68], [-1.29,51.66], [-1.25,51.64], [-1.22,51.64],
    [-1.2,51.66], [-1.19,51.64], [-1.13,51.62], [-1.12,51.58], [-1.15,51.54], [-1.14,51.51], [-0.99,51.45],
    [-0.89,51.49], [-0.87,51.51], [-0.88,51.55], [-0.85,51.54], [-0.72,51.56], [-0.69,51.55], [-0.7,51.51],
    [-0.66,51.49], [-0.6,51.49], [-0.58,51.48], [-0.58,51.45], [-0.53,51.43], [-0.47,51.39], [-0.42,51.39],
    [-0.37,51.41], [-0.32,51.4], [-0.31,51.42], [-0.32,51.46], [-0.31,51.47], [-0.24,51.49], [-0.18,51.47],
    [-0.08,51.51], [0.05,51.49], [0.15,51.51], [0.27,51.46], [0.32,51.47], [0.34,51.45], [0.38,51.45], [0.42,51.47]
  ],
  [
    [-8.07,54.06], [-8.09,54.04], [-8.07,53.99], [-8.11,53.95], [-8.09,53.94], [-8.09,53.92], [-8.06,53.91],
    [-8.02,53.94], [-7.99,53.92], [-7.98,53.88], [-7.94,53.84], [-7.92,53.8], [-7.89,53.79], [-7.89,53.77],
    [-7.93,53.76], [-7.92,53.74], [-7.95,53.74], [-8,53.67], [-8.03,53.63], [-7.97,53.53], [-7.96,53.45],
    [-7.93,53.38], [-8.01,53.32], [-8.05,53.28], [-7.98,53.24], [-7.98,53.21], [-8.14,53.15], [-8.2,53.08],
    [-8.3,53], [-8.33,52.93], [-8.4,52.9], [-8.45,52.82], [-8.46,52.77], [-8.51,52.74], [-8.51,52.71],
    [-8.56,52.68], [-8.63,52.68], [-8.64,52.66], [-8.68,52.65], [-8.71,52.67], [-8.74,52.67], [-8.78,52.68]
  ],
  [
    [-2.16,53.04], [-2.19,53], [-2.18,52.95], [-2.15,52.91], [-2.05,52.86], [-2,52.81], [-1.9,52.77], [-1.73,52.75],
    [-1.56,52.87], [-1.38,52.86], [-1.26,52.9], [-1.14,52.96], [-1.05,52.97], [-1.03,52.99], [-0.83,53.1],
    [-0.8,53.13], [-0.77,53.28], [-0.74,53.32], [-0.78,53.37], [-0.78,53.4], [-0.8,53.44], [-0.74,53.54],
    [-0.72,53.66], [-0.71,53.69], [-0.66,53.72]
  ],
  [
    [-3.69,52.53], [-3.64,52.52], [-3.59,52.47], [-3.51,52.45], [-3.46,52.46], [-3.4,52.52], [-3.28,52.53],
    [-3.23,52.54], [-3.16,52.61], [-3.07,52.73], [-3.04,52.75], [-2.87,52.73], [-2.79,52.74], [-2.79,52.72],
    [-2.73,52.72], [-2.63,52.64], [-2.48,52.64], [-2.45,52.61], [-2.43,52.52], [-2.37,52.43], [-2.28,52.33],
    [-2.23,52.18], [-2.24,52.11], [-2.19,52.02], [-2.15,51.99], [-2.26,51.9], [-2.26,51.87], [-2.29,51.85],
    [-2.34,51.84], [-2.39,51.78], [-2.43,51.74]
  ]
];

// M.trace over the same box with {reach:.011, islands:.003}.land
// Lough Neagh, Derg, Ree, Allen and Upper Lough Erne.
const loughs = [
  [
    [-6.52,54.72], [-6.48,54.75], [-6.47,54.71], [-6.42,54.7], [-6.28,54.72], [-6.25,54.72], [-6.24,54.68],
    [-6.29,54.65], [-6.32,54.61], [-6.27,54.61], [-6.27,54.58], [-6.31,54.56], [-6.34,54.55], [-6.33,54.53],
    [-6.36,54.53], [-6.34,54.5], [-6.39,54.48], [-6.44,54.51], [-6.54,54.51], [-6.6,54.53], [-6.61,54.55],
    [-6.58,54.56], [-6.52,54.61]
  ],
  [
    [-8.17,53.08], [-8.24,53.04], [-8.28,53], [-8.27,52.95], [-8.32,52.92], [-8.29,52.9], [-8.37,52.9],
    [-8.43,52.83], [-8.45,52.82], [-8.46,52.84], [-8.43,52.87], [-8.44,52.89], [-8.5,52.9], [-8.33,52.94],
    [-8.35,52.99], [-8.29,53.03], [-8.28,53.07]
  ],
  [
    [-7.87,53.56], [-7.84,53.55], [-7.9,53.53], [-7.93,53.5], [-7.91,53.49], [-7.92,53.47], [-7.89,53.46],
    [-7.96,53.45], [-7.98,53.46], [-7.98,53.49], [-7.99,53.48], [-8,53.49], [-8,53.53], [-7.98,53.54], [-8,53.56],
    [-8.03,53.55], [-8.03,53.57], [-8.06,53.58], [-8.04,53.6], [-8.06,53.64], [-8.02,53.67], [-7.98,53.56],
    [-7.94,53.55]
  ],
  [[-8.05,54.06], [-8.07,54.06], [-8.1,54.15], [-8.06,54.15], [-8.03,54.17], [-8.02,54.15], [-8.02,54.1]],
  [
    [-7.46,54.19], [-7.43,54.17], [-7.49,54.15], [-7.49,54.19], [-7.61,54.25], [-7.57,54.27], [-7.48,54.23],
    [-7.48,54.21]
  ]
];

function journeys() {
  const { Grantham } = locations.quicksilver;
  const { London, Woodstock, Dartmoor } = locations[ids[2]];
  const { Dublin, Dundalk, Belfast } = locations[ids[1]];
  const { Oxford } = locations["canterbury-tales"];
  const coords = {
    London, Oxford, Grantham, Dublin, Dundalk, Belfast, Dartmoor, Woodstock,
    Bath: [-2.36172, 51.37510, "GeoNames", "https://www.geonames.org/2656173/bath.html"],
    Winchester: [-1.31870, 51.06513, "GeoNames", "https://www.geonames.org/2633858/winchester.html"],
  };
  const p = M.flat([0,0,1400,960], [-12,49.4,2,55.4]);
  const controls = Object.entries(coords).map(([id, [lon,lat]]) => ({ id, lon, lat, at: p.at(lon,lat) }));
  const fit = fitProjection({kind:"equirectangular", controls, tolerance:0.1, barAtLatitude:52.4, scale:{distance:100,units:"km"}});
  assert.ok(fit.maxResidual < fit.tolerance && !fit.inversions.length);
  const anchors = Object.fromEntries(controls.map(c => [c.id,c.at]));
  // Small hill symbols around the Dartmoor district pin and Natural Earth
  // v5.1.2 ne_10m_geography_regions_elevation_points. The two longer rows
  // indicate the Cambrian uplands within ne_10m_geography_regions_polys.
  // Leave the headwaters of the Severn open between them.
  const hill = ([lon, lat]) => [p.at(lon-.1,lat), p.at(lon+.1,lat)];
  const hills = [
    hill(Dartmoor), hill([-9.742722,51.998968]), // Carrauntoohil
    hill([-4.460029,54.260089]), hill([-4.094808,53.072536]), // Snaefell, Snowdon
    [p.at(-3.8,53.05), p.at(-3.55,52.93), p.at(-3.52,52.72)],
    [p.at(-3.73,52.36), p.at(-3.72,52.17), p.at(-3.56,51.95)],
  ];
  const settlements = Object.fromEntries(Object.entries({
    London:[14,-10], Oxford:[15,2], Grantham:[18,5],
    Dublin:[-14,6], Dundalk:[-15,5], Belfast:[0,27],
    Dartmoor:[0,22], Woodstock:[-12,-14],
  }).map(([k,offset]) => [k,{at:anchors[k],offset,major:true,...(k==="Dartmoor" && {kind:"landmark"})}]));
  const passages = [
    {from:"London",to:"Oxford",directed:true,mode:"land",via:[p.at(-0.65,51.56)]},
    {from:"Oxford",to:"Grantham",directed:true,mode:"land",via:[p.at(-1.04,52.23),p.at(-0.82,52.49)]},
    {from:"Dundalk",to:"Dublin",directed:true,break:"Book 5 leaves Bob’s dictation for Eliza’s account of the theft in Dublin."},
    {from:"Dublin",to:"Belfast",directed:true,break:"Eliza names the theft and the posting. She gives no itinerary for the stolen papers."},
    {from:"Dartmoor",to:"Woodstock",directed:true,mode:"land",via:[
      p.at(-3.22,50.89),p.at(-2.67,51.21),p.at(-2.44,51.43),p.at(-2.18,51.42),
      p.at(-1.65,51.17),p.at(-1.39,51.09),p.at(-1.50,51.44),p.at(-1.49,51.73),
    ]},
  ];
  const roads = passages.filter(s => !s.break).map(s => ({
    kind:"road",minZoom:1,points:[anchors[s.from],...s.via,anchors[s.to]],
  }));
  const visit = (id, place, label, locator, note, links = []) => ({
    id, place, label, locator, note, refs:[0], links:links.map(([label,hash])=>({label,hash:"#baroque-cycle-"+hash})),
  });
  const route = (name,time,note,...visits) => [{name,time,note,refs:[0],stops:visits.map(v=>v.place),visits}];
  const books = [
    volume(0,[memory],"Book 1. Enoch recalls this English journey in October 1713. His listeners have just crossed the Charles. The heading supplies the year of his call on Clarke.",
      route("Enoch Root","1655","A boy asks for a date in Charlestown. Enoch gives him the long way round to Grantham.",
        visit("enoch/london","London","A lighter load","Book 1 · Charlestown, the salt smugglers","Enoch tells the boys he sold supplies to English gentlemen in London after crossing from France."),
        visit("enoch/oxford","Oxford","Another apothecary","Book 1 · Charlestown, Wilkins at Wadham","Enoch meant to call on Wilkins in Oxford. An apothecary there urges him to visit Clarke in Grantham."),
        visit("enoch/grantham","Grantham","Before daybreak","Book 1 · 1655, Clarke’s house","Enoch waits for a clear night and a full moon before riding north. He leads his horse into the yard before the roosters wake.",[["Ben’s clues","reckoning?item=ben"],["The year in print","timeline?event=grantham"]]))),
    volume(1,[letters],"Book 5. Eliza tells where the papers were stolen and where they entered the post. The place between them belongs to a separate letter.",
      route("Bob’s letter and Eliza’s account","September 1689","Dundalk lies between the two towns Eliza names. The date on Bob’s letter belongs to Dundalk.",
        visit("letters/dundalk","Dundalk","Bob dictates","Book 5 · Dundalk, 6 September 1689","The Juncto opens here. The reader has already met Jack in October on the Barbary Coast.",[["The earlier opening","timeline?event=dundalk"]]),
        visit("letters/dublin","Dublin","Theft","Book 5 · Dunkerque, Eliza’s account","Eliza places the theft of d’Avaux’s papers in Dublin. Her report leaves their path north open."),
        visit("letters/belfast","Belfast","Into the post","Book 5 · Dunkerque, Eliza’s account","Eliza names Belfast as the place of posting. Bob dictated his own letter in Dundalk.",[["The two books","reckoning?item=alternation"]]))),
    volume(2,[coach],"Book 6. Dartmoor stands for the district. The Saracen’s Head is near the meeting on the moor. Its site remains open. The coach skirts Bath and Winchester, taking a roundabout course to Woodstock.",
      route("Daniel and Threader","January 1714","Threader can afford to lose ground. The houses along his way matter more to him than reaching London quickly.",
        visit("coach/moor","Dartmoor","A seat in the coach","Book 6 · Dartmoor, The Saracen’s Head and Southern England","After the gathering on the moor Daniel accepts a ride to London. Threader collects him at the nearby inn before dawn on 16 January.",[["The pickup","timeline?event=pickup"]]),
        visit("coach/woodstock","Woodstock","The missing wagons","Book 6 · Southern England, 27 January","Threader steers clear of Oxford and calls on the Duke’s people near the unfinished palace. Daniel wonders what carries the wealth of estates to London.",[["A balance in silver","reckoning?item=balance"]]))),
  ];

  // The engravings are emblems. The clock shows the time printed in Boston.
  const dial = (x,y,r) => {
    const tip = (t, k) => [x+Math.sin(2*Math.PI*t)*r*k, y-Math.cos(2*Math.PI*t)*r*k];
    return K.group(K.shape(points(x,y,r,64),"metal","#947241"),
      K.shape(points(x,y,r-6,64),"interior","#f4e3bd"),
      K.times(60,i=>K.line([tip(i/60,i%5?.87:.78),tip(i/60,.92)],i%5?.8:3)),
      K.line([[x,y],tip((10+33/60+52/3600)/12,.5)],5),
      K.line([[x,y],tip((33+52/60)/60,.73)],3),
      K.shape(K.ribbon([tip(52/60,-.2),tip(52/60,.9)],2.5,1),"metal","#a53e37"),
      K.shape(points(x,y,6,12),"metal","#79532e"));
  };
  const letter = (x,y,turn) => K.place(K.group(
    K.shape(K.box(-68,-42,136,84),"interior","#f4e4bc"),
    K.stroke([[-68,42],[0,-16],[68,42]]),
    K.shape([[-68,-42],[0,9],[68,-42]],"interior","#e8d5a6"),
    K.shape(points(0,9,11,18),"metal","#ac4835"),
    K.line(points(0,9,7,18),.6)),x,y,{turn,scale:.9});
  const scene = K.group(
    dial(1250,145,90),K.moon(919,71,26),F.rider(986,143,{scale:4,gait:"walk",dress:"cloak",hat:"brim"}),
    letter(103,262,-12),letter(130,280,9),
    F.carriage(300,755,{horses:1,scale:4.6,tint:"#7a3a2b"}),
    K.line([[197,763],[538,763]],1.6),K.line([[890,148],[1106,148]],1.6),K.line([[43,341],[193,341]],1.6),
  );
  const titles = Object.fromEntries([
    ["I · Enoch’s night ride",1028,178,23],["Boston · 1713 · 10:33:52 am",1028,206,17],
    ["Grantham · 1655 · before daybreak",1028,231,17],
    ["II · Two letters",118,371,23],["Bob dictates",118,399,18],["6 September 1689",118,422,18],
    ["Theft in Dublin",118,455,18],["Post in Belfast",118,478,18],
    ["III · The slow coach",360,807,25],["16 to 27 January 1714",360,838,20],
    ["Threader skirts the towns",360,864,19],
    ["Ireland",461,437,20,"polity"],["Irish Sea",700,332,20,"sea",65],
    ["England",1026,474,22,"polity"],["Wales",879,516,17,"polity"],
    ["Shannon",378,318,17,"river",-76],["Trent",1083,341,17,"river",-73],
    ["Severn",931,513,17,"river",71],["Thames",1135,663,17,"river",7],
    ["English Channel",1078,875,23,"sea",-6],
  ].map(([name,x,y,size,kind="chamber",angle=0])=>[name,{at:[x,y],size,kind,angle}]));
  return {...common,id:"baroque-cycle",name:"A ride, a letter and a coach",anchors,
    note:"Enoch recalls his ride to Grantham when two boys ask him for a date. Bob dictates a letter in Dundalk, between two towns in Eliza’s story. Daniel sees Threader avoid the cities. The dashed lines sketch the rides only. The clock belongs to Boston in 1713 and the drawings are imaginary. Modern towns, shores and waters follow Natural Earth and GeoNames (CC BY 4.0). Hill symbols suggest uplands, including Dartmoor, where the inn’s site remains open. The scale holds near 52.4° north.",
    sources:unique([boston,memory,letters,coach,"https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",...Object.values(coords).map(c=>c[3]),
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
      "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_lakes.geojson",
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
    ]),
    geography:{chart:"land",climate:"none",compass:[108,601],cartouche:[206,61],
      scale:{...fit.scale,label:"100 km",width:K.round(fit.scale.width)}},
    land:{coast:M.shores(p,shores,{box:[-6,-6,1412,972]}),
      rivers:M.streams(p,waterways),lakes:M.shores(p,loughs),hills,roads},
    scene,passages,books,
    places:{titles,settlements,details:{
      Bath:{at:anchors.Bath,offset:[-10,-7],minZoom:2,kind:"town"},
      Winchester:{at:anchors.Winchester,offset:[11,5],minZoom:2,kind:"town"},
    }},
  };
}

function write(dir, sheet) {
  // Kit checks resolved positions. Preserve named vertices on the land chart.
  const {spec} = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const map = JSON.parse(require("node:fs").readFileSync(spec, "utf8"));
    writeJSON(spec,{...map,anchors:sheet.anchors});
    const byPoint = new Map(Object.entries(sheet.anchors).map(([k,p])=>[p,k]));
    for (const r of sheet.land.roads) r.points = r.points.map(p=>byPoint.get(p) || p);
    writeJSON(path.join(dir,"land.json"),sheet.land);
    for (const collection of [sheet.places.settlements,sheet.places.details])
      for (const [key,place] of Object.entries(collection)) place.at=key;
    writeJSON(path.join(dir,"places.json"),sheet.places);
  }
  const {bytes,limit}=weigh(spec);
  console.log(sheet.id,bytes,limit);
}
if (require.main === module) {
  const target=process.argv[2];
  const views={"baroque-cycle":journeys,"baroque-cycle-timeline":calendar,"baroque-cycle-kin":families,"baroque-cycle-reckoning":reckon};
  if (target) write(target,views[path.basename(target)]());
  else for (const [name,build] of Object.entries(views)) write(path.resolve(__dirname,"../../data",name),build());
}

// Each point gets two ordinal positions. The dated clues belong to the boys’
// dialogue, so the fall from 1713 goes all the way back to 1648.
function calendar() {
  const rows = [
    [0,"boston","Boston · 10:33:52 am","12 Oct 1713",7,[0],"Book 1 · Boston Common, opening","Enoch reaches the gathering at a time precise to the second. After the ferry, the boys’ apple fight puts him in mind of Grantham."],
    [0,"peace","Ben dates the peace","1648",1,[1],"Book 1 · Charlestown, Clarke’s letters","Enoch recalls when letters could reach him again in Leipzig. Ben dates the Peace of Westphalia."],
    [0,"king","Godfrey dates the axe","1649",2,[1],"Book 1 · Charlestown, the king’s death","Godfrey supplies the English date. Clarke had been writing for years, so Ben puts Enoch’s visit in the middle of the next decade."],
    [0,"coronation","A French coronation","1654",3,[1],"Book 1 · Charlestown, the detour to Paris","Enoch remembers going to see Louis XIV crowned. The year he gives the boys dates the coronation. They still want the year of the visit."],
    [0,"grantham","Clarke’s yard","1655",4,[1],"Book 1 · end of Charlestown and heading 1655","Enoch is about to date the start of a pendulum clock. The heading finishes his sentence. The scene shifts to England and a ride to Grantham in the dark."],
    [1,"jack","Jack wakes","Oct 1689",6,[2],"Book 4 · Bonanza, Barbary Coast","Jack wakes on sand beneath a hull. He has lost his grip on the passage of time. The heading gives a month."],
    [1,"dundalk","Bob dictates","6 Sep 1689",5,[3],"Book 5 · The Juncto, Dundalk","The second opening takes the reader back to September. Bob dictates in Dundalk. When Eliza says Belfast, she means the place from which the stolen papers were posted."],
    [2,"moor","A coach in the wind","15 Jan 1714",8,[4],"Book 6 · Dartmoor, opening","Lostwithiel, Newcomen and a third traveller stand in a fierce wind. There is a coach in sight."],
    [2,"pickup","Before cockcrow","16 Jan 1714",9,[4],"Book 6 · Southern England, first paragraph","Under a heading for late January, the narrator remembers the morning when Threader collected Daniel at the Saracen’s Head."],
    [2,"woodstock","The turn to Woodstock","27 Jan 1714",10,[4],"Book 6 · Southern England, the forest","Daniel has seen Threader exchanging slips of paper. Now, near the walls of an unfinished palace, he imagines how wool could pay a London rent."],
  ];
  const events = rows.map(([book,id,name,date,t,refs,locator,note],i) => ({
    id,name,date,t,order:i+1,segment:"dates",orderSegment:ids[book],track:ids[book],major:true,
    ...claim(book,locator,refs,note),
  }));
  const divisions = ["Book 1 · Charlestown","Books 4 and 5","Book 6 · The coach"];
  const axes = ["The year Ben wants","September follows October","The coach to Woodstock"];
  const eras = titles.map((label,i)=>{
    const selected=events.filter(e=>e.books.includes(label));
    return {id:ids[i],segment:ids[i],label,kind:"era",t0:selected[0].order-.5,t1:selected.at(-1).order+.5};
  });
  const notes = [
    "The years the boys supply date the return of letters. Ben has to reckon how long Clarke kept writing before Enoch answered in person.",
    "Both books cover 1689–1702. Nine parts of Bonanza alternate with eight of The Juncto. Only the opening dates are compared here.",
    "The sheep graze beside Daniel before the forest on 27 January. Their appearance has no separate date in this passage.",
  ];
  const books = titles.map((title,i) => {
    const selected=events.filter(e=>e.books.includes(title));
    const sources=unique(selected.flatMap(e=>e.refs.map(j=>primary[j])));
    return volume(i,sources,notes[i],[{name:axes[i],stops:selected.map(e=>e.name),refs:sources.map((_,j)=>j),note:notes[i]}]);
  });
  const warp={
    mode:"narrative",
    readingScale:{unit:"reading order",segments:eras.map(({id,t0,t1})=>({id,t0,t1,weight:t1-t0,mode:"linear"}))},
    storyScale:{unit:"date order",segments:[{id:"dates",t0:.5,t1:rows.length+.5,weight:1,mode:"linear"}]},
    storyTicks:[...events].sort((a,b)=>a.t-b.t).map(({t,date})=>({t,label:date,segment:"dates",major:true})),
    storyLabel:"Later dates above",
  };
  const axis={label:"Reading order · one step per date",ticks:eras.map(({id,t0,t1},i)=>({t:(t0+t1)/2,label:axes[i],segment:id,major:true}))};
  const tracks=ids.map((id,i)=>({id,label:divisions[i],kind:"thread",tint:["#83512b","#a13336","#136766"][i]}));
  const regions = Object.fromEntries(eras.map(({label,t0,t1})=>{
    const step = (1368-160)/events.length;
    return [label,[160+step*(t0-.5),74,step*(t1-t0),792]];
  }));
  return {...common,places:{regions},id:"baroque-cycle-timeline",name:"When the page turns back",sources:primary,books,
    note:"Read across in the order of the telling. Read up from earlier to later dates. A fall means a turn back in time. The gaps count steps between selected dates, so a month can take as much room as a generation. In Charlestown the first dates belong to clues in a conversation.",
    geography:{chart:"timeline",archetype:"warp",cartouche:[290,36],calendar:"From Ben’s clues to Daniel’s coach",warp,axis,eras,tracks,events,
      annotations:[
        {at:[398,163],width:314,title:"Book 1 · Two clocks",text:"Boston gives the second. At Grantham the year takes a conversation. Enoch starts to date Huygens’s pendulum clock and the heading completes his sentence."},
        {at:[481,361],width:225,title:"The boys’ arithmetic",text:"Letters can get through again. Then Clarke writes for years. Ben’s answer is a range, the middle of the 1650s."},
        {at:[811,732],width:310,title:"Books 4 and 5 · The first switch",text:"Nine parts of Bonanza alternate with eight of The Juncto. Both cover 1689–1702. The first switch takes us back from Jack’s beach to Bob’s dictation."},
        {at:[1092,546],width:233,title:"Book 6 · Under one heading",text:"The narrator takes up the journey in late January and looks back to the pickup on the 16th. By the 27th the coach has reached Woodstock."},
      ],
      chronology:{
        basis:"Boston opens in 1713. Ben and Godfrey supply 1648 and 1649 before the heading gives 1655. In the next volume October comes first in print, followed by a letter dictated in September.",
        uncertainty:"Ranks give the order of selected dates. Jack’s heading leaves the day in October open. Ben’s guess reaches only the middle of the 1650s.",
        travel:"The curve follows the telling. The Barbary Coast and Dundalk open separate books.",refs:[0,1,2,3,4],
      }},
  };
}

// One family line carries the lesson. A different line carries the title.
// Separate layouts keep the child under the liaison even at the same row as
// the ducal marriage. The words above and below belong to cited vignettes.
function families() {
  const rows=[294,486,678];
  const school = tree({rows,left:68,right:636,gap:126});
  const court = tree({rows,left:737,right:1367,couple:64});
  function add(t,house,id,g,name,epithet,locator,refs,note,solid=false) {
    t.person(id,g,name,epithet,{house,locator,refs,note,solid,
      w:t===school?214:164,h:64,size:17,major:true});
  }
  const dart="Book 6 · Dartmoor, Daniel addresses the Stannary Court";
  const yard="Book 1 · Charlestown, the apple fight";
  const courtship="Book 5 · The Juncto, plot synopsis";
  add(school,"water","drake",0,"Drake Waterhouse","A single day on the road",
    "Book 6 · Southern England, the ride from York",[2],
    "Daniel thinks of his father riding from York to London in a day with a sack of money. The tale makes Threader’s pace seem slower still.");
  add(school,"water","daniel",1,"Daniel Waterhouse","Godfrey’s father · Charles’s tutor",dart+" and "+yard,[0,2],
    "In Charlestown Ben identifies Daniel’s son. On Dartmoor Daniel tells how he taught another boy to experiment with gases. That boy passed the lesson on to his own son.",true);
  add(school,"comstock","charles",1,"Charles Comstock","Pupil at Epsom",dart,[2],
    "Charles learns from Daniel at Epsom during the plague. Daniel says he later saw Charles teach the same lesson to Will on a farm in Connecticut.");
  add(school,"water","godfrey",2,"Godfrey Waterhouse","One of the apple fighters",yard,[0],
    "Ben has led Enoch to Daniel’s son. Godfrey supplies 1649 when Enoch mentions the beheading of the king.");
  add(school,"comstock","will",2,"Will Comstock","Earl of Lostwithiel",dart,[2],
    "Will brings Newcomen before the men on the moor. Daniel describes the engine as the fruit of a lesson which Will’s father had learned from him.",true);
  school.link("drake","daniel","parent",{note:"Book 6 · Southern England. Daniel remembers his father’s speed."});
  school.link("daniel","godfrey","parent",{note:"Book 1 · Charlestown. Ben identifies Godfrey as Daniel’s son."});
  school.link("daniel","charles","bond",{label:"Tutor",dotted:true,pinLabel:true,note:"Book 6 · Dartmoor. Daniel taught Charles during the plague."});
  school.link("charles","will","parent",{note:"Book 6 · Dartmoor. Charles passed the lesson on to his son Will."});
  add(court,"arc","elder",0,"The elder duke","Duc d’Arcachon",courtship,[1],
    "The synopsis identifies the duke who enslaved Eliza as the father of her future husband. Jack confronts the elder duke in Cairo.");
  add(court,"arc","etienne",1,"Étienne","The duke’s son",courtship,[1],
    "Étienne marries Eliza. The synopsis gives the abducted child a different father.");
  add(court,"arc","eliza",1,"Eliza","Duchess d’Arcachon",courtship,[1],
    "Eliza marries the son of the man who enslaved her. Her child by Rossignol is later taken to put pressure on her.",true);
  add(court,"ross","rossignol",1,"Rossignol","Eliza’s earlier lover",courtship,[1],
    "The synopsis names Rossignol as the father of the child taken after Eliza’s marriage.");
  add(court,"ross","child",2,"The stolen child","Taken after the wedding",courtship,[1],
    "Hacklheber has the child taken. Eliza fights back through her financial dealings. The timing of the abduction can make the child seem to belong to the marriage.",true);
  court.link("elder","etienne","parent",{note:"Book 5 synopsis · Étienne is the son of the man Jack confronts."});
  court.marry("etienne","eliza",[],{note:"Book 5 synopsis · Marriage makes Eliza duchess."});
  court.marry("eliza","rossignol",["child"],{kind:"liaison",note:"Book 5 synopsis · The abducted child belongs to the earlier liaison."});
  const parts=[school.layout(),court.layout()];
  for (const part of parts) assert.deepEqual(part.crossings,[]);
  const word=(text,x,y,size=21,italic=false)=>({at:[x,y],text,size,italic});
  const stroke=(pts,weight=1,fill)=>({path:"M"+pts.map(p=>p.map(K.round).join(" ")).join(" L")+(fill?" Z":""),weight,stroke:"trim",...(fill && {fill})});
  const vignettes=[
    {name:"The lesson",refs:[0,2],locator:yard+" and "+dart,
      note:"From Daniel to Charles by teaching, then from Charles to Will by both teaching and descent.",
      marks:[word("Who taught the son?",337,146,31),word("Charlestown and Dartmoor",337,181,19,true),
        stroke([[49,209],[641,209]],2),
        word("Daniel taught Charles",470,283,21),word("at Epsom during the plague.",470,315,18,true),
        word("Godfrey supplies 1649.",181,781,19),word("Will knows the experiment.",494,781,19),
        word("The lesson leaves one family and enters another.",337,841,23,true)]},
    {name:"The title",refs:[1],locator:courtship,
      note:"The plot synopsis distinguishes the marriage from the parentage of the child.",
      marks:[word("Whose child was taken?",1044,146,31),word("The Juncto · from the synopsis",1044,181,19,true),
        stroke([[735,209],[1355,209]],2),
        word("Two men bear the title.",1145,284,21),word("Eliza marries the younger.",1145,315,18,true),
        word("The marriage",831,662,21),word("makes Eliza duchess.",831,692,18,true),
        word("The abduction follows the wedding.",1044,780,21),
        word("The child comes from an earlier liaison.",1044,841,23,true)]},
  ];
  return {...common,id:"baroque-cycle-kin",name:"What passes from father to son?",sources:[memory,juncto,coach],
    note:"The two halves compare families. On the left a lesson crosses from one family to another. On the right a marriage gives Eliza a title. Follow the line down to the stolen child to see who the father is. The right half follows a plot summary. The rows show descent within each family and give no ages.",
    books:[volume(0,[memory],"Book 1. Godfrey’s parentage comes from the Charlestown passage."),
      volume(1,[juncto],"Book 5. The Arcachon family and the child’s parentage follow the plot synopsis. The public opening stops short of the abduction."),
      volume(2,[coach],"Book 6. Daniel names his father on the road and describes two generations of Comstocks on Dartmoor.")],
    geography:{chart:"genealogy",cartouche:[700,47],houses:[
      {id:"water",name:"Waterhouse",color:"#204e68"},{id:"comstock",name:"Comstock",color:"#276654"},
      {id:"arc",name:"Arcachon",color:"#8a3637"},{id:"ross",name:"Rossignol",color:"#69487b"},
    ],bands:bands(rows,["Fathers","Lessons and vows","Children"],{half:71}),
    nodes:parts.flatMap(p=>p.nodes),unions:parts.flatMap(p=>p.unions),edges:parts.flatMap(p=>p.edges),vignettes},
  };
}

// Three sorts of reckoning. The count of alternating blocks is the only
// magnitude represented by repetition. All the proposed transfers use one pen.
function reckon() {
  const spec=[];
  const put=(mark,attrs)=>spec.push({mark,...attrs});
  const text=(x,y,text,size,style="label",tint="ink")=>put("text",{at:[x,y],text,size,style,tint});
  const rule=(points,weight=1,tint="ink",line="solid")=>put("rule",{points,weight,tint,line});
  const card=(info,box,title,text,tint,shape="page",size=23)=>put("card",{...info,box,title,text,tint,shape,size});
  const terminal=(book,refs,locator)=>(id,name,note)=>({id,name,...claim(book,locator,refs,note)});
  const q=terminal(0,[1],"Book 1 · Charlestown, Ben and Godfrey question Enoch");
  const c=terminal(1,[3],"The Confusion · author’s note, contents and the two openings");
  const w=terminal(2,[4],"Book 6 · Southern England, Daniel’s thoughts at Woodstock");
  const watch=terminal(0,[0],"Book 1 · Boston Common, opening");
  put("band",{box:[45,363,568,180],tint:"ink",line:"solid",
    ...c("alternation","Nine parts against eight","The contents alternate nine parts of Bonanza with eight of The Juncto. Both span 1689–1702. Filled squares locate the two openings enlarged at the right. The outlines count the remaining parts.")});
  for (const y of [272,584]) rule([[43,y],[1357,y]],1.5,"gold","double");
  text(904,63,"I · When did Enoch reach Grantham?",20,"heading");
  const center=[534,151], radius=65;
  const at=(turn,k)=>[center[0]+radius*k*Math.sin(turn*2*Math.PI),center[1]-radius*k*Math.cos(turn*2*Math.PI)].map(K.round);
  put("shape",{points:[...points(...center,radius,72),[center[0]+radius,center[1]]],tint:"gold",fill:"gold",weight:3,
    ...watch("second","A second on Boston Common","At 10:33:52 on the morning of 12 October 1713 Enoch comes upon the crowd. The narrator can do what Enoch can’t when Ben asks for the year of the visit.")});
  K.times(12,i=>rule([at(i/12,.78),at(i/12,.94)],2,"gold"));
  rule([at((10+33/60+52/3600)/12,.54),center,at((33+52/60)/60,.72)],4);
  rule([at(52/60,-.16),at(52/60,.92)],1.5,"red");
  text(534,244,"Boston · 10:33:52 am",21);
  text(772,125,"1648 · Ben",23,"label","teal");
  text(772,200,"1649 · Godfrey",23,"label","teal");
  rule([[649,91],[668,91],[1124,133]],2,"teal");
  rule([[649,224],[668,224],[1124,182]],2,"teal");
  card(q("ben","Ben’s reckoning","The boys’ apple fight reminds Enoch of Grantham. Ben dates the peace in 1648 and Godfrey dates the king’s death in 1649. Clarke has been writing for years. Ben works forward to the middle of the 1650s."),[874,123,197,67],"Mid-1650s","Ben’s guess","teal","plain",29);
  const heading=terminal(0,[1],"Book 1 · end of Charlestown and heading 1655");
  card(heading("heading","The year in print","Enoch describes the clock he saw at Huygens’s house. The year he is about to give the boys becomes the heading for his remembered ride to Grantham."),[1144,98,187,121],"1655","The next heading","gold","page",51);
  text(943,245,"Clarke had been writing for years.",19,"caption");

  text(337,327,"II · Two books, 1689–1702",20,"heading");
  text(124,422,"Bonanza",21);
  text(124,492,"The Juncto",21);
  for (let i=0;i<17;i++) {
    const x=203+i*23, y=414+(i%2)*71, tint=i%2?"teal":"red";
    put("shape",{points:[...K.box(x-10,y-10,20,20),[x-10,y-10]],tint,weight:1.8,...(i<2 && {fill:tint})});
    if(i<2) put("dot",{at:[x,y],r:6,tint,shape:"square"});
  }
  text(329,565,"Nine parts alternate with eight.",18,"caption");
  text(1005,327,"Why does September come second?",24);
  text(730,397,"In print",19,"caption");
  text(730,520,"By date",19,"caption");
  const jack=terminal(1,[2],"Book 4 · Bonanza, Barbary Coast, October 1689");
  card(jack("jack","Jack on the sand","The reader encounters Jack under a beached hull. The month comes from the heading. Jack needs Moseh’s help to recover the past."),[823,356,188,64],"Jack wakes","Bonanza","red");
  card(c("bob","Bob in Dundalk","The Juncto starts with Bob dictating on 6 September 1689. Belfast belongs to Eliza’s later account of where the stolen correspondence entered the post."),[1118,356,188,64],"Bob dictates","The Juncto","teal");
  card(c("september","6 September 1689","Bob’s letter comes first on the calendar. The arrangement of the two books brings it second on the page."),[823,483,188,64],"6 September","Dundalk","teal","plain");
  card(jack("october","October 1689","The first scene in print falls later in the year. The heading gives no day in October."),[1118,483,188,64],"October","Barbary Coast","red","plain");
  put("link",{from:"jack",to:"october",weight:3,tint:"red",arrow:"end",
    ...jack("later","October opens the volume","Read across for the two openings, then follow Jack down to October on the Barbary Coast.")});
  put("link",{from:"bob",to:"september",weight:3,tint:"teal",arrow:"end",
    ...c("earlier","The second opening comes first","The crossing reverses the order of the openings. It gives Jack and Bob no meeting.")});

  text(300,638,"III · Wool for London rent",20,"heading");
  const observation=terminal(2,[4],"Book 6 · Southern England, the lawns before Woodstock");
  card(observation("paper","What Daniel sees","From the lawn Daniel sees Threader give or receive a scrap of paper. He cannot read it from there. At one stop he wakes to a sheep grazing by his face."),[599,605,280,66],"Paper changes hands","What Daniel sees","ink","page",22);
  text(1125,639,"Two ways Daniel imagines paying",22,"caption");
  card(w("country","Country estates","Grazing sheep turn grass into wool. Receipts from its sale might be scattered over a great many farms."),[61,720,238,125],"Country estates","Income from wool","teal","page",28);
  card(w("london","London households","A landlord’s wool can pay his winter rent in London. The upkeep of his house will call money back to the country."),[1101,720,238,125],"London households","A winter’s rent","gold","page",25);
  const payment=(id,name,y,arrow,line,tint,note)=>put("link",{
    from:[321,y],to:[1079,y],weight:3,arrow,line,tint,label:name,size:23,
    ...w(id,name,note),
  });
  payment("wagons","Wagons of pennies both ways",715,"both","dashed","ink","Gather the pennies, cart them into London, then cart them out again. Daniel has seen no such traffic. The absence of the wagons is a clue.");
  payment("outward","Who owes money in town?",779,"end","dotted","teal","Daniel imagines trusted correspondents sending word of debts. Their messages could replace most of the journeys the coins would have to make.");
  payment("return","Who owes money in the country?",825,"start","dotted","teal","Information must travel both ways. A payment due in the country can cancel one due in town.");
  card(w("balance","Only the balance in silver","Daniel imagines balancing the accounts with a pen. Silver would travel only to settle the difference. What Threader’s scraps actually say remains open here."),[448,861,504,65],"Only the balance in silver","Daniel’s proposal","gold","round",31);
  return {...common,id:"baroque-cycle-reckoning",name:"Three reckonings",sources:primary,
    note:"Start with a clock in Boston and end with a London rent. Ben works out a year from clues. The reader sorts two openings by date. Daniel works out how letters might save hauling coins across England. The two dotted arrows carry imagined messages. No line measures money.",
    books:[volume(0,[boston,memory],"Book 1. The clock gives the Boston time. Ben can reach only a range of years before the heading gives 1655."),
      volume(1,[beach,letters],"Books 4 and 5. The squares count parts in the contents. They give no lengths or dates to the other fifteen parts."),
      volume(2,[coach],"Book 6. The scraps of paper change hands in plain sight. Both ways of paying are Daniel’s guesses. The balance has no stated amount or direction.")],
    geography:{chart:"diagram",archetype:"board",cartouche:[226,142],subtitle:"A year, a letter and a rent",spec}};
}
