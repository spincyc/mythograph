// node tools/generators/eighty-days.js [data/eighty-days[-timeline|-itinerary]]
// One eastward turn, one arrival at the station, two readings of its date.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const M = require("../kit/map");
const K = require("../kit/shapes");
const { person } = require("../kit/figures");
const { world: shore } = require("../../examples/kit/eighty-days-coast.json");
const work = "around-the-world-in-eighty-days";
const plate = require("../../data/plates/travel.json")[work];
const coordinates = require("../../data/volume-locations.json")[work];
const { events: passages } = require("../../research/expansion-v3/eighty-days.json");
const group = "eighty-days";
const title = "Around the World in Eighty Days";
const sources = plate.sources.map(([, url]) => url);
const common = { title, author: "Jules Verne", companion: group, category: "Literary & historical",
  preview: [0, 0, 1400, 960], sources };
const books = (routes, limits = plate.limit) => [{ title, limits, sources, routes }];
const blue = "#205473", red = "#973a30", green = "#296047", ochre = "#86551e";
const passage = Object.fromEntries(passages.map(e => [e.id, e]));
function evidence(keys, note) {
  const refs = new Set();
  const parts = keys.split(" ").map(key => {
    if (key.startsWith("L")) {
      refs.add(0);
      return "Towle " + key.slice(1).replace("/", ", L");
    }
    const { locator } = passage[key];
    const row = plate.events.find(e => e[0].startsWith(locator));
    assert.ok(row, locator);
    refs.add(row[3] - 1);
    return locator;
  });
  return { locator: parts.join(" · "), refs: [...refs], note };
}
const departure = "Fogg consults his pocket almanac. On Saturday 21 December he must be back in the same room of the Reform Club by 8.45 p.m. The train leaves London at that hour on 2 October.";
const conflicting = "In Fogg’s notebook 9 October is Wednesday. A few lines later the narrator calls it Friday. Fogg records no gain or loss.";
const early = "The repairs end early. The clerk tells Passepartout the Carnatic will sail this evening. Fix keeps him from taking that news to Fogg.";
const solo = "Passepartout sails without Fogg and Aouda. The changed sailing in XIX and the empty quay next morning imply 6 November. XXII gives 7 November at 6.30 p.m.";
const split = "Fogg and Aouda find the Carnatic gone. With Fix they board the pilot boat Tankadere. Her distress signal brings a steamer alongside off Shanghai. The transfer comes to light only in XXIV.";
const watch = "At the 180th meridian the ship’s clock and Passepartout’s London watch both show nine. The twelve-hour face makes morning and evening look alike.";
const arrival = "The station clocks read 8.50 p.m. Fogg thinks it is Saturday and counts a loss of five minutes. He goes home. The wager requires him to reach the club.";
const proposal = "Aouda asks Fogg to marry her. At 8.05 p.m. the couple send Passepartout to ask the Reverend Samuel Wilson for a wedding tomorrow. They think tomorrow is Monday.";
const errand = "Passepartout leaves Wilson at 8.35 and runs home in three minutes. Tomorrow is Sunday. Today is still Saturday, and the wager is still alive.";
const finish = "The door opens at second 57. Fogg appears before second 60. The retelling in XXXVII gives the time to the minute as 8.45 p.m.";
const margin = "The narrator changes the station date to Friday 20 December. From Friday at 8.50 p.m. to Saturday at 8.45 p.m. the interval is 23 hours 55 minutes.";
const doubt = "The London watch has no date. Verne explains the extra day but leaves open why nobody checked the weekday sooner.";
const crossing = "XXIV · The two edges mark a single crossing. Its latitude is a drawing convention.";
const soloKeys = "hk change miss solo";
const splitKeys = "miss LXX/4055–4083 signal transfer";

// Engraved dials for the station reading and the limit fixed by the contract.
// Both show evening times. The day can only be read outside the dial.
function dial(x, y, minute) {
  const { place, group, line, shape, ring, turned, times } = K;
  function hand(angle, length, w) {
    const outline = [[0, 10], [-w, -length * .61], [0, -length], [w, -length * .61]];
    return shape(turned(outline, angle), "metal", "#302520");
  }
  return place(group(
    shape(ring(0, 0, 99, 99, 72), "metal", "#ad823f"),
    shape(ring(0, 0, 93, 93, 72), "interior", "#fff4d6"),
    times(60, i => {
      const hour = !(i % 5);
      return line(turned([[0, -90], [0, hour ? -74 : -85]], 6 * i), hour ? 3.4 : 1);
    }),
    hand((8 + minute / 60) * 30, 54, 5), hand(6 * minute, 80, 3.6),
    shape(ring(0, 0, 6), "metal", "#b47d24")
  ), x, y);
}

// Natural Earth v5.1.2, in longitude and latitude. Keep only features that
// read at 3.7 units per degree. The 110m land, rivers_lake_centerlines and
// lakes traces use kit/map.trace (rivers .42°, lakes .26°, Great Salt .13°).
// The Caspian comes from the hole in 110m land. Join the 10m river parts
// before simplifying to .2°. Retain the 10m junctions at Allahabad (XIV)
// and near Omaha (XXVI) on both the main and tributary rivers.
function terrain(frame) {
  const coast = M.shores(frame, shore, { smallest: 16 }).map(r => M.simplify(r, .95)).filter(r => r.length >= 3);
  const rivers = M.streams(frame, [
    [[82.4,30.41], [84.71,29.3], [87.66,29.15], [93.25,29.07], [95.27,29.83], [94.87,28.83], [95.38,27.9], [94.4,27.04], [89.92,25.87], [89.74,23.86], [90.51,22.78]],
    [[94.08,33.16], [96.94,31.97], [98.28,29.67], [99.24,25.67], [100.49,24.53], [100.17,23.11], [101.15,21.85], [100.12,20.42], [100.57,19.9], [102.18,20.05], [101.56,17.82], [103.96,18.24], [104.72,17.43], [105.96,13.86], [105.93,12.4], [104.95,11.59], [106.36,9.43]],
    [[90.33,47.65], [89.4,47.07], [84.36,47.73], [83.55,48.31], [83.88,49.35], [78.55,50.77], [73.38,54.88], [73.12,55.31], [74.71,56.2], [74.28,57.03], [68.22,58.17], [69.8,60.52], [65.41,62.85], [65.93,64.22], [65.37,65.17], [66.68,66.57], [71.47,66.66]],
    [[-124.84,56.76], [-123.54,56.04], [-117.78,56.05], [-116.54,58.29], [-111.41,59.01], [-111.57,59.85], [-113.46,61.24], [-119.77,61.33], [-123.02,62.24], [-125.03,64.69], [-128.67,65.72], [-130.53,67.31], [-133.83,67.52], [-135.31,69.37]],
    [[8.22,48.05], [12.03,49.03], [18.7,47.88], [19.07,45.52], [22.46,44.7], [22.94,43.82], [25.57,43.69], [28.05,44.41], [28.22,45.47], [29.6,45.29]],
    [[-55.08,-14.32], [-56.33,-14.86], [-55.93,-16.22], [-58.17,-20.18], [-57.13,-24.64], [-60.7,-32.05], [-60.25,-33.24], [-58.43,-33.99]],
    [[26.25,-11.74], [25.5,-9.46], [26.92,-7.92], [26.95,-5.01], [26.01,-3.74], [25.41,0.35], [22.35,2.13], [19.14,1.57], [16.41,-1.74], [15.75,-3.86], [12.32,-6.1]],
    [[107.98,54], [105.29,54.39], [106.25,56.49], [105.86,56.76], [114.94,60.73], [118.32,59.8], [129.74,61.91], [129.38,63.49], [124.8,65.02], [123.15,67.65], [125.94,70.43], [127.46,70.87], [127.11,71.83], [122.75,72.91]],
    [[90.79,34.3], [94.68,34.67], [97.03,33.24], [98.77,31.36], [99.23,28.43], [99.8,27.17], [100.47,27.57], [100.61,26.22], [102.9,26.39], [103.85,28.67], [105.82,28.88], [108.86,30.94], [110.83,30.92], [113.13,29.46], [114.3,30.59], [116.26,29.84], [119,32.15], [121.86,31.41]],
    [[33.21,0.26], [32.19,2.21], [31.37,2.19], [32.02,3.61], [31.67,5.93], [30.26,8.91], [32.24,10.22], [32.75,12], [32.49,15.63], [33.91,17.91], [33.38,19.42], [31.31,18.04], [30.49,19.02], [30.35,20.65], [32.9,23.66], [32.75,26], [30.85,27.77], [31.03,31.53]],
    [[-71.67,-15.34], [-71.66,-14.08], [-73.86,-12.5], [-74.34,-8.51], [-75.22,-7.18], [-73.04,-3.55], [-69.87,-4.32], [-66,-2.5], [-63.18,-4.04], [-61.81,-3.86], [-55.51,-1.95], [-54.53,-2.44], [-50.55,0.06]],
    [[-110.74,44.73], [-111.64,45.08], [-111.92,46.94], [-110.51,47.91], [-107.86,47.54], [-103.24,48.09], [-101.4,47.51], [-100.61,46.5], [-100.56,44.53], [-98.61,43], [-96.46,42.49], [-95.87,41.05], [-94.87,39.23], [-90.14,38.79], [-90.37,38.26], [-89.12,36.69], [-91.2,33.71], [-90.94,32.31], [-91.62,31.3], [-89.4,29.16]],
    // Ganges, Yamuna and North Platte–Platte from the 10m river layer.
    [[79.84,30.89], [79.72,30.51], [78.16,29.95], [78.26,28.37], [79.55,27.54], [80.6,26.17], [81.9,25.41], [82.84,25.12], [83.19,25.53], [84.37,25.77], [86.31,25.29], [87.49,25.4], [88.12,24.49], [88.97,24.16], [89.6,23.47], [90.01,22.49]],
    [[78.34,30.92], [77.58,30.43], [77.06,29.56], [77.75,27.38], [81.26,25.33], [81.9,25.41]],
    [[-106.43,40.43], [-106.34,41.02], [-107.05,41.89], [-106.86,42.47], [-106.2,42.88], [-105.4,42.84], [-104.71,42.27], [-102.12,41.32], [-100.79,41.21], [-99.55,40.7], [-98.57,40.75], [-96.9,41.46], [-95.87,41.05]],
  ]);
  const lakes = M.shores(frame, [
    [[106.58,52.8], [108.04,53.86], [109.51,55.73], [109.93,55.71], [109.66,54.72], [108.76,53.2], [105.24,51.52], [103.62,51.74]],
    [[-98.96,53.93], [-97.96,54.34], [-96.39,51.4], [-96.24,50.69], [-96.73,50.45], [-97.24,51.5], [-99.24,53.22]],
    [[-115,61.97], [-116.06,62.78], [-113.35,62.04], [-110.2,63.08], [-109.09,62.81], [-110.1,62.52], [-111.28,62.35], [-113.64,61.08], [-115.34,60.88], [-118.38,61.52], [-116.8,61.33]],
    [[-79.06,43.25], [-79.76,43.3], [-79.16,43.76], [-76.88,44.07], [-76.35,44.13], [-76.18,43.59], [-76.93,43.26]],
    [[-83.12,42.08], [-78.9,42.87], [-81.62,41.57], [-83.46,41.69]],
    [[-89.6,48.01], [-88.18,48.94], [-86.56,48.71], [-85.99,48.01], [-84.86,47.86], [-84.82,46.9], [-84.4,46.78], [-84.91,46.48], [-85.12,46.76], [-86.99,46.45], [-88.26,46.96], [-87.94,47.49], [-90.4,46.58], [-91.01,46.92], [-92.01,46.71]],
    [[33.85,0.13], [34.07,-1.06], [33.25,-1.96], [33.65,-2.3], [32.37,-2.49], [31.93,-2.71], [31.65,-2.33], [31.82,-0.64], [32.27,-0.06]],
    [[29.84,61.23], [30.85,61.78], [32.53,61.12], [32.94,60.64], [32.58,60.21], [31.11,59.93]],
    [[78.99,46.75], [78.45,46.3], [75.46,46.67], [74.28,46], [74.1,44.99], [73.44,45.61], [73.68,46.18], [74.94,46.82], [78.3,46.47]],
    [[30.81,-8.58], [29.19,-6.04], [29.28,-3.46], [29.6,-4.9], [29.95,-5.86], [29.72,-6.24], [30.53,-6.92], [31.19,-8.73]],
    [[35.26,-14.28], [34.71,-14.26], [34.32,-13.38], [34.03,-12.21], [34.26,-10.45], [34,-9.5], [34.52,-10.03], [34.94,-11.46], [34.69,-12.42]],
    [[35.71,62.28], [36.39,61.28], [35.35,60.95], [34.87,61.12], [35.58,61.09], [34.29,62.3], [35.46,62.26], [34.61,62.76]],
    [[-117.76,66.22], [-118.11,65.77], [-119.72,65.73], [-119.7,65.37], [-121.36,64.88], [-121.06,65.45], [-123.23,65.18], [-122.36,65.9], [-124.9,66.15], [-119.49,66.97], [-120.18,66.47], [-117.61,66.56]],
    [[-80.41,45.59], [-79.76,44.82], [-80.09,44.49], [-80.9,44.63], [-81.4,45.25], [-81.78,43.31], [-82.43,42.98], [-82.66,43.97], [-83.85,43.64], [-83.35,44.29], [-83.34,45.2], [-84.93,45.79], [-83.84,46.01], [-84.15,46.56]],
    [[-85.54,46.03], [-84.75,45.92], [-86.47,44.08], [-86.22,42.38], [-87.43,41.64], [-87.9,43.23], [-86.97,45.26], [-87.99,44.73], [-87,45.74]],
    [[-112.18,41.34], [-112.17,40.85], [-112.68,41.13], [-112.88,41.63]],
    [[49.11,41.28], [50.39,40.26], [49.57,40.18], [48.86,38.82], [49.2,37.58], [52.26,36.7], [53.92,37.2], [53.88,38.95], [53.1,39.29], [53.36,39.98], [52.69,40.03], [52.92,40.88], [54.74,40.95], [53.72,42.12], [52.92,41.87], [52.81,41.14], [52.5,42.79], [51.34,43.13], [50.31,44.61], [51.28,44.51], [51.32,45.25], [53.04,45.26], [53.22,46.23], [53.04,46.85], [51.19,47.05], [47.68,45.64], [46.68,44.61], [47.59,43.66], [47.49,42.99]],
  ], { smallest: 1 });

  // Indicative axes through Natural Earth's 50m geography_regions_polys.
  // Project them at the same scale as the cities. No positions for summits
  // or for individual tunnels and passes can be inferred from these marks.
  const ridges = M.streams(frame, [
    [[6,44.8], [7,45.3], [8,46.5], [12,47], [15,47.2]], // Alps, VII
    [[-121.2,40], [-119.8,38], [-118.6,35]], // Sierra Nevada, XXVI
    [[-124.1,58], [-117.1,52], [-112.7,46], [-108.8,42], [-105.7,36]], // Rockies, XXVIII
    [[76,32.8], [82,29.7], [86,28.2], [94,28.2]], // Himalayas
    [[-74.3,7], [-77.4,1], [-78.5,-5], [-75.6,-11], [-68.6,-17], [-67.1,-23],
      [-70.4,-35], [-72.8,-47], [-72.4,-53]], // Andes
  ]);
  const hills = M.streams(frame, [
    [[73.5,20], [74,17], [75.1,14], [76.4,11]], // Western Ghats, XI
    [[75,21.5], [78,22], [80,22.5]], // Satpura, Towle's Sutpour Mountains in XI
    [[-8,30.9], [-4,33.2], [4,35.6], [8,35.6]], // Atlas
    [[38.7,14], [37.1,10], [38.6,6]], // Ethiopian Highlands
    [[-86,35.5], [-80,38.4], [-78,41], [-74,41.9], [-68,47.4]], // Appalachians
    [[144.8,-18], [148.5,-24], [152.4,-28], [149.8,-34], [146.6,-38]], // Great Dividing Range
  ]);
  return { coast, rivers, lakes, ridges, hills };
}

function map() {
  const frame = M.flat([34, 27, 1332, 666], [-180, -90, 180, 90]);
  const controls = [], anchors = {}, settlements = {}, estimates = {};
  function city(id, dx, dy, kind = "port", major = false, minZoom = 1) {
    const [lon, lat] = coordinates[id];
    const at = frame.at(lon, lat);
    anchors[id] = at;
    controls.push({ id, lon, lat, at });
    settlements[id] = { at, offset: [dx, dy], kind, ...(major && { major }), ...(minZoom > 1 && { minZoom }) };
  }
  city("London", 12, -13, "capital", true);
  city("Paris", -10, 10, "city", false, 2);
  city("Turin", 8, 7, "city", false, 2);
  city("Brindisi", 10, -6);
  city("Suez", 12, 1);
  city("Aden", -13, 9);
  city("Bombay", -12, -7);
  city("Allahabad", -10, -8, "city", false, 2);
  city("Benares", 8, -8, "city", false, 3);
  city("Calcutta", 12, -9);
  city("Singapore", -12, 7);
  city("Hong Kong", 0, -18, "port", true);
  city("Yokohama", -10, -12, "port", true);
  city("San Francisco", -10, 17, "port", true);
  city("Ogden", 0, 24, "city");
  city("Medicine Bow", -8, -9, "city", false, 2);
  city("Fort Kearney", -9, 15, "fortress", false, 2);
  city("Omaha", 0, 19, "city");
  city("Chicago", 4, -15, "city");
  city("New York", 10, 14, "port", true);
  city("Queenstown", -8, 11, "port", false, 2);
  city("Dublin", -8, -7, "port", false, 2);
  city("Liverpool", -10, -10, "port", false, 1.7);
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 0, scale: { distance: 3000, units: "km" } });
  assert.ok(fit.maxResidual < .1 && !fit.inversions.length);

  const [east, lat1] = coordinates.Yokohama, [west, lat2] = coordinates["San Francisco"];
  const seam = lat1 + (lat2 - lat1) * (180 - east) / (360 + west - east);
  const leaving = "180° from Japan", entering = "180° towards America";
  for (const [id, lon] of [[leaving, 180], [entering, -180]]) {
    estimates[id] = anchors[id] = frame.at(lon, seam);
  }

  const routes = [], paths = [], ink = [];
  function route(id, name, time, tint, note, rows) {
    const visits = rows.map(([key, place, label, refs, text, event, item]) => ({
      id: id + "/" + key, place, label, ...evidence(refs, text),
      links: [
        ...(event ? [{ label: "Read the sequence", hash: "#" + group + "-timeline?event=" + event }] : []),
        ...(item ? [{ label: "Follow the errand", hash: "#" + group + "-itinerary?item=" + item }] : []),
      ],
    }));
    routes.push({ name, time, tint, note, major: true, refs: [0], stops: visits.map(v => v.place), visits });
  }
  // Bends are graphic guides between the named places, never observations.
  function leg(from, to, mode, guides = [], only) {
    const a = anchors[from], b = anchors[to];
    const via = guides.length ? guides.map(p => frame.at(...p)) : [a.map((n, i) => K.round((n + b[i]) / 2))];
    paths.push({ from, to, via, mode, directed: true, ...(only && { names: [only] }) });
    const points = [a, ...via, b];
    ink.push(K.line(points, only === "Passepartout" ? 2.8 : 2, only === "Passepartout" ? "cable" : mode === "sea" ? "canal" : "wall"));
  }
  route("out", "Fogg and Passepartout", "III–XIX", blue,
    "The timetable in III allows three days for a through train across India. The rails run out at Kholby. On the way to Allahabad a third traveller joins them.", [
      ["start", "London", "The almanac", "terms start", departure, "terms"],
      ["paris", "Paris", "A change of train", "paris", "The notebook gives 7.20 a.m. for arrival and 8.40 for departure on 3 October."],
      ["turin", "Turin", "Over Mont Cenis", "turin", "Fogg records a morning stop on 4 October."],
      ["brindisi", "Brindisi", "Aboard the Mongolia", "brindisi", "An hour separates the four o’clock arrival and the sailing on 5 October."],
      ["log", "Suez", "Which weekday?", "log", conflicting, "log"],
      ["aden", "Aden", "Fifteen hours ahead", "aden", "The Mongolia arrives on the evening of 14 October. Her four hours for coal were already in the plan."],
      ["bombay", "Bombay", "Time in hand", "bombay shoes", "The Mongolia beats the schedule by two days. On Malabar Hill Passepartout loses his shoes.", "bombay"],
      ["gift", "Allahabad", "Back to the rails", "gap elephant rescue gift", "The line ends at Kholby. The party takes an elephant and rescues Aouda at Pillaji. At Allahabad Fogg gives Kiouni to the guide. Both earlier sites remain unplaced.", "rescue"],
      ["part", "Benares", "A farewell", "part", "Sir Francis Cromarty leaves the party here."],
      ["bail", "Calcutta", "The margin spent", "calcutta bail", "The travellers have used up the time gained at Bombay. The charge concerns Malabar Hill. Fogg posts bail and the party sails."],
      ["shore", "Singapore", "A walk ashore", "singapore", "The Rangoon has gained half a day. Aouda and Fogg go ashore."],
      ["relative", "Hong Kong", "An absent cousin", "hk LXVIII/3540–3571", "The broker says Jeejeeh has moved to Europe. Aouda will travel on with Fogg.", "relative"],
    ]);
  leg("London", "Paris", "land");
  leg("Paris", "Turin", "land");
  leg("Turin", "Brindisi", "land", [[11, 44]]);
  leg("Brindisi", "Suez", "sea", [[20, 36], [31, 32]]);
  leg("Suez", "Aden", "sea", [[38, 21], [43, 12.5]]);
  leg("Aden", "Bombay", "sea", [[55, 13.5]]);
  leg("Bombay", "Allahabad", "land");
  leg("Allahabad", "Benares", "land");
  leg("Benares", "Calcutta", "land");
  leg("Calcutta", "Singapore", "sea", [[90, 17], [97, 6], [101, 2]]);
  leg("Singapore", "Hong Kong", "sea", [[106, 4], [112, 13]]);
  route("pilot", "Fogg and Aouda", "XX–XXI, XXIV", blue, split, [
    ["quay", "Hong Kong", "The empty quay", "miss bargain", "Fogg misses the Carnatic. Bunsby proposes a way to catch the American steamer.", "miss", "quay"],
    ["transfer", "Yokohama", "The second arrival", "signal transfer second", "The ship that answers the signal off Shanghai brings Fogg, Aouda and Fix to Yokohama on 14 November. The map leaves the transfer offshore.", "transfer", "answer"],
  ]);
  route("carnatic", "Passepartout", "XIX, XXII–XXIII", red, solo, [
    ["news", "Hong Kong", "Earlier sailing", soloKeys, solo, "solo", "notice"],
    ["circus", "Yokohama", "The first arrival", "first reunion", "Passepartout lands on 13 November. He spots his master from the human pyramid at the circus and the act falls apart.", "reunion", "circus"],
  ]);
  leg("Hong Kong", "Yokohama", "sea", [[119, 23], [122, 29.5], [125, 31], [131, 32]], "Fogg and Aouda");
  leg("Hong Kong", "Yokohama", "sea", [[118, 20], [123, 20], [133, 26]], "Passepartout");
  route("east", "The reunited party", "XXIII–XXXVII", green,
    "The General Grant carries the three travellers east. A watch that agrees with the ship’s clock midway round the world cannot give them a weekday at home.", [
      ["sail", "Yokohama", "All aboard", "reunion LXXIV/4938–4945", "Just in time, the three travellers board the steamer together. Passepartout still wears his stage wings and long nose.", "reunion"],
      ["meridian", leaving, "Two nines", "dial", watch + " " + crossing, "dial"],
      ["resume", entering, "The same instant", "dial", crossing + " Continue east on the General Grant.", "dial"],
      ["rail", "San Francisco", "No day lost", "golden rail", "The narrator reports no change against the timetable when the General Grant reaches San Francisco. The travellers take the train."],
      ["ogden", "Ogden", "A six-hour stop", "ogden", "While the train stands here for six hours, the party spends two in Salt Lake City. The excursion falls inside the stop.", null, "train"],
      ["bridge", "Medicine Bow", "Over the bridge", "bridge", "The bridge collapses after the train crosses. The mark locates the town. The bridge site is uncertain."],
      ["rescue", "Fort Kearney", "A train gone", "halt return", "The train stops near the station. Fogg brings Passepartout back and finds the train gone. The mark locates the historical fort across the river."],
      ["sledge", "Omaha", "Mudge’s sledge", "sledge", "A sledge brings the party to Omaha just in time for a train."],
      ["change", "Chicago", "A rapid change", "chicago", "At four on 10 December Fogg changes trains for the east coast."],
      ["fare", "New York", "A berth for Bordeaux", "pier fare", "At the Hudson terminus the China has been gone for 45 minutes. In New York Fogg then buys passage on the Henrietta for Bordeaux. The city mark stands for the later bargain."],
      ["irish", "Queenstown", "The hull left behind", "hulk irish", "After burning the woodwork of the Henrietta for fuel, the travellers take the Irish shortcut. Queenstown is now Cobh."],
      ["ferry", "Dublin", "Back to sea", "ferry", "The party reaches Dublin by train at dawn and takes the steamer."],
      ["diary", "Liverpool", "Day eighty?", "arrest diary release", "Fix arrests Fogg. The diary gives Saturday at 11.40 a.m. On his release Fogg misses the express and orders a special train.", "diary"],
      ["station", "London", "Five minutes late?", "arrival proposal errand finish explain", "Fogg reads 8.50 as five minutes late. After Aouda proposes, Passepartout learns tomorrow is Sunday. The station arrival was Friday. Fogg reaches the club in the last seconds of Saturday.", "arrival", "home"],
    ]);
  leg("Yokohama", leaving, "sea");
  paths.push({ from: leaving, to: entering, directed: true, break: crossing });
  leg(entering, "San Francisco", "sea");
  const cities = ["San Francisco", "Ogden", "Medicine Bow", "Fort Kearney", "Omaha", "Chicago", "New York"];
  cities.slice(1).forEach((c, i) => leg(cities[i], c, "land"));
  leg("New York", "Queenstown", "sea", [[-62, 41], [-43, 46], [-22, 50]]);
  leg("Queenstown", "Dublin", "land");
  leg("Dublin", "Liverpool", "sea");
  leg("Liverpool", "London", "land");

  const { group: draw, line, shape, ring, arc } = K;
  const scene = draw(
    ink,
    // Eastward chevrons at the cut and in the Atlantic.
    [[88, estimates[entering][1]], [1344, estimates[leaving][1]], [534, 191]].map(([x, y]) =>
      shape([[x - 7, y - 5], [x + 7, y], [x - 7, y + 5], [x - 4, y]], "metal", blue)),
    // Read east from Greenwich, carrying the twelfth hour over the seam.
    // One division per hour, with a long tick every three hours.
    K.times(25, i => {
      const [x] = frame.at(-180 + 15 * i, 0);
      return line([[x, i % 3 ? 594 : 587], [x, 601]], i % 3 ? 1 : 2);
    }),
    [34, 1366].map(x => line([[x, 587], [x < 700 ? 46 : 1354, 587]], 2)),
    [601, 607].map(y => line([[31, y], [1369, y]], y === 601 ? 2 : .8)),
    dial(190, 767, 50), dial(1210, 767, 45),
    line(arc(700, 787, 109, 106, 180, 360, 48), 1.4, "cable"),
    person(659, 850, { scale: 9, dress: "gown", pose: "reach", tint: red, hat: "hair" }),
    person(741, 850, { scale: 9, pose: "reach", dress: "coat", flip: true, tint: blue, hat: "hair" }),
    line([[598, 851], [802, 851]], 2),
    [438, 962].map(x => draw(
      line([[x - 62, 795], [x + 62, 795]], 1.4, "cable"),
      shape(ring(x, 795, 4), "metal", ochre))),
  );
  const titles = {};
  function label(text, x, y, size, kind = "chamber", angle = 0) {
    titles[text] = { at: [x, y], size, kind, ...(angle && { angle }) };
  }
  label("North America", 338, 152, 17, "polity");
  label("North Atlantic", 545, 245, 17, "sea", -9);
  label("Asia", 1040, 163, 21, "polity");
  label("Africa", 743, 337, 17, "polity");
  label("Indian Ocean", 933, 443, 17, "sea");
  label("180° · One crossing", 128, 262, 14, "sea");
  label("General Grant", 1292, 262, 14, "sea");
  label("Ship and watch show nine", 131, 286, 17);
  label("Morning and evening", 131, 308, 14, "warning");
  label("Four minutes per degree", 700, 515, 15);
  label("A day gained going east", 700, 545, 22, "polity");
  for (let lon = -180; lon <= 180; lon += 45) {
    const [x] = frame.at(lon, 0);
    const hours = lon / 15 + (lon < 0 ? 24 : 0);
    const mark = lon ? Math.abs(lon) + "° " + (lon < 0 ? "W" : "E") + " · +" + hours + " h" : "0° · Start and return";
    label(mark, Math.max(76, Math.min(1324, x)), 579, 15);
  }
  label("Friday · 20 December", 190, 648, 17, "polity");
  label("Saturday · 21 December", 1210, 648, 17, "polity");
  label("Station · 8.50 p.m.", 190, 904, 19);
  label("Club deadline · 8.45 p.m.", 1210, 904, 19);
  label("By Fogg’s calendar", 438, 731, 18);
  label("5 minutes late", 438, 774, 26, "warning");
  label("He goes home", 438, 832, 17);
  label("Aouda proposes", 700, 653, 26, "polity");
  label("A wedding tomorrow?", 700, 890, 19);
  label("Passepartout learns it will be Sunday", 700, 922, 17, "warning");
  label("From station to deadline", 962, 731, 17);
  label("23 hours 55 minutes", 962, 774, 22, "warning");
  label("He wins by seconds", 962, 832, 17);
  const refs = [...new Set(controls.map(c => coordinates[c.id][3]))];
  return {
    name: "The missing day", anchors, scene,
    sources: [...sources, "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/", ...refs,
      "https://www.naturalearthdata.com/downloads/110m-physical-vectors/",
      "https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/"],
    note: "Follow the route east from London. The Carnatic takes Passepartout alone on the dashed branch. At 180° continue at the opposite edge. Each interval on the lower scale adds one hour for 15° eastward. Both edges show the same twelve hours of gain. Below, the two dials show the station reading and the club deadline, with the dates restored by XXXVII. Aouda’s proposal in XXXV sends Passepartout to check a wedding date. His answer sends Fogg to the club. The engraving imagines the couple’s appearance. Natural Earth supplies modern coasts, inland waters and city references. The relief sketches broad ranges. GeoNames (CC BY 4.0) supplies Medicine Bow, Fort Kearney and Queenstown. Routes between places are schematic. Both Pacific ends share one estimated latitude. Only the equator takes the scale shown.",
    geography: { chart: "land", climate: "none", compass: [1297, 397], cartouche: [201, 382],
      scale: { ...fit.scale, label: "3000 km at the equator" }, symbolScale: .55 },
    land: terrain(frame), passages: paths,
    places: { settlements, estimates, titles, regions: {
      "The eastward circuit": [14, 14, 1372, 587], "Two evenings in London": [14, 608, 1372, 337],
      "Separate passages": [1067, 172, 251, 185], "Through India": [904, 200, 184, 162],
    } },
    books: books(routes, plate.limit + " The map uses the nearest city or historical fort for orientation. The London mark covers the station, Saville Row and the Reform Club. " + doubt),
  };
}

function timeline() {
  // t follows the journey. The second account of the London arrival has
  // the same t as the first. readingOrder preserves the late disclosure.
  const rows = [
    ["terms", 1, "club", "The almanac", "2 October", "terms start", departure],
    ["log", 2, "fogg", "Wednesday or Friday?", "9 October", "log", conflicting, "milestone", "disputed"],
    ["bombay", 3, "fogg", "Two days ahead", "20 October", "bombay", "Fogg enters a gain of two days. The Mongolia was due at Bombay on the 22nd."],
    ["gap", 4, "club", "No through train", "Kholby", "terms gap", "The club’s timetable allows three days by rail from Bombay to Calcutta. The conductor says fifty miles of line have yet to be built.", "discovery"],
    ["spare", 5, "fogg", "Twelve hours to give", "Near Pillaji", "LXII/2275–2294", "Learning what is planned for dawn, Fogg offers the time he can spare to rescue the young widow. Twelve hours is his allowance for the attempt."],
    ["rescue", 6, "aouda", "Aouda rescued", "Pillaji", "rescue", "Passepartout poses as the dead rajah. He brings Aouda out alive. She leaves with the travellers.", "convergence"],
    ["relative", 7, "aouda", "The cousin gone", "Hong Kong", "hk LXVIII/3540–3571", "Jeejeeh has left for Europe. Instead of leaving Aouda with him, Fogg asks for a third cabin."],
    ["news", 8, "jean", "An earlier sailing", "Hong Kong", "change LXIX/3842–3851", early, "discovery"],
    ["miss", 10, "fogg", "The empty quay", "Next morning", "miss bargain", "Fogg finds neither servant nor steamer. Bunsby proposes a way to overtake a different ship.", "divergence"],
    ["signal", 11, "fogg", "A distress signal", "Off Shanghai", "signal", "A flag and the pilot boat’s cannon signal the departing steamer. The chapter ends before the answer."],
    ["solo", 9, "jean", "Alone on the Carnatic", "6 or 7 November", soloKeys, solo, "divergence", "disputed"],
    ["first", 13, "jean", "First in Yokohama", "13 November", "first", "The Carnatic enters port at dawn. Passepartout must manage without money or his master."],
    ["reunion", 15, "aouda", "At the circus", "14 November", "reunion second", "Aouda and Fogg recover Passepartout just in time to board the steamer. The reader has yet to learn how they arrived.", "convergence"],
    ["transfer", 12, "aouda", "The ship answers", "Off Shanghai", "transfer", "The narrative returns to the signal. Fogg, Aouda and Fix transfer to the steamer and set out for Nagasaki and Yokohama.", "revelation"],
    ["second", 14, "fogg", "A day behind him", "14 November", "second", "Fogg learns that Passepartout reached Yokohama the day before."],
    ["dial", 16, "jean", "Nine on both dials", "23 November", "dial", watch, "discovery"],
    ["pier", 17, "fogg", "The China gone", "11 December", "pier", "The train reaches the Hudson pier three quarters of an hour after the China sailed."],
    ["diary", 19, "fogg", "Day eighty?", "Liverpool", "arrest diary", "Fix arrests Fogg. The diary gives Saturday 21 December at 11.40 a.m. The later correction puts the return a day earlier."],
    ["arrival", 20, "fogg", "Five minutes late?", "8.50 p.m.", "arrival LXXXV/7470–7478", arrival],
    ["proposal", 21, "aouda", "Aouda proposes", "That evening", "proposal", proposal],
    ["monday", 22, "jean", "A wedding tomorrow", "8.05 p.m.", "proposal", "Passepartout hurries off to arrange a Monday wedding. The club is still waiting."],
    ["strand", 18, "club", "Strand arrested", "17 December", "strand", "Only now does the narrator name the robber caught in Edinburgh. Fix’s suspect is clear. Fogg never travels there."],
    ["finish", 25, "club", "The club door opens", "8.44.57 p.m.", "finish explain", finish, "convergence"],
    ["wilson", 23, "jean", "Wilson at last", "8.35 p.m.", "errand", "The clergyman was out. After a wait of a good twenty minutes Passepartout tears away from the house without his hat."],
    ["errand", 24, "jean", "Tomorrow is Sunday", "Three minutes later", "errand LXXXVII/7860–7866", errand, "revelation"],
    ["explain", 20, "club", "Friday regained", "20 December", "terms arrival explain", margin + " At four minutes per degree the eastward turn accounts for a full day.", "revelation"],
    ["credit", 26, "fogg", "Fogg credits Aouda", "That evening", "marry", "The wager won, Fogg tells Aouda that her proposal sent his servant to Wilson and led to the discovery."],
    ["marry", 27, "aouda", "The wedding", "48 hours later", "marry", "The man who brought Aouda out of danger at Pillaji gives her away."],
  ];
  const events = rows.map(([id, t, track, name, date, key, note, kind = "milestone", certainty = "canonical"], i) => ({
    id, t, readingOrder: i + 1, track, name, date, kind, certainty, major: true, books: [title],
    segment: "scenes", ...evidence(key, note),
  }));
  const pairs = [
    ["terms", "gap", "Three days by rail?", "The newspaper assumes a through railway.", "foreshadow"],
    ["news", "miss", "Undelivered", "The message about the new sailing fails to reach Fogg.", "causal"],
    ["signal", "transfer", "The answer", "The steamer sees the signal. XXIV supplies the answer withheld at the end of XXI.", "causal"],
    ["dial", "explain", "Two turns of the hands", "At 180° the dial hides twelve hours. Back in London it hides twenty-four.", "foreshadow"],
    ["proposal", "monday", "Ask Wilson", "Fogg sends Passepartout out because Aouda asks to marry him.", "causal"],
    ["errand", "finish", "To the club", "News of the weekday sends Fogg racing to the club.", "causal"],
    ["rescue", "marry", "Passepartout’s part", "The narrator recalls the rescue as Passepartout gives Aouda away.", "convergence"],
  ];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const links = pairs.map(([from, to, label, note, kind]) => ({
    from, to, label, note, kind, refs: [0], books: [title], locator: byId[from].locator + " · " + byId[to].locator,
  }));
  const basis = "Towle III fixes the deadline. Each step follows a selected scene in the journey. The station clocks in XXXIV and the correction in XXXVII describe one arrival. Switch to chapter order to see the club door open before the wedding errand is explained.";
  const uncertainty = "Keep both weekdays at Suez and both dates for the Carnatic. The story gives a three-second window for Fogg’s appearance at the club. " + doubt;
  const tracks = [
    ["club", "The wager", "Terms and reckoning", ochre],
    ["fogg", "Fogg", "Time in hand", blue],
    ["jean", "Passepartout", "Watch and errands", green],
    ["aouda", "Aouda", "Two rescues", red],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  return {
    name: "Tomorrow is Sunday",
    note: "Read down the station column. The narrator’s Friday and Fogg’s Saturday share the same clock reading. Read on to see whose question gets Fogg to the club.",
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "1872 · Selected scenes", cartouche: [300, 41],
      chronology: { basis, uncertainty, travel: "In XXXVII Fogg credits Aouda. Her proposal sends Passepartout to Wilson, where he learns tomorrow is Sunday. The station arrival left them 23 hours 55 minutes. Scene spacing shows sequence only.", refs: [0] },
      scale: { unit: "scene", xLeft: 162, xRight: 1350, segments: [{ id: "scenes", mode: "linear", t0: 0, t1: 28, weight: 1 }] },
      eras: [[0, 6.5, "The time to save Aouda"], [6.5, 15.5, "Two ways to Yokohama"], [15.5, 20.5, "The wrong day"], [20.5, 28, "The time to save Fogg"]]
        .map(([t0, t1, label], i) => ({ id: "part-" + i, t0, t1, label, segment: "scenes" })),
      axis: { ticks: [[1, "London"], [5, "India"], [9, "Hong Kong"], [14, "Yokohama"], [17, "Hudson"], [20, "Station"], [23, "Wilson"], [25, "Club"]]
        .map(([t, label]) => ({ t, label, segment: "scenes", major: true })) },
      tracks, events, links,
      dynamic: { defaultProjection: "story", projections: ["story", "reading"], timeUnit: "Scene", bookOrder: [title],
        presets: [{ id: "journey", label: "Journey order", projection: "story" }, { id: "chapters", label: "Chapter order", projection: "reading" },
          { id: "errands", label: "Two errands", projection: "story", trackIds: ["jean", "aouda"] }] },
    },
    books: books([{ name: "Two rescues", refs: [0], major: true, note: "In XII Fogg offers twelve hours for the rescue. In XXXVII he credits Aouda with recovering a day.",
      stops: ["spare", "rescue", "arrival", "proposal", "monday", "wilson", "errand", "finish", "credit", "marry"].map(id => byId[id].name) }], uncertainty),
  };
}

function itinerary() {
  const stations = [
    ["office", "Steamer office", "Hong Kong"],
    ["harbour", "The quay", "Hong Kong"],
    ["signal", "Off Shanghai", "Transfer at sea"],
    ["port", "Yokohama", "Two arrivals"],
    ["theatre", "The circus", "Reunion"],
    ["ogden", "Ogden", "Main line"],
    ["salt", "Salt Lake City", "Branch line"],
    ["row", "Saville Row", "London"],
    ["parson", "Wilson’s house", "Wedding errand"],
    ["club", "Reform Club", "The wager"],
  ].map(([id, name, sublabel], i) => ({ id, name, sublabel, row: i + 1 }));
  const travelers = [
    ["jean", "Passepartout", red], ["couple", "Fogg and Aouda", blue],
    ["rail", "Train", ochre], ["party", "Passengers", green],
    // Start fresh paths for London. Joining either traveller across the hour
    // comparison would send a line through an unrelated stay.
    ["messenger", "Passepartout in London", red], ["fogg", "Fogg", blue],
  ].map(([id, name, color]) => ({ id, name, color }));
  const panels = [
    { id: "japan", label: "The missed sailing", unit: "step", min: 1, max: 9 },
    { id: "stays", label: "Time at each stop", unit: "hour", min: 0, max: 6 },
    { id: "london", label: "The wedding errand", unit: "step", min: 1, max: 7 },
  ];
  const samples = [];
  function mark(panel, travelerId, stationId, position, id, kind, label, keys, note, extra = {}) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const source = evidence(keys, note);
    samples.push({ id, travelerId, stationId, position, panelId, clock, unit, order: samples.length + 1, kind, label,
      evidence: "primary", books: [title], ...source, ...extra });
    const row = stations.find(s => s.id === stationId);
    if (!row.note) row.note = source.locator + " · " + note;
  }
  mark(0, "jean", "office", 1, "notice", "stop", "New sailing", "change LXIX/3842–3851", early);
  mark(0, "jean", "harbour", 2, "sail", "departure", "Carnatic", soloKeys, solo, { evidence: "disputed" });
  mark(0, "couple", "harbour", 3, "quay", "stop", "Too late", "miss", "The pair learn only next morning that the ship sailed the evening before.");
  mark(0, "couple", "harbour", 4, "pilot", "departure", "Tankadere", "bargain LXX/4055–4108", "Bunsby offers to intercept the American steamer. The couple leave with Fix on the pilot boat.");
  mark(0, "couple", "signal", 5, "answer", "elapsed", "Flag answered", "signal transfer", split);
  mark(0, "jean", "port", 6, "first", "arrival", "13 November", "first", "The Carnatic reaches Yokohama at dawn. Passepartout needs to earn his keep.");
  mark(0, "couple", "port", 7, "second", "arrival", "14 November", "second", "Fogg checks aboard the Carnatic and learns of his servant’s earlier arrival.");
  mark(0, "jean", "theatre", 8, "perform", "stop", "In the pyramid", "reunion LXXIV/4915–4921", "Passepartout is supporting the human pyramid when he sees Fogg.");
  mark(0, "couple", "theatre", 9, "circus", "stop", "Reunited", "reunion LXXIV/4915–4925", "The sight of his master makes Passepartout move. The act collapses. The three travellers can sail together.");
  mark(1, "rail", "ogden", 0, "train", "dwell", "Train at rest", "ogden", "The train stands at Ogden for six hours. This bar starts at the beginning of the rail stop.", { end: 6 });
  mark(1, "party", "salt", 0, "visit", "dwell", "Excursion", "ogden", "The visit takes two hours within the six at Ogden. This bar measures from arrival in Salt Lake City. The length of the branch journey remains open.", { end: 2 });
  mark(2, "messenger", "row", 1, "monday", "departure", "8.05 · Monday?", "proposal", proposal);
  mark(2, "messenger", "parson", 2, "wait", "stop", "Wilson is out", "errand", "Passepartout must wait a good twenty minutes for Wilson. The text gives no exact arrival time at his house.");
  mark(2, "messenger", "parson", 3, "run", "departure", "8.35 · He runs", "errand", "Passepartout leaves the clergyman’s house without his hat and races home.");
  mark(2, "messenger", "row", 4, "home", "arrival", "Sunday tomorrow", "errand", errand);
  mark(2, "fogg", "row", 5, "cab", "departure", "Into a cab", "LXXXVII/7856–7866", "The discovery gets Fogg out of the house. Passepartout says there are ten minutes left, though he has spent three running home since 8.35.");
  mark(2, "fogg", "club", 6, "door", "arrival", "Just in time", "finish explain", finish);
  mark(2, "fogg", "club", 7, "friday", "report", "Friday regained", "terms arrival explain", margin);
  const legs = [];
  for (const traveler of travelers) {
    const track = samples.filter(s => s.travelerId === traveler.id);
    track.slice(1).forEach((to, i) => {
      const from = track[i];
      legs.push({ from: from.id, to: to.id, refs: [0], locator: from.locator + " · " + to.locator,
        note: to.note });
    });
  }
  const limits = "The outer panels follow scenes. At centre, measure each stay from its own beginning. The party spends two hours in Salt Lake City during the six-hour rail stop. The bars cannot be added.";
  return {
    name: "Two messages for Fogg",
    note: "In Hong Kong Passepartout learns the new sailing time but cannot tell Fogg. In London he gets the new date home in time. The colours follow each traveller across the break. Fogg travels with Aouda in the first panel and makes the dash to the club in the last. " + limits,
    geography: {
      chart: "diagram", archetype: "itinerary", kicker: "Jules Verne · Two errands", edition: "Towle · XIX–XXXVII",
      subtitle: "An empty quay and an open door",
      spec: { title: "Does the news reach Fogg?", work: title, ordinate: "stop-sequence",
        colophon: "Read the outer panels by scene. Each bar in the middle starts from its own zero.",
        notes: ["XIX–XXIV · Fogg misses the Carnatic.", "XXXV–XXXVII · The wedding errand saves the wager."],
        travelers, stations, panels, samples, legs },
    },
    books: books([], limits + " The Carnatic’s departure date is disputed."),
  };
}

function write(id, { anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", id);
  const { spec } = writeSheet(dir, { id, ...common, ...sheet });
  if (anchors) {
    // writeSheet validates literal positions. Keep one named vertex per place
    // in the published spec, shared by the marks and the static route drawing.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [key, pin] of Object.entries(sheet.places.settlements)) pin.at = key;
    for (const key of Object.keys(sheet.places.estimates)) sheet.places.estimates[key] = key;
    writeJSON(path.join(dir, "places.json"), sheet.places);
    const file = path.join(dir, "geography.json");
    const g = JSON.parse(fs.readFileSync(file));
    const byPoint = new Map(Object.entries(anchors).map(([id, pt]) => [pt.join(), id]));
    for (const stroke of g.lines) stroke.points = stroke.points.map(pt => byPoint.get(pt.join()) ?? pt);
    writeJSON(file, g);
  }
  const limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  const { bytes } = weigh(spec);
  assert.ok(bytes < limit, id + " exceeds its plate budget");
  console.log(id, bytes, "of", limit);
}

for (const [suffix, build] of [["", map], ["-timeline", timeline], ["-itinerary", itinerary]]) {
  const id = group + suffix;
  if (!process.argv[2] || path.basename(process.argv[2]) === id) write(id, build());
}
