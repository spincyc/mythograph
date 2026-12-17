// node tools/generators/moll-flanders.js [data/moll-flanders[-timeline|-itinerary]]
// The two tellings of the payment occupy a separate margin beside the bay.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { flat, shores } = require("../kit/map");
const { shape, line, group, ring, box, times } = require("../kit/shapes");
const { person, table } = require("../kit/figures");
const companion = "moll-flanders", title = "Moll Flanders";
const plate = require("../../data/plates/travel.json")[companion];
const pg = plate.sources[0][1];
const red = "#9e382a", blue = "#225978", green = "#23614b", brown = "#814810";
const book = (limits, routes = [], sources = [pg]) => [{ title, limits, routes, sources }];

// Use the plate's line numbers as stable keys. The additional passages, e.g.
// the actual silver payment, use the same 3 September 2026 text of PG 370.
const lines = new Map(plate.events.map(([loc, , , source]) => [loc.slice(6), source - 1]));
const evidence = (loc, note) => ({
  locator: "Lines " + loc, note, refs: [...new Set(loc.split(", ").map(k => lines.get(k) ?? 0))],
});
const trust = "His grandmother’s will gives Humphrey the income until Moll is found. The bequest to her includes the people who work on the York River plantation. Humphrey manages it through a steward.";
const silver = "Humphrey undertakes to make up the yield to £100 a year. With the crop still in the ground he pays in pieces of eight, asking for a receipt through Christmas. The purse of gold is a separate gift.";
const account = "Moll shows James £100 in silver. He hears that her cousin manages the estate.";
const son = "Once her brother is dead, Moll tells James her “cousin” is her son. He blames her brother for urging secrecy.";
const field = "They buy an English woman and a Black man. Neither is named. The Quaker directs the clearing of nearly fifty acres that year, partly enclosed. Little goes to tobacco. Corn and garden produce help feed the workers.";
const ending = "Moll returns to England first. James follows despite the lifetime restriction she reported. The memoir gives no explanation. Both are alive when they resolve to live penitently.";

// Regional controls from GeoNames US, CC BY 4.0. Each pin refers to the named
// water itself. The Maryland label is a regional heading, never an address.
const waters = [
  ["York River", -76.38245, 37.24764, "4794950/york-river", [-20, 8]],
  ["Potomac River", -76.25278, 37.93889, "4366037/potomac-river", [-20, 6]],
  ["Chesapeake Bay", -76.17834, 37.96186, "4351177/chesapeake-bay", [22, 6]],
  ["Rappahannock River", -76.28911, 37.58763, "4781051/rappahannock-river", [-20, 6]],
];
const geoSources = [
  pg, "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
  ...waters.map(([, , , url]) => "https://www.geonames.org/" + url + ".html"),
  "https://www.geonames.org/12217082/eastern-shore.html",
];

// Natural Earth v5.1.2, geojson/ne_10m_land.geojson (public domain), clipped
// with kit/map.trace(file, bounds, { reach: 0.012 }). Store the degree pairs
// here so the drawing can be regenerated offline.
const bounds = [-77.58, 36.98, -74.99, 39.08];
const shore = [
  [
    [-77.58,36.98], [-77.58,39.08], [-75.4,39.08], [-75.31,38.98], [-75.31,38.93], [-75.2,38.82], [-75.13,38.78],
    [-75.1,38.79], [-75.09,38.81], [-75.08,38.8], [-75.06,38.63], [-75.09,38.69], [-75.14,38.69], [-75.12,38.66],
    [-75.15,38.66], [-75.1,38.64], [-75.19,38.61], [-75.21,38.57], [-75.13,38.59], [-75.1,38.57], [-75.06,38.61],
    [-75.05,38.39], [-75.08,38.34], [-75.06,38.42], [-75.07,38.46], [-75.09,38.46], [-75.09,38.43], [-75.12,38.44],
    [-75.1,38.4], [-75.18,38.41], [-75.13,38.39], [-75.14,38.36], [-75.1,38.36], [-75.1,38.32], [-75.16,38.23],
    [-75.2,38.23], [-75.19,38.26], [-75.23,38.24], [-75.29,38.11], [-75.33,38.11], [-75.38,38.01], [-75.42,37.99],
    [-75.43,37.96], [-75.42,37.94], [-75.44,37.93], [-75.42,37.92], [-75.45,37.89], [-75.42,37.89], [-75.42,37.88],
    [-75.49,37.83], [-75.77,37.49], [-75.82,37.45], [-75.82,37.42], [-75.8,37.41], [-75.86,37.4], [-75.89,37.36],
    [-75.95,37.12], [-76,37.19], [-76,37.24], [-76.02,37.26], [-75.98,37.32], [-76.01,37.32], [-75.99,37.38],
    [-75.96,37.42], [-75.98,37.42], [-75.97,37.45], [-75.93,37.48], [-75.93,37.5], [-75.96,37.49], [-75.95,37.52],
    [-75.89,37.56], [-75.93,37.58], [-75.91,37.59], [-75.92,37.61], [-75.87,37.63], [-75.89,37.64], [-75.88,37.66],
    [-75.82,37.67], [-75.82,37.7], [-75.79,37.73], [-75.81,37.74], [-75.78,37.77], [-75.8,37.8], [-75.79,37.81],
    [-75.69,37.8], [-75.7,37.84], [-75.66,37.84], [-75.67,37.89], [-75.74,37.91], [-75.63,37.96], [-75.76,37.98],
    [-75.86,37.93], [-75.87,37.95], [-75.85,37.99], [-75.89,37.99], [-75.85,38.03], [-75.81,38.05], [-75.74,38.11],
    [-75.85,38.09], [-75.82,38.13], [-75.78,38.14], [-75.79,38.16], [-75.89,38.16], [-75.92,38.13], [-75.94,38.14],
    [-75.93,38.19], [-75.82,38.23], [-75.88,38.24], [-75.91,38.27], [-75.84,38.4], [-75.86,38.4], [-75.93,38.32],
    [-75.96,38.25], [-76,38.31], [-75.96,38.35], [-75.96,38.37], [-75.99,38.36], [-76.04,38.31], [-76.02,38.27],
    [-76.04,38.23], [-76.21,38.39], [-76.22,38.32], [-76.32,38.47], [-76.32,38.5], [-76.29,38.5], [-76.26,38.47],
    [-76.24,38.52], [-76.18,38.54], [-76.17,38.57], [-76.2,38.58], [-76.23,38.56], [-76.29,38.56], [-76.26,38.6],
    [-76.28,38.62], [-76.16,38.63], [-76.18,38.62], [-76.16,38.6], [-76.01,38.57], [-75.97,38.61], [-75.96,38.65],
    [-75.97,38.66], [-76,38.6], [-76.02,38.59], [-76.11,38.62], [-76.09,38.66], [-76.15,38.65], [-76.11,38.69],
    [-76.17,38.68], [-76.17,38.73], [-76.2,38.68], [-76.24,38.72], [-76.23,38.74], [-76.2,38.73], [-76.23,38.76],
    [-76.27,38.71], [-76.29,38.72], [-76.29,38.78], [-76.31,38.76], [-76.33,38.68], [-76.34,38.67], [-76.34,38.73],
    [-76.3,38.82], [-76.26,38.86], [-76.17,38.76], [-76.11,38.8], [-76.11,38.82], [-76.18,38.79], [-76.19,38.81],
    [-76.19,38.85], [-76.11,38.88], [-76.15,38.9], [-76.15,38.92], [-76.16,38.93], [-76.2,38.88], [-76.19,38.93],
    [-76.23,38.95], [-76.33,38.92], [-76.33,38.87], [-76.37,38.84], [-76.36,38.95], [-76.32,39.03], [-76.3,39.03],
    [-76.29,38.99], [-76.2,38.98], [-76.15,39.01], [-76.17,39.06], [-76.13,39.06], [-76.13,39.08], [-76.2,39.08],
    [-76.2,39.01], [-76.22,39.01], [-76.24,39.03], [-76.23,39.08], [-76.42,39.08], [-76.43,39.07], [-76.52,39.08],
    [-76.39,39.02], [-76.46,38.99], [-76.51,39.02], [-76.55,39.08], [-76.57,39.07], [-76.57,39.04], [-76.49,38.99],
    [-76.45,38.94], [-76.46,38.91], [-76.53,38.95], [-76.57,38.95], [-76.49,38.9], [-76.5,38.88], [-76.54,38.89],
    [-76.53,38.84], [-76.49,38.84], [-76.49,38.83], [-76.55,38.78], [-76.52,38.72], [-76.51,38.53], [-76.38,38.38],
    [-76.42,38.32], [-76.45,38.32], [-76.47,38.34], [-76.48,38.39], [-76.51,38.4], [-76.64,38.47], [-76.68,38.68],
    [-76.67,38.49], [-76.66,38.45], [-76.51,38.37], [-76.45,38.29], [-76.37,38.3], [-76.39,38.25], [-76.32,38.14],
    [-76.34,38.12], [-76.32,38.04], [-76.42,38.11], [-76.43,38.13], [-76.43,38.19], [-76.46,38.21], [-76.45,38.18],
    [-76.47,38.14], [-76.5,38.17], [-76.52,38.13], [-76.56,38.2], [-76.62,38.22], [-76.7,38.24], [-76.75,38.23],
    [-76.8,38.25], [-76.83,38.36], [-76.88,38.4], [-76.85,38.33], [-76.84,38.26], [-76.92,38.29], [-76.92,38.31],
    [-76.97,38.34], [-77.03,38.48], [-77.06,38.43], [-77.09,38.41], [-77.1,38.46], [-77.13,38.45], [-77.11,38.43],
    [-77.13,38.4], [-77.2,38.36], [-77.26,38.39], [-77.27,38.49], [-77.23,38.56], [-77.19,38.56], [-77.17,38.58],
    [-77.21,38.57], [-77.18,38.6], [-77.13,38.62], [-77.09,38.69], [-77.01,38.7], [-77.03,38.71], [-77.01,38.74],
    [-77.03,38.77], [-77.02,38.85], [-77.07,38.9], [-77.03,38.85], [-77.05,38.78], [-77.05,38.72], [-77.12,38.71],
    [-77.13,38.68], [-77.17,38.69], [-77.13,38.64], [-77.19,38.62], [-77.21,38.63], [-77.2,38.67], [-77.23,38.66],
    [-77.33,38.45], [-77.31,38.41], [-77.36,38.43], [-77.29,38.35], [-77.34,38.34], [-77.25,38.33], [-77.09,38.37],
    [-77.04,38.4], [-77.01,38.37], [-77.01,38.33], [-77.05,38.32], [-76.97,38.27], [-76.95,38.21], [-76.88,38.18],
    [-76.76,38.16], [-76.74,38.14], [-76.68,38.16], [-76.61,38.15], [-76.61,38.11], [-76.53,38.08], [-76.53,38.03],
    [-76.46,38.01], [-76.47,38], [-76.25,37.9], [-76.24,37.86], [-76.25,37.82], [-76.32,37.85], [-76.29,37.78],
    [-76.3,37.75], [-76.33,37.74], [-76.28,37.7], [-76.33,37.7], [-76.34,37.67], [-76.3,37.64], [-76.32,37.62],
    [-76.4,37.64], [-76.47,37.71], [-76.5,37.66], [-76.62,37.81], [-76.66,37.82], [-76.66,37.84], [-76.7,37.84],
    [-76.77,37.91], [-76.83,37.94], [-76.85,37.98], [-76.88,37.99], [-76.93,38.09], [-77.02,38.12], [-77.06,38.17],
    [-77.13,38.17], [-77.06,38.15], [-77.03,38.1], [-76.96,38.09], [-76.93,38.06], [-76.92,37.98], [-76.88,37.97],
    [-76.8,37.89], [-76.72,37.79], [-76.68,37.79], [-76.67,37.76], [-76.61,37.74], [-76.55,37.63], [-76.43,37.62],
    [-76.4,37.59], [-76.28,37.57], [-76.39,37.53], [-76.3,37.49], [-76.29,37.52], [-76.27,37.52], [-76.28,37.46],
    [-76.24,37.45], [-76.26,37.34], [-76.28,37.32], [-76.32,37.39], [-76.37,37.38], [-76.42,37.44], [-76.43,37.42],
    [-76.4,37.39], [-76.43,37.4], [-76.45,37.38], [-76.4,37.34], [-76.44,37.32], [-76.39,37.32], [-76.37,37.29],
    [-76.38,37.27], [-76.5,37.25], [-76.73,37.49], [-76.78,37.54], [-76.8,37.5], [-76.69,37.41], [-76.61,37.3],
    [-76.47,37.21], [-76.39,37.23], [-76.37,37.18], [-76.32,37.16], [-76.29,37.13], [-76.34,37.1], [-76.27,37.1],
    [-76.28,37.03], [-76.43,36.98], [-76.45,37.03], [-76.61,37.12], [-76.61,37.17], [-76.63,37.22], [-76.65,37.23],
    [-76.73,37.22], [-76.74,37.2], [-76.77,37.23], [-76.86,37.26], [-76.86,37.32], [-76.88,37.27], [-76.93,37.25],
    [-76.99,37.32], [-77.06,37.29], [-77.09,37.33], [-77.14,37.32], [-77.25,37.35], [-77.28,37.33], [-77.26,37.31],
    [-77.09,37.29], [-77.07,37.27], [-77.02,37.3], [-77,37.29], [-76.97,37.24], [-76.89,37.21], [-76.8,37.21],
    [-76.76,37.16], [-76.72,37.15], [-76.69,37.19], [-76.67,37.19], [-76.66,37.04], [-76.57,37.03], [-76.59,37.01],
    [-76.53,36.98]
  ],
  [
    [-75.9,37.13], [-75.89,37.28], [-75.87,37.29], [-75.85,37.27], [-75.88,37.22], [-75.86,37.19], [-75.81,37.21],
    [-75.82,37.19], [-75.89,37.12], [-75.93,37.11]
  ],
  [
    [-75.15,38.21], [-75.09,38.3], [-75.19,38.09], [-75.33,37.89], [-75.38,37.86], [-75.4,37.87], [-75.36,37.87],
    [-75.35,37.89], [-75.37,37.9], [-75.37,37.91], [-75.33,37.92], [-75.2,38.1]
  ],
  [[-75.62,37.57], [-75.6,37.58], [-75.6,37.56], [-75.67,37.48]],
  [
    [-76.01,38.03], [-75.98,37.99], [-76,37.95], [-76.02,37.96], [-76.03,37.91], [-76.03,37.95], [-76.04,37.95],
    [-76.05,37.99], [-76.01,37.99], [-76,38], [-76.04,38.03]
  ],
  [[-76.03,38.15], [-76.08,38.16], [-76.05,38.2], [-76.02,38.18]],
  [[-75.35,37.95], [-75.35,37.93], [-75.39,37.91], [-75.41,37.9]],
  [[-76.05,38.11], [-76.02,38.13], [-76.01,38.07], [-76.06,38.09], [-76.04,38.09]]
];

function paymentScenes(x) {
  const scale = 9.5;
  function pair(y, inVirginia) {
    const moll = person(x + (inVirginia ? 109 : -109), y, {
      pose: "reach", tint: red, dress: "gown", hat: "bonnet", flip: inVirginia, scale,
    });
    const man = person(x + (inVirginia ? -109 : 109), y, {
      pose: inVirginia ? "reach" : "cheer", tint: inVirginia ? green : blue, hat: "long", flip: !inVirginia, scale,
    });
    const coins = [0, -21, 21].map((dx, i) => times(4 - i, j =>
      shape(ring(x + dx, y - scale * 9.2 - 3 - j * 2.8, 10, 3.4), "metal", "#c7d2d1")));
    return group(line([[x - 175, y], [x + 175, y]], 1.7), moll, man, table(x, y, { w: 15, scale }), coins);
  }
  return group(
    shape(box(931, 13, 457, 934), "interior", "#f8edd4"),
    pair(289, true), pair(757, false),
    [376, 448, 520].map(y => [-1, 1].map(side =>
      line([[x + side * 182, y], [x + side * (y === 448 ? 112 : 76), y]], 1.2, "rail"))),
    shape(ring(x, 448, 101, 91, 50), "metal", "#a7babd"),
    shape(ring(x, 448, 92, 82, 50), "interior", "#f8f0dc"),
    shape(ring(x, 448, 86, 76, 50), "interior", "#f8f0dc"),
    line([[x - 175, 830], [x + 175, 830]], 1.4),
  );
}

function bay() {
  const p = flat([0, 0, 930, 960], bounds);
  const controls = waters.map(([id, lon, lat]) => ({ id, lon, lat, at: p.at(lon, lat) }));
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 38, scale: { distance: 20, units: "mi" } });
  assert.ok(fit.maxResidual < 4 && fit.inversions.length === 0);
  const anchors = Object.fromEntries(controls.map(c => [c.id, c.at]));
  const settlements = Object.fromEntries(waters.map(([id, , , , offset]) => [id, { at: anchors[id], offset, major: true, kind: "illustrated" }]));
  const channels = Object.values(anchors).map(([x, y], i) => group(
    shape(ring(x, y, 10, 10, 20), "interior", "#fbf2d7"),
    shape(ring(x, y, 5.5, 5.5, 16), "interior", [brown, blue, red, green][i]),
  ));
  const [york, potomac, crossing, creek] = waters.map(w => w[0]);
  const visits = [
    ["mother", york, "His mother and hers", "3046–3053, 3146–3151, 3390–3411",
      "Moll comes up the York with her third husband. His mother’s story reveals that the couple share a mother. Moll knows first. Only later does the older woman recognise her daughter.", 2, "shared"],
    ["sighting", potomac, "She lets them pass", "11321–11337, 11345–11374",
      "Transported with James, Moll lands near her brother’s new home. Mrs Owen knows the son’s name, Humphrey, and only guesses the father’s. Moll recognises both men. She lets them pass in silence.", 3, "owen"],
    ["sloop", crossing, "A ship already gone", "11621–11652, 11668–11684",
      "A five-day passage brings them to Maryland too late for the Carolina ship. Moll only thinks the landing is called Philip’s Point. She never names the waters beyond the bay. " +
      "They buy an English woman and a Black man.", 4, "purchases"],
    ["letter", creek, "A letter to his father", "11702–11708, 11730–11736, 11789–11795, 11835–11846, 11910–11922",
      "Returning without James, Moll takes a creek behind her brother’s land. Humphrey opens the letter addressed to his father. Satisfied that she is his mother, he reads the will, then pays her £100. The property lies elsewhere, on the York.", 5, "silver"],
    ["cousin", crossing, "What crosses the bay", "11924–11953, 12045–12053",
      "Humphrey stays behind. His sloop takes Moll back in two days. " + account + " James learns the relationship after her brother dies.", 4, "cousin"],
  ].map(([id, place, label, loc, note, source, event]) => ({
    id: "bay/" + id, place, label, ...evidence(loc, note), refs: [0, source],
    links: [{ label: "In the telling", hash: "#moll-flanders-timeline?event=" + event }],
  }));
  const passages = [
    { from: york, to: potomac, directed: true, break: "Lines 3730–3754 and 11245–11325. Moll returns to England. A second Atlantic voyage brings her back with James." },
    { from: potomac, to: crossing, mode: "sea", via: [[490, 520]] },
    { from: crossing, to: creek, directed: true, break: "Lines 11639–11686 and 11702–11708. The sloop enters unnamed waters. Moll settles in Maryland and later crosses back without James." },
    { from: creek, to: crossing, directed: true, mode: "sea", via: [[496, 663], [507, 621], [504, 562]] },
  ];
  const centre = 1160;
  const titles = {
    "Maryland": [...p.at(-75.9167, 38.8), 0, 24, "region"],
    "Moll and James buy two people": [666, 220, 0, 18, "chamber"],
    "An English woman and a Black man": [666, 247, 0, 16, "warning"],
    "Nearly fifty acres cleared": [683, 342, 0, 19, "chamber"],
    "Only a little tobacco": [683, 369, 0, 17, "warning"],
    "Virginia": [120, 441, 0, 23, "region"],
    "Atlantic Ocean": [798, 648, -59, 24, "sea"],
    "A first glimpse": [112, 372, 0, 22, "chamber"],
    "Her son walks past": [112, 399, 0, 17, "warning"],
    "A second approach": [159, 569, 0, 21, "chamber"],
    "The letter reaches him": [159, 599, 0, 17, "warning"],
    "The inheritance": [151, 709, 0, 22, "chamber"],
    "His grandmother’s will": [151, 738, 0, 17, "warning"],
    "Humphrey pays Moll": [centre, 64, 0, 24, "chamber"],
    "Her son": [centre, 335, 0, 29, "warning"],
    "£100": [centre, 465, 0, 49, "chamber"],
    "First year’s silver": [centre, 567, 0, 23, "chamber"],
    "James hears of a cousin": [centre, 802, 0, 26, "warning"],
    "Only after her brother dies": [centre, 873, 0, 19, "chamber"],
    "does she name him as her son.": [centre, 902, 0, 19, "chamber"],
  };
  const limits = "Named waters stand for the journeys. The modern river mouths locate neither a house nor a landing. The map stops at the bay where Moll leaves her course unnamed. Her two hundred miles are her estimate (lines 11630–11644).";
  return {
    name: "Silver across the bay", sources: geoSources, anchors,
    note: "In Virginia Humphrey pays his mother. In Maryland James sees the silver and hears of a cousin. The two scenes imagine their gestures, clothes and tables (lines 11910–11953). The sum is the first year’s payment. The will includes the people working on the estate (11835–11843). The Maryland captions summarise lines 11668–11684. The lines at sea are schematic. Natural Earth supplies the modern shore and GeoNames (CC BY 4.0) the river mouths, bay and Maryland’s Eastern Shore.",
    geography: {
      chart: "land", climate: "none", compass: [803, 830], cartouche: [200, 127], panels: { x: [930] },
      scale: { ...fit.scale, width: +fit.scale.width.toFixed(1), label: "20 miles at 38° N" },
    },
    scene: group(channels, paymentScenes(centre)), land: { coast: shores(p, shore) },
    places: { settlements, titles, regions: { "Chesapeake Bay": [0, 0, 930, 960], "The silver": [930, 0, 470, 960] } },
    passages,
    books: book(limits, [{
      name: "Moll", major: true, stops: visits.map(v => v.place), visits,
      time: "Lines 3046–11953", note: "Two visits to Virginia bring Moll first to her mother and then to her son. Return with her across the bay to see what she tells James.", refs: geoSources.map((_, i) => i),
    }], geoSources),
  };
}

function timeline() {
  const tracks = [
    ["match", "Five marriages", "And their terms", blue],
    ["moll", "Moll", "What she knows", red],
    ["family", "Other voices", "What they hear", green],
    ["purse", "The reckoning", "Money and goods", brown],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  // One step per selected passage. Neither the prison flash-forward nor
  // the survey of eight years at the end advances a historical calendar.
  const readings = [
    ["cover", "family", "A penitent death", "33–37", "The title promises a penitent death. It counts five marriages and eight years as a transported felon.", "revelation"],
    ["alias", "moll", "A name withheld", "226–238", "Moll fears the records of Newgate and the Old Bailey could betray her. She offers an alias."],
    ["robin", "match", "1 · Robin", "2053–2060", "Robin marries Moll. She keeps her history with his elder brother to herself."],
    ["widow", "purse", "About £1,200", "2071–2085", "After five years Robin dies. His parents take both children. Moll counts what she has left."],
    ["draper", "match", "2 · Draper", "2150–2166", "She chooses a husband who trades in cloth. His taste for living like a gentleman outruns their means."],
    ["abroad", "purse", "Pawned linen", "2245–2262", "A letter from France lets her recover the linen her husband pawned. With him abroad, she doubts her freedom to remarry."],
    ["third", "match", "3 · Planter", "2925–2936, 3046–3053", "Each expects a richer spouse. After a fortnight Moll raises the question of her fortune. They go to Virginia and live with his mother."],
    ["shared", "moll", "My own brother", "3146–3151", "Her mother-in-law’s story reveals that the couple share a mother. Moll has borne two children and is expecting another.", "discovery"],
    ["daughter", "family", "A daughter", "3390–3411", "Moll tells her mother who she is. The older woman recognises the girl she bore in Newgate and counts three children of the marriage, two alive.", "revelation"],
    ["storm", "purse", "Damaged goods", "3730–3754", "Moll leaves Virginia after eight years. She is in London when she hears that much of her cargo has been spoiled."],
    ["james", "match", "4 · James", "5108–5111", "They go farther into the country for a private wedding. This is the Lancashire husband who will see the silver."],
    ["fraud", "purse", "Double fraud", "5257–5260", "He has no estate. She has no fortune of the size he expected. Moll calls the deception mutual."],
    ["bank", "match", "5 · Bank clerk", "6548–6553", "The innkeeper plays several parts at the wedding to her friend from the bank."],
    ["window", "moll", "The second rider", "6582–6603", "At Brickhill her new husband is downstairs. Through the window she recognises James by his clothes, horse and face. Then she hears him. She records no answering recognition.", "discovery"],
    ["loss", "purse", "A clerk defaults", "6735–6752", "Her husband sinks into melancholy and dies after a fellow clerk loses his money. Moll is forty-eight."],
    ["prison", "moll", "Newgate", "9680–9688, 9914–9919", "She returns to her birthplace a prisoner. She sees the same man she recognised through the window at Brickhill."],
    ["penitent", "family", "The governess", "10123–10135", "Moll and the minister agree her governess repents. Only a report tells Moll that the change lasted until death."],
    ["hood", "match", "The hood falls", "10480–10491", "Moll changes her voice. After the keeper leaves, she drops her hood. Now it is James’s turn to recognise a spouse.", "revelation"],
    ["terms", "match", "Bound for life", "10986–10995", "Moll reports five years for herself. Still untried, James must give security never to return to England."],
    ["owen", "moll", "Humphrey", "11345–11374", "Mrs Owen knows the son’s first name and guesses his father’s. Moll recognises her own son beside her brother and lets them pass without speaking.", "discovery"],
    ["purchases", "purse", "Two people bought", "11668–11684", field],
    ["mother", "family", "He calls her mother", "11730–11736, 11752–11762, 11789–11795", "Humphrey opens the letter to his father. He calls her mother when they meet. Further particulars remove his doubts.", "revelation"],
    ["aunt", "moll", "An aunt in public", "11811–11818", "Moll hears Humphrey call her his aunt before his tenants. She stays near him to avoid living under the same roof as his father."],
    ["will", "purse", "The will", "11835–11848", trust],
    ["watch", "moll", "A stolen watch", "11894–11900", "Moll gives Humphrey a gold watch and leaves out the story of how she stole it in London."],
    ["silver", "purse", "£100 in silver", "11910–11922, 11829–11835", silver],
    ["cousin", "family", "A cousin", "11924–11953", account, "revelation"],
    ["count", "purse", "On his fingers", "11995–12016", "The cargo from England prompts a second reckoning. James counts £100 a year from the York. Moll has yet to tell the reader when she explained the relationship."],
    ["death", "moll", "News at landing", "12024–12036", "Moll goes to collect another year’s income. On landing she hears that her brother has died. Humphrey pays her another £100.", "death"],
    ["son", "family", "Her son", "12045–12053", son, "revelation"],
    ["return", "match", "Both in England", "12057–12067", ending],
  ];
  const events = readings.map(([id, track, name, loc, note, kind = "milestone"], i) => ({
    id, name, track, kind, major: true, books: [title], readingOrder: i + 1, t: i + 1, segment: "memoir",
    date: "Line " + loc.split("–")[0], ...evidence(loc, note),
  }));
  function join(from, to, label, kind, note) {
    const ends = [from, to].map(id => readings.find(r => r[0] === id)[3]);
    return { from, to, label, kind, books: [title], ...evidence(ends.join(", "), note) };
  }
  const links = [
    join("shared", "daughter", "One mother", "convergence", "What Moll has understood in private, her mother now acknowledges aloud."),
    join("fraud", "count", "A fortune after all", "divergence", "With the goods before him James revises his judgement of the Lancashire marriage."),
    join("window", "hood", "Recognition", "foreshadow", "At the inn she sees him. In prison she lets him see her."),
    join("mother", "aunt", "Before the tenants", "divergence", "He knows who she is when he presents her to the tenants as his aunt."),
    join("silver", "cousin", "Same silver", "convergence", "The pieces of eight come home with Moll. She changes the relationship she claims to the payer."),
    join("cousin", "son", "One steward", "divergence", "The supposed cousin and the son are Humphrey. Moll explicitly makes her brother’s death the condition of disclosure."),
  ];
  const limits = "The numbers count marriages as Moll reports them. Their legal force remains open. The memoir dates the disclosure to after her brother’s death. Its position in the telling cannot date it against James’s later inventory.";
  const stops = events.map(e => e.name);
  return {
    name: "A son called a cousin",
    note: "Humphrey calls Moll his mother in private and his aunt before the tenants. She brings him into her own account as a cousin. Follow the silver to the later identification of her son.",
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Order of telling", cartouche: [700, 43],
      tracks, events, links,
      annotations: [
        { at: [285, 188], width: 352, title: "Who knows first?", text: "At line 3146 Moll recognises her brother. At 3390 she explains their kinship to their mother." },
        { at: [1024, 188], width: 275, title: "A change of name", text: "At 11936 James hears of a cousin. At 12045 Moll tells us when she called the same man her son.", kind: "warning" },
        { at: [649, 565], width: 291, title: "A proof of penitence", text: "At 10133 Moll has to rely on a report to say that her governess repented to the end." },
        { at: [760, 742], width: 299, title: "The price of a marriage", text: "At 5257 Moll calls their match a double fraud. By 12015 James thinks he married a fortune." },
      ],
      chronology: {
        basis: "The steps follow selected passages from the title page to the resolution in England. Line numbers count from the header of Gutenberg 370, revised 3 September 2026.",
        travel: "Moll announces boarding in lines 10426–10442 before returning to the prison. The ship at 11053–11057 belongs to the same voyage.",
        uncertainty: "James sees the first £100 before the disclosure. The later inventory follows the arrival of a cargo. Lines 12024–12053 look back, leaving the exact order of the inventory and disclosure open.",
        refs: [0],
      },
      scale: { unit: "passage", xLeft: 161, xRight: 1362, segments: [{ id: "memoir", t0: 0, t1: events.length + 1, mode: "linear", weight: 1 }] },
      axis: { ticks: events.filter((_, i) => i % 3 === 0).map(e => ({ t: e.t, label: e.date, segment: "memoir", major: true })) },
      dynamic: {
        defaultProjection: "reading", projections: ["reading"], timeUnit: "Passage", bookOrder: [title],
        presets: [
          { id: "all", label: "The whole account", projection: "reading" },
          { id: "names", label: "Known and spoken", projection: "reading", trackIds: ["moll", "family"] },
          { id: "money", label: "Husbands and money", projection: "reading", trackIds: ["match", "purse"] },
        ],
      },
    },
    books: book(limits, [{ name: "Moll’s account", stops, refs: [0], note: "Read the changes of name and fortune in the order Moll tells them, from lines 33 to 12067." }]),
  };
}

function itinerary() {
  const name = "Eight years on either side";
  const panels = [
    { id: "first", label: "Virginia", unit: "year" },
    { id: "east", label: "Homeward", unit: "step" },
    { id: "west", label: "Transport", unit: "step" },
    { id: "water", label: "The bay", unit: "step" },
    { id: "last", label: "Maryland", unit: "year" },
  ];
  const stations = [
    ["york", "York River", "Her third husband"],
    ["ireland", "Kinsdale", "About thirteen days"],
    ["haven", "Milford Haven", "The ship goes on"],
    ["london", "London", "News of the cargo"],
    ["bristol", "Bristol", "The ship’s port"],
    ["bath", "Bath", "A diversion"],
    ["thames", "The Thames", "Bugby’s Hole"],
    ["gravesend", "Gravesend", "About ten days"],
    ["downs", "The Downs", "10 April"],
    ["bay", "An Irish bay", "At most five days"],
    ["coast", "Virginia coast", "42 days from Ireland"],
    ["potomac", "Potomac", "The first plan"],
    ["point", "Philip’s Point?", "Carolina ship gone"],
    ["farm", "Maryland", "With the Quaker"],
    ["creek", "Rappahannock", "By an unnamed creek"],
  ].map(([key, name, sublabel], i) => ({ id: "at-" + key, name, sublabel, row: i + 1 }));
  const samples = [], legs = [];
  function visit(panel, place, id, label, kind, loc, note, extra = {}) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const at = stations.find(s => s.id === "at-" + place);
    const position = samples.filter(s => s.panelId === panelId).length + 1;
    const mark = {
      id, stationId: at.id, place: at.name, row: at.row, kind, label, panelId, unit, clock,
      travelerId: "moll", order: samples.length + 1, position, evidence: "primary", books: [title],
      ...evidence(loc, note), ...extra,
    };
    at.note ||= mark.locator + " · " + note;
    const prev = samples.at(-1);
    if (prev) legs.push({ from: prev.id, to: id, locator: prev.locator + " · " + mark.locator, refs: [0], note,
      ...(mark.breakBefore && { uncertain: true }) });
    samples.push(mark);
  }
  visit(0, "york", "virginia", "Eight years", "dwell", "3046–3053, 3730–3732",
    "Moll arrives with her third husband. When she leaves him in August she says she has spent eight years in Virginia.", { position: 0, end: 8 });
  visit(1, "ireland", "kinsdale", "Storms intervene", "arrival", "3734–3741",
    "They reach the English coast in thirty-two days but a storm drives them to Ireland. Moll gives the port as Kinsdale and the stay as about thirteen days.");
  visit(1, "haven", "ashore", "Moll gets off", "arrival", "3740–3748",
    "The ship puts in at Milford Haven. Moll takes her clothes, papers and money ashore. The damaged vessel is bound for Bristol.");
  visit(1, "london", "report", "Spoiled cargo", "arrival", "3750–3754",
    "It takes her about three weeks to reach London. Here she hears that the ship has made Bristol with much of the cargo spoiled.");
  visit(1, "bristol", "goods", "After her goods", "stop", "3768–3770",
    "The damaged goods bring Moll to Bristol by a different route from the ship.");
  visit(1, "bath", "pleasure", "A side trip", "stop", "3769–3774",
    "Moll takes a diversion to Bath while tending to her business in Bristol.");
  visit(2, "thames", "transport", "With James", "departure", "10426–10442, 10986–10995, 11048–11057, 11245–11248",
    "Years later, James goes aboard under guard. Moll waits three weeks aboard. Her earlier boarding story anticipates this voyage. Moll names a five-year term for herself and a lifetime ban on return for James.", { breakBefore: true, breakLabel: "Years later" });
  visit(2, "gravesend", "shore", "A night ashore", "stop", "11245–11252, 11266–11270",
    "The ship lies here for about ten more days. The couple spend one night ashore and return in the morning.");
  visit(2, "downs", "farewell", "They sail", "departure", "11272–11281",
    "They part from the governess in the Downs and sail on 10 April. The gale interrupts the Atlantic passage.");
  visit(2, "bay", "restart", "Sail again", "departure", "11278–11292",
    "The ship anchors near a river whose name Moll cannot remember. They stay no more than five days. The count of forty-two days begins when they sail again.");
  visit(2, "coast", "crossing", "After 42 days", "arrival", "11289–11313",
    "Moll ends the count at the Virginia coast. A planter buys the pair in a formal sale and gives them papers releasing them from his service.");
  visit(2, "potomac", "potomac", "No settlement", "stop", "11321–11337, 11345–11374",
    "They change their minds about settling here. Moll sees Humphrey and his father near the landing and lets them pass without identifying herself.");
  visit(3, "point", "late", "Five days’ sail", "arrival", "11621–11628, 11639–11652",
    "They cross to Maryland by sloop in five days. The Carolina ship left three days earlier. Moll is unsure of the name Philip’s Point.");
  visit(3, "farm", "land", "The land", "stop", "11659–11684",
    field, { visit: 1 });
  visit(3, "creek", "payment", "£100 · son", "stop", "11702–11708, 11835–11843, 11910–11926",
    "She comes up the Rappahannock and a creek to reach the family. During a stay of about five weeks Humphrey pays her £100 from the York River estate.");
  visit(3, "farm", "home", "£100 · cousin", "arrival", "11924–11953",
    "She returns in two days. " + account, { visit: 2 });
  visit(4, "farm", "maryland", "Eight years", "dwell", "12018–12022",
    "Moll looks back over eight years on the new plantation. This includes the crossings just described. The account then returns to an earlier visit for another year’s income (lines 12024–12036).", { position: 0, end: 8, breakLabel: "Whole stay" });
  const limits = "Each bar starts at its own arrival. The Maryland bar looks back across the bay journeys. Steps in between give order alone. The cover’s eight years of transportation and Moll’s five-year term are separate claims (lines 33–37 and 10986–10995).";
  return {
    name, note: "Moll spends eight years in Virginia and another eight in Maryland. Her first stay ends with a damaged cargo. In the second she brings back £100 and lets James thank a cousin for her son’s care. " + limits,
    geography: {
      chart: "diagram", archetype: "itinerary", kicker: "Daniel Defoe · Moll Flanders",
      subtitle: "Two stays and the journeys between", edition: "Gutenberg 370 · lines 3046–12022",
      spec: {
        title: name, work: title, ordinate: "stop-sequence", stations, panels, samples, legs,
        travelers: [{ id: "moll", name: "Moll", color: blue, note: "Moll sails with different husbands on her two outward voyages." }],
        colophon: "Read the steps in order. Each eight-year bar measures a separate stay.",
        notes: ["Lines 11289–11292 · The 42 days start off Ireland.", "Lines 11924–11953 · The silver returns in two days."],
      },
    },
    books: book(limits),
  };
}

for (const [id, build] of [[companion, bay], [companion + "-timeline", timeline], [companion + "-itinerary", itinerary]]) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) continue;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = build();
  const { spec } = writeSheet(dir, { id, title, author: "Daniel Defoe", category: "Literary & historical",
    companion, preview: [0, 0, 1400, 960], sources: [pg], ...sheet });
  if (anchors) {
    // Bind names after the kit has checked the raw point spacing.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const [key, pin] of Object.entries(sheet.places.settlements)) pin.at = key;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec), limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
