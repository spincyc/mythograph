// node tools/generators/owl-creek.js [data/owl-creek[-testimony]]
// The printed sequence and the order of actions in Farquhar’s wish differ.
// Line numbers count the whole plain-text files, including header and blanks.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const title = "An Occurrence at Owl Creek Bridge";
const companion = "owl-creek";
const sources = [375, 13334].map(id => `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`);
const work = { title, companion, author: "Ambrose Bierce", category: "Literary & historical", sources };
const limits = "Parts I–III. Lines count from the first line of Gutenberg 375, including blanks. Parallel passages cite Gutenberg 13334 separately. Neither the journey to the execution nor the time the apparent escape takes is given.";
const book = routes => [{ title, sources, limits, routes }];
const cite = (locator, note, refs = [0]) => ({ locator, note, refs });

// Part I, 42–79 and 93–109. Three ties support the plank. Its free end
// stops just short of the next tie. Show the moment before the signal.
const deck = 264, creek = 498, bottom = 590, centre = 684;
const dark = "#423735", oak = "#8c6041", ochre = "#c4873b", paper = "#f9f1d9";
const blue = "#234e60", red = "#962f29", reed = "#60764c";
const rect = (x, y, w, h, colour, kind = "interior") => K.shape(K.box(x, y, w, h), kind, colour);
const beam = (points, w, colour = oak) => K.shape(K.ribbon(points, w), "roof", colour);
const tie = i => 534 + 44 * i;

function boundMan() {
  // Side view. The wrists meet behind his back, unlike either hand below.
  const sleeves = [[3, -55], [12, -48], [10, -38]];
  return K.place(K.group(
    [-1, 1].map(s => [
      beam([[0, -34], [3 * s, -17], [4 * s, -2]], 5, dark),
      rect(4 * s - 5, -3, 8, 3, dark),
    ]),
    K.shape([[-6, -57], [1, -60], [6, -56], [5, -43], [8, -27], [-8, -27], [-6, -40]], "interior", red),
    K.shape(K.ring(0, -65, 5.5, 6.5), "interior", "#eacfa5"),
    K.shape([[-5, -69], [-1, -73], [4, -71], [7, -59], [3, -58], [0, -67]], "roof", dark),
    K.shape([[-6, -63], [-2, -61], [-5, -57]], "roof", dark),
    beam(sleeves, 4, red), K.shape(K.ring(10, -37, 2.9), "interior", "#eacfa5"),
    rect(7, -42, 7, 3, ochre, "roof"),
  ), centre, deck);
}

function span() {
  const trestle = x => [
    [-1, 1].map(side => [
      beam([[x + side * 28, deck + 48], [x + side * 53, creek + 14]], 18),
      beam([[x + side * 31, deck + 51], [x - side * 48, creek - 20]], 9, dark),
      beam([[x, deck + 110], [x + side * 116, deck + 45]], 11),
    ]),
    rect(x - 64, deck + 44, 128, 14, dark), rect(x - 61, creek - 21, 122, 10, dark),
    [-1, 1].map(side => [deck + 51, creek - 16].map((y, i) =>
      K.shape(K.ring(x + side * (31 + i * 18), y, 3), "metal", ochre))),
  ];
  const top = 102;
  const post = x => [
    rect(x - 9, top, 18, deck - top + 20, oak, "roof"),
    beam([[x, top + 56], [x + Math.sign(centre - x) * 55, top]], 9, dark),
    K.shape(K.ring(x, top + 3, 4), "metal", ochre),
  ];
  const soldier = (x, flip, sentinel = false) => [
    F.person(x, deck + (sentinel ? 8 : 0), { scale: 4.5, hat: "cap", hatTint: blue, tint: blue, pose: sentinel ? "hold" : "stand", flip }),
    sentinel && [rect(x + (flip ? -17 : 13), deck - 73, 4, 78, dark),
      rect(x + (flip ? -18 : 12), deck - 23, 6, 28, oak)],
  ];
  return [
    trestle(386), trestle(976),
    rect(212, deck + 23, 971, 21, dark, "roof"),
    rect(212, deck + 25, 971, 11, oak),
    K.times(22, i => [rect(tie(i - 7) - 10, deck + 11, 20, 13, oak, "roof"),
      rect(tie(i - 7) - 7, deck + 14, 13, 7, "#bc9261")]),
    rect(215, deck + 7, 974, 5, dark, "metal"),
    rect(tie(0) - 12, deck, tie(4) - tie(0) - 3, 9, ochre, "roof"),
    rect(480, top - 8, 378, 18, oak, "roof"), post(509), post(830),
    soldier(249, true, true), soldier(1157, false, true),
    soldier(368, false), soldier(930, true), soldier(552, false), soldier(441, false),
    boundMan(),
    K.shape(K.ribbon(K.smooth([[centre, top + 2], [centre + 19, deck - 50],
      [centre + 25, deck - 20], [centre + 36, deck - 18], [centre + 32, deck - 51],
      [centre - 2, deck - 59]], 6), 3.8), "roof", dark),
    K.times(4, i => rect(centre - 8 + i * 4, top - 10, 3, 23, ochre)),
  ];
}

function banks() {
  const north = [[0, 215], [128, 227], [220, deck + 9], [245, 312], [280, 426], [336, creek + 8]];
  const south = [[1034, creek + 10], [1098, 458], [1148, 354], [1178, deck + 9], [1400, 260]];
  const rnd = K.dice(67);
  return [
    rect(0, 0, 1400, bottom, "#ebe6cb"),
    K.sun(1008, 98, 42),
    K.times(11, i => F.tree(1140 + i * 29, deck + 18, { h: rnd(84, 208), seed: i, tint: i % 2 ? reed : "#7d9056" })),
    K.ground(north, bottom, { tint: "#baa77c" }), K.ground(south, bottom, { tint: "#bca474" }),
    [north, south].map(slope => K.shape(K.ribbon(slope, 12), "roof", reed)),
    K.times(9, i => {
      const x = 28 + i * 11, y = K.heightAt(north, x);
      return [rect(x, y - 38, 11, 38, oak, "roof"), rect(x + 3, y - 26, 4, 6, dark)];
    }),
    rect(107, 195, 39, 7, ochre, "metal"),
    K.times(4, i => {
      const x = 148 + 20 * i;
      return F.crowd(x, K.heightAt(north, x) - 3, { w: 13, n: 2, scale: 1.58, tint: blue, seed: i });
    }),
    K.times(11, i => F.rock(1061 + i * 6, 490 - i * 5, { w: rnd(8, 20), seed: i })),
    K.times(3, i => F.tree(1262 + i * 50, deck + 5, { seed: i + 10, h: 116 + i * 25, tint: "#899963" })),
  ];
}

// A watch without hands. Its case hangs like the pendulum in III, 217–221.
// The arc is a comparison, not a second position assigned to the body.
function watch() {
  const y = 411, r = 48;
  return [
    [148, 155].map(radius => K.line(K.arc(centre, 326, radius, radius, 47, 133, 25), 1.5, "cable")),
    K.times(17, i => K.line([148, 155].map(radius =>
      [centre + radius * Math.cos(K.rad(50 + i * 5)), 326 + radius * Math.sin(K.rad(50 + i * 5))]), 1.3)),
    rect(centre - 2, deck + 44, 4, 36, dark),
    K.line(K.arc(centre, y - 60, 9, 9, 0, 360, 20), 3), rect(centre - 6, y - 54, 12, 9, ochre),
    [dark, ochre, paper].map((c, i) => K.shape(K.ring(centre, y, r - 4 * i, r - 4 * i, 45), "metal", c)),
    K.times(60, i => {
      const a = K.rad(6 * i);
      return K.line([38, i % 5 ? 35 : 29].map(d => [centre + d * Math.cos(a), y + d * Math.sin(a)]), i % 5 ? 0.8 : 2.3);
    }),
    K.shape(K.ring(centre, y, 3), "metal", red),
  ];
}

// III, 257–270. The web is seen. The gnats and the rush of a fish are heard.
// Enlarge these three details expressly for the cross section.
function surface() {
  const x = 1167, y = 397;
  const twig = points => K.shape(K.ribbon(points, 14, 2), "roof", oak);
  const web = K.ring(x, y, 48, 43, 8);
  const gnat = (a, b) => [
    [-1, 1].map(sign => K.shape(K.ring(a + sign * 4, b - 2, 4, 2), "glass", paper)),
    K.shape(K.ring(a, b, 2, 4), "roof", dark),
  ];
  return [
    K.shape([...K.times(64, i => [323 + i * 12, creek + 1.6 * Math.sin(1.75 * i)]),
      [1154, bottom], [245, bottom]], "water", "#92babe"),
    K.times(10, i => {
      const x = 339 + i * 72, y = creek + 14 + (i % 3) * 8;
      return K.line(K.smooth([[x, y], [x + 19, y - 2], [x + 29, y], [x + 48, y - 1]], 7), 0.8, "canal");
    }),
    K.shape([[502, 497], [539, 492], [556, 481], [553, 491], [583, 492], [575, 500], [503, 502]], "roof", oak),
    K.spiral(837, creek + 4, 50, { squash: 0.17 }).map(points => K.line(points, 1.3)),
    [[804, 469], [821, 481], [840, 461], [864, 476]].map(pair => gnat(...pair)),
    F.fish(802, 553, { scale: 3.3, tint: blue }),
    K.times(3, i => K.line(K.arc(806, 550, 56 + i * 11, 30, -36, 30), 1.1, "canal")),
    twig([[1380, 336], [1248, 358], [1201, 345], [1132, 359], [1103, 376]]),
    twig([[1357, 345], [1274, 367], [1248, 415], [1190, 439], [1124, 444], [1090, 422]]),
    web.map(p => K.line([[x, y], p], 1)),
    [0.22, 0.48, 0.75, 1].map(t => {
      const ring = web.map(([u, v]) => [x + (u - x) * t, y + (v - y) * t]);
      return K.line([...ring, ring[0]], 0.7);
    }),
    K.shape(K.ring(x, y, 5, 7), "roof", "#5b5b5b"),
    [-1, 1].map(s => K.times(4, i => K.line([[x, y], [x + s * 9, y + (i - 1.5) * 7], [x + s * 14, y + (i - 1.5) * 5]], 1.4))),
  ];
}

const visit = (id, place, at, label, locator, note, link, refs = [0]) => ({
  id, place, at, label, ...cite(locator, note, refs),
  ...(link && { links: [{ label: link[1], hash: `#owl-creek-testimony?item=${link[0]}` }] }),
});
const wish = [
  visit("wish/hands", "Hands free", [321, 674], "His first condition", "I · 128–129",
    "Farquhar must loose his wrists before he can throw off the noose. This is the first thing he imagines doing.", ["wish", "Farquhar’s thought"]),
  visit("wish/water", "Into the creek", [534, 674], "The dive", "I · 129–131",
    "With his hands already free, he could jump into the water and dive to evade the bullets."),
  visit("wish/bank", "The bank", [752, 674], "Swimming ashore", "I · 130–131",
    "He imagines reaching the bank by swimming hard. In Part III the current will do the work."),
  visit("wish/trees", "The woods", [932, 674], "Cover", "I · 131",
    "He gives the woods only a few words. In the escape they will seem to last all day."),
  visit("wish/home", "Home", [1220, 674], "Beyond the lines", "I · 131–133",
    "He thinks his wife and children are still beyond the reach of the advancing army."),
];
const escape = [
  visit("escape/water", "Under water", [321, 771], "The apparent break", "III · 217–230",
    "After a sensation of swinging and the noise of a splash, Farquhar concludes that the rope broke. He thinks he is sinking, still in the noose.", ["broken", "The apparent break"]),
  visit("escape/hands", "The cord falls", [534, 771], "The order reverses", "III · 235–251",
    "Only now does Farquhar feel the struggle at his wrist. He watches his hands float apart, tear away the noose and drive him up towards the light.", ["hands", "Who sees the hands?"]),
  visit("escape/surface", "Surfacing", [679, 771], "A fish passes", "III · 252–270",
    "In the sunlight he can pick out spiders weaving between twigs. He hears gnats above the eddies and the sound a fish makes passing below."),
  visit("escape/bank", "South bank", [807, 771], "The current", "III · 342–351",
    "A vortex spins him round. He feels himself thrown onto gravel and scrapes a hand on the bank."),
  visit("escape/trees", "Forest", [932, 771], "A whole day", "III · 362–370",
    "Grapeshot drives him into the trees. What feels like a day passes without a sign of a road."),
  visit("escape/road", "Road", [1043, 771], "Nightfall", "III · 372–392",
    "He finds a straight road at nightfall. The trees close in towards a point and he loses the feeling of ground underfoot."),
  visit("escape/gate", "Gate", [1193, 771], "A new scene", "III · 394–398 · 13334, III · 702–706",
    "The narrator entertains sleep or delirium. The telling changes to the present tense. Farquhar stands at his gate in morning light.", ["gap", "The missing night"], [0, 1]),
  visit("escape/walk", "White walk", [1311, 771], "Arms extended", "III · 398–406 · 13334, III · 706–714",
    "His wife appears at the steps. He reaches for her and feels a blow. The embrace never takes place.", ["embrace", "Before the embrace"], [0, 1]),
];
const closing = [
  visit("bridge/plank", "On the plank", [321, 875], "The sergeant steps", "I · 42–58, 93–109, 135–137",
    "The sergeant’s weight balances a plank over three ties. He steps aside when the captain nods. Part II turns back to an earlier evening.", ["scout", "The earlier visitor"]),
  visit("bridge/fall", "Between ties", [534, 875], "The fall resumes", "III · 205–208",
    "The opening of Part III carries the fall through the interruption. Farquhar loses consciousness. We have no measure of the interval."),
  visit("bridge/body", "Below the bridge", [752, 875], "The last sentence", "III · 408–409 · 13334, III · 716–717",
    "The narrator returns to the timbers. Farquhar is dead, his neck broken, his body still swinging gently. Both editions end here.", ["end", "The narrator’s last word"], [0, 1]),
];

// A red hand changes places with blue water. Follow the ribbons across
// the two accounts, but follow each trail from left to right.
function strips() {
  const hand = (x, y) => K.place(K.group(
    K.shape([[-11, 16], [-11, 6], [-20, -5], [-20, -9], [-17, -9], [-11, -3],
      [-12, -17], [-9, -20], [-7, -19], [-5, -6], [-5, -22], [-1, -24], [1, -22], [1, -7],
      [2, -20], [5, -21], [7, -19], [7, -5], [9, -14], [12, -15], [14, -12],
      [12, 4], [8, 13], [8, 16]], "roof", red), rect(-12, 16, 22, 5, ochre)), x, y);
  const waves = (x, y) => K.times(3, i =>
    K.shape(K.ribbon(K.times(23, j => [x - 22 + j * 2, y - 9 + i * 9 + 2.2 * Math.sin(j * 0.63)]), 3), "roof", blue));
  const between = (a, b, kind) => {
    const left = a.at[0] + 30, right = b.at[0] - 30, y = a.at[1];
    if (a.id === "escape/road") return [1113, 1124].map(x => beam([[x - 4, y + 15], [x + 4, y - 15]], 4, red));
    const n = Math.ceil((right - left) / (kind === "wish" ? 12 : 18));
    const p = (right - left) / n;
    return [kind === "bridge" ? beam([[left, y], [right, y]], 3, dark) :
      K.times(n, i => kind === "wish" ? K.shape(K.ring(left + p * i, y, 1.9), "roof", red) :
        rect(left + i * p, y - 1.5, p * 0.62, 3, blue)),
    K.shape([[right - 6, y - 6], [right + 7, y], [right - 6, y + 6]], "roof", dark)];
  };
  const swap = (a, b, tint) => {
    const [x, y] = a.at, [z, v] = b.at, dx = Math.sign(z - x);
    const path = K.smooth([[x + 15 * dx, y + 19], [x + 59 * dx, y + 42], [z - 59 * dx, v - 42], [z - 15 * dx, v - 19]], 6);
    return [K.shape(K.ribbon(path, 25), "interior", paper), K.shape(K.ribbon(path, 17), "roof", tint)];
  };
  return [
    rect(0, bottom, 1400, 960 - bottom, paper),
    [bottom, 828].map(y => K.line([[34, y], [1366, y]], 2.2)),
    swap(wish[1], escape[0], blue), swap(wish[0], escape[1], red),
    hand(...wish[0].at), hand(...escape[1].at), waves(...wish[1].at), waves(...escape[0].at),
    [wish, escape, closing].map(row => [
      row.slice(1).map((b, i) => between(row[i], b, row[0].id.split("/")[0])),
      row.slice(row === closing ? 0 : 2).map(({ at }) => [
        K.shape(K.ring(...at, 10), "metal", row === closing ? dark : row === wish ? red : blue),
        K.shape(K.ring(...at, 5), "interior", paper),
      ]),
    ]),
    // Part III, 398–406. Keep a visible space between the extended arms and the steps.
    K.line([[855, 830], [855, 935]], 1.2), rect(1125, 924, 232, 4, dark), rect(1321, 886, 36, 38, oak, "roof"),
    K.times(3, i => rect(1288 + 11 * i, 914 - 10 * i, 11, 10 + 10 * i, oak, "roof")),
    K.column(1342, 850, 10, 36), rect(1314, 846, 43, 5, dark),
    F.person(1185, 924, { pose: "reach", tint: red, hat: "long", scale: 4.1 }),
    F.person(1265, 924, { dress: "gown", flip: true, tint: "#d0c8a9", scale: 4.1 }),
  ];
}

function elevation() {
  const passages = [], settlements = {}, anchors = {};
  function route(row, name, time, note, tint) {
    for (const [i, v] of row.entries()) {
      const symbol = row !== closing && i < 2;
      anchors[v.id.replace("/", "-")] = v.at;
      settlements[v.place] = { at: v.at, kind: "illustrated", major: true,
        offset: [0, row === wish ? (symbol ? -35 : -24) : (symbol ? 41 : 34)] };
      if (!i) continue;
      const prev = row[i - 1];
      const leg = { from: prev.place, to: v.place, directed: true };
      if (v.id === "escape/gate") {
        passages.push({ ...leg, break: "III · 386–398. He loses the feeling of the road. Morning light finds him at the gate without a further step on the page." });
      } else {
        const [x, y] = v.at;
        passages.push({ ...leg, via: [[(x + prev.at[0]) / 2, y]], mode: "land" });
      }
    }
    return { name, time, note, tint, major: true, refs: row === wish ? [0] : [0, 1],
      stops: row.map(v => v.place), visits: row.map(({ at, ...v }) => v) };
  }
  const routes = [
    route(wish, "Farquhar’s wish", "I · 128–133",
      "While his wrists are still tied, he lays out an escape all the way home. Read the dots from left to right.", red),
    route(escape, "Farquhar’s apparent escape", "III · 217–406",
      "The dashes follow what he thinks he experiences. Water comes first. The account breaks between the road at night and the gate in morning light.", blue),
    route(closing, "Farquhar at the bridge", "I · 93–137 and III · 205–208, 408–409",
      "The plank tilts, he drops through the railway bridge and his body swings beneath it. The solid line stops there.", dark),
  ];
  const caption = (x, y, size = 19, kind = "chamber") => ({ at: [x, y], size, kind });
  return {
    ...work, id: companion, name: "Hands and water", anchors,
    note: "Read the three paths from left to right. The crossed ribbons pair the hand and the water in reverse order. Above them the plank still balances on three ties. The bridge is a schematic side view of Part I, lines 42–79 and 93–109. Bierce gives a drop of twenty feet to the water. The joinery, colours and proportions are imaginary. The dial pairs the ticking watch in I, 111–126, with the pendulum motion in III, 217–221. It gives no time. The enlarged web, gnats and fish belong to the apparent surfacing in III, 257–270.",
    geography: { chart: "elevation", cartouche: [212, 56], horizon: 960, allEstimated: true,
      scale: { label: "Three paths in reading order" },
      levels: { label: "Above Owl Creek", levels: [
        { level: 1, code: "I", name: "Footing", xLeft: 520, xRight: 708, yTop: 251, yBottom: 287, summary: "I · 93–104. The plank almost reaches a fourth tie." },
        { level: 2, code: "III", name: "Swing", xLeft: 590, xRight: 786, yTop: 376, yBottom: 448, summary: "III · 217–221, 408–409. Feel the swing before learning where he is." },
        { level: 3, code: "III", name: "Surface", xLeft: 754, xRight: 917, yTop: 490, yBottom: 552, summary: "III · 257–270. He hears the ripples separately." },
      ] },
    },
    scene: K.group(banks(), span(), watch(), surface(), strips()),
    places: { settlements, titles: {
      "Which comes first?": caption(679, 58, 30),
      "Sergeant": caption(559, 179, 16), "Farquhar": caption(641, 179, 17),
      "The watch ticks": caption(138, 382, 23), "The silences stretch": caption(138, 415, 17),
      "Like a pendulum": caption(537, 397, 18),
      "He sees the web": caption(1264, 466, 18),
      "He hears the gnats": caption(847, 438, 15),
      "He hears a fish pass": caption(622, 554, 18),
      "I · The wish": caption(146, 667, 24),
      "III · The escape": caption(146, 774, 23), "as he feels it": caption(146, 801, 17),
      "A gap": caption(1117, 735, 17, "warning"),
      "At the bridge": caption(146, 892, 24),
      "III · The white walk": caption(987, 873, 19),
      "Just short of an embrace": caption(987, 904, 18),
    }, details: {
      "The loose end": { at: [693, deck + 3], minZoom: 2.1, offset: [14, -10] },
      "The captain nods": { at: [441, 194], minZoom: 2, offset: [0, -15] },
      "Driftwood": { at: [531, creek], minZoom: 1.7, offset: [0, 24] },
      "Twenty feet below": { at: [671, creek], minZoom: 1.9, offset: [0, 24] },
    }, regions: { "Railway bridge": [24, 23, 1352, 566], "The three paths": [24, 592, 1352, 350] } },
    passages, books: book(routes),
  };
}

function write({ anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit needs numeric positions for its distance checks. Preserve
    // their names in the public files for the compiler to resolve.
    const names = new Map(Object.entries(anchors).map(([key, at]) => [at, key]));
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors });
    for (const spot of Object.values(sheet.places.settlements)) spot.at = names.get(spot.at);
    writeJSON(path.join(dir, "places.json"), sheet.places);
    const geography = JSON.parse(fs.readFileSync(path.join(dir, "geography.json"), "utf8"));
    writeJSON(path.join(dir, "levels.json"), geography.levels);
    writeJSON(path.join(dir, "geography.json"), { ...geography, levels: "levels.json" });
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error(sheet.id + " exceeds the plate budget");
  console.log(sheet.id, bytes, "of", limit);
}

// Keep the visitor’s words and the closing voice apart. The reader can
// follow the narration alone or isolate what Farquhar believes happened.
function testimony() {
  const propositions = [
    ["freedom", "Which comes first?", "I · 128–133 and III · 222–251", "The order of hands and water changes."],
    ["warning", "Why guard the bridge?", "II · 162–197", "The visitor reports an order at the gate."],
    ["homecoming", "Where does he end?", "III · 394–409", "The walk and the timbers compete."],
  ].map(([id, label, locator, summary]) => ({ id, key: id, label, summary, locator, refs: [0], evidence: "primary" }));
  const carriers = [
    ["plan", "First the hands", "A private thought", "freedom", "I · 128–133",
      "The wish begins with a condition. To spring into the water Farquhar would first loose his wrists and remove the noose."],
    ["order", "A posted order", "The rider’s account", "warning", "II · 162–174",
      "The rider says he has seen a written order. We hear it through him. Farquhar never sees a copy in this conversation."],
    ["identity", "The return north", "The narrator’s aside", "warning", "II · 194–197",
      "The rider in gray passes the plantation again an hour later. Only then does the narrator name his allegiance."],
    ["water", "First the water", "Farquhar’s sensations", "freedom", "III · 217–251",
      "The sound of a splash and the loss of light persuade him he is under water. He watches his hands work loose afterwards."],
    ["walk", "A morning at home", "The present tense", "homecoming", "III · 394–406 · 13334, III · 702–714",
      "A change of tense brings the gate into view. He thinks he has walked all night. He reaches for his wife and the light goes out.", [0, 1]],
    ["timbers", "Below the bridge", "The final sentence", "homecoming", "III · 408–409 · 13334, III · 716–717",
      "In both texts the verb returns to the past. We last see his body hanging from the bridge.", [0, 1]],
  ].map(([id, label, medium, contentKey, locator, note, refs]) =>
    ({ id, label, medium, contentKey, evidence: "primary", ...cite(locator, note, refs) }));
  const witnesses = [
    ["rider", "Rider in gray", "I · 105–109 and II · 162–197", "He offers news at the gate. He recalls wood at a pier after a winter flood. Nothing identifies it with the piece floating free in Part I, lines 105–109."],
    ["peyton", "Farquhar", "I · 111–133 and III · 205–406", "What this slaveholding planter imagines on the bridge prefigures what he later believes he experiences. Part II, lines 145–160, supplies his name and politics."],
    ["voice", "Narrator", "II · 194–197 and III · 408–409", "Twice the narrator lets us know more than Farquhar seems to know. The rider belongs to the Federal army. The body remains at the bridge."],
  ].map(([id, name, locator, note]) => ({ id, name, ...cite(locator, note) }));
  const actions = [
    ["wish", "Farquhar", "act", "plan", "He imagines freeing his hands, then diving into the creek.", "I · 128–133"],
    ["read-order", "Rider in gray", "report", "order", "He says the order threatens civilians who interfere with the railway.", "II · 169–174", { recipient: "Farquhar" }],
    ["ask", "Farquhar", "act", "order", "He asks what a civilian could do if he got past the guard.", "II · 185–187", { recipient: "Rider in gray" }],
    ["scout", "Narrator", "report", "identity", "The rider is a Federal scout. The reader learns this after he leaves.", "II · 194–197"],
    ["splash", "Farquhar", "hear", "water", "After a swinging sensation he hears a splash.", "III · 217–222"],
    ["broken", "Farquhar", "act", "water", "He concludes that the rope broke and he fell into the stream.", "III · 222–230", { evidence: "disputed", transmission: "hearsay" }],
    ["hands", "Farquhar", "act", "water", "He watches his hands come free and tear the noose away under water.", "III · 235–251"],
    ["gap", "Farquhar", "act", "walk", "He takes the morning light at his gate to mean a whole night of walking.", "III · 394–398", { evidence: "inferred", transmission: "hearsay" }],
    ["embrace", "Farquhar", "act", "walk", "He reaches towards his wife. A blow falls before he can embrace her.", "III · 398–406 · 13334, III · 706–714", { refs: [0, 1] }],
    ["end", "Narrator", "report", "timbers", "Farquhar is dead. His body swings beneath the bridge.", "III · 408–409 · 13334, III · 716–717", { refs: [0, 1] }],
  ].map(([id, actor, kind, carrier, claim, locator, extra], i) =>
    ({ id, order: i + 1, actor, kind, carrier, claim, locator, evidence: "primary", refs: [0], ...extra }));
  const attributions = [
    ["civilian", "Did he set a fire?", "order", "excluded", "II · 185–197",
      "The rider describes wood that would burn. The story skips the trip to the bridge and the arrest."],
    ["reversal", "The order reverses", "water", "attested", "I · 128–133 and III · 235–251",
      "Free hands make the dive possible in his wish. In the apparent escape the water lifts his hands."],
    ["night", "A night on the road?", "walk", "inferred", "III · 386–398",
      "The road fades underfoot. The next scene begins at the gate. No one follows him there."],
    ["rope", "Did the rope break?", "timbers", "disputed", "III · 222–230, 408–409",
      "Farquhar is sure it snapped. The narrator leaves his body swinging under the timbers."],
  ].map(([id, label, carrier, status, locator, note]) => ({ id, label, carrier, status, ...cite(locator, note) }));
  const presets = [
    { id: "wishes", label: "Farquhar’s account", lens: "peyton", mode: "all", note: "Follow the jump he imagines and the splash he hears." },
    { id: "doubts", label: "Breaks in the escape", lens: "peyton", mode: "disputed-highlight", note: "Test the broken rope and the missing night." },
    { id: "ending", label: "The narrator speaks", lens: "voice", mode: "firsthand-only", note: "Compare the revelation about the rider with the last sentence." },
  ];
  return {
    ...work, id: companion + "-testimony", name: "Who saw the rope break?",
    note: "Read in the order Bierce tells the story. Part II goes back to an earlier visit. A solid line can follow a thought or sensation that the text gives Farquhar. The broken lines mark his conclusions about the rope and the night. Only the narrator places his body in the last sentence.",
    geography: {
      chart: "diagram", archetype: "testimony", kicker: "Ambrose Bierce · Owl Creek",
      subtitle: "Three voices at the bridge and gate", edition: "Project Gutenberg 375 and 13334",
      spec: {
        title: "Who saw the rope break?", work: title,
        colophon: "The rider reports an order. Farquhar imagines an escape. The narrator gives the last word. Line numbers follow Gutenberg 375 unless marked 13334.",
        propositions, carriers, witnesses, actions, attributions,
      },
      dynamic: {
        defaultMode: "all", clickAction: "trace", presets,
        modes: [{ id: "all", label: "All accounts" }, { id: "firsthand-only", label: "Direct accounts" },
          { id: "disputed-highlight", label: "Doubts and gaps" }],
        scrubber: {
          kind: "stage", label: "Order of telling", min: 0, max: actions.length - 1, step: 1, nullable: true,
          nullLabel: "The whole story", playable: true,
          stops: actions.map(({ id, actor, locator, claim }, value) => ({ id, value, label: `${value + 1} · ${actor}`, detail: `${locator} · ${claim}` })),
        },
      },
    },
    books: book([]),
  };
}

write(elevation());
write(testimony());
