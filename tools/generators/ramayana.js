// node tools/generators/ramayana.js [data/ramayana[-timeline|-kin|-flight]]
// The three accounts have their own numbering. Keep the locus beside the
// words it supports even when two accounts share a point in the drawing.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { wood } = require("../kit/map");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const group = "ramayana", title = "Vālmīki’s Rāmāyaṇa";
const [griffith, seventh, yuddha, smith] = require("../../data/plates/asia.json").ramayana.sources.map(s => s[1]);
const ink = "#263349", gold = "#e2ac46", wine = "#963630", green = "#186467", ivory = "#fff1ca";
const unique = xs => [...new Set(xs)];
const cite = (locator, refs, note) => ({ locator, refs, note });
function view(suffix, name, note, limits, sources, geography, routes = []) {
  return {
    id: group + suffix, companion: group, title, name, category: "Classical & mythic",
    author: "Traditionally attributed to Vālmīki", preview: [0, 0, 1400, 960],
    note, geography, sources, books: [{ title, sources, limits, routes }],
  };
}

// Keep the book numbers of the electronic edition in the locators. A
// Griffith canto and a numbered Sanskrit sarga can cover different scenes.
const [bala, ayodhya, aranya, kishkindha, sundara] = [1, 2, 3, 4, 5].map(n => smith.replace("Ram06", "Ram0" + n));
const witnesses = [griffith, yuddha, smith, seventh, bala, ayodhya, aranya, kishkindha, sundara];

// Route notes follow a question through the scenes. A stop can use a
// narrower passage than the person or event that opens beside it.
function reading(index, prefix, name, note, steps) {
  const visits = steps.map(([key, detail, locator, refs]) => {
    const item = index.get(key);
    return { id: prefix + "/" + key, place: item.name, label: item.epithet || item.name, ...cite(locator || item.locator, refs || item.refs, detail) };
  });
  return { name, note, refs: unique(visits.flatMap(v => v.refs)), stops: visits.map(v => v.place), visits };
}

// A swan emblem for the aerial car in Yuddha 123.1, an open side for
// boarding in 123.36. The canopy and figures are an imagined enlargement.
const paint = (pts, tint, kind = "metal", hatch) => K.shape(pts, kind, tint, hatch);
const bar = (x, y, w, h, tint) => paint(K.box(x, y, w, h), tint);
const jewel = (x, y, r, tint) => paint(K.ring(x, y, r, r, 20), tint);
function car([x, y]) {
  const deck = -106;
  const wife = (x, y, tint, pose, flip = false) => F.person(x, y,
    { pose, dress: "gown", hat: flip ? "long" : "bun", skin: "#bb7949", tint, flip, scale: 4 });
  const swan = K.group(
    paint(K.smooth([[0, 0], [27, -4], [41, -23], [40, -41], [34, -57], [44, -70], [62, -67],
      [68, -58], [55, -53], [49, -60], [47, -52], [55, -28], [51, -2], [38, 9], [15, 10]], 6, true), ivory),
    paint([[65, -63], [81, -56], [65, -56]], wine), jewel(57, -64, 2, ink),
    K.times(3, i => paint([[-18 + i * 7, -35 + i * 14], [33, -12], [44, 1], [19, 3]], ivory)),
  );
  return K.place(K.group(
    // Roof ribs converge at the finial.
    K.times(7, i => {
      const edge = (i - 3.5) * 29;
      return paint([[0, -242], [edge * .55, -214], [edge, -197], [edge + 29, -197], [(edge + 29) * .55, -214]],
        i % 2 ? wine : gold, "roof");
    }),
    jewel(0, -245, 7, gold), bar(-110, -198, 220, 9, wine), bar(-105, -189, 210, 5, gold),
    [-84, 84].map(dx => K.column(dx, -184, 10, 78, gold)),
    K.times(10, i => paint([[-100 + 20 * i, -184], [-90 + 20 * i, -174], [-80 + 20 * i, -184]], green)),
    wife(18, deck, wine, "reach", true),
    F.person(55, deck, { scale: 4, pose: "stand", flip: true, dress: "robe", hat: "turban", hatTint: gold, skin: "#aa6a42", tint: green }),
    bar(-109, deck, 218, 9, gold), bar(-100, deck + 9, 200, 16, wine),
    K.times(10, i => jewel(-90 + i * 20, deck + 17, 4, gold)),
    paint([[-95, -81], [95, -81], [73, -64], [-73, -64]], green, "roof", "diagonal"),
    K.place(swan, 86, -107),
    K.times(7, i => bar(-141 + i * 11, -29 - i * 11, 56, 10, gold)),
    wife(-40, deck, "#415686", "reach"), wife(-101, -62, green, "walk"), wife(-155, -28, wine, "walk"),
  ), x, y);
}

// The hollow circles index what Rāma points out. Only the square opens
// a scene on the ground. The long turn at the square is a reading device.
function landscape() {
  const anchors = {
    island: [242, 831], bridge: [248, 643], city: [392, 272], halt: [680, 612],
    hill: [946, 272], water: [1144, 301], hut: [1238, 160], peak: [1008, 98], home: [749, 95],
    near: [259, 732], far: [271, 549], down: [402, 494], up: [922, 496],
  };
  const a = anchors;
  const points = {
    "Laṅkā": ["island", -36, 6], "Nala’s bridge": ["bridge", 39, 7],
    "Kiṣkindhā": ["city", 0, -37], "The halt": ["halt", 0, 46], "Ṛśyamūka": ["hill", 0, -40],
    "Pampā": ["water", 0, -32], "Pañcavaṭī": ["hut", 0, -36], "Citrakūṭa": ["peak", 0, -31], "Ayodhyā": ["home", 0, -31],
  };
  const edges = [
    ["island", "bridge", [[247, 744]]], ["bridge", "city", [[289, 493], [320, 381]]],
    ["city", "hill", [[668, 261]]], ["city", "halt", [a.down, [497, 597]]],
    ["halt", "hill", [[834, 575], a.up]], ["hill", "water", [[1042, 282]]],
    ["water", "hut", [[1212, 245]]], ["hut", "peak", [[1136, 98]]],
    ["peak", "home", [[880, 103]]],
  ];
  const nameOf = key => Object.keys(points).find(p => points[p][0] === key);
  const passages = edges.map(([u, v, via]) => ({ from: nameOf(u), to: nameOf(v), via, mode: "air", directed: true }));
  const trails = edges.map(([u, v, via]) => {
    const bend = [u, v].includes("halt");
    const path = K.smooth([a[u], ...via, a[v]], 12);
    return [paint(K.ribbon(path, bend ? 12 : 8), ivory),
      paint(K.arrow(path.slice(0, -1), { tail: bend ? 7 : 3, neck: bend ? 7 : 3, head: bend ? 22 : 16, length: 19 }),
        bend ? wine : green, "roof")];
  });
  const rings = Object.values(points).map(([key]) => {
    const [x, y] = a[key];
    return key === "halt"
      ? [bar(x - 17, y - 17, 34, 34, wine), bar(x - 11, y - 11, 22, 22, gold)]
      : [jewel(x, y, 14, green), jewel(x, y, 9, ivory)];
  });
  const coast = [
    [[-44, -40], [1450, -40], [1450, 391], [1377, 451], [1264, 468], [1223, 512],
      [1147, 545], [1032, 526], [955, 563], [895, 650], [753, 745], [598, 730],
      [514, 669], [460, 593], [356, 558], a.far, [218, 493], [145, 448], [126, 365], [-44, 323]],
    [[67, 807], [108, 764], [211, 756], a.near, [338, 761], [378, 805], [424, 830],
      [391, 882], [320, 914], [186, 925], [111, 872]],
  ];
  const summit = ([x, y], scale, name) => K.place(K.group(
    paint([[-62, 0], [-31, -29], [-21, -45], [8, -27], [28, -36], [60, 0]], name === "Maināka" ? gold : "#a69768", "foundation"),
    paint([[-51, 0], [-9, -24], [1, -53], [20, -32], [25, -30], [53, 0]], name === "Citrakūṭa" ? "#dbc187" : gold, "foundation", "diagonal"),
    paint([[1, -53], [5, -20], [31, 0], [53, 0], [25, -30], [20, -32]], green),
    // Rāma likens the gold on Ṛśyamūka to lightning (Yuddha 123.38).
    name === "Ṛśyamūka" && paint([[5, -48], [12, -29], [21, -30], [36, -9], [18, -24], [9, -22]], ivory),
  ), x, y, { scale });
  // Maināka rises from the sea for Hanumān (123.18). Leave it off the
  // coast layer and out of the itinerary. It is neither a shore nor a halt.
  const mainaka = K.group(
    summit([464, 740], 1.12, "Maināka"),
    K.times(3, i => {
      const wave = K.times(9, j => [380 + i * 12 + j * (21 - i * 3), 737 + i * 9 + (j % 2 ? 3 : -3)]);
      return paint(K.ribbon(K.smooth(wave, 6), 4), i === 1 ? green : ivory);
    }),
  );
  const skyline = (x, y, count) => K.times(count, i => {
    const dx = x + (i - (count - 1) / 2) * 25, h = 25 + 18 * (i % 2) + 12 * (i === Math.floor(count / 2));
    return [bar(dx - 10, y - h, 20, h, gold), bar(dx - 5, y - 20, 10, 20, green),
      paint([[dx - 13, y - h], [dx, y - h - 16], [dx + 13, y - h]], wine, "roof")];
  });
  const lotus = (x, y, scale) => K.place(K.group(
    paint(K.ring(0, 0, 23, 4), green),
    [-51, 0, 51].map(turn => paint(K.turned([[0, 0], [-6, -12], [0, -25], [6, -12]], turn), ivory, "roof")),
    jewel(0, -5, 4, gold),
  ), x, y, { scale });
  const scene = K.group(
    // Stones between the shores, distinct from the flight over them.
    paint(K.ribbon([a.near, a.bridge, a.far], 56), gold, "foundation", "brick"), mainaka,
    // The flocks by the flowering banks of the Gaṅgā (123.53).
    F.bird(90, 95, { tint: ivory, scale: 1.8 }), F.bird(123, 83, { tint: ivory, scale: 1.5 }),
    F.bird(79, 64, { tint: ivory, scale: 1.25 }), F.bird(113, 52, { tint: ivory, scale: 1.1 }),
    skyline(328, 845, 3), skyline(650, 128, 5), skyline(281, 258, 4),
    summit([1009, 178], 1, "Citrakūṭa"), summit([1014, 388], 1.02, "Ṛśyamūka"),
    bar(1266, 170, 53, 31, "#a18554"),
    paint([[1254, 170], [1291, 131], [1333, 170]], green, "roof", "diagonal"),
    bar(1285, 181, 15, 20, ink),
    lotus(1145, 387, .9), lotus(1201, 405, 1.2), lotus(1262, 379, .75),
    trails, rings, car([a.halt[0], a.halt[1] - 12]),
    jewel(977, 633, 10, green), jewel(977, 633, 6, ivory),
    bar(967, 653, 20, 20, wine), bar(971, 657, 12, 12, gold),
  );
  const land = {
    coast,
    // This is a sequence of sights. No modern coordinates are assigned
    // to epic places. Keep both banks clear of the central boarding scene.
    rivers: [
      // Gaṅgā before the sighting of Ayodhyā (Yuddha 123.53–55).
      [[621, -8], [579, 37], [531, 61], [493, 56], [459, 79], [418, 82], [384, 112],
        [352, 116], [307, 87], [266, 94], [233, 116], [186, 109], [144, 133], [116, 173],
        [77, 180], [45, 209], [41, 237], [-8, 262]],
      // Godāvarī by the leaf hut (123.45–46, Griffith III.XV).
      [[1101, -8], [1112, 29], [1166, 54], [1210, 49], [1239, 70], [1281, 82],
        [1318, 73], [1352, 100], [1348, 128], [1370, 159], [1408, 169]],
    ],
    // Trikūṭa under Laṅkā, Ṛśyamūka above Pampā, Citrakūṭa on the
    // turn for home (123.3, 38–40, 51). The low strokes are their feet.
    ridges: [
      [[182, 873], [241, 865], [285, 850], [328, 846], [367, 858]],
      [[976, 404], [994, 378], [1014, 358], [1045, 352], [1064, 337]],
      [[853, 164], [897, 159], [940, 172], [971, 152], [1009, 154], [1052, 166], [1084, 143]],
    ],
    hills: [
      [[132, 842], [161, 866], [204, 885], [266, 891], [305, 877]],
      [[965, 439], [1000, 428], [1021, 406], [1062, 402]],
      [[810, 186], [865, 202], [921, 191], [964, 196], [1002, 185]],
    ],
    lakes: [K.rough([[1082, 373], [1121, 346], [1191, 356], [1293, 331], [1314, 380],
      [1267, 435], [1171, 447], [1098, 419]], { amp: 7 })],
    forests: [
      wood([[136, 90], [212, 55], [248, 40], [299, 54], [336, 64], [404, 61],
        [399, 74], [369, 80], [304, 68], [257, 75], [220, 95], [181, 87], [146, 110]]),
      wood([[159, 145], [191, 127], [244, 134], [293, 109], [352, 138], [394, 132], [468, 93],
        [501, 85], [458, 122], [431, 138], [404, 164], [341, 155], [288, 190], [215, 181], [166, 212], [120, 198]]),
      wood([[116, 257], [161, 239], [221, 270], [291, 298], [251, 370], [182, 369], [124, 316]]),
      wood([[1053, 209], [1128, 166], [1179, 217], [1111, 245], [1039, 251]]),
      wood([[1256, 266], [1328, 272], [1384, 255], [1361, 366], [1306, 313], [1231, 304]]),
    ],
  };
  const titles = {
    "Yamunā": [38, 296, 21, 15, "river"], "Gaṅgā": [105, 137, -31, 19, "river"], "Godāvarī": [1299, 57, 7, 18, "river"],
    "Maināka": [464, 787, 0, 20, "sea"], "Yuddha 123.18": [464, 810, 0, 15, "sea"],
    "The shorter flight": [669, 186, 0, 22, "chamber"], "Smith 6.111.14–17": [669, 218, 0, 16, "chamber"],
    "Sītā asks for company": [668, 329, 0, 28, "warning"],
    "Tārā calls the wives": [1112, 482, 0, 19, "chamber"],
    "Yuddha 123.33–36": [1112, 511, 0, 15, "chamber"],
    "The wives board": [682, 697, 0, 21, "warning"],
    "The ocean": [624, 876, 0, 32, "sea"],
    "A ring marks a sighting": [1120, 638, 0, 17, "sea"],
    "A square marks the halt": [1120, 668, 0, 17, "sea"],
  };
  const settlements = Object.fromEntries(Object.entries(points).map(([place, [key, dx, dy]]) =>
    [place, { at: a[key], offset: [dx, dy], kind: "illustrated", major: true }]));
  const visit = (prefix, key, label, locator, refs, note, event, item) => {
    const links = [];
    if (event) links.push({ label: "Follow the telling", hash: "#ramayana-timeline?event=" + event });
    if (item) links.push({ label: "Compare the passages", hash: "#ramayana-flight?item=" + item });
    return { id: prefix + "/" + key, place: nameOf(key), label, locator, refs, note, links };
  };
  const flight = (name, tint, note, visits) => ({
    name, tint, major: true, refs: unique(visits.flatMap(v => v.refs)), note, visits, stops: visits.map(v => v.place),
  });
  const long = (key, label, verse, note, event, item, earlier) => visit("yuddha", key, label,
    "Yuddha 123." + verse + (earlier ? " · Griffith " + earlier : ""), earlier ? [1, 0] : [1], note, event, item);
  const short = (key, label, verse, note, item, earlier) => visit("smith", key, label,
    "Smith 6.111." + verse + (earlier ? " · Griffith " + earlier : ""), earlier ? [2, 0] : [2], note, undefined, item);
  const routes = [
    flight("Sītā’s companions", wine, "Yuddha 123.1–56 · Follow the sights from Laṅkā. At Kiṣkindhā Sītā changes the company in the car.", [
      long("island", "The city below", "1–5", "The car rises. Rāma directs Sītā’s eyes first to Laṅkā on Mount Trikūṭa, then to the battlefield where he killed Rāvaṇa.", "battle"),
      long("bridge", "Across the sea", "16–18", "Rāma points to Nala’s bridge. His host once crossed on it. Now the travellers see the crossing from the air. The golden mountain Maināka rose from the ocean to offer Hanumān a rest.", "crossing", null, "VI.XXII"),
      long("city", "Sītā speaks", "22–25", "Rāma recalls Vālin’s death. Sītā sees the city and asks to travel with Tārā and the other wives. At Sugrīva’s earlier installation, Rāma’s exile kept him outside the city.", "request", "request", "IV.XXVI"),
      long("halt", "Tārā and the wives board", "26–37", "Rāma halts the car. Sugrīva carries his words inside to Tārā. She summons the women, who circle the car clockwise and board it, eager to see Sītā.", "boarding", "board"),
      long("hill", "More passengers", "37–39", "The car has risen with the women aboard. Rāma speaks again, pointing out the mountain where he made common cause with Sugrīva.", "pact", "rise", "IV.V"),
      long("water", "The lament at Pampā", "40", "Rāma shows Sītā where he mourned her absence. In his spring lament a bee dusted with pollen leaves one flower to feed at other trees. The poem leaves pollination open.", "lament", "pampa", "IV.I"),
      long("hut", "The leafy dwelling", "44–46", "Rāma shows her the hut from which Rāvaṇa took her. That scene returns in speech as the couple fly over it together. The Godāvarī comes into view next.", "theft", null, "III.XV, XLIX"),
      long("peak", "A brother’s plea", "51", "Rāma remembers Bharata coming to plead with him. Bharata went home with the sandals that would stand for his absent brother.", "plea", null, "II.CXII, CXV"),
      long("home", "Ayodhyā in sight", "53–56", "Birds crowd the banks of the Gaṅgā. Rāma invites Sītā to salute his father’s city. The travellers strain to see it. This glimpse precedes any welcome at the gates.", "sight"),
    ]),
    flight("Rāma’s shorter survey", green, "Smith 6.111.14–17 · Compare just these three landmarks. The survey continues from the city to the mountain.", [
      short("city", "A city among groves", "14", "Rāma points out Sugrīva’s city. Even here the earlier coronation belongs to a different scene. Rāma refused to enter the town on that occasion.", "short", "IV.XXVI"),
      short("hill", "The mountain next", "15–16", "The very next verse names Ṛśyamūka. Rāma recalls his agreement with Sugrīva. No boarding intervenes.", "mountain"),
      short("water", "Pampā in flower", "17", "Seeing the water prompts Rāma to recall his grief at being separated from Sītā.", "water"),
    ]),
  ];
  // The enlarged landing sits inside a ring of earlier and later journeys.
  // Solid marks belong to the selected stories on the ground. Keep their
  // coordinates separate from the air survey, even on a shared stretch.
  const sites = [
    ["siddha", "Siddhāśrama", 890, 46, 0, -15, "temple"],
    ["sona", "Śoṇa", 1038, 46, 0, -16, "camp"],
    ["mithila", "Mithilā", 1172, 42, 0, -16, "city"],
    ["guha", "Śṛṅgaverapura", 459, 70, 0, -25, "city"],
    ["prayaga", "Prayāga", 516, 142, 0, 25, "temple"],
    ["nandi", "Nandigrāma", 554, 93, 0, -19, "camp"],
    ["atri", "Atri’s retreat", 1100, 150, 0, -18, "temple"],
    ["agastya", "Agastya’s retreat", 1268, 238, 16, 4, "temple"],
    ["hill-camp", "Prasravaṇa", 472, 376, 0, 25, "camp"],
    ["honey", "Madhuvana", 272, 349, -16, 4, "landmark"],
    ["mahendra", "Mahendra", 230, 442, 0, 25, "pass"],
    ["shore", "The sea camp", 340, 514, 0, -21, "camp"],
    ["suvela", "Suvela", 296, 766, 15, 5, "pass"],
    ["grove", "Aśoka grove", 150, 786, 0, 25, "landmark"],
    ["arishta", "Ariṣṭa", 129, 841, 0, 24, "pass"],
    ["sarayu", "Sarayū", 662, 42, 15, 5, "landmark"],
    ["gomati", "Gomatī retreat", 332, 80, 0, -28, "camp"],
    ["bank", "The far bank", 231, 135, 0, 24, "landmark"],
    ["ashram", "Vālmīki’s retreat", 118, 209, 14, 5, "temple"],
    ["madhura", "Madhurā", 82, 288, 0, 25, "city"],
    ["naimisha", "Naimiṣa", 211, 56, 0, -17, "temple"],
  ];
  for (const [key, name, x, y, dx, dy, kind] of sites) {
    a[key] = [x, y];
    points[name] = [key, dx, dy];
    settlements[name] = { at: a[key], offset: [dx, dy], kind };
  }

  // Only the road prepared for Bharata's army is a constructed highway
  // (II.LXXX). The rest are passage bends for tracing selected episodes.
  const highway = [[718, 78], [675, 60], [617, 52], [573, 55], [533, 42], [493, 46]];
  land.roads = [{ name: "Bharata’s road to the Gaṅgā", kind: "highway", minZoom: 1, points: [a.home, ...highway, a.guha] }];
  land.rivers.push(
    // The small westward reach at the end of the story (Smith 7.100.1).
    [[801, -10], [749, 19], [723, 18], [702, 23], [671, 31], a.sarayu, [621, 34], [595, 2]],
    // Both the night halt and the sacrifice are on the Gomatī. Their
    // relative positions along it are conjectural (7.45.17, 7.82.14).
    [[175, -9], [186, 29], [206, 48], [236, 57], [259, 46], [291, 56], [314, 78], [352, 71], [376, 49], [399, -5]],
    [[945, -6], [967, 22], [1012, 30], [1033, 50], [1050, 60], [1084, 40], [1070, -5]],
    // A separate reach beside Śatrughna’s city (Smith 7.62.11).
    [[-9, 269], [42, 273], [76, 280], [71, 303], [64, 314], [74, 345], [111, 391]],
  );
  land.ridges.push(
    [[414, 357], [445, 349], [460, 328], [490, 344], [523, 339]],
    [[163, 402], [197, 421], [219, 400], [242, 427], [269, 415]],
    [[285, 764], [308, 769], [332, 766], [356, 786]],
  );
  const passage = (from, to, via, mode = "land", names) => passages.push({
    from: nameOf(from), to: nameOf(to), via, mode, ...(names && { names }),
  });
  passage("home", "siddha", [[810, 51], [846, 52]]);
  passage("siddha", "sona", [[935, 57], [989, 47]]);
  passage("sona", "mithila", [[1097, 30], [1146, 33]]);
  passage("mithila", "home", [[1116, 68], [978, 74], [842, 68]]);
  passage("home", "guha", highway);
  passage("guha", "prayaga", [[468, 95], [490, 121]]);
  passage("prayaga", "peak", [[571, 154], [747, 142], [877, 127]]);
  passage("home", "nandi", [[733, 140], [614, 147], [576, 125]]);
  passage("peak", "atri", [[1049, 117]]);
  passage("atri", "agastya", [[1147, 186], [1245, 233]]);
  passage("agastya", "hut", [[1249, 208]]);
  passage("hut", "water", [[1185, 241], [1144, 259]], "air", ["Sītā carried away"]);
  passage("water", "island", [[1231, 462], [1119, 566], [920, 692], [698, 792], [526, 841], [380, 884]], "air");
  passage("island", "grove", [[204, 817], [184, 786]]);
  passage("hut", "water", [[1176, 234], [1081, 260], [1080, 317]], "land", ["The brothers seek an ally"]);
  passage("water", "hill", [[1053, 314], [992, 301]], "land", ["The brothers seek an ally"]);
  passage("hill", "city", [[822, 237], [540, 241]], "land", ["The brothers seek an ally"]);
  passage("city", "hill-camp", [[431, 308], [459, 312]]);
  passage("hill-camp", "mahendra", [[427, 396], [346, 409], [277, 439]]);
  passage("mahendra", "island", [[183, 522], [138, 669], [171, 748]], "air");
  passage("grove", "arishta", [[107, 810]]);
  passage("arishta", "mahendra", [[81, 759], [132, 637], [177, 523]], "air");
  passage("mahendra", "honey", [[249, 391], [265, 377]], "air");
  passage("honey", "hill-camp", [[376, 329], [450, 343]], "air");
  passage("mahendra", "shore", [[283, 461], [306, 470]]);
  passage("shore", "bridge", [a.far, [257, 592]]);
  passage("bridge", "suvela", [a.near, [285, 748]]);
  passage("suvela", "island", [[265, 783]]);
  passage("prayaga", "guha", [[515, 102]], "air", ["News for Bharata"]);
  passage("guha", "nandi", [[500, 96]], "air");
  passage("home", "gomati", [[696, 58], [537, 36], [430, 42], [365, 66]]);
  passage("gomati", "bank", [[303, 95], [265, 105]], "river");
  passage("bank", "ashram", [[202, 181], [165, 199]]);
  passage("ashram", "naimisha", [[151, 133], [193, 110]]);
  passage("ashram", "madhura", [[78, 233], [76, 260]]);
  passage("madhura", "home", [[114, 240], [314, 184], [534, 121], [683, 151]]);
  passage("home", "sarayu", [[714, 72], [680, 65]]);
  function journey(prefix, name, tint, note, steps) {
    const seen = new Set();
    const visits = steps.map(([key, label, locator, detail, refs = [0], event]) => {
      const item = visit(prefix, key, label, locator, refs, detail, event);
      if (seen.has(key)) item.id += "-return";
      seen.add(key);
      return item;
    });
    routes.push({ name, tint, refs: unique(visits.flatMap(v => v.refs)), note, visits, stops: visits.map(v => v.place) });
  }
  journey("bow", "Viśvāmitra’s pupils", "#884821",
    "The princes go out to guard a sacrifice. An invitation to a second rite brings them to Mithilā. The path selects camps from the longer journey.", [
      ["home", "Two sons leave", "Griffith I.XX–XXIV", "Viśvāmitra asks Daśaratha for Rāma’s help against attacks on his rite. The king yields after Vasiṣṭha speaks and Lakṣmaṇa goes too."],
      ["siddha", "Six days of vigilance", "Griffith I.XXXI–XXXII · Smith 1.28.14–18, 1.29.23", "At the Perfect Hermitage the two princes guard the sacrifice. Rāma hurls Mārīca away with a shaft. Smith names the retreat Siddhāśrama.", [0, 4], "guard"],
      ["sona", "Stories on the bank", "Griffith I.XXXIII · Smith 1.30.14–18, 1.34.1–4", "Viśvāmitra takes leave of the grove. The company halts on the Śoṇa and Rāma’s curiosity about the country prompts a history of its rulers.", [0, 4]],
      ["mithila", "A test and four weddings", "Griffith I.L, LXVI–LXIX, LXXIII · Smith 1.72.17–21", "Rāma breaks Janaka’s bow. Messengers fetch Daśaratha from Ayodhyā. Both royal households are present when the four brothers take their brides’ hands.", [0, 4], "marriages"],
      ["home", "Brides in the capital", "Griffith I.LXXIV–LXXVII", "After a second test of Rāma’s skill with a bow on the way, Daśaratha brings the party home. The queens welcome the brides."],
    ]);
  journey("exile", "The forest households", "#674691",
    "From chariot to boat and raft. Several years of movement among forest retreats separate Citrakūṭa from Pañcavaṭī.", [
      ["home", "Sumantra drives out", "Griffith II.XL, XLV–XLVI", "The three exiles ride in Sumantra’s chariot. When citizens follow, the first night halt by the Tamasā gives the party a chance to slip away.", [0], "depart"],
      ["guha", "A charioteer sent back", "Griffith II.L–LII · Smith 6.111.28", "Guha receives the exiles beneath the iṅgudī tree. Rāma sends Sumantra back and crosses the Gaṅgā by boat. The flight later identifies the meeting place by name.", [0, 2]],
      ["prayaga", "Where two rivers meet", "Griffith II.LIV–LV", "Near the meeting of the Gaṅgā and Yamunā, Bharadvāja offers shelter. Rāma asks for somewhere more remote. The sage tells them where to build a raft."],
      ["peak", "A house by the hill", "Griffith II.LVI, XCV", "Lakṣmaṇa builds a cottage. Rāma points out the Mandākinī and the birds along its banks to Sītā. Later he will show her this mountain from the air."],
      ["atri", "Anasūyā’s gifts", "Griffith II.CXVII–CXIX · Smith 6.111.24", "At Atri’s retreat Sītā receives gifts from Anasūyā and tells her the story of the bow. The exiles press on into Daṇḍaka.", [0, 2]],
      ["agastya", "Another bow", "Griffith III.XI–XIII · Smith 3.12.17–25", "After their wanderings the travellers visit Agastya. He gives Rāma weapons and directs the party to a place close to the Godāvarī.", [0, 6]],
      ["hut", "A promise of protection", "Griffith III.XIV–XV · Smith 3.13.33–36", "On the approach they meet Jaṭāyus, a friend of Daśaratha. He offers to guard Sītā when the brothers are away. Lakṣmaṇa builds the new home.", [0, 6], "hut"],
    ]);
  journey("sandals", "Bharata’s embassy", "#9b4320",
    "The army’s road leads to the river. On the return journey Bharata retraces the river crossings with a pair of sandals.", [
      ["home", "A royal road", "Griffith II.LXXIX–LXXXIII · Smith 2.74.1–13, 21", "Bharata orders a road made for the expedition to fetch his brother. The men cut through trees, level the ground and prepare camps.", [0, 5]],
      ["guha", "Guha questions the army", "Griffith II.LXXXIV–LXXXIX", "Guha fears an attack on Rāma. Reassured by Bharata, he shows where the exiles slept and helps the party cross the river."],
      ["prayaga", "Hospitality for an army", "Griffith II.XC–XCII · Smith 2.85.45–48, 75", "Bharadvāja questions Bharata about his purpose. The hermitage provides a feast for the troops as well as their prince.", [0, 5]],
      ["peak", "The petition fails", "Griffith II.CII–CIII, CXII · Smith 2.104.21–23", "Bharata brings news of their father’s death and begs Rāma to return. He has to settle for the sandals touched by Rāma’s feet.", [0, 5], "brother"],
      ["prayaga", "An account for the host", "Griffith II.CXIII · Smith 2.105.5–15", "On the way back Bharata explains the outcome of the meeting to Bharadvāja. The sandals are going back with him.", [0, 5]],
      ["guha", "The army recrosses", "Griffith II.CXIII · Smith 2.105.19–23", "The return account names the crossing of the Yamunā before the force reaches Śṛṅgaverapura again.", [0, 5]],
      ["home", "A silent city", "Griffith II.CXIV–CXV", "Bharata finds the streets of Ayodhyā unnaturally quiet. He announces that he will live elsewhere."],
      ["nandi", "Rule in another’s name", "Griffith II.CXV · Smith 2.107.12–22", "At Nandigrāma the sandals receive royal honours. Here Bharata conducts the business that would have gone to Rāma.", [0, 5], "proxy"],
    ]);
  journey("abduction", "Sītā carried away", wine,
    "The long curve connects a named overflight to the landing. The poem gives no bearings for plotting the hill where the ornaments fall or the fight with Jaṭāyus.", [
      ["hut", "The guest reveals himself", "Griffith III.XLVI–XLIX", "The apparent ascetic who approached Sītā while the brothers were out seizes her. Jaṭāyus hears her calls for help.", [0], "taken"],
      ["water", "Over the water", "Griffith III.LIV, opening", "Sītā drops a scarf and ornaments to five figures on a hill. Griffith then takes the flight over Pampā. Neither the captive nor her abductor lands there."],
      ["island", "Arrival in Laṅkā", "Griffith III.LIV–LV · Smith 3.52.11–12, 3.53.11–13", "Rāvaṇa lands with Sītā, has her watched and shows her the wealth of his palace. His offers fail to win her over.", [0, 6]],
      ["grove", "A change of prison", "Griffith III.LVI · Smith 3.54.27–29", "The guards take their prisoner into the aśoka grove. Its position inside Laṅkā is an enlargement for reading the palace and grove scenes.", [0, 6], "prison"],
    ]);
  journey("pact", "The brothers seek an ally", green,
    "Follow Rāma and Lakṣmaṇa to the edge of Kiṣkindhā. Jaṭāyus gives a direction. His death and Kabandha’s instructions belong between the first two points.", [
      ["hut", "The empty dwelling", "Griffith III.LIX–LXII, LXVIII–LXIX · Smith 3.64.8–11", "The brothers search the abandoned hut and the woods beyond. The dying Jaṭāyus tells them that Rāvaṇa went south with Sītā.", [0, 6], "witness"],
      ["water", "Fruit and flowers", "Griffith III.LXXIII–LXXVI, IV.I · Smith 4.1.1–8", "Kabandha directs the brothers to Pampā. Śabarī receives them and shows them the wood. The spring scene sharpens Rāma’s grief.", [0, 7], "lake"],
      ["hill", "An introduction", "Griffith IV.III–VI · Smith 6.111.15–16", "Hanumān approaches on Sugrīva’s behalf. The princes meet his master, who can produce ornaments carried away with Sītā.", [0, 2], "alliance"],
      ["city", "Outside the city", "Griffith IV.XII–XVI, XXVI · Smith 4.25.7–11", "The challenges bring Vālin outside. After his death Sugrīva enters to be installed. The city marker here stands for Rāma’s approach to the outskirts.", [0, 7], "outside"],
      ["hill-camp", "A season of waiting", "Griffith IV.XXVII–XXXI", "From the mountain Rāma watches the rains. When the season turns he sends Lakṣmaṇa to remind Sugrīva of the search.", [0], "rain"],
    ]);
  journey("messenger", "Hanumān carries two tokens", "#59549a",
    "Hanumān flies out alone. He returns to his companions before they go on together. The short paths within the island pick out scenes in the city.", [
      ["mahendra", "The springing point", "Griffith IV.LXVI–LXVII, V.I · Smith 5.56.1–7", "Jāmbavān calls on Hanumān to make the crossing. Hanumān launches from Mahendra carrying Rāma’s ring. Maināka rises on the way and offers him a rest.", [0, 8], "leap"],
      ["island", "Night search", "Griffith V.II–IV, VII–XIII", "Hanumān enters after dark and searches the palace. When the rooms fail to yield Sītā he has to decide whether to return without her."],
      ["grove", "An exchange beneath the trees", "Griffith V.XIV–XVI, XXXVI–XXXVIII · Smith 5.34.1–5, 5.36.52–53", "The captive recognizes the ring. She refuses an immediate flight on Hanumān’s back and gives him a jewel to take to Rāma instead.", [0, 8], "reply"],
      ["island", "An envoy in bonds", "Griffith V.XLVIII–LIV", "Taken before Rāvaṇa, Hanumān identifies his mission. Vibhīṣaṇa saves him from execution. His burning tail spreads fire through Laṅkā.", [0], "tail"],
      ["grove", "One more visit", "Griffith V.LV–LVI · Smith 5.54.1–2", "Afraid his attack may have killed the one person he came to find, Hanumān seeks Sītā again before setting out.", [0, 8]],
      ["arishta", "Above the surf", "Griffith V.LVI", "He climbs wooded Ariṣṭa. The account lingers over its streams and cascades before the violence of his departure shakes the caves."],
      ["mahendra", "A shout overhead", "Griffith V.LVII · Smith 5.55.18–25", "The waiting party hears a triumphant shout before Hanumān reaches the summit. He can tell Aṅgada that he has both seen and spoken to Sītā.", [0, 8]],
      ["honey", "Aṅgada permits a feast", "Griffith V.LVIII · Smith 5.59.2–11, 5.62.29", "The returning party helps itself to honey from Sugrīva’s guarded grove. The king reads their high spirits as a sign of success.", [0, 8]],
      ["hill-camp", "The jewel delivered", "Griffith V.LXV · Smith 5.63.1–8, 21", "The party reaches Rāma and Lakṣmaṇa on Prasravaṇa. In Griffith’s account Hanumān puts the jewel in Rāma’s hand before giving his own report.", [0, 8], "jewel"],
    ]);
  journey("army", "The army at the ocean", "#7a5128",
    "An army needs a surface to cross. From the island height the commanders can inspect the city they will surround.", [
      ["hill-camp", "The report becomes a plan", "Griffith V.LXV, VI.I–IV", "Now that the searchers have returned, Rāma questions Hanumān about Laṅkā’s gates and walls. Sugrīva urges a march."],
      ["mahendra", "A view of the obstacle", "Griffith VI.IV", "After the march through the hills Rāma climbs Mahendra. From its height he sees the great reach of water."],
      ["shore", "An unexpected arrival", "Griffith VI.IV, XVII–XIX · Smith 6.111.13", "The host halts on the shore. Vibhīṣaṇa comes over from Laṅkā and Rāma grants him protection. The point represents the camp, whose exact location is uncertain.", [0, 2], "defection"],
      ["bridge", "A road for the host", "Griffith VI.XXI–XXII · Smith 6.111.10", "The ocean directs Rāma to Nala. The builders bring trees and rock to the water, making a way across for the assembled army.", [0, 2], "bridge"],
      ["suvela", "An island lookout", "Griffith VI.XXXVIII–XXXIX · Smith 6.29.8–18, 6.30.1", "Rāma and Lakṣmaṇa spend the night with their allies on Suvela. The next view is of Laṅkā from the island itself.", [0, 2]],
      ["island", "Before the walls", "Griffith VI.XLI–XLII, CX–CXIV", "The siege brings the host to the gates. Much later the surviving brother Vibhīṣaṇa becomes king. This marker includes the field outside Laṅkā.", [0], "installed"],
    ]);
  journey("envoy", "News for Bharata", "#305c7b",
    "At the end of the long aerial survey, separate the company’s halt from the messenger sent ahead. Griffith looks back to the moment of the order.", [
      ["prayaga", "The travellers pause", "Griffith VI.CXXVI–CXXVII · Smith 6.112.1–3", "The car comes down at Bharadvāja’s hermitage. Griffith then tells how Rāma had called Hanumān to him as Ayodhyā came into sight.", [0, 2], "hermit"],
      ["guha", "A friend informed", "Griffith VI.CXXVII · Smith 6.113.19–22", "Hanumān flies over the confluence to tell Guha that Rāma is returning with Sītā and his friends.", [0, 2]],
      ["nandi", "The brother’s reaction", "Griffith VI.CXXVII–CXXIX", "At Nandigrāma Hanumān finds Bharata dressed like a hermit. The news overwhelms him with joy. Here the waiting brother will eventually meet the returning party.", [0], "restore"],
    ]);
  journey("second-exile", "Sītā beyond the Gaṅgā", "#7c3860",
    "Follow the second separation in Smith’s seventh book. A long interval separates the hermitage from the appearance at the sacrifice. The last bend indicates no known road.", [
      ["home", "An undisclosed order", "Smith 7.44.15–21, 7.45.1–8", "Rāma has ordered Lakṣmaṇa to leave Sītā beyond the river. She sets out expecting to see the ascetics she had asked to visit.", [3], "order"],
      ["gomati", "An overnight stay", "Smith 7.45.17–21", "The party spends the night at a hermitage by the Gomatī. Its position relative to the later Naimiṣa assembly is uncertain.", [3]],
      ["bank", "Across by boat", "Smith 7.45.26–28, 7.46.1–17, 7.47.16–17", "Leaving Sumantra with the chariot, Lakṣmaṇa crosses the Gaṅgā with Sītā. He discloses the order after they land. She watches him withdraw.", [3], "abandoned"],
      ["ashram", "From grief to a household", "Smith 7.48.1–19, 7.58.1–7", "Children run to Vālmīki with word of the weeping woman. He takes her to the women of the retreat. Here she later gives birth to Kuśa and Lava.", [3], "twins"],
      ["naimisha", "The oath", "Smith 7.82.14, 7.83.2, 7.87.8–17, 7.88.4–14", "Vālmīki brings Sītā before the assembly at the sacrifice beside the Gomatī. After Rāma acknowledges the boys, Sītā appeals to Earth and is received into her arms.", [3], "earth"],
    ]);
  journey("last", "Śatrughna and the last procession", "#47565a",
    "Two visits to Ayodhyā frame Śatrughna’s rule beside the Yamunā. The long return bends compress separate journeys. The procession reaches the river in Smith’s final chapter.", [
      ["ashram", "The night of the births", "Smith 7.57.1–4, 7.58.1–13", "Travelling separately from his forces, Śatrughna asks Vālmīki for lodging. He hears the good news of the twins that night, then continues toward the Yamunā.", [3]],
      ["madhura", "A city on a curve", "Smith 7.60.3–5, 7.61.34–37, 7.62.5–14", "Śatrughna crosses the Yamunā and meets Lavaṇa. After his victory he establishes Madhurā, described as a crescent on the riverbank.", [3], "madhura"],
      ["home", "A visit in the twelfth year", "Smith 7.63.1–14", "Śatrughna longs to see Rāma again. He visits with a small following. Rāma allows him further visits but sends him back to govern.", [3]],
      ["madhura", "A division of command", "Smith 7.63.17, 7.98.1–11", "Years later messengers find Śatrughna in Madhurā. He divides his forces between his sons and gives each a seat of government.", [3], "successors"],
      ["home", "One chariot", "Smith 7.98.11–16, 7.99.12–18", "Śatrughna hastens to Ayodhyā in a single chariot and asks to accompany his brother. Households and ministers join Rāma’s departure.", [3]],
      ["sarayu", "The water ahead", "Smith 7.100.1–10, 20–26", "The company comes to the westward reach of the river. Brahmā calls Rāma to resume his divine form with his brothers. The close follows the people and creatures who enter the water.", [3], "river"],
    ]);
  return {
    ...view("", "The halt at Kiṣkindhā",
      "Follow the open circles from Laṅkā to see what Rāma shows Sītā. At Kiṣkindhā only Yuddha 123 turns down to the square. Tārā and the other wives join Sītā there. Smith 6.111 goes straight on to the mountain.",
      "The coast, rivers, ridges, bearings and spacing are schematic. The bend stands for the halt, with the car enlarged and its shape, colours and sample of passengers imagined. Each open circle marks a sighting. The other symbols trace earlier and later journeys. The dashed road marks Bharata’s preparations in II.LXXX. Passage bends connect selected episodes with intervening stops omitted. The two passages give no basis for a family tree of manuscripts.",
      witnesses, { chart: "land", climate: "none", allEstimated: true, symbolScale: .87,
        cartouche: [1124, 760], compass: [104, 539] }, routes),
    anchors, land, scene, places: { settlements, titles, within: { "Aśoka grove": "Laṅkā" }, regions: {
      "Sītā’s request": [276, 138, 817, 604], "Kings and hermitages": [28, 16, 818, 321],
      "Pampā and the forest": [943, 89, 432, 368], "The crossing": [50, 302, 491, 622],
      "Laṅkā and its heights": [56, 719, 380, 215],
    } }, passages,
  };
}

// Preserve the heights of events when the narration returns to them. The
// reign summary at the end of VI does not set a date for the events of VII.
function timeline() {
  const events = [], byId = new Map();
  let clock = 0;
  function add(id, track, name, locator, refs, note, kind = "milestone", back) {
    const order = events.length + 1, t = back ? byId.get(back).t : ++clock;
    const event = {
      id, name, t, order, readingOrder: order, segment: "story", orderSegment: "reading",
      // Only the verse numbers of the flight appear on the
      // curve. Every scene keeps its full locator in the reader.
      ...(track === "flight" && { date: locator }),
      narrativeRole: back ? "flashback" : "main", track, kind, major: kind !== "milestone",
      books: [title], ...cite(locator, refs, note),
    };
    byId.set(id, event);
    events.push(event);
  }
  add("sons", "court", "Four names", "Griffith I.XIX · Smith 1.17.6–12", [0, 4],
    "Kausalyā, Kaikeyī and Sumitrā bear four sons between them. Vasiṣṭha gives each boy a name. Griffith supplies a birth date absent from these Sanskrit lines.");
  add("guard", "rama", "The vigil", "Griffith I.XXXI–XXXII", [0],
    "Rāma and Lakṣmaṇa keep watch at Viśvāmitra’s sacrifice. A shaft sends Mārīca out to sea. He survives to lead Rāma away from a different forest dwelling.");
  add("bow", "rama", "Śiva’s bow", "Griffith I.LXVI–LXVII", [0],
    "Janaka tells how he found Sītā while ploughing. The test he set her suitors ends when Rāma draws the bow and it breaks.");
  add("marriages", "court", "Four weddings", "Griffith I.LXXI–LXXIII · Smith 1.71.5–10, 1.72.17–21", [0, 4],
    "Janaka gives Sītā and Ūrmilā to Rāma and Lakṣmaṇa. His brother’s daughters marry Bharata and Śatrughna at the same ceremonies.", "convergence");
  add("boons", "court", "Two boons", "Griffith II.VII–XI", [0],
    "Mantharā sees preparations for Rāma’s installation. At her urging Kaikeyī calls in two promises from the king. She wants Bharata crowned and Rāma sent away.");
  add("depart", "rama", "Into exile", "Griffith II.XVIII–XIX, XXVII–XXXI, XL", [0],
    "Rāma accepts fourteen years away. Sītā insists on sharing his life in the forest and Lakṣmaṇa asks to go too. All three leave by chariot.", "divergence");
  add("king-dead", "court", "The king dies", "Griffith II.LXIII–LXIV", [0],
    "Daśaratha recalls killing a young man whose blind parents depended on him. As he dies, the father’s prediction that he too would grieve for a son comes home.");
  add("crow", "rama", "The crow", "Griffith II.XCVI and note 374", [0],
    "At Citrakūṭa a crow hurts Sītā. Rāma sends an arrow after it. Griffith questions the authorship of this canto in a note.");
  add("brother", "court", "Bharata pleads", "Griffith II.CII–CIII, CXII · Smith 2.104.21–23", [0, 5],
    "Bharata brings word of their father’s death. He asks Rāma to rule and receives a pair of sandals which Rāma has stepped into and out of again.");
  add("proxy", "court", "The sandals", "Griffith II.CXV · Smith 2.107.12–22", [0, 5],
    "At Nandigrāma Bharata orders a royal canopy for the sandals. He refers the business of government to them while he keeps the kingdom for his brother.");
  add("hut", "rama", "A leaf house", "Griffith III.XI–XV", [0],
    "After years among the hermitages, the three follow Agastya’s directions to Pañcavaṭī. Lakṣmaṇa builds a dwelling by the Godāvarī.");
  add("sister", "lanka", "Śūrpaṇakhā", "Griffith III.XVII–XIX, XXXIII–XXXIV · Smith 3.17.18–22", [0, 6],
    "Rāma stops the attack on Sītā and Lakṣmaṇa cuts off Śūrpaṇakhā’s ears and nose. She appeals first to Khara and later to Rāvaṇa.");
  add("deer", "lanka", "The false cry", "Griffith III.XLII–XLVI", [0],
    "Mārīca draws Rāma away in the shape of a deer. Dying, he calls out in Rāma’s voice. Sītā sends Lakṣmaṇa after him and a stranger approaches.");
  add("taken", "lanka", "Sītā abducted", "Griffith III.XLIX–LII · Smith 3.49.36–39", [0, 6],
    "Rāvaṇa seizes Sītā. Jaṭāyus attacks him in the air and loses his wings. Rāvaṇa carries her on.", "divergence");
  add("prison", "lanka", "Under guard", "Griffith III.LIV–LVI · Smith 3.54.27–29", [0, 6],
    "Rāvaṇa displays his riches to Sītā in Laṅkā. Guards take her to the aśoka grove, where Hanumān will find her.");
  add("witness", "search", "Facing south", "Griffith III.LXVIII–LXIX · Smith 3.64.8–11", [0, 6],
    "The dying Jaṭāyus names Rāvaṇa and says he went south with Sītā. This gives the brothers a direction. The bird does not guide them to the island.");
  add("lake", "rama", "Grief at Pampā", "Griffith IV.I · Smith 4.1.1–8", [0, 7],
    "Rāma speaks to Lakṣmaṇa of fresh grass and flowering trees. In the Sanskrit opening he thinks of Bharata’s distress as well as Sītā’s abduction.");
  add("alliance", "search", "A pledge", "Griffith IV.III–VI", [0],
    "Hanumān brings the princes to Sugrīva. Rāma and Sugrīva make a pact before fire. Sugrīva shows Rāma the ornaments dropped by a captive.");
  add("valin", "search", "Vālin dies", "Griffith IV.XV–XVIII, XXII", [0],
    "Vālin ignores Tārā’s warning. Wounded by Rāma as he fights Sugrīva, he questions the justice of the shot and entrusts his son to his brother.", "death");
  add("outside", "search", "Rāma stays out", "Griffith IV.XXVI · Smith 4.25.7–11, 35", [0, 7],
    "Exile bars Rāma from entering the city. Sugrīva takes the throne inside and appoints Vālin’s son Aṅgada heir.");
  add("rain", "rama", "The rains", "Griffith IV.XXVII–XXXI, XXXIII–XXXVI", [0],
    "From Prasravaṇa Rāma watches the season pass. His impatience sends Lakṣmaṇa into Kiṣkindhā, where Tārā speaks for Sugrīva.");
  add("ring", "search", "The ring goes out", "Griffith IV.XL–XLIV · Smith 4.43.10–14", [0, 7],
    "Sugrīva has sent search parties out in four directions. Rāma singles out Hanumān and gives him a ring marked with his name.");
  add("sampati", "search", "A second bird", "Griffith IV.LIII, LVI–LVIII", [0],
    "The southern party fears returning empty-handed. Hearing the name of his brother Jaṭāyus, Sampāti asks how he died. He locates Sītā across the ocean in Laṅkā.");
  add("leap", "search", "Over the sea", "Griffith IV.LXVI–LXVII, V.I–IV", [0],
    "Jāmbavān reminds Hanumān of his strength. One member of the party crosses the water, shrinks his body and enters the city.");
  add("receive", "search", "Sītā takes the ring", "Griffith V.XV–XVI, XXXI–XXXVI · Smith 5.34.1–5", [0, 8],
    "In the grove a voice tells Rāma’s story. Sītā questions the speaker. The name engraved on the ring gives her something she can examine and hold.");
  add("reply", "rama", "Her reply", "Griffith V.XXXVIII · Smith 5.36.17–33, 52–53", [0, 8],
    "Sītā gives Hanumān a jewel for Rāma and recounts how he defended her against a crow. Why, she asks, has he done so little now?");
  add("memory", "rama", "The pursuing dart", "Griffith V.XXXVIII · Smith 5.36.26–29", [0, 8],
    "In her account the little weapon follows the bird until it seeks refuge with the very man who sent it. Smith specifies a blade from a bed of grass.", "milestone", "crow");
  add("tail", "lanka", "A burning tail", "Griffith V.XLVIII–LVI", [0],
    "Vibhīṣaṇa protests against killing an envoy. The punishment Rāvaṇa substitutes gives Hanumān a way to set the city alight. He then fears for Sītā.");
  add("jewel", "search", "The jewel returns", "Griffith V.LVII–LVIII, LXV · Smith 5.63.1–8, 21", [0, 8],
    "The searchers return to Prasravaṇa. Griffith has Hanumān give Rāma the jewel before his report. In Smith the company begins by reporting the captivity.");
  add("defection", "lanka", "A brother leaves", "Griffith VI.XIV–XIX", [0],
    "Vibhīṣaṇa fails to persuade Rāvaṇa to return Sītā. He crosses to Rāma’s camp and asks for protection. Sugrīva fears a trick.");
  add("bridge", "search", "Nala’s bridge", "Griffith VI.XXI–XXII · Smith 6.111.10", [0, 2],
    "After Rāma threatens the ocean, Nala directs the building of a crossing for the whole host. The name of the bridge survives in Rāma’s aerial survey.");
  add("serpents", "lanka", "Serpent bonds", "Griffith VI.XLV–L", [0],
    "Indrajit strikes both brothers down. Sītā is shown the field and believes them dead. Garuḍa’s arrival drives the serpents away.");
  add("summit", "search", "The healing peak", "Griffith VI.LXXIII–LXXIV", [0],
    "After a fresh attack Jāmbavān calls for Hanumān. The plants he seeks hide from him, so he tears off the summit. The scent restores the wounded host.");
  add("son-lost", "lanka", "Indrajit falls", "Griffith VI, prose after LXXV and opening of XCIII", [0],
    "Griffith compresses the fight into prose. Lakṣmaṇa kills Indrajit. When the verse resumes, messengers have to tell Rāvaṇa how his son died.");
  add("salve", "search", "A second remedy", "Griffith VI.CI–CII and notes 996–997", [0],
    "With Lakṣmaṇa down, Suṣeṇa sends Hanumān to Mahodaya. He brings the hill and Suṣeṇa crushes the leaves. Griffith reports the encounter with Bharata on this errand only in a note.");
  add("ravana", "lanka", "Rāvaṇa slain", "Griffith VI.CVIII–CX", [0],
    "At Mātali’s prompting Rāma turns to the weapon of Brahmā. The shaft pierces Rāvaṇa’s heart.", "death");
  add("installed", "lanka", "A second king", "Griffith VI.CXI–CXIV", [0],
    "The surviving brother laments, Mandodarī speaks over her husband and funeral rites follow. Lakṣmaṇa installs Vibhīṣaṇa in Laṅkā.");
  add("fire", "rama", "Fire restores Sītā", "Griffith VI.CXVII–CXX", [0],
    "After Rāma repudiates her in public, Sītā asks Lakṣmaṇa for a pyre. Fire brings her back unharmed, attesting to her fidelity.", "convergence");

  const sky = (id, name, verses, note, back, kind) =>
    add(id, "flight", name, "Yuddha " + verses, [1], note, kind, back);
  sky("takeoff", "The car rises", "123.1–3", "The aerial car takes off. Rāma asks Sītā to look down on Laṅkā.");
  sky("battle", "The fallen king", "123.4–5", "Rāma recalls killing Rāvaṇa on this battlefield.", "ravana");
  sky("crossing", "The sea road", "123.16", "Looking down at the bridge, Rāma tells Sītā it was built for her sake.", "bridge");
  sky("city", "Vālin recalled", "123.22", "Kiṣkindhā brings Vālin’s death back into the story.", "valin");
  sky("request", "Sītā asks", "123.23–25", "Sītā wants Tārā and the other wives to travel to Ayodhyā with her. Her words bring the story back to the present.", null, "revelation");
  sky("halt", "The car halts", "123.26–28", "Rāma stops the car and sends Sugrīva to bring the women.");
  sky("call", "Tārā calls", "123.29–35", "After Sugrīva speaks with her, Tārā calls the women together and describes what they will see in Ayodhyā.");
  sky("boarding", "The wives board", "123.36–37", "The women circle the car and climb aboard. When Rāma next points out a landmark, they are flying with Sītā.", null, "convergence");
  sky("pact", "The old alliance", "123.38–39", "By Ṛśyamūka Rāma takes up his account of the past, recalling his pact with Sugrīva.", "alliance");
  sky("lament", "The old grief", "123.40", "Rāma shows Sītā where he lamented her absence.", "lake");
  sky("theft", "The hut again", "123.44–45", "Rāma points to the hut where Rāvaṇa seized Sītā.", "taken");
  sky("plea", "Bharata recalled", "123.51", "From the air Rāma recalls his brother’s plea at Citrakūṭa.", "brother");
  sky("sight", "Home in sight", "123.55–56", "Back in the present, Rāma calls on Sītā to salute Ayodhyā. Others aboard try to glimpse the city too.");
  add("hermit", "search", "News goes ahead", "Griffith VI.CXXVI–CXXVII", [0],
    "Griffith describes a stop at Bharadvāja’s retreat, then tells how Rāma had sent Hanumān ahead. He wants the envoy to tell Guha the news and watch Bharata’s face when he hears of the return.");
  add("restore", "court", "Sandals restored", "Griffith VI.CXXIX", [0],
    "At Nandigrāma Bharata greets Sugrīva as a fifth brother. He places the sandals on Rāma’s feet and returns the government to him.", "convergence");
  add("crown", "court", "Consecration", "Griffith VI.CXXX · Smith 6.116.54–56, 90", [0, 2],
    "Vasiṣṭha seats Rāma with Sītā. The consecration closes the return. The ten thousand years of kingship in Smith’s last verse summarize a reign.");
  const last = (id, track, name, verse, note, kind) => add(id, track, name, "Smith " + verse, [3], note, kind);
  last("sages", "lanka", "After the war", "7.1.12–24, 7.2.4, 7.3.1–7, 7.9.26–33",
    "The sages single out Indrajit in their congratulations. Rāma’s questions open a history of the family of Laṅkā. Among the stories is Kaikasī’s challenge to her son to rival his brother.");
  last("order", "court", "Rumour at court", "7.44.2–9, 15–21",
    "Rāma says he knows Sītā is innocent. Fearing what his subjects are saying about her, he nevertheless orders Lakṣmaṇa to leave her across the Gaṅgā.");
  last("abandoned", "rama", "Left by the river", "7.45.17–28, 7.46.1–17, 7.47.16–17",
    "Sītā thinks she is on her way to visit ascetics. On the far bank Lakṣmaṇa tells her why they have come. She watches him go.", "divergence");
  last("refuge", "rama", "A new home", "7.48.1–19",
    "Children hear Sītā weeping. Vālmīki welcomes her as Janaka’s daughter and entrusts her to the women of his community.");
  last("twins", "rama", "Kuśa and Lava", "7.58.1–9",
    "Sītā gives birth to twins. Vālmīki distinguishes the elder and the younger as he directs a rite of protection. The materials of the rite give the children their names.");
  last("madhura", "court", "Śatrughna’s city", "7.61.34–37, 7.62.1–14",
    "Śatrughna kills Lavaṇa with an arrow. When the gods offer a boon he asks for Madhurā, the city he will one day hand to a son.");
  last("horse", "court", "The horse released", "7.82.12–14, 7.83.1–4, 9",
    "Rāma chooses a site beside the Gomatī in the Naimiṣa forest. Lakṣmaṇa guards the sacrificial horse while Rāma goes to the assembly.");
  last("sing", "rama", "Two singers", "7.84.1–11, 7.85.1–19",
    "The boys perform the opening of Rāma’s own story for him. After twenty cantos he offers gold. They have little use for it in the forest and refuse.");
  last("sons-owned", "court", "Acknowledged", "7.86.2–6, 7.87.8–17, 7.88.1–4",
    "Vālmīki brings Sītā into the assembly and vouches for the boys. Rāma publicly acknowledges both sons before Sītā takes her oath.", "revelation");
  last("earth", "rama", "Earth opens", "7.88.9–14, 7.89.3–4",
    "Sītā appeals to Earth. A throne rises and Earth embraces her. Rāma goes back to Ayodhyā, where a golden figure takes Sītā’s place in later sacrifices.");
  last("heirs", "court", "New kingdoms", "7.90.15–20, 7.91.9, 7.92.1–14",
    "Bharata’s sons take up seats after a military campaign. Rāma next finds territories for the two sons of Lakṣmaṇa. The brothers help settle the princes.");
  last("door", "court", "The forbidden door", "7.93.12–16, 7.94.1–3, 7.95.6–10",
    "Lakṣmaṇa guards Rāma’s private meeting with Time. To avert a curse on the whole kingdom he announces Durvāsas, knowing he risks his life.");
  last("loss", "rama", "Lakṣmaṇa goes", "7.96.12–17",
    "Rāma dismisses his brother to keep his pledge. Lakṣmaṇa goes straight to the Sarayū, stills his breath and is carried to heaven by Indra.");
  last("successors", "court", "A last refusal", "7.97.1–7, 17–18, 7.98.1–14",
    "Bharata declines the kingdom once more and recommends the twins. Rāma installs them. On hearing the news, Śatrughna appoints his sons and hurries back.");
  last("river", "rama", "Into the Sarayū", "7.98.21–26, 7.99, 7.100.1–10, 20–26",
    "Rāma leaves Ayodhyā with his followers. As he enters the river Brahmā calls to him as Viṣṇu. The closing verses follow the people and animals into the water and beyond.", "convergence");

  const path = (...args) => reading(byId, ...args);
  const routes = [
    path("retrospect", "What Rāma remembers",
      "Read the outward episodes in their order, then hear them in reverse. The brief interruption over Kiṣkindhā belongs to Yuddha 123.", [
        ["brother", "When Rāma points out Citrakūṭa, this is the visit he will choose to tell Sītā about."],
        ["proxy", "The sandals stay behind in Bharata’s care for the whole of the southern adventure."],
        ["taken", "The landmark on the flight will be a dwelling emptied of its occupants."],
        ["lake", "Rāma’s listener beside the lake is Lakṣmaṇa. In the air he can address Sītā herself."],
        ["alliance", "The pledge gives the mountain its place in the story of the search."],
        ["valin", "Vālin’s fall will be the cue for identifying the city of his successor."],
        ["outside", "Keep this refusal separate from the later question of whether the car comes down."],
        ["ring", "The new proof of identity crossing the sea bears Rāma’s own name."],
        ["receive", "A messenger can now speak to Sītā on Rāma’s behalf."],
        ["reply", "Sītā tells the messenger about a private scene from the early days of exile at Citrakūṭa."],
        ["jewel", "The bearer who set off with a ring can show another object when he comes back."],
        ["bridge", "The army needs a road. The reunited couple will see it from the air."],
        ["ravana", "The survey of the dead will begin with the king who took Sītā."],
        ["fire", "Fire’s intervention brings the speaker and the listener on the homeward flight together again."],
        ["takeoff", "The first point of view is the passenger’s, looking down on the island."],
        ["battle", "First descent into memory, still close in time to the departure."],
        ["crossing", "The route out of the island passes above the way the army came in."],
        ["city", "At this point Smith continues directly to the mountain.", "Yuddha 123.22 · Smith 6.111.14–15", [1, 2]],
        ["request", "Sītā brings the action back to the present by asking for company."],
        ["halt", "Rāma makes her request possible by stopping and sending someone into town."],
        ["call", "The request changes speakers twice more before the passengers can act."],
        ["boarding", "Watch for the order of movements. First a clockwise circuit, then the ascent."],
        ["pact", "The line falls to the old pledge now that Rāma is speaking again."],
        ["lament", "Both readings remember Pampā as a place of separation.", "Yuddha 123.40 · Smith 6.111.17", [1, 2]],
        ["theft", "The couple can now see the same hut from which one was carried off."],
        ["plea", "This memory of Bharata precedes the first glimpse of the capital."],
        ["sight", "As Rāma asks Sītā to salute Ayodhyā the other passengers look out too."],
        ["restore", "The first journey in this sequence ends here when the sandals reach their owner."],
        ["crown", "The flight is over. The public rite installs the man once represented by the sandals."],
      ]),
    path("rule", "Who holds the kingdom?",
      "A promised crown, an absent heir and the two occasions on which Bharata wants someone else to rule.", [
        ["sons", "Vasiṣṭha names Rāma first. Bharata, the son of a different mother, comes next."],
        ["marriages", "All four princes now have wives from the two branches of Janaka’s family."],
        ["boons", "Kaikeyī’s first demand is for her own son, who is away when she makes it."],
        ["depart", "The second demand takes the intended ruler out of Ayodhyā for fourteen years."],
        ["king-dead", "The father who made the promises dies with his sons away."],
        ["brother", "Bharata asks Rāma to step onto the gold-trimmed footwear before handing it over."],
        ["proxy", "Rāma’s seat is represented outside the capital. Bharata takes the sandals to Nandigrāma."],
        ["restore", "Bharata gives back the charge he accepted, along with the objects that represented it."],
        ["heirs", "Bharata can help establish his own sons elsewhere while Rāma still rules."],
        ["successors", "This time Rāma offers Bharata the throne directly. Bharata proposes Kuśa and Lava."],
      ]),
    path("search", "Evidence from the south",
      "Two birds, a captive’s ornaments and a messenger’s account narrow the distance between Sītā and Rāma.", [
        ["deer", "A borrowed voice brings Lakṣmaṇa away, leaving no brother to see the abduction."],
        ["taken", "The bird that tries to stop Rāvaṇa is still alive when the chase moves on."],
        ["witness", "Jaṭāyus can supply the name of the assailant and his direction of travel."],
        ["alliance", "The possessions Sugrīva produces are evidence of a flight overhead."],
        ["rain", "The new king has yet to make good on his promise when the weather clears."],
        ["ring", "The ring will identify an envoy to Sītā, reversing the direction of the earlier evidence."],
        ["sampati", "News of his brother’s death draws Sampāti into the conversation."],
        ["leap", "A report from the mainland now has to be checked inside the city."],
        ["receive", "The search ends in a conversation. Seeing Sītā is only part of Hanumān’s errand."],
        ["memory", "The story of the pursuing dart can travel even without its material token."],
        ["jewel", "The searchers can tell Rāma that Sītā is alive and supply her sign."],
      ]),
    path("citadel", "A dissenter in Laṅkā",
      "Follow the consequences of taking Sītā through the household of the king who ordered her confinement.", [
        ["sister", "After Khara’s defeat Śūrpaṇakhā brings her report to her other brother."],
        ["prison", "Rāvaṇa can compel the guards to watch Sītā. He cannot make her accept his offer."],
        ["tail", "Vibhīṣaṇa argues that a king must distinguish a messenger from those who sent him."],
        ["defection", "An adviser who could once change the sentence on a prisoner now has to seek refuge himself."],
        ["bridge", "Vibhīṣaṇa is on Rāma’s side of the water before there is a bridge."],
        ["serpents", "The king’s son can temporarily put both princes out of action."],
        ["son-lost", "It is one of those princes, Lakṣmaṇa, who ultimately kills him."],
        ["ravana", "The combat leaves Vibhīṣaṇa responsible for mourning the brother he opposed."],
        ["installed", "The consecration in Laṅkā precedes the one in Ayodhyā."],
        ["sages", "The death of Indrajit will draw a fresh question from Rāma even after his own installation."],
      ]),
    path("rescues", "Three reversals on the field",
      "Sītā and Rāma both mistake an injured man for a dead one. Watch how each escape from death changes the next encounter.", [
        ["serpents", "The sight of the princes lying still convinces Sītā. Garuḍa will free them from the living bonds.", "Griffith VI.XLVII–L", [0]],
        ["summit", "On the second occasion Jāmbavān asks first about the survival of the one fighter who can bring the healing plants."],
        ["son-lost", "Lakṣmaṇa survives to kill the prince who brought the two brothers down."],
        ["salve", "This time the person who thinks Lakṣmaṇa dead is Rāma. Suṣeṇa sees signs of life before asking for help."],
        ["ravana", "Once the wounded brother is restored, the final duel can resume.", "Griffith VI.CII–CIII, CVIII–CX", [0]],
      ]),
    path("oaths", "Who can speak for Sītā?",
      "Move from objects and private memories to two assemblies and two different divine responses.", [
        ["bow", "Janaka describes finding the daughter for whom he set the test."],
        ["crow", "An incident in a disputed canto becomes the subject of a second telling."],
        ["reply", "Sītā makes a complaint out of the private memory she sends to Rāma."],
        ["fire", "Fire speaks for Sītā after the battle, and the couple leave together."],
        ["request", "In this version Sītā can determine who shares her journey home."],
        ["order", "Rāma’s own assurance of her innocence no longer protects her against public suspicion."],
        ["abandoned", "The journey she expects changes its meaning only after the river crossing."],
        ["refuge", "Vālmīki gives her a place among the women of the hermitage."],
        ["twins", "The ascetic who received the mother now directs the naming of her sons."],
        ["horse", "The great gathering brings an audience together in the forest."],
        ["sing", "The children tell the king that Vālmīki composed the account of his deeds."],
        ["sons-owned", "Before Sītā speaks, the father has already declared that he knows the boys are his."],
        ["earth", "Earth receives Sītā herself. This second intervention leaves Rāma to return alone."],
      ]),
    path("departures", "Those who leave Ayodhyā",
      "Compare two royal promises that cost Lakṣmaṇa his home and the different choices open to his brothers.", [
        ["depart", "The first time Rāma goes away, Lakṣmaṇa begs to go too."],
        ["hermit", "The brothers are close to home when Hanumān sets off ahead of them."],
        ["crown", "The obligations of the old exile have ended by the time Rāma and Sītā sit together."],
        ["abandoned", "Lakṣmaṇa must now escort Sītā away and go back without her."],
        ["madhura", "Another brother, Śatrughna, gains a seat of government away from Ayodhyā."],
        ["door", "Lakṣmaṇa decides to bear the risk himself when a visitor threatens the country."],
        ["loss", "The brother who followed Rāma into exile leaves first this time."],
        ["successors", "The new rulers allow Bharata and Śatrughna to go with Rāma."],
        ["river", "The journey ends in the Sarayū. Rāma has already told Vibhīṣaṇa to keep ruling in Laṅkā."],
      ]),
  ];
  const links = [
    ["boons", "depart", "The price of the crown", "Kaikeyī’s two demands put the elder son on the road."],
    ["brother", "proxy", "An absent ruler", "The pair Bharata brings back supplies his means of governing."],
    ["deer", "taken", "A false cry", "Mārīca’s cry draws away the last defender of the dwelling."],
    ["sampati", "leap", "An island named", "Sampāti’s report gives the expedition its destination across the sea."],
    ["ravana", "installed", "Succession in Laṅkā", "The king’s death leaves the throne open to his brother."],
    ["request", "halt", "A change of course", "Sītā’s request leads Rāma to stop at Kiṣkindhā."],
    ["order", "abandoned", "The far bank", "The journey to the ascetics gives Lakṣmaṇa the means to carry out Rāma’s order."],
    ["door", "loss", "The cost of the interruption", "Rāma’s promise to Time costs him his brother."],
  ].map(([from, to, label, note]) => {
    const pair = [byId.get(from), byId.get(to)];
    return { from, to, label, kind: "causal", books: [title], curve: -24,
      ...cite(pair.map(e => e.locator).join(" · "), unique(pair.flatMap(e => e.refs)), note) };
  });
  const tick = (event, label, reading = false) => ({
    t: byId.get(event)[reading ? "order" : "t"], label, segment: reading ? "reading" : "story", major: true,
  });
  const basis = "Griffith I–VI sets the order through the coronation. Within the flight read Yuddha 123 in verse order. After the coronation follow Smith 7.1–100. Both Griffith and Smith summarize the reign at the end of VI.";
  const uncertainty = "Steps count scenes. The order of narration supplies a working order when episodes concern separate parties. A recollection takes the height of the scene recalled. Smith 6.111.14–17 has no boarding.";
  const geography = {
    chart: "timeline", archetype: "warp", cartouche: [290, 39], calendar: "Rāma looks back on the flight home",
    chronology: { basis, uncertainty, refs: [0, 1, 2, 3], travel: "Read to the right through the poem. Read down from the flight to the events recalled. The car keeps flying while Rāma speaks of the past." },
    warp: {
      mode: "narrative", readingScale: { unit: "passage", segments: [{ id: "reading", t0: 0, t1: events.length + 1 }] },
      storyScale: { unit: "scene", segments: [{ id: "story", t0: 0, t1: clock + 1 }] }, storyLabel: "Order of events",
      storyTicks: [tick("sons", "Ayodhyā"), tick("brother", "Citrakūṭa"), tick("taken", "Pañcavaṭī"), tick("lake", "Pampā"),
        tick("ring", "The search"), tick("jewel", "Prasravaṇa"), tick("ravana", "Battle"), tick("request", "The flight"),
        tick("crown", "Homecoming"), tick("twins", "The twins"), tick("earth", "Naimiṣa"), tick("river", "Sarayū")],
    },
    axis: { label: "Order of telling", ticks: [
      ["bow", "I · The bow"], ["brother", "II · Exile"], ["taken", "III · The hut"], ["ring", "IV · The ring"],
      ["reply", "V · The jewel"], ["ravana", "VI · Battle"], ["call", "The halt"], ["restore", "Home"],
      ["twins", "VII · Birth"], ["sing", "The song"], ["river", "The river"],
    ].map(([id, label]) => tick(id, label, true)) },
    tracks: [
      ["rama", "Rāma and Sītā", green], ["court", "Kings and heirs", "#87551e"], ["lanka", "The court of Laṅkā", wine],
      ["search", "Allies and envoys", "#485997"], ["flight", "Voices in the car", "#733f77"],
    ].map(([id, label, tint]) => ({ id, label, tint, kind: "thread" })), events, links,
    annotations: [
      { at: [565, 139], width: 340, title: "The missing halt", text: "The climb from Vālin’s death to Sītā’s request belongs to Yuddha 123.22–37. Smith 6.111.14–17 passes directly from the city to the mountain." },
      { at: [220, 359], width: 320, title: "A different token", text: "Hanumān takes a ring to Sītā and brings a jewel back. Her message reaches further into the past, to a crow at Citrakūṭa." },
      { at: [1079, 664], width: 260, title: "Two endings", text: "Book VI brings Sītā home. In VII her sons sing of Rāma’s deeds. After her oath Rāma leaves the assembly without her." },
    ],
  };
  return view("-timeline", "The past below the car",
    "Read right through seven books and up through events. Each dip revisits an earlier moment. Sītā does this first in her message from the grove. On the flight she brings the story back to the present.",
    uncertainty, witnesses, geography, routes);
}

// The upper pairs are arranged around a central passage for the two
// different ties to Sugrīva. The lower register reads Laṅkā on its own
// generational scale. Father-only descents leave unnamed mothers open.
function family() {
  const nodes = [], unions = [], edges = [], index = new Map();
  const house = (id, name, color) => ({ id, name, color });
  const houses = [house("ayodhya", "Ayodhyā", ink), house("mithila", "Mithilā", wine),
    house("kish", "Kiṣkindhā", green), house("lanka", "Laṅkā", "#693b68")];
  function person(id, name, epithet, house, generation, x, y, source, solid = false, w = 125) {
    const n = { id, name, epithet, house, generation, at: [x, y], w, h: 49, size: w < 124 ? 14 : 16,
      major: solid, solid, ...source };
    index.set(id, n);
    nodes.push(n);
  }
  const position = id => index.get(id).at;
  const last = (verses, note) => cite("Smith " + verses, [3], note);
  function join(a, b, children, note, kind = "marriage", color = wine) {
    const [left, y] = position(a), [right] = position(b);
    unions.push({ partners: [a, b], at: [(left + right) / 2, y], kind, color, weight: 2, note,
      ...(children.length && { children, busY: y + 46 }) });
  }
  const line = (from, to, kind, note, via, label) => edges.push({
    from, to, kind, note, via, ...(label && { label, pinLabel: true }),
  });
  const parent = (from, to, note, via) => line(from, to, "parent", note, via);
  const queen = (id, name, epithet, x, note) =>
    person(id, name, epithet, "ayodhya", 0, x, id === "sumitra" ? 100 : 189, cite("Griffith I.XIX · Smith 1.17.6–12", [0, 4], note));
  person("king", "Daśaratha", "King of Ayodhyā", "ayodhya", 0, 606, 100,
    cite("Griffith I.XIX, II.XI–XII · Smith 1.69.30", [0, 4],
      "Aja’s son has four sons of his own. His old promises to Kaikeyī let her challenge the proposed succession of the eldest."), true);
  queen("kausalya", "Kausalyā", "Rāma’s mother", 606, "The celebration in Ayodhyā begins with the birth of her son Rāma, the eldest of the four.");
  queen("kaikeyi", "Kaikeyī", "Bharata’s mother", 794, "Her son is Bharata. In the naming account his mother’s identity distinguishes him from the two sons of Sumitrā.");
  queen("sumitra", "Sumitrā", "Mother of two", 794, "Both Lakṣmaṇa and Śatrughna are hers. They appear together in the birth account, then attach themselves to different brothers.");
  person("janaka", "Janaka", "King of Mithilā", "mithila", 0, 352, 189,
    cite("Griffith I.LXVI, LXXI–LXXIII · Smith 1.70.12–21", [0, 4],
      "The elder of Hrasvaroman’s sons, Janaka describes finding Sītā under the plough. He gives her and Ūrmilā in marriage to brothers."));
  person("kushadhvaja", "Kuśadhvaja", "Janaka’s brother", "mithila", 0, 1048, 189,
    cite("Griffith I.LXXI–LXXIII · Smith 1.70.13–19, 1.71.5–10", [0, 4],
      "Janaka installs his younger brother at Sāṅkāśya. Kuśadhvaja’s daughters complete the two further matches proposed for Bharata and Śatrughna."));
  const wedding = (id, name, epithet, x, source, solid) =>
    person(id, name, epithet, ["sita", "mandavi", "urmila", "shrutakirti"].includes(id) ? "mithila" : "ayodhya",
      1, x, 278, source, solid);
  const bride = (verse, note) => cite("Griffith I.LXXIII · Smith 1.72." + verse, [0, 4], note);
  wedding("urmila", "Ūrmilā", "Lakṣmaṇa’s bride", 271,
    bride("18", "Janaka calls Lakṣmaṇa forward after giving Sītā to Rāma. Ūrmilā is his other daughter."));
  wedding("lakshmana", "Lakṣmaṇa", "Sumitrā’s son", 109,
    cite("Griffith I.XIX, II.XXXI, XL · Smith 7.96.13–17", [0, 3],
      "He asks to go to the forest with Rāma and Sītā. The final separation from Rāma takes him to the Sarayū before the others."));
  wedding("sita", "Sītā", "Janaka’s daughter", 444,
    cite("Griffith I.LXVI, LXXIII · Yuddha 123.23–25", [0, 1],
      "The daughter Janaka found in the earth marries Rāma. On the homeward flight Sītā asks for Tārā and the other wives to join her."), true);
  wedding("rama", "Rāma", "Kausalyā’s son", 606,
    cite("Griffith I.XIX, LXXIII, IV.V · Smith 7.97.17–18", [0, 3],
      "The eldest prince marries Sītā at Mithilā. In exile he makes a pact with Sugrīva. At the end of his reign he installs both sons."));
  wedding("bharata", "Bharata", "Kaikeyī’s son", 794,
    cite("Griffith I.XIX, II.CXII, VI.CXXIX · Smith 2.107.12–22", [0, 5],
      "He governs for Rāma under the sign of the sandals. At the reunion he embraces Sugrīva and counts him as a fifth brother."), true);
  wedding("mandavi", "Māṇḍavī", "Bharata’s bride", 956,
    bride("19", "When Janaka presides at the wedding of his niece it is Bharata whom he asks to take her hand."));
  wedding("shatrughna", "Śatrughna", "Sumitrā’s son", 1291,
    cite("Griffith I.XIX, VI.CXXIX · Smith 2.1.1–7, 7.98.9–14", [0, 5, 3],
      "He accompanies Bharata to the maternal family in Kekaya and prepares the welcome at his request. Later he divides his own command between his sons."));
  wedding("shrutakirti", "Śrutakīrti", "Śatrughna’s bride", 1129,
    bride("20–21", "The last of the four brides presented by Janaka, she marries the other son of Sumitrā."));
  const son = (id, name, epithet, x, verse, note) => person(id, name, epithet, "ayodhya", 2, x, 365, last(verse, note));
  son("kusha", "Kuśa", "Kuśāvatī", 444, "7.58.4–7, 7.88.4, 7.97.17–18, 7.98.4",
    "The elder twin receives his name from the grass used in the naming rite. His father acknowledges both boys at the sacrifice. Kuśa’s city stands beside the Vindhyas.");
  son("lava", "Lava", "Northern Kosala", 579, "7.58.4–7, 7.88.4, 7.97.7, 17–18, 7.98.5",
    "The younger boy shares his brother’s public recognition. Bharata proposes that Lava receive the northern territory. Rāma adopts the proposal.");
  son("taksha", "Takṣa", "Takṣaśilā", 821, "7.90.15–20, 7.91.9",
    "The first of Bharata’s sons named when Rāma orders the expedition. After the campaign Bharata settles him at Takṣaśilā.");
  son("pushkala", "Puṣkala", "Bharata’s son", 956, "7.90.16–20, 7.91.9",
    "The second prince named in the commission shares the expedition with Takṣa. Smith’s electronic text reads Puṣkala at the departure and Puṣkara in the settlement verse.");
  son("angada-kosala", "Aṅgada of Kosala", "Lakṣmaṇa’s son", 109, "7.92.2–3, 8–13",
    "Lakṣmaṇa accompanies him west and stays for a year. His namesake at Kiṣkindhā is Vālin’s son.");
  son("chandraketu", "Candraketu", "Candrakāntā", 271, "7.92.2–3, 9–14",
    "For this second son of Lakṣmaṇa the account names a city in Malla country. He goes north with Bharata.");
  son("subahu", "Subāhu", "Madhurā", 1129, "7.98.7–11",
    "Śatrughna installs both sons when news from Ayodhyā reaches him. Subāhu receives his father’s seat at Madhurā.");
  son("shatrughati", "Śatrughātin", "Vaidiśa", 1291, "7.98.9–11",
    "While his brother receives Madhurā, Śatrughna sends him to Vaidiśa with a share of the army.");

  for (const [id, mother, x] of [["rama", "kausalya", 518], ["bharata", "kaikeyi", 882],
    ["lakshmana", "sumitra", 129], ["shatrughna", "sumitra", 1271]]) {
    const note = "Griffith I.XIX · Smith 1.17.6–12 · " + index.get(id).name + " is the son of Daśaratha and " + index.get(mother).name + ".";
    parent("king", id, note, [[606, 139], [x, 139], [x, 221]]);
    const side = (x < 700 ? -1 : 1) * 37;
    parent(mother, id, note, mother === "sumitra" ? [[794, 65], [x + side, 65], [x + side, 221]] : undefined);
  }
  line("janaka", "sita", "adoptive", "Griffith I.LXVI, LXXIII · Janaka raises the child he found under the plough.",
    undefined, "Raises her");
  parent("janaka", "urmila", "Smith 1.70.21, 1.72.17–18 · Janaka offers two daughters.");
  parent("kushadhvaja", "mandavi", "Smith 1.71.5–10, 1.72.19 · Janaka presides for his brother.", undefined);
  parent("kushadhvaja", "shrutakirti", "Smith 1.71.5–10, 1.72.20 · The second of the king’s two daughters named at the weddings.");
  for (const [a, b] of [["sita", "rama"], ["bharata", "mandavi"], ["urmila", "lakshmana"], ["shatrughna", "shrutakirti"]]) {
    join(a, b, a === "sita" ? ["kusha", "lava"] : [],
      "Griffith I.LXXIII · Smith 1.72.17–21 · Janaka presides at Mithilā." + (a === "sita" ? " Smith 7.58.1–7 and 7.88.4 · The twins are named and later acknowledged." : ""));
  }
  for (const [father, child, branch, verse] of [
    ["bharata", "taksha", "pushkala", "7.90.16"], ["lakshmana", "angada-kosala", "chandraketu", "7.92.2–3"],
    ["shatrughna", "shatrughati", "subahu", "7.98.9–10"],
  ]) {
    for (const id of [child, branch]) parent(father, id,
      "Smith " + verse + " · " + index.get(father).name + " is named as the father of " + index.get(id).name + ".",
      id === child ? undefined : [[position(father)[0], 318], [position(branch)[0], 330]]);
  }

  const ally = (id, name, epithet, x, source, solid = false, y = 470) =>
    person(id, name, epithet, "kish", id === "sushena" ? 0 : y === 560 ? 2 : 1, x, y, source, solid, 122);
  ally("kesarin", "Kesarin", "A mountain king", 101, last("7.35.19–20",
    "Agastya calls Kesarin Hanumān’s father and identifies Añjanā as his wife, then names Wind as the begetter."));
  ally("anjana", "Añjanā", "Hanumān’s mother", 263,
    cite("Griffith IV.LXVI · Smith 7.35.19–20", [0, 3], "Jāmbavān recalls Hanumān’s birth as he urges him to cross the ocean. The later account again names Añjanā and her husband."));
  ally("wind", "Vāyu", "Wind", 411,
    cite("Griffith I.XVI · Smith 7.35.20–28", [0, 3], "The divine father follows his child when the boy leaps into the sky after the sun."));
  ally("hanuman", "Hanumān", "Bearer of the ring", 263,
    cite("Smith 4.38.17, 4.43.10–14, 5.34.1–5, 7.35.19–20", [7, 8, 3],
      "Kesarin is called his father. Agastya also names Wind as his begetter. Rāma entrusts Hanumān with the ring that he will show Sītā."), true, 560);
  ally("ruma", "Rumā", "Sugrīva’s wife", 548,
    cite("Smith 4.20.19, 4.25.38, 4.34.5", [7], "Her separation from Sugrīva ends with Vālin’s defeat. The account of the installation names the return of wife as well as kingdom."));
  ally("sugriva", "Sugrīva", "King of Kiṣkindhā", 700,
    cite("Griffith IV.V, XXVI, VI.CXXIX · Yuddha 123.26–32 · Smith 1.16.19", [0, 1, 4],
      "The son of the Sun is Vālin’s brother. Rāma’s ally brings the invitation to Tārā in the longer flight. Bharata then welcomes him into the family in words."), true);
  ally("tara", "Tārā", "Calls the wives", 876,
    cite("Griffith IV.XV, XXI–XXII · Smith 4.34.5 · Yuddha 123.24–36", [0, 7, 1],
      "Vālin’s wife and Aṅgada’s mother, she later places herself beside Rumā in Sugrīva’s household. In the longer flight she calls the wives together."), true);
  ally("valin", "Vālin", "Indra’s son", 1038,
    cite("Griffith IV.IX–X, XXII · Smith 1.16.19, 4.22.9–17", [0, 4, 7],
      "The elder brother returns from the cave and drives Sugrīva out. Dying, Vālin asks him to look after Tārā’s son and offers him his golden garland."));
  ally("sushena", "Suṣeṇa", "Tārā’s father", 1208,
    cite("Smith 4.41.2, 52, 4.46.9", [7], "The king sends Tārā’s father to search the west. Suṣeṇa returns from his quarter without Sītā."));
  ally("angada", "Aṅgada", "Vālin’s heir", 957,
    cite("Griffith IV.XXII, XXVI, XLI · Smith 4.22.9–12, 4.25.35", [0, 7],
      "The son of Vālin and Tārā becomes crown prince under his uncle Sugrīva. He goes south in the search for Sītā."), false, 560);
  join("kesarin", "anjana", [], "Smith 7.35.19–20 · Agastya names Kesarin’s wife.");
  parent("anjana", "hanuman", "Smith 7.35.20 · Añjanā bears Hanumān.");
  line("kesarin", "hanuman", "kin", "Smith 4.38.17, 7.35.19 · Kesarin is called his father.", undefined, "Father");
  line("wind", "hanuman", "divine", "Smith 7.35.20 · Vāyu begets Hanumān.", undefined, "Divine father");
  join("ruma", "sugriva", [], "Smith 4.25.38 · Rumā is named as the wife restored to Sugrīva.");
  join("tara", "valin", ["angada"], "Griffith IV.XV, XXII · Smith 4.22.9–14 · Vālin commends Tārā and their son to his brother.");
  line("rama", "sugriva", "bond", "Griffith IV.V · Rāma and Sugrīva pledge friendship.", [[659, 329], [659, 413]], "Allies");
  line("bharata", "sugriva", "bond", "Griffith VI.CXXIX · Bharata calls his brother’s ally the fifth brother.", [[736, 329], [736, 413]], "Fifth brother");
  line("sugriva", "tara", "bond", "Yuddha 123.29–32 · Sugrīva asks Tārā to bring the women. Smith 4.34.5 places her with Rumā.", undefined, "Invitation");
  line("sugriva", "angada", "bond", "Smith 4.25.35 · The new king invests his nephew as crown prince.", undefined, "Appoints");
  // Route the descent from Suṣeṇa over the pair to leave their marriage clear.
  parent("sushena", "tara", "Smith 4.41.2 · Tārā’s father leads the western search.", [[1208, 418], [876, 418]]);

  const island = (id, name, epithet, generation, x, source, solid = false) =>
    person(id, name, epithet, "lanka", generation, x, [654, 752, 855][generation], source, solid, generation === 1 ? 109 : 122);
  island("devavarnini", "Devavarṇinī", "Bharadvāja’s child", 0, 102, last("7.3.1–7",
    "Bharadvāja gives his daughter to Viśravas. Their son receives a name formed from his father’s."));
  island("vishravas", "Viśravas", "Pulastya’s son", 0, 264, last("7.2.27–29, 7.3.1–7, 7.9.10–27, 7.11.28–37",
    "The sage is father to two rival holders of Laṅkā. He advises the wealth god to leave the city to his younger brother."));
  island("kaikasi", "Kaikasī", "Sumālin’s daughter", 0, 426, last("7.9.3–10, 17–27, 31–36",
    "She asks Viśravas for sons like him. He promises that the youngest will follow his example. The eldest vows to rival the wealth god."));
  island("vaishravana", "Vaiśravaṇa", "Lord of wealth", 1, 88, last("7.3.7, 15–19, 29, 7.11.28–37, 7.15.29–31",
    "The son of Devavarṇinī receives the car Puṣpaka. He yields Laṅkā at his father’s urging and later loses the car itself to Rāvaṇa."), true);
  island("dhanya", "Dhānyamālinī", "Atikāya’s mother", 1, 224,
    cite("Smith 5.20.37, 6.59.29", [8, 2], "She approaches Rāvaṇa during his visit to Sītā. In the battle narrative her name identifies the mother of Atikāya."));
  island("ravana", "Rāvaṇa", "King of Laṅkā", 1, 360,
    cite("Smith 7.9.21–26, 7.11.37–39, 7.15.29–31 · Griffith VI.CX", [3, 0],
      "Born with ten heads, Kaikasī’s first son is named Daśagrīva. He enters Laṅkā after his elder half-brother leaves. Rāma kills him in battle."), true);
  island("mandodari", "Mandodarī", "Maya’s daughter", 1, 496,
    cite("Smith 7.12.16–19, 26–28 · Griffith VI.CXIII", [3, 0],
      "The daughter of Maya and Hemā marries Rāvaṇa and bears the child named Meghanāda. She laments her husband over his body."));
  island("kumbhakarna", "Kumbhakarṇa", "The sleeper", 1, 632,
    cite("Smith 7.9.26, 7.12.20–21 · Griffith VI.LX, LXIII, LXVII", [3, 0],
      "After a laborious awakening, Rāvaṇa’s brother rebukes him but takes the field on his side and falls to Rāma."));
  island("vajra", "Vajrajvālā", "A royal bride", 1, 768, last("7.12.20–21",
    "After his own marriage Rāvaṇa arranges the marriage of this granddaughter of Vairocana to Kumbhakarṇa."));
  island("sister", "Śūrpaṇakhā", "The brothers’ sister", 1, 904,
    cite("Smith 3.16.17–20, 7.9.27, 7.24.18–27", [6, 3],
      "She names her brothers when she meets the exiles. Book VII tells of an earlier grievance against Rāvaṇa, who killed her husband in battle."));
  island("vidyut", "Vidyujjihva", "A Kālakeya", 1, 1040, last("7.12.1–2, 7.24.20–27",
    "Rāvaṇa gives him his sister in marriage. Later the same brother kills him while fighting the Kālakeyas."));
  island("vibhishana", "Vibhīṣaṇa", "Rāvaṇa’s successor", 1, 1176,
    cite("Smith 7.9.20, 27, 7.98.21–23 · Griffith VI.XVI–XIX, CXIV", [3, 0],
      "Kaikasī’s youngest leaves Rāvaṇa’s court for Rāma’s protection. Installed after the battle, he is still to govern when Rāma departs."), true);
  island("sarama", "Saramā", "Śailūṣa’s daughter", 1, 1312,
    cite("Smith 7.12.22–24 · Griffith VI.XXXIII–XXXIV", [3, 0],
      "Book VII names the gandharva king’s daughter as Vibhīṣaṇa’s wife. In the war a Saramā reassures Sītā that Rāma lives."));
  island("aksha", "Akṣa", "The young prince", 2, 254,
    cite("Griffith V.XLVII and note 877", [0], "Rāvaṇa turns to Akṣa when other fighters fail to stop Hanumān. The young prince pursues him by chariot and dies."));
  island("atikaya", "Atikāya", "Dhānyamālinī’s son", 2, 102,
    cite("Smith 6.57.24, 6.59.29 · Griffith VI.LXXI", [2, 0], "The chariot warrior’s parentage is given in two places. His fight with Lakṣmaṇa follows the deaths of three brothers."));
  island("narantaka", "Narāntaka", "Spearman", 2, 406,
    cite("Smith 6.57.9–15, 28–29, 79–88", [2], "He rides out with a spear after the loss of his uncle. The weapon breaks on Aṅgada’s chest. Vālin’s son kills him."));
  island("devantaka", "Devāntaka", "Iron club", 2, 558,
    cite("Smith 6.57.9–15, 30, 6.58.11–22", [2], "One of the four princes embraced by Rāvaṇa before battle. He strikes Aṅgada and then rushes at Hanumān."));
  island("trishiras", "Triśiras", "Three crowns", 2, 710,
    cite("Smith 6.57.1–10, 21–23, 6.58.29–36", [2], "He urges his father to send him to fight. The narrator marks him by his three crowns. He loses his horses to Hanumān."));
  island("indrajit", "Indrajit", "Also Meghanāda", 2, 862,
    cite("Smith 7.12.26–28, 7.30.1–5 · Griffith VI.XLV, XCIII", [3, 0],
      "Mandodarī’s son receives a second name after defeating Indra. He binds Rāma and Lakṣmaṇa in battle, but Lakṣmaṇa eventually kills him."), true);
  island("kumbha", "Kumbha", "Fights Sugrīva", 2, 1014,
    cite("Smith 6.62.37, 6.63.30–35, 46–52", [2], "Rāvaṇa sends out his brother’s sons. Sugrīva breaks Kumbha’s bow and the fight continues hand to hand."));
  island("nikumbha", "Nikumbha", "Fights Hanumān", 2, 1166,
    cite("Smith 6.62.37, 6.64.20–24", [2], "Sent into battle with Kumbha, Nikumbha briefly carries away Hanumān. The captive breaks free and kills him."));

  join("devavarnini", "vishravas", ["vaishravana"], "Smith 7.3.3–7 · Bharadvāja’s daughter and Viśravas have a son, Vaiśravaṇa.");
  join("vishravas", "kaikasi", ["ravana", "kumbhakarna", "sister", "vibhishana"],
    "Smith 7.9.10–27 · The sage predicts the character of their sons. The passage records four births without describing a wedding.", "liaison");
  join("ravana", "mandodari", ["indrajit"], "Smith 7.12.16–17, 26–28 · Mandodarī bears Meghanāda, also called Indrajit.");
  join("kumbhakarna", "vajra", [], "Smith 7.12.20–21 · Rāvaṇa arranges the marriage of his brother.");
  join("sister", "vidyut", [], "Smith 7.12.1–2, 7.24.20–27 · Śūrpaṇakhā later reproaches her brother for making her a widow.");
  join("vibhishana", "sarama", [], "Smith 7.12.22–24 · Saramā becomes Vibhīṣaṇa’s wife.");
  parent("dhanya", "atikaya", "Smith 6.59.29 · Atikāya is identified by his mother’s name.", [[148, 784], [80, 788]]);
  for (const child of ["aksha", "atikaya", "narantaka", "devantaka", "trishiras"]) {
    const x = position(child)[0];
    const level = { aksha: 812, atikaya: 799, narantaka: 821, devantaka: 812, trishiras: 803 }[child];
    parent("ravana", child, child === "aksha" ? "Griffith V.XLVII, note 877 · Akṣa is the king’s son." :
      "Smith 6.57.9–15, 21–30 · " + index.get(child).name + " rides out with Rāvaṇa’s sons.",
      [[360, level], [x, level + 2]]);
  }
  for (const child of ["kumbha", "nikumbha"]) parent("kumbhakarna", child,
    "Smith 6.62.37 · Kumbha and Nikumbha are both sons of Kumbhakarṇa.",
    [[632, child === "kumbha" ? 792 : 784], [position(child)[0], child === "kumbha" ? 794 : 786]]);

  const word = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const vignettes = [
    { name: "Counting brothers", ...cite("Griffith I.XIX, I.LXXIII, VI.CXXIX", [0], "Bharata’s welcome changes his way of counting brothers."),
      marks: [word(700, 44, "Four sons and a fifth brother", 27),
        word(293, 100, "Three mothers", 19, true), word(293, 125, "Griffith  ·  I.XIX", 15),
        word(1107, 100, "Four weddings", 19, true), word(1107, 125, "Griffith  ·  I.LXXIII", 15)] },
    { name: "At the homecoming", ...cite("Griffith VI.CXXIX · Yuddha 123.29–36", [0, 1],
      "Bharata welcomes Sugrīva. On the flight Sugrīva speaks to Tārā, who calls the wives aboard."),
      marks: [word(593, 546, "“Four brothers, Vánar king, were we,", 18),
        word(593, 570, "And now we boast a fifth in thee.”", 18),
        word(593, 594, "Bharata to Sugrīva  ·  VI.CXXIX", 14, true)] },
    { name: "The twins", ...last("7.58.2–7, 7.88.4, 7.97.7, 17–18",
      "The boys have names long before Rāma acknowledges them in public. He installs them after Bharata refuses the throne."),
      marks: [word(332, 419, "Book VII  ·  Eight sons receive territories", 17, true)] },
    { name: "The succession in Laṅkā", ...last("7.3.29, 7.11.34–39, 7.98.21–23",
      "First the wealth god, then his half-brother. After Rāvaṇa’s death Vibhīṣaṇa holds the city."),
      marks: [word(936, 645, "Three brothers hold Laṅkā in turn", 22),
        word(936, 675, "Vaiśravaṇa   →   Rāvaṇa   →   Vibhīṣaṇa", 18, true)] },
  ];

  const path = (...args) => reading(index, ...args);
  const routes = [
    path("brothers", "Four princes", "From a single father to four different duties in the years of exile.", [
      ["king", "The king’s oath to a queen determines where his sons will live.", "Griffith II.XI–XII", [0]],
      ["rama", "The eldest accepts the forest in place of consecration.", "Griffith II.XVIII–XIX", [0]],
      ["bharata", "The intended beneficiary refuses to replace Rāma and accepts a charge represented by his sandals.", "Griffith II.CXII, CXV", [0]],
      ["lakshmana", "One son of Sumitrā goes with the exiles. He builds their house at Pañcavaṭī.", "Griffith II.XXXI, III.XV", [0]],
      ["shatrughna", "The other travels with Bharata. When Rāma approaches, he prepares the welcome.", "Smith 2.1.1–7 · Griffith VI.CXXIX", [5, 0]],
    ]),
    path("recognition", "Sītā and the twins", "From Janaka’s claim of fatherhood to Rāma’s acknowledgement of the two singers.", [
      ["janaka", "The plough discloses a child. Janaka raises her and makes a test of strength the condition of her marriage."],
      ["sita", "Vālmīki receives her as Janaka’s daughter when she has been abandoned beyond the Gaṅgā.", "Smith 7.48.7–18", [3]],
      ["rama", "The boys he hears singing at the sacrifice are his own. Vālmīki speaks and Rāma acknowledges them.", "Smith 7.85.1–19, 7.87.16–17, 7.88.4", [3]],
      ["kusha", "The elder of the two becomes a ruler when Bharata proposes a division of the kingdom."],
      ["lava", "The younger twin takes the north. The message sent to Śatrughna names a city for each prince."],
    ]),
    path("welcome", "A welcome for Sugrīva", "The alliance at Ṛśyamūka, the invitation at Kiṣkindhā and a new way of counting at Nandigrāma.", [
      ["rama", "The two displaced men make their pledge in the presence of fire.", "Griffith IV.V", [0]],
      ["sugriva", "In the longer version of the return Rāma sends his ally into the city to fetch the wives.", "Yuddha 123.26–32", [1]],
      ["tara", "She receives the invitation and calls the other women to see Rāma enter Ayodhyā.", "Yuddha 123.33–36", [1]],
      ["bharata", "His greeting extends an alliance into honorary kinship. The original family count remains four.", "Griffith VI.CXXIX", [0]],
    ]),
    path("weddings", "Two pairs of sisters", "Follow the order in which Janaka addresses the four bridegrooms, then distinguish the fathers of the brides.", [
      ["janaka", "The king’s account of his line introduces the younger brother whose daughters will join his own."],
      ["sita", "He calls her his daughter before asking Rāma to take her hand.", "Smith 1.72.17", [4]],
      ["urmila", "The next match binds Sītā’s sister to the brother who will follow the couple into exile."],
      ["kushadhvaja", "At the marriage negotiation another two daughters had been proposed for the remaining princes."],
      ["mandavi", "The elder king speaks for his brother’s branch in giving Māṇḍavī’s hand to Bharata."],
      ["shrutakirti", "Śatrughna’s marriage completes a second pair of marriages between sisters and brothers."],
    ]),
    path("regent", "The regent’s refusal", "Kaikeyī’s proposal gives way to Bharata’s stewardship. The next generation receives territories in a different settlement.", [
      ["kaikeyi", "She asks the king for both the exile of Rāma and the consecration of Bharata.", "Griffith II.XI", [0]],
      ["bharata", "He holds the kingdom in trust at Nandigrāma until he can give the sandals back to Rāma."],
      ["taksha", "Bharata campaigns with his sons before settling this prince in a new seat."],
      ["pushkala", "His father settles the second prince after the campaign. The electronic text varies the spelling of his name."],
      ["rama", "Rāma intends to make Bharata king after losing Lakṣmaṇa. Bharata declines.", "Smith 7.97.1–7", [3]],
      ["kusha", "The proposed alternative places Kuśa in Kosala."],
      ["lava", "The northern part goes to Lava. The brothers take office together."],
    ]),
    path("two-sons", "Sumitrā’s four grandsons", "Two branches receive cities under different circumstances. Only the fathers are named in these appointments.", [
      ["sumitra", "The two younger sons share a mother."],
      ["lakshmana", "Rāma asks his brothers to help find suitable land for this prince’s sons.", "Smith 7.92.1–7", [3]],
      ["angada-kosala", "His father accompanies him as he takes up his western seat."],
      ["chandraketu", "His uncle Bharata accompanies the second prince instead."],
      ["shatrughna", "News arrives from Ayodhyā. This prince must make provision for Madhurā before he leaves."],
      ["subahu", "He succeeds his father in the city where the messengers find him."],
      ["shatrughati", "The son leaving for Vaidiśa takes part of the divided command."],
    ]),
    path("kish", "Who inherits Kiṣkindhā?", "The dying king entrusts his family to a brother who was once his rival.", [
      ["ruma", "The restoration of Rumā is part of what Sugrīva stands to gain from Vālin’s defeat."],
      ["tara", "Tārā tries to prevent the fatal encounter by telling Vālin of the new alliance.", "Griffith IV.XV", [0]],
      ["valin", "The defeated brother commends Tārā’s judgment to Sugrīva and asks him to care for her son."],
      ["sugriva", "Inside the city the new ruler embraces his nephew before making him crown prince.", "Smith 4.25.34–38", [7]],
      ["angada", "With the succession settled for now, the young prince goes south to seek Sītā."],
      ["sushena", "The prince’s maternal grandfather leads a separate search in the west."],
    ]),
    path("car", "Laṅkā and the car", "Two half-brothers contend for the city and for Puṣpaka. A third brother gains the city after the war.", [
      ["devavarnini", "Bharadvāja’s daughter becomes the mother of the elder claimant."],
      ["vishravas", "Viśravas tells his son, the god of wealth, where to find a new home."],
      ["kaikasi", "Seeing the wealth god arrive by air, she presses her own son to equal his brother.", "Smith 7.9.31–36", [3]],
      ["vaishravana", "On his father’s advice he leaves Laṅkā and takes his followers to Kailāsa.", "Smith 7.11.28–37", [3]],
      ["ravana", "He takes the empty city and later seizes Puṣpaka from the brother who yielded it.", "Smith 7.11.38–39, 7.15.29–31", [3]],
      ["vibhishana", "The new king provides the same car for Rāma’s departure.", "Griffith VI.CXIV, CXXIII–CXXIV", [0]],
      ["rama", "Rāma sends the car back to the wealth god. Griffith’s note reports another journey beyond that dismissal.", "Griffith VI.CXXIX, note 1028", [0]],
    ]),
    path("sister", "A grievance within the house", "A marriage, a death and the claims of a sister on the brother who wronged her.", [
      ["kaikasi", "The seer’s promise distinguishes the youngest of her sons from the others."],
      ["ravana", "As king he arranges a match for his sister.", "Smith 7.12.1–2", [3]],
      ["vidyut", "The bridegroom dies by the hand of the brother who had arranged the marriage."],
      ["sister", "She tells Rāvaṇa he should have protected his brother-in-law. Later she can name the whole family to Rāma."],
      ["vibhishana", "This is the brother whose conduct she singles out as different from that of other rākṣasas.", "Smith 3.16.19–20", [6]],
    ]),
    path("war", "The princes sent to battle", "The loss of Kumbhakarṇa draws both his nephews and his sons into the fighting.", [
      ["kumbhakarna", "The brother who goes out to defend Rāvaṇa does not return."],
      ["ravana", "His sons mourn their uncle. He embraces the four princes and sends them out.", "Smith 6.56.3, 6.57.9–15", [2]],
      ["narantaka", "The mounted prince meets the son of Vālin in combat."],
      ["devantaka", "His assault on Aṅgada brings Hanumān and Nīla to the prince’s aid."],
      ["trishiras", "The three-crowned brother also wounds Aṅgada, then has to face Hanumān."],
      ["dhanya", "Her name allows a reader to distinguish Atikāya from the other sons of the king."],
      ["atikaya", "Lakṣmaṇa kills this son of Dhānyamālinī after his brothers have fallen."],
      ["kumbha", "Rāvaṇa eventually deploys his nephews as well. Kumbha fights the king of Kiṣkindhā."],
      ["nikumbha", "Kumbha’s brother faces the messenger who earlier killed Akṣa in the city."],
    ]),
    path("envoys", "A messenger and the king’s sons", "Two kinds of fatherhood help explain Hanumān’s power. His encounter with Rāvaṇa’s sons leads to a debate over an envoy’s life.", [
      ["kesarin", "The search muster identifies Kesarin as Hanumān’s father.", "Smith 4.38.17", [7]],
      ["anjana", "At the coast Jāmbavān recalls the story of Hanumān’s mother."],
      ["wind", "The leap after the sun as a child anticipates the crossing as an adult."],
      ["hanuman", "He carries the ring to Sītā, then makes his presence known by tearing up the grove.", "Griffith V.XXXVI, XLI", [0]],
      ["aksha", "The prince who pursues him is killed before his brother enters the fight."],
      ["indrajit", "The capture of the envoy gives Rāvaṇa a chance to question him.", "Griffith V.XLVIII–LI", [0]],
      ["vibhishana", "The king’s brother objects to killing a messenger. Rāvaṇa chooses a different punishment.", "Griffith V.LII–LIII", [0]],
    ]),
  ];
  return { ...view("-kin", "Bharata’s fifth brother",
    "Daśaratha’s sons marry two pairs of sisters. Between their households two broken lines run to Sugrīva. Rāma makes an ally of him and Bharata greets him as a brother. Below them trace three holders of Laṅkā.",
    "Read each household by generation within its own section. The four central weddings join the courts in Book I. A single descent names only the indicated parent. The twins and their cousins receive territories in Book VII. The invitation follows Yuddha 123.",
    witnesses, { chart: "genealogy", nodes, unions, edges, vignettes, houses }, routes),
    places: { regions: {
      "The four marriages": [32, 57, 1336, 334], "The welcome for Sugrīva": [35, 407, 1328, 195],
      "The house of Viśravas": [21, 611, 1358, 285],
    } } };
}

// Align the city and mountain in both passages. The longer path tracks
// the speakers and then the passengers. Nothing joins two witnesses.
function comparison() {
  const spec = [];
  const put = m => spec.push(m);
  const text = (x, y, text, size = 20, style = "label", tint = "ink") =>
    put({ mark: "text", at: [x, y], text, size, style, tint });
  const claim = (id, name, locator, source, note) => ({ id, name, ...cite(locator, [source].flat(), note), books: [title] });
  const dot = (x, y, id, label, locator, source, note, side = "above", shape = "ring", r = 13) =>
    put({ mark: "dot", at: [x, y], ...claim(id, label + (shape === "ring" ? source === 1 ? " · Smith" : " · Yuddha" : ""), locator, source, note), label, side, shape, r,
      size: r > 15 ? 25 : 20, tint: source === 1 ? "teal" : "red" });
  const step = (from, to, name, locator, source, note) =>
    put({ mark: "link", from, to, ...claim(from + "-" + to, name, locator, source, note),
      tint: source === 1 ? "teal" : "red", weight: source === 1 ? 2.5 : 5, arrow: "end" });
  const card = (id, title, text, box, locator, note) =>
    put({ mark: "card", ...claim(id, title, locator, 0, note), title, text, size: 22, box, shape: "page", tint: "gold" });
  text(898, 88, "The women who change the flight", 38);
  text(898, 138, "Read from Kiṣkindhā to the mountain.", 23, "caption");
  text(124, 257, "Smith", 24, "label", "teal");
  text(124, 289, "6.111.14–17", 17, "caption");
  text(124, 401, "Yuddha", 24, "label", "red");
  text(124, 433, "123.22–40", 17, "caption");
  dot(296, 270, "short", "Kiṣkindhā", "Smith 6.111.14", 1,
    "Rāma identifies the city by its groves, its king Sugrīva and the death of Vālin.");
  dot(1092, 270, "mountain", "Ṛśyamūka", "Smith 6.111.15–16", 1,
    "Rāma moves straight on to the gold-bearing hill and his meeting with Sugrīva.");
  dot(1272, 270, "water", "Pampā", "Smith 6.111.17", 1,
    "Rāma remembers his grief beside the water when Sītā was far from him.");
  step("short", "mountain", "A change of sight", "Smith 6.111.14–16", 1,
    "The city gives way to the mountain in the next verse. This sequence supplies no scene of boarding.");
  step("mountain", "water", "The lament recalled", "Smith 6.111.15–17", 1, "From the pact on the hill Rāma turns to his grief at Pampā.");
  text(692, 237, "Rāma goes on speaking", 22, "caption", "teal");
  put({ mark: "rule", points: [[67, 326], [1333, 326]], weight: .9 });
  dot(296, 414, "city", "Kiṣkindhā", "Yuddha 123.22", 2,
    "Here too Rāma speaks of Sugrīva’s city and his own part in Vālin’s death.");
  dot(371, 551, "request", "Sītā asks", "Yuddha 123.23–25", 2,
    "On seeing Kiṣkindhā, Sītā asks Rāma to take Tārā, Sugrīva’s other wives and the wives of the other chiefs to Ayodhyā with her.", "left", "diamond", 18);
  dot(510, 638, "halt", "Rāma halts the car", "Yuddha 123.26–28", 2,
    "Rāma consents. He stops the aerial car at Kiṣkindhā and tells Sugrīva to bring the wives.", "below", "square");
  dot(694, 680, "relay", "Sugrīva speaks", "Yuddha 123.29–32", 2,
    "Sugrīva goes into the women’s quarters. He tells Tārā of Rāma’s consent and urges haste.", "below", "circle");
  dot(878, 638, "call", "Tārā calls", "Yuddha 123.33–35", 2,
    "Tārā summons the women. She looks forward to the sight of Ayodhyā, the return of Rāma and the household of Daśaratha.", "below", "diamond", 18);
  dot(1017, 551, "board", "The wives board", "Yuddha 123.36", 2,
    "Eager to see Sītā, the women dress, circle the aerial car clockwise and climb aboard. The circuit precedes the ascent.", "right", "square", 20);
  dot(1092, 414, "rise", "Ṛśyamūka", "Yuddha 123.37–39", 2,
    "The car rises with the new passengers aboard. Near the mountain Rāma begins to speak to Sītā again.");
  dot(1272, 414, "pampa", "Pampā", "Yuddha 123.40, 55–56", 2,
    "Rāma shows Sītā where he mourned her. Later he invites her to salute Ayodhyā as it comes into view.");
  step("city", "request", "A new speaker", "Yuddha 123.22–25", 2, "Rāma points out Kiṣkindhā. Seeing it prompts Sītā’s request.");
  step("request", "halt", "Rāma agrees", "Yuddha 123.23–26", 2, "Sītā asks for travelling companions and Rāma stops the car.");
  step("halt", "relay", "Into the city", "Yuddha 123.26–32", 2, "Sugrīva takes Rāma’s words inside to Tārā.");
  step("relay", "call", "A second invitation", "Yuddha 123.29–35", 2, "Tārā receives the invitation from Sugrīva and calls the women together herself.");
  step("call", "board", "The women respond", "Yuddha 123.33–36", 2, "Tārā describes what awaits them at Ayodhyā. The women want to see Sītā.");
  step("board", "rise", "A larger company", "Yuddha 123.36–39", 2, "When the car takes off again, the women are aboard.");
  step("rise", "pampa", "The survey continues", "Yuddha 123.37–40", 2, "Rāma resumes his account with the alliance and the lament.");
  // Two royal parasols frame the swan. On the left, the paraphernalia
  // for Sugrīva. On the right, a moving vehicle in the later procession.
  // The drawings are emblems, with no claim to reconstruct either object.
  const outline = (at, path, tint, fill, meta) =>
    put({ mark: "shape", at, path, tint, fill, weight: 1.7, ...meta });
  const parasol = (at, meta) => {
    outline(at, "M-1 -55 L1 -55 L1 10 L-1 10 Z M-4 -49 L0 -60 L4 -49 Z", "gold", "gold");
    outline(at, "M-48 -32 Q-34 -52 0 -51 Q34 -52 48 -32 Q40 -24 32 -31 Q24 -23 16 -31 Q8 -23 0 -31 Q-8 -23 -16 -31 Q-24 -23 -32 -31 Q-40 -24 -48 -32 Z",
      "gold", "paper", meta);
    outline(at, "M-32 -31 Q-25 -46 0 -50 Q25 -46 32 -31 M-16 -31 Q-9 -49 0 -50 Q9 -49 16 -31 M-48 -32 L48 -32", "gold");
  };
  parasol([191, 685], claim("regalia", "A canopy at Kiṣkindhā", "Smith 4.25.7–13, 20–23", 3,
    "The preparations for Sugrīva include a pale parasol trimmed with gold, a pair of white fly whisks with golden handles and garlands. Hanumān had invited Rāma inside."));
  outline([191, 685], "M-85 6 Q-75 -23 -49 -15 L-44 -10 Q-53 14 -85 6 Z M85 6 Q75 -23 49 -15 L44 -10 Q53 14 85 6 Z", "gold", "paper",
    claim("fans", "A pair of white whisks", "Smith 4.25.9–13, 21", 3,
      "Two fly whisks accompany the umbrella. They identify the royal ceremony before the search, when Rāma tells Sugrīva to go into the city without him."));
  outline([191, 685], "M-77 2 L-49 -13 L-31 12 M77 2 L49 -13 L31 12", "gold");
  outline([191, 685], "M-16 -14 L16 -14 L9 -7 C28 0 14 19 9 20 L-9 20 C-14 19 -28 0 -9 -7 Z M-18 2 L18 2 M-14 9 L14 9", "ink", "gold",
    claim("vessel", "Water for a king", "Smith 4.25.28–35", 3,
      "Water from rivers and seas is collected in gold vessels for the installation. Among those who pour it is Hanumān. Sugrīva then invests his nephew Aṅgada."));
  text(191, 737, "Smith  4.25.20–35", 17, "caption");
  parasol([1198, 685], claim("shade", "A canopy on the road", "Griffith VI.CXXX", 0,
    "Śatrughna holds the white shade above Rāma while Bharata takes the reins. The return of the king is now a procession on the road to Ayodhyā."));
  outline([1198, 685], "M-57 -9 L-44 -9 L-38 0 L19 0 L31 -13 L42 -13 L29 10 L-49 10 Z M34 2 L83 -6 L83 -1 L30 7 Z", "ink", "gold",
    claim("shaft", "Sumantra’s team", "Griffith VI.CXXX · Smith 6.116.19–20, 24–26", [0, 1],
      "Griffith brings Sumantra into the grove with a team. Smith likewise has Sumantra harness a chariot and Bharata take its reins. The wheel and shaft distinguish this scene from a flight."));
  outline([1198, 685], "M-39 10 C-39 -11 -7 -11 -7 10 C-7 31 -39 31 -39 10 Z", "ink", "paper");
  outline([1198, 685], "M-39 10 L-7 10 M-23 -6 L-23 26 M-34 -1 L-12 21 M-34 21 L-12 -1", "gold");
  text(1198, 737, "Griffith  VI.CXXX", 17, "caption");

  // Verse numbers paired below the matched sights bracket the extra
  // dialogue. The marks in the key echo shapes on both lines.
  text(296, 308, "6.111.14", 16, "caption", "teal");
  text(1092, 308, "6.111.15–16", 16, "caption", "teal");
  text(1272, 308, "6.111.17", 16, "caption", "teal");
  text(296, 362, "123.22", 16, "caption", "red");
  text(1092, 362, "123.37–39", 16, "caption", "red");
  text(1272, 362, "123.40", 16, "caption", "red");
  text(510, 699, "123.26–28", 16, "caption");
  text(694, 744, "123.29–32", 16, "caption");
  text(878, 710, "123.33–35", 16, "caption");
  text(693, 362, "An invitation passes from voice to voice", 20, "caption", "red");
  outline([494, 179], "M-8 0 C-8 -11 8 -11 8 0 C8 11 -8 11 -8 0 Z", "teal", "paper");
  outline([665, 179], "M0 -9 L9 0 L0 9 L-9 0 Z", "red", "red");
  outline([861, 179], "M-7 -7 L7 -7 L7 7 L-7 7 Z", "red", "red");
  outline([1064, 179], "M-7 0 C-7 -10 7 -10 7 0 C7 10 -7 10 -7 0 Z", "red", "red");
  text(553, 185, "Landmark", 19, "caption");
  text(755, 185, "A woman speaks", 19, "caption");
  text(950, 185, "Halt or boarding", 19, "caption");
  text(1144, 185, "Sugrīva relays it", 19, "caption");
  // A clockwise arrow around a swan, after the description of the car
  // in 123.1 and the women's movement in 123.36.
  const turn = K.arrow(K.arc(694, 490, 200, 99, -87, 245, 54), { tail: 2, neck: 5, head: 22, length: 28 });
  put({ mark: "shape", points: turn.map(p => p.map(K.round)), fill: "gold", tint: "gold",
    ...claim("circle", "Clockwise round the car", "Yuddha 123.36", 2, "The women walk round the car before boarding. The direction of their turn is explicit.") });
  put({ mark: "shape", at: [694, 488], tint: "red", fill: "gold", weight: 2.5,
    path: "M-96 -16 Q-34 -8 8 -5 C43 2 76 -11 57 -39 C39 -73 97 -78 99 -47 L125 -37 L91 -37 C78 -38 85 -54 74 -51 C65 -48 86 -29 81 -7 C70 48 -53 56 -96 -16 Z",
    ...claim("swan", "The painted swan", "Yuddha 123.1", 2, "The English translation describes swans painted on the aerial car. One swan stands here for the car.") });
  put({ mark: "shape", at: [694, 488], tint: "red", weight: 2, fill: "paper",
    path: "M-110 -47 C-40 -17 1 -45 41 15 Q-50 43 -110 -47 Z M-73 -26 Q-54 -4 11 10 M-40 -20 Q-7 -12 17 5" });
  text(694, 558, "Clockwise round the car", 18, "caption");
  text(302, 587, "123.23–25", 17, "caption");
  text(1122, 587, "123.36", 17, "caption");
  put({ mark: "rule", points: [[67, 765], [1333, 765]], weight: .9 });
  card("outside", "An earlier refusal", "IV.XXVI  ·  Rāma stays outside", [55, 804, 356, 90], "Griffith IV.XXVI",
    "When Sugrīva is installed at Kiṣkindhā, Rāma declines to enter the town because he is in exile. Neither return passage puts him inside at that earlier ceremony.");
  card("note", "Griffith’s footnote", "VI.CXXV  ·  Two reports", [512, 804, 364, 90], "Griffith VI.CXXV, note 1023",
    "Griffith puts the descent and boarding in the North-west account and reports their absence in the Bengal one. The region names are his. Neither online text by itself establishes manuscript descent.");
  card("chariot", "A different chariot", "VI.CXXX  ·  Sītā rides with the wives", [977, 804, 368, 90], "Griffith VI.CXXIX–CXXX",
    "The aerial car has flown away. Sumantra brings a horse-drawn chariot and Sugrīva’s wives ride with Sītā. Their presence here leaves open where they joined the party.");
  return view("-flight", "A pause in the telling",
    "Align the two passages at the city and the mountain. In the interval the lower path follows an invitation from Sītā through Rāma and Sugrīva to Tārā. Tārā calls the women. They circle the car and board.",
    "The two lines follow speeches and actions in the numbered passages. Their lengths show no elapsed time. Griffith’s regional labels belong to his footnote. The later ride in his verse cannot locate the boarding.",
    [griffith, smith, yuddha, kishkindha], { chart: "diagram", archetype: "board", cartouche: [234, 114],
      subtitle: "Two readings of the flight home", spec });
}

// writeSheet checks numerical vertices. Publish their shared names too,
// so later edits to an anchor move its shore, stop and bends together.
function save(dir, sheet) {
  const { spec, bytes, limit } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const { anchors, places, land, passages } = sheet;
    const names = new Map(Object.entries(anchors).map(([key, p]) => [p, key]));
    const vertex = p => names.get(p) || p;
    for (const stop of Object.values(places.settlements)) stop.at = vertex(stop.at);
    for (const passage of passages) passage.via = passage.via.map(vertex);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "land.json"), { ...land, coast: land.coast.map(poly => poly.map(vertex)) });
    writeJSON(path.join(dir, "places.json"), places);
    writeJSON(path.join(dir, "passages.json"), passages);
  }
  if (sheet.anchors && weigh(spec).bytes !== bytes) throw Error("Anchors changed the map");
  if (bytes >= limit) throw Error(sheet.id + " exceeds its plate limit");
  console.log(sheet.id, bytes, "of", limit);
}

if (require.main === module) {
  const target = process.argv[2];
  const views = { ramayana: landscape, "ramayana-timeline": timeline, "ramayana-kin": family, "ramayana-flight": comparison };
  if (target && !Object.hasOwn(views, path.basename(target))) throw Error("Expected a Rāmāyaṇa view directory");
  if (target) save(target, views[path.basename(target)]());
  else for (const [id, make] of Object.entries(views)) save(path.join(__dirname, "../../data", id), make());
}
