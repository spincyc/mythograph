// node tools/generators/bomb-light.js [data/bomb-light[-timeline|-names]]
// The two prologues give different starting points from the summaries.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { box, ring, line, shape, group, place, times } = require("../kit/shapes");
const { person, table, chair } = require("../kit/figures");
const M = require("../kit/map");
const { world } = require("../../examples/kit/eighty-days-coast.json");
const plates = require("../../data/plates/stephenson.json");
const locations = require("../../data/volume-locations.json");
const companion = "bomb-light", titles = ["Polostan", "D: Heavy Water"];
// Keep the three kinds of evidence separate. The OverDrive text of Polostan
// includes the contents and the opening of chapter 2. Cite the translated
// chapters directly where the English samples end.
const translated = chapters => "Neal Stephenson, Полостан (Эксмо, 2026), trans. E. Dobrokhotova-Maykova, " +
  chapters + "; checked against an unofficial Russian transcription";
const sources = [
  plates.polostan.sources[0][1], // 0 · prologue and chapter 1
  "https://lapl.overdrive.com/media/10348872", // 1 · English contents through chapter 21, text into chapter 2
  translated("chapters 2–10, Petrograd through North Dakota"), // 2
  translated("chapters 11–21, the Ural through the polo match"), // 3
  ...plates["d-heavy-water"].sources.slice(1, 5).map(s => s[1]), // 4 · sample, 5 · essay, 6–7 · reviews
  "https://nealstephenson.substack.com/p/what-ive-been-up-to", // 8 · end dates
  "https://askinggoodquestions.buzzsprout.com/2430929/episodes/19953902-if-they-don-t-somebody-else-will-neal-stephenson",
  plates["d-heavy-water"].sources[0][1], // 10 · publisher’s description on Apple Books
  "https://thedilettantesdilemma.com/2026/04/12/polostan/", // 11 · quotations from the last exchange in English
  "https://www.corememory.com/p/the-man-who-sees-the-future-neal-stephenson-core-memory", // 12 · Allier in March
];
const red = "#913938", teal = "#155e63", brass = "#b67d42", ink = "#3c4142";
const unique = values => [...new Set(values)];
const cut = (from, to, why) => ({ from, to, directed: true, break: why });
const both = (limits, routes = [[], []], refs = [sources.slice(0, 4), sources.slice(4)]) => titles.map((title, i) => ({
  title, limits: limits[i], routes: routes[i], sources: refs[i],
}));
const diner = "Prologue · Sausalito, October 1933";
const snow = "Chapter 1 · Magnitogorsk, Christmas Eve 1933";
const field = "Polostan · chapter 21, March 1934, practice ground south of Moscow";
const oslo = "Prologue · Oslo, 5 March 1940";
const hangar = "Part One · Hangar Number Two, Kuntsevo";
const joke = "Part One · Proton, Elektron and the proposed byline";

// Use the same scale for everyone at the booth. The works in chapter 1
// stretch from the lake to the ore deposit.
function booth(x, y) {
  const scale = 9;
  const seat = (side, tint, hat) => {
    const opts = { scale, flip: side > 0 };
    return group(chair(x + side * scale * 11, y, { ...opts, back: 10 }),
      person(x + side * scale * 10, y, { ...opts, pose: "sit", tint, hat }));
  };
  return group(
    shape(box(x - 141, y - 148, 282, 114), "glass", "#a9cbd0", "diagonal"),
    [-1, 1].map(s => shape(box(x + s * 48 - 2, y - 148, 4, 114), "metal", ink)),
    shape(box(x - 142, y - 40, 284, 6), "metal", ink),
    seat(-1, red, "bun"), seat(1, teal, "hair"),
    table(x, y, { w: 20, scale: scale * .75, tint: brass }),
    shape(ring(x - 19, y - 64, 24, 4), "interior", "#f2e2bb"),
    line([[x - 149, y + 1], [x + 149, y + 1]], 3));
}

function furnace(x, y) {
  const tower = group(
    shape([[-29, 0], [-40, -42], [-22, -117], [-22, -151], [22, -151], [22, -117],
      [40, -42], [29, 0]], "metal", "#8d6360", "horizontal"),
    times(3, i => shape(box(-42, -39 - 26 * i, 84, 5), "metal", ink)),
    shape(box(-25, -152, 50, 13), "roof", ink),
    shape([[-111, -24], [-26, -142], [-18, -142], [-105, -19]], "metal", ink),
    times(4, i => {
      const top = -145 + i * 35, left = -52, right = 52;
      return group(line([[left, top], [right, top + 35], [right, top], [left, top + 35], [left, top]], 1.4),
        shape(box(left - 4, top, right - left + 8, 3), "scaffold", brass));
    }),
    person(42, -110, { scale: 1.9, hat: "hood", tint: teal, pose: "reach", flip: true }));
  return place(group(
    shape([[-185, 0], [-185, -24], [-126, -24], [-138, -18], [-124, -12], [-131, 0]], "water", "#5e98aa", "wave"),
    shape([[86, 0], [93, -23], [118, -42], [127, -61], [140, -65], [158, -43], [179, -21], [186, 0]],
      "foundation", "#a47a5a", "diagonal"),
    tower, line([[-185, 0], [186, 0]], 3), line([[-128, 7], [-128, 18], [128, 18], [128, 7]], 1.5),
  ), x, y);
}

function column(x, y) {
  const page = group(
    shape([[-126, -153], [116, -153], [126, -141], [126, 0], [-126, 0]], "interior", "#f3dfaf"),
    line([[-118, -142], [109, -142]], 2), line([[-118, -137], [117, -137]], .9),
    line([[-118, -77], [117, -77]], 2),
    times(3, i => times(9, j => {
      const a = -116 + 79 * i;
      return line([[a, -68 + j * 7], [a + (j === 8 ? 42 : 70), -68 + j * 7]], 1.4);
    })));
  return place(page, x, y);
}

const sceneTop = 563;

// Natural Earth v5.1.2, in degrees. From ne_50m_lakes and the Caspian
// hole in ne_110m_land, traced at 0.2°. Join ne_50m_rivers_lake_centerlines
// segments from source to mouth before simplifying to 0.15°. The range axes
// sketch the interiors of ne_50m_geography_regions_polys label areas.
function terrain(frame) {
  const [left, top, width] = frame.box;
  const coast = M.shores(frame, world, { smallest: 12, box: [left, top, width, sceneTop - top] })
    .map(p => M.simplify(p, .75)).filter(p => new Set(p.map(v => v.join())).size > 4);
  const lakes = M.shores(frame, [
    [[109.86,55.54], [109.54,54.12], [108.53,53.51], [108.93,53.34], [106.31,52.32], [105.8,51.7], [103.71,51.69], [106.54,52.71], [108.22,53.98], [109.24,55.57], [109.86,55.54]], // Lake Baikal
    // Lake Michigan
    [
      [-84.76,45.79], [-85.55,44.77], [-85.57,45.21], [-86.26,44.7], [-86.54,43.64], [-86.23,42.65], [-86.69,41.85],
      [-87.51,41.72], [-87.82,42.85], [-87.34,44.78], [-88.03,44.62], [-87.01,45.9], [-86.56,45.88], [-86.62,45.62],
      [-85.39,46.11]
    ],
    // Lake Superior
    [
      [-84.43,46.52], [-85.03,46.51], [-85.01,46.78], [-87.36,46.52], [-87.78,46.89], [-88.45,46.8], [-88.65,47.23],
      [-90.34,46.6], [-90.92,46.6], [-90.84,46.96], [-91.99,46.7], [-90.85,47.59], [-88.92,48.36], [-88.5,48.83],
      [-88.56,48.45], [-88.14,48.68], [-88.25,48.99], [-86.43,48.76], [-85.91,48.03], [-84.85,47.95],
      [-85.01,47.64], [-84.59,47.32], [-84.78,47], [-84.39,46.91]
    ],
    // Lake Huron
    [
      [-84.34,46.53], [-80.82,45.95], [-79.68,44.77], [-80.11,44.81], [-80.08,44.49], [-80.91,44.62],
      [-81.32,45.19], [-81.71,45.22], [-81.28,44.64], [-81.71,44.13], [-81.74,43.39], [-82.42,43.02],
      [-82.88,44.05], [-83.94,43.74], [-83.33,44.38], [-83.28,45.05], [-84.76,45.79], [-84.63,46.05], [-83.9,45.98]
    ],
    // Lake Erie
    [
      [-83.1,42.29], [-82.51,41.93], [-81.4,42.63], [-80.09,42.55], [-80.45,42.61], [-80.22,42.77], [-78.9,43.03],
      [-79.51,42.39], [-81.72,41.51], [-83.03,41.45], [-82.7,41.53], [-83.46,41.74]
    ],
    // Lake Ontario
    [
      [-75.79,44.48], [-76.35,44.11], [-76.07,44], [-76.2,43.57], [-76.96,43.26], [-79.73,43.25], [-79.06,43.84],
      [-78.19,43.97], [-77.05,43.88], [-76.86,44.1], [-77.55,44.12]
    ],
    // Lake Ladoga
    [[29.84,61.23], [30.85,61.78], [32.9,60.69], [32.58,60.21], [31.11,59.93], [30.5,60.84]],
    // Lake Onega
    [
      [36.42,61.39], [35.86,60.87], [34.85,61.03], [35.61,61.2], [34.34,61.83], [34.59,61.94], [34,62.52],
      [34.64,62.1], [34.56,62.54], [35.11,62.05], [35.54,62.35], [34.49,62.9], [35.74,62.52], [35.69,62.04]
    ],
    // Vänern
    [
      [14.04,59.08], [13.8,58.72], [12.58,58.37], [12.31,58.4], [12.61,58.62], [12.47,58.93], [13.24,58.91],
      [13.15,59.35], [14.03,59.32]
    ],
    // Lake Winnipeg
    [
      [-96.37,50.73], [-96.93,50.46], [-96.75,51.61], [-97.25,51.44], [-97.36,52.04], [-97.96,51.93], [-98.9,52.86],
      [-98.46,53.04], [-98.9,53.06], [-99.24,53.21], [-98.93,53.87], [-97.91,53.7], [-98.3,54.02], [-97.82,54.3],
      [-98.21,54.03], [-97.73,54.08], [-97.98,53.97], [-97.83,53.64], [-96.29,51.25]
    ],
    // Caspian Sea
    [
      [49.11,41.28], [49.62,40.57], [50.39,40.26], [49.57,40.18], [49.22,39.05], [48.86,38.82], [49.2,37.58],
      [50.84,36.87], [52.26,36.7], [53.92,37.2], [53.88,38.95], [53.1,39.29], [53.36,39.98], [52.69,40.03],
      [52.92,40.88], [53.86,40.63], [54.74,40.95], [53.72,42.12], [52.92,41.87], [52.81,41.14], [52.5,42.79],
      [51.34,43.13], [50.31,44.61], [51.28,44.51], [51.32,45.25], [53.04,45.26], [53.22,46.23], [53.04,46.85],
      [51.19,47.05], [49.1,46.4], [48.65,45.81], [47.68,45.64], [46.68,44.61], [47.59,43.66], [47.49,42.99]
    ],
  ]);
  const rivers = M.streams(frame, [
    // Asian rivers from Natural Earth, adjoining sections joined before simplification.
    // Ob
    [
      [85.06,52.43], [83.83,52.36], [83.84,53.35], [81.33,53.89], [83.03,54.85], [82.89,55.4], [83.64,55.63],
      [84.4,56.79], [84.34,57.21], [82.88,58.31], [79.28,59.56], [77.6,60.66], [74.65,61.22], [68.59,61.1],
      [67.29,62.09], [65.26,62.88], [66.03,64.15], [65.26,65.1], [65.84,66.16], [66.66,66.63], [69.01,66.79]
    ],
    // Irtysh
    [
      [74.99,53.99], [72.99,55.27], [74.67,56.01], [74.51,56.89], [68.22,58.17], [68.92,59.45], [69.89,59.87],
      [69.83,60.65], [68.86,61.12]
    ],
    // Angara
    [
      [106.5,52.38], [104.99,51.82], [103.39,53.03], [103.15,55.78], [102.75,56.17], [101.8,56.11], [101.77,56.69],
      [101.39,56.85], [102.32,56.92], [102.84,58.25], [102.48,58.83], [100.98,58.9], [100.25,58.35], [99.11,58.72],
      [93,58.1]
    ],
    // Yenisey
    [
      [93,58.1], [90.17,60.31], [89.64,61.24], [90.15,61.57], [87.28,63.36], [88.03,65.69], [87.27,66.19],
      [87.46,66.39], [86.29,66.58], [86.73,66.85], [85.95,69.49], [83.11,70.11]
    ],
    // Lena
    [
      [107.98,54], [107.78,54.29], [107.12,53.86], [106.06,53.86], [105.22,54.38], [105.08,55.01], [105.81,55.87],
      [105.69,56.27], [106.29,56.56], [105.67,56.74], [112.39,59.27], [114.74,60.69], [115.8,60.72], [118.32,59.72],
      [121.16,60.62], [124.15,60.6], [128.48,61.27], [129.79,61.89], [130.05,62.4], [129.38,63.49], [128.29,63.56],
      [124.59,65.1], [123.09,67.45], [124.03,69.03], [125.92,70.15], [125.8,70.45], [127.41,70.74], [126.69,72.29]
    ],
    // Amur
    [
      [127.59,50.21], [127.81,49.62], [130.55,48.86], [130.96,47.71], [132.48,47.71], [136.16,48.99], [137.19,50.61],
      [140.21,51.81], [140.4,52.47], [139.86,53.15], [140.84,53.09]
    ],
    // Indus
    [
      [79.73,32.44], [75.33,35.56], [74.7,35.84], [74.46,35.45], [73.3,35.47], [72.84,34.2], [72.04,33.76],
      [70.86,31.57], [70.61,29.02], [68.34,27.6], [67.91,26.91], [68.35,25.14], [67.45,24.04]
    ],
    // Ganges
    [
      [79.84,30.89], [79.74,30.54], [78.28,30.09], [78.1,28.88], [78.43,28.15], [79.52,27.57], [80.65,26.14],
      [82.79,25.14], [84.34,25.74], [87.52,25.37], [89.45,23.64], [89.99,22.47]
    ],
    // Brahmaputra
    [
      [95.4,28], [94.19,26.89], [89.89,25.9], [89.71,23.96], [90.27,23.46]
    ],
    // Huang
    [
      [96.16,35.13], [97.29,34.84], [97.93,35.08], [98.47,34.44], [99,34.43], [99.32,33.75], [100.19,33.6],
      [100.74,33.93], [102.39,33.43], [102.21,33.9], [100.38,34.83], [100.25,35.7], [100.9,36.14], [102.95,35.81],
      [104,36.08], [104.71,36.63], [104.35,37.17], [105.91,37.66], [106.87,39.08], [106.72,40.02], [107.86,40.86],
      [111.41,40.01], [110.5,38.11], [110.78,37.61], [110.38,37.01], [110.58,35.53], [110.27,34.64], [111.84,35.07],
      [114.68,34.93], [117.35,37.08], [119.04,37.81]
    ],
    // Yangtze
    [
      [103.85,28.67], [105.86,28.84], [106.57,29.59], [107.63,29.87], [108.5,30.89], [109.55,31.03], [111.16,30.83],
      [113.1,29.46], [114.4,30.66], [116.2,29.75], [118.31,31.34], [118.69,32.07], [120.07,31.96]
    ],
    // Sacramento
    [[-122.37,40.76], [-121.99,39.26], [-121.58,38.66], [-121.51,38.27], [-121.75,38.08]],
    // San Joaquin
    [[-118.74,37.1], [-119.19,37.46], [-119.94,36.84], [-120.39,36.87], [-121.53,38.06]],
    // Columbia
    [
      [-115.87,50.29], [-116.37,50.89], [-118.53,52.1], [-118.67,51.7], [-117.91,50.68], [-118.1,49.48],
      [-117.72,49.33], [-117.65,49.05], [-118.07,48.66], [-118.38,47.85], [-119.86,48.07], [-120.26,47.58],
      [-119.94,46.78], [-119.42,46.68], [-118.96,46.04], [-122.15,45.59], [-122.65,45.63], [-122.94,46.11],
      [-123.22,46.15]
    ],
    // Colorado
    [
      [-105.85,40.4], [-105.82,40.18], [-107.85,39.56], [-108.43,39.1], [-108.95,39.2], [-110.92,37.16],
      [-111.47,36.93], [-111.89,36.08], [-112.53,36.4], [-113.3,36.05], [-113.36,35.76], [-114,36.2],
      [-114.74,36.01], [-114.61,34.91], [-114.16,34.25], [-114.7,33.42], [-114.47,32.91], [-115.2,32.12],
      [-114.93,31.9]
    ],
    // Rio Grande
    [
      [-107.43,37.78], [-106.81,37.79], [-105.74,37.34], [-105.76,36.34], [-106.69,35.09], [-106.87,33.93],
      [-107.28,33.12], [-106.57,31.82], [-104.92,30.58], [-104.4,29.57], [-103.26,29], [-102.34,29.86],
      [-101.55,29.81], [-100.66,29.07], [-100.3,28.33], [-99.51,27.55], [-99.17,26.56], [-98.28,26.11],
      [-97.15,25.96]
    ],
    // Mississippi
    [
      [-95.03,47.16], [-94.88,47.45], [-94.09,47.43], [-93.31,47.02], [-94.39,46.19], [-94.37,45.85], [-94.13,45.5],
      [-91.38,43.99], [-91.07,42.79], [-90.15,42.05], [-90.44,41.56], [-91.05,41.37], [-90.95,41.02], [-91.5,40.1],
      [-90.66,38.99], [-90.13,38.85], [-90.37,38.25], [-89.52,37.64], [-89.49,37.21], [-89.13,36.81],
      [-89.55,36.55], [-90.14,35.11], [-91.21,33.68], [-90.94,32.28], [-91.66,30.97], [-91.11,30.21],
      [-89.93,29.91], [-89.97,29.69], [-89.26,29.16]
    ],
    // Missouri
    [
      [-111.52,46.36], [-111.96,47.1], [-110.17,48.04], [-109.89,47.76], [-108.93,47.8], [-107.89,47.5],
      [-106.41,48.02], [-102.87,48.14], [-102.16,47.6], [-100.98,47.23], [-100.3,45.32], [-100.44,44.85],
      [-100.7,44.78], [-100.39,44.43], [-99.63,44.21], [-99.36,43.99], [-99.31,43.51], [-98.56,43.06],
      [-96.45,42.51], [-95.83,40.68], [-95.36,40.01], [-94.93,39.86], [-95.06,39.51], [-94.78,39.19],
      [-93.11,39.36], [-92.12,38.59], [-90.87,38.58], [-90.13,38.82]
    ],
    // Ohio
    [
      [-79.99,40.45], [-80.34,40.69], [-80.64,40.6], [-80.87,39.66], [-81.66,39.27], [-81.78,38.95], [-82.07,38.96],
      [-82.39,38.43], [-82.88,38.71], [-83.69,38.65], [-84.71,39.13], [-84.8,38.82], [-85.41,38.73], [-86.02,37.98],
      [-86.36,38.18], [-86.6,37.87], [-87.89,37.91], [-88.49,37.36], [-88.47,37.09], [-89.05,37.18], [-89.15,36.99]
    ],
    // Potomac
    [[-79.57,38.41], [-78.33,39.64], [-77.86,39.6], [-77.03,38.89]],
    // Seine
    [[4.71,47.58], [3.86,48.52], [2.82,48.41], [2.25,48.91], [0.44,49.47]],
    // Ebro
    [[-4.19,43.01], [-1.99,42.39], [-0.3,41.31], [0.26,41.4], [0.63,41.16], [0.55,40.8], [0.89,40.72]],
    // Danube
    [
      [8.22,48.05], [8.7,47.94], [12.03,49.03], [14.58,48.22], [16.21,48.38], [17.76,47.77], [19.1,47.78],
      [18.73,46.01], [19,45.4], [20.25,45.15], [20.73,44.69], [21.36,44.83], [22.09,44.54], [22.64,44.65],
      [22.49,44.44], [23.03,44.08], [22.92,43.83], [25.69,43.71], [28.02,44.34], [27.83,44.8], [28.01,45.36],
      [28.76,45.23]
    ],
    // Ural
    [
      [59.43,54.52], [59.09,54.09], [59.25,53.64], [59.02,53.46], [59.13,53.22], [58.9,52.81], [59.08,52.47],
      [58.63,51.7], [58.71,51.29], [58.18,51.07], [55.12,51.77], [51.4,51.15], [51.11,50.31], [51.95,49.21],
      [51.57,48.17], [51.93,47.2], [51.72,46.94]
    ],
    // Volga
    [
      [32.6,57.25], [32.73,56.94], [33.53,56.83], [33.96,56.57], [33.86,56.42], [34.67,56.21], [35.67,56.84],
      [37.15,56.75], [38.3,57.57], [38.41,58.29], [40.01,57.57], [40.84,57.8], [41.34,57.49], [43.18,57.33],
      [43.09,57.12], [43.43,56.67], [44.57,56.09], [46.49,56.34], [47.83,56.15], [49,55.69], [49.25,55.11],
      [48.46,54.26], [49.1,53.48], [50.11,53.4], [50.05,53.19], [48.52,53.1], [47.9,52.12], [46.37,51.75],
      [45.87,51.32], [46.04,50.93], [45.68,50.7], [45.84,50.46], [44.53,48.6], [45.86,48.35], [47.8,46.77],
      [48,46.37], [47.65,45.66]
    ],
    // Neva
    [[31.41,60.23], [30.8,59.81], [30.16,59.9]],
    // Don
    [
      [38.31,54.06], [39.11,53.45], [38.9,52.44], [39.13,52.02], [39.14,51.02], [39.78,50.95], [40.04,50.1],
      [40.5,50.12], [41.31,49.59], [42.73,49.58], [43.1,49.32], [43.55,49.51], [43.96,49.19], [42.83,47.84],
      [40.97,47.61], [39.29,47.11]
    ],
    // Kama
    [
      [53.69,58.21], [52.61,59.68], [52.98,59.96], [54.04,60.34], [55.15,60.2], [55.87,60.5], [56.68,59.56],
      [56.18,59.1], [56.09,58.57], [56.39,58.44], [56.32,58.08], [55.25,57.87], [55.46,57.33], [53.75,56.81],
      [54.18,56.19], [54.01,56.03], [52.71,55.97], [51.37,55.47], [49.25,55.11]
    ],
  ]);
  const ridges = M.streams(frame, [
    [[-125,59], [-121,55], [-116,51], [-114,47], [-111,44], [-106.5,40], [-106,36]], // Rocky Mountains
    [[-121.2,49], [-121.7,46], [-122,43], [-121.5,41]], // Cascade Range
    [[-120.9,39.8], [-119.6,37.6], [-118.5,35.7]], // Sierra Nevada
    [[8,60.5], [10,62.6], [13.6,65], [17,67.7], [20.4,69]], // Kjølen Mountains
    [[6.5,44.5], [7,46.1], [10,46.9], [14.5,47.4]], // Alps
    [[39.2,44.3], [43,43.2], [46,42.6], [48,41.5]], // Caucasus Mts.
    [[65.5,67.6], [62,65.5], [59.5,64.3], [59,61.5], [58.7,57.3], [57.5,52.7]], // Ural Mountains
  ]);
  const hills = M.streams(frame, [
    [[-85.5,34.4], [-81.8,36.7], [-78.2,40.8], [-74.4,42.5], [-70,46]], // Appalachian Mts.
    [[-1.1,43], [1.9,42.6]], // Pyrenees
    [[18.6,49.1], [21.5,49.3], [25.6,47.5], [25.9,45.7], [23.1,45.5]], // Carpathian Mountains
  ]);
  return { coast, lakes, rivers, ridges, hills };
}

// The lower strip follows movements inside a scene. These are borrowed from
// the text, at four independent scales. Only the city pins enter the fit.
function yard() {
  return group(
    shape([[0, 0], [275, 0], [275, 24], [129, 24], [129, 101], [0, 101]], "water", "#90b7bd", "wave"),
    shape(box(191, 30, 84, 64), "roof", "#836054", "diagonal"),
    shape(box(191, 110, 84, 16), "metal", "#bd9d66"),
    shape(box(168, 52, 22, 36), "interior", "#c5894e"),
    shape(box(237, 38, 29, 21), "interior", "#e8d5ac"),
    shape(box(215, 108, 31, 15), "metal", ink),
    shape(box(220, 110, 16, 11), "glass", "#7eb0bc"),
    line([[0, 135], [190, 135], [190, 97], [275, 97]], 1.7),
    line([[0, 141], [196, 141], [196, 129], [275, 129]], 1.7),
    times(22, i => line([[i * 8, 132], [i * 8, 144]], 1)),
    shape([[19, 37], [42, 33], [55, 39], [42, 45], [19, 41]], "metal", ink));
}

function map() {
  const frame = M.flat([-4, -4, 1408, 613], [-157, 14, 163, 80]);
  const natural = locations.polostan.Chicago[3];
  const locationsHere = { ...locations.polostan, ...locations["d-heavy-water"],
    Oslo: [10.74609, 59.91273, "GeoNames · CC BY 4.0", "https://www.geonames.org/3143244/oslo.html"],
    // Natural Earth v5.1.2, populated places. Odessa is the dataset label.
    Seattle: [-122.315322, 47.600423], Vladivostok: [131.910026, 43.130015],
    "Fort Wayne": [-85.129982, 41.080398], Kazan: [49.124399, 55.751888],
    Kyiv: [30.514682, 50.435313], Odesa: [30.708055, 46.491962],
    Bryansk: [34.429981, 53.259991], Zagreb: [15.999995, 45.800007],
  };
  const settlements = {}, anchors = {}, controls = [], credits = [];
  function pin(name, offset, major = false, key = name, minZoom = 1) {
    const [lon, lat, , credit] = locationsHere[key], at = frame.at(lon, lat);
    credits.push(credit || natural);
    anchors[name] = at;
    controls.push({ id: name, lon, lat, at });
    const port = ["Sausalito", "Seattle", "Odesa", "Vladivostok"].includes(name);
    settlements[name] = { at, offset, major, minZoom, kind: port ? "port" : "city" };
  }
  pin("Sausalito", [13, 22], true);
  pin("Seattle", [-41, -9]);
  pin("Vladivostok", [-14, -7], true);
  pin("Chicago", [-13, -9]);
  pin("Fort Wayne", [10, -11], false, "Fort Wayne", 1.6);
  pin("Washington", [14, 11]);
  pin("Oslo", [-38, 4]);
  pin("Petrograd", [-11, -11], false, "Leningrad");
  pin("Moscow", [-14, 5], true);
  pin("Magnitogorsk", [14, 10]);
  pin("Kazan", [8, -11]);
  pin("Bryansk", [10, 8], false, "Bryansk", 1.65);
  pin("Kyiv", [-12, 4]);
  pin("Odesa", [10, 11]);
  pin("Zagreb", [9, 15], false, "Zagreb", 1.65);
  pin("Paris", [12, -5]);
  pin("Barcelona", [9, 30]);
  const fit = fitProjection({ controls, kind: "equirectangular", barAtLatitude: 48, scale: { distance: 1000, units: "km" } });
  assert.ok(fit.maxResidual < .1 && !fit.inversions.length);
  // These three markers indicate broad areas only. Fort Sickles is a town
  // in the story, and the Norway summary supplies no second precise city.
  const estimates = {
    "Eastern Montana": frame.at(-105, 46.9), "North Dakota": frame.at(-100.3, 47.5),
    Norway: frame.at(11.4, 64),
  };
  const labels = {};
  const label = (text, x, y, size, kind = "chamber", angle) => { labels[text] = { at: [x, y], size, kind, angle }; };
  label("North America", 344, 244, 19, "polity");
  label("North Atlantic", 524, 293, 22, "sea", -21);
  label("Soviet Union", 1045, 171, 20, "polity");
  label("North Dakota", 248, 287, 12, "region");
  label("Siberia", 1142, 203, 18, "plain");
  label("Sea of Japan", 1249, 367, 14, "sea", -20);
  label("Bob crosses the Gate", 195, 597, 21);
  label("Aurora climbs No. 4", 532, 597, 21);
  label("Einar measures a case", 868, 597, 21);
  label("Owen borrows a name", 1205, 597, 21);
  label("Sausalito   ·   Oct 1933", 195, 642, 15, "polity");
  label("Magnitogorsk   ·   Dec 1933", 532, 642, 15, "polity");
  label("Oslo   ·   Mar 1940", 868, 642, 15, "polity");
  label("Kuntsevo   ·   1934", 1205, 642, 15, "polity");
  label("Dawn", 126, 757, 21, "warning");
  label("Bob", 264, 757, 20);
  label("A voice from home", 195, 912, 19);
  label("Industrial Lake", 420, 811, 14);
  label("Ore", 638, 814, 15);
  label("4 km of former steppe", 532, 912, 19);
  label("A second way out", 868, 912, 19);
  label("Neutron", 1205, 793, 22, "warning");
  label("The proposed byline", 1205, 912, 19);
  const scene = group(
    shape(box(27, sceneTop, 1346, 934 - sceneTop), "interior"),
    [0, 1].map(i => line([[39, 611 + i * 6], [1361, 611 + i * 6]], i ? .9 : 2.4)),
    [364, 700, 1036].map(x => line([[x, 630], [x, 919]], 1)),
    place(booth(0, 0), 195, 879, { scale: .72 }),
    place(furnace(0, 0), 532, 866, { scale: .76 }),
    place(yard(), 731, 733),
    place(column(0, 0), 1205, 866, { scale: .65 }));
  const visits = (id, rows) => rows.map(([key, place, label, locator, refs, note, event, item]) => ({
    id: id + "/" + key, place, label, locator, refs, note,
    links: [
      ...(event ? [{ label: "Place the scene in time", hash: "#bomb-light-timeline?event=" + event }] : []),
      ...(item ? [{ label: "Who knows the name?", hash: "#bomb-light-names?item=" + item }] : []),
    ],
  }));
  const route = (name, visits, tint, note) => ({ name, visits, stops: visits.map(v => v.place),
    major: true, tint, note, refs: unique(visits.flatMap(v => v.refs)) });
  const aurora = route("Dawn and Aurora", visits("aurora", [
    ["diner", "Sausalito", "Bob remembers", diner, [0],
      "In the diner between the rail terminal and the ferry, Bob recognizes the girl who tells him Dawn is dead. Her choice of Aurora brings back her father’s Russian pronunciation.", "diner", "avrora"],
    ["scaffold", "Magnitogorsk", "Snow on steel", snow, [0],
      "On the swaying scaffold of blast furnace No. 4, the snow feels like Montana. The works occupy four kilometres of former steppe between Industrial Lake on the west and the iron ore on the east.", "scaffold"],
    ["child", "Petrograd", "Her father’s choice", "Chapter 2 · 1920–23, names in the kommunalka", [1],
      "The child learns to hear a political allegiance in an ordinary word. Papa chooses the revolutionary ship’s name. The heading gives the same city’s later name, Leningrad.", "child", "father"],
    ["interview", "Magnitogorsk", "Two sets of papers", "Chapter 3 · Tishenko and the stenographer", [2],
      "An American interpreter with excellent Russian, or a Russian girl with suspicious English? Tishenko’s interview gives the Montana birth record and a second set of documents.", "interview", "papers"],
    ["market", "Seattle", "Among the fishermen", "Chapter 4 · 1924, the lodging by Pike Place", [2],
      "Dawn’s father calls their lodgings a workers’ settlement. His friends have a less flattering description. In chapter 21 the fish market comes back to Aurora as a tank of trapped crabs.", "market"],
    ["clinic", "Magnitogorsk", "A summons", "Chapter 5 · the walk from the American settlement to the clinic", [2],
      "Fizmatov explains his family’s names on the walk. An appointment that looks like an ordinary check on her health leads to confinement and an interview with Dr Stasova.", "clinic", "brothers"],
    ["freight", "Chicago", "The freight train", "Chapter 6 · June 1932, joining the veterans", [2],
      "Rail guards have ceased trying to keep veterans off the eastbound freights. Papa can answer questions about his service. He makes sure the other passengers in his group have their papers in order too.", "train"],
    ["junction", "Fort Wayne", "A day between trains", "Chapter 6 · the junction and the Hooverville", [2],
      "The men who live beside the tracks can identify a driver by his whistle. Their advice matters more here than a timetable. There will be another change before the capital.", "train"],
    ["camp", "Washington", "Beyond Camp Marks", "Chapter 6 · from the camp to Fort Myer and the polo match", [2],
      "Papa wants information from the cavalry post. Riding opens other doors. Ida recognizes Dawn’s hat, asks about life at the camp and finds room for her in a women’s game.", "camp"],
    ["questions", "Magnitogorsk", "Shpak asks why", "Chapter 7 · January 1934, the file on Silent Al", [2],
      "Shpak wants to know which girl he is dealing with. Aurora explains why a federal agent must believe Dawn dead. He turns to the time she spent in Chicago.", "shpak"],
    ["fair", "Chicago", "A second Chicago", "Chapters 8 and 12 · the fair, the shoe booth and Dick", [2, 3],
      "Visitors drawn to the fair give Dawn a reason to go too. She calls herself Glendive when the man from the shoe stall approaches. The job brings her back to the same X-ray machine.", "fair", "glendive"],
    ["ward", "North Dakota", "Papers in the bank", "Chapter 10 · August 1933, the Kidds’ infirmary and the jail", [2],
      "Ill on a westbound train, Dawn is taken off at Fort Sickles. Mrs Kidd finds two passports and the papers for a survivor’s allowance. While Dawn is in a cell the documents go into a bank vault.", "papers"],
    ["launch", "Chicago", "A falling balloon", "Chapters 14 and 16 · Navy Pier, then Soldier Field", [3],
      "The encounter with Silent Al on the pier makes the shared house unsafe. Later Dawn watches the balloon lose height over the stadium. She is on a train within a day.", "balloon"],
    ["dinner", "Magnitogorsk", "A question at dinner", "Chapter 17 · the hotel, the American flight and the Fizmatovs", [3],
      "Beria moves from asking about the American balloon to hearing the Fizmatovs explain why the neutron matters. Aurora has seen the stakes of a production race from the scaffold.", "dinner", "brothers"],
    ["jail", "North Dakota", "The escape behind the story", "Chapter 18 · September, courthouse, river and Kidd house", [3],
      "The bank raid draws attention away from Dawn. She rides out, climbs to the Kidds’ house and recovers the violin case. Against the story she imagines in print we see the ropes that let the gang get away.", "escape", "escape"],
    ["airstrip", "Magnitogorsk", "Before dawn", "Chapter 19 · the call at the hotel and the waiting aircraft", [3],
      "The knock at her door is an order to travel. Aurora’s first flight puts her in a cabin with both Beria and Shpak, the man who has just tortured her.", "flight"],
    ["fuel", "Kazan", "A refuelling stop", "Chapter 19 · the landing on frozen ground", [3],
      "The wheels wake Aurora. At Kazan the heated facilities surprise her as much as the flight. She starts to see how selectively the state distributes its comforts.", "flight"],
    ["stable", "Moscow", "Veronika looks up", "Chapter 19 · rural strip outside Moscow and the converted stable", [3],
      "The aircraft lands outside the city. Veronika recognizes the child from Petrograd. Beria wants more proof and orders Aurora to shoot Shpak. Her memory of Mrs Kidd supplies a second, delayed disclosure.", "stable"],
    ["parting", "Kyiv", "The end of an assignment", "Chapter 20 · the separation recalled in Beria’s office", [3],
      "Aurora and the Tribune correspondent part in Kyiv. What she saw of famine during the train journey sits uneasily beside Beria’s account of what the authorities are doing.", "parting", "svetlana"],
    ["task", "Moscow", "Another assignment", "Chapters 20–21 · the dossier, the Metropol and polo south of Moscow", [3, 4],
      "Aurora watches Owen at the balloon launch and sees him console the bereaved Fizmatovs. South of the city she plays as Katya. Their last exchange turns a planned seduction into a wager on who will read his letters.", "katya", "katya"],
  ]), red, "Read across the cuts between countries. The American story repeatedly breaks into Aurora’s interrogations. The last return to Fort Sickles explains her first words to Bob.");
  aurora.aliases = ["Dawn Rae Bjornberg", "Dawn Rae O’Faolain", "Aurora Maximovna Artemyeva", "Avrora", "Dawn Glendive", "Svetlana", "Katya"];
  const pacific = route("Two Pacific crossings", visits("pacific", [
    ["train", "Petrograd", "Leaving with Papa", "Chapters 2–3 · end of childhood and Tishenko’s account of the railway", [1, 2],
      "The girl who has been learning her way round the city leaves with her father. In the interview she confirms the Trans-Siberian journey. The transfer from Petrograd to the main line goes undescribed.", "rail"],
    ["east", "Vladivostok", "The freighter", "Chapter 3 · Aurora confirms Tishenko’s reconstruction", [2],
      "Vladivostok is the point of change from train to ship on the earlier trip. Her companion is her father. The far shore on this occasion is Washington State.", "rail"],
    ["land", "Seattle", "A Chicago train", "Chapter 4 · Pike Place, the ride through Everett and the halt on the plains", [2],
      "After a few weeks father and daughter take the Chicago train. Papa points out Everett on the way. A man in the car makes them switch to English before the train is brought to a sudden stop.", "market"],
    ["home", "Eastern Montana", "Life with Mama", "Chapters 3–5 · the reunion on the train and Aurora’s western years", [2],
      "Mama boards with her riders. The girl grows up among her relatives in eastern Montana and Wyoming. The regional marker represents that household’s range. The train stop has no fixed town here.", "riders"],
    ["out", "Sausalito", "The other direction", "Prologue · the ferry deck, after breakfast", [0],
      "In October 1933 Aurora proposes sailing by way of Yokohama to Vladivostok. Her offer to interpret would put Bob’s engineering experience to use on a project even larger than Gary.", "offer"],
    ["ashore", "Vladivostok", "With Overstreet", "Chapter 17 · Aurora dresses for dinner and recalls disembarking", [3],
      "A passing thought about bourgeois manners finally confirms that the two stepped off a ship here together. It leaves the Japanese call and the intermediate sea track unconfirmed.", "port"],
    ["siding", "Magnitogorsk", "The open platform", "Chapter 1 · view north from the furnace, the passenger siding", [0],
      "Aurora remembers getting off the train with the American party at a bare siding. On the scaffold she can now place that arrival in relation to the camps and works to the south.", "scaffold"],
  ]), "#70461e", "Follow family history in time order. The older voyage ends in Seattle. The second brings Bob and Aurora back to the Soviet Far East. The map breaks at the Pacific edges.");
  const dispatch = route("Scott Gronsky’s report", visits("gronsky", [
    ["interpreter", "Moscow", "A translator arrives", "Chapter 20 · Gronsky’s handwritten instructions and the flat", [3],
      "Aurora dresses for the job as Svetlana. Scott’s excursion is going to put her duties to her employer and her duties to the authorities in conflict.", "cover", "svetlana"],
    ["map", "Bryansk", "The schedule fails", "Chapter 20 · about an hour beyond Bryansk", [3],
      "Southwest of Moscow the map promises many ways forward. Trains that look like good connections on paper prove impossible to take. Thinly occupied carriages make a tail conspicuous.", "platform"],
    ["kiev", "Kyiv", "After the wreck", "Chapter 20 · the farmhouse, the freight cars and the parting in Kyiv", [3],
      "A derailment frees the pair to walk out to a farmhouse. Inside they find a dead family. Back at the railway they see the passengers in the freight cars. The text names Kyiv where the two part company.", "parting"],
    ["port", "Odesa", "His way out", "Chapter 20 · Aurora recalls Scott’s route after Kyiv", [3],
      "Gronsky goes home by way of Odesa. Aurora’s account of his departure establishes the port without identifying the ship, its itinerary or his next port of call.", "copy"],
    ["filing", "Zagreb", "The origin on the file", "Chapter 20 · Beria checks the document", [3],
      "Beria gives Zagreb as the place from which the story was filed. The reader follows the copy here. No corresponding leg for Aurora or direct passenger connection follows.", "copy"],
    ["desk", "Chicago", "A paper with a friend", "Chapter 20 · Zhirkin asks about publication in the Tribune", [3],
      "Beria says a contact in the paper will keep the report out of print. Scott has got the story past his watchers only to encounter an obstacle at the far end.", "copy"],
  ]), "#624485", "Track a reporter with his interpreter as far as Kyiv. The last two stops belong to the transmission and suppression of a story.");
  // A line across the middle of the map would imply an Atlantic crossing
  // where the novel explicitly names the Pacific. End at the two coasts.
  const passages = [
    cut("Sausalito", "Magnitogorsk", "Chapter 1 jumps eleven weeks. The bridge engineer turns up again in a memory of Vladivostok in chapter 17."),
    cut("Magnitogorsk", "Petrograd", "Chapter 2 turns to childhood."),
    cut("Petrograd", "Magnitogorsk", "Chapter 3 resumes the questioning in 1934."),
    cut("Magnitogorsk", "Seattle", "The file on Papa prompts the return to 1924."),
    cut("Seattle", "Magnitogorsk", "Chapter 5 breaks off the reunion on the train."),
    cut("Magnitogorsk", "Chicago", "The interviews give way to Chicago memories from two different years."),
    cut("Washington", "Magnitogorsk", "The flight from Washington gives way to Shpak’s questions."),
    cut("Chicago", "North Dakota", "Chapter 10 shows the interrupted journey. Chapter 16 goes back to what made Dawn board that train."),
    cut("North Dakota", "Chicago", "July at the fair comes before the August emergency."),
    cut("Chicago", "Magnitogorsk", "The chapter 17 dinner follows the American launch on the page."),
    cut("Magnitogorsk", "North Dakota", "Chapter 18 looks back to the courthouse."),
    cut("North Dakota", "Magnitogorsk", "The story skips over the prologue meeting and returns to Beria’s party."),
    cut("Moscow", "Kyiv", "Chapter 20 gives several changes and a delay on the way across Ukraine. The reporter’s route adds the known junction."),
    cut("Kyiv", "Moscow", "After the parting the account resumes in Beria’s office."),
    cut("Petrograd", "Vladivostok", "Tishenko names the Trans-Siberian. Aurora confirms the journey without listing the intermediate stops."),
    cut("Vladivostok", "Seattle", "Father and daughter cross the Pacific by freighter. The ocean lies beyond the edges here."),
    cut("Seattle", "Eastern Montana", "The train goes by Everett. The reunion on the plains has no station name. The marker covers the following years."),
    cut("Eastern Montana", "Sausalito", "Years intervene. Even Bob cannot tell which train brought her to the bay."),
    cut("Sausalito", "Vladivostok", "The proposed route includes Yokohama. The later recollection confirms the landing with Bob, leaving the port of embarkation and intervening calls open."),
    cut("Vladivostok", "Magnitogorsk", "The scaffold memory locates the party at the other end of the railway journey."),
    cut("Bryansk", "Kyiv", "The couple improvise their connections. The derailment and the farmhouse have no town name."),
    cut("Kyiv", "Odesa", "Aurora reports the port of departure. She has left Scott in Kyiv."),
    cut("Odesa", "Zagreb", "A place of filing follows a port in the account. The connecting stages are unknown."),
    cut("Zagreb", "Chicago", "A dispatch goes to an editor. Beria says it will never appear."),
    cut("Oslo", "Moscow", "From Einar’s prologue, Part One steps back six years to Owen."),
    cut("Moscow", "Barcelona", "Kirkus places the polo meeting and the search in Australia before the reunion in Spain."),
    cut("Barcelona", "Paris", "Kirkus places the meeting in Paris after Spain without describing the intervening travel."),
    cut("Paris", "Oslo", "Stephenson locates Allier in Oslo in March. The Paris meeting gives no route for Owen or Aurora to get there."),
    cut("Oslo", "Norway", "The evacuation precedes the invasion. The publisher also gives a later setting somewhere in occupied Norway."),
  ];
  function leg(from, to, mode, via) {
    passages.push({ from, to, directed: true, mode, via });
    return via;
  }
  const toJunction = leg("Chicago", "Fort Wayne", "land", [[304, 339], [309, 340]]);
  const toCapital = leg("Fort Wayne", "Washington", "land", [[326, 341], [330, 345], [341, 348]]);
  leg("Magnitogorsk", "Kazan", "air", [[931, 248], [915, 244]]);
  leg("Kazan", "Moscow", "air", [[888, 242], [868, 242]]);
  const toBryansk = leg("Moscow", "Bryansk", "land", [[848, 253], [842, 256]]);
  const land = terrain(frame);
  land.roads = [
    { name: "Veterans’ freights · schematic", kind: "rail",
      points: [anchors.Chicago, ...toJunction, anchors["Fort Wayne"], ...toCapital, anchors.Washington] },
    { name: "Southwest from Moscow", kind: "rail", points: [anchors.Moscow, ...toBryansk, anchors.Bryansk] },
  ];
  const dispatches = route("Einar, then Owen", visits("dispatches", [
    ["oslo", "Oslo", "Einar’s puzzle", oslo, [0],
      "The prologue puts Einar in Oslo before the invasion. His customers want cases that hold less water than he expects from its weight. The reason arrives in French, German and finally the Swede’s explanation.", "oslo"],
    ["moscow", "Moscow", "A winter posting", hangar, [0],
      "Owen is posted to Moscow. At Kuntsevo, fifteen kilometres west in Part One, he thinks of signing himself Neutron. The balloon chase then takes him into Moscow with a map he cannot reconcile with the streets.", "neutron", "neutron"],
    ["reunion", "Barcelona", "Reunion in Spain", "People’s Olympiad · Roske’s interview note and Kirkus on the reunion", [1, 4],
      "The Australian search for Suffolk intervenes. Owen comes to cover the People’s Olympiad. War breaks out on its eve. Kirkus places his reunion with Aurora here.", "reunion"],
    ["earl", "Paris", "The earl again", "After Spain · Kirkus on the Paris meeting", [1],
      "The earl Owen went looking for in Australia is now a contact for both of them. In Paris the search shifts from one man to a supply the French and British want to secure.", "paris"],
    ["water", "Oslo", "A company’s entire stock", "March 1940 · Core Memory 94, 19:35–20:40, and Douglas Kemp on Allier", [2, 5],
      "Stephenson places Jacques Allier in Oslo in March. The stock leaves before the invasion. Kemp connects Owen and Aurora with the mission. Neither account identifies the people at Einar’s door.", "allier", "marriage"],
    ["occupied", "Norway", "After the invasion", "Publisher’s description · occupied Norway", [3],
      "The later setting in Norway belongs to the occupation. Its precise location and the intervening travel remain open. The area marker stands for the country as a whole.", "occupation"],
  ]), teal, "Start at the shipyard and return to 1934. The reports of the later meetings provide no direct Australian or European itinerary.");
  // The small drawings have their own keys. At closer scales the names on
  // the paths supply the intermediate changes of place within each panel.
  function detail(id, name, tint, note, source, loc, rows) {
    const stops = rows.map(([key, title, x, y, label, scene, description, event, item, mode, zoom, offset], i) => {
      const at = [x, y];
      anchors[title] = at;
      settlements[title] = { at, kind: "landmark", minZoom: zoom || 1.85, offset: offset || [6, i % 2 ? 14 : -8] };
      if (i) {
        const [, from, u, v] = rows[i - 1];
        const dx = x - u, dy = y - v;
        const via = title === "Model hut" ? [1210, 887] : [Math.round(u + dx * .5 - dy * .07), Math.round(v + dy * .5 + dx * .07)];
        leg(from, title, mode || "land", [via]);
        sceneLines.push(line([[u, v], via, at], 1, "wall"));
      }
      return [key, title, label, loc + " · " + scene, [source], description, event, item];
    });
    return route(name, visits(id, stops), tint, note);
  }
  const sceneLines = [];
  const gate = detail("gate", "Bob’s workboat", ink,
    "A bridge pass gets Bob aboard the workboat going north. To travel together afterwards the pair take the ordinary ferry.", 0, "Prologue · The Golden Gate", [
    ["curve", "Lombard Street", 61, 684, "The view opens", "walking down the curve",
      "Bob sees how fast a depot has grown up by the old fort. He disapproves of the people running the country and still feels a thrill at the scale of the work.", "crossing", null, null, 1],
    ["ramp", "Barge ramp", 94, 706, "A pass for the Gate", "beyond the hospital and airfield",
      "Lorry traffic has broken up the paving. Dirt tracks fan out at the ramp. Bob can board a small craft here without waiting for a ferry."],
    ["divers", "South tower", 129, 713, "Waiting for slack water", "first halt just off the point",
      "The first workers to get off are mostly divers. The south foundation still has to be cut out underwater.", "crossing", null, "sea"],
    ["rivets", "North tower", 166, 687, "High steel", "the riveters disembark",
      "The north tower has already risen above its footing. Bob can hear the pneumatic guns from water level. The two halves of the bridge are at very different stages.", "crossing", null, "sea", 1, [6, -9]],
    ["forms", "Anchorage", 210, 702, "Another pour", "last workboat stop",
      "Bob waits while carpenters go up the stairs to move their forms. The concrete here will hold the pull of the cables.", null, null, "sea"],
    ["head", "Marin guns", 247, 679, "Past the batteries", "the path down to Sausalito",
      "He skirts the work by the shore, climbs past the gun emplacements and walks through army housing before he can descend into town."],
    ["meal", "Diner", 282, 706, "A late recognition", "the opposite bench",
      "Dawn’s bearing has changed enough to delay recognition almost to the table. A stranger sitting down nearby makes Bob change the subject to the bridge.", "diner", "dawn"],
    ["deck", "Ferry", 322, 684, "A cell in the fog", "Alcatraz ahead",
      "Now they can talk freely. Bob recognizes part of his own design on a barge going to Alameda. Aurora turns his pleasure in the work into a proposal about a Soviet mill.", "offer", null, "sea", 1, [-10, -8]],
  ]);
  const shift = detail("brigade", "The night brigade", red,
    "From a warm room to the exposed duct and back to a meal. Shaimat’s rescue and the loss of another worker give Aurora reason to refuse her bread.", 0, snow, [
    ["muster", "Warming shed", 389, 683, "Two in the morning", "the men recall Aurora joining them",
      "The men initially object to having a girl in the brigade. By the time they are on the furnace she can turn their leader’s military rhetoric into encouragement.", "scaffold", null, null, 1],
    ["scaffold", "Scaffold", 431, 711, "A dangerous view", "ice underfoot",
      "Steam freezes on the structure. Fizmatov’s calculation of the load it will take is little comfort to the climbers."],
    ["ladder", "Ladder", 469, 695, "A broken hammer", "Griaznov comes down",
      "Griaznov has metal in his eye. Tishenko questions what the hammer struck, as if a break in the tool might be evidence of sabotage."],
    ["ice", "Conveyor", 503, 681, "Through the ice", "Shaimat’s stone",
      "Fizmatov offers an explanation for the fracture. Shaimat passes the others with a rock that gets them through the blocked passage.", "scaffold", null, null, 1, [6, -8]],
    ["front", "Open duct", 556, 699, "The end of the shift", "the welder at the unfinished end",
      "The man they have come to relieve has frozen to death. Shaimat saves himself from a fall by catching the power cable.", "welder"],
    ["base", "Foot of No. 4", 603, 715, "After the fall", "Aurora looks back at the furnace",
      "Aurora, Shaimat and Fizmatov spend half an hour at the foundation recovering the man’s remains. The story gives that work to us only when she is sitting down to eat.", "welder"],
    ["bread", "Dining Room 30", 662, 684, "Fifty grams", "Shaimat and the bread ration",
      "Shaimat wonders why she eats here when her card could get her a better meal. His compliment on her Russian draws the answer that opens the Petrograd story.", "child", null, null, 1, [-12, -8]],
  ]);
  const worker = detail("einar", "Einar’s working day", "#674494",
    "The journey to work is a daily habit. The commission that comes to his shed today depends on the skill he learned when welding was new.", 0, oslo, [
    ["home", "Island", 735, 681, "Coffee before rowing", "morning routine",
      "The widower’s children would support him if he retired. He still sets out across the water to the job around which he has organized his life.", "island", null, null, 1],
    ["quay", "Waterfront", 791, 706, "A changing shore", "the crossing from home",
      "Expansion of Akers Mekaniske Verksted has forced Einar to move his own shed repeatedly. The shoreline where he lands now carries railway tracks.", "island", null, "sea"],
    ["tracks", "Railway", 842, 685, "Over the rails", "last climb from the water",
      "He crosses the railway on foot. The spur that reaches the property makes jobs possible on parts too heavy to handle in an ordinary workshop."],
    ["shop", "Shed", 892, 703, "A telephone call", "the Swede’s inquiry",
      "The caller asks if anyone is there with Einar. His visitors want both privacy and an older craftsman who understands how his materials were made.", "call", null, null, 1],
    ["office", "Office", 934, 677, "Two attitudes to dust", "picking a way through the stacks",
      "The Swede is fascinated by the collection of tools. The Frenchman is too conscious of abrasive dust on every surface even to take a seat."],
    ["table", "Table", 975, 690, "An error in volume", "the calculation on the welding table",
      "Back at the entrance the Swede opens the luggage. Einar works out his estimate on the steel table. A correction from his customer forces him to ask what sort of water the cases must hold.", "oslo", null, null, 1, [6, -8]],
  ]);
  const watchers = detail("watch", "The unnamed visitors", "#936332",
    "While two men discuss the order inside, the younger passengers study the perimeter. Their separate stations appear here as successive observations by Einar.", 0, oslo, [
    ["road", "Blind street", 751, 854, "One way in", "the Peugeot arrives",
      "A street ending at the property brings the party into view. The driver has three pieces of luggage to unload. One seems much harder to handle than the others.", "peugeot"],
    ["yard", "Gravel", 810, 846, "Five people", "the boots and the luggage",
      "The woman steps out unaided on the wet ground. Einar takes her for a local until he hears how little of the language she knows.", "peugeot"],
    ["alley", "Side alley", 921, 850, "A second street", "turning the car toward the back",
      "The younger pair find the narrow access beside the shed and have the driver move the car into it. The engine stays on.", "guard"],
    ["gate", "Front gate", 870, 805, "A hand in a pocket", "the man watching the street",
      "The man takes up a position at the entrance. Einar can watch him from the table because the big door is up.", "guard"],
  ]);
  const fieldTrip = detail("hangar", "Owen escapes his escort", teal,
    "A particle joke becomes a practical experiment. For a few moments the correspondent really does slip through his entourage.", 0, hangar, [
    ["door", "Door on bricks", 1062, 681, "A borrowed bench", "between compressor and Red Corner",
      "Proton and Elektron have made a table of a door. Asking about their names leads Owen to wonder what he could do with the name of another particle.", "lessons", "brothers", null, 1],
    ["glass", "Glass pane", 1093, 710, "A diamond at work", "the Academician’s ring",
      "The Academician scores a salvaged sheet of glass. The work will make sense to Owen only when he sees the improvised chamber."],
    ["traffic", "Welder", 1128, 689, "Out of formation", "the moving welding machine",
      "Owen cuts ahead of a piece of heavy equipment which comes between him and the officials. An unguarded path to the gondola opens.", "neutron", "owen"],
    ["sphere", "Gondola", 1163, 675, "Three particles", "down the ladder to Proton",
      "He and Proton are inside the sphere. Elektron is moving past the window. By pointing to all three Owen gives his proposed byline a use in conversation.", "atom", "atom", null, 1, [6, -8]],
    ["return", "Red Corner", 1198, 706, "Back with the press", "arrival of the journalists",
      "The press mob interrupts the brief encounter. Back at the Red Corner Owen has to compete with another journalist for a view of the experiment.", "chamber"],
    ["vapor", "Cloud chamber", 1232, 686, "A line in vapour", "the invitation to step forward",
      "There is little to see until the Academician brings out a sample. Elektron helps Owen understand why a visible track can outlast what made it.", "chamber"],
    ["airfield", "Grandstand", 1265, 711, "A seat in the cold", "the launch on the snow",
      "The escort moves outside and the press can watch the inflation. Owen manages an excursion to the car for felt boots. The launch comes with remarkably little ceremony.", "ascent"],
    ["lift", "Cavalry car", 1325, 683, "The offer reversed", "looking for Elektron after the launch",
      "Owen means to offer Elektron a lift but discovers that the cavalry has already taken him in. It is Owen who gets the extra seat beside the physicist and Captain Zhukov.", "convoy", "lek", null, 1, [-11, -8]],
  ]);
  // The man and woman watch simultaneously. A break keeps the man's station
  // from becoming a walk across the yard by either member of the pair.
  watchers.visits.push(...visits("watch", [
    ["inlet", "Inlet", "The passing launch", oslo + " · the woman and her bag", [0],
      "As a small boat crosses the mouth of the inlet, the woman’s hand moves to the opening of her bag. Both watchers relax when it goes by. Einar gives neither of them a name.", "guard"],
  ]));
  watchers.stops.push("Inlet");
  anchors.Inlet = [827, 765];
  settlements.Inlet = { at: anchors.Inlet, offset: [-32, -5], kind: "landmark" };
  passages.push(cut("Front gate", "Inlet", "Einar shifts his gaze between two people at separate posts."));
  const palace = detail("detour", "The missing palace", "#925128",
    "Owen’s map shows a completed building. The diversion from the pursuit column lets him test that printed promise on foot.", 0, "Part One · the Moscow diversion", [
    ["road", "Cavalry car", 1325, 683, "A different company", "on the eastward drive",
      "The journalist now has two new travelling companions. Elektron offers his short name, Lek. Zhukov, a cavalry officer, is studying the ground outside.", "convoy", "lek", null, 1, [-11, -8]],
    ["map", "Outskirts", 1312, 732, "A dangerous gift", "the Intourist map",
      "The government has supplied the map but Zhukov’s reaction makes Owen wonder whether he should have unfolded it. He moves it onto Lek’s lap so that all three can follow it.", "map"],
    ["corner", "Side street", 1328, 782, "The followers catch up", "the colonel and Zhukov",
      "A question about a missing building has prompted Zhukov to leave the convoy. The car carrying Owen’s handlers catches up. The colonel takes charge of the impromptu tour.", "map", null, null, 1.9, [-56, -5]],
    ["entry", "Barrier", 1320, 880, "The road opens", "the raised turnpike",
      "Armed men challenge the party before a woman lifts the barrier. The wait for permission to get out of the cars is so long that Lek falls asleep."],
    ["model", "Model hut", 1090, 881, "A very high ceiling", "Svetlana translates the dimensions",
      "A large model with an even taller ambition fills the hut. The interpreter explains the scale of Lenin’s finger. A piece of steel to be used for the project goes round.", "model"],
    ["rubble", "Rubble", 1082, 786, "An older building", "the track over frozen mud",
      "Walking ahead of their host, Owen recognizes broken architectural forms and the face of a saint. Lek confirms what used to stand here.", "pit"],
    ["bank", "River pit", 1096, 739, "Ice instead of an auditorium", "the brink of the excavation",
      "The enormous round hole is full of frozen water almost level with the river. The paper map and the model have both got well ahead of construction.", "pit", null, null, 1, [6, 4]],
  ]);
  return {
    name: "Names in the news", anchors, scene: group(scene, sceneLines), land,
    sources: [...sources.filter((s, i) => ![5, 8].includes(i)), ...unique(credits),
      "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/",
      "https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
      "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/"],
    note: "Follow the chapter cuts or choose a crossing. The two Pacific voyages run off opposite edges. The rail lines and the flight via Kazan join known stops schematically. Modern Natural Earth coasts, waters and city points give orientation. Range axes are approximate. Sausalito and Oslo use GeoNames under CC BY 4.0. The four enlargements below follow the text in scene order, each at its own scale. Zoom in for the intermediate stops. The first two drawings pair the route with a view of the meeting or the works. The last pairs Owen’s field visit with his imagined dispatch.",
    geography: { chart: "land", climate: "none", survey: true, cartouche: [207, 79], compass: [526, 443],
      scale: { ...fit.scale, label: "1000 km at 48° N" } },
    places: { settlements, estimates, titles: labels, regions: {
      "Dawn in America": [46, 240, 365, 192], "Aurora in Russia": [743, 131, 600, 250],
      "Owen in Europe": [631, 130, 335, 262], "Names and places": [42, 620, 1316, 306],
      "Bridge and ferry": [27, 564, 337, 370], "No. 4": [364, 564, 336, 370],
      "Oslo waterfront": [700, 564, 336, 370], "The balloon chase": [1036, 564, 337, 370],
    } },
    passages,
    books: both([
      "The US preview and the 2026 Russian translation overlap in Petrograd. Later chapters follow the translation. North Dakota stands for the state in the Fort Sickles chapters. The Moscow pin covers the city and nearby scenes, including the country strip and the polo ground to the south.",
      "The OverDrive excerpt reaches the palace excavation. Later meetings follow Kirkus, the interviews and the Historical Novel Society. The publisher also mentions London without dating that setting. The order of the last journeys and the epilogue remain open here.",
    ], [[aurora, pacific, gate, shift, dispatch], [dispatches, worker, watchers, fieldTrip, palace]],
    [[...sources.slice(0, 4), sources[11]], [sources[4], sources[6], sources[7], sources[10], sources[9], sources[12]]]),
  };
}

for (const [id, draw] of [[companion, map], [companion + "-timeline", timeline], [companion + "-names", names]]) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) continue;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = draw();
  const { spec } = writeSheet(dir, { id, companion, title: "Bomb Light", author: "Neal Stephenson",
    category: "Science fiction", preview: [0, 0, 1400, 960], ...sheet,
    // The drawing kit checks URLs. The engine also accepts edition locators
    // directly on geography, in the same indexed order as the evidence below.
    sources: (sheet.sources || sources).filter(s => s.startsWith("https://")),
    geography: { sources: sheet.sources || sources, ...sheet.geography } });
  const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
  if (anchors) {
    // Give the kit points for its collision test, then bind the city pins and
    // the freight line to the same named anchors for later revisions.
    writeJSON(spec, { ...read(spec), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    writeJSON(path.join(dir, "places.json"), sheet.places);
    const file = path.join(dir, "geography.json"), g = read(file);
    const cities = new Map(Object.entries(anchors).map(([k, xy]) => [xy.join(), k]));
    for (const l of g.lines) l.points = l.points.map(p => cities.get(p.join()) || p);
    writeJSON(file, g);
  }
  const { bytes } = weigh(spec), limit = plateLimit({ geography: read(path.join(dir, "geography.json")) });
  assert.ok(bytes < limit, id);
  console.log(id, bytes, "of", limit);
}


function timeline() {
  // Horizontal units count selected scenes. The vertical steps are ordered
  // bands, so an undated encounter never acquires a day or a travel time.
  const events = [], tracks = [
    { id: "life", label: "Dawn", sublabel: "Family and travel", tint: red },
    { id: "story", label: "Aurora", sublabel: "What she tells", tint: "#80501f" },
    { id: "owen", label: "Owen", sublabel: "Reporting", tint: teal },
    { id: "water", label: "Norway", sublabel: "Einar and the mission", tint: "#5c4681" },
  ];
  const eras = [], segments = [], ticks = [];
  function volume(book, id, dates, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    segments.push({ id, t0, t1, weight: rows.length, mode: "linear", breakAfter: !book });
    eras.push({ id, label: titles[book], dates, t0, t1, segment: id });
    rows.forEach(([key, name, date, t, track, locator, refs, note, tick, role, kind]) => {
      const order = events.length + .5;
      events.push({ id: key, name, t, date, track, segment: "years", order, orderSegment: id,
        readingOrder: events.length + 1, kind: kind || "milestone", narrativeRole: role || "main",
        major: true, books: [titles[book]], locator, refs, note });
      if (tick) ticks.push({ t: order, label: tick, major: true, segment: id });
    });
  }
  volume(0, "dawn", "October 1933 to March 1934, with earlier returns", [
    ["crossing", "Workboat", "October 1933", 9, "life", "Prologue · the two towers and the anchorage", [0],
      "Bob can use a boat reserved for bridge workers. He waits for the carpenters to disembark and skirts the concrete works on his way to meet the girl who sent the telegram.", null, "prologue"],
    ["diner", "Bob knows her", "October 1933", 9, "story", diner, [0],
      "The woman opposite Bob says Dawn is dead. He recalls a North Dakota newspaper story. When she falters over Aurora, he supplies the sound of her father’s Avrora.", "Diner", "prologue", "discovery"],
    ["offer", "The offer", "October 1933", 9, "story", "Prologue · the ferry and the steel on the barge", [0],
      "Aurora asks about working on an even bigger project in the Soviet Union. She offers to interpret for Bob and proposes travelling by way of Yokohama and Vladivostok.", null, "prologue"],
    ["scaffold", "Snow on steel", "Christmas Eve 1933", 11, "life", snow, [0],
      "The heading jumps eleven weeks. The dry snow feels like Montana, but the scaffold moves under Aurora’s feet. She can see the railway siding where she got off the train."],
    ["welder", "The frozen man", "Christmas Eve 1933", 11, "life", "Chapter 1 · unfinished duct and Dining Room 30", [0],
      "The previous shift’s welder has died. Shaimat nearly follows him over the edge. At the meal afterwards he worries about Aurora and asks how she came to speak Russian so well."],
    ["child", "Named Aurora", "1920–23", 1, "life", "Chapter 2 · Petrograd, the ship and the word for dawn", [1],
      "Papa chooses a name that suggests both the sunrise and a ship associated with the Revolution. Other adults hear in it a declaration about the kind of child he means to raise.", "Ch. 2", "flashback"],
    ["school", "Grisha’s car", "Petrograd, 1920–23", 1, "life", "Chapter 2 · the puddle, the streetcar and Veronika’s warning", [1],
      "Grisha helps the child home after a driver nearly runs her down. Veronika sees another danger in trusting a stranger. Papa and Grisha arrange a regular ride to school.", null, "flashback"],
    ["interview", "Two files", "January 1934", 12, "story", "Chapter 3 · Tishenko checks the Special Department record", [2],
      "The interpreter supplies her birth name, Dawn Rae Bjornberg. Tishenko confronts the possibility of two legal identities. She tells him the American one perished at Fort Sickles."],
    ["rail", "Freighter", "Before Seattle, 1924", 2, "story", "Chapter 3 · Tishenko reconstructs the journey with Papa", [2],
      "He names the Trans-Siberian Railway and the freighter from Vladivostok. Aurora confirms both. This is the eastbound journey of her childhood.", null, "flashback"],
    ["market", "Pike Place", "Seattle, 1924", 2, "life", "Chapter 4 · the lodging by the market and the Chicago train", [2],
      "After several weeks in Seattle, father and child board a train for Chicago. A stranger keeps watch as Papa goes to the end of the car.", "Ch. 4", "flashback"],
    ["riders", "Mama boards", "1924", 2, "life", "Chapter 4 · the stopped train and the riders outside", [2],
      "Four riders and two extra saddled horses stand outside. The girl’s shout of recognition assures the passengers the woman coming for her is her mother.", null, "flashback", "revelation"],
    ["clinic", "Dr Stasova", "January 1934", 12, "story", "Chapter 5 · the appointment, the ambulance and the ward", [2],
      "A summons takes Aurora away from her work. On the way Fizmatov explains his sons’ names. In the ward Stasova wants to know about the marks left by injections."],
    ["train", "Freight east", "June 1932", 3, "life", "Chapter 6 · from Chicago to the wait at Fort Wayne", [2],
      "Dawn’s father travels among fellow veterans. On the rear platform she imagines telling him that Jim O’Faolain was her father. She keeps the thought to herself. At Fort Wayne the group takes in men ejected by the marchers as radicals.", "Ch. 6", "flashback"],
    ["camp", "Polo invitation", "Washington, 1932", 3, "life", "Chapter 6 · Camp Marks, Fort Myer and Ida’s invitation", [2],
      "Dawn goes to the cavalry post for her father. Billy later takes her to polo. Ida recognizes her from Camp Marks and needs another player for the women’s side.", null, "flashback"],
    ["case", "Violin case", "Summer 1932", 4, "life", "Chapter 6 · the Springfield barn with Silent Al", [2],
      "The girl who has been going to the Library of Congress is also helping her father acquire weapons. Silent Al is with her when parts of a Thompson go into the case.", null, "flashback"],
    ["glassford", "Red banner", "Washington, summer 1932", 4, "life", "Chapter 6 · the gas at Camp Glassford and the top floor", [2],
      "The banner in a broken window guides Dawn to the room where her father lies dead. She wraps him in it, takes up the violin case and sets out to find a westbound freight.", null, "flashback"],
    ["shpak", "Shpak asks", "January 1934", 12, "story", "Chapter 7 · Silent Al and the problem of closing Dawn’s file", [2],
      "Aurora tells Shpak why the federal agent must believe that Dawn died. His next question about Chicago opens the story of a balloon launch and her work at the fair.", "Ch. 7", "main", "revelation"],
    ["fair", "Glendive", "June 1933", 5, "life", "Chapter 8 · the communal house and the Century of Progress", [2],
      "A visit to the fair with German newcomers leads to a job advertising a shoe stall. She introduces herself as Dawn Glendive. The business uses X-rays to show customers the fit.", "Fair", "flashback"],
    ["rays", "A hypothesis", "February 1934", 13, "story", "Chapter 9 · Fizmatov’s questions about X-rays", [2],
      "Fizmatov asks about exposure at the stall. He offers Aurora a possible explanation for what happened to her pregnancy. The question changes how Shpak reads the medical testimony."],
    ["papers", "The vault", "August 1933", 7, "life", "Chapter 10 · Fort Sickles, Mrs Kidd’s search of the suitcase", [2],
      "After the loss of the pregnancy and a dangerous operation, Dawn is taken to jail. The Kidds want control of her allowance. Both passports and the papers supporting her claim have gone to the bank.", "Ch. 10", "flashback"],
    ["river", "The winch", "February 1934", 13, "story", "Chapter 11 · on the ice of the Ural", [3],
      "Shpak sits on a rug while his assistants bind Aurora to a metal frame. He insists his superiors will never credit a favourable report unless he uses coercion."],
    ["dick", "Dick’s notes", "July 1933", 6, "life", "Chapter 12 · the lecture, the notebook and the mercury lamp", [3],
      "A notebook and the blue light of a lamp give Dick a way of talking to Dawn. He would have liked to hear more equations in Bohr’s public talk. She hears about physics through his courtship.", null, "flashback"],
    ["probe", "A secret?", "February 1934", 13, "story", "Chapter 13 · repeated immersion and the question about stratospheric flight", [3],
      "Shpak wants a name. Who told her the Soviet Union cared so much about balloons? Her American memory of a public spectacle now counts against her."],
    ["pier", "Navy Pier", "July 1933", 6, "life", "Chapter 14 · the shoe stall and Balbo’s arrival", [3],
      "Dick examines the machine in the shoe stall. Later the crowd watching the Italian seaplanes presses in around them. Dawn recognizes Silent Al and reckons that he has seen only her back.", null, "flashback"],
    ["release", "Beria steps in", "February 1934", 13, "story", "Chapter 15 · the change of interrogator and the dinner summons", [3],
      "The man who has been watching now occupies Shpak’s seat. He orders Aurora released from the frame because they will be late for dinner.", "Ch. 15"],
    ["balloon", "Soldier Field", "Late summer 1933", 7, "life", "Chapter 16 · the launch and the valve failure", [3],
      "The balloon goes up and begins to sink again. As Dawn considers where she could go for help with her pregnancy, the crowd wants her to translate the announcement. Within a day she is travelling west.", "Ch. 16", "flashback"],
    ["port", "Vladivostok", "After the ferry, 1933", 10, "story", "Chapter 17 · Aurora’s recollection as she considers manners at dinner", [3],
      "An aside about what counts as bourgeois confirms that Aurora came ashore with the engineer. We have waited until the dinner to learn what became of her offer on the ferry.", null, "flashback", "revelation"],
    ["dinner", "Beria asks", "February 1934", 14, "story", "Chapter 17 · the American launch and the Fizmatovs at dinner", [3],
      "Beria asks for an eyewitness account of Chicago. Proton is to fly. Elektron and his father try to convey how much the discovery of the neutron has changed the questions they can ask."],
    ["escape", "A death staged", "September 1933", 8, "life", "Chapter 18 · the raid, the ride to the Kidd house and the fire", [3],
      "Reggie’s gang strikes while Dawn is in court. She rides Posey to the river and recovers the violin case. The account she imagines in the papers conceals a way down the cliff and a crossing to waiting cars.", "Ch. 18", "flashback", "revelation"],
    ["flight", "Via Kazan", "February 1934", 14.5, "story", "Chapter 19 · Aurora’s first flight and the stop for fuel", [3],
      "The company leaving Magnitogorsk includes Shpak. Aurora sleeps until Kazan. The second landing brings them to a single strip among trees outside Moscow."],
    ["stable", "Third test", "February 1934", 14.8, "story", "Chapter 19 · Veronika at the stable and Beria’s order", [3],
      "Veronika identifies the girl she knew in Petrograd. Aurora proves she can assemble the weapon and obeys Beria’s order to shoot Shpak. The comparison finally tells us what she did to Mrs Kidd.", null, "main", "revelation"],
    ["cover", "Svetlana", "February 1934", 15, "story", "Chapter 20 · the interpreter calls on Scott Gronsky", [3],
      "Aurora dresses as a university graduate called Svetlana. The Chicago correspondent wants to leave Moscow. She reports his plan to her own superior and boards the train with him.", "Ch. 20"],
    ["platform", "Blinds drawn", "February 1934", 15.2, "story", "Chapter 20 · the stop near Ukraine and a woman on the platform", [3],
      "A woman raises a child to the carriage window. Scott and Aurora disagree about what can be known from a glimpse. The railway staff close the blinds."],
    ["parting", "The wreck", "February 1934", 15.4, "story", "Chapter 20 · derailment, abandoned farm and freight wagons", [3],
      "A delay lets the pair walk to a farmhouse. They find the family dead. Back at the wreck they discover people in the broken freight cars. Scott and Aurora part at Kyiv."],
    ["copy", "No story", "February 1934", 15.6, "story", "Chapter 20 · Beria on the Tribune and the new file", [3],
      "The dispatch went out from Zagreb. Beria says his contact in Chicago can stop it. A new file puts a British writer who plays polo within reach of Aurora."],
    ["proton", "Proton rises", "February 1934", 16, "story", "Chapter 20 · the Soviet balloon leaves the aerodrome", [3],
      "Still dressed as Svetlana, Aurora follows Owen at a distance. To wish Proton well in person would draw attention to her. The balloon rises and dwindles to a speck."],
    ["tea", "Condolences", "After the crash, 1934", 16.5, "story", "Chapter 20 · the Metropol after the funeral and the walk round Revolution Square", [3],
      "Owen consoles the dead aeronaut’s father in French. Lek calculates how long his brother had to fall. Walking with Aurora afterwards, Fizmatov insists that their talk about neutrons mattered."],
    ["katya", "Katya at polo", "March 1934", 17, "story", field + " · the private exchange", [3, 11],
      "Aurora assembles a women’s team. Owen calls the immense ground Polostan. When play takes them out of earshot she abandons Katya’s accent and discloses the OGPU assignment.", "Ch. 21", "main", "revelation"],
    ["letters", "Write to me", "March 1934", 17, "story", field + " · the last exchange before they gallop back", [3, 11],
      "Owen has been recalled. Letters that the OGPU will open could persuade it to send her after him. The last movement is back into the game. Her release is still a hope."],
  ]);
  volume(1, "owen", "Oslo, the return to 1934 and the Norwegian mission", [
    ["island", "Einar rows", "Oslo, before the order", 20.6, "water", oslo + " · the boatbuilder’s son", [4],
      "The family yard has given ground to a larger concern. Einar has adapted to steel and welding. He keeps rowing over to work even though his children tell him he could retire.", "Oslo", "prologue"],
    ["call", "The Swede", "5 March 1940", 21, "water", oslo + " · a call from a noisy telephone", [4],
      "The caller wants Oslo’s best welder. He also wants to know whether anyone else is at the shed. The request for secrecy comes before any description of the job.", null, "prologue"],
    ["peugeot", "Three cases", "5 March 1940", 21, "water", oslo + " · the driver unloads the boot", [4],
      "Four passengers get out. The driver brings two seemingly empty cases and a third that needs much more care. The two younger passengers stay outside.", null, "prologue"],
    ["guard", "Two lookouts", "5 March 1940", 21, "water", oslo + " · view through the roll-up door", [4],
      "The engine keeps running in the side alley. The young man watches the street, the woman the inlet. Einar can read their alertness without knowing their names.", null, "prologue"],
    ["oslo", "Einar’s puzzle", "5 March 1940", 21, "water", oslo + " · the calculation on the welding table", [4],
      "Einar assumes a litre to a kilogram. The Swede gives him a different volume, 167 litres for 185 kilograms. Only at the close do the visitors name the water.", "Cases", "prologue", "discovery"],
    ["posting", "Moscow in winter", "Six years earlier", 15, "owen", "Part One · Sir Hugh, the rival correspondent and the winter assignment", [4],
      "Sir Hugh offers Owen a sporting chance to outwrite a former Oxford acquaintance. The requirement to make the readership laugh takes him to a city he would hardly have picked for its weather.", "Part One"],
    ["lessons", "Two brothers", "Winter 1934", 15.7, "owen", hangar + " · a door supported on bricks", [4],
      "Through his guide Owen has asked how the brothers came to be called Proton and Elektron. Their parents chose a scientific surname too. The neutron arrived too late to be used."],
    ["neutron", "Neutron", "Winter 1934", 15.7, "owen", joke, [4, 5],
      "The Academician and his students describe how a neutron moves. Owen wants that freedom of movement for himself. He expects the readership to catch the allusion in his next byline.", "Byline", "main", "discovery"],
    ["atom", "Inside the sphere", "Before the launch", 15.8, "owen", "Part One · the ladder and the view through the porthole", [4],
      "Owen slips away from his minders. With Proton in the gondola and Elektron outside, he can use his new name to put together an isotope. Proton supplies the word deuterium."],
    ["chamber", "Tracks in mist", "Before the launch", 15.9, "owen", "Part One · Red Corner, the demonstration and the gift from the Curies", [4],
      "The press gathers to see the makeshift cloud chamber. A sample from a box produces a crowd of tracks. Elektron helps Owen sort out what he can see and what has already passed."],
    ["ascent", "Lift-off", "Winter 1934", 16, "owen", "Part One · the Komsomol escort, the grandstand and the balloon", [4],
      "The lorry takes the gondola outside. Once the envelope takes shape the ascent comes almost casually. The scene the first book gave to Aurora now belongs to a reporter preparing to follow it.", "Launch"],
    ["convoy", "A lift", "After lift-off", 16.1, "owen", "Part One · the chase column and Captain Zhukov", [4],
      "The recovery party has to go through Moscow. Owen tries to offer Elektron a ride and ends up accepting one. Elektron gives him a shorter name to use, Lek."],
    ["map", "Missing buildings", "The chase, 1934", 16.2, "owen", "Part One · Zhukov watches Owen unfold the Intourist map", [4],
      "Three men follow their route across a map that includes buildings yet to be built. When Owen questions the printed palace, Zhukov diverts their vehicle to the site."],
    ["model", "Lenin’s finger", "The detour, 1934", 16.3, "owen", "Part One · model of the Palace of Soviets in the heated hut", [4],
      "Through Svetlana the visitor hears the proposed dimensions of the statue. He is given a piece of steel. The colonel’s glance at his watch supplies an excuse to move outside."],
    ["pit", "A frozen pit", "The detour, 1934", 16.4, "owen", "Part One · cathedral rubble and the riverbank", [4],
      "On the track Owen recognizes parts of a demolished church. A little farther on, the projected auditorium has the shape of a vast round excavation full of ice.", "Palace"],
    ["pact", "They agree", "March 1934", 17, "owen", "Polo · Kirkus on Owen’s response, compare Polostan chapter 21", [6, 11],
      "The correspondent agrees to give the appearance of falling in love. The proposed courtship belongs to the same conversation that closed Aurora’s volume. The sources here do not date a wedding.", "Polo", "main", "convergence"],
    ["search", "Missing earl", "After Russia", 18, "owen", "Australian assignment · Kirkus, after Owen leaves the USSR", [6],
      "Owen sets out to find the Earl of Suffolk in Australia. The next encounter with Aurora comes elsewhere. The reviewer gives no day or itinerary for the search."],
    ["reunion", "Barcelona", "Spanish Civil War", 19, "owen", "People’s Olympiad · Roske’s interview note, Kirkus on the reunion", [9, 6],
      "A sporting event brings Owen to Barcelona. The war breaks out on the eve of the People’s Olympiad. The couple who agreed to put on a show in Russia meet again in Spain.", "Spain"],
    ["paris", "Paris", "After Spain", 20, "owen", "Paris · Kirkus on the Earl of Suffolk and the French and British interest", [6],
      "Owen and Aurora rejoin Suffolk. The problem is now how to secure a particular supply of water. Einar’s argument over the size of a container begins to look like a matter of state."],
    ["allier", "Allier’s mission", "March 1940", 21, "water", "Norwegian episode · Core Memory 94, 19:35–20:40 and Douglas Kemp on Norsk Hydro", [7, 12],
      "Stephenson dates the German bid for the stock to February. By March Allier is in Oslo and succeeds in getting it away. Kemp names Aurora as Owen’s wife when he places them in this story.", "Norway"],
    ["occupation", "Occupation", "After the invasion, 1940", 22, "water", "Occupied Norway · publisher’s synopsis, contrasted with the prologue heading", [10, 4, 8],
      "The publisher names occupied Norway among the settings. That is later than the date on Einar’s commission. The author places the end of the volume around midyear. The precise closing scene remains open here."],
  ]);
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  function link(from, to, kind, label, note, certainty = "canonical") {
    const a = byId[from], b = byId[to];
    return { from, to, kind, label, shortLabel: label, note, certainty,
      locator: a.locator + " · " + b.locator, books: unique([...a.books, ...b.books]), refs: unique([...a.refs, ...b.refs]) };
  }
  const links = [
    link("diner", "scaffold", "time-jump", "Eleven weeks", "The heading measures the jump from California. Only the much later hotel scene explicitly names the port where Aurora came ashore with Bob."),
    link("diner", "escape", "retrograde", "Behind the news", "The reader meets an imagined newspaper account after hearing Bob recall an actual article. Whether his paper printed what Dawn supposed it would is an open question.", "inferred"),
    link("rays", "papers", "retrograde", "The illness", "Only after the physicist has questioned Aurora does the narrative return to the interrupted trip and the operation at Fort Sickles."),
    link("balloon", "dinner", "causal", "An eyewitness", "Beria wants someone who actually saw the American attempt. The assignment to translate in the Soviet Union has become an invitation to explain an event in Chicago."),
    link("proton", "ascent", "convergence", "One flight", "The same ascent separates two observers. Aurora knows the pilot and has to keep her distance. Owen has just managed to get close enough to share a joke with him."),
    link("katya", "pact", "convergence", "One encounter", "The move to a correspondent’s point of view leaves the date of the agreement unchanged. Owen is asked to make his attachment legible to a third party."),
    link("oslo", "posting", "retrograde", "Six years back", "A six-year reversal takes us from the moment the Swede names the substance to the beginnings of the career that will involve Owen in the search."),
    link("lessons", "neutron", "causal", "A pen name", "The gap in a family naming scheme and a scientific lesson together give Owen a byline. He has yet to discover another use for it inside the gondola."),
    link("map", "pit", "causal", "A wrong turn", "The draughtsman’s confidence in the future costs the pursuit party time. A question about a feature on the map takes Owen to the site itself."),
  ];
  const basis = "Read right for disclosure and up for story time. Katya’s meeting and Owen’s pact happen on the same polo field in one conversation. Part One opens six years before Einar’s order. The curves show sequence, with extra height for the crowded winter of 1934.";
  const uncertainty = "Heights group periods. Polostan follows its translated headings. After the palace detour in D, named accounts place the later episodes. Paris before Norway is approximate. Stephenson places the ending around midyear without describing the epilogue.";
  const travel = "Follow the American chapters down from the interviews. Then follow one Soviet balloon from the two sides of the volume break. The line returning to 1940 catches up with the problem in Einar’s shop.";
  const sourceIds = [[0, 1, 2, 3, 11], [4, 5, 6, 7, 8, 9, 10, 11, 12]];
  function path(book, id, name, tint, note, rows) {
    const visits = rows.map(([key, observation]) => {
      const e = byId[key];
      assert.equal(e.books[0], titles[book]);
      return { id: id + "/" + key, place: e.name, label: e.date, locator: e.locator, note: observation,
        refs: e.refs.map(n => sourceIds[book].indexOf(n)) };
    });
    return { name, major: true, tint, note, visits, stops: visits.map(v => v.place), refs: unique(visits.flatMap(v => v.refs)) };
  }
  const routes = [[
    path(0, "names", "The names of Aurora", red, "Follow the telling from the diner to the game. Each new audience has different grounds to recognize the same woman.", [
      ["diner", "Bob can supply the sound of the name because he has overheard father and daughter. His newspaper recollection is a separate kind of evidence."],
      ["child", "The family name acquires a second audience in Petrograd. The adults a child is introduced to hear a political association in it."],
      ["interview", "What was easy for Bob to accept requires a formal amendment to a file. An interpreter is being asked to translate her own history."],
      ["riders", "The man on the train needs the reunion to be audible. A spontaneous cry gives strangers the evidence of kinship he was hoping for."],
      ["shpak", "The question has changed from what the authorities should call her to which of the two people in the record she believes herself to be."],
      ["fair", "The surname Glendive works in a business conversation. It is missing from the pair of official identities that so perplexed Tishenko."],
      ["escape", "The bank, courthouse and burning house furnish an account Dawn thinks a crime reporter could write. It can travel farther than an eyewitness."],
      ["stable", "Veronika supplies an independent identification. It satisfies only the first of the tests the men have arranged in the cold stable."],
      ["cover", "The translator can present an education and a name together as a plausible explanation for what she knows."],
      ["katya", "A small vocabulary and a pronounced accent help create a player Owen will be tempted to address. Dropping both changes what the conversation can do."],
      ["letters", "Owen knows at once who else will be reading. Aurora proposes to put that certainty to use."],
    ]),
    path(0, "west", "Family and freight", "#815017", "Read back from the northern Pacific to the family, political and sporting connections that carry Dawn to Washington.", [
      ["school", "A streetcar conductor and a father redesign a child’s journey after a near miss. Their arrangement depends on somebody recognizing her at the square."],
      ["rail", "The passenger is a child with her father. This Vladivostok crossing runs in the opposite direction to the later one with Bob."],
      ["market", "In the carriage Papa can point out places from the history of labour. He has much less control over the visitor who follows him down the aisle."],
      ["riders", "A family waiting on horseback can break the continuity implied by the destination on a ticket."],
      ["train", "Freight crews and the people living by the tracks make possible a much later journey with Papa, now one of the veterans."],
      ["camp", "Information from the other side of the Potomac matters to the political organizers. Dawn’s apparent social success also gives her access."],
      ["case", "The violin case can pass as ordinary luggage. From here on, its survival and the fate of the instrument itself are different questions."],
      ["glassford", "Dawn goes towards the gas instead of following the retreat. The banner her father meant as a political signal serves to locate him."],
    ]),
    path(0, "cross", "What the crossing omits", "#305857", "Return to the Golden Gate and fill in the weeks over which the first chapter jumps.", [
      ["crossing", "Bob begins on the San Francisco side. His route with the bridge workers accounts for why the meeting itself happens in Sausalito."],
      ["offer", "A barge carrying something Bob designed gives Aurora a way to sound him out about a job on the other side of the world."],
      ["port", "A thought at the hotel table confirms an arrival with the engineer. It need not settle every detail of the itinerary she proposed."],
      ["scaffold", "The railhead comes back as something Aurora can now identify from above. Her arrival belongs to the past of the chapter’s first scene."],
      ["welder", "The timing set down by an organizer has failed the men changing shifts. Aurora’s new work gives the promised industrial achievement a human cost."],
    ]),
    path(0, "file", "The case against Dawn", "#74467b", "Follow the questions back to Chicago and Fort Sickles. An event in one chapter often answers an earlier question about a later year.", [
      ["clinic", "The marks on Aurora’s arm are visible to the psychiatrist long before the reader sees what happened at the infirmary."],
      ["rays", "Fizmatov’s explanation offers a way out of the language the Kidds imposed on her. Its force for Aurora exceeds what a reader can establish medically."],
      ["papers", "Illness has also exposed her family papers. The inquiry into her body becomes a fight over the right to administer her money."],
      ["river", "Shpak gives a procedural justification for violence. He claims that his own audience will mistrust an investigation that appears too easy."],
      ["dick", "The reader returns to a period when scientific language could serve as an invitation to spend another evening together."],
      ["probe", "The question about aeronautics makes even a public spectacle suspect. Shpak is looking for a hidden source."],
      ["pier", "Silent Al is someone Dawn can pick out in a crowd precisely because she has worked with him. That recognition need not have been mutual."],
      ["release", "Beria’s invitation changes the setting of the inquiry. Aurora must still explain what she knows, this time to guests at dinner."],
      ["balloon", "The stadium is close enough to the stall for her to keep coming back. The eyewitness Beria needs was earning a living beside the field."],
      ["dinner", "The American attempt to reach the stratosphere now has listeners with reasons of their own to care about its failure."],
      ["flight", "Beria has taken charge of the case and put the interrogator and the subject of the report on the same aircraft."],
    ]),
    path(0, "readers", "Reporting to Beria", "#255863", "A translator accompanies a reporter, then studies one. See what gets past each audience.", [
      ["cover", "Scott must trust his interpreter sufficiently to tell her where he wants to go. The plan reaches her superior before the train leaves."],
      ["platform", "The view is brief enough for the two observers to differ about it. Scott is already considering how a Chicago audience would read the scene."],
      ["parting", "The interruption of rail traffic lets them go farther from supervision than the platform would allow. Evidence accumulates before they part."],
      ["copy", "Stopping a story can happen in an editor’s office overseas. The report’s path from Zagreb to Chicago helps explain Beria’s confidence."],
      ["proton", "The task has changed from interpreting for a journalist to observing one at work. Her friendship with the aeronaut must stay invisible."],
      ["tea", "Owen’s condolences tell Aurora something that a file of clippings could hardly have conveyed about his conduct outside the press pack."],
      ["katya", "The joke about the size of the field tests her reading of his prose. It is the sort of observation she has learned to expect."],
    ]),
  ], [
    path(1, "measure", "Einar and Owen", teal, "Go back from the name of the water to the joke that lets two men agree on the name of an isotope.", [
      ["oslo", "The correction to the total volume is the first fact Einar cannot accommodate in a lifetime of practical estimates."],
      ["posting", "A hiring decision gives the reader another reason a layman might listen closely to a specialist. Owen is paid for explaining things entertainingly."],
      ["lessons", "The family’s name choices suggest a joke. Owen first has to determine which properties of the missing particle make it a suitable comparison."],
      ["neutron", "He can count on an audience at home to finish a thought for him. His newspaper’s convention also lets the author of a dispatch keep his own name out of print."],
      ["atom", "A gesture solves a problem of translation. The relative positions of three people provide the diagram he needs."],
      ["chamber", "Owen has to learn to distinguish a visible consequence from the thing that caused it before he can describe the scene to others."],
    ]),
    path(1, "workshop", "An order in Oslo", "#5c4681", "Follow the order from the waterfront to the correction on the steel table. Einar has to infer a purpose from the behaviour of strangers.", [
      ["island", "The shed has moved several times. Einar’s willingness to take on the difficult jobs the big yard sends him helps explain how word of his skills travels."],
      ["call", "The caller’s careful Swedish earns him a hearing from a Norwegian proud of independence. The next question concerns who else can hear."],
      ["peugeot", "The relative effort of lifting the luggage tells Einar which cases might be empty. Two turn out to be measures for the work itself."],
      ["guard", "The spare way out of the yard suddenly looks important. The two passengers outside are watching quite different approaches to the shop."],
      ["oslo", "His customers’ insistence on a particular volume makes their special meaning of purity clear. The job has been framed as ordinary metalwork."],
    ]),
    path(1, "column", "Behind the balloon", "#8a5828", "Compare the official pursuit plan with the time lost when Owen tries to read the city from a map.", [
      ["ascent", "The organized spectacle ends as soon as the balloon leaves the ground. Following it is a problem in roads and weather."],
      ["convoy", "Owen’s promotion from passenger among minders to companion of a physicist and an officer is the unintended result of a courtesy."],
      ["map", "The men agree on the street corners but the document shows future buildings. Owen’s complaint is taken for a request to see one."],
      ["model", "The statue’s proportions explain why the room needs such a high ceiling. The object to which the statistics apply exists here in miniature."],
      ["pit", "Outside he can see an older architecture torn down. The building on the map still exists only as a promise."],
    ]),
    path(1, "abroad", "The changing assignment", "#465076", "Read the later settings as far as the interview, reviews and publisher’s account take them. The dates give no wedding day or final itinerary.", [
      ["pact", "A correspondent who has been reading his audience must now perform for the much smaller audience monitoring his mail."],
      ["search", "Suffolk first enters this sequence as the object of a journalistic search. He will matter in a different capacity in France."],
      ["reunion", "The subject of the intended dispatch is overtaken by war. A reunion becomes possible far from the field on which the two made their agreement."],
      ["paris", "The search for the earl gives way to a common pursuit. The pair are now working in the same story as the man Owen had set out to find."],
      ["allier", "The company’s whole stock is at issue. The review identifies the married pair without identifying either by the signs Einar noticed in the yard."],
      ["occupation", "The opening date itself rules out using the welder’s commission as the scene in occupied Norway. The interval includes the invasion."],
    ]),
  ]];
  const labels = [[1, "Petrograd"], [2, "1924"], [3, "June 1932"], [4, "Washington"], [5, "June 1933"], [6, "July"], [7, "August"],
    [8, "September"], [9, "October"], [10, "Pacific"], [11, "Christmas Eve"], [12, "Jan 1934"], [13, "February"],
    [14, "Dinner"], [15, "Moscow"], [16, "Launch"], [17, "Mar 1934"], [18, "Australia"], [19, "Spain"], [20, "France"],
    [21, "Mar 1940"], [22, "Occupation"]];
  return {
    name: "Back to 1934", note: basis + " " + uncertainty,
    geography: { chart: "timeline", archetype: "warp", tracks, eras, events, links, cartouche: [218, 38],
      calendar: "Selected scenes and their order in the story", axis: { ticks, label: "Reading order" },
      chronology: { basis, uncertainty, travel, refs: unique(events.flatMap(e => e.refs)) },
      annotations: [
        { at: [213, 205], width: 234, title: "Two crossings",
          text: "The railway in Tishenko’s file leads to a freighter for Seattle. At dinner Aurora remembers getting off a ship in Vladivostok with Bob years later." },
        { at: [540, 202], width: 213, title: "News from Fort Sickles",
          text: "Dawn imagines the story a reporter will write. Go back to the diner to hear how little of the article Bob actually remembers." },
        { at: [1010, 544], width: 262, title: "One balloon, two views",
          text: "Aurora has to watch from a distance. Owen climbs into the gondola. We already know the fate of the man who shares his joke." },
        { at: [1010, 684], width: 262, title: "The date on the order",
          text: "Einar takes the order on 5 March. Stephenson also dates Allier’s mission to March. Both precede the occupation. The two lookouts at the shed remain unnamed here." },
      ],
      warp: { mode: "narrative", readingScale: { segments, unit: "scene", xLeft: 158, xRight: 1368, breakGap: 14 },
        storyScale: { segments: [{ id: "years", t0: 0, t1: 23, mode: "linear" }], unit: "sequence", yTop: 140, yBottom: 867 },
        storyLabel: "Story order", storyTicks: labels.map(([t, label]) => ({ t, label, segment: "years", major: true })) } },
    books: both([
      "The English samples overlap the 2026 Russian edition in Petrograd. Chapters 3–21 follow the translation, with the closing exchange also checked in English quotations. The two transpacific crossings have different companions.",
      "The OverDrive sample reaches the palace excavation. The publisher, reviews and interviews place later episodes. The end date is approximate. Part divisions after the sample and the epilogue await verification.",
    ], routes, sourceIds.map(ids => ids.map(i => sources[i]))),
  };
}

function names() {
  const spec = [];
  let books;
  const add = m => spec.push({ books, ...m });
  const text = (x, y, text, size, style = "label", tint = "ink") =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight, tint = "ink", line) => add({ mark: "rule", points, weight, tint, line });
  const card = (id, title, x, y, w, h, size, shape, tint, locator, refs, note, text) =>
    add({ mark: "card", id, title, box: [x - w / 2, y - h / 2, w, h], size, shape, tint, locator, refs, note, text });
  const link = (id, name, from, to, tint, weight, locator, refs, note, more = {}) =>
    add({ mark: "link", id, name, from, to, tint, weight, locator, refs, note, arrow: "end", ...more });
  const border = y => {
    rule([[40, y], [1360, y]], 2.6);
    rule([[40, y + 6], [1360, y + 6]], .85);
  };
  border(185);
  border(683);
  rule([[40, 569], [1360, 569]], 1);
  rule([[700, 210], [700, 668]], 1.2);
  // The narrow middle strip reopens each name in a different conversation.
  // The columns inside them follow the diner dialogue and the dispatch.
  books = [titles[0]];
  text(267, 66, "Polostan   ·   October 1933", 16, "heading", "red");
  text(267, 113, "How does Bob know?", 36, "title");
  text(267, 151, "Sausalito   ·   The diner", 22, "caption");
  text(186, 225, "What she says", 16, "heading", "red");
  text(511, 225, "What Bob recalls", 16, "heading");
  card("dawn", "Dawn is dead", 186, 280, 258, 76, 31, "round", "red", diner, [0],
    "The woman Bob knows as Dawn tells him she is dead. Bob can still ask the speaker what he should call her.");
  card("paper", "North Dakota", 511, 280, 257, 76, 27, "page", "ink", diner + " · the newspaper", [0],
    "Bob recalls an article and says he suspected a connection with her. We hear it through Bob. He never produces a death notice.", "A newspaper story");
  link("recollection", "He thought of her", "dawn", "paper", "ink", 2, diner, [0],
    "The mention of death brings a newspaper story to Bob’s mind. It gives him a question about who was involved.");
  card("aurora", "Aurora", 186, 371, 242, 77, 59, "plain", "red", diner + " · the first syllable", [0],
    "She starts to say the Russian form, hesitates and chooses Aurora. Bob has heard her father use the name before.");
  card("avrora", "Avrora", 511, 371, 242, 77, 59, "plain", "red", diner + " · Bob recalls her father", [0],
    "Bob supplies the sound of the v. He remembers father and daughter speaking Russian and accepts Aurora as the name to use now.");
  link("sound", "The same name", "aurora", "avrora", "red", 5, diner + " · Aurora’s hesitation", [0],
    "Her hesitation gives Bob a chance to finish the sound he remembers. This is a change of pronunciation within one life.", { arrow: "both" });
  // Mark just the second letter under each name, as in a printer’s proof.
  for (const x of [186, 511]) rule([[x - 41, 402], [x - 27, 413], [x - 13, 402]], 3.5, "red");
  card("escape", "A staged death", 186, 500, 251, 77, 26, "page", "red",
    "Chapters 7 and 18 · Shpak’s questions and the fire at Fort Sickles", [2, 3],
    "Shpak learns why Dawn needed to convince Silent Al. Much later we see the bank raid, the ropes and the fire. Dawn imagines the story that will appear in print. Bob has his own memory of the news.", "A later explanation");
  card("father", "Her father", 511, 500, 251, 77, 26, "plain", "ink",
    "Chapter 2 · the name of the ship. Prologue · the diner", [1, 0],
    "Papa chooses a name that evokes a ship and a revolution as well as a sunrise. In the communal apartment another adult addresses the child as Avrora. Bob has heard the same pronunciation in family conversation.", "In Russian");
  link("earlier", "A voice he remembers", "father", "avrora", "ink", 2.6, diner + " · earlier Russian usage", [0],
    "The arrow goes from the earlier use to Bob’s recollection at the diner.", { line: "dotted" });
  link("new-life", "The story behind the denial", "escape", "aurora", "red", 2.2,
    "Chapter 18 · back in the cell. Prologue · the diner", [3, 0],
    "Planning an escape gives Dawn a reason to go by Aurora. Her father had already given her the name.", { line: "dashed" });

  books = [titles[1]];
  text(1131, 66, "D   ·   Part One", 16, "heading", "teal");
  text(1131, 113, "Who gets the joke?", 36, "title");
  text(1131, 151, "Kuntsevo   ·   The hangar", 22, "caption");
  card("brothers", "Proton and Elektron", 873, 249, 279, 75, 24, "round", "teal", hangar + " · the assistants", [4],
    "Owen learns that the brothers acquired their scientific names after the revolution. The neutron arrived too late for the family naming scheme.", "The brothers");
  card("experts", "The Academician", 1221, 249, 264, 75, 25, "round", "teal", joke, [4],
    "Owen has to ask the Academician and his students about neutrons before he can make a confident joke about one.", "And his students");
  card("owen", "Owen", 1046, 342, 187, 52, 33, "round", "teal", hangar + " · the journalist’s comparison", [4],
    "The idea of passing through a crowd without being deflected suits his idea of a journalist. He tries the comparison on himself.");
  link("opening", "Room for another name", "brothers", "owen", "teal", 2.7, joke, [4],
    "A name the brothers missed gives the visiting reporter one to try.");
  link("lesson", "A lesson for Owen", "experts", "owen", "teal", 2.7, joke, [4],
    "Owen’s tutors describe what a neutron can pass through. His next move is to imagine what a reporter can pass through.");
  card("neutron", "Neutron", 1046, 432, 284, 70, 41, "page", "teal", joke, [4],
    "The paper keeps its correspondents anonymous but allows an amusing byline. Owen proposes Neutron for his next dispatch. We have yet to see it in print.", "His proposed byline");
  link("proposal", "Owen’s proposed byline", "owen", "neutron", "teal", 3.8, joke, [4],
    "The byline is his plan. The joke depends on the reader connecting this new name with the way a reporter moves.", { line: "dotted" });
  // Two little banks of type flank the proposed signature.
  for (const x of [750, 1218]) {
    for (const [i, end] of [107, 82, 113, 99, 92, 111, 65].entries()) {
      rule([[x, 402 + i * 11], [x + end, 402 + i * 11]], i ? 1.4 : 3, "teal");
    }
  }
  card("readers", "His readers", 1046, 522, 310, 58, 27, "plain", "ink", joke + " · the Readership", [4, 5],
    "Owen assumes his readers will recognize the joke. In his essay on Peter Fleming, Stephenson describes a privileged audience used to this sort of understatement.", "He counts on a shared sense of humour");
  link("expected", "What readers supply", "neutron", "readers", "teal", 3.8, joke, [4],
    "Owen imagines their response in advance. Part One gives no reply from a reader.", { line: "dotted" });

  books = [titles[0]];
  card("papers", "Bjornberg", 132, 624, 178, 70, 22, "page", "red",
    "Chapter 3 · Tishenko’s interview, the Montana birth record", [2],
    "Dawn Rae Bjornberg is the name she gives for the birth record. She specifies her mother’s maiden name. Tishenko sets it beside Aurora Maximovna Artemyeva. Both sets of papers will be in a single suitcase.", "Birth record");
  card("glendive", "Glendive", 353, 624, 175, 70, 22, "round", "red",
    "Chapters 6 and 8 · on the rear platform, in the attic and at the fair", [2],
    "Dawn imagines telling Papa about Jim O’Faolain but remains silent. In the Chicago attic the narrator gives Dawn Rae O’Faolain alongside Glendive and Artemyeva. At the shoe stall she introduces herself as Dawn Glendive.", "Shoe stall");
  card("svetlana", "Svetlana", 572, 624, 180, 70, 22, "round", "red",
    "Chapter 20 · dressing to call on Scott Gronsky and observing Owen", [3],
    "She presents herself as a Moscow graduate who can interpret for a reporter. Later she can wear the same clothes at the launch and keep to the edge of the crowd. She has yet to introduce herself to Owen as Katya.", "Interpreter");
  link("working-name", "A name for an employer", "papers", "glendive", "red", 2, "Chapters 3 and 8 · the birth name and the Chicago answer", [2],
    "The first name stays in place. The family name the interviewer tries to pin down can be exchanged on the fairground.");
  link("languages", "A different job", "glendive", "svetlana", "red", 2, "Chapters 8 and 20 · two introductions", [2, 3],
    "At the exposition she can speak to a stranger as an American girl. In Moscow a cover story about university explains the translator’s knowledge of English.");
  books = [titles[1]];
  card("atom", "Deuterium", 825, 624, 173, 70, 22, "round", "teal",
    "Part One · inside the sphere, Proton names the isotope", [4],
    "Owen tries two other terms before pointing to Proton, himself and the man outside the porthole. The three of them make a working picture of an atom. Proton recognizes the arrangement and supplies this name.", "Proton’s answer");
  card("lek", "Lek", 1046, 624, 156, 70, 25, "round", "teal",
    "Part One · the cavalry vehicle and the nickname Owen withholds", [4],
    "Owen is tempted to give Elektron an English schoolboy’s shortening of the family name. Elektron saves him the trouble by volunteering the short form he already uses.", "Elektron’s choice");
  card("colonel", "Epaulets", 1263, 624, 182, 70, 22, "round", "teal",
    hangar + " · identifying the escort", [4],
    "The man with the pistol and leather coat acquires a military nickname in Owen’s narration. Owen expressly disclaims any knowledge of a surname that matches it.", "Owen’s invention");
  link("outside", "Who is outside?", "atom", "lek", "teal", 2, "Part One · the porthole and the middle row of seats", [4],
    "From within the gondola, Owen can point to Elektron as the third particle. Only after the flight starts does the other man offer him an everyday name.");
  link("nickname", "Two kinds of nickname", "colonel", "lek", "teal", 2, "Part One · the escort and the drive east", [4],
    "Owen takes liberties with one minder’s name. With the physicist he waits for an invitation. Compare what he calls people to himself with what he will say to their faces.", { arrow: "both" });
  books = titles;
  text(700, 720, "Polo   ·   March 1934", 18, "heading");
  card("katya", "Katya", 470, 782, 214, 77, 37, "round", "red", field, [3],
    "Aurora goes by Katya on the polo field south of Moscow. During a break she drops the disguise and confides in Owen.", "Aurora’s playing name");
  card("partner", "Owen at polo", 929, 782, 214, 77, 26, "round", "teal", field + " · Kirkus on the pact", [3, 6],
    "The correspondent is supposed to be a target. She makes him a partner in the deception.", "Her assigned target");
  link("secret", "What Aurora tells Owen", "katya", "partner", "red", 3.5,
    field + " · the switch to American English", [3, 8],
    "Out of earshot, Aurora tells Owen the secret police have ordered her to seduce him. She is asking for his help to leave the country.",
    { label: "Her assignment", size: 21, side: "above" });
  link("romance", "The proposed romance", "partner", "katya", "teal", 2.8,
    field + " · Kirkus on the staged courtship", [3, 6],
    "Owen can play the part but is about to leave the country. Letters give the two a way to continue the performance. The people whose eyes matter most work for the OGPU.",
    { bend: "arc", via: [[700, 895]], line: "dotted", label: "He agrees to feign love", size: 20, side: "below" });
  books = [titles[1]];
  card("marriage", "His wife", 203, 774, 222, 74, 27, "page", "ink",
    "Historical Novel Society · Norway and Jacques Allier", [7],
    "The later review identifies Aurora as Owen’s wife when discussing their Norwegian story. It supplies no wedding date.", "A later review");
  card("fleming", "Peter Fleming", 1198, 774, 225, 74, 27, "page", "ink",
    "Stephenson · Peter Fleming, on the early voice and Brazilian Adventure", [5],
    "Stephenson borrows Fleming’s confidence in the reader for Owen’s early dispatches. The customs episode in Rio belongs to Fleming. Owen’s tone grows more serious.", "Stephenson on Owen’s wit");
  text(203, 852, "No wedding date", 21, "caption");
  text(1198, 852, "Rio belongs to Fleming", 21, "caption");
  return {
    name: "Under another name", sources: [...sources.slice(0, 8), sources[11]],
    note: "Compare Aurora’s first syllable with the one Bob remembers. Then follow Owen’s lesson into his proposed byline. In both scenes a listener supplies something a speaker can leave unsaid. At polo Aurora has to tell Owen outright. Dots mark a remembered voice or an imagined performance. Dashes bring in what the book discloses later. In the middle row, follow the names from documents into conversation.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 99], spec },
    books: both([
      "The American and Soviet files concern one woman. The opening follows the English preview. For the later aliases and the escape, the chapter references follow the 2026 Russian translation. English quotations confirm the plan for the letters.",
      "The byline remains a proposal in Part One. Kirkus describes a planned romance. A review supplies the later marriage without a date.",
    ], [[], []], [[...sources.slice(0, 4), sources[11]], sources.slice(4, 8)]),
  };
}
