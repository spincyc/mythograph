// node tools/generators/baroque-cycle.js [data/baroque-cycle[-VIEW]]
// No argument rebuilds the four views from the checked sources and the shore below.
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const M = require("../kit/map");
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
const [boston, memory, beach, letters, coach] = [url(0,0), url(0,1), url(1,0), url(1,1), url(2,0)];
const primary = [boston, memory, beach, letters, coach];
// The unpaginated English transcriptions carry these PerfectBound colophons.
// Cite the internal heading or letter so that the print books work as well.
const edition = (book,section) => "Neal Stephenson, " + titles[book] + " (" +
  ["2003", "2004", "2004"][book] + "), " + section +
  "; checked against an unofficial English transcription identifying PerfectBound " +
  ["0-06-074831-1","0-06-075119-3","0-06-078885-2"][book] + ", edition unverified";
const q1 = edition(0,"Book 1, Newtowne, Trinity College, the Plague Year, Epsom, Woolsthorpe and aboard Minerva");
const q2 = edition(0,"Book 2, London and Vienna through Bohemia, Joachimsthal, Leipzig, Harz, Amsterdam, The Hague, Paris and Lyon");
const q3 = edition(0,"Book 3, Huygens’s dinner, Eliza’s letters and Rhine journal, December 1688 in London and the Bishopsgate operation");
const table = edition(0,"Dramatis personae following Book 3, entries by surname and title");
const c4 = edition(1,"Book 4, Throne Room of the Pasha in Algiers, Gulf of Cadiz to Cairo, Ahmadabad and the Surat–Broach road");
const voyage = edition(1,"Book 4, southern Mogul frontier, Malabar, Japan, the Pacific, Mexico, Qwghlm and the Thames");
const c5 = edition(1,"Book 5, Dunkerque and the Juvisy letters, Ireland, St-Malo and the Cherbourg correspondence");
const bank = edition(1,"Book 5, London and Gresham’s College to Hamburg, Pretzsch, Leipzig, Dunkirk, the Meuse, Herrenhausen, Berlin and Hôtel Arcachon");
const w6 = edition(2,"Book 6, The Story Thus Far, the coach’s arrival, the explosions, Atalanta and the White Tower");
const w7 = edition(2,"Book 7, the Hanover succession, Mr Arlanc’s evidence, Monmouth Street, the Black Dogg and the Walbrook");
const w8 = edition(2,"Book 8, Jack’s custody, the Trial of the Pyx and the Tyburn procession");
const ends = edition(2,"Book 8 and Epilogs, Johann’s visit, the Shaftoes and the fate of Daniel’s project");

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
    Boyne:[-6.41881,53.72306,"Heritage Ireland","https://heritageireland.ie/visit/places-to-visit/battle-of-the-boyne-visitor-centre-oldbridge-estate/"],
    Bath: [-2.36172, 51.37510, "GeoNames", "https://www.geonames.org/2656173/bath.html"],
    Winchester: [-1.31870, 51.06513, "GeoNames", "https://www.geonames.org/2633858/winchester.html"],
  };
  // GeoNames place centres. The crossing on the Boyne stands for the
  // action around Oldbridge. Its mark does not identify a particular ford.
  const regions=[
    ["GB",{
      Woolsthorpe:[-.63249,52.81021],Cambridge:[.11662,52.20039],
      Plymouth:[-4.15999,50.38539],Lostwithiel:[-4.67023,50.40784],
      Windsor:[-.6,51.48333],Gravesend:[.37106,51.44206],Dover:[1.30001,51.13371],
      Erith:[.17484,51.48315],Grain:[.7,51.45],
    }],
    ["IE",{
      Mullingar:[-7.3385,53.52466],Ballymore:[-7.67159,53.49091],
      Athlone:[-7.93722,53.42278],Aughrim:[-8.3125,53.30222],Limerick:[-8.62306,52.66472],
    }],
  ];
  for(const [code,sites] of regions) for(const [place,pair] of Object.entries(sites))
    coords[place]=[...pair,"GeoNames","https://download.geonames.org/export/dump/"+code+".zip"];
  const p = M.flat([0,0,1400,960], [-12,49.4,2,55.4]);
  const controls = Object.entries(coords).map(([id, [lon,lat]]) => ({ id, lon, lat, at: p.at(lon,lat) }));
  const fit = fitProjection({kind:"equirectangular", controls, tolerance:0.1, barAtLatitude:52.4, scale:{distance:100,units:"km"}});
  assert.ok(fit.maxResidual < fit.tolerance && !fit.inversions.length);
  const anchors = Object.fromEntries(controls.map(c => [c.id,c.at]));
  // London inset. The river and roads trace the order of the places
  // mentioned on the walks. The scale of the regional map stops at the frame.
  const streets={
    Tyburn:[75,745],"St Giles":[146,745],Holborn:[225,718],Newgate:[303,730],
    "St Paul’s":[325,786],Cheapside:[365,754],Threadneedle:[435,733],
    Bishopsgate:[506,713],Cornhill:[470,769],"’Change Alley":[422,808],
    "London Bridge":[461,854],Tower:[506,824],Wapping:[553,864],
    "Pall Mall":[87,855],"Charing Cross":[203,852],
    "Leicester Fields":[94,799],"Monmouth St":[154,777],"Drury Lane":[236,764],
    "Kit-Cat":[210,804],"Hay Market":[151,836],
  };
  const europe=[
    ["Vienna","Bohemia","Joachimsthal","Leipzig"],
    ["Dunkirk","Haarlem","Amsterdam","Harz"],
    ["Picardy","Paris","The Hague","Hamburg"],
    ["Lyon","Juvisy","Versailles","Pretzsch"],
  ];
  const world=[
    ["Algiers","Gulf of Cadiz","Malta","Rosetta","Cairo"],
    ["Japan","Malabar","Teak clearing","Broach road","Ahmadabad"],
    ["Golden Gate","Port Marqués","Mexico City","Guanajuato","Qwghlm"],
  ];
  const index=(rows,x0,y0,dx,dy)=>Object.fromEntries(rows.flatMap((line,j)=>
    line.map((place,i)=>[place,[x0+i*dx,y0+j*dy]])));
  const panels={...index(europe,956,74,115,48),...index(world,878,807,110,47)};
  Object.assign(anchors,streets,panels);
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
    ...Object.fromEntries(Object.keys(panels).map(place=>[place,[0,20]])),
    London:[0,-25], Oxford:[15,2], Grantham:[18,5],
    Dublin:[-14,7], Dundalk:[-15,5], Belfast:[0,27],
    Dartmoor:[0,-17], Woodstock:[-12,-14],
    Woolsthorpe:[-15,9],Cambridge:[14,5],Windsor:[-13,6],
    Erith:[-5,24],Gravesend:[8,32],Grain:[14,-8],Dover:[-15,13],
    Lostwithiel:[-12,5],Plymouth:[0,26],
    Boyne:[15,-4],Mullingar:[10,-14],Ballymore:[-2,-23],Athlone:[-13,5],Aughrim:[-19,13],Limerick:[-13,12],
    Tyburn:[0,24],"St Giles":[0,-15],Holborn:[0,-23],Newgate:[0,-23],
    "St Paul’s":[0,25],Cheapside:[0,-21],Threadneedle:[0,-25],Bishopsgate:[10,-10],
    Cornhill:[13,6],"’Change Alley":[0,23],"London Bridge":[0,25],
    Tower:[10,-15],Wapping:[0,26],"Pall Mall":[0,22],"Charing Cross":[0,26],
    "Leicester Fields":[0,-16],"Monmouth St":[0,-19],"Drury Lane":[0,-16],
    "Kit-Cat":[0,21],"Hay Market":[-8,18],
  }).map(([k,offset]) => [k,{at:anchors[k],offset,major:true,...((k in streets||k in panels||k==="Dartmoor"||k==="Boyne"||k==="Grain") && {kind:"landmark"})}]));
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
  const leg=(from,to,mode,...via)=>passages.push({from,to,mode,via,directed:true});
  const ride=(a,b,...waypoints)=>leg(a,b,"land",...waypoints.map(([lon,lat])=>p.at(lon,lat)));
  const walk=(a,b,...via)=>leg(a,b,"land",...via);
  walk("Newgate","St Paul’s",[314,761]);
  walk("St Paul’s","Cheapside",[342,764]);
  walk("Cheapside","Cornhill",[422,762]);
  walk("Cornhill","Bishopsgate",[504,754]);
  walk("Bishopsgate","Threadneedle",[482,734]);
  walk("Threadneedle","Cheapside",[399,750]);
  walk("Cheapside","St Paul’s",[342,764]);
  walk("St Paul’s","Charing Cross",[272,803],[223,826]);
  walk("Charing Cross","Pall Mall",[158,831],[151,836]);
  ride("Woolsthorpe","Cambridge",[-.41,52.64],[-.04,52.49]);
  ride("Cambridge","London",[.05,52.03],[-.04,51.84]);
  walk("Tower","Charing Cross",[463,816],[400,789],[345,802],[302,796],[263,807],[223,826]);
  leg("Charing Cross","London Bridge","river",[234,882],[266,870],[317,849],[366,835]);
  leg("London Bridge","Wapping","river",[514,858],[542,870]);
  ride("Dundalk","Boyne",[-6.38,53.89]);
  ride("Boyne","Dublin",[-6.3,53.59],[-6.26,53.46]);
  ride("Dublin","Limerick",[-6.86,53.2],[-7.2,53.07],[-7.62,52.99],[-8.12,52.84]);
  ride("Limerick","Mullingar",[-8.35,52.86],[-7.89,53.12],[-7.53,53.25]);
  ride("Mullingar","Ballymore",[-7.51,53.49]);
  ride("Ballymore","Athlone",[-7.76,53.46]);
  ride("Athlone","Aughrim",[-8.06,53.36],[-8.19,53.34]);
  walk("London Bridge","Cornhill",[466,798]);
  walk("Cornhill","’Change Alley",[436,768]);
  walk("’Change Alley","Bishopsgate",[441,777],[480,767]);
  walk("Bishopsgate","’Change Alley",[480,767],[441,777]);
  leg("Dover","Gravesend","sea",p.at(1.54,51.25),p.at(1.51,51.43),p.at(1.34,51.51),p.at(.82,51.47),p.at(.57,51.48));
  const reach=[p.at(.29,51.47),p.at(.25,51.45)];
  const pool=[p.at(.13,51.51),p.at(.04,51.49),p.at(0,51.51),p.at(-.04,51.49)];
  leg("Gravesend","Erith","river",...reach);
  leg("Erith","London","river",...pool);
  ride("Plymouth","Lostwithiel",[-4.28,50.46],[-4.47,50.45]);
  ride("Lostwithiel","Dartmoor",[-4.49,50.5],[-4.26,50.55],[-4.15,50.57]);
  ride("Woodstock","Windsor",[-1.21,51.83],[-1,51.66],[-.89,51.57]);
  ride("Windsor","London",[-.5,51.5],[-.31,51.47]);
  leg("London","Erith","river",...pool.slice().reverse());
  leg("Erith","Gravesend","river",...reach.slice().reverse());
  leg("Gravesend","Grain","river",p.at(.46,51.49),p.at(.53,51.5),p.at(.59,51.48));
  walk("Leicester Fields","Monmouth St",[119,793]);
  walk("Monmouth St","St Giles",[155,762]);
  walk("St Giles","Drury Lane",[183,749],[209,751]);
  walk("Drury Lane","Kit-Cat",[233,787],[219,790]);
  walk("Newgate","Kit-Cat",[282,750],[280,800],[243,814]);
  walk("Kit-Cat","Charing Cross",[204,824]);
  walk("Charing Cross","Hay Market",[164,833]);
  walk("Newgate","Holborn",[264,721]);
  walk("Holborn","St Giles",[175,734]);
  walk("St Giles","Tyburn",[114,742]);
  const roads = passages.filter(s => s.mode==="land" && !(s.from in streets)).map(s => ({
    kind:"road",minZoom:1,points:[anchors[s.from],...s.via,anchors[s.to]],
  }));
  const visit = (id, place, label, locator, note, links = []) => ({
    id, place, label, locator, note, refs:[0], links:links.map(([label,hash])=>({label,hash:"#baroque-cycle-"+hash})),
  });
  const route = (name,time,note,...visits) => [{name,time,note,refs:[0],stops:visits.map(v=>v.place),visits}];
  const books = [
    volume(0,[memory],"Book 1. Enoch recalls this English journey in October 1713. His listeners have just crossed the Charles. The heading supplies the year of his call on Clarke. On the European panel start at Vienna. After Amsterdam, Jack rides west across the Netherlands while Eliza calls on the French delegation.",
      route("Enoch Root","1655","A boy asks for a date in Charlestown. Enoch gives him the long way round to Grantham.",
        visit("enoch/london","London","A lighter load","Book 1 · Charlestown, the salt smugglers","Enoch tells the boys he sold supplies to English gentlemen in London after crossing from France."),
        visit("enoch/oxford","Oxford","Another apothecary","Book 1 · Charlestown, Wilkins at Wadham","Enoch meant to call on Wilkins in Oxford. An apothecary there urges him to visit Clarke in Grantham."),
        visit("enoch/grantham","Grantham","Before daybreak","Book 1 · 1655, Clarke’s house","Enoch waits for a clear night and a full moon before riding north. He leads his horse into the yard before the roosters wake.",[["Ben’s clues","reckoning?item=ben"],["The year in print","timeline?event=grantham"]]))),
    volume(1,[letters],"Book 5. Eliza tells where the papers were stolen and where they entered the post. The place between them belongs to a separate letter. Read the Bonanza panel back and forth from Algiers. The jump from Cairo to Ahmadabad omits intervening years. Jack and Padraig recall the loss of the prize in India.",
      route("Bob’s letter and Eliza’s account","September 1689","Dundalk lies between the two towns Eliza names. The date on Bob’s letter belongs to Dundalk.",
        visit("letters/dundalk","Dundalk","Bob dictates","Book 5 · Dundalk, 6 September 1689","The Juncto opens here. The reader has already met Jack in October on the Barbary Coast.",[["The earlier opening","timeline?event=dundalk"]]),
        visit("letters/dublin","Dublin","Theft","Book 5 · Dunkerque, Eliza’s account","Eliza places the theft of d’Avaux’s papers in Dublin. Her report leaves their path north open."),
        visit("letters/belfast","Belfast","Into the post","Book 5 · Dunkerque, Eliza’s account","Eliza names Belfast as the place of posting. Bob dictated his own letter in Dundalk.",[["The two books","reckoning?item=alternation"]]))),
    volume(2,[coach,w6],"Book 6. Dartmoor stands for the district. The Saracen’s Head is near the meeting on the moor. Its site remains open. The coach skirts Bath and Winchester, taking a roundabout course to Woodstock. The 28 July rides overlap. Caroline reaches the club while Jack is negotiating at Newgate.",
      route("Daniel and Threader","December 1713 – January 1714","Threader can afford to lose ground. The houses along his way matter more to him than reaching London quickly.",
        {...visit("coach/landfall","Plymouth","Minerva needs repairs","Book 6 · The Story Thus Far, the storm off the Scillies","Minerva makes harbour late in December. Daniel plans to continue to London overland and runs into Will Comstock, whom he once taught in England.",[["After the pursuit","timeline?event=crossing"]]),refs:[1]},
        {...visit("coach/christmas","Lostwithiel","Twelve days with Will","Book 6 · The Story Thus Far, the earl’s invitation","The earl takes Daniel home to his family for Christmas. The pin marks the town near his seat. He persuades his old teacher that there is time for a detour on the way to London."),refs:[1]},
        visit("coach/moor","Dartmoor","A seat in the coach","Book 6 · Dartmoor, The Saracen’s Head and Southern England","After the gathering on the moor Daniel accepts a ride to London. Threader collects him at the nearby inn before dawn on 16 January.",[["The pickup","timeline?event=pickup"]]),
        visit("coach/woodstock","Woodstock","The missing wagons","Book 6 · Southern England, 27 January","Threader steers clear of Oxford and calls on the Duke’s people near the unfinished palace. Daniel wonders what carries the wealth of estates to London.",[["A balance in silver","reckoning?item=balance"]]),
        {...visit("coach/windsor","Windsor","A bed near Eton","Book 6 · Southern England, the market towns","Market traffic slows the coach. Threader welcomes a chance to call on the local gentry. Daniel has hardly started walking towards Slough when a Fellow of the Royal Society offers him a room."),refs:[1]},
        {...visit("coach/london","London","The baggage-cart","Book 6 · Sunday, 31 January, and the arrival in Crane Court","After a sermon on the London road Daniel returns to the streets of his youth. At the Royal Society Henry Arlanc helps him down. The blast that follows destroys his luggage.",[["The explosion","timeline?event=cart"]]),refs:[1]})),
  ];

  books[2].routes[0].refs=[0,1];
  // Each stop on a London walk refers to the street plan, never the regional
  // pin for London. The same stretch of river carries two opposite voyages.
  const trip=(book,key,name,time,note,...steps)=>{
    const b=books[book];
    const visits=steps.map(([id,place,label,part,locator,detail,event])=>{
      const source={plan:c4,1:q1,2:q2,3:q3,4:voyage,5:c5,6:w6,7:w7,8:w8,city:bank}[part];
      if(!b.sources.includes(source)) b.sources.push(source);
      return {...visit(key+"/"+id,place,label,"Book "+(part==="city"?5:part==="plan"?4:part)+" · "+locator,detail,
        event?[["On the calendar","timeline?event="+event]]:[]),refs:[b.sources.indexOf(source)]};
    });
    b.routes.push({name,time,note,refs:unique(visits.flatMap(v=>v.refs)),stops:visits.map(v=>v.place),visits});
  };
  trip(0,"errands","Daniel and Hooke’s list","Summer 1665",
    "The Plague Year. Daniel has an invitation to Epsom and a list of things to fetch first. Trace his walk into the City on the sketch, then his much heavier journey out.",
    ["gate","Newgate","The silent prison",1,"The Plague Year, through Newgate",
      "Against his own good sense Daniel turns towards the infected town. The prison is still occupied even though no sound comes from it. He can hear a bell ahead of him.","plague"],
    ["church","St Paul’s","A detour past the transept",1,"The Plague Year, the south side of the cathedral",
      "Daniel goes round the long way to see the damage to the old church. In the burial ground, earth and graves are piling up around the fabric he has come to inspect."],
    ["orphans","Cheapside","A house under quarantine",1,"The Plague Year, men on ladders",
      "Children are coming out of a boarded house through the upstairs windows. Daniel’s instructions take him on to St Lawrence Jewry, where a drainpipe leads to a font full of frogs."],
    ["hill","Cornhill","At the top of the City",1,"The Plague Year, the receding tide",
      "Running water tells Daniel which way to climb. Above the goldsmiths’ district the streets divide. One leads straight down towards the river, another towards Bedlam."],
    ["college","Bishopsgate","The curator’s quarters",1,"The Plague Year, Gresham’s College",
      "Hooke’s collection includes slices of tree trunks. Daniel sorts out parts for delicate machinery and takes charge of mail which has accumulated under a very odd name."],
    ["cart","Threadneedle","Thomas Ham lends a hand-cart",1,"The Plague Year, the goldsmith’s cellar",
      "The heavy cart for moving lock-boxes to the Mint has been idle since the outbreak. Below the shop Daniel uncovers part of a mosaic near the buried Walbrook."],
    ["west","Cheapside","Pushing west",1,"The Plague Year, the loaded hand-cart",
      "Daniel goes out with the cart that has made Hooke’s commission possible. This time he has the cathedral ahead of him. He is in a hurry to leave the burial ground behind."],
    ["ditch","St Paul’s","One breath to Ludgate",1,"The Plague Year, the mound of graves",
      "Daniel holds his breath as he goes round the church. The crossing of Fleet Ditch lies on this side of the town, beyond the gate. The direction of travel has reversed."],
    ["cross","Charing Cross","Hard ground",1,"The Plague Year, the dried mud",
      "The crossing Daniel expected to be impassable to his wheels has dried out in the heat. Ordinary traffic has fallen away. His last delivery now lies within reach."],
    ["mail","Pall Mall","The missing correspondent",1,"The Plague Year, the packet addressed to Grubendol",
      "Oldenburg is still in town. Daniel leaves the mail at his door and on the walk away sorts its puzzling address into the surname of the man who has received it."]);
  trip(0,"orbit","The measure of the Earth","September 1666",
    "The account of Daniel’s ride south begins with two missing numbers. Isaac needs a dimension for his calculation. Drake thinks he knows the day the world will end.",
    ["radius","Woolsthorpe","A calculation interrupted",1,"Early September, the planetary orbit theory",
      "Daniel has been helping Isaac with the arithmetic. To connect what happens to a weight at ground level with what happens in the heavens they need the distance from here to the Earth’s centre.","apple"],
    ["volume","Cambridge","A new book",1,"Early September, the stop at Cambridge",
      "Plague drove the two men away from their college rooms in the spring. Daniel ventures back to collect a book which promises to settle the circumference of the Earth."],
    ["spark","London","The fuse on Holborn",1,"Early September, the ride through the Great Fire",
      "A messenger catches him twenty miles out. Daniel rides into a night lit by flame and follows the sound of explosions to his father’s house. The firebreak will cost Drake his life.","fire"]);
  trip(0,"jeffreys","Daniel and Bob seek Jeffreys","11 December 1688",
    "The search sends the pair west through the streets and back east in a hired boat. Read the passage under the bridge as Daniel remembers it on landing.",
    ["byward","Tower","Churchill on the causeway",3,"11 December, Byward Tower",
      "Bob suggests looking for a house at Charing Cross. The encounter on the way out of the Tower changes how he treats Daniel. He sees Churchill shake the philosopher’s hand."],
    ["bonfire","Charing Cross","Firelight on the windows",3,"11 December, the house near the bonfire",
      "In a room overlooking the changing colours of the fire Daniel finds Newton and Upnor. The inquiry about a box takes him back to Enoch. Bob and Daniel hire a boat nearby."],
    ["arch","London Bridge","Under Chapel Pier",3,"11 December, the flume recalled at Wapping",
      "To save a walk round the bridge Daniel insists on risking an arch. The current spins the boat and drives it into the pilings. Before he can look up they have swept past Traitor’s Gate."],
    ["tavern","Wapping","The fifth tavern",3,"11 December, King Henry’s Stairs and the Red Cow",
      "The waterman stays behind to bail. Bob and Daniel go up the stairs soaked through. Four fruitless calls bring them to the Red Cow, where their search for Jeffreys comes to an end."]);

  trip(1,"boyne","Bob with William’s army","1689–90",
    "The Ireland chapter looks back from the Shannon. The places in Eliza’s report about stolen papers now have a second story, told by a soldier who had to make the march.",
    ["winter","Dundalk","Winter in camp",5,"Ireland, William’s arrival in Ulster",
      "The regiments have spent the winter here. William pauses on the way south to pick them up. The previous autumn Bob had been dictating a letter from this same camp.","dundalk"],
    ["ford","Boyne","A shot and a diversion",5,"Ireland, the ricochet and the crossing",
      "The ball that hits William has already spent most of its force. A diversion draws James’s men to one crossing while William moves the attack. The mark stands for the battlefield near Oldbridge."],
    ["stoop","Dublin","Teague on a doorstep",5,"Ireland, the march south after the battle",
      "The army leaves piles of abandoned weapons behind it. Amid attacks on Catholic homes Bob looks for a quieter quarter and finds Teague Partry there, smoking on a step."],
    ["wound","Limerick","A winter by the Shannon",5,"Ireland, the siege and the south bank",
      "The regiment stays outside the fortified town. As his scalp heals Bob takes to walking downstream. From the bank he can watch the long approach by water that still lies open to the defenders."]);
  trip(1,"ginkel","The advance to Aughrim","May–July 1691",
    "Follow the Black Torrent Guards from an unsuccessful siege to a crossing of the Shannon far upstream. For Bob the search for a missing household makes the fate of the prisoners personal.",
    ["convoy","Limerick","Sails in the estuary",5,"Ireland, the French convoy in May",
      "Small groups on the opposite bank cheer the French ships. Limerick can count on supplies by sea. Before the fortnight is out Bob’s unit will be marching away from the river."],
    ["train","Mullingar","Rejoining Ginkel",5,"Ireland, the withdrawal towards Mullingar",
      "The troops turn their backs on the west and make for the army assembling in Leinster. Ginkel has the heavy guns brought up from Dublin. The next march will take them back towards the Shannon."],
    ["outpost","Ballymore","A regiment captured",5,"Ireland, the march of 8 June",
      "Taking a small outpost gives the attackers a prize out of proportion to the fort. One of the best regiments on the Irish side is now in their hands."],
    ["bridge","Athlone","A bridge in ruins",5,"Ireland, 19–30 June and the wool warehouse",
      "The defenders hold the bridge under bombardment. A ford downstream decides the battle. Bob crosses into the wreckage looking for news of the Crackingtons. The wagons still have to get through.","shannon"],
    ["causeway","Aughrim","The castle and the bog",5,"Ireland, the charge by Aughrim Castle",
      "The road into the village runs past the castle. Bob sees colours in the bog and cavalry going in under fire. His own wound leaves him exposed to Upnor and dependent on help to get the boys away."]);
  trip(1,"factor","Eliza and the Golden Mercury","June 1692",
    "Eliza makes two calls at the same banking house. Between them a visit to the Royal Society raises a question about what gives one sample of gold extraordinary value.",
    ["arrival","London Bridge","A view through a firebreak","city","London, 4 June New Style / 25 May Old Style",
      "The break in the houses lets Eliza see that the carriage is on a bridge. The horses pull uphill on the City side. At Nag’s Head Court she comes within sight of the Exchange.","nags"],
    ["circuit","Cornhill","The carriage goes round again","city","London, Ravenscar’s triangular circuit",
      "The coach has been circling Cornhill, Threadneedle and Bishopsgate. Ravenscar has much to lose if silver falls. News that the invasion has failed makes him anxious to act."],
    ["pennies","’Change Alley","Too much for the coach","city","London, the first visit to the Golden Mercury",
      "The factor keeps Eliza inside for over an hour. Then the boxes begin to come out. So much newly coined silver goes aboard that the driver protests and Ravenscar calls for another vehicle."],
    ["alchemy","Bishopsgate","Newton’s unusual request","city","Gresham’s College, 10/20 June",
      "A fortnight has passed in London. Eliza learns that the sample Newton seeks might tell him how the particles of gold hold together. He cannot answer that question by weighing her silver.","solomon"],
    ["lawyers","’Change Alley","Lawyers in place of silver","city","Gresham’s College, an hour later at the banking house",
      "The office now holds a company of English lawyers. Outside, City men are listening for news of the House of Hacklheber. The fate of bills falling due has become a public question."]);
  trip(1,"brig","Jack comes home","October 1702",
    "The last passage of Bonanza takes the brig up the tidal Thames. These are places passed from the deck. Read back down the same reach with Daniel and Isaac twelve years later.",
    ["cliffs","Dover","The green downs",4,"En Route from Paris to London, the first land in sight",
      "After events in Paris Jack has been working by instinct. The English cliffs look as strange as anything he saw abroad. The brig turns north to work its way round the coast."],
    ["sands","Gravesend","A tide through the wrecks",4,"En Route from Paris to London, the estuary",
      "The vessel turns west and takes advantage of the flood. The sands are strewn with broken ships. It takes a day of careful sailing to work up the estuary."],
    ["reach","Erith","The brothers’ horizon",4,"En Route from Paris to London, Long Reach",
      "The settlements here once seemed impossibly far away to Jack, Bob and Dick. Anchored ships reach so much farther down the river now that Jack misjudges the distance to the place where Dick died."],
    ["mint","London","Jack the Coiner",4,"En Route from Paris to London, the Pool",
      "After Wapping the lights of the bridge seem faint against the City. Above the sound of the machinery Jack calls out a challenge to the man he takes for Newton on the Tower.","tower"]);

  trip(2,"atalanta","Downstream on Atalanta","23 April 1714",
    "Follow the sloop and the horse-barges out of the crowded Pool. The account keeps cutting back to the Tower, where a very different expedition is getting under way.",
    ["alarm","London","A very short voyage",6,"River Thames, the next morning",
      "Only one company is called to arms. Daniel takes the first bunk he can find aboard the sloop. On waking he discovers they have made a quarter of a mile from Tower Wharf."],
    ["bend","Erith","The soldiers on deck",6,"River Thames, Long Reach between Erith and Greenhithe",
      "By the time Daniel comes up they have almost cleared Long Reach. To see over the rail he must get past a company of dragoons. Newton has news of the Muscovite’s interrogation."],
    ["barges","Gravesend","The horses go ashore",6,"Sloop Atalanta, Gravesend",
      "A crowd collects near the tilt-boat berth. The two barges draw in to unload their horses. Part of the pursuit can now continue by land while the sloop takes the long bend in the river."],
    ["creek","Grain","Where the mainland ends",6,"Sloop Atalanta, the Hope and off the Isle of Grain",
      "A falling tide exposes banks and creeks. Barnes traces Yantlet Creek on the map and explains how the road from Gravesend runs along the chalk. Shive Tor lies out in the tidal flats.","sloop"]);
  trip(2,"flight","Caroline rides as Charles","28 July 1714",
    "Johann and Caroline hope to go east through London to a waiting boat. Eliza has put on a disguise of her own and is drawing attention towards the wrong carriage.",
    ["stable","Leicester Fields","Two grey horses",7,"Monmouth Street, the borrowed geldings",
      "Johann and Caroline leave the stables of Leicester House while the carriage goes south in view of the watchers in the square. The two riders take the opposite direction.","disguise"],
    ["wig","Monmouth St","The princess in breeches",7,"Monmouth Street, the ride north",
      "Johann calls his companion Charles. The princess cannot keep from looking back down the street. Her unfamiliar wig almost comes off and she has to steady it by hand."],
    ["riders","St Giles","Horsemen from Dyot Street",7,"Monmouth Street, the view across Broad St Giles’s",
      "Caroline thinks she understands why men are following them. In their disguises the pair might pass for messengers taking orders from Eliza to Ravenscar."],
    ["sword","Drury Lane","A cry of recognition",7,"Drury Lane, the rider on the chestnut",
      "Johann has gone into an alley. Someone takes the sword from Caroline’s scabbard and a pursuer shouts out her identity. When she is safely back in the saddle she is riding west."],
    ["door","Kit-Cat","Is Waterhouse here?",7,"The end of the pursuit, the waiting sedan chairs",
      "The pursuers have vanished and a porter opens a door for her. On hearing that she has arrived at the Kit-Cat Clubb she knows at once whom to ask for."]);
  trip(2,"phaethon","Jack on the running-board","28 July 1714",
    "The story returns to Newgate a few minutes earlier. Three men have to fit into a carriage for two. Jack volunteers to take the footman’s place.",
    ["terms","Newgate","The third beneficiary",7,"The Black Dogg, the farm in Carolina",
      "Daniel thinks the bargain will cover Jack’s sons. Jack corrects him. Tomba, whom the party met near Acapulco, must have a share as well. The carriage waits in the Press-Yard.","farm"],
    ["club","Kit-Cat","Taking the southern road",7,"From the Press-Yard, the turn at the Old Bailey",
      "Bonfires make Holborn a dangerous choice. The driver heads for Fleet Street and the Strand instead. Jack speaks through a grate, commenting on the club as the carriage passes."],
    ["crowd","Charing Cross","A pause in the commentary",7,"The phaethon, the approach to Cockspur",
      "Amid the fires and fights Jack falls quiet. The driver gets them into the short street that leads to the fork between Pall Mall and the theatre."],
    ["opera","Hay Market","The siege of the opera house",7,"The Italian Opera House, Jack jumps",
      "What first looks like a crowd at the opera begins to look more like a body of militia. The carriage springs up as Jack jumps clear. Newton shouts after him that the deal is unfinished."]);
  trip(2,"sledge","Jack goes to Tyburn","29 October 1714",
    "Track Jack’s progress from prison on the street sketch. The changes of scene to Westminster follow a separate trial involving coins taken from the Pyx.",
    ["gate","Newgate","Behind the portcullis",8,"Procession, the gate between Newgate Street and Holborn",
      "Jack can hear the crowd waiting outside before he can see it. The soldiers between him and the gate block the view. Elsewhere William Ham is asking for his sample of metal.","jury"],
    ["bridge","Holborn","The approach to Fleet Ditch",8,"Procession, Cow Lane and Hooke’s bridge",
      "The sledge carries Jack backwards. At the eastern approach to the bridge the procession is within reach of the fishwives. Beyond the ditch the long road opens out between expensive squares."],
    ["ale","St Giles","The last refreshment",8,"Procession, the halt at St Giles’s",
      "The party stops for the customary bowls of ale. This pause in the journey comes just as the other account is following a change in the weight of the metal."],
    ["birds","Tyburn","Three birds",8,"Tyburn Cross, the hooded monk",
      "At the scaffold Jack recognizes Bob under the hood. Two larks and a blackbird carry a message that could scarcely be entrusted to a voice in this crowd. The report of the hanging will reach the jurors.","larks"]);

  // These two indexes follow chapters. A connector skips the ground between
  // named scenes. It never projects an invented coordinate for Qwghlm.
  trip(0,"fair","Jack and Eliza go to market","1683–84",
    "Read the upper two rows of the European panel. They carry what they can salvage from the siege into a world of mine shares, exchange rates and commodities.",
    ["camp","Vienna","An ostrich in the camp",2,"The Continent, Vienna in September 1683",
      "The search for an ostrich leads Jack into the defeated army’s camp and to Eliza. The silks and plumes they take with them will have to support them long after they leave Vienna.","vienna"],
    ["springs","Bohemia","A winter shelter",2,"Bohemia, the hut at the end of 1683",
      "They go north through land still scarred by an older war. Their winter quarters at the springs give Jack a chance to tell Eliza where his brother and his own children fit into the story."],
    ["mint","Joachimsthal","Geidel’s wagons",2,"Leipzig, the recollection of the mint",
      "In warmer weather the pair go down to see the mint in action. Talk of transporting goods to the fair gets Jack employment. They come north through the Ore Mountains in company with Herr Geidel."],
    ["silk","Leipzig","Duties and disguises",2,"Leipzig, the town gate and the stall",
      "They pay duty on the silk. Eliza has sewn the plumes into the layers of her petticoats. Inside the town she explains how they might turn goods directly into shares in a mine.","fair"],
    ["enoch","Harz","An unexpected adviser",2,"Saxony and the Harz Mountains, the apothecary",
      "Leibniz brings them to the workings. Eliza has been down a cold tunnel. Jack goes to the shop near a blackened church and encounters Enoch, whom he mistakes for the apothecary.","harz"],
    ["exchange","Amsterdam","On the Dam",2,"The Place, the Maiden coffeehouse",
      "By the time Jack comes to collect her at the coffeehouse Eliza is doing business in her own right. His idea of putting money by for the twins is about to collide with her way of using it.","dam"]);
  trip(0,"plumes","Jack carries the plumes","1684–85",
    "A job with Geidel brought the pair to a market. Now Jack leaves the Dutch markets to try Paris. The road to Lyon makes him a carrier of news as well as merchandise.",
    ["leaving","Amsterdam","The ride west",2,"The Dutch Republic, Jack rides out",
      "Jack sets off on Turk. On the road his horse becomes the audience for an account of his earlier dealings with Bob and John Churchill."],
    ["sands","Haarlem","Close to the water",2,"The Dutch Republic, past Haarlem",
      "Once through the town he finds himself on a lonely stretch where there is hardly any ground above the water. He rides down past The Hague towards the Hook of Holland."],
    ["cove","Dunkirk","A Channel storm",2,"The Dutch Republic, the Bomb and Grapnel",
      "The boat carrying Jack, Turk and smuggled cloth shelters on the Flemish coast. He uses the low tide to reach an old haunt at night and finds the harbour much changed."],
    ["arlanc","Picardy","A warning bell",2,"The Dutch Republic, a village in Picardy",
      "Jack rides in hoping to buy oats for Turk. The bell draws him into a conversation about a feared regiment. The armed traveller from the south turns out to be Monsieur Arlanc."],
    ["winter","Paris","The Armenian lodgers",2,"Paris, winter of 1684–85",
      "St.-George has helped Jack find the Armenians. With rooms above them and the wig-maker he settles in for the winter and gets someone else to sell his ostrich plumes."],
    ["news","Lyon","An exchange of news",2,"France, early 1685, the journeys to Lyons",
      "On repeated rides between the two cities Jack carries intelligence of deaths and appointments. The road brings him a close view of a chain of galley slaves on the return in March."],
    ["ball","Paris","The duke’s guests",2,"Paris, spring 1685, the stables and the ball",
      "The return to Paris ends at the duke’s entertainment. Turk is in the stables, Churchill appears and the admiral’s son will leave the encounter short of one hand.","hand"]);
  trip(0,"embassy","Eliza, d’Avaux and the courts","1685–88",
    "While Jack is away, Eliza’s conversations take her from frozen canals to the circle of a king. The dates pick out separate visits across three years.",
    ["ice","The Hague","An audience on skates",2,"The Hague, February 1685, the Hofvijver",
      "The French party is freezing. Only Eliza has arrived on skates. She and d’Avaux take to the canals, where another skater’s appearance complicates the encounter."],
    ["duke","Amsterdam","Monmouth",2,"Amsterdam, April 1685",
      "The Duke of Monmouth’s appearance in Amsterdam draws Eliza into another kind of political calculation. This visit falls between the account of the Lyon road and the Paris ball."],
    ["table","The Hague","Fatio at the table",3,"Het Kanaal and Huygens’s dinner, December 1687",
      "Back in Holland for the winter Eliza sits opposite Fatio. Daniel apologizes for taking her for a servant. The physicists at either end of the table have news of Newton’s work."],
    ["court","Versailles","A title recognized",3,"Versailles, Eliza to Leibniz, 3 February 1688",
      "The name by which Eliza is summoned tells her that she is now a countess. Her correspondence passes through people able to put a private message into Sophie’s own hands.","title"]);
  trip(1,"chapel","The road to the wedding","1689–90",
    "Two journeys in the French correspondence turn on the business of the king. Eliza records the decision she makes at Juvisy after a long stay in Lyon.",
    ["timber","Dunkirk","A commission for timber",5,"Dunkerque residence, the marquis and the shipyards",
      "D’Ozoir reminds Eliza where the money went. Since the king’s shipyards need timber she can buy it for the crown. Letters to the Place au Change will back her credit.","dunkerque"],
    ["business","Lyon","A month away",5,"Eliza to Leibniz, late September 1690, the return from Lyon",
      "In the letter announcing her return to the Île-de-France Eliza reckons the time she has spent here on business at nearly a month. She has been away from Jean-Jacques."],
    ["choice","Juvisy","Rossignol’s house",5,"Eliza to Leibniz, the roads from Juvisy",
      "On the left bank of the Seine the choice is suddenly concrete. She can go across country to Versailles and the child or follow the river to Paris. She chooses the city.","fork"],
    ["wedding","Paris","Two ceremonies",5,"Eliza’s account of the reception at Hôtel Arcachon",
      "A report from Cairo makes it necessary to celebrate a funeral. By order of Louis the intended marriage takes place as well. Étienne is now both a duke and Eliza’s husband.","vows"],
    ["return","Versailles","The carriage home",5,"Eliza to Leibniz, the departure of the newlyweds",
      "The couple drive out from the house in Paris. What Eliza finds on returning to the nursery will bind the fate of her son to a claim on the missing cargo."]);
  trip(1,"saxony","Eliza goes after Johann","March–May 1694",
    "Start with a letter from the port. By the time Eliza can speak to the man who has kept Johann, sickness has scattered the party that left the river.",
    ["captains","Hamburg","A choice of boats","city","Eliza to Rossignol, March 1694",
      "Rossignol’s letter reaches a household busy interviewing captains and buying provisions. Eliza describes the vessels that descend the Elbe and the changes local boatmen make to them."],
    ["landing","Pretzsch","A greeting from Adelaide","city","Pretzsch, the landing and the dower-house",
      "The little girl sees two women waiting and starts waving. The welcome gives way to a medical emergency. Caroline and Adelaide have to be sent on to Leipzig without Eliza."],
    ["banker","Leipzig","A son and heir","city","Leipzig, House of the Golden Mercury",
      "The fair town seems smaller on Eliza’s return. Lothar has lost money but insists he still has a son. The boy’s intervention when Yevgeny attacks the banker changes what returning home could mean.","leipzig"]);

  trip(1,"bonanza","The treasure brig and the Nile","1689–90",
    "Begin at the upper left of the Bonanza panel. A proposal made by captives in Algiers ends in a fight for control of wagons in Cairo. The next turn takes the partners out of the Mediterranean.",
    ["floor","Algiers","The floor of the Kasba","plan","Throne Room of the Pasha, October 1689",
      "Jack, Dappa and Vrej keep their faces down as the plan is considered. Dappa knows enough Turkish to explain the Pasha’s last words when they reach the street. They can go ahead."],
    ["bars","Gulf of Cadiz","A coin for comparison","plan","The Gulf of Cadiz, the ex-viceroy’s brig",
      "Jeronimo expects silver. Nasr throws a piece of eight on top of the captured metal. Against the bars the coin makes their colour unmistakable. All the calculations have to be done again.","bars"],
    ["thirteen","Malta","What to tell the investor","plan","Off Malta, the council on deck",
      "The Cabal argues over how much to disclose and when. The investor has friends in Egypt. By the time the fleet sails for Alexandria the partners still have a serious difference over their obligations."],
    ["jonzac","Rosetta","A French escort","plan","After Malta, Street of the Wigmakers",
      "Alexandria would give the French too much power over them. At Rosetta de Jonzac’s dragoons set off along the bank while the galleot proceeds upstream. The winding channel makes keeping pace difficult."],
    ["khan","Cairo","The burning stables","plan","Khan el-Khalili, the duke’s arrival",
      "The admiral rides in from his barge. Jack has a question for him about Eliza and her mother. Leaving de Jonzac alive to report the answer, the partners have to get the wagons out through barricades.","cairo"]);
  trip(1,"minerva","An estate and a ship","1693–1700",
    "The middle row follows Bonanza from right to left. Years pass between sections. Work at an animal hospital, a battle and a grant of land precede the voyage for mercury.",
    ["animals","Ahmadabad","Who may feed the animals?","plan","Ahmadabad, September 1693",
      "Jack has found work at an animal hospital. Surendranath explains what governs the care of the creatures there. On the road the survivors will piece together how they lost the gold.","hospital"],
    ["elephant","Broach road","Mr Foot gives chase","plan","The Surat–Broach Road, the oxbow",
      "Recollections of the pirates off India give way to fighting on land. As the phosphorus catches fire an elephant pursues the enemy instead of returning to the river.","phosphorus"],
    ["trees","Teak clearing","The king’s estate",4,"Southern Fringes of the Mogul Empire, late 1696",
      "As Jack shows his sons the land under his control, they hear axes. Danny guesses why this particular wood can survive the insects of India. In the clearing the boys begin to see the scale of the enterprise.","teak"],
    ["name","Malabar","A bottle of champagne",4,"Malabar, the mast and the bowsprit",
      "The recovery of the great mast is followed by a salute. Jack is about to name the ship when Enoch intervenes. The next Bonanza section jumps ahead to a very different coastline.","bottle"],
    ["flasks","Japan","A transfer offshore",4,"Japan, May 1700, the cargo barge",
      "Minerva must remain offshore. The men move flasks between vessels, packing them with straw. A bead escapes across the deck. This is the metal used to separate silver from ore.","flasks"]);
  trip(1,"pacific","Minerva and the silver trade","1700–02",
    "The third row carries the story into New Spain and back to the Atlantic. Ship and company part ways inland. The final island is a fictional rendezvous.",
    ["passage","Japan","Ready for the crossing",4,"Japan, departure preparations after the transfer",
      "The crew has to take the weight of its new cargo across the Pacific. In the next section a burial at sea makes the length of that passage painfully apparent."],
    ["bay","Golden Gate","A turn between headlands",4,"The Pacific Ocean, ten days after Arlanc’s burial",
      "Arlanc has died of scurvy. After so much open water the headlands give way to an immense sheltered bay where fresh food can be obtained. The ship can continue south.","gate"],
    ["port","Port Marqués","One watch at a time",4,"The Pacific Ocean, the anchorage by Acapulco",
      "The crew may land in turns. The foremast has to be rigged while messages go inland. Edmund de Ath brings the viceroy’s sealed letters to the anchorage from Acapulco."],
    ["trial","Mexico City","A hearing in public",4,"Mexico City, New Spain, the auto-da-fé",
      "The Church and representatives of the crown have assembled. There are men in the city with good financial reasons to help the strangers who brought in the mercury.","silver"],
    ["share","Guanajuato","Moseh’s share",4,"After Mexico City, the journey north into the mining country",
      "The mines become smaller as the riders work north. Moseh uses piles of dried beans to show the result of years of reckoning. Jimmy, Danny and Tomba recover silver to pay his share."],
    ["letter","Qwghlm","An untrustworthy letter",4,"Qwghlm, the Dutch-hammer and de Gex’s visit",
      "A letter bearing Eliza’s name lures the ship to the reef. The pilot disappears overboard. In captivity Jack learns how de Gex substituted a forgery for the letter sealed in van Hoek’s chest.","reef"]);

  // Each line is a link between episodes, including the inland legs of
  // the voyage. Space in the indexes represents neither miles nor days.
  const sea=new Set(["Haarlem/Dunkirk","Algiers/Gulf of Cadiz","Gulf of Cadiz/Malta",
    "Malta/Rosetta","Malabar/Japan","Japan/Golden Gate","Golden Gate/Port Marqués","Guanajuato/Qwghlm"]);
  const rivers=new Set(["Rosetta/Cairo","Hamburg/Pretzsch"]);
  for(const b of books) for(const {stops} of b.routes) {
    if(!(stops[0] in panels)) continue;
    for(const [i,to] of stops.slice(1).entries()) {
      const from=stops[i],key=from+"/"+to;
      const [x0,y0]=panels[from],[x,y]=panels[to];
      const mode=sea.has(key)?"sea":rivers.has(key)?"river":"land";
      const via=x===x0?[[x+42,y0],[x+42,y]]:[[(x+x0)/2,(y+y0)/2-3]];
      if(key==="Pretzsch/Leipzig") leg(from,to,mode,[1355,y0],[1355,y]);
      else if(key==="Dunkirk/Lyon") leg(from,to,mode,[912,y0],[912,y]);
      else if(key==="Paris/Versailles") leg(from,to,mode,[1115,y0],[1115,y]);
      else leg(from,to,mode,...via);
    }
  }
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
  const plan=K.group(
    K.shape(K.box(31,647,566,282),"interior","#efdeb7"),
    K.line([...K.box(37,653,554,270),[37,653]],1),
    K.shape(K.ribbon([[228,922],[234,884],[266,870],[317,849],[366,835],[400,845],
      [461,854],[514,858],[542,870],[561,874],[590,892]],14,18),"interior","#97b0ac"),
    K.line([[457,838],[461,854],[462,871]],3),
    K.line([[464,838],[468,854],[469,871]],2),
    K.line([[270,717],[263,740],[265,780],[268,810],[277,862]],1.5),
    // The raised ground around Cornhill and the triangular circuit of the
    // Exchange are easier to follow with one continuous street network.
    K.line([[75,745],[114,742],[146,745],[175,734],[225,718],[264,721],[303,730],[314,761],[325,786]],1.3),
    K.line([[94,799],[119,793],[154,777],[155,762],[146,745],[183,749],[209,751],[236,764],[233,787],[219,790],[210,804],[204,824],[203,852]],1),
    K.line([[303,730],[282,750],[280,800],[243,814],[210,804]],1),
    K.line([[87,855],[151,836],[158,831],[203,852],[223,826],[263,807],[302,796],[325,786],[342,764],
      [365,754],[422,762],[470,769],[504,754],[506,713]],1.3),
    K.line([[365,754],[399,750],[435,733],[482,734],[506,713]],1.2),
    K.line([[422,808],[436,768],[470,769],[466,798],[461,854]],1),
    K.line([[466,798],[506,824],[536,839],[553,864]],1),
    K.line([[440,677],[565,677]],1),K.line([[61,677],[183,677]],1),
  );
  const strip=(left,top,width,height,rows)=>{
    const run=rows.flatMap((row,j)=>j%2?[...row].reverse():row);
    const paths=run.slice(1).flatMap((to,i)=>{
      const from=run[i];
      if(!passages.some(s=>s.from===from&&s.to===to)) return [];
      const [x0,y0]=anchors[from],[x,y]=anchors[to],sign=x>x0?1:-1;
      if(x===x0) return [K.line([[x,y0],[x+42,y0],[x+42,y],[x,y]],1)];
      const mid=(x0+x)/2;
      return [K.line([[x0,y0],[x,y]],1),K.line([[mid-5*sign,y-3],[mid,y],[mid-5*sign,y+3]],1.3)];
    });
    return K.group(K.shape(K.box(left,top,width,height),"interior","#efdeb7"),
      K.line([...K.box(left+5,top+5,width-10,height-10),[left+5,top+5]],1),...paths);
  };
  const scene = K.group(plan,
    strip(899,22,468,229,europe),strip(819,758,549,177,world),
    K.line([[956,218],[1071,218],[1113,218],[1113,170],[1071,170]],1),
    K.line([[1186,122],[1230,122],[1230,170],[1186,170],[1141,170],[1141,218],[1186,218]],1),
    K.line([[956,122],[912,122],[912,218],[956,218]],1),
    K.line([[1301,218],[1355,218],[1355,74],[1301,74]],1),
    K.line([[1318,807],[1358,807],[1358,816]],1),K.line([[1358,824],[1358,836]],1),K.line([[1358,844],[1358,854],[1318,854]],1),
    dial(685,460,54),K.moon(571,552,14),F.rider(624,607,{scale:2.15,gait:"walk",dress:"cloak",hat:"brim"}),
    letter(103,262,-12),letter(130,280,9),
    F.carriage(672,899,{horses:1,scale:1.42,tint:"#7a3a2b"}),
    K.line([[638,901],[768,901]],1.6),K.line([[571,614],[704,614]],1.6),K.line([[43,341],[193,341]],1.6),
  );
  const titles = Object.fromEntries([
    ["I · Enoch’s night ride",682,642,17],["Boston · 1713",685,391,17],
    ["Grantham · 1655",682,662,16],
    ["Europe · Jack and Eliza",1133,53,21],["Bonanza · the world voyage",1093,786,20],
    ["II · Two letters",118,371,23],["Bob dictates",118,399,18],["6 September 1689",118,422,18],
    ["Theft in Dublin",118,455,18],["Post in Belfast",118,478,18],
    ["III · The slow coach",698,923,17],
    ["London · street sketch",312,681,21],["Newgate to Tyburn",127,913,17],["The Thames",315,895,16,"river",-14],
    ["Ireland",461,437,20,"polity"],["Irish Sea",700,332,20,"sea",65],
    ["England",1026,474,22,"polity"],["Wales",879,516,17,"polity"],
    ["Shannon",379,244,17,"river",-76],["Trent",1083,341,17,"river",-73],
    ["Severn",931,513,17,"river",71],["Thames",1135,663,17,"river",7],
    ["North Sea",1296,364,17,"sea",65],
  ].map(([name,x,y,size,kind="chamber",angle=0])=>[name,{at:[x,y],size,kind,angle}]));
  return {...common,id:"baroque-cycle",name:"A ride, a letter and a coach",anchors,
    note:"The clock gives the time on Boston Common. Enoch’s ride, Bob’s letters and Daniel’s slow coach lead into walks through London, campaigns in Ireland and two voyages on the Thames. Dashed roads sketch connections between named places. London has its own street plan. The Europe and Bonanza panels index scenes in sequence, with separate journeys in Europe. Their lines skip intervening travel and carry no scale. The gap between Egypt and India spans three years. Ships pass the towns marked along the estuary. The emblems are imaginary. Regional centres, shores and waters follow GeoNames (CC BY 4.0) and Natural Earth. Hills suggest uplands. The scale holds near 52.4° north.",
    sources:unique([boston,...books.flatMap(b=>b.sources),"https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",...Object.values(coords).map(c=>c[3]),
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
      "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_lakes.geojson",
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
    ]),
    geography:{chart:"land",climate:"none",compass:[108,567],cartouche:[206,61],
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
  // Keep the kit’s linked-source check on web references. The compiler
  // also accepts unlinked print citations in the full geography list.
  const {spec} = writeSheet(dir, {...sheet,
    sources:sheet.sources.filter(source=>source.startsWith("https://")),
    geography:{...sheet.geography,sources:sheet.sources},
  });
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

// Each event has a place on the page and a rank on the calendar. Dates
// supplied by a speaker are kept apart from the heading over the scene.
function calendar() {
  const sources=[...primary,q1,q2,q3,c4,voyage,c5,bank,w6,w7,w8,ends];
  const rows=[];
  const add=(part,ref,id,rank,date,name,locator,note,detail)=>{
    const book=part<=3?0:part<=5?1:2;
    rows.push({part,book,id,rank,date,name,locator:"Book "+part+" · "+locator,ref,note,detail});
  };
  const remember=(...args)=>add(1,1,...args);
  const college=(...args)=>add(1,5,...args);
  const vagabonds=(...args)=>add(2,6,...args);
  const odalisque=(...args)=>add(3,7,...args);
  const bonanza=(...args)=>add(4,8,...args);
  const ship=(...args)=>add(4,9,...args);
  const juncto=(...args)=>add(5,10,...args);
  const court=(...args)=>add(5,11,...args);
  const road=(...args)=>add(6,4,...args);
  const gold=(...args)=>add(6,12,...args);
  const currency=(...args)=>add(7,13,...args);
  const system=(...args)=>add(8,14,...args);
  const after=(...args)=>add(8,15,...args);
  add(1,0,"boston",510,"12 Oct 1713","Boston · 10:33:52 am","Boston Common, opening",
    "Enoch reaches a crowd at a time given to the second. Ben takes him to the Charlestown ferry. In the purse the worn Spanish coins make Enoch think about the English money he has yet to see.",
    "The time belongs to the gathering on the Common. By the time a horse has to be paid for, the pair are already at another scene.");
  remember("peace",1,"1648","Ben dates the peace","Charlestown, Clarke’s letters",
    "The boys’ apple fight reminds Enoch of a similar encounter. His first clue to the year is that it had become possible to get letters through to Leipzig again. Ben dates the Peace of Westphalia.",
    "The event Ben supplies opens the correspondence. Enough time still has to pass for Clarke to send repeated requests.");
  remember("king",2,"1649","Godfrey dates the axe","Charlestown, the king’s death",
    "Daniel’s son supplies another English date. Enoch speaks of years of letters from Clarke. Ben now has enough to place the ride in the middle of the following decade.",
    "The second boy adds a check on Ben’s reckoning. Neither boy can remember the execution. They are dating a story heard in 1713.");
  remember("coronation",3,"1654","A French coronation","Charlestown, the detour to Paris",
    "Enoch remembers travelling to see Louis XIV crowned. The number he gives the boys dates that occasion. Another crossing and visits in England still stand between them and the year they want.",
    "The itinerary narrows the interval. The leap to the next point occurs as Enoch begins to date the pendulum clock he saw in The Hague.");
  remember("grantham",4,"1655","Clarke’s yard","End of Charlestown and heading 1655",
    "A heading completes Enoch’s unfinished sentence. He waits for moonlight before riding north from Oxford and leads his horse into Clarke’s yard before daybreak.",
    "Inside the house the walls and dismantled objects in the boys’ room tell Enoch something about the child whose work he has come to inspect.");
  college("summons",511,"12 Oct 1713","Caroline’s letter","Newtowne, Daniel’s numbered cards",
    "In Massachusetts again, Enoch collects the cards scattered on the floor. He has brought Daniel a summons from Princess Caroline. The man who is to mediate the calculus quarrel is absorbed in a project of his own.",
    "The two October headings enclose fifty-eight years of memory in a single day. Ben’s directions have brought Enoch to Daniel’s institute.");
  college("bodkin",7,"1663","Newton’s eye","Trinity College, Daniel returns from the tavern",
    "Daniel returns to his rooms after an unsuccessful attempt to convert Roger. He is appalled at the sight of Newton probing his eye. Newton insists on a more careful observation of what the probe actually touches.",
    "Daniel’s alarm and Newton’s demand for precision belong to their years as students. The next switch takes Daniel back aboard a ship.");
  college("ship",512,"Oct 1713","Aboard Minerva","Aboard Minerva, Massachusetts Bay",
    "Daniel has left Boston aboard Van Hoek’s armed merchantman. His memories of Cambridge repeatedly interrupt the account of a voyage that takes an unexpectedly long time to clear the New England coast.",
    "The Massachusetts Bay headings initially give only October. Reading across the falls in the curve brings the college years forward between scenes at sea.");
  college("plague",9,"Summer 1665","Drake stays","The Plague Year, dinner at Drake’s house",
    "There are cattle on one side and men ringing bells for the dead on the other. Daniel’s father has no intention of leaving his London house. His son finds a different community in the country.",
    "The room and the unchanging meal give the epidemic a household scale. Epsom will provide space for the displaced investigators.");
  college("epsom",10,"1665–66","A country laboratory","Epsom, John Comstock’s seat",
    "Animals, bones and improvised equipment crowd the grounds of the estate. Daniel works alongside Hooke and Wilkins. Long afterwards he will remember holding candles for the dissections.",
    "The country refuge gives the investigators time together. The later fear of Hooke’s blade draws on the very work Daniel helped him perform.");
  college("apple",11,"Spring 1666","At Woolsthorpe","Woolsthorpe, the attic of the manor",
    "Isaac sends directions to his house in Lincolnshire. In the attic a small opening for owls has another use. For a moment the friends can play with an experiment and forget their difficulties.",
    "The next term at Cambridge lasts only until another plague death. Daniel is coming back from helping Newton with numbers when news reaches him on the road.");
  college("fire",12,"Sep 1666","Fire on Holborn","After Woolsthorpe, the messenger north of London",
    "A rider brings word of the fire. Daniel races to Holborn through smoke and falling masonry. He reaches his father just as the demolitions meant to starve the fire turn deadly.",
    "Follow Daniel’s way over the wreckage. The spark he sees below him and the explosion that follows leave no time to get Drake clear.");
  college("bridge",13,"1673","A gap in the bridge","London Bridge, the Square",
    "A firebreak in the houses gives London Bridge an open square at the midpoint. The narration approaches the gap both from the river and along the crowded road over it.",
    "The bridge is a place to do business as well as a means of crossing. A waterman trying to shoot the bridge sees it from an entirely different angle.");
  college("teach",513,"Nov 1713","Blackbeard’s quarry","Last Cape Cod Bay section, Dappa on the quarterdeck",
    "Daniel discovers that Blackbeard is after him. Dappa and Van Hoek are already studying the schooner’s rig and hull. The men’s disagreement about its origins gives Daniel a task for his newly acquired seamanship.",
    "The New England voyage breaks off while the danger is still fresh. The opening retrospective in volume three will supply the result.");
  vagabonds("mud",8,"1665","Three mudlarks","The Mud Below London, the taut rope",
    "Dick, Bob and Jack leave their mother’s shack on the Isle of Dogs to scavenge beside the Thames. Dick goes overboard. Only later do the two survivors wonder what their pull on the rope did to him.",
    "The second internal book returns to the plague year through another family. The boys’ search for work eventually takes them to Newgate and the Tyburn crowds.");
  vagabonds("vienna",14,"Sep 1683","Vienna · the rescue","The Continent and the Grand Vizier’s camp",
    "Following an ostrich through the fighting at Vienna brings Jack upon Eliza. What he and his new companion take away from the Turkish camp becomes the stock they can try to sell in Saxony.",
    "The horse and the plumes are valuable in different markets. The first obstacle is surviving long enough to reach the next fair.");
  vagabonds("fair",15,"Apr 1684","Leipzig fair","Leipzig, the silk stall and the bourse",
    "Eliza handles customers while Jack shows off the silk. At the bourse the trade in written promises sits beside the physical business of melting coins. Leibniz becomes their guide to another source of metal.",
    "Ten years later a newly wealthy Eliza will find this same town much smaller than the city she remembered from her trading days.");
  vagabonds("harz",16,"Apr 1684","Silver and mercury","Saxony and the Harz Mountains, mine visit",
    "Following Leibniz into the mountains shows the pair how mercury helps separate silver from ore. Heat drives the two metals apart again. Around Walpurgisnacht Jack worries about what his own boys will inherit.",
    "The silver can be minted. The recovered mercury can be used again. The value of this second metal will matter when Minerva takes on cargo in Japan.");
  vagabonds("dam",17,"Summer 1684","The Damplatz","The Place, the Maiden coffeehouse",
    "Eliza spends her days near the Exchange in Amsterdam. When Jack comes to collect her, it is far from obvious to him whether he has caught her flirting, conducting business or doing both.",
    "The money he thinks of as the twins’ inheritance is already in circulation. The disagreement gives the journeys that follow a second purpose.");
  vagabonds("hand",19,"Spring 1685","The Paris ball","Paris, the disturbance at Hôtel Arcachon",
    "Jack’s visit to Paris ends in violence at the duke’s entertainment. Étienne loses a hand. The young man will have ample time to remember the encounter before Jack becomes his prisoner.",
    "The injured man is the admiral’s son. Seventeen years later the account returns to this house with a second duke and another armed guest.");
  vagabonds("capture",20,"1685","Taken by corsairs","Coast of Europe and of Northern Africa, God’s Wounds",
    "The breach with Eliza over the slave trade leaves Jack in tears aboard ship. The corsairs who take the vessel show little interest in the cargo of shells. The crew itself is valuable.",
    "Jack’s captivity begins here. A later volume will let him tell the difference between the remembered rhythm of rowing and his present surroundings.");
  odalisque("whitehall",18,"Feb 1685","Back at Whitehall","Whitehall Palace, the return to court",
    "The third book winds back to Daniel among the courtiers as the reign of Charles II ends. After more than a decade of change he finds himself measuring the persistence of the old arrangements.",
    "The future of the king’s brother now matters to everyone at court. The switch returns to events earlier in the year than Jack’s disturbance in Paris.");
  odalisque("title",21,"3 Feb 1688","A countess by name","Versailles, Eliza to Leibniz",
    "Eliza learns that she has become the Countess de la Zeur when someone calls for her by that title. Madame offers to have the letter carried to Sophie by hand.",
    "The letter gives the newly titled woman’s account of a decision made at the king’s rising. Its journey to Hanover depends on another woman at court.");
  odalisque("decipher",22,"Nov 1688","The journal translated","Rossignol’s covering report to Louis XIV",
    "The September journal entries reach the king through Rossignol’s translation and a November report. As he deciphers the text, troops move on the Rhine and William crosses to England.",
    "In another letter Eliza will reveal just how much the translator had to gain by keeping his own role out of this version of the journal.");
  odalisque("birth",23,"Aug 1689","A living boy","Eliza to Leibniz, the concealed birth account",
    "The outer letter mourns a child. The message inside insists that he is alive. Eliza asks Leibniz to remember the story if he should meet Caroline in the company of an apparent orphan.",
    "Labor began on 27 June. The August date belongs to the account, which also tells what Rossignol omitted when he translated her Rhine journal.");
  odalisque("stone",25,"Oct 1689","Hooke’s blade","Bishopsgate, the going-away party",
    "Pepys shows the sick Daniel the stone removed from his own body and arranges a sedan chair. The party under the cupola ends with Daniel strapped down and Hooke reaching for him with a blade.",
    "The volume closes at the start of the cut. Daniel’s presence on Minerva in the opening book has already answered one question about his survival.");

  add(4,2,"jack",25,"Oct 1689","Jack wakes","Bonanza, Barbary Coast",
    "The second volume opens with Jack waking on the sand beneath a hull. Rowing has entered his dreams. Moseh supplies the missing history and explains how the captives spend the winter.",
    "The month is given without a day. The coincidence with the date of Hooke’s operation gives no order for those two scenes.");
  add(5,3,"dundalk",24,"6 Sep 1689","Bob dictates","The Juncto, Dundalk",
    "The opening of the second strand takes the reader back to September. Bob dictates in Dundalk. When Eliza names Belfast, she means the place from which the stolen correspondence entered the post.",
    "The theft takes place in Dublin according to Eliza. None of the three place names can stand in for the other two.");
  juncto("dunkerque",26,"1689","Two half-brothers","Dunkerque, the marquis and Eliza",
    "The Marquis d’Ozoir describes his half-brother Étienne’s interest in Eliza. The family’s motives for a marriage are tied to a decline in wealth and influence that she has not seen for herself.",
    "D’Ozoir’s account of the duke’s fears makes a flattering offer look quite different. The conversation precedes the December heading for Cap Gris-Nez.");
  juncto("fleet",27,"Jul 1690","News of victory","La Dunette, Étienne’s toast",
    "Étienne announces a French naval victory at Beachy Head and speaks of his father the admiral. The elder duke’s financial interests will shortly bring the two stories together in the Mediterranean.",
    "Eliza is now in the household’s orbit. The announcement lets her see the weight the new campaign gives the family at court.");
  bonanza("bars",28,"Aug 1690","Silver on gold","Gulf of Cadiz, the captured brig",
    "Jack notices bars of refined metal. Jeronimo insists the cargo must be silver until Nasr throws a piece of eight on one of the bars. The color of the coin settles the question.",
    "The captives’ calculations assumed a different prize. Eliza later dates the loss of the Bonanza gold to August in her reply to Lothar.");
  bonanza("cairo",29,"Late summer 1690","The duke in Cairo","Khan el-Khalili, de Jonzac spared",
    "Jack leaves de Jonzac alive to tell Paris what he sees. After accusing the duke of having sold a mother and daughter into slavery, Jack beheads him. The others are already hauling gold from the burning stables.",
    "The survivors have two urgent tasks. Recover as much of the prize as possible and move the wagons through a city now in pursuit.");
  juncto("fork",30,"Sep 1690","The fork at Juvisy","Eliza to Leibniz, late September",
    "Coming back from Lyon, Eliza can head west to see Jean-Jacques at Versailles or follow the Seine into Paris on business. She writes from Rossignol’s estate that she has chosen Paris.",
    "The decision separates mother from son just before a celebration at the duke’s house. Later she returns to the guilt of being away from the nursery.");
  juncto("vows",31,"Autumn 1690","Two rites in Paris","Hôtel Arcachon, Louis orders a Mass",
    "News from Egypt turns the reception into a funeral. The chapel has been prepared for a wedding and Louis insists on that too. Étienne and Eliza leave together for Versailles as duke and duchess.",
    "Fatio subsequently glimpses Eliza’s account of her wedding clothes among Leibniz’s papers. In it a marriage can be described without mentioning the head.");
  juncto("shannon",32,"Jun 1691","Athlone falls","Ireland, crossing the Shannon",
    "The Irish hold the bridge under bombardment. On 30 June a force wades across downstream and enters the Irish town. Bob has to think of relatives among the defeated as well as the safety of his nephews.",
    "The book has gone back to William’s arrival in Ulster before following the army west from Mullingar. The ford takes the fight beyond the bridge.");
  juncto("crib",33,"12 Apr 1692","Terms in a crib","Eliza to Lothar von Hacklheber",
    "Eighteen months after finding the cradle empty, Eliza answers the demand left there. Lothar wants the gold seized at Bonanza. She asks whether a visit to her son in Leipzig might be allowed.",
    "The gold now has a second life as a claim on a mother. Her proposed financial arrangements turn preparations for an invasion into a source of credit.");
  juncto("nags",34,"4 Jun 1692","Nag’s Head Court","London, 4 June New Style / 25 May Old Style",
    "A coach marked with Ravenscar’s arms takes Eliza over London Bridge. In the alley behind the inn she realizes how close she is to the Exchange. Ravenscar’s apologies meet a broad smile.",
    "The double heading describes one arrival in two calendars. The court and the Exchange lie within a short walk of each other.");
  court("solomon",35,"Jun 1692","Newton wants a sample","Gresham’s College, the audience with Newton",
    "Eliza knows the metal by what men are willing to do for it. Newton reaches back to Solomon’s gifts and explains how much even a small sample of the original gold might teach him.",
    "The conversation puts a question about the composition of matter alongside a banker’s question about ownership. Neither speaker has the cargo in hand.");
  bonanza("hospital",36,"Sep 1693","An animal hospital","Ahmadabad, Surendranath’s explanation",
    "A change of continent finds Jack at an animal hospital. Surendranath explains the distinctions that govern who can feed which creatures. An outbreak of disorder among the animals gives them good reason to leave.",
    "The story has passed over much of the journey from Egypt. This new job measures how far Jack’s fortunes have fallen since the rich prize.");
  bonanza("phosphorus",37,"Oct 1693","Fire by the road","Surat–Broach road, the oxbow",
    "As the phosphorus dries it burns. One elephant is already turning away. Mr Foot pursues the scattering enemy while Jack calls him back toward the river.",
    "The account of the fight brings the partners together in a new enterprise. An abrupt return to a London coffeehouse then takes the reader back a month.");
  court("fatio",36,"Sep 1693","Fatio walks out","Mrs Bligh’s Coffee-house sequence, Newton’s admission",
    "In Daniel’s presence Newton admits that affection has distorted his assessment of Fatio’s work. Fatio refuses to accept less than equality. At the mention of Leibniz he storms away.",
    "The row exposes rival claims within Newton’s own circle. It precedes the letters about another struggle for recognition, Eliza’s attempt to recover her child.");
  court("leipzig",38,"May 1694","Johann’s bow","Leipzig, House of the Golden Mercury",
    "Lothar calls Johann his son and sole heir despite his financial ruin. Yevgeny takes aim at the banker. The boy gets an arrow away first, spoiling the throw and sending the harpoon into the furniture.",
    "The person Eliza came to recover has acted on his own behalf. She sends Yevgeny away and turns to arranging repayment of a loan.");
  ship("teak",41,"Late 1696","Father and sons","Southern Fringes of the Mogul Empire, the clearing",
    "Jimmy and Danny surprise their father by following his account of how he keeps his estate. In a clearing among the felled teak the scale of the shipbuilding venture slowly becomes apparent.",
    "The father who once wondered how to provide an inheritance is teaching the boys how an estate can survive the attentions of a ruler.");
  ship("bottle",42,"1696–97","A name withheld","Malabar, the champagne bottle",
    "After the struggle on the water Jack gets the mast back alongside the barge. The guns salute. Before he can break a bottle against the bowsprit, Enoch catches it and warns him against the name he has in mind.",
    "A naming ceremony cut short closes this part of Bonanza. The next part of The Juncto takes Daniel back to the Thames earlier in 1696.");
  court("notes",39,"Mar 1696","Eliza trusts Newton","Dunkirk, the two lots of notes",
    "While Bart gives Johann a fencing lesson, Daniel and Eliza discuss the boy’s return to Leipzig. Offered two kinds of paper, she says what she intends to exchange and whose judgment she trusts.",
    "The settlement at Leipzig is still in force. The fencing pupil is living with the banker, even as his mother tries her hand at a new experiment with paper.");
  court("ring",40,"Apr 1696","A hinge-pin ring","A House Overlooking the Meuse Valley",
    "Barnes first has to prompt Bob to propose. Abigail gets her answer in before the question is finished. The ceremony ends almost before it starts and the bride asks for a hinge-pin to serve as her ring.",
    "Years spent looking after his nephews have delayed Bob’s pursuit of Abigail. The pace of their wedding is all the more striking.");
  ship("flasks",44,"May 1700","Mercury afloat","Japan, transfer from the cargo barge",
    "The officials will not let Minerva approach shore. A barge comes alongside instead. A bead of quicksilver escapes across the deck and the men begin passing flasks and packing straw between vessels.",
    "A small spill shows the weight of a cargo the crew have to move by hand. The metal will be wanted in the silver districts of New Spain.");
  court("academy",43,"Jan 1700","Leibniz in Berlin","Berlin, Leibniz to Daniel",
    "A letter addressed to Daniel interrupts the voyage with a return to the beginning of the year. The reply describes Leibniz’s new address and the pleasure of receiving mail at his academy in the cold.",
    "The calendar turns back from May to January. The passage gives the state of a correspondence between men now separated by the Atlantic.");
  ship("gate",45,"1700–01","Through the Golden Gate","The Pacific Ocean, ten days after a burial at sea",
    "Scurvy has taken Arlanc before Minerva reaches the American coast. Turning south between two headlands brings the ship into an immense bay where the survivors can obtain fresh food.",
    "Years later Arlanc’s son Henry will recall his father’s last letter and the news that Jack himself brought about the death.");
  court("library",46,"Jul 1701","Caroline’s library","Charlottenburg Palace, the closed room",
    "Leibniz asks the princess about being locked out of the library. Caroline reminds him that he has let her have any book she wanted. The conversation echoes the exclusion he suffered as a boy.",
    "A household of patrons has become a school for a future princess of Wales. Her old tutor is still the correspondent she will call on during the succession crisis.");
  ship("silver",47,"Dec 1701","Silver in the scales","Mexico City, the auto-da-fé",
    "Saddlebags for silver hang empty by the time the merchants take their places. In the course of the ceremony the quicksilver dealers in their humiliating costumes can see the cost of their release.",
    "Outside the city the partners can settle accounts. A lower price for mercury has changed their calculations since the first sales.");
  ship("reef",48,"Aug 1702","The Dutch-hammer","Qwghlm, the pilot’s exit",
    "A letter in Eliza’s name has helped the partners choose Qwghlm. Their pilot jumps overboard as the ship grounds on a reef. A signal from a boat brings answers in French out of the fog.",
    "The boys wait at the guns but Jack wants no repeat of Cairo. Captivity for him and the loss of the cargo do not have identical consequences for the crew.");
  court("pistol",49,"Oct 1702","Vrej’s pistol","Hôtel Arcachon, a toast to the Ten",
    "Vrej offers Jack his hand. The weapon that slides from his sleeve kills Étienne, and Vrej turns it on himself. Eliza is a widow when she embraces Jack and makes a public vow to stay away.",
    "The king links Eliza’s prospects in France to the damage Jack can do to English money. The next heading gives Jack’s destination.");
  ship("tower",50,"Oct 1702","A challenge to Newton","En Route from Paris to London, Traitor’s Gate",
    "Jack finds the new city brighter than the bridge he remembers. Coal fires and machinery make the Mint easy to locate. At anchor below the Tower he challenges the white-haired figure he takes for Newton.",
    "The volume ends within sight of the target. The man Jack sees is his own identification, made from the deck of a brig at night.");

  gold("crossing",514,"Dec 1713","Plymouth landfall","The Story Thus Far, Minerva’s repairs",
    "Van Hoek has fought off Teach. Having survived the western approaches in a storm, Minerva needs repairs in Plymouth. Daniel comes ashore and meets Will Comstock.",
    "The summary resolves the naval danger suspended at the end of the first internal book. A stay with Will in the West Country will delay Daniel’s business in town.");
  road("moor",515,"15 Jan 1714","A coach in the wind","Dartmoor, the Stannary Court",
    "Lostwithiel, Newcomen and a third traveller face a fierce wind within sight of a coach. Daniel explains how the experiments he once taught Charles Comstock have come back to him in a new form.",
    "Count the generations between the boy at Epsom and the earl beside the engineer. Daniel will see the working machine only in the epilogs.");
  road("pickup",516,"16 Jan 1714","Before cockcrow","Southern England, first paragraph",
    "Under a heading for late January, the narrator recalls the morning when Threader collected Daniel at the Saracen’s Head. The slow ride that follows makes Daniel wonder what his companion does for a living.",
    "The coach is bound for London but has many other calls to make. The date attaches to the recollection of the start from the inn.");
  road("woodstock",517,"27 Jan 1714","The turn to Woodstock","Southern England, the forest",
    "Daniel has seen Threader exchanging slips of paper. Near the walls of an unfinished palace he imagines how wool could pay a London rent with very few coins having to travel.",
    "The scraps themselves are still unread. What the passengers see on the lawns is the beginning of an explanation Daniel supplies for himself.");
  gold("cart",518,"Winter 1714","The luggage erupts","Arrival in Crane Court, the baggage-cart",
    "Daniel gets down with Henry Arlanc’s help. He is trying to look past the baggage toward Fleet Street when the wagon turns to light. In the smoke he calls out for someone to follow a sedan chair.",
    "Threader backs the request with an offer to pay. The chair gives the investigators a trail to follow, though it may be a deliberate distraction.");
  gold("yard",519,"12 Mar 1714","Fire at Orney’s","Rotherhithe, Kikin’s note and the bilge",
    "A note from Kikin brings Daniel back to a shipyard where a vessel has burned. He asks that anyone finding clockwork in the wreck let him know. A timed device could account for more than one disaster.",
    "The test would connect a fire on the river with the wreck of a London cart. It is still Daniel’s hypothesis when he proposes looking in the bilge.");
  gold("watch",520,"Apr 1714","The watchman’s trail","Early April, Orney reports Pinewood’s pursuit",
    "When the men compare what they know, Orney questions the value of the pursuit. If the device ran on a reliable clock, why should its maker have had to follow the cart?",
    "What looked like an obvious suspect in the seconds after the blast has become a problem in timing. The conversation leaves the chair’s occupants unidentified.");
  gold("sloop",521,"23 Apr 1714","Out on Atalanta","The next morning, River Thames to the Hope",
    "While soldiers and coiners converge on the Tower, Daniel and Newton travel downriver. Afternoon headings move the sloop from Gravesend into wider water. Their quarry seems to be drawing them away from London.",
    "The repeated afternoon headings keep two widely separated pursuits in view. One danger is inside the Tower while the other is drawing near the Shive.");
  gold("pyx",522,"23 Apr 1714","Jack opens the Pyx","White Tower at dusk, the hasps",
    "Jack calls for the chest in which specimens of the coinage are kept for trial. He lifts the lid and de Gex moves in beside him. Far downriver a different locked chest has begun to tick.",
    "The book alternates Tower and estuary. Separate the sample box the coiners have reached from the trap that Daniel considers shooting open.");
  gold("toy",523,"23 Apr 1714","A figure on a spring","Shive Tor, the drifting vessel at twilight",
    "When the device goes off, a figure springs out of a heap of coins. Isaac wants to return to the Tower at once. The ship has lost its means of steering and the two rivers are carrying it out.",
    "The toy has delivered a message. By the time the pursuers understand what they have missed, they can do little about the currents.");
  currency("garden",524,"7 Jun 1714","Sophie’s last walk","Hanover, 18 June Continental / 7 June English",
    "A storm breaks over the gardens. When Sophie can barely speak, Caroline gets the gate open and gives her privacy beneath the tree. The dying electress leaves her granddaughter by marriage to reckon with a new position.",
    "Caroline tries out the title Princess of Wales. The two dates printed at the head of the section describe the same day.");
  currency("arlanc",525,"24 Jul 1714","The last letter home","Royal Society, Crane Court, Henry in irons",
    "Partry arrests the club’s secretary. Under questioning Henry Arlanc traces the news from his father, rescued by Jack’s crew and eventually lost to scurvy. The last letter was sent from Manila.",
    "Look back to the burial at sea in Bonanza. The story now reaches London through two sons who had already given their father up for dead once.");
  currency("disguise",526,"28 Jul 1714","Caroline rides as Charles","Monmouth Street and Leicester Fields, the same time",
    "Johann calls his disguised companion Charles. Caroline is trying to keep up with him while Eliza, dressed to be mistaken for the princess, takes the carriage in the opposite direction.",
    "The plan calls for the riders to reach Billingsgate. Danger in the streets sends Caroline to the Kit-Cat Clubb instead.");
  currency("farm",527,"28 Jul 1714","The price of a farm","Black Dogg of Newgate, Jack’s demands",
    "Daniel and Jack discuss a bargain that would put the boys on a farm in Carolina. Jack insists that the deal include Tomba. The needs of Ravenscar’s party give the coiner leverage.",
    "Listen for the third name when Daniel counts the beneficiaries. The importance of that correction will become clear on the scaffold.");
  currency("walbrook",528,"Summer 1714","Bells at Walbrook","End of Currency, beneath the Bank",
    "Daniel and his companions pass below the Bank and find a stone bearing Wren’s name. They crawl into the tombs of St Stephen Walbrook. Outside, a bell and a cry announce Anne’s death and the new king.",
    "The news reaches them only when they emerge. The next book starts in August with the practical question of who can govern in the king’s absence.");
  system("box",529,"4 Aug 1714","Orders for regents","Marlborough House, the lock-box",
    "Daniel gets past the crowd outside Marlborough House. A sealed set of instructions arranged before Anne’s death now matters to those who are to govern until George arrives.",
    "The transition from the electress to her son is complete. The struggle over how to exercise authority in London continues.");
  system("nephews",530,"15 Aug 1714","Bob knows the riders","From Surrey into London, the mounted confrontation",
    "Amid a confrontation of armed parties Bob recognizes two horsemen he has not seen in years. His nephews Jimmy and Danny have their own ideas about their uncle’s company.",
    "Both generations of Shaftoes have returned from campaigns abroad. Neither the family connection nor the common language guarantees that they will back the same side.");
  system("calculus",531,"18 Aug 1714","Two philosophers","Leicester House library, the old proposal",
    "Leibniz recalls an attempt to enlist Newton in a joint undertaking thirty-seven years earlier and tries again. Each thinks the other could join him by giving up a central idea. Neither agrees.",
    "Caroline’s summons has finally brought the two men into a room together. Using their given names takes them only a little way toward reconciliation.");
  system("visitor",532,"4 Oct 1714","A deposition offered","Black Dogg of Newgate, Jack’s visitor",
    "Jack describes what he might swear about removing good coins from the Pyx and replacing them with bad ones. The visitor’s discomfort and Jack’s terms complicate the prospect of ever hearing this in court.",
    "The offer makes an important distinction between the quality of the original money and the quality of the coins that might be produced at trial.");
  system("sentence",533,"20 Oct 1714","The sentence","Newgate press-room and Old Bailey, the wig",
    "After the press-room comes the courtroom. Jack hears the full sentence and makes a spectacle of his last moments before the crowd. His public following has become a resource even the magistrate must reckon with.",
    "The threat of being drawn and quartered makes the fate of his body as important as the time of the hanging. Barnes will have to account for it.");
  system("mold",534,"28 Oct 1714","Daniel melts a ring","Newton’s house in St Martin’s, Thursday evening",
    "Daniel and Threader work in Newton’s laboratory. Daniel feeds his ring to a crucible. Threader produces a mold dangerous simply to possess. Their experiment descends from whole coins to clippings.",
    "A trial can be influenced at the scale of a fragment. Daniel’s claim about the ring’s weight startles Threader and remains part of the fictional experiment.");
  system("jury",535,"29 Oct 1714","The juries assemble","Westminster, the King’s Remembrancer calls for the Pyx",
    "Lostwithiel brings the chest. As the jurors swear their oaths the book begins cutting back and forth between the official test of the coinage and the preparations to hang Jack.",
    "The day has a common heading for the two spectacles. The switches are much faster than the voyage and letters of The Confusion.");
  system("snips",536,"29 Oct 1714","Twelve grains","Star Chamber, Threader at the scale",
    "William Ham needs twelve grains to assay. Threader snips the coins. Catherine Barton draws eyes away from the table. Daniel watches the fingers and the scales as the small sample changes hands.",
    "The final weight is announced publicly. What happens while the spectators look away cannot be read off the final number.");
  system("larks",537,"29 Oct 1714","Bob’s birds","Tyburn Cross, the monk below the scaffold",
    "Jack recognizes Bob in a hood. Two larks and a blackbird escape from the sleeves. As the noose tightens Jack reads their flight as news that the three young men have escaped toward America.",
    "The number of birds answers Jack’s correction to Daniel in July. The reader will see Jimmy, Danny and Tomba again in Carolina.");
  system("verdict",538,"29 Oct 1714","Ham’s verdict","The jurors return, Barnes reports",
    "Ham declares the currency sound. Barnes reports the hanging and has to explain how the crowd carried the body away. Newton accepts the death. The narrative can test that conclusion elsewhere.",
    "The same gathering receives both reports. One announces a successful assay. The other rests on what the colonel could see over a moving crowd.");
  after("barons",539,"Nov 1714","Two barons in Hanover","Epilogs, Leibniz-Haus",
    "Johann reports to Leibniz in Hanover. Their talk turns to what a son and grandson might one day do. For the present Johann would be glad to be spared still more proposals for a marriage.",
    "The child once caught between Eliza and Lothar has a voice in the future of the family. The heading dates this conversation to November.");
  after("trianon",540,"Epilogs","Jack at Trianon","Epilogs, gardens at Versailles",
    "Two men hunt from a floating blind. Eliza’s greeting names one of them as Jack. The reunion at the water’s edge overturns the account of death that satisfied Newton in London.",
    "The vow in Paris was to avoid Jack until the day of his death. A public hanging and a private retirement give the wording a new force.");
  after("engine",541,"Epilogs","Water raised by fire","Epilogs, Cornwall, the mine",
    "With Orney and Saturn, Daniel watches Newcomen’s engine drawing water from the mine. He stands on a platform in the warm vapor. At the end of the journey he can at last speak of going home.",
    "The working pump answers a question raised before the Stannary Court. The closing scene gives no timetable for the trip back to Boston.");

  const divisions=["Memory and experiment","The vagabonds","The court","Bonanza","The Juncto","Solomon’s Gold","Currency","The System of the World"];
  const tracks=divisions.map((label,i)=>({id:"book-"+(i+1),label,kind:"thread",
    tint:["#794922","#8e3830","#396666","#99352c","#215f59","#745025","#794271","#204e68"][i]}));
  const ranks=unique(rows.map(r=>r.rank)).sort((a,b)=>a-b);
  const events=rows.map(({book,part,id,date,rank,name,ref,locator,note},i)=>({
    id,name,date,t:ranks.indexOf(rank)+1,order:i+1,segment:"dates",orderSegment:ids[book],track:tracks[part-1].id,
    major:!i||rows[i-1].part!==part||["grantham","fire","teach","hand","birth","stone","bars","crib","leipzig","reef","pyx","walbrook","jury","verdict","engine"].includes(id),
    ...claim(book,locator,[ref],note),
  }));
  const linked=(from,to,kind,note,curve)=>{
    const pair=[from,to].map(id=>events.find(e=>e.id===id));
    return {from,to,kind,curve,note,books:unique(pair.flatMap(e=>e.books)),refs:unique(pair.flatMap(e=>e.refs)),
      locator:pair.map(e=>e.locator).join(" · ")};
  };
  const links=[
    linked("peace","grantham","causal","The date Ben supplies and the years of letters together narrow the possible time of Enoch’s visit.",-29),
    linked("teach","mud","time-jump","The pursuit in Cape Cod Bay breaks off at the opening of the second book. The older Daniel gives way to the three young scavengers.",25),
    linked("cairo","vows","causal","Jack leaves a man alive to report the beheading. The fate of the admiral makes his son the new duke at the wedding.",-28),
    linked("phosphorus","fatio","time-jump","The turn back to September brings the same autumn into view from a London coffeehouse.",34),
    linked("teak","notes","time-jump","The Indian venture reaches the end of 1696 before Daniel’s channel crossing returns the narrative to March.",27),
    linked("reef","pistol","causal","The capture brings both Vrej and Jack into the king’s reach. The French audience becomes a reckoning between former partners.",-24),
    linked("cart","watch","causal","Threader’s offer starts the watchman on the trail. The investigators later question what they can learn from it.",-32),
    linked("mold","snips","causal","The laboratory demonstration prepares Daniel for the small fragments Threader handles in front of the jurors.",-36),
    linked("verdict","trianon","foreshadow","The body disappears into the crowd. The next appearance of the condemned man shows the limits of the report.",33),
  ];
  const descriptions=[
    "Two boys date a journey. Follow Daniel’s memories between the passages aboard Minerva, then watch a London fire overtake the family.",
    "Start under London, follow Jack and Eliza through the markets of Europe and finish at sea with a cargo of cowries.",
    "Read the reports twice. Official news and the text inside a letter give very different accounts of the birth and of the men who helped Eliza.",
    "Track the metal from the brig to the caravan and from the Japanese barge to New Spain. The route closes at the Mint after the trap at Qwghlm.",
    "Follow correspondence across the war and back to a nursery. The two visits to Leipzig in the cycle are ten years apart.",
    "The last voyage comes ashore in Devon. Follow the search for the source of a fire until the trail leads away from the most important chest in London.",
    "The royal succession gives a disguised princess and a man wanted for coining good reasons to turn up at the same club.",
    "Follow the two proceedings of 29 October separately before testing what each has established against the final scenes in France and Cornwall.",
  ];
  const limits=[
    "The calendar ranks selected dates. The dates the boys recall precede the visit they are trying to date. The October headings in the first and second volumes leave the day in 1689 open.",
    "The author interleaves the two books. Both routes below keep their own order on the page. At the London arrival New Style and Old Style name the same day.",
    "The Hanover section pairs an English and a Continental date. The epilogs after Hanover are arranged as printed. Their exact dates and relative order remain open.",
  ];
  const books=titles.map((title,i)=>{
    const selected=rows.filter(r=>r.book===i);
    const index=unique(selected.map(r=>r.ref));
    const paths=unique(selected.map(r=>r.part)).map(part=>{
      const stages=selected.filter(r=>r.part===part);
      return {name:divisions[part-1],time:"Book "+part,note:descriptions[part-1],
        refs:unique(stages.map(r=>index.indexOf(r.ref))),stops:stages.map(r=>r.name),
        visits:stages.map(r=>({id:"book-"+part+"/"+r.id,place:r.name,label:r.date,locator:r.locator,
          refs:[index.indexOf(r.ref)],note:r.detail}))};
    });
    return volume(i,index.map(n=>sources[n]),limits[i],paths);
  });
  const eras = titles.map((label,i)=>{
    const selected=events.filter(e=>e.books.includes(label));
    return {id:ids[i],segment:ids[i],label,kind:"era",t0:selected[0].order-.5,t1:selected.at(-1).order+.5};
  });
  const axes=["Books 1–3 · England and the Continent","Books 4–5 · Two concurrent stories","Books 6–8 · The succession and the Pyx"];
  const warp={
    mode:"narrative",
    readingScale:{unit:"reading order",segments:eras.map(({id,t0,t1})=>({id,t0,t1,weight:t1-t0,mode:"linear"}))},
    storyScale:{unit:"date order",segments:[{id:"dates",t0:.5,t1:ranks.length+.5,weight:1,mode:"linear"}]},
    storyTicks:ranks.flatMap((rank,i)=>{
      const first=rows.find(r=>r.rank===rank);
      return [1,4,7,10,13,15,18,21,25,28,32,36,41,44,48,510,514,517,520,524,527,531,534,538,541].includes(rank)?
        [{t:i+1,label:first.date,segment:"dates",major:true}]:[];
    }),storyLabel:"Later dates above",
  };
  const axis={label:"Reading order · one step per scene",ticks:eras.map(({id,t0,t1},i)=>({t:(t0+t1)/2,label:axes[i],segment:id,major:true}))};
  const regions = Object.fromEntries(eras.map(({label,t0,t1})=>{
    const step = (1368-160)/events.length;
    return [label,[160+step*(t0-.5),74,step*(t1-t0),792]];
  }));
  return {...common,places:{regions},id:"baroque-cycle-timeline",name:"When the page turns back",sources,books,
    note:"Read across in the order of the telling. A fall means an earlier scene. Heights follow the selected dates in order, with separate steps for successive actions on a single day. Select a book to follow one strand through the others. The undated epilogs stand in reading order.",
    geography:{chart:"timeline",archetype:"warp",cartouche:[290,36],calendar:"From Ben’s clues to the steam engine",warp,axis,eras,tracks,events,links,
      annotations:[
        {at:[294,161],width:304,title:"I · Two clocks",text:"The Boston clock gives a second. An apple fight sends Enoch back fifty-eight years. Daniel’s passage on Minerva keeps interrupting his memories of England."},
        {at:[684,182],width:300,title:"II · Two books at once",text:"Nine parts of Bonanza alternate with eight of The Juncto. Letters between Eliza and Lothar trace the cost of losing the gold Jack finds off Spain."},
        {at:[421,344],width:266,title:"The chase breaks off",text:"Dappa is watching Teach when Book 1 ends. We learn what happened in the storm when Book 6 brings Daniel ashore in Devon."},
        {at:[1036,585],width:290,title:"Two audiences on 29 October",text:"Westminster watches the weighing of the coins. Tyburn watches the hanging. Barnes brings news of the second spectacle to the spectators at the first."},
        {at:[914,773],width:330,title:"III · Two chests",text:"Jack opens the Pyx while Newton is downriver, occupied with a trick chest. The two men face the consequences on 29 October, one before the jurors and the other on the scaffold."},
      ],
      chronology:{
        basis:"The dates come from headings, letters and dated recollections. The opening jumps from 1713 to 1648. The second volume returns to Bob’s September dictation after an October opening. In the final book the hanging and the assay share a Friday.",
        uncertainty:"Ranks preserve sequence within a day where the account supplies it. Shared month headings do not establish an order for the hospital and the coffeehouse, or the beach and the operation. The final headings after Hanover give places alone.",
        travel:"The curve follows the telling. A fall to an earlier story can change continent as well as protagonist.",refs:sources.map((_,i)=>i),
      }},
  };
}

// Family rows restart beneath each heading. Keep marriages at the same
// height and leave the two paths to Johann visibly separate.
function families() {
  const sources = [memory,coach,table,q2,q3,c4,voyage,c5,bank,w6,w7,w8,ends];
  const nodes=[],unions=[],edges=[],vignettes=[];
  const rows=[130,210,290,427,507,587,718,798,878];
  const add=(house,row,x,id,name,epithet,refs,locator,note,aliases=[],solid=false,w=108)=>{
    nodes.push({id,name,epithet,house,at:[x,rows[row]],generation:row,locator,refs,note,
      ...(aliases.length && {aliases}),...(solid && {solid:true,major:true}),size:13,h:44,w});
  };
  const link=(from,to,kind,note,more={})=>edges.push({from,to,kind,note,...more});
  const parent=(from,to,note)=>link(from,to,"parent",note);
  const marriage=(a,b,children,note,kind="marriage")=>unions.push({partners:[a,b],children,kind,note});
  const register="Quicksilver · Dramatis personae, ";
  const water=(r,x,id,name,epithet,note,aliases=[])=>add("water",r,x,id,name,epithet,[2],
    register+"Waterhouse, "+name,note,aliases);
  const dart="Book 6 · Dartmoor, Daniel addresses the Stannary Court";
  const yard="Book 1 · Charlestown, the apple fight";

  water(0,330,"jane","Jane Wheelwright","Leiden pilgrim",
    "Drake’s first wife married him in 1617. Her children include a soldier, a merchant’s wife and a future peer. Her death in 1643 precedes the marriage that produces Daniel.",["Jane Waterhouse"]);
  add("water",0,530,"drake","Drake Waterhouse","1590–1666",[1,2],
    register+"Drake and Calvin Waterhouse · Book 6, Southern England, the ride from York",
    "Calvin’s son combines commerce with political agitation. On Threader’s slow coach Daniel thinks of his father riding from York to London in a day with a sack of money.");
  water(0,744,"hortense","Hortense Bowden","Second marriage",
    "Hortense marries Drake in 1645, two years after Jane dies. She has Daniel the following year. The youngest Waterhouse grows up a generation removed from some of his siblings.",["Hortense Waterhouse"]);
  add("comstock",0,1160,"john","John Comstock","Earl of Epsom",[2,9],register+"John and Richard Comstock · Book 6, The Story Thus Far",
    "The armaments maker belongs to the Silver branch. He backs the Royal Society after the Restoration. Both his political retirement and the loss of his heir matter to the future of the younger boy.",["Earl of Epsom"]);
  add("gold",0,1320,"roger","Roger Comstock","Ravenscar",[2,9],register+"Roger Comstock · Book 6, The Story Thus Far",
    "The Golden branch sends Roger to Trinity in Daniel’s generation. He makes a fortune developing land. Daniel’s old schoolmate helps drive a much older cousin out of office.",["Marquis of Ravenscar"]);
  link("john","roger","kin","Book 6 · The Story Thus Far calls Roger a distant cousin and rival. The degree of kinship stays open.");

  water(1,79,"flint","Elizabeth Flint","Raleigh’s wife",
    "The register names Elizabeth as the mother of Emma and Praise-God. Her husband’s entry distinguishes their Oliver from the young soldier of the same name.",["Elizabeth Waterhouse"]);
  water(1,223,"raleigh","Raleigh","Eldest son",
    "Born in 1618, Drake’s eldest son is already thirty-one when his own eldest boy is born. Uncle Daniel is only three years older than that nephew.",["Raleigh Waterhouse"]);
  water(1,345,"oliver","Oliver I","Newark",
    "Drake and Jane’s son dies in battle in 1646, the year of his half-brother Daniel’s birth. The second Oliver in the register belongs to Raleigh’s household.",["Oliver Waterhouse I"]);
  water(1,465,"mayflower","Mayflower","Ham household",
    "Jane’s daughter marries a goldsmith. Following her son means looking under Ham in the register and following her husband means checking the peerage title Walbrook.",["Mayflower Waterhouse"]);
  add("ham",1,608,"ham","Thomas Ham","Earl of Walbrook",[2],register+"Ham, Thomas and Waterhouse, Mayflower",
    "Mayflower’s husband runs Ham Bros. Goldsmiths. Charles II makes him an earl. The title conceals a connection between Drake’s family and the London banking trade.",["Earl of Walbrook"]);
  water(1,728,"sterling","Sterling","Willesden",
    "The developer marries the Huguenot Beatrice Durand and becomes Earl of Willesden. His title and the land he develops outlive the radical politics of Drake’s circle.",["Sterling Waterhouse","Earl of Willesden"]);
  water(1,850,"faith","Faith Page","Boston household",
    "The Massachusetts colonist marries Daniel and bears their son in Boston. Her own birth year, 1689, is the year Daniel is contemplating departure for America.",["Faith Waterhouse"]);
  add("water",1,995,"daniel","Daniel Waterhouse","Natural philosopher",[0,1,2],yard+" · "+dart+" · "+register+"Daniel",
    "Drake’s youngest child becomes a father in Boston. He can also trace the descent of a gas experiment to the Earl of Lostwithiel, though that line crosses from the Waterhouses to the Comstocks.",[],true);
  add("comstock",1,1160,"charles","Charles Comstock","Pupil at Epsom",[1,2],dart+" · "+register+"Charles",
    "Charles learns from Daniel during the plague. With Richard dead and John out of power, he moves to Connecticut. Daniel later sees him repeat the experiment for Will on the farm.");
  add("comstock",1,1300,"richard","Richard Comstock","Eldest son",[2],register+"Richard and Charles Comstock",
    "John’s first heir dies at sea in the battle the register calls Sole Bay. The entry for Charles dates his removal to America relative to that loss and his father’s withdrawal.");
  water(2,83,"emma","Emma","Walter Weem’s wife",
    "The daughter of Raleigh and Elizabeth becomes the wife of Walter Weem. Her 1656 birth puts another Waterhouse of Daniel’s lifetime in the next generation.",["Emma Waterhouse"]);
  water(2,219,"second","Oliver II","Raleigh’s son",
    "Born in 1653, this Oliver appears among the children of Raleigh. He carries the name of an uncle who fell at Newark seven years earlier.",["Oliver Waterhouse II"]);
  water(2,352,"praise","Praise-God","Massachusetts",
    "The eldest son of Raleigh and Elizabeth crosses to Massachusetts Bay. His son Wait Still, born in Boston, becomes the Harvard graduate and Congregational preacher in the family.",["Praise-God Waterhouse"]);
  water(2,500,"anne","Anne Robertson","Colonist",
    "The register names the Massachusetts colonist as Praise-God’s wife. It gives both spouses the same birth year, 1649, and identifies Wait Still through his father.",["Anne Waterhouse"]);
  add("ham",2,634,"william","William Ham","Mayflower’s son",[2,11],register+"Waterhouse, Mayflower and Ham, Thomas · Book 8, the jury of goldsmiths",
    "William is Drake’s grandson through Mayflower. In the Star Chamber the goldsmiths name William as Fusour. He asks Threader to cut him twelve grains of gold for the assay.");
  add("water",2,920,"godfrey","Godfrey Waterhouse","Boston · 1708",[0,2],yard+" · "+register+"Godfrey William",
    "Ben leads Enoch to Daniel’s son. Godfrey supplies the year 1649 when the king’s beheading comes up. Enoch has a theory about the boy’s namesake. The register confirms the names.",["Godfrey William Waterhouse"]);
  add("comstock",2,1160,"will","Will Comstock","Earl of Lostwithiel",[1,9],dart+" · Book 6, The Story Thus Far",
    "Born in Connecticut, Will returns to the West Country and receives a new peerage. On the moor he brings Newcomen before the court, where Daniel traces the engine back to a lesson.",["Earl of Lostwithiel"],true);
  marriage("jane","drake",["raleigh","oliver","mayflower","sterling"],"Quicksilver · Register, Jane Waterhouse lists four children of the first marriage. Birth years appear in the individual entries.");
  marriage("drake","hortense",["daniel"],"Quicksilver · Register, Hortense and Daniel. Drake’s second marriage makes Daniel a half-brother to the four older children.");
  unions[0].busY=174;
  unions[1].busY=159;
  marriage("flint","raleigh",["emma","second","praise"],"Quicksilver · Raleigh’s entry names all three children. The number distinguishes his Oliver from Jane’s.");
  marriage("mayflower","ham",["william"],"Quicksilver · Mayflower’s entry takes the family into the household of Thomas Ham and names William.");
  marriage("faith","daniel",["godfrey"],"Quicksilver · Godfrey William’s entry gives both parents. In Charlestown the identification comes from Ben.");
  marriage("praise","anne",[],"Quicksilver · Anne Robertson appears under her married name. The chart stops one generation short of Wait Still.");
  link("daniel","charles","bond","Book 6 · A tutor’s recollection on Dartmoor links the two households.",{dotted:true,label:"Tutor",pinLabel:true});
  parent("john","charles","Quicksilver · John’s entry names both sons. Charles takes his experimental interests to Connecticut.");
  parent("john","richard","Quicksilver · Richard is John’s elder son and intended heir.");
  parent("charles","will","Book 6 · On Dartmoor Daniel remembers seeing Charles pass the lesson to Will.");

  const dogs="Book 2 · London, Isle of Dogs and the mudlarks";
  const twins="Book 2 · Walpurgisnacht and Jack’s recollection of Dunkirk on the coast road";
  add("shaft",3,291,"mum","Mother Shaftoe","Isle of Dogs",[3],dogs,
    "She turns the three half-brothers out together while Jack is still very young. The boys take to scavenging on the river. Their shared parent is the woman in the shack.");
  add("shaft",4,78,"mary","Mary Dolores","Irish mother",[3],twins,
    "Bob brings Jack news of her pregnancy and a proposal for steady work that might make a marriage possible. Jack remembers the offer while travelling with Turk.");
  add("shaft",4,222,"jack","Jack Shaftoe","The Coiner",[3,6,11],dogs+" · Book 4, Qwghlm · Book 8, Tyburn",
    "Once the youngest of three boys on the Thames, Jack struggles to provide for twins he hardly knows. His last sight of Bob at the gallows brings another group of three to mind.",["King of the Vagabonds","Jack the Coiner"],true);
  add("shaft",4,343,"dick","Dick Shaftoe","Mudlark",[3],dogs,
    "The older boy goes overboard. Pulling on the rope produces slack and no brother. Only later do Jack and Bob consider whether their own hauling helped drown Dick.");
  add("shaft",4,465,"bob","Bob Shaftoe","Sergeant",[3,7,8,11],dogs+" · Book 5, Ireland and the Meuse · Book 8, Tyburn",
    "Bob grows up with Jack and later looks after Jack’s sons. Between a campaign in Ireland and a disguise at Tyburn he has a wedding so hurried that Abigail has to improvise a ring.",["Robert Shaftoe"],true);
  add("shaft",4,596,"abigail","Abigail Frome","Meuse valley",[8,12],"Book 5 · A House Overlooking the Meuse Valley · Epilogs, Marlborough’s tent",
    "Barnes makes Bob propose on the spot. Abigail answers before he can get the words out and asks for a hinge-pin. Years later Marlborough counts on her to look after the men.");
  add("shaft",5,90,"jimmy","Jimmy Shaftoe","Twin · swivel gun",[3,6,12],twins+" · Book 4, Qwghlm · Epilogs, Carolina",
    "At Qwghlm Jimmy waits for his father’s order with a torch ready for the gun. Jack wants no repeat of Cairo. In Carolina Jimmy stands up for Tomba after the overseer’s beating.");
  add("shaft",5,224,"danny","Danny Shaftoe","Twin · watered steel",[6,12],"Book 4 · Southern Fringes of the Mogul Empire · Epilogs, Carolina",
    "Danny works out why his father should stay on his estate and away from court. Years later he rips open a bedding sack when the overseer approaches the shack in Carolina.");
  for(const id of ["jack","dick","bob"]) parent("mum",id,"Book 2 · The Isle of Dogs opening calls Dick, Bob and Jack half-brothers before their first work on the river.");
  marriage("bob","abigail",[],"Book 5 · In the house above the Meuse, Barnes pronounces Bob and Abigail married even as he makes for the door.");
  const liaisonOfJack=["mary","jack",["jimmy","danny"],"Book 2 · The pregnancy and the hope of a legacy for the twins. Bob’s scheme to put Jack in steady work comes to nothing.","liaison"];

  add("arc",3,780,"elder","The elder duke","Louis-François",[2,5],register+"d’Arcachon · Book 4, Cairo, Khan el-Khalili",
    "The admiral is Étienne’s father. Jack spares de Jonzac to carry word to Paris before confronting the duke about the enslavement of a mother and daughter and cutting off his head.",["Louis-François de Lavardac","Duc d’Arcachon"]);
  add("ross",3,1115,"antoine","Antoine Rossignol","Royal cryptanalyst",[2,7],register+"Rossignol · Book 5, Dunkerque, the de Crépy family",
    "Antoine teaches the work of reading other people’s messages to his son, who becomes his collaborator. Bonaventure recalls his father’s service under Louis XIII.");
  add("arc",4,716,"claude","Claude Eauze","Marquis d’Ozoir",[7],"Book 5 · Dunkerque, Bart and Rossignol discuss the portrait in the d’Ozoirs’ house",
    "The admiral’s older son takes his mother’s name. Money from the slave trade and a loan from his father help him buy a title. He explains his younger half-brother’s interest in marriage to Eliza.",["Marquis d’Ozoir"]);
  add("arc",4,837,"etienne","Étienne","The younger duke",[2,6,7],register+"Étienne d’Arcachon · Book 5, Eliza’s wedding letter · Book 4, Qwghlm",
    "The son and heir becomes the duke who can confront Jack over a missing hand and a severed head. His marriage to Eliza gives him a very different connection to her from his father’s.",["Étienne de Lavardac"]);
  add("arc",4,977,"eliza","Eliza","Duchess d’Arcachon",[4,7,8],"Book 3 · August letter to Leibniz · Book 5, the letter to Lothar and the Leipzig court",
    "Eliza puts two birth reports in one letter. The outer story says the baby died. The protected message says he lives. Years later she has to decide what Johann stands to lose by coming back to her.",["Countess de la Zeur","Duchess of Qwghlm"],true);
  add("ross",4,1115,"rossignol","Rossignol","Bonaventure",[2,4],register+"Rossignol · Book 3, Eliza to Leibniz, August 1689",
    "The king’s reader of intercepted letters comes to Eliza’s rescue on the Rhine. Translating her journal for d’Avaux, he suppresses his own role and leaves Étienne in the foreground.",["Bon-bon","Bonaventure Rossignol"]);
  add("ross",5,1046,"child","The stolen child","Johann",[4,7,8,12],"Book 3 · August 1689 enclosure · Book 5, the empty cradle and Leipzig · Epilogs, Hanover",
    "Eliza’s child by Rossignol grows up as Johann von Hacklheber. The boy saves Lothar from a harpoon with a blunt arrow. The adult Johann can speak of seeing his mother and returning to Hanover.",["Johann Jean-Jacques von Hacklheber"],true);
  add("hack",4,1260,"lothar","Lothar von Hacklheber","Banker in Leipzig",[7,8],"Book 5 · Eliza to Lothar, April 1692 and the House of the Golden Mercury, May 1694",
    "The demand for stolen gold comes with the taking of Johann. Even after financial ruin, Lothar calls the boy his only heir and fears what another removal would do to him.");
  add("arc",5,648,"lucien","Lucien","Son of the duke",[7,8],"Book 5 · St-Malo, the hay-rick and château · March 1694, Eliza to Rossignol · Pretzsch, the sick-room",
    "At St-Malo the duke and duchess have an infant son. Losing Lucien to illness in the winter of 1693–94 leaves Étienne without a male heir. Johann is alive but outside that succession.");
  add("arc",5,766,"louis","Louis","Two duchies",[8],"Book 5 · Herrenhausen Palace, August 1697 and Hôtel Arcachon, October 1702",
    "When Sophie asks about the duchess’s children, Louis is nearly two. His prospects unite Arcachon with Qwghlm. Five years later Jack sees a little boy with the characteristic jaw of the Lavardacs.");
  add("arc",5,925,"adelaide","Adelaide","Eliza’s daughter",[7,8],"Book 5 · The hay-rick, April 1692 · March 1694, Eliza to Rossignol · Pretzsch, the landing",
    "Eliza’s fourteen-month-old daughter keeps her nurses busy aboard ship. At Pretzsch she waves to the women on shore. The mother’s hopes during her encounter with Bob leave the identity of the father open.");
  add("bart",5,1220,"bart","Jean Bart","Godfather",[8],"Book 5 · Letter of May 1694 and the Dunkirk fencing lesson",
    "Eliza writes that payment of a royal loan will benefit Bart’s missing godson. In Dunkirk the two fence among the rigging while Eliza asks Daniel to escort the boy home to Leipzig.");
  parent("elder","claude","Book 5 · Rossignol explains to Bart why the marquis is an older half-brother of the heir.");
  parent("elder","etienne","Quicksilver · The two d’Arcachon entries distinguish the admiral from his son and heir.");
  parent("antoine","rossignol","Quicksilver · Rossignol’s entry associates his father with both the teaching and the succession to office.");
  marriage("etienne","eliza",["lucien","louis"],"Book 5 · At Pretzsch Eliza identifies Lucien as her legitimate son. At Herrenhausen, Louis stands to inherit the ducal titles.");
  parent("eliza","adelaide","Book 5 · In her March reply to Rossignol, Eliza corrects his account of her daughter’s age.");
  marriage("eliza","rossignol",["child"],"Book 3 · In the concealed message to Leibniz, Eliza explains what Bon-bon left out when he translated her journal.","liaison");
  marriage(...liaisonOfJack);
  link("lothar","child","foster","Book 5 · At Leipzig the banker describes raising Johann and making him his heir.",{via:[[1260,546],[1080,546],[1080,564]]});
  link("bart","child","bond","Book 5 · Eliza’s May letter identifies the godson in the courtyard.",{label:"Godson"});

  const succession="Book 6 · The Story Thus Far, the two projected successions";
  const royals=(r,x,id,name,sub,entry,note)=>add("stuart",r,x,id,name,sub,[2,9],register+entry+" · "+succession,note);
  royals(6,325,"james","James II","Duke of York","James II and Stuart, James",
    "One marriage produces two queens, the other a son whose place in the succession is disputed. Eliza uses the rumors about the birth to illustrate the stakes of her own concealment.");
  royals(6,145,"hyde","Anne Hyde","First wife","Hyde, Anne",
    "The register identifies Mary and Anne together as the daughters of the first marriage. It is possible to follow the throne from one sister to the other without passing through their half-brother.");
  royals(6,513,"modena","Mary of Modena","Second wife","Mary of Modena",
    "The mother of the disputed prince is also the queen whose pregnancy sets off the Whitehall arguments. Eliza later recalls the rumors about a child brought in from outside.");
  royals(7,213,"maryii","Mary II","Queen with William","Mary",
    "Mary reigns alongside the Dutch prince after the Revolution. Their joint accession leaves Mary’s half-brother in exile.");
  royals(7,350,"queen","Queen Anne","Mary’s sister","Anne I",
    "Her failing health makes a settlement urgent. The rival candidates beyond the queen come from the Stuart line in exile and a Protestant branch established in Hanover.");
  royals(7,499,"pretender","James Stuart","Jacobite claimant","Stuart, James",
    "Raised in France, the queen’s half-brother is James III to his followers. The register acknowledges controversy about his birth. A different political circle calls him the Pretender.");
  add("orange",7,73,"williamiii","William III","Orange",[2,7],register+"Mary · Book 5, Ireland, the Boyne",
    "Husband and co-ruler of Mary, William takes the field against her father in Ireland. Bob’s campaign ties a contest between relatives to an army moving toward the Shannon.");
  marriage("hyde","james",["maryii","queen"],"Quicksilver · Anne Hyde’s entry names her two daughters. Each in turn wears the crown.");
  marriage("james","modena",["pretender"],"Quicksilver · The register accepts James Stuart’s origin as probable. Book 3 preserves Eliza’s questions about the birth.");
  marriage("williamiii","maryii",[],"Quicksilver · Mary’s entry gives the joint reign of William and Mary after the Revolution.");

  const garden="Book 7 · Herrenhausen, the walk beside the canal";
  add("welf",6,776,"sophie","Sophie","Electress",[2,9,10],register+"Sophie and Elizabeth Stuart · "+garden,
    "The Winter Queen’s youngest daughter becomes the Whigs’ choice to succeed Anne. Her understanding of how a family survives runs through the conversations of women across the generations.",["Sophie of Hanover"],true);
  add("welf",6,953,"ernst","Ernst August","Elector",[2],register+"Sophie",
    "The duke of Braunschweig-Lüneburg marries the Winter Queen’s daughter. The register explains the change of territorial name behind the later titles Elector and Electress of Hanover.");
  add("welf",7,738,"george","George Louis","Sophie’s heir",[9,10],succession+" · "+garden,
    "The riding party that Caroline and Sophie encounter near the canal belongs to Sophie’s son. When his mother dies before Anne, the path to the British crown runs through him.",["George I"],true);
  add("welf",7,926,"charlotte","Sophie Charlotte","Queen of Prussia",[2,9],register+"Sophie Charlotte · Book 6, The Story Thus Far",
    "Sophie’s daughter becomes queen in 1701. The Berlin household in which Caroline grows up connects the young orphan to the family into which she will marry.");
  add("ansbach",7,1130,"margrave","John Frederick","Margrave",[4],"Book 3 · Leibniz to Eliza, July 1689, and Eliza’s August reply",
    "Caroline’s late father collected instruments and encouraged skilled immigrants. Eliza wonders whether the little girl’s delight in Huygens’s instruments owes something to memories of him.");
  add("ansbach",7,1290,"eleanor","Eleanor","Saxe-Eisenach",[2,4,8],register+"Eleanor · Book 3, August letter · Book 5, Pretzsch",
    "A widowed princess with little money brings Caroline to visit Eliza at The Hague. Her second marriage takes them to Saxony. Eliza is there again as misfortune overtakes that household.");
  add("welf",8,738,"augustus","George Augustus","Electoral prince",[9,10],succession+" · "+garden,
    "Sophie’s grandson returns from military service with a popular nickname. Marriage puts his wife in the running for Princess of Wales if the Whig settlement holds.",["Young Hanover Brave"]);
  add("ansbach",8,1060,"caroline","Princess Caroline","Ansbach",[4,8,9,10],"Book 3 · Huygens’s house · Book 5, Leipzig · "+succession,
    "A child whom Eliza encourages to ask questions becomes Leibniz’s pupil and the wife of the electoral prince. She asks Daniel to intervene before the quarrel over calculus can divide her allies.",["Wilhelmina Caroline"],true);
  marriage("sophie","ernst",["george","charlotte"],"Quicksilver · The register names Sophie’s spouse and her daughter. The Herrenhausen encounter identifies her son and heir.");
  parent("george","augustus","Book 6 · The electoral prince is Sophie’s grandson. In the garden the family discusses George Louis’s daughter-in-law.");
  marriage("margrave","eleanor",["caroline"],"Quicksilver · Eleanor’s entry names the Margrave as her first husband. Eliza’s August letter connects Caroline to the late collector.");
  marriage("augustus","caroline",[],"Book 6 · The Story Thus Far gives the marriage and its implications for the British succession.");
  link("charlotte","caroline","foster","Book 6 · At Charlottenburg the royal couple take Caroline into their household as a ward.",{via:[[926,838],[1060,838]]});

  const caption=(x,y,title,detail,locator,refs,note)=>{
    vignettes.push({name:title,refs,locator,note,marks:[
      {text:title,at:[x,y],size:19},
      {text:detail,at:[x,y+21],size:14,italic:true},
    ]});
  };
  caption(135,121,"Two marriages","Drake’s children",register+"Jane and Hortense",[2],
    "Read down from each marriage separately. Daniel’s brothers and sister are the children of Jane.");
  caption(917,121,"The tutor","Epsom to Connecticut",dart,[1],
    "The lesson crosses the gap from Daniel to Charles before passing down the Comstock line.");
  caption(124,417,"The river boys","Thames · 1665",dogs,[3],
    "A single parent connects three half-brothers. At the gallows Jack finds Bob in the crowd again.");
  caption(522,417,"A wedding in haste","The Meuse · 1696","Book 5 · A House Overlooking the Meuse Valley",[8],
    "The soldier’s nephews are the children of Jack. Abigail’s choice of ring belongs to her own story.");
  caption(445,578,"Two larks and a blackbird","Jimmy, Danny and Tomba","Book 8 · Tyburn, Bob’s sleeves",[11,12],
    "Jack reads the flight of three birds as a message about escape. Carolina shows how much danger the three men still face.");
  caption(421,868,"Two claims after Anne","James Stuart or the house of Hanover?",succession,[9],
    "The opening retrospective sets out the rival positions of the Jacobites and the Whigs.");
  for (const [y,heading,refs,locator,note] of [
    [352,"The Shaftoes  ·  The stolen child",[3,4,8],"Book 2 · Isle of Dogs · Book 3, August letter · Book 5, Leipzig",
      "A proposal of marriage remains an idea in Jack’s memory. In Eliza’s family a wedding and a private account of parentage lead to different lines."],
    [648,"The two courts  ·  Stuart and Hanover",[2,9,10],succession+" · "+garden,
      "The descent of a disputed prince and a courtship arranged in a garden will both matter when Anne dies."],
  ]) vignettes.push({name:heading,locator,refs,note,marks:[
    {path:"M40 "+y+" H437 M963 "+y+" H1360",stroke:"trim",weight:1.6},
    {text:heading,at:[700,y+6],size:19},
  ]});

  const lineage=(id,name,time,refs,note,...steps)=>({name,time,refs,note,
    stops:steps.map(([key])=>nodes.find(n=>n.id===key).name),
    visits:steps.map(([key,locator,detail])=>({id:id+"/"+key,place:nodes.find(n=>n.id===key).name,
      label:nodes.find(n=>n.id===key).epithet,refs,locator,note:detail})),
  });
  const books=[
    volume(0,[table,memory],"The register supplies relationships and dates for fictional and historical people alike. Read the titles as Stephenson uses them. The private birth account comes from Eliza.",[
      lineage("emigrants","Two generations in the colonies","1617–1713",[0,1],
        "Begin with Jane’s marriage and follow the eldest son. A second route to Massachusetts begins in the same household but goes through the second wife.",
        ["jane","Register · Jane Waterhouse","Her four children make up the older half of the family. The register describes Jane as a pilgrim in Leiden."],
        ["drake","Register · Drake Waterhouse","The register counts five children across the marriages. One son shares his name with a grandson."],
        ["raleigh","Register · Raleigh Waterhouse","The firstborn keeps the surname that will turn up among the colonists in New England."],
        ["flint","Register · Elizabeth Waterhouse","The surname Flint distinguishes the mother of Praise-God from his wife, another colonist."],
        ["praise","Register · Praise-God Waterhouse","Raleigh’s son settles in Massachusetts. The Boston pulpit belongs to his son Wait Still."],
        ["anne","Register · Anne and Wait Still Waterhouse","The register identifies Anne as the wife. It names Wait Still’s father separately, so his mother remains unassigned here."]),
      lineage("family","The apothecary’s question in Boston","1645–1713",[0,1],
        "The youngest child of Drake’s second household is the father Enoch wants to find. Listen for the names on the other side of the ferry.",
        ["drake","Register · Drake’s marriages","After Jane’s death Drake remarries. The younger branch has only one son."],
        ["hortense","Register · Hortense Bowden","The marriage occurs in 1645. Daniel loses his mother well before he leaves for Trinity."],
        ["daniel","Book 1 · Charlestown, the search for the institute","Enoch asks Ben to help find the scholar whose institute stands somewhere along the river."],
        ["faith","Register · Faith Page","The branch meets the Massachusetts family through Daniel’s marriage. His wife is a generation younger."],
        ["godfrey","Book 1 · Charlestown, Enoch guesses a namesake","Ben’s playmate carries the English equivalents of Leibniz’s given names. Enoch thinks he can tell why."]),
    ]),
    volume(1,[c4,c5,bank,voyage,q3],"The boy’s father, foster parent and godfather hold three different positions. The April demand recalls the abduction. The boy’s own conduct at Leipzig changes what Eliza can do.",[
      lineage("inheritance","Who inherits after Cairo?","1690–94",[0,1,2,4],
        "Follow the ducal title to France and the kidnapped child to Saxony. In Leipzig a ruined banker can still name his heir.",
        ["elder","Book 4 · Cairo, Khan el-Khalili","Jack’s blow finishes the admiral. De Jonzac survives to report it, making the deed a message to someone in France."],
        ["etienne","Book 5 · Hôtel Arcachon, return of the admiral","The son’s relief at the return of his father lasts only until the party learns what has actually come home."],
        ["eliza","Book 5 · Hôtel Arcachon, royal orders","Louis prescribes a funeral followed by a wedding. The new duchess leaves for Versailles by carriage."],
        ["rossignol","Book 3 · The Hague, August letter to Leibniz","Look back at Eliza’s earlier account of the Rhine encounter to see why the marriage cannot settle the question of paternity."],
        ["child","Book 5 · Eliza to Lothar, 12 April 1692","A letter recalling the empty cradle asks for a supervised visit. The boy is already a bargaining counter for the gold."],
        ["lothar","Book 5 · Leipzig, May 1694","Lothar says Johann would be losing his home if removed. The boy’s intervention when Yevgeny attacks proves how deep the attachment runs."]),
      lineage("duchies","Who gets the two duchies?","1692–97",[1,2],
        "Eliza’s account of her children and the reply to Sophie at Herrenhausen give different answers as time passes. Follow the line of succession within the French household.",
        ["etienne","Book 5 · St-Malo, the hay-rick","Eliza tells Bob how the duke counts her children. The boy born before their marriage has no place at all in her husband’s reckoning."],
        ["lucien","Book 5 · St-Malo, the château","The infant arrives with his parents and their household. Two years later the account of the journey to Leipzig brings news of his death."],
        ["eliza","Book 5 · Hamburg, Eliza to Rossignol, March 1694","Talk of good fortune exasperates Eliza. She asks Rossignol if he has forgotten the child she lost in St-Malo the previous winter."],
        ["adelaide","Book 5 · Pretzsch, the dower-house","Illness overtakes the household. The little girl and Princess Caroline have to be sent away to Leipzig."],
        ["louis","Book 5 · Herrenhausen Palace, August 1697","Sophie already knows about the boy who follows her banker. The child who now stands to inherit Arcachon and Qwghlm is a younger son."]),
      lineage("brothers","A legacy for two sons","1691–1702",[1,2,3],
        "Two brothers each have a claim on the boys’ loyalty. Bob looks after them in Europe. By the return to Qwghlm, they are defending their father at sea.",
        ["abigail","Book 5 · Dunkirk, March 1696","Daniel brings news that could release Abigail. Eliza explains how responsibility for the boys has limited Bob’s freedom to act."],
        ["bob","Book 5 · Ireland, after the crossing at Athlone","Jack’s sons have entered regimental life with their uncle. Bob’s anxiety about relatives on the other side of the river complicates the victory."],
        ["jack","Book 4 · Southern Fringes of the Mogul Empire","To his surprise the boys listen closely as he explains the dangers of attending court. He talks them through his estate."],
        ["jimmy","Book 4 · Qwghlm, Minerva on the reef","The gun is loaded and the torch lit. Jimmy waits for his father’s word before opening fire."],
        ["danny","Book 4 · Qwghlm, French boats closing","Danny trains a second gun on the boats. His father’s decision binds the sons as well as the crew."]),
    ]),
    volume(2,[coach,w6,w7,w8,ends],"The Earl traces a lesson. Caroline’s marriage creates a political opening. A message at Tyburn concerns the three men who will share a shack in Carolina.",[
      lineage("lesson","A title and a lesson","Restoration to 1714",[0,1],
        "Read the rival branches together. Responsibility for a teaching experiment passes sideways before it passes down to the next generation.",
        ["roger","Book 6 · The Story Thus Far, Will’s origins","Roger’s political success contributes to the retirement of his distant cousin."],
        ["john","Book 6 · The Story Thus Far, the Royal Society","The family’s reputation rests in part on John’s role in the Society after the Restoration."],
        ["charles","Book 6 · Dartmoor, Daniel recalls the plague","The boy excluded from the usual life of London finds an unexpected tutor in the country."],
        ["daniel","Book 6 · Dartmoor, the Connecticut visit","In Connecticut, Daniel sees Charles repeat the lesson for his own son."],
        ["will","Book 6 · Dartmoor, Newcomen’s engine","Daniel gives the experiment a third setting by invoking it before the Stannary Court."]),
      lineage("claimants","The crown after Anne","June to October 1714",[1,2,3],
        "The Jacobite claim runs sideways from the queen. The alternative passes through a woman in Hanover who dies before she can succeed.",
        ["pretender","Book 6 · The Story Thus Far, the Jacobites","A claimant living under French protection gives the prospect of a Stuart restoration an international consequence."],
        ["queen","Book 6 · The Story Thus Far, Anne’s health","The opening crisis involves no heir of Anne’s body. Both parties have to look beyond the queen’s household."],
        ["sophie","Book 7 · Hanover, the garden walk","The old elector’s widow is still an active participant in politics. Her death changes who stands to benefit from the settlement."],
        ["george","Book 7 · Hanover, the encounter near the canal","As Caroline remembers the earlier encounter, it is clear how much the elector’s son and his mother disagree."],
        ["augustus","Book 7 · Hanover, the maze","The carefully arranged meeting with a young princess is meant to produce a couple who can continue the dynasty."],
        ["caroline","Book 6 · The Story Thus Far, the summons","Her marriage gives Caroline an urgent interest in keeping the English and Hanoverian natural philosophers on speaking terms."]),
      lineage("signal","The three birds","Tyburn and Carolina",[3,4],
        "At the gallows a family memory is turned into a signal. Follow the sons beyond the English crowd to the last appearance of their weapons.",
        ["bob","Book 8 · Tyburn, a monk parts his sleeves","Two larks and a blackbird fly out as Bob raises his hands. Jack can read their number and their colors."],
        ["jack","Book 8 · Tyburn, the disappearing birds","Watching Bob as he did when they were young, Jack understands that the three are bound for America."],
        ["jimmy","Epilogs · Carolina, the overseer’s call","The conditions in the shack cast a different light on the freedom Jack hoped to buy for the boys and Tomba."],
        ["danny","Epilogs · Carolina, the bed ripped open","Hearing the overseer approach, Danny opens the sack. The blade brings the steel of the Indian voyage back into play."]),
    ]),
  ];
  const houses=[
    ["water","Waterhouse","#204e68"],["ham","Ham","#4b567d"],["comstock","Comstock · Silver","#276654"],
    ["gold","Comstock · Golden","#905b1e"],["shaft","Shaftoe","#833f26"],["arc","Arcachon","#8a3637"],
    ["ross","Rossignol","#69487b"],["hack","Hacklheber","#495888"],["bart","Bart","#026558"],
    ["stuart","Stuart","#923838"],["orange","Orange","#ad5229"],["welf","Hanover","#1b5b74"],["ansbach","Ansbach","#247058"],
  ].map(([id,name,color])=>({id,name,color}));
  return {...common,id:"baroque-cycle-kin",name:"What passes from father to son?",sources,books,
    note:"Read each set of rows from the top. Drake’s marriages and the Comstock cousins frame a lesson. The Shaftoes pass a message at Tyburn. At right, follow Johann down from Eliza and Rossignol, then across to the man who raised him. The last rows set the two claims after Anne side by side. The cards give roles at different times. The chart selects households involved in these transfers.",
    geography:{chart:"genealogy",cartouche:[700,43],houses,nodes,unions,edges,vignettes}};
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
    ...c("alternation","Nine parts against eight","The contents alternate nine parts of Bonanza with eight of The Juncto. Both span 1689–1702. Filled squares locate the two openings enlarged at the right. Each square opens one scene from that part.")});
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
  card(q("westphalia","The return of the mails","Enoch could begin receiving Clarke’s letters in Leipzig when peace allowed the mails to get through. Ben supplies the date of the Peace of Westphalia."),[688,114,168,39],"1648 · Ben","Peace","teal","plain",22);
  card(q("execution","A second date","Godfrey Waterhouse contributes the year of the execution of Charles I. Both years belong to the prehistory of the visit to the apothecary."),[685,162,174,39],"1649 · Godfrey","Execution","teal","plain",22);
  rule([[649,91],[668,91],[1124,133]],2,"teal");
  rule([[649,224],[668,224],[1124,182]],2,"teal");
  card(q("ben","Ben’s reckoning","The boys’ apple fight reminds Enoch of Grantham. Ben dates the peace in 1648 and Godfrey dates the king’s death in 1649. Clarke has been writing for years. Ben works forward to the middle of the 1650s."),[874,123,197,67],"Mid-1650s","Ben’s guess","teal","plain",29);
  const heading=terminal(0,[1],"Book 1 · end of Charlestown and heading 1655");
  card(heading("heading","The year in print","Enoch describes the clock he saw at Huygens’s house. The year he is about to give the boys becomes the heading for his remembered ride to Grantham."),[1144,98,187,121],"1655","The next heading","gold","page",51);
  text(943,245,"Clarke had been writing for years.",19,"caption");

  text(337,327,"II · Two books, 1689–1702",20,"heading");
  text(124,422,"Bonanza",21);
  text(124,492,"The Juncto",21);
  // A square carries a representative scene, irrespective of the length
  // of the run of chapters. The order comes from the contents of the volume.
  const parts=[
    [2,"Barbary Coast","Moseh counts the winters","Jack can still row without thought. To recover the intervals between voyages he needs a fellow captive who can remember what work they did when the ships came ashore."],
    [3,"Dundalk and the Dunkerque residence","The papers turn up","Bob’s dictated letter opens the second story. Farther south, Eliza’s explanation separates the town where the papers disappeared from the town where they went into the post."],
    [5,"Throne Room of the Pasha, the Kasba, Algiers","Permission in Turkish","The petitioners have their faces to the floor while the Pasha hears their scheme. Outside the gate Dappa explains the last words to Jack. They have leave to proceed."],
    [7,"La Dunette, the toast","News of Beachy Head","Étienne raises a glass to a French success at sea. His father is an admiral. The next return to the private enterprise at sea will make the family’s stake in it painfully clear."],
    [5,"Gulf of Cadiz and Khan el-Khalili","The cargo changes colour","A silver coin laid on one of the bars reveals that the brig carries gold. The attempt to dispose of the treasure brings Jack face to face with the elder duke in Cairo. He lets de Jonzac go to carry the news."],
    [7,"Eliza to Leibniz, the Mass at Hôtel Arcachon","A funeral and a wedding","Paris learns what happened to the admiral in Egypt. Louis insists on going through with the wedding in the chapel already prepared. Eliza has scarcely acquired a new family before her own child disappears."],
    [5,"Ahmadabad and the Surat–Broach road","An unfamiliar livelihood","After the loss of the gold Jack finds employment among the animals at a hospital. By the end of the section an elephant is taking orders on the battlefield."],
    [8,"Leipzig, House of the Golden Mercury","A rescue interrupted","The ruin of a banker has given Eliza a chance to recover her child. Johann’s quick shot with a blunt arrow saves Lothar. The boy has made a powerful argument about the home he wants."],
    [6,"Southern Fringes of the Mogul Empire, the teak clearing","The sons see the enterprise","Jack explains the workings of his estate to Jimmy and Danny as they approach the felled trees. The size of the clearing is a clue to the vessel that will carry the company away."],
    [8,"Dunkirk, Johann in the rigging","A lesson and a choice","The scene goes back to March 1696. Johann is fencing with his godfather, Jean Bart. Daniel and Eliza discuss getting the boy back to Leipzig and the value of paper promises in England."],
    [6,"Japan, the cargo barge","Weight in a flask","Minerva has to keep her distance from the shore. A spill from the barge gives the sailors a closer look at the metallic liquid they have to stow for the long voyage to the silver mines."],
    [8,"Berlin, Leibniz to Daniel","The academy in Berlin","This letter places the reader back in January 1700 after the Japanese episode in May. Daniel receives news of Leibniz’s plans for a learned society before we learn how the crossing went."],
    [6,"The Pacific Ocean, the two headlands","Scurvy and landfall","The loss of Arlanc at sea precedes the turn in between the headlands of the Golden Gate. The company finds a bay and an opportunity to obtain fresh provisions."],
    [8,"Charlottenburg Palace, the library","Caroline wants a book","Leibniz is taken back to a time when he too was shut out of a library. His pupil’s account of the freedom he normally gives her makes the locked door a surprise."],
    [6,"Mexico City to Qwghlm, the reef","A dangerous invitation","The return from New Spain brings Minerva to a meeting suggested in a letter in Eliza’s name. When the pilot goes overboard and the ship strikes, the crew find themselves at the mercy of the French."],
    [8,"Hôtel Arcachon, a toast to the Ten","Vrej offers his hand","At the duke’s house Jack receives an offer of friendship. A weapon slips from Vrej’s sleeve. Étienne falls, giving Eliza another reason to remember this room."],
    [6,"En Route from Paris to London, the Pool","The challenge from the river","The lights of the Tower outshine those of the bridge. Jack calls up to a silhouette on the parapet. The man he thinks he sees will be his opponent in the contest over English money."],
  ];
  for (const [i,[ref,heading,name,note]] of parts.entries()) {
    const x=203+i*23, y=414+(i%2)*71, tint=i%2?"teal":"red";
    const series=i%2?"Book 5 · The Juncto":"Book 4 · Bonanza";
    const episode=terminal(1,[ref],series+" · section "+(1+Math.floor(i/2))+" · "+heading);
    put("shape",{points:[...K.box(x-10,y-10,20,20),[x-10,y-10]],tint,weight:1.8,...(i<2 && {fill:tint}),
      ...episode("part-"+(i+1),name,note)});
    text(x,y+(i%2?31:-19),String(1+Math.floor(i/2)),15,"label",tint);
    if(i<2) put("dot",{at:[x,y],r:6,tint,shape:"square"});
  }
  text(329,565,"Read the squares from left to right.",18,"caption");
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
    via:[[1330,388],[1330,560],[917,560]],
    ...c("earlier","The second opening comes first","Follow the outer arrow back from the right-hand opening to the earlier date. The brothers are in different countries.")});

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
  return {...common,id:"baroque-cycle-reckoning",name:"Three reckonings",sources:[...primary,c4,voyage,c5,bank],
    note:"Start with a clock in Boston and end with a London rent. Ben works out a year from clues. The reader sorts two openings by date. Daniel works out how letters might save hauling coins across England. The two dotted arrows carry imagined messages. No line measures money.",
    books:[volume(0,[boston,memory],"Book 1. The clock gives the Boston time. Ben can reach only a range of years before the heading gives 1655."),
      volume(1,[beach,letters,c4,voyage,c5,bank],"Books 4 and 5. Select a numbered square for one episode in that part. The two rows count separately. The squares give no measure of duration or length."),
      volume(2,[coach],"Book 6. The scraps of paper change hands in plain sight. Both ways of paying are Daniel’s guesses. The balance has no stated amount or direction.")],
    geography:{chart:"diagram",archetype:"board",cartouche:[226,142],subtitle:"A year, a letter and a rent",spec}};
}
