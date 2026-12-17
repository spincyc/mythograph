// node tools/generators/ramayana.js [data/ramayana[-timeline|-kin|-flight]]
// The three accounts have their own numbering. Keep the locus beside the
// words it supports even when two accounts share a point in the drawing.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { wood } = require("../kit/map");
const { tree, bands, regions } = require("../kit/tree");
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
      wood([[136, 90], [208, 40], [315, 38], [376, 57], [445, 38], [506, 36],
        [409, 64], [373, 94], [314, 67], [257, 75], [220, 95], [181, 87], [146, 110]]),
      wood([[159, 145], [191, 127], [244, 134], [293, 109], [352, 138], [394, 132], [468, 93],
        [542, 85], [571, 129], [461, 150], [404, 164], [341, 155], [288, 190], [215, 181], [166, 212], [120, 198]]),
      wood([[74, 257], [161, 217], [221, 270], [291, 298], [251, 370], [182, 369], [124, 316]]),
      wood([[1053, 209], [1128, 166], [1179, 217], [1111, 245], [1039, 251]]),
      wood([[1256, 246], [1328, 207], [1384, 255], [1361, 366], [1306, 313], [1231, 304]]),
    ],
  };
  const titles = {
    "Gaṅgā": [105, 137, -31, 19, "river"], "Godāvarī": [1299, 57, 7, 18, "river"],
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
  return {
    ...view("", "The halt at Kiṣkindhā",
      "Follow the open circles from Laṅkā to see what Rāma shows Sītā. At Kiṣkindhā only Yuddha 123 turns down to the square. Tārā and the other wives join Sītā there. Smith 6.111 goes straight on to the mountain.",
      "The coast, rivers, ridges, bearings and spacing are schematic. The bend stands for the halt, with the car enlarged and its shape, colours and sample of passengers imagined. Each circle marks a sighting. The two passages give no basis for a family tree of manuscripts.",
      [griffith, yuddha, smith], { chart: "land", climate: "none", allEstimated: true, symbolScale: .87,
        cartouche: [1124, 760], compass: [104, 539] }, routes),
    anchors, land, scene, places: { settlements, titles, regions: { "Sītā’s request": [276, 138, 817, 604] } }, passages,
  };
}

// A story curve, with the events that Rāma remembers reusing their
// original heights. A high shelf in the middle belongs to the boarding.
function timeline() {
  const events = [];
  const byId = new Map();
  let clock = 0;
  function add(id, name, date, note, source = 0, back, kind = "milestone") {
    const order = events.length + 1, t = back ? byId.get(back).t : ++clock;
    const locator = ["Griffith ", "Yuddha ", "Smith "][source] + date;
    const event = {
      id, name, t, order, readingOrder: order, segment: "story", orderSegment: "reading", date,
      narrativeRole: back ? "flashback" : "main", track: "rama", kind, major: kind !== "milestone",
      books: [title], ...cite(locator, [source], note),
    };
    byId.set(id, event);
    events.push(event);
  }
  add("brother", "Bharata pleads", "II.CXII", "Bharata asks Rāma to come back. At Citrakūṭa he receives his brother’s sandals instead.");
  add("proxy", "The sandals", "II.CXV", "At Nandigrāma Bharata orders a royal canopy for the sandals. The realm remains in his keeping.");
  add("taken", "Sītā abducted", "III.XLIX", "Rāvaṇa seizes Sītā at the forest dwelling.", 0, null, "divergence");
  add("lake", "Grief at Pampā", "IV.I", "Rāma speaks to Lakṣmaṇa about the spring flowers. Their beauty sharpens his grief at the loss of Sītā.");
  add("alliance", "A pledge", "IV.V", "Sugrīva and Rāma pledge friendship. Rāma will later point the place out to Sītā.");
  add("valin", "Vālin dies", "IV.XVI–XXII", "Rāma strikes Vālin down. The dying king has time to speak.", 0, null, "death");
  add("outside", "Rāma stays out", "IV.XXVI", "Sugrīva is installed in Kiṣkindhā. Under the terms of his exile Rāma must stay outside.");
  add("ring", "The ring goes out", "IV.XLIV", "Rāma gives Hanumān the ring that will identify him to Sītā.");
  add("receive", "Sītā takes the ring", "V.XXXVI", "In the grove Hanumān delivers the ring engraved with Rāma’s name.");
  add("reply", "Her reply", "V.XXXVIII", "Sītā gives Hanumān a jewel from her hair and recalls the crow at Citrakūṭa.");
  add("jewel", "The jewel returns", "V.LXV", "Hanumān gives Rāma the jewel before recounting Sītā’s message.");
  add("bridge", "Nala’s bridge", "VI.XXII", "The host crosses the ocean to Laṅkā.");
  add("ravana", "Rāvaṇa slain", "VI.CX", "Rāma kills Rāvaṇa in battle.", 0, null, "death");
  add("fire", "Fire restores Sītā", "VI.CXVIII–CXX", "Fire brings Sītā back to Rāma unharmed, attesting to her fidelity.", 0, null, "convergence");
  add("takeoff", "The car rises", "123.1–3", "The aerial car takes off. Rāma asks Sītā to look down on Laṅkā.", 1);
  add("battle", "The fallen king", "123.4–5", "Rāma recalls killing Rāvaṇa on this battlefield.", 1, "ravana");
  add("crossing", "The sea road", "123.16", "Looking down at the bridge, Rāma tells Sītā it was built for her sake.", 1, "bridge");
  add("city", "Vālin recalled", "123.22", "Kiṣkindhā brings Vālin’s death back into the story.", 1, "valin");
  add("request", "Sītā asks", "123.23–25", "Sītā wants Tārā and the other wives to travel to Ayodhyā with her. Her words bring the story back to the present.", 1, null, "revelation");
  add("halt", "The car halts", "123.26–28", "Rāma stops the car and sends Sugrīva to bring the women.", 1);
  add("call", "Tārā calls", "123.29–35", "After Sugrīva speaks with her, Tārā calls the women together and describes what they will see in Ayodhyā.", 1);
  add("boarding", "The wives board", "123.36–37", "The women circle the car and climb aboard. When Rāma next points out a landmark, they are flying with Sītā.", 1, null, "convergence");
  add("pact", "The old alliance", "123.38–39", "By Ṛśyamūka Rāma takes up his account of the past, recalling his pact with Sugrīva.", 1, "alliance");
  add("lament", "The old grief", "123.40", "Rāma shows Sītā where he lamented her absence.", 1, "lake");
  add("theft", "The hut again", "123.44–45", "Rāma points to the hut where Rāvaṇa seized Sītā.", 1, "taken");
  add("plea", "Bharata recalled", "123.51", "From the air Rāma recalls his brother’s plea at Citrakūṭa.", 1, "brother");
  add("sight", "Home in sight", "123.55–56", "Back in the present, Rāma calls on Sītā to salute Ayodhyā. Others aboard try to glimpse the city too.", 1);
  add("restore", "Sandals restored", "VI.CXXIX", "At Nandigrāma Bharata places the sandals back on Rāma’s feet and returns the government to him.");
  add("crown", "Consecration", "VI.CXXX", "Rāma is consecrated in Ayodhyā. The close looks over his reign in summary.");
  const tick = (event, label, reading = false) => ({
    t: byId.get(event)[reading ? "order" : "t"], label, segment: reading ? "reading" : "story", major: true,
  });
  const basis = "Griffith II.CXII–VI.CXX places the earlier scenes. On the flight, Yuddha 123.1–56 supplies the order of Rāma’s recollections and Sītā’s interruption. Griffith VI.CXXIX–CXXX supplies the reunion.";
  const uncertainty = "Each step marks an episode, with no claim about elapsed time. Smith 6.111.14–17 passes straight to the mountain. The halt belongs only to the expanded flight.";
  const geography = {
    chart: "timeline", archetype: "warp", cartouche: [290, 39], calendar: "Rāma looks back on the flight home",
    chronology: { basis, uncertainty, refs: [0, 1, 2], travel: "Read to the right through the poem. Read down from the flight to the events recalled. The car keeps flying while Rāma speaks of the past." },
    warp: {
      mode: "narrative", readingScale: { unit: "passage", segments: [{ id: "reading", t0: 0, t1: events.length + 1 }] },
      storyScale: { unit: "scene", segments: [{ id: "story", t0: 0, t1: clock + 1 }] }, storyLabel: "Order of events",
      storyTicks: [tick("brother", "Citrakūṭa"), tick("lake", "Pampā"), tick("outside", "Kiṣkindhā"),
        tick("reply", "The search"), tick("ravana", "Battle"), tick("request", "The flight"), tick("crown", "Homecoming")],
    },
    axis: { label: "Order of telling", ticks: [tick("taken", "Exile", true), tick("outside", "Alliance", true),
      tick("reply", "Two tokens", true), tick("fire", "Reunion", true), tick("crossing", "Looking down", true),
      tick("call", "The halt", true), tick("theft", "Looking back", true), tick("restore", "Home", true)] },
    tracks: [{ id: "rama", label: "Rāma and Sītā", tint: green, kind: "thread" }], events,
    annotations: [
      { at: [616, 126], width: 364, title: "The missing halt", text: "The high steps from Sītā’s request to the boarding belong to Yuddha 123.23–37. Smith 6.111.14–17 moves from Vālin’s death to the mountain without that interruption." },
      { at: [224, 350], width: 330, title: "A different token", text: "The ring goes to Sītā. She sends a jewel back with the same messenger. The sandals wait with Bharata until Rāma himself returns." },
      { at: [580, 743], width: 334, title: "A voice in the present", text: "Rāma has just recalled Vālin’s death. The line climbs as Sītā speaks up for the wives. It falls again when Rāma resumes his memories with the pledge to Sugrīva." },
    ],
  };
  return view("-timeline", "The past below the car",
    "Read right through the poem and up through events. Each dip in Rāma’s account revisits an earlier moment. Sītā speaks in the present. Her request interrupts the backward sweep until the women are aboard.",
    uncertainty, [griffith, yuddha, smith], geography, [{
      name: "What Rāma remembers", refs: [0, 1, 2], stops: events.map(e => e.name),
      note: "Yuddha 123 recalls episodes from Griffith II–VI in reverse. Smith 6.111.14–17 recounts the same landmarks without this halt.",
    }]);
}

// The king's rail passes above all three mothers. Descents join his
// sons on the outside of the mothers' lines, leaving the marriages free.
function family() {
  const rows = [144, 324, 510, 737];
  const t = tree({ rows, left: 44, right: 1356, gap: 40, couple: 40 });
  const add = (id, row, name, epithet, house, source, solid = false) => t.person(id, row, name, epithet,
    { house, ...source, solid, major: solid, size: row === 2 ? 15 : 17, w: row === 2 ? 128 : 150, h: 62 });
  const born = note => cite("Griffith I.XIX", [0], note);
  const wed = note => cite("Griffith I.LXXIII", [0], note);
  add("king", 0, "Daśaratha", "King of Ayodhyā", "ayodhya", born("His four sons are named together. Two share a mother."), true);
  add("janaka", 1, "Janaka", "King of Mithilā", "mithila", cite("Griffith I.LXVI, LXXIII", [0],
    "Janaka describes finding Sītā while ploughing. He calls her his daughter when he gives her hand to Rāma."));
  add("kausalya", 1, "Kausalyā", "Rāma’s mother", "ayodhya", born("Kausalyā gives birth to Rāma."));
  add("kaikeyi", 1, "Kaikeyī", "Bharata’s mother", "ayodhya", cite("Griffith I.XIX, II.XVIII–XIX", [0],
    "Bharata is her son. Kaikeyī tells Rāma that he must live in exile."));
  add("sumitra", 1, "Sumitrā", "Mother of two", "ayodhya", born("Lakṣmaṇa and Śatrughna are both her sons."));
  add("sita", 2, "Sītā", "Janaka’s daughter", "mithila", cite("Griffith I.LXVI, LXXIII · Yuddha 123.23–25", [0, 2],
    "The daughter Janaka found in the earth marries Rāma. On the homeward flight Sītā asks for Tārā and the other wives to join her."), true);
  add("rama", 2, "Rāma", "Kausalyā’s son", "ayodhya", cite("Griffith I.XIX, I.LXXIII, IV.V", [0],
    "Rāma marries Sītā at Mithilā. He and Sugrīva later pledge friendship."));
  add("bharata", 2, "Bharata", "Kaikeyī’s son", "ayodhya", cite("Griffith I.XIX, VI.CXXIX", [0],
    "When Rāma returns, Bharata embraces Sugrīva and counts him as a fifth brother."), true);
  add("mandavi", 2, "Māṇḍavī", "Bharata’s bride", "mithila", wed("Janaka asks Bharata to take Māṇḍavī’s hand."));
  add("lakshmana", 2, "Lakṣmaṇa", "Sumitrā’s son", "ayodhya", cite("Griffith I.XIX, II.XL", [0],
    "One of Sumitrā’s sons, he leaves Ayodhyā with Rāma and Sītā."));
  add("urmila", 2, "Ūrmilā", "Lakṣmaṇa’s bride", "mithila", wed("After Sītā’s wedding comes Ūrmilā’s marriage to Lakṣmaṇa."));
  add("shatrughna", 2, "Śatrughna", "Sumitrā’s son", "ayodhya", cite("Griffith I.XIX, VI.CXXIX", [0],
    "Sumitrā’s other son prepares the welcome at Bharata’s request."));
  add("shrutakirti", 2, "Śrutakīrti", "Śatrughna’s bride", "mithila", wed("Janaka names her last of the four brides."));
  for (const [id, name] of [["kusha", "Kuśa"], ["lava", "Lava"]]) {
    add(id, 3, name, "One of the twins", "ayodhya", cite("Smith 7.58.2–7, 7.87.16–17, 7.88.4", [1],
      "Vālmīki names the twins. Later, at the sacrifice, Rāma publicly acknowledges the two boys as his sons."));
  }
  add("sugriva", 3, "Sugrīva", "King of Kiṣkindhā", "kish", cite("Griffith IV.V, IV.XXVI, VI.CXXIX · Yuddha 123.26–32", [0, 2],
    "Rāma’s ally brings the invitation to Tārā in the longer flight. At the reunion Bharata makes a brother of him in speech."), true);
  add("tara", 3, "Tārā", "Calls the wives", "kish", cite("Yuddha 123.24–25, 29–36", [2],
    "Sītā names Tārā first. Sugrīva conveys the invitation to her and she urges the women to see Rāma enter Ayodhyā."), true);

  for (const [a, b] of [["sita", "rama"], ["bharata", "mandavi"], ["lakshmana", "urmila"], ["shatrughna", "shrutakirti"]]) {
    t.marry(a, b, a === "sita" ? ["kusha", "lava"] : [], { weight: 3, color: wine,
      note: "Griffith I.LXXIII · Janaka presides at Mithilā." + (a === "sita" ? " Smith 7.58.2–7 and 7.88.4 · The twins are named and later acknowledged." : "") });
  }
  // Place the companions on their own part of the last row. The bond
  // with Bharata stays outside the children of any union.
  const { nodes, unions } = t.layout();
  // Four drawing rows hold three generations. The invitation at the
  // foot of the page belongs with the princes in the lineage controls.
  for (const n of nodes) n.generation = n.house === "kish" ? 1 : Math.max(0, n.generation - 1);
  const byId = Object.fromEntries(nodes.map(node => [node.id, node]));
  const x = id => byId[id].at[0];
  const shift = (id, cx) => { byId[id].at[0] = cx; };
  shift("king", 700);
  shift("janaka", x("sita"));
  shift("kausalya", x("rama"));
  shift("kaikeyi", x("bharata"));
  shift("sumitra", (x("lakshmana") + x("shatrughna")) / 2);
  shift("kusha", x("sita"));
  shift("lava", x("rama"));
  shift("sugriva", 532);
  shift("tara", 809);
  const edges = [];
  const bond = (from, to, label, note) => edges.push({ from, to, kind: "bond", label, pinLabel: true, note });
  for (const [id, mother, delta] of [["rama", "kausalya", 84], ["bharata", "kaikeyi", 94],
    ["lakshmana", "sumitra", -89], ["shatrughna", "sumitra", 92]]) {
    const note = "Griffith I.XIX · " + byId[id].name + " is the son of Daśaratha and " + byId[mother].name + ".";
    const elbow = x(id) + delta;
    edges.push({ from: "king", to: id, kind: "parent", note,
      via: [[700, 225], [elbow, 225], [elbow, 395], [x(id) + delta * .4, 440]] });
    edges.push({ from: mother, to: id, kind: "parent", note });
  }
  edges.push({ from: "janaka", to: "sita", kind: "adoptive", label: "Raises her", pinLabel: true,
    note: "Griffith I.LXVI, LXXIII · Janaka finds Sītā under the plough and raises her as his daughter." });
  bond("rama", "sugriva", "Allies", "Griffith IV.V · Rāma and Sugrīva pledge friendship.");
  bond("bharata", "sugriva", "Fifth brother", "Griffith VI.CXXIX · Bharata welcomes his brother’s ally as a brother of his own.");
  bond("sugriva", "tara", "The invitation", "Yuddha 123.29–32 · Sugrīva asks Tārā to bring the women.");
  const word = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const vignettes = [
    { name: "Counting brothers", ...cite("Griffith I.XIX, I.LXXIII, VI.CXXIX", [0], "Bharata’s welcome changes his way of counting brothers."),
      marks: [word(700, 65, "Four sons and a fifth brother", 34),
        word(241, 142, "Three mothers, four sons", 21),
        word(241, 176, "Daśaratha’s household  ·  I.XIX", 16, true),
        word(1159, 142, "Four weddings at Mithilā", 21),
        word(1159, 176, "Janaka gives the brides  ·  I.LXXIII", 16, true)] },
    { name: "At the homecoming", ...cite("Griffith VI.CXXIX · Yuddha 123.29–36", [0, 2], "Bharata welcomes Sugrīva. On the flight Sugrīva speaks to Tārā."),
      marks: [word(1055, 604, "Bharata to Sugrīva", 19, true),
        word(1055, 644, "“Four brothers, Vánar king, were we,", 24),
        word(1055, 679, "And now we boast a fifth in thee.”", 24),
        word(1055, 736, "Griffith  ·  VI.CXXIX", 16, true),
        word(685, 819, "In Yuddha 123, the invitation reaches Tārā through Sugrīva.", 20),
        word(685, 855, "She calls the women to join Sītā for the flight home.", 19, true)] },
    { name: "The twins", ...cite("Smith 7.58.2–7, 7.88.4", [1], "The boys have names long before Rāma acknowledges them in public."),
      marks: [word(195, 818, "Vālmīki names the twins.", 17), word(195, 852, "Rāma acknowledges them later.", 15, true)] },
  ];
  const strips = bands([rows[2]], ["The four marriages"], { half: 59 });
  return { ...view("-kin", "Bharata’s fifth brother",
    "Begin with Daśaratha’s four sons. Below the weddings the line from Rāma to Sugrīva means alliance. The one from Bharata records his greeting. He welcomes his brother’s ally into the family in words.",
    "Only the two boys below Sītā and Rāma belong to a younger generation here. The dashed invitation follows speech in Yuddha 123. Janaka’s account of the plough qualifies his claim to fatherhood. The twins belong to Book VII.",
    [griffith, seventh, yuddha], { chart: "genealogy", nodes, unions, edges, vignettes,
      houses: [{ id: "ayodhya", name: "Ayodhyā", color: ink }, { id: "mithila", name: "Mithilā", color: wine }, { id: "kish", name: "Kiṣkindhā", color: green }] },
    [
      { name: "Four princes", refs: [0], stops: ["Daśaratha", "Rāma", "Bharata", "Lakṣmaṇa", "Śatrughna"],
        note: "Griffith I.XIX · The four sons of the king of Ayodhyā." },
      { name: "Sītā and the twins", refs: [0, 1], stops: ["Janaka", "Sītā", "Rāma", "Kuśa", "Lava"],
        note: "Griffith I.LXVI, LXXIII and Smith 7.58.2–7, 7.88.4 · From Janaka’s acknowledgement to Rāma’s." },
      { name: "A welcome for Sugrīva", refs: [0, 2], stops: ["Rāma", "Sugrīva", "Tārā", "Bharata"],
        note: "Griffith IV.V, Yuddha 123.29–36 and Griffith VI.CXXIX · The ally who brings Tārā the invitation gets a brother’s welcome." },
    ]), places: { regions: regions(strips) } };
}

// Align the city and mountain in both passages. The longer path tracks
// the speakers and then the passengers. Nothing joins two witnesses.
function comparison() {
  const spec = [];
  const put = m => spec.push(m);
  const text = (x, y, text, size = 20, style = "label", tint = "ink") =>
    put({ mark: "text", at: [x, y], text, size, style, tint });
  const claim = (id, name, locator, source, note) => ({ id, name, ...cite(locator, [source], note), books: [title] });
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
    [griffith, smith, yuddha], { chart: "diagram", archetype: "board", cartouche: [234, 114],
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
