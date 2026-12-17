// node tools/generators/gulliver.js [data/gulliver[-timeline|-itinerary]]
// The marks in the margin are latitudes. None is a two-dimensional fix.
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { box, ring, times, line, shape, group, place, smooth } = require("../kit/shapes");
const { bird } = require("../kit/figures");
const M = require("../kit/map");
const { world: coastlines } = require("../../examples/kit/eighty-days-coast.json");
const work = "gullivers-travels";
const plate = require("../../data/plates/travel.json")[work];
const locations = require("../../data/volume-locations.json")[work];
const title = "Gulliver’s Travels", companion = "gulliver";
const sources = plate.sources.map(([, url]) => url);
const book = (routes, limits) => [{ title, sources, routes, limits }];
const blue = "#205579", red = "#943b31", green = "#25624c", brown = "#82501a";

// Identify the passage by its stable key, then take locator and source
// from the published plate. Additional readings use the same PG text.
const { events: readings, positions } = require("../../research/expansion-v3/gulliver.json");
const passages = Object.fromEntries(readings.map(r => [r.id, plate.events.find(([loc]) => loc === r.locator)]));
const extra = {
  sheep: [1, 8, "2351–2366"], storm: [2, 1, "2443–2446"], weeks: [2, 2, "2960–2965"], cabin: [2, 4, "3400–3410"],
  pull: [2, 8, "4370–4404"], tow: [2, 8, "4445–4480"], sailor: [2, 8, "4526–4541"],
  cape: [2, 8, "4645–4654"], proposed: [3, 7, "6069–6075"], bark: [3, 7, "6081–6091"],
  spirits: [3, 7, "6133–6152"], disguise: [3, 9, "6419–6428"], troops: [3, 11, "6880–6897"],
};
function evidence(keys, note) {
  const refs = new Set();
  const locators = keys.split(" ").map(key => {
    if (extra[key]) {
      const [part, chapter, lines] = extra[key];
      refs.add(0);
      return `Part ${part}, chapter ${chapter}, lines ${lines}`;
    }
    const [locator, , , source] = passages[key];
    refs.add(source - 1);
    return locator;
  });
  return { locator: locators.join(" · "), refs: [...refs], note };
}

const wind = "Gulliver gives the stronger wind twenty days. From 19 April to the calm on 2 May only thirteen days elapse, or fourteen counting both dates. The June sighting suggests 1703 for both.";
const flight = "Gulliver hears wings and feels the box pitch and fall. Through his windows he can see only sky and clouds. He imagines an eagle taking the ring in its beak and rivals forcing it to let go.";
const eagles = "Wilcocks tells Gulliver that a sailor saw three eagles flying north. The sailor says nothing about the ring. The crew themselves used it when they tried to lift the box.";
const drift = "Latitude 44° and longitude 143 belong to Wilcocks’s earlier drift from Tonquin. Neither a hemisphere for the latitude nor a meridian for the longitude appears here. The flight of the box remains uncharted.";
const pirates = "About an hour before the pirates come into view Gulliver takes an observation. He gives 46° N and longitude 183 without direction or reference meridian.";
const guess = "Looking back on his abandonment, Gulliver puts the shore at about 45° S from words he overheard. Hoping for southwestern New Holland, he later claims to reach its southeastern point.";
const stay = "Three months in Luggnagg? Between 21 April 1708 and 6 May 1709 lie 380 days. A shorter court stay lacks a start date.";
const absence = "Gulliver claims five years and six months away. From 5 August 1706 to the morning after 16 April 1710 the dates allow three years, eight months and twelve days.";
const rest = "Gulliver recalls about five months at home. Counting from the morning after 16 April to 7 August 1710 gives 112 days.";

// A face of the travelling closet, seen just after the fall. II.4 gives
// its width and height, II.8 the approximate depth below the waterline.
// Lattice, iron plates, ring and signal follow II.4 and II.8. Ornament,
// foreshortening of the lid and the size of the fittings are illustrative.
function closet(x, y) {
  const foot = 18, w = 12 * foot, h = 10 * foot, left = -w / 2;
  const brass = "#b58a45", iron = "#473b30";
  const face = group(
    shape(box(left, 0, w, h), "masonry", "#dfbc7d"),
    times(11, i => {
      const a = left + (i + 1) * foot;
      return line([[a, 0], [a, h / 2 - 2]], .9, "deck");
    }),
    shape([[left, 0], [left + 34, -24], [-left + 34, -24], [-left, 0]], "roof", "#e9cd96"),
    shape([[-left, 0], [-left + 34, -24], [-left + 34, h - 24], [-left, h]], "roof", "#946339", "diagonal"),
    shape(box(left - 4, -5, w + 8, 12), "roof", iron),
    shape(box(left - 4, h - 8, w + 8, 12), "roof", iron),
    shape(box(-57, 26, 114, 106), "metal", iron),
    shape(box(-50, 32, 100, 94), "glass", "#a2c7ca"),
    times(7, i => line([[-37.5 + 12.5 * i, 32], [-37.5 + 12.5 * i, h / 2 - 1]], 1.9)),
    times(4, i => line([[-50, 45 + 13 * i], [50, 45 + 13 * i]], 1.9)),
    [1, -1].map(side => [0, h - 30].map(b => group(
      shape(box(side > 0 ? 74 : left, b, 34, 30), "metal", iron),
      [82, 99].map(a => shape(ring(side * a, b + 14, 3.6), "metal", brass)),
    ))),
    shape(ring(16, -46, 32, 34, 40), "metal", iron),
    shape(ring(16, -46, 24, 25, 40), "interior", "#f5e6bc"),
    shape(box(5, -25, 22, 18), "metal", brass),
    shape([[-67, -10], [-55, -18], [-37, -18], [-49, -10]], "cutaway", iron),
    line([[-57, -14], [-77, -91]], 4),
    shape([[-77, -91], [-99, -84], [-126, -89], [-144, -77], [-125, -65], [-101, -62], [-71, -69]], "interior", "#f5ead2"),
  );
  const wave = (dy, half, phase) => smooth(times(19, i =>
    [half * (i / 9 - 1), h - foot * 5 + dy + Math.sin(i * 1.72 + phase) * 4]), 9);
  return place(group(face,
    shape([...wave(0, 168, 0), [148, h + 22], [-148, h + 22]], "water", "#89aeb1", "wave"),
    times(6, i => line(wave(i * 18, 170 - i * 4, i), i === 0 ? 3 : 1.5, "canal")),
  ), x, y);
}

// Natural Earth v5.1.2, clipped to the chart in longitude and latitude.
// Join 50m rivers_lake_centerlines downstream along one main channel per
// river, then simplify at 0.34°. The Caspian is the 110m land layer’s
// interior ring (0.37°). The other lake shores use 10m lakes (0.22°).
const riverTraces = [
  // Nile
  [[33.19,0.43], [32.84,1.4], [32.1,1.66], [32.3,2.2], [31.37,2.19], [32.02,3.61], [31.52,4.33], [31.77,5.7],
   [30.2,8.93], [30.46,9.49], [31.52,9.38], [32.27,10.15], [32.8,13], [32.2,14.64], [32.63,16.26],
   [33.63,16.82], [33.94,18.11], [33.14,19.5], [31.3,18.02], [30.51,18.79], [30.37,20.77], [32.86,23.21],
   [32.92,24.77], [32.73,26.13], [32.02,26.2], [30.87,27.5], [31.25,30.08], [30.4,31.46]],
  // Niger
  [[-10.73,9.09], [-10.8,10.29], [-9.66,10.68], [-6.95,13.32], [-4.41,14.31], [-3.03,16.65], [-0.46,16.96],
   [2.52,12.55], [4.69,10.96], [4.65,9.31], [6.72,8.14], [6.71,5.98], [6.08,4.29]],
  // Congo
  [[26.25,-11.74], [25.6,-11.25], [25.41,-10.14], [25.56,-9.27], [26.97,-7.9], [26.93,-4.89], [26.01,-3.96],
   [25.49,0.24], [22.56,2.1], [19.9,1.86], [18.71,1.22], [16.22,-2.18], [15.87,-3.93], [13.07,-5.86]],
  // Zambezi
  [[24.27,-11.38], [22.91,-11.82], [22.54,-12.52], [23.22,-13.75], [23.29,-16.26], [24.24,-17.48],
   [26.78,-18.04], [29.49,-15.7], [32.93,-15.59], [36.5,-18.58]],
  // Orange
  [[29.06,-29.08], [28.64,-30.02], [25.67,-30.66], [23.63,-29.07], [22.81,-29.67], [21.59,-28.41],
   [18.1,-28.87], [17.06,-28.03], [16.45,-28.62]],
  // Danube
  [[8.22,48.05], [12.03,49.03], [14.58,48.22], [19.07,47.81], [19,45.4], [20.73,44.69], [22.64,44.65],
   [22.92,43.83], [25.69,43.71], [28.02,44.34], [28.01,45.36], [28.76,45.23]],
  // Volga
  [[32.6,57.25], [34.67,56.21], [35.77,56.86], [37.39,56.86], [38.41,58.29], [40.01,57.57], [43.18,57.33],
   [44.57,56.09], [46.49,56.34], [49,55.69], [49.25,55.11], [48.46,54.26], [50.13,53.24], [48.52,53.1],
   [47.9,52.12], [45.98,51.46], [45.83,50.36], [44.53,48.6], [45.86,48.35], [47.8,46.77], [47.65,45.66]],
  // Ob
  [[85.06,52.43], [83.83,52.36], [83.84,53.35], [81.33,53.89], [83.03,54.85], [82.89,55.4], [83.64,55.63],
   [84.4,56.79], [82.88,58.31], [77.6,60.66], [74.65,61.22], [68.59,61.1], [65.26,62.88], [66.03,64.15],
   [65.26,65.1], [65.84,66.16], [69.01,66.79]],
  // Yenisey
  [[95.78,51.29], [92.35,51.7], [92.31,52.57], [91.37,52.71], [91.95,53.4], [90.95,54.83], [93.74,56.48],
   [93.22,57.9], [90.17,60.31], [89.64,61.24], [90.15,61.57], [87.28,63.36], [88.03,65.69], [87.46,66.39],
   [86.29,66.58], [86.73,66.85], [85.95,69.49], [83.11,70.11]],
  // Lena
  [[107.98,54], [106.06,53.86], [105.22,54.38], [105.69,56.27], [106.29,56.56], [105.67,56.74], [112.39,59.27],
   [114.74,60.69], [118.32,59.72], [121.16,60.62], [124.15,60.6], [129.64,61.75], [130.05,62.4],
   [129.38,63.49], [124.59,65.1], [123.09,67.45], [124.03,69.03], [125.8,70.45], [127.41,70.74],
   [126.66,72.42], [127.73,72.41]],
  // Amur
  [[117.87,49.51], [119.26,50.07], [120.68,51.97], [120.09,52.79], [123.61,53.55], [126.05,52.74],
   [127.71,49.67], [130.55,48.86], [131,47.69], [132.48,47.71], [136.16,48.99], [137.19,50.61], [140.21,51.81],
   [140.4,52.47], [139.86,53.15], [140.84,53.09]],
  // Indus
  [[81.64,31.45], [81.19,32.32], [79.73,32.44], [75.79,35.33], [74.7,35.84], [73.42,35.54], [70.86,31.57],
   [70.61,29.02], [67.91,26.91], [68.35,25.14], [67.45,24.04]],
  // Ganges
  [[79.84,30.89], [78.2,30], [78.43,28.15], [82.23,25.24], [84.43,25.75], [87.52,25.37], [88.86,23.86],
   [89.35,21.72]],
  // Brahmaputra
  [[82.4,30.41], [84.85,29.21], [93.25,29.01], [95.29,29.85], [94.81,28.85], [95.44,27.88], [94.44,27.01],
   [89.89,25.9], [89.71,23.96], [90.27,23.46]],
  // Mekong
  [[94.08,33.16], [96.94,31.97], [98.58,29.21], [99.34,25.32], [100.51,24.54], [100.07,23.28], [101.17,21.79],
   [100.11,20.26], [100.65,19.83], [102.23,20.01], [101.56,17.82], [103.49,18.42], [104.74,17.46],
   [106.02,13.7], [105.98,12.29], [104.95,11.59], [106.14,10.22]],
  // Yangtze
  [[90.79,34.3], [92.99,34.1], [94.66,34.74], [97.01,33.31], [98.86,31.32], [99.6,27.43], [100,26.9],
   [100.39,27.84], [100.46,26.24], [101.73,26.6], [101.91,25.98], [102.99,26.4], [102.9,27.31], [103.85,28.67],
   [105.86,28.84], [108.5,30.89], [111.16,30.83], [113.1,29.46], [114.4,30.66], [116.33,29.82], [118.69,32.07],
   [120.07,31.96]],
  // Huang
  [[96.16,35.13], [97.93,35.08], [99.32,33.75], [102.39,33.43], [100.38,34.83], [100.25,35.7], [100.9,36.14],
   [104,36.08], [104.71,36.63], [104.35,37.17], [105.91,37.66], [106.87,39.08], [106.72,40.02], [107.86,40.86],
   [111.41,40.01], [110.5,38.11], [110.27,34.64], [114.68,34.93], [119.04,37.81]],
  // Murray
  [[148.01,-36.97], [147.93,-36.02], [144.67,-36.09], [141.93,-34.12], [140.53,-34.43], [139.75,-34.05],
   [139.3,-35.4]],
];
const lakeTraces = [
  // Caspian Sea
  [[49.11,41.28], [50.39,40.26], [49.57,40.18], [48.86,38.82], [49.2,37.58], [52.26,36.7], [53.92,37.2],
   [53.88,38.95], [53.1,39.29], [53.36,39.98], [52.69,40.03], [52.92,40.88], [54.74,40.95], [53.72,42.12],
   [52.92,41.87], [52.81,41.14], [52.5,42.79], [51.34,43.13], [50.31,44.61], [51.28,44.51], [51.32,45.25],
   [53.04,45.26], [53.22,46.23], [53.04,46.85], [51.19,47.05], [47.68,45.64], [46.68,44.61]],
  // Lake Victoria
  [[33.91,-1.53], [33.21,-2.11], [33.84,-2.22], [32.87,-2.48], [33.02,-2.88], [32.76,-3.01], [32.84,-2.51],
   [32.22,-2.25], [31.8,-2.83], [31.84,-1], [31.92,-0.13], [33.37,0.5], [33.48,0.19], [33.98,0.27],
   [34.29,-0.4], [34.67,-0.09], [34.85,-0.29], [34.06,-0.56]],
  // Lake Tanganyika
  [[30.81,-8.58], [30.47,-8.51], [30.13,-7.25], [29.2,-6.08], [29.13,-3.43], [29.43,-3.99], [29.95,-5.84],
   [29.71,-6.25], [30.58,-6.98], [31.2,-8.63]],
  // Lake Malawi
  [[35.22,-14.38], [34.89,-14.01], [34.62,-14.19], [34.31,-13.36], [34.03,-12.19], [34.32,-11.67],
   [34.27,-10.44], [33.94,-9.68], [34.05,-9.49], [34.52,-10.01], [34.61,-11.1], [34.96,-11.5], [34.69,-12.43]],
  // Lake Baikal
  [[109.87,55.72], [109.56,54.14], [109.17,53.63], [108.92,53.86], [108.53,53.52], [108.98,53.36],
   [106.34,52.34], [106.17,51.99], [104.79,51.47], [103.73,51.72], [105.22,51.92], [106.58,52.73],
   [108.2,53.92], [109.2,55.56]],
  // Lake Balkhash
  [[79.05,46.46], [75.48,46.67], [74.23,45.99], [74.14,44.97], [73.81,45.29], [73.42,45.8], [74.61,46.77],
   [78.31,46.46], [79.05,46.82]],
  // Lake Ladoga
  [[30.08,61.24], [30.82,61.78], [31.26,61.66], [32.53,61.12], [32.95,60.66], [32.59,60.52], [32.57,60.19],
   [31.07,59.93], [30.53,60.83], [29.8,61.22]],
  // Lake Onega
  [[35.86,60.85], [34.83,61.02], [35.69,61.13], [34.32,61.83], [34.62,61.92], [33.94,62.52], [34.75,62.03],
   [34.56,62.47], [35.1,62.04], [35.01,62.26], [35.59,62.25], [34.52,62.92], [35.83,62.46], [35.66,62.06],
   [36.46,61.18]],
];

function map() {
  const frame = M.flat([196, 104, 797, 596], [-38, -59, 157, 84], 1);
  const controls = [], settlements = {}, anchors = {}, titles = {}, ink = [];
  const downs = "The Downs", cape = "Cape of Good Hope", fort = "Fort St. George";
  function pin(id, offset, kind = "port", minZoom) {
    const [lon, lat] = locations[id];
    const at = anchors[id] = frame.at(lon, lat);
    controls.push({ id, lon, lat, at });
    settlements[id] = { at, offset, kind, minZoom, major: [downs, cape, "Yedo"].includes(id) };
  }
  pin("Bristol", [-12, -15]);
  pin(downs, [9, 20]);
  pin("Portsmouth", [-10, -8], "port", 3.5);
  pin("Amsterdam", [14, -11]);
  pin("Lisbon", [-14, 2]);
  pin(cape, [17, 23]);
  pin(fort, [10, -9], "fortress");
  pin("Yedo", [12, -12], "capital");
  pin("Nangasac", [10, 15]);
  const fit = fitProjection({ controls, kind: "equirectangular", barAtLatitude: 0, scale: { distance: 3000, units: "km" } });
  assert.ok(fit.maxResidual < .1 && fit.inversions.length === 0);
  const routes = [], paths = [];
  // Keep every line range visible in the reader without repeating
  // the full chapter heading for consecutive passages in the same chapter.
  function visitEvidence(ids, note) {
    const reading = evidence(ids, note);
    let previous;
    reading.locator = reading.locator.replace(/( · )?(Part \d+, chapter \d+, lines )/g, (full, separator, heading) => {
      const prefix = heading === previous ? ", " : full;
      previous = heading;
      return prefix;
    });
    return reading;
  }
  function route(id, name, time, tint, note, rows) {
    const visits = rows.map(([key, place, label, ids, text, event, item]) => ({
      id: id + "/" + key, place, label, ...visitEvidence(ids, text),
      links: [
        ...(event ? [{ label: "Check the log", hash: "#gulliver-timeline?event=" + event }] : []),
        ...(item ? [{ label: "Follow the delay", hash: "#gulliver-itinerary?item=" + item }] : []),
      ],
    }));
    routes.push({ name, time, note, refs: [0], major: true, tint, stops: visits.map(v => v.place), visits });
  }
  function gap(from, to, reason) {
    paths.push({ from, to, directed: true, break: reason });
  }
  // Control points bend the drawn connectors around land. They carry
  // no observations and never become stops in a journey.
  function leg(from, to, via, mode = "sea") {
    paths.push({ from, to, via, mode, directed: true });
    ink.push(line([anchors[from], ...via, anchors[to]], 2.3, mode === "sea" ? "canal" : "wall"));
  }
  route("first", "I · Lilliput", "1699–1702", brown,
    "I.1 and I.8 · Two ships give nearly the same latitude on opposite sides of the adventure. Between them lie the wreck, Lilliput and the flight to Blefuscu.", [
      ["sail", "Bristol", "Before the wreck", "sail1 storm1 wreck", "I.1 · Prichard sails on 4 May 1699. The Antelope’s crew takes a latitude of 30° 2′ S before the ship strikes a rock. The wreck has no longitude.", "wreck"],
      ["return", downs, "Biddel’s passengers", "sail-back1 biddel sheep", "I.8 · After Blefuscu, Gulliver boards Biddel’s merchantman at 30° S with livestock in his pockets. Biscuit and water keep them alive. Rats take one sheep. The survivors graze at Greenwich after the ship reaches the Downs on 13 April 1702.", "biddel"],
    ]);
  gap("Bristol", downs, "I.1–8 · Lilliput and Blefuscu lie between the wreck and the rescue. Neither ship’s latitude places the islands.");
  route("second", "II · Brobdingnag", "1702–1706", red,
    "II.1 and II.8 · On the way out a leak detains the Adventure at the Cape. On the way back Wilcocks rounds the headland with Gulliver aboard. Gulliver imagines a beak in the ring. The sailors put a cable through it.", [
      ["sail", downs, "The second sailing", "sail2", "II.1 · John Nicholas commands the Surat-bound Adventure. Gulliver sails on 20 June 1702.", "sail2"],
      ["winter", cape, "A winter for repairs", "winter wind calm storm", "II.1 · A leak and illness delay departure. " + wind, "wind"],
      ["ring", downs, "The box at sea", "cabin coast pull tow wilcocks sailor cape", "II.4 and II.8 · Gulliver feels the box fall. A sailor sees three eagles. Neither reports seeing the ring taken. Latitude 44° and longitude 143 describe Wilcocks’s earlier drift. He brings Gulliver home on 3 June 1706.", "ring"],
    ]);
  leg(downs, cape, [[352, 247], [318, 253], [296, 328], [267, 404], [289, 460], [345, 518], [389, 584], [417, 604]]);
  gap(cape, downs, "II.1–8 · Beyond the Cape the Adventure’s crew loses track of its position. The return doubles the Cape, but Wilcocks’s figures cannot place Brobdingnag or the box.");
  route("third", "III · Home by Japan", "1706–1710", blue,
    "III.1–11 · The places in Japan let us pick up the thread after Laputa and Luggnagg. Gulliver leaves out much of his story when he speaks to the Dutch sailors.", [
      ["fort", fort, "Before the pirates", "fort sloop pirate-fix", "III.1 · The crew rests for three weeks before going to Tonquin. " + pirates, "pirates", "fort"],
      ["letter", "Yedo", "A king’s letter", "proposed leave-king glan xam yedo", "III.7 and III.11 · Gulliver puts Luggnagg at about 29° N and longitude 140. Its king’s letter wins him an escort from Xamoschi to Yedo. Modern Tokyo marks the vicinity.", null, "yedo"],
      ["surgeon", "Nangasac", "A Dutch identity", "nang troops", "III.11 · At Nangasac on 9 June 1709 Gulliver invents Dutch parents. He secures a cheaper passage as surgeon. The pin marks Nagasaki.", null, "nang"],
      ["water", cape, "Water for the ship", "amsterdam", "III.11 · The Amboyna stops just long enough to take on water. The headland locates the call only broadly."],
      ["holland", "Amsterdam", "Another vessel", "amsterdam", "III.11 · On 10 April 1710 Gulliver reaches Amsterdam and soon finds a smaller vessel for England."],
      ["return", downs, "The morning after", "sail3 downs3 home3", "III.1 and III.11 · The ship anchors on 16 April. Gulliver lands next morning. " + absence, "absence"],
    ]);
  gap(fort, "Yedo", "III.1–11 · After Tonquin, pirates and the flying island interrupt the route. Longitude 183 has no direction or meridian. Resume after the detour through Luggnagg.");
  leg("Yedo", "Nangasac", [[892, 305]], "land");
  leg("Nangasac", cape, [[881, 345], [836, 378], [809, 420], [794, 445], [773, 480], [718, 498], [625, 532], [479, 605]]);
  leg(cape, "Amsterdam", [[403, 613], [347, 568], [277, 474], [250, 402], [288, 326], [305, 264], [351, 249], [361, 239]]);
  leg("Amsterdam", downs, [[364, 230]]);
  route("fourth", "IV · The Houyhnhnms", "1710–1715", green,
    "IV.1 and IV.11 · Once master of the Adventurer, Gulliver becomes a prisoner in his cabin. It takes another captain’s kindness to get him home.", [
      ["sail", "Portsmouth", "The new captain", "sail4 welch guess land4", "IV.1 and IV.11 · Welch puts Gulliver ashore in May 1711. " + guess, "welch"],
      ["pedro", "Lisbon", "Pedro’s guest", "pedro lisbon depart-l", "IV.11 · Pedro de Mendez takes Gulliver home with him on 5 November 1715 and lends him money when he leaves on the 24th.", "lisbon"],
      ["return", downs, "The last anchorage", "downs4 home4", "IV.11 · On 5 December 1715 the merchantman anchors about nine. By three Gulliver is at home in Rotherhith. The earlier Redriff is another name for the locality. See also note 546.", "home"],
    ]);
  gap("Portsmouth", "Lisbon", "IV.1 and IV.11 · The mutineers leave Gulliver on an unnamed strand. His later guess of 45° S cannot place it. Pedro de Mendez brings him to Lisbon.");
  leg("Lisbon", downs, [[304, 276], [311, 260], [345, 250]]);

  function label(text, x, y, size, kind = "chamber", angle) {
    titles[text] = { at: [x, y], size, kind, angle };
  }
  label("Sympson cuts the bearings", 597, 50, 24, "polity");
  label("The publisher to the reader · lines 92–103", 597, 80, 16);
  label("Asia", 706, 279, 21, "polity");
  label("Africa", 414, 389, 19, "polity");
  label("Indian Ocean", 613, 487, 17, "sea", -12);
  label("New Holland", 894, 563, 16, "polity");
  label("Reported landfall in the southeast", 846, 656, 15);
  label("IV.11 · He aimed southwest", 846, 679, 15, "warning");

  // The margin is on the map's latitude scale. The first voyage readings
  // differ by just two minutes and share the same line at this scale.
  const rule = 193;
  const y = latitude => frame.at(0, latitude)[1];
  ink.push(line([[rule, y(58)], [rule, y(-51)]], 1.9),
    times(22, i => line([[rule, y(55 - 5 * i)], [rule + (i % 2 ? 12 : 6), y(55 - 5 * i)]], 1)));
  label("Latitude", 115, 167, 17, "polity");
  label("In the log", 115, 193, 16);
  for (const p of positions) {
    const { degrees, minutes, hemisphere } = p.latitude;
    if (!hemisphere) continue;
    const level = y((degrees + (minutes || 0) / 60) * (hemisphere === "S" ? -1 : 1));
    ink.push(line([[rule - 10, level], [rule + 15, level]], 1.9),
      shape(ring(rule, level, 5.5), "metal", p.kind === "conjecture" ? "#fff8dd" : blue));
  }
  label("III.1 · 46° N", 102, y(46), 17);
  label("Before the pirates", 102, y(46) + 22, 15);
  label("III.7 · About 29° N", 102, y(29), 15);
  label("Luggnagg", 102, y(29) + 22, 16);
  label("II.1 · About 3° N", 102, y(3), 16);
  label("About 5° S", 102, y(-5), 16);
  label("I.1 · 30° 2′ S", 102, y(-30) - 16, 17);
  label("I.8 · 30° S", 102, y(-30) + 10, 17);
  label("IV.11 · About 45° S", 102, y(-45), 15, "warning");
  label("A guess", 102, y(-45) + 23, 16, "warning");
  ink.push(line([[30, 727], [984, 727]], 2), line([[30, 734], [984, 734]], .7));
  label("Where the course breaks", 698, 773, 20, "polity");
  [
    "I · Two latitudes bracket Lilliput",
    "II · The box falls beyond sight",
    "III · Longitude 183 lacks a meridian",
    "IV · Mutineers conceal the course",
  ].forEach((s, i) => label(s, 698, 812 + i * 33, 19, i === 1 ? "warning" : "chamber"));

  // The right-hand illustration deliberately has no link to a meridian.
  const c = 1194;
  ink.push(line([[1004, 27], [1004, 933]], 2.3), line([[1010, 27], [1010, 933]], .8));
  label("Who saw the fall?", c, 65, 23, "polity");
  label("II.8 · Near Flanflasnic", c, 100, 17);
  [0, 1, 2].forEach(i => ink.push(bird(c - 95 + i * 95, i === 1 ? 151 : 181, { scale: 4.6, turn: -10 - 8 * i })));
  label("The sailor sees three eagles", c, 247, 20);
  label("He says nothing of the ring", c, 276, 17, "warning");
  ink.push(line([[1059, 308], [1329, 308]], 1.3), closet(c, 472));
  label("Gulliver hears wings", c, 351, 19);
  label("He feels the box fall", c, 711, 20);
  label("He can only guess why", c, 741, 18, "warning");
  ink.push(line([[1059, 773], [1329, 773]], 1.3));
  label("Latitude 44°", c, 815, 24);
  label("Longitude 143", c, 848, 24);
  label("Wilcocks’s earlier drift", c, 895, 24, "warning");
  const credits = [...new Set(controls.map(p => locations[p.id][3]))];
  const coast = M.shores(frame, coastlines, { smallest: 6 })
    .filter(outline => !outline.every(([x, y]) => x < 215 && y > 440))
    .map(outline => M.simplify(outline, .68)).filter(ring => ring.length >= 3);
  const lakes = M.shores(frame, lakeTraces);
  const rivers = M.streams(frame, riverTraces);
  return {
    name: "Missing bearings", anchors, scene: group(ink), land: { coast, lakes, rivers }, passages: paths,
    sources: [...sources, "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/", ...credits,
      "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/",
      "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_lakes.geojson"],
    geography: { chart: "land", climate: "none", cartouche: [214, 792], compass: [639, 631], symbolScale: .8,
      scale: { ...fit.scale, label: "3000 km at the equator" } },
    note: "Sympson cuts winds, bearings and positions. The margin preserves signed latitudes. The wreck and rescue readings almost coincide. Beside the map, compare the sailor’s report with Gulliver’s guess. The drawing combines separate accounts and imagines the fittings of the box described in II.4 and II.8. The course breaks at each unplaced adventure. Straight segments join named calls schematically. Natural Earth supplies modern coasts, selected rivers and lakes, and city references. The Downs, Fort St. George and the Cape use GeoNames (CC BY 4.0). North is up. Only the equator takes the scale shown.",
    places: { settlements, titles, regions: {
      "Signed latitudes": [20, 131, 231, 567], "Four returns": [229, 157, 255, 219],
      "Home from Japan": [388, 219, 607, 455], "The travelling box": [1012, 25, 364, 902],
    } },
    books: book(routes, "The headland, cities and roadstead give the vicinity only. The islands remain unplaced. The log gives no meridian for longitude 183."),
  };
}

function timeline() {
  // Compare a stated span and the count from its endpoints at one and
  // the same scene. These pairs are two readings of one passage.
  const events = [];
  function mark(t, track, id, name, date, ids, note, kind = "milestone", certainty = "canonical") {
    events.push({ id, track, t, readingOrder: events.length + 1, segment: "log", name, date,
      books: [title], major: true, kind, certainty, ...evidence(ids, note) });
  }
  mark(1, "sea", "start", "Bristol", "4 May 1699", "sail1", "The Antelope sails from Bristol. Count the whole absence from here only if the intervals at home count too.");
  mark(2, "sea", "wreck", "The wreck", "5 November", "storm1 wreck", "The crew takes a latitude of 30° 2′ S. The ship then strikes a rock in hazy weather. Gulliver gives no year in this passage.");
  mark(3, "shore", "tied", "Bound at dawn", "Lilliput", "tied", "Gulliver wakes unable to move. He can see only the sky until a man climbs onto him.");
  mark(4, "shore", "escape", "Out of Blefuscu", "24 Sep 1701", "sail-back1", "Gulliver sails alone at six in the morning with a pocket compass to direct him.");
  mark(5, "sea", "biddel", "Biddel’s ship", "26 September", "biddel", "Gulliver gets his cows and sheep into his coat pockets and climbs aboard. The latitude here is 30° S.");
  mark(6, "shore", "first", "The first return", "13 Apr 1702", "downs1 children", "Gulliver dates the arrival in the Downs. He puts his wife in a house at Redriff before leaving again.");
  mark(6, "said", "family", "Two months", "At home", "children sail2", "After two months with his family Gulliver’s longing to travel wins out.");
  mark(7, "sea", "sail2", "John Nicholas", "20 Jun 1702", "sail2 winter", "Gulliver sails in the Adventure. At the Cape the crew unloads the cargo to deal with a leak.");
  mark(7, "count", "first-stay", "68 days", "Between ships", "downs1 children sail2", "The interval between the two calls at the Downs runs from 13 April to 20 June 1702. It includes travel to and from home.", "discovery", "inferred");
  mark(8, "sea", "gale", "Wind rises", "19 April", "wind", "North of Madagascar, at about 5° S, the wind turns more westerly.");
  mark(9, "sea", "calm", "Dead calm", "2 May", "calm", "The captain puts the ship a little east of the Moluccas, about 3° N.");
  mark(9, "said", "wind", "Twenty days", "Of strong wind", "wind calm sight", wind, "paradox", "disputed");
  mark(9, "count", "weather", "13 days", "14 inclusive", "wind calm sight", "Take both dates in the spring before the 1703 landfall. Even counting both 19 April and 2 May leaves six days unaccounted for.", "discovery", "inferred");
  mark(10, "sea", "sight", "Land sighted", "16 Jun 1703", "sight", "A boy at the masthead sees land. The landing comes a day later.");
  mark(11, "shore", "creek", "Brobdingnag", "17 June", "strand spelling", "The watering party leaves Gulliver on shore. His letter to Sympson insists the country’s name should be Brobdingrag.");
  mark(12, "shore", "tour", "On exhibition", "17 Aug 1703", "tour", "Glumdalclitch carries Gulliver on her lap as the farmer sets out for the capital.");
  mark(13, "shore", "capital", "Lorbrulgrud", "26 October", "capital", "The farmer hires lodgings near the palace after the tour.");
  mark(13, "said", "weeks", "Ten weeks", "On the road", "tour weeks", "Gulliver counts ten weeks on the road, including stops to exhibit him in eighteen large towns.");
  mark(13, "count", "road", "70 days", "Ten weeks", "tour weeks", "If the October arrival falls in 1703, the trip from 17 August to 26 October takes exactly ten weeks, or 71 days counting both dates.", "convergence", "inferred");
  mark(14, "said", "ring", "The box falls", "Near the coast", "coast pull", flight, "discovery");
  mark(15, "sea", "birds", "Three eagles", "After the rescue", "tow sailor", eagles, "revelation");
  mark(16, "said", "drift", "Whose position?", "44° and 143", "cape", drift);
  mark(17, "sea", "downs2", "In the Downs", "3 Jun 1706", "downs2", "Gulliver puts this return about nine months after his escape.");
  mark(18, "sea", "sail3", "With Robinson", "5 Aug 1706", "offer sail3", "Robinson signs Gulliver on as surgeon. This departure starts the third voyage.");
  mark(19, "shore", "fort", "Fort St. George", "11 Apr 1707", "fort", "Gulliver dates his arrival. Many of the crew are sick. They rest here three weeks.");
  mark(20, "sea", "pirates", "Longitude 183", "Before capture", "pirate-fix", pirates, "discovery");
  mark(21, "shore", "river", "Clumegnig", "21 Apr 1708", "wait2 anchor", "After a second call at Maldonada, Gulliver enters the river on the southeastern side of Luggnagg.");
  mark(22, "said", "months", "Three months", "In Luggnagg", "stay", "Gulliver says he stays three months to please the king.", "paradox", "disputed");
  mark(23, "shore", "leave", "Farewell at court", "6 May 1709", "leave-king", "The king gives Gulliver a letter for the Emperor of Japan. His guard conducts him to the port of Glanguenstald.");
  mark(23, "count", "luggnagg", "380 days", "Port to farewell", "anchor stay leave-king", stay, "discovery", "inferred");
  mark(24, "sea", "downs3", "Ship at anchor", "16 Apr 1710", "downs3", "The small vessel from Amsterdam reaches the Downs. Gulliver lands the following morning.");
  mark(25, "shore", "redriff", "Home at two", "Next morning’s landing", "home3", "Gulliver lands the morning after the ship anchors and reaches Redriff that afternoon.");
  mark(25, "said", "absence", "Five years six months", "Away", "sail3 downs3 home3", absence, "paradox", "disputed");
  mark(25, "count", "third", "1,351 days", "Third voyage", "sail3 downs3 home3", "Use 17 April 1710 for the landing. It is the day after the anchorage, and less than four years after the 1706 sailing.", "discovery", "inferred");
  mark(26, "said", "rest", "About five months", "With his family", "sail4", "His last stay with his family sounds longer in retrospect.");
  mark(26, "count", "home-stay", "112 days", "Before sailing", "downs3 home3 sail4", rest, "discovery", "inferred");
  mark(26, "sea", "sail4", "Now captain", "7 Aug 1710", "sail4", "Gulliver assumes command of the Adventurer and sails from Portsmouth.");
  mark(27, "shore", "welch", "Welch’s orders", "9 May 1711", "welch", "Welch reports the new captain’s order to put Gulliver ashore. He gives neither his captain’s name nor the name of the country.");
  mark(28, "sea", "exile", "Into the canoe", "15 Feb 1714–15", "exile", "The dual date belongs to a single departure. Gulliver first paddles, then puts up his sail.");
  mark(29, "said", "guess", "About 45° S", "Looking back", "welch guess land4", guess, "revelation", "inferred");
  mark(30, "shore", "lisbon", "Pedro’s cloak", "5 Nov 1715", "lisbon", "On landing in Lisbon, Pedro de Mendez covers his passenger with his cloak and takes him home.");
  mark(31, "sea", "last", "At anchor by nine", "5 Dec 1715", "depart-l downs4", "The ship leaves Lisbon on 24 November. Gulliver stays in his cabin until the Downs.");
  mark(32, "shore", "home", "Home at three", "5 Dec 1715", "home4", "Gulliver reaches his family that afternoon. His house here is at Rotherhith, earlier called Redriff.");
  mark(33, "said", "span", "Over 16 years", "Four voyages", "span", "In his closing defence Gulliver claims sixteen years and more than seven months of travels.");
  mark(33, "count", "whole", "6,058 days", "Including home", "sail1 home4 span", "From 4 May 1699 to 5 December 1715 Gulliver’s outer dates allow his final claim. That span includes every interval at home.", "convergence", "inferred");
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const links = [
    ["family", "first-stay", "Between ships", "convergence", "The dates allow two months with the family and time to reach the ship."],
    ["gale", "weather", "Wind to calm", "divergence", wind],
    ["tour", "road", "The dates agree", "convergence", "At Lorbrulgrud the calendar bears out Gulliver’s ten weeks."],
    ["ring", "birds", "A sailor’s answer", "foreshadow", eagles],
    ["river", "luggnagg", "Port to court", "divergence", stay],
    ["absence", "third", "Time away", "divergence", absence],
    ["rest", "home-stay", "Time at home", "divergence", rest],
    ["welch", "guess", "The unnamed coast", "foreshadow", guess],
  ].map(([from, to, label, kind, note]) => ({
    from, to, label, kind, note, locator: byId[from].locator + " · " + byId[to].locator, refs: [0], books: [title],
  }));
  const basis = "Read by voyage and chapter. The upper rows follow events at sea and ashore. Below, compare the lengths Gulliver gives with the days between his dates. The wind in II.1 fails the test. The exhibition tour in II.2 passes.";
  const uncertainty = "Gulliver blames the printer for confused dates and doubts his own corrections in the letter to Sympson. Day counts use Gregorian arithmetic for comparison. The departure on 15 February 1714–15 keeps both years.";
  return {
    name: "Twenty days of wind?",
    note: "Each step marks a passage in the story. Read down at the calm on 2 May. Twenty days will not fit between the two dates, even when both count.",
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Four voyages · Selected scenes", cartouche: [305, 41],
      chronology: { basis, uncertainty, refs: [0], travel: "The third voyage ends at anchor on 16 April 1710. Count one more day to the landing. Use that morning to end the absence in III.11 and start the stay at home in IV.1." },
      scale: { unit: "scene", xLeft: 166, xRight: 1348, segments: [{ id: "log", t0: 0, t1: 34, mode: "linear" }] },
      eras: [[0, 6.5, "I · Lilliput"], [6.5, 17.5, "II · Brobdingnag"], [17.5, 25.5, "III · Luggnagg and Japan"], [25.5, 34, "IV · The Houyhnhnms"]]
        .map(([t0, t1, label], i) => ({ id: "voyage-" + i, t0, t1, label, segment: "log" })),
      axis: { ticks: [[1, "1699"], [6, "1702"], [9, "2 May"], [13, "26 Oct"], [17, "1706"], [21, "1708"], [25, "1710"], [28, "1714–15"], [32, "1715"]]
        .map(([t, label]) => ({ t, label, major: true, segment: "log" })) },
      tracks: [["sea", "At sea", "Ships and sailors", blue], ["shore", "Ashore", "Land and home", green],
        ["said", "His account", "What he recalls", red], ["count", "The dates", "Days elapsed", brown]]
        .map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" })),
      events, links,
      dynamic: { defaultProjection: "story", projections: ["story", "reading"], bookOrder: [title], timeUnit: "Scene",
        presets: [{ id: "log", label: "Four voyages", projection: "story" }, { id: "dates", label: "Check the dates", trackIds: ["said", "count"], projection: "story" }] },
    },
    books: book([{ name: "Gulliver’s reckoning", major: true, refs: [0],
      stops: ["start", "family", "first-stay", "wind", "weather", "weeks", "road", "months", "luggnagg", "absence", "third", "rest", "home-stay", "home", "span", "whole"].map(id => byId[id].name),
      note: "Read Gulliver’s durations against the dates beneath them. The last count includes his intervals at home." }], uncertainty),
  };
}

function itinerary() {
  // Only a stated stay may receive a bar. The month the gentleman predicts,
  // the dead person's day of service and the passage at sea are not stays.
  const panels = [
    { id: "sequence", label: "The third voyage", unit: "step", min: 1, max: 13 },
    { id: "stays", label: "Three stays", unit: "day", min: 0, max: 21 },
  ];
  const stations = [
    ["fort", "Fort St. George", "Sick crew"],
    ["tonquin", "Tonquin", "A trading sloop"],
    ["laputa", "Laputa", "Aboard the island"],
    ["lagado", "Lagado", "Back on land"],
    ["port", "Maldonada", "Two calls"],
    ["ghosts", "Glubbdubdrib", "The detour"],
    ["river", "Clumegnig", "Luggnagg"],
    ["court", "The court", "Luggnagg"],
    ["out", "Glanguenstald", "Luggnagg"],
    ["xamoschi", "Xamoschi", "Japan"],
    ["yedo", "Yedo", "The audience"],
    ["nang", "Nangasac", "Dutch passage"],
  ].map(([id, name, sublabel], i) => ({ id, name, sublabel, row: i + 1 }));
  const travelers = [
    { id: "gulliver", name: "Gulliver", color: blue },
    { id: "sick", name: "The crew", color: green },
    { id: "guests", name: "Three visitors", color: brown },
    { id: "waiting", name: "Gulliver in port", color: red },
  ];
  const samples = [], legs = [];
  function mark(stationId, id, label, ids, note, kind, extra = {}) {
    const bar = kind === "dwell";
    const { id: panelId, label: clock, unit } = panels[bar ? 1 : 0];
    const record = { id, stationId, kind, label, clock, panelId, unit, position: bar ? 0 : samples.length + 1,
      order: samples.length + 1, travelerId: "gulliver", evidence: "primary", books: [title],
      ...evidence(ids, note), ...extra };
    const station = stations.find(s => s.id === stationId);
    station.note ||= record.locator + " · " + note;
    const prev = samples.at(-1);
    if (prev && !bar) legs.push({ from: prev.id, to: id, locator: prev.locator + " · " + record.locator, refs: [0], note });
    samples.push(record);
  }
  mark("fort", "fort", "11 April 1707", "offer fort", "The Hopewell reaches Fort St. George with many of the crew ill. Their recovery delays the voyage.", "arrival");
  mark("tonquin", "sloop", "Goods delayed", "sloop", "The goods will take months. Robinson buys a sloop for local trade and gives Gulliver command. No departure date follows from the expected delay.", "departure");
  mark("laputa", "lift", "Lifted by a seat", "pirate-fix lift", "After the pirates leave him to his fate Gulliver reaches the flying island in a seat on a chain. His earlier longitude of 183 cannot locate Laputa.", "arrival");
  mark("lagado", "host", "Munodi’s house", "lower host", "The island hovers near the capital. Gulliver descends, walks to the city and finds lodging with Munodi.", "arrival");
  mark("port", "first", "No ship ready", "proposed bark", "Gulliver wants passage to Luggnagg. A gentleman expects at least a month’s delay and proposes a visit to Glubbdubdrib. His forecast leaves the departure date open.", "arrival", { visit: 1 });
  mark("ghosts", "ghosts", "An audience", "ghost spirits", "The governor can summon the dead for a day. His visitors sleep in town and spend most of each day at the palace.", "stop");
  mark("port", "again", "A second call", "wait2", "The three companions return to Maldonada. Gulliver waits another fortnight before departing. The crossing to Luggnagg then takes a month.", "departure", { visit: 2 });
  mark("river", "river", "21 April 1708", "anchor disguise", "Gulliver enters Luggnagg at the river of Clumegnig. He tells the customs officer he is Dutch to improve his chances of reaching Japan.", "arrival");
  mark("court", "farewell", "6 May 1709", "anchor stay leave-king", stay, "departure");
  mark("out", "out", "A ship for Japan", "glan", "The king’s escort conducts Gulliver to the southwestern port. He finds a vessel in six days. The text leaves the time spent in the port itself open.", "departure");
  mark("xamoschi", "letter", "The royal seal", "xam", "After fifteen days at sea, Gulliver lands in Japan. The customs officers recognise the seal on the king’s letter.", "arrival");
  mark("yedo", "yedo", "The interpreter", "yedo troops", "The Emperor receives the letter from Luggnagg. An officer later takes charge of the journey to Nangasac.", "stop");
  mark("nang", "nang", "9 June 1709", "nang troops", "The Dutch sailors ask where Gulliver has been. He cuts his adventures short, invents Dutch parents and arranges passage as surgeon.", "arrival");
  mark("fort", "recover", "Three weeks", "fort", "The crew takes three weeks to recover. Count seven days to each week, starting at the fort.", "dwell", { travelerId: "sick", end: 21 });
  mark("ghosts", "visit", "Ten days", "ghost spirits", "Gulliver gives ten days for the island visit. The limit of a day applies only to the dead summoned by the governor.", "dwell", { travelerId: "guests", end: 10 });
  mark("port", "wait", "A fortnight", "wait2", "Wait fourteen days from the second arrival. Nothing fixes how long Gulliver stayed in port the first time.", "dwell", { travelerId: "waiting", end: 14, visit: 2 });
  const limits = "The left path follows the order of calls. Each bar on the right starts at its own arrival. The expected delay at Maldonada is a forecast. The disputed three months in Luggnagg remain off the day scale.";
  return {
    name: "Twice at Maldonada",
    note: "A missing ship gives Gulliver time to question the dead. On returning he must still wait a fortnight. " + limits,
    geography: { chart: "diagram", archetype: "itinerary", kicker: "Gulliver’s Travels · Part III", edition: "Swift · III.1–11",
      subtitle: "A forecast sends Gulliver to the dead",
      spec: { title: "Twice at Maldonada", work: title, ordinate: "stop-sequence",
        colophon: "Follow the calls on the left. On the right, count each stay from its own beginning.",
        notes: ["III.7 · The gentleman expects at least a month.", "III.9 · On returning, Gulliver waits a fortnight."],
        travelers, stations, panels, samples, legs },
    },
    books: book([], limits),
  };
}

for (const [id, draw] of [["gulliver", map], ["gulliver-timeline", timeline], ["gulliver-itinerary", itinerary]]) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) continue;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = draw();
  const { spec } = writeSheet(dir, { id, title, author: "Jonathan Swift", category: "Literary & historical",
    companion, preview: [0, 0, 1400, 960], sources, ...sheet });
  if (anchors) {
    // writeSheet measures literal positions first. Bind identical endpoints
    // to shared names in the final geography and settlement records.
    const read = file => JSON.parse(require("node:fs").readFileSync(file, "utf8"));
    writeJSON(spec, { ...read(spec), anchors });
    const inverse = new Map(Object.entries(anchors).map(([name, point]) => [point.join(), name]));
    const file = path.join(dir, "geography.json");
    const geography = read(file);
    for (const stroke of geography.lines) stroke.points = stroke.points.map(p => inverse.get(p.join()) || p);
    writeJSON(file, geography);
    for (const [key, pin] of Object.entries(sheet.places.settlements)) pin.at = key;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec), limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
