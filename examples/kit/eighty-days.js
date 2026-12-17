// A map of real ground: "Around the World in Eighty Days", seen from above the
// North Pole so that the journey goes once round it, with India in a panel of its own.
// node examples/kit/eighty-days.js && node tools/build.js --spec .scratch/kit/eighty-days/map.json --out .scratch/eighty-days.html
//
// The coasts and rivers are Natural Earth 5.1.2 (public domain), traced once and kept
// beside this script: the world simplified to within 0.2 degrees, India to within 0.04.
// To trace them again, download these three files into one folder
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_land.geojson
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_rivers_lake_centerlines.geojson
// and run: node examples/kit/eighty-days.js --trace FOLDER
const fs = require("node:fs");
const path = require("node:path");
const M = require("../../tools/kit/map");
const K = require("../../tools/kit/shapes");
const { finish, writeJSON } = require("../../tools/kit/write");

// 1. The frames. A line at x = 952 splits the sheet into two panels; each map is cut to its own.
const SPLIT = 952, LEFT = M.panel(-10, -10, SPLIT, 970), RIGHT = M.panel(SPLIT, -10, 1410, 970);
const globe = M.polar([476, 482], 464, { edge: -10, up: 180 }); // London below the pole, the Pacific above it
const india = M.conic([SPLIT + 6, 8, 1394 - SPLIT - 6, 944], [72.2, -2.8, 89, 31.5]);
const INDIA = [66, -25, 96, 34];

const COAST = path.join(__dirname, "eighty-days-coast.json");
if (process.argv[2] === "--trace") {
  const file = (name) => path.join(process.argv[3], name + ".geojson");
  writeJSON(COAST, {
    world: M.trace(file("ne_110m_land"), [-180, -62, 180, 90], { reach: 0.2, islands: 2 }).land,
    india: M.trace(file("ne_50m_land"), INDIA, { reach: 0.04, islands: 0.05 }).land,
    rivers: M.trace(file("ne_50m_rivers_lake_centerlines"), INDIA, { reach: 0.04, names: ["Ganges", "Yamuna", "Narmada", "Godävari", "Mahäna Nadï", "Krishna", "Brahmaputra"] }).rivers,
  });
  process.exit();
}
const coast = JSON.parse(fs.readFileSync(COAST, "utf8"));

// 2. Where things are, in degrees east and north. Kholby and Pillaji are Verne's own.
const at = {
  London: [-0.13, 51.51], Paris: [2.35, 48.86], Turin: [7.69, 45.07], Brindisi: [17.94, 40.63], Suez: [32.55, 29.97], Aden: [45.03, 12.79],
  Bombay: [72.83, 18.94], Burhampoor: [76.23, 21.31], Rothal: [80.86, 24.86], Kholby: [81.1, 25.06], "Pagoda of Pillaji": [81.42, 25.3], Allahabad: [81.85, 25.44], Benares: [83.0, 25.32], Calcutta: [88.36, 22.57],
  Singapore: [103.85, 1.29], "Hong Kong": [114.17, 22.3], Shanghai: [121.6, 31.0], Nagasaki: [129.87, 32.75], Yokohama: [139.64, 35.44],
  "San Francisco": [-122.42, 37.77], Ogden: [-111.97, 41.22], "Fort Kearney": [-99.0, 40.65], Omaha: [-95.94, 41.26], Chicago: [-87.63, 41.88], "New York": [-74.0, 40.71],
  Queenstown: [-8.29, 51.85], Dublin: [-6.26, 53.35], Liverpool: [-2.98, 53.41],
};
// Each leg: how it was travelled, then the stops and bends in between.
const LEGS = [
  ["rail", "London", [1.3, 51.1], [1.85, 50.95], "Paris", [5.04, 47.32], [5.92, 45.57], [6.66, 45.2], "Turin", [11.34, 44.5], [13.5, 43.6], [15.55, 41.46], "Brindisi"],
  ["sea", "Brindisi", [19.5, 38.5], [24, 34.5], [30, 31.9], [32.3, 31.2], "Suez", [34.5, 27], [38, 21], [41.5, 15], "Aden", [52, 14.5], [62, 17], [70, 18.8], "Bombay"],
  ["rail", "Bombay", [73.5, 19.65], [75.78, 21.05], "Burhampoor", [77.76, 22.61], [79.95, 23.18], [80.39, 23.83], [80.86, 24.86], "Kholby"],
  ["foot", "Kholby", "Pagoda of Pillaji", "Allahabad"],
  ["rail", "Allahabad", "Benares", [85.2, 24.9], [87.86, 23.23], "Calcutta"],
  ["sea", "Calcutta", [88.2, 21], [90, 17], [94, 11], [97.5, 6.5], [100.3, 3], "Singapore", [105.5, 4], [109, 9], [112, 15], "Hong Kong", [117, 23.5], [120, 26.5], "Shanghai", [125, 31.5], "Nagasaki", [132, 33], [136, 33.6], "Yokohama",
    [150, 39], [165, 42], [180, 43.2], [195, 43], [210, 41.5], [225, 39.5], "San Francisco"],
  ["rail", "San Francisco", [-121.5, 38.58], [-119.8, 39.53], [-116, 40.8], "Ogden", [-109.46, 41.53], [-106.2, 41.9], [-104.82, 41.14], [-102.26, 40.99], "Fort Kearney"],
  ["foot", "Fort Kearney", "Omaha"],
  ["rail", "Omaha", "Chicago", [-80, 40.44], [-77, 40.3], "New York"],
  ["sea", "New York", [-65, 41.5], [-50, 44], [-35, 48], [-20, 51], "Queenstown"],
  ["rail", "Queenstown", [-7.8, 52.6], "Dublin"],
  ["sea", "Dublin", [-5, 53.4], "Liverpool"],
  ["rail", "Liverpool", [-2.44, 53.1], [-1.26, 52.37], "London"],
];
const ROAD = { rail: "rail", sea: "sealane", foot: "track" };
const deg = (s) => (typeof s === "string" ? at[s] : s);
// India is drawn twice: small on the globe and large in the panel.
const inIndia = (s) => deg(s)[0] > 70 && deg(s)[0] < 90 && deg(s)[1] > 15;
// Steamer lanes are drawn faint, so a voyage is laid five times side by side.
const road = (p, kind, stops) => {
  const points = M.path(p, stops.map(deg), { step: 10 });
  return kind === "sea" ? [-1.6, -0.8, 0, 0.8, 1.6].map((d) => ({ kind: "sealane", points: K.offset(points, d).map((v) => v.map(K.round)) })) : [{ kind: ROAD[kind], points }];
};

const land = {
  coast: [...M.shores(globe, coast.world, { box: LEFT, smallest: 8 }), ...M.shores(india, coast.india, { box: RIGHT, smallest: 4 })],
  rivers: M.streams(india, coast.rivers, { box: RIGHT }),
  ridges: [
    // Ranges the text names on the way: Mont Cenis, the Wahsatch and the Rocky Mountains.
    M.path(globe, [[6.2, 44.6], [7, 45.5], [9, 46.4], [11.5, 47], [13.5, 47.2]]),
    M.path(globe, [[-111.7, 42.2], [-111.5, 40.2]]), M.path(globe, [[-114.5, 48.8], [-110.6, 45.2], [-107.2, 42.4], [-105.6, 39.6], [-106, 36.4]]),
    M.path(india, [[73.9, 18.3], [74.3, 16], [75.2, 13.2], [76.6, 10.6]]), // the Western Ghauts
  ],
  hills: [M.path(india, [[74.6, 22.9], [76.5, 23.3], [78.4, 23.6], [79.6, 24.1], [80.6, 24.7]])], // the Vindhias, crossed on the elephant
  forests: [M.path(india, [[79.4, 24.6], [80.6, 24.5], [81.6, 24.8], [81.9, 25.15], [81.2, 25.35], [80.1, 25.2]], { straight: true })], // Bundelcund
  roads: [...LEGS.flatMap(([kind, ...stops]) => road(globe, kind, stops)), ...LEGS.filter(([, ...s]) => s.every(inIndia)).flatMap(([kind, ...stops]) => road(india, kind, stops))],
};

// 3. Places. On the globe India's stops have no names; the panel names them.
const place = (p, name, offset, more) => ({ at: p.at(...at[name]), offset, ...more });
const small = { minZoom: 2 };
const settlements = {
  London: place(globe, "London", [-12, 14], { major: true, kind: "capital" }), Paris: place(globe, "Paris", [8, 4], small), Turin: place(globe, "Turin", [8, 4], small), Brindisi: place(globe, "Brindisi", [8, 4], small),
  Suez: place(globe, "Suez", [-8, 12], { kind: "port" }), Aden: place(globe, "Aden", [-4, 15], { kind: "port" }),
  Bombay: place(india, "Bombay", [9, 15], { kind: "port" }), Burhampoor: place(india, "Burhampoor", [8, 10]), Allahabad: place(india, "Allahabad", [-12, -9]), Benares: place(india, "Benares", [8, -8]), Calcutta: place(india, "Calcutta", [8, 12], { major: true, kind: "port" }),
  Singapore: place(globe, "Singapore", [-12, 6], { kind: "port" }), "Hong Kong": place(globe, "Hong Kong", [-10, 10], { kind: "port" }), Shanghai: place(globe, "Shanghai", [-10, -7]), Nagasaki: place(globe, "Nagasaki", [8, 4], small), Yokohama: place(globe, "Yokohama", [8, 12], { kind: "port" }),
  "San Francisco": place(globe, "San Francisco", [-10, 10], { kind: "port" }), Ogden: place(globe, "Ogden", [8, 4], small), "Fort Kearney": place(globe, "Fort Kearney", [8, 4], small), Omaha: place(globe, "Omaha", [8, 4], small), Chicago: place(globe, "Chicago", [8, 4], small), "New York": place(globe, "New York", [-10, 10], { kind: "port" }),
  Queenstown: place(globe, "Queenstown", [-10, 4], small), Dublin: place(globe, "Dublin", [8, 4], small), Liverpool: place(globe, "Liverpool", [-12, -6]),
};
const estimates = { Kholby: india.at(...at.Kholby), "Pagoda of Pillaji": india.at(...at["Pagoda of Pillaji"]) };

// 4. The route as the reader draws it. Each leg bends through its own points, and the
// jumps into the panel and back are marked as breaks.
const stops = LEGS.flatMap(([, ...s], i) => s.filter((p) => typeof p === "string").slice(i ? 1 : 0));
const where = { ...settlements, ...Object.fromEntries(Object.entries(estimates).map(([k, v]) => [k, { at: v }])) };
const passages = LEGS.flatMap(([kind, ...s]) => {
  const p = s.every(inIndia) ? india : globe, out = [];
  let from = s[0], via = [];
  for (const q of s.slice(1)) {
    if (typeof q !== "string") { via.push(p.at(...q)); continue; }
    out.push(via.length ? { from, to: q, via: M.simplify(via, 3).slice(0, 8), mode: kind === "sea" ? "sea" : "land" } : { from, to: q, via: [where[from].at.map((v, k) => (v + where[q].at[k]) / 2)], mode: kind === "sea" ? "sea" : "land" });
    from = q;
    via = [];
  }
  return out;
}).map((x) => (x.from === "Aden" ? { from: "Aden", to: "Bombay", directed: true, break: "From Aden the route goes on in the panel of India." } : x.from === "Calcutta" && x.to === "Singapore" ? { from: "Calcutta", to: "Singapore", directed: true, break: "From Calcutta it returns to the globe." } : x));

// 5. Words on the sea: the ships, and the Daily Telegraph's reckoning that started the wager.
// The atlas draws every ship one way, so only the Tankadere, a sailing pilot-boat, gets a picture.
const T = (text, lonlat, size, kind, angle = 0, p = globe) => [text, { at: p.at(...lonlat), size, angle, ...(kind && { kind }) }];
const titles = Object.fromEntries([
  T("Mongolia", [57, 10], 10, "sea"), T("Rangoon", [92, 5], 10, "sea"), T("Tankadere", [121, 19.6], 10, "sea"), T("General Grant", [172, 46.5], 11, "sea"), T("Henrietta", [-52, 51], 11, "sea"),
  T("EUROPE", [25, 54], 13, "polity", 0), T("ASIA", [95, 52], 16, "polity", 0), T("AFRICA", [20, 10], 14, "polity", 0), T("NORTH AMERICA", [-100, 50], 13, "polity", 0),
  T("PACIFIC OCEAN", [-170, 25], 15, "sea", 0), T("ATLANTIC OCEAN", [-38, 28], 15, "sea", 60), T("INDIAN OCEAN", [75, 2], 15, "sea", -70),
  T("Western Ghauts", [76.4, 15.2], 10, "range", 68, india), T("INDIA", [80.5, 28.6], 17, "polity", 0, india), T("Vindhias", [78, 23.2], 10, "range", 8, india), T("BUNDELCUND", [78.5, 24.55], 11, "polity", 0, india),
  T("Bay of Bengal", [85.5, 15], 13, "sea", 0, india), T("Arabian Sea", [73.4, 13], 13, "sea", -68, india),
  T("By elephant from Kholby", [79.9, 26.3], 10, "chamber", 0, india),
  ["The Daily Telegraph’s reckoning", { at: [196, 58], size: 12, kind: "polity" }],
  ...[["London to Suez, by rail and steamboat", 7], ["Suez to Bombay, by steamer", 13], ["Bombay to Calcutta, by rail", 3], ["Calcutta to Hong Kong, by steamer", 13], ["Hong Kong to Yokohama, by steamer", 6], ["Yokohama to San Francisco, by steamer", 22], ["San Francisco to New York, by rail", 7], ["New York to London, by steamer and rail", 9], ["Total", 80]]
    .map(([leg, days], i) => [`${leg} · ${days} days`, { at: [196, 84 + i * 19], size: i === 8 ? 11.5 : 10.5, kind: "chamber" }]),
]);

const PG = "https://www.gutenberg.org/cache/epub/103/pg103.txt";
module.exports = {
  id: "eighty-days", name: "Round the World Eastward", title: "Around the World in Eighty Days", author: "Jules Verne", category: "Adventure",
  note: "The large map looks down on the North Pole, with London below it; distances from the pole are true, and east runs anticlockwise, so Fogg’s eastward journey goes once round the pole. The panel on the right shows India about six times larger. Coasts and rivers are from Natural Earth. The stops are real places, except Kholby and the pagoda of Pillaji, which Verne invented. They stand where the text puts them: Kholby, where the unfinished line stops fifteen miles beyond Rothal and fifty miles short of Allahabad, and Pillaji about halfway on, past the Vindhias. The lines follow the railways and steamer lanes of 1872 only roughly.",
  sources: [PG, "https://www.naturalearthdata.com/"],
  geography: { chart: "land", climate: "none", panels: { x: [SPLIT] }, cartouche: [1176, 742], scale: { ...M.scale(globe, 1000), label: "1000 miles on the globe, from the pole" }, symbolScale: 0.62, ships: [[...globe.at(116.5, 20.5), 0.5]] },
  land,
  places: { settlements, estimates, titles, regions: { "The northern hemisphere": [0, 0, SPLIT, 960], India: [SPLIT, 0, 1400 - SPLIT, 960] } },
  passages,
  books: [{
    title: "Around the World in Eighty Days", sources: [PG],
    routes: [{ name: "Phileas Fogg", stops, refs: [0], time: "2 October to 21 December 1872", note: "He leaves the Reform Club on the evening of 2 October and is back in the last seconds of 21 December. He thinks he has lost by five minutes, but going east has gained him a day." }],
  }],
};
if (require.main === module) finish(module.exports);
