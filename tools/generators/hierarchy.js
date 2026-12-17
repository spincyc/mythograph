// node tools/generators/hierarchy.js [data/hierarchy[-timeline|-kin|-witnesses]]
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, line, ring, box, rough, times, place, arch, arcade, column, roof } = require("../kit/shapes");
const { panel, wood } = require("../kit/map");
const { gatehouse, tower } = require("../kit/buildings");
const { fire, person, coffin } = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const plates = require("../../data/plates/series.json");
const companion = "hierarchy", titles = ["The Will of the Many", "The Strength of the Few"];
const sourcesOf = id => plates[id].sources.map(s => s[1]);
const [prison, first, glossary] = sourcesOf("the-will-of-the-many");
const [ridge, guide, funeral, recap] = sourcesOf("the-strength-of-the-few");
// Page numbers in the notes follow the two US hardcovers. Links to the
// indexed editions supplement the publisher's opening chapter extracts.
const print = "https://books.google.com/books?id=53u7EAAAQBAJ";
const second = "https://books.google.com/books?id=2PNQEQAAQBAJ";
const close = second + "&pg=PA707&vq=familiar+voice";
const cache = second + "&pg=PA378&vq=Belli";
const households = second + "&pg=PA716&vq=Gr%C3%A1inne";
const wagerText = print + "&pg=PA508&vq=draw";
const alternate = "https://books.google.com/books?id=jlGUEAAAQBAJ";
const signal = alternate + "&pg=PA561&vq=Callidus+trails";
const scraps = alternate + "&pg=PA562&vq=charred";
const blade = alternate + "&pg=PA684&vq=sleeve";
const winch = second + "&pg=PA626&vq=the+winch";
const keyAtDoor = second + "&pg=PA628&vq=Will+key";
const medallion = second + "&pg=PA652&vq=rope";
const confession = second + "&pg=PA693&vq=my+name+is+Caeror";
const rescueSources = [winch, medallion, confession, keyAtDoor];
const firstCheck = "The recess in LX and the closing scenes in Synchronism were checked in an unofficial English transcription against the alternate Saga Press preview on pp. 561–562 and 684.";
const secondCheck = "For LXXI–LXXII, LXXIV–LXXV and LXXIX the indexed pages were compared with unofficial English transcriptions. Ruarc’s last warning comes from the transcription.";
const republic = "https://jamesislington.com/hierarchy_map_labelled.png";
const island = "https://jamesislington.com/solivagus_map_labelled.png";
const unique = xs => [...new Set(xs)];
const wager = "LX · Foundation, pp. 502–510";
const last = "LXXX · the greeting, p. 707";
const caveats = [
  "In chapter LX Vis concedes his game against Emissa. He offers a draw in the game with the public wager. Vis sees Callidus’s signal during the break. The handoff happens out of sight. " + firstCheck,
  "Chapter III places Callidus in the crypt. The last page records a familiar voice behind Vis. The only name in the greeting belongs to the listener. Page numbers follow the US hardcover. The indexed excerpts cover parts of scenes.",
];

function series(byBook, limits) {
  const sources = unique(byBook.flat());
  const index = (urls, ref) => {
    const i = urls.indexOf(ref);
    if (i < 0) throw Error(ref);
    return i;
  };
  const cite = (urls, locator, note) => ({ locator, note, refs: urls.map(u => index(sources, u)) });
  const read = (suffix, name, note, geography, routes = [[], []]) => ({
    id: companion + suffix, companion, title: "Hierarchy", author: "James Islington", category: "Fantasy",
    preview: [0, 0, 1400, 960], name, geography, sources, note,
    books: titles.map((title, i) => ({ title, sources: byBook[i], limits: limits[i], routes: routes[i] })),
  });
  return { sources, byBook, read, cite };
}

function write(sheet) {
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) return;
  const dir = process.argv[2] || path.join("data", sheet.id);
  const { spec, bytes } = writeSheet(dir, sheet);
  // Keep named points in the JSON after the kit checks the resolved geometry.
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    const names = new Map(Object.entries(sheet.anchors).map(([id, p]) => [p, id]));
    for (const field of ["land", "places", "passages"]) {
      const json = JSON.stringify(sheet[field], (_, p) => names.get(p) || p);
      writeJSON(path.join(dir, map[field]), JSON.parse(json));
    }
  }
  console.log(sheet.id, bytes, "bytes");
}

const red = "#a33625", teal = "#226564", cream = "#fff5d7", slate = "#514e5a";
const masonry = (x, y, w, h, tint = "#c3a372") => shape(box(x, y, w, h), "masonry", tint);
const walk = (x, y, width, n) => group(
  masonry(x - width / 2, y - 36, width, 36, slate),
  times(n, i => column(x - width * .46 + .92 * width * i / (n - 1), y - 35, 8, 35)),
  masonry(x - width / 2 - 6, y - 41, width + 12, 6),
  roof(x - width / 2, y - 41, width, 24, { tint: red }),
  masonry(x - width / 2 - 5, y, width + 10, 6),
  masonry(x - width / 2 - 9, y + 6, width + 18, 5)
);
function mourners(x, y) {
  return group(
    walk(x + 38, y, 139, 7),
    arch(x + 20, y - 32, 36, 32, { tint: "#201f24" }),
    coffin(x + 38, y - 5, { scale: 1.13, stone: true }),
    [-121, -95].map((dx, i) => person(x + dx, y + 12, { scale: 3.2, tint: i ? red : teal, dress: "cloak" })),
    masonry(x - 63, y, 47, 10, "#805031"), fire(x - 39, y - 3, { scale: 8 }),
  );
}
function foundation(x, y) {
  const tile = color => group(
    shape([[-39, 26], [0, -37], [39, 26], [37, 32], [-37, 32]], "metal", slate),
    shape([[-39, 26], [0, -37], [39, 26]], "roof", color),
    line([[-26, 19], [0, -23], [26, 19], [-26, 19]], 1.5, "rail")
  );
  return group(
    place(tile(red), x - 49, y - 11, { turn: -15 }),
    place(tile(cream), x + 41, y - 7, { turn: 21 }),
    times(3, i => masonry(x - 58 + i * 6, y + 44 - i * 5, 104, 53, cream)),
    times(4, i => line([[x - 33, y + 46 + 9 * i], [x + (i === 3 ? 9 : 42), y + 46 + 9 * i]], 1.5)),
  );
}

function land() {
  const { read } = series([[glossary, republic, island, first, print, prison, wagerText, signal, blade],
    [glossary, republic, island, funeral, recap, second, close, cache, ridge, households, guide, ...rescueSources]], [
    "Islington’s maps place the Academy on the south shore and Caten to the west. Solivagus is enlarged. The coasts and inner lines are sketches. The two mapped rivers bound the contest. The hills by the villa, the island cliffs, the ravine and the stream at school follow pp. 112–121, 95, 222, 527 and 544. The lower panels give sequences, with no shared scale. " + caveats[0],
    "Res fills the main map. The lower insets give the order of encounters in other settings. The two Telimus homes have separate markers. " + caveats[1] + " " + secondCheck,
  ]);
  const anchors = {
    domus: [529, 346], caten: [249, 359], southPrison: [213, 437], eastPrison: [460, 372], villa: [173, 254], arena: [364, 294], necropolis: [566, 189],
    academy: [1030, 794], start: [1049, 236], west: [884, 440], fortress: [1100, 489],
    river: [968, 383], dome: [1066, 660], docks: [375, 430],
    east: [1210, 699], south: [970, 833], bay: [354, 455], arrival: [905, 762],
  };
  const { caten, southPrison, eastPrison, villa, arena, necropolis, academy, start, west, fortress, east, south, bay, arrival } = anchors;
  const spot = (at, dx, dy, kind = "illustrated") => ({ at, offset: [dx, dy], major: true, kind });
  const pin = (x, y, kind, dx = 0, dy = 23) => spot([x, y], dx, dy, kind);
  const places = {
    settlements: {
      "Domus Telimus": spot(anchors.domus, 26, 1),
      "South Caten Prison": spot(southPrison, -17, 6, "fortress"),
      "East Caten Prison": spot(eastPrison, 17, 7, "fortress"), "Caten": spot(caten, -16, 25, "capital"), "Villa Telimus": spot(villa, 0, 33),
      "Arena": spot(arena, 0, 30), "Necropolis": spot(necropolis, 0, 43),
      "Academy": spot(academy, 0, 34), "Iudicium start": spot(start, 0, 32, "landmark"),
      "Western ruins": spot(west, 0, 27), "Academy ruins": spot(anchors.dome, 0, 26),
      "Western river": spot(anchors.river, 12, -12, "cross"),
      "Fortress": spot(fortress, 0, -14), "Lookout": pin(1096, 571, "landmark"),
      "Transvect": spot(arrival, -10, 25, "landmark"), "Ravine": pin(1136, 355, "pass", 16, 7),
      "Docks": spot(anchors.docks, 16, 6, "port"), "Circus Sciacca": pin(77, 335, "illustrated"),
      "Basilica": pin(351, 213, "illustrated"), "Alta Semita": pin(109, 394, "city"),
      "Guardroom": pin(83, 632, "illustrated"), "East 41": pin(164, 674, "illustrated"),
      "Theatre": pin(244, 621, "illustrated"), "Orphanage": pin(326, 674, "city"),
      "Suus": pin(85, 813, "illustrated"), "Palace": pin(183, 872, "illustrated"),
      "Beach": pin(275, 814, "landmark"), "Lagoon": pin(330, 868, "illustrated"),
      "Seawall": pin(450, 621, "illustrated"), "Qabr": pin(532, 673, "illustrated"),
      "Duat": pin(606, 615, "illustrated"), "Temple of Ka": pin(687, 674, "illustrated"),
      "Pyramid": pin(745, 617, "illustrated"),
      "Cairns": pin(748, 783, "illustrated", 0, 22),
      "Bhailcnoc": pin(453, 800, "landmark"), "Farm": pin(512, 862, "illustrated"),
      "Caer Áras": pin(573, 813, "fortress"), "Loch Traenala": pin(635, 872, "camp"),
      "Fornax": pin(687, 801, "ruin"), "Lake Áras": pin(749, 851, "illustrated"),
    },
    details: {
      "East river mouth": { at: east, kind: "landmark", minZoom: 1.65 },
      "Woods of the Iudicium": { at: [1181, 522], minZoom: 2, kind: "landmark" },
      "Caten harbour": { at: bay, minZoom: 1.5, kind: "port" },
    },
    titles: {
      "Deditia": [428, 76, 0, 21, "region"], "Agerus": [583, 79, 0, 25, "region"],
      "Sea of Quus": [620, 472, -12, 36, "sea"], "Solivagus": [1060, 318, 0, 28, "region"],
      "II · A symbolic pyre": [591, 271, 0, 24, "warning"], "Vis and Eidhin return": [591, 304, 0, 21, "plain"],
      "I · A broken promise": [1026, 133, 0, 20, "warning"], "Island enlarged": [1027, 892, 0, 21, "sea"],
      "I · Letens in Tensia": [212, 579, 0, 19, "warning"], "I · Return to Suus": [212, 769, 0, 19, "warning"],
      "II · Obiteum": [600, 579, 0, 19, "warning"], "II · Luceum": [600, 769, 0, 19, "warning"],
    },
    regions: { "Caten and Agerus": panel(22, 22, 766, 525), Solivagus: panel(788, 127, 1380, 929),
      Letens: panel(24, 543, 397, 727), Suus: panel(24, 734, 397, 927),
      Obiteum: panel(400, 543, 795, 727), Luceum: panel(400, 734, 795, 927) },
  };
  const land = {
    coast: [
      [[0, 0], [918, 0], ...rough([[910, 65], [830, 42], [759, 126], [738, 206], [789, 261], [758, 350],
        [682, 342], [625, 393], [570, 384], [538, 429], [491, 408], [422, 452], bay, [288, 445],
        [235, 486], [184, 476], [123, 494], [105, 555], [0, 513]], { amp: 12, seed: 5, closed: false })],
      rough([[838, 339], [875, 277], [960, 281], [981, 212], [1053, 177], [1167, 197], [1216, 259],
        [1297, 243], [1273, 383], [1307, 416], [1267, 498], [1286, 581], [1239, 618], east,
        [1119, 718], [1107, 784], [996, 845], south, arrival, [818, 696], [856, 580], [817, 508]],
        { amp: 11, seed: 8 }),
    ],
    rivers: [
      [[916, 313], [903, 340], [914, 355], [943, 361], anchors.river, [990, 403], [973, 429], [982, 448],
        [1003, 459], [976, 493], [994, 506], [982, 558], [974, 581], [954, 633], [980, 674], [972, 731], [983, 798], south],
      [[1244, 321], [1240, 355], [1248, 397], [1230, 421], [1197, 439], [1191, 464], [1216, 506],
        [1218, 547], [1204, 579], [1235, 551], [1215, 613], [1186, 652], [1193, 683], east],
      [[1103, 732], [1080, 740], [1072, 758], [1084, 786], [1075, 810]],
    ],
    hills: [
      [[37, 205], [66, 188], [89, 184], [112, 193]],
      [[213, 184], [239, 167], [255, 169], [274, 186], [283, 212]],
    ],
    ridges: [
      [[657, 52], [682, 44], [704, 55], [718, 75], [713, 97]],
      [[970, 280], [984, 249], [992, 225], [1005, 213], [1037, 201], [1072, 203], [1108, 216]],
      [[857, 392], [868, 365], [855, 356], [861, 330]],
      [[1099, 333], [1114, 341], [1118, 362], [1130, 376], [1162, 387]],
    ],
    roads: [
      { name: "To the Arena", kind: "road", minZoom: 1, points: [villa, [216, 244], [254, 241], [319, 247], arena] },
      { name: "Road to the harbour", kind: "street", minZoom: 1, points: [caten, [276, 376], [340, 399], anchors.docks] },
      { name: "Transvect approach", kind: "rail", minZoom: 1, points: [arrival, [931, 764], [947, 762], [974, 770], academy] },
      { name: "Academy wall", kind: "wall", points: [[945, 776], [936, 744], [1000, 715], [1098, 721], [1111, 746]] },
      { name: "Ravine trail", kind: "track", minZoom: 1, points: [[1136, 355], [1103, 362], [1042, 351], [1006, 363], anchors.river] },
    ],
    blocks: [
      { kind: "cemetery", points: [[465, 102], [545, 100], [663, 116], [690, 187], [638, 206], [431, 202]] },
      { kind: "district", points: [[91, 373], [132, 358], [183, 365], [168, 390], [120, 413]] },
      { kind: "district", points: [[187, 327], [253, 316], [293, 340], [291, 364], [248, 379], [195, 373]] },
      { kind: "civic", points: [[314, 343], [413, 335], [410, 373], [332, 378]] },
      { kind: "district", points: [[286, 389], [347, 409], [374, 436], [313, 432]] },
    ],
    forests: [
      wood([[832, 535], [916, 467], [984, 544], [937, 670], [845, 676]]),
      wood([[1025, 401], [1165, 400], [1179, 435], [1175, 489], [1190, 536], [1160, 608], [1034, 620]],
        [[1110, 449, 75, 52], [1096, 566, 49, 31]]),
      wood([[1264, 430], [1282, 458], [1260, 516], [1271, 567], [1230, 606], [1243, 535], [1227, 478]]),
      wood([[905, 292], [965, 297], [957, 345], [939, 334]]),
    ],
  };
  // Read each lower panel as a separate itinerary. The background colour
  // distinguishes them from the sea without inventing coastlines for Duat.
  const inset = (x, y, w, h) => group(masonry(x, y, w, h, "#f3e2ba"),
    line([[x + 7, y + 7], [x + w - 7, y + 7], [x + w - 7, y + h - 7], [x + 7, y + h - 7], [x + 7, y + 7]], 1.5));
  const smallHall = (x, y, w, n, scale) => place(walk(0, 0, w, n), x, y, { scale });
  const ruin = (x, y, color) => group(
    shape([[x - 31, y], [x - 29, y - 11], [x - 19, y - 23], [x - 5, y - 29], [x + 10, y - 28],
      [x + 23, y - 20], [x + 29, y - 10], [x + 31, y]], "masonry", color),
    arch(x - 7, y - 17, 14, 17, { tint: slate }),
    column(x - 36, y - 16, 7, 16), column(x + 29, y - 20, 7, 20),
    masonry(x - 39, y, 78, 5));
  const water = (x, y) => place(group(
    shape(rough([[-27, -7], [-21, -14], [-10, -13], [1, -18], [17, -13], [24, -7], [13, -2], [-14, 0]], { amp: 3, seed: 5 }), "roof", "#508480"),
    line([[-10, -8], [-5, -10], [0, -9], [6, -11], [11, -10]], 1.2, "rail")), x, y);
  const cairn = (x, y) => group(
    shape([[x - 15, y], [x - 12, y - 8], [x - 7, y - 13], [x + 1, y - 16],
      [x + 9, y - 12], [x + 14, y - 5], [x + 15, y]], "masonry", "#bf9f6b"),
    arch(x - 5, y - 11, 10, 11), masonry(x - 3, y - 7, 6, 7, slate));
  const scene = group(
    gatehouse(1100, 449, { w: 55, h: 47 }),
    [-1, 1].map(s => tower(fortress[0] + s * 35, 449, { w: 22, h: 64, windows: 1, gate: false, stuff: "plain" })),
    walk(...villa, 84, 5), mourners(...necropolis), smallHall(...anchors.domus, 89, 5, .43),
    arcade(arena[0] - 50, arena[1] - 41, 100, 41, 6, { open: slate }),
    shape(ring(arena[0], arena[1] - 42, 52, 10, 20), "masonry", cream),
    shape(ring(arena[0], arena[1] - 42, 42, 6, 20), "roof", teal),
    walk(...academy, 162, 9), place(foundation(0, 0), 1019, 56, { scale: .48 }),
    ruin(...west, "#b75c41"), ruin(...anchors.dome, "#bd9c65"),
    smallHall(351, 213, 114, 7, .58),
    arcade(35, 308, 84, 27, 5, { open: slate }),
    shape(ring(77, 307, 43, 11, 24), "roof", cream),
    shape(ring(77, 307, 29, 5, 24), "masonry", "#aa7437"),
    [[276, 416, 43], [328, 431, 22], [350, 427, 31]].map(([x, y, h]) => group(
      masonry(x, y, 6, h, "#886246"), masonry(x - 3, y + h - 4, 12, 4))),
    inset(33, 549, 354, 176), inset(33, 737, 354, 184),
    inset(401, 549, 392, 176), inset(401, 737, 392, 184),
    place(gatehouse(0, 0, { w: 57, h: 43 }), 83, 632, { scale: .78 }),
    arcade(218, 598, 52, 24, 4, { open: slate }),
    masonry(145, 647, 38, 27, slate), times(5, i => masonry(148 + i * 7, 647, 3, 27, "#cfb381")),
    masonry(142, 641, 44, 6), masonry(142, 674, 44, 4),
    water(330, 868), water(749, 851), cairn(736, 782), cairn(760, 787),
    shape([[55, 804], [75, 799], [79, 789], [98, 786], [116, 787], [119, 806], [104, 809], [86, 814], [66, 810]], "masonry", "#b69665"),
    line([[59, 815], [70, 818], [91, 819], [109, 814]], 1.5, "rail"),
    arcade(500, 651, 64, 22, 4, { open: slate }), smallHall(687, 674, 106, 5, .53),
    smallHall(183, 872, 105, 5, .6),
    times(5, i => column(430 + i * 10, 611 - i * 3, 7, 10 + i * 3)),
    masonry(577, 605, 58, 10), times(4, i => masonry(581 + i * 5, 599 - i * 6, 50 - i * 10, 6)),
    shape([[716, 617], [743, 581], [771, 617]], "roof", "#e0a04d"),
    shape([[743, 581], [771, 617], [757, 617]], "masonry", red),
    masonry(494, 845, 36, 17, cream), roof(489, 845, 46, 15, { tint: "#856127" }), arch(508, 849, 8, 13),
  );
  const cut = (from, to, why) => ({ from, to, directed: true, break: why });
  const passages = [
    { from: "Academy", to: "Villa Telimus", directed: true, via: [[891, 757], [734, 637], [570, 512], bay, [298, 381], [270, 313]] },
    { from: "Villa Telimus", to: "Arena", directed: true, via: [[262, 241], [322, 244]] },
    cut("Arena", "Academy", "XXV returns to school after the spectacle in Caten."),
    cut("Academy", "Necropolis", "XXXVII jumps ahead to Caeror’s commemoration."),
    { ...cut("Necropolis", "Academy", "The Suus visit intervenes before the challenge in LX."), names: ["Vis at school"] },
    cut("Necropolis", "East Caten Prison", "XIV–XV moves to the prison after the interrupted rite."),
    cut("East Caten Prison", "Necropolis", "XXXIII opens by Belli’s grave."),
    { from: "Necropolis", to: "Academy", names: ["Vis in Res"], directed: true, via: [[706, 218], [805, 377], [760, 610], arrival] },
    cut("Academy", "Iudicium start", "LXII–LXIV opens a new contest after the match."),
    cut("Academy", "Caten", "XLIII ends aboard the Transvect. LVII returns to the capital after Ostius takes Vis through Luceum."),
    cut("Caten", "South Caten Prison", "LXXI opens above the prison after the intelligence in LXVIII."),
    { from: "South Caten Prison", to: "Domus Telimus", directed: true, via: [[253, 395], [311, 392], [405, 344], [491, 333]] },
    cut("Domus Telimus", "Caten", "Vis leaves the others with Kadmos in LXXII. His departure for the docks intervenes before the fighting in the streets."),
    { from: "Caten", to: "Necropolis", directed: true, via: [[276, 376], [340, 399], anchors.docks, [430, 481], [559, 451], [686, 392], [790, 330], [812, 266], [738, 206], [690, 206]] },
  ];
  const visit = (id, place, label, locator, note, refs, ...links) =>
    ({ id, place, label, locator, note, refs, ...(links.length && { links }) });
  const link = (label, suffix) => ({ label, hash: "#hierarchy-" + suffix });
  const route = (name, note, visits) => ({
    name, note, major: true, visits, stops: visits.map(v => v.place), refs: unique(visits.flatMap(v => v.refs)),
  });
  const routes = [
    [route("Vis at school", "The first crossing precedes term. The next return brings Vis into conflict with Eidhin. The last brings him to the match.", [
      visit("school/first", "Academy", "Before term", "IX–X · infirmary",
        "After the attack on the Transvect, Vis meets Emissa and Indol during an early stay on Solivagus.", [0, 2, 3, 4]),
      visit("school/villa", "Villa Telimus", "A crossing", "XI–XIII · Sea of Quus",
        "Across the water, Kadmos runs the Telimus household. Lanistia tutors Vis here. The line shows the crossing in outline.", [0, 1, 3, 4]),
      visit("school/games", "Arena", "With Aequa", "XIX–XXI · naumachia",
        "Vis recognises the Anguis leader as Estevan, his old teacher. The naval spectacle takes place on an artificial lake.", [0, 3]),
      visit("school/fight", "Academy", "Defending Callidus", "XXV–XXVIII · dispute and stables",
        "Vis confronts Eidhin over Callidus. Stable duty brings Vis into Emissa’s company.", [3]),
      visit("school/tomb", "Necropolis", "Caeror’s tomb", "XXXVII–XXXVIII · commemoration",
        "At the Telimus tomb Vis discovers who Sedotia is. His adoptive father’s wife has a plan of her own for him.", [0, 1, 3],
        link("The team at school", "timeline?event=team")),
      visit("school/belli", "Academy", "Two promises", wager,
        "Back from Suus, Vis offers Belli a draw in exchange for the papers. Callidus returns just behind her, catches Vis’s eye and signals success. When Vis goes on playing, the seat in Three is still hers.", [3, 6, 7],
        link("At recess", "witnesses?item=papers")),
      visit("school/team", "Iudicium start", "The support team", "LXII–LXIV · Heart of Jovan",
        "Aequa and Callidus join Vis for the test. The author’s map places the start near the northern shore. The route ends before Vis breaks away.", [0, 2, 3, 4]),
    ])],
    [route("Vis in Res", "Return to the Necropolis three times. Eidhin attends the first and last scenes. Emissa leads Vis into Military’s facility between them.", [
      visit("res/pyre", "Necropolis", "The funeral", "III · Ericius’s eulogy",
        "The flames stand for Callidus. His body already lies in the family crypt when Vis and Eidhin hear Ericius speak.", [0, 1, 3],
        link("Where the body lies", "witnesses?item=crypt")),
      visit("res/prison", "East Caten Prison", "Lanistia’s report", "XIV–XV · the first prison visit",
        "Lanistia says someone else controlled her. Later Vis will see Military extracting testimony from a dead man.", [5]),
      visit("res/emissa", "Necropolis", "The hidden work", "XXXIII · with Emissa",
        "From Belli’s grave Emissa leads Vis to a prisoner sustained after death. He says Callidus gave his life for Vis. In XXXIV Vis boards the Transvect for Solivagus.", [4, 5]),
      visit("res/papers", "Academy", "Papers left behind", "XXXVI–XXXVII, XXXIX, XLII–XLIII · Solivagus",
        "Back at school Vis and Aequa follow Diago to a ruin. After waking in the infirmary Vis learns more from Veridius. At the bedpost Vis retrieves the documents he identifies as the very ones Belli used against Callidus (p. 378).", [2, 4, 5, 7], link("The hiding place", "timeline?event=cache")),
      visit("res/caten", "Caten", "A return with Diago", "XLIII, LI–LII, LVII · Transvect and Forum",
        "Diago boards the Transvect for Caten. After Ostius takes Vis through Luceum, this same Vis is back in the capital as violence erupts.", [0, 1, 4],
        link("Through Luceum", "timeline?event=ostius")),
      visit("res/rescue", "South Caten Prison", "Another prison", "LXVIII, LXXI–LXXII · rooftop and cells",
        "Vis first heard Lanistia’s account in East Caten Prison. Here he gets her out of her cell and leaves her by the stairs. Below, he questions Relucia on a Sapper before helping Ulciscor back up to Lanistia.", [5, 11],
        link("Two prisons", "timeline?event=rescue"), link("The deep cells", "timeline?event=winch")),
      visit("res/home", "Domus Telimus", "A family at the door", "LXXII · walk through Caten and farewell to Kadmos",
        "Vis takes the two prisoners home through back streets. Kadmos has the patrol routes through East Caten. At the door Ulciscor acknowledges a debt to the young man he adopted.", [5],
        link("After the prison", "timeline?event=domus")),
      visit("res/fire", "Caten", "A signal", "LXXX · the burning streets",
        "Vis draws Ka’s attention as he and Eidhin move through the burning capital. A man under Ka’s control answers.", [5]),
      visit("res/cascade", "Necropolis", "The last voice", last,
        "Ka’s messenger leads Vis and Eidhin from burning Caten to the Necropolis. Eidhin objects to the Cascade. When the dead begin to wake, a familiar voice addresses Vis. Eidhin’s smile suggests their friend Callidus. The greeting names only Vis.", [4, 5, 6],
        link("Who speaks?", "witnesses?item=greeting")),
    ])],
  ];
  const thread = (v, key, name, note, list) => {
    const visits = list.map(([id, place, label, locator, text, refs, scene]) =>
      visit(key + "/" + id, place, label, locator, text, refs, ...(scene ? [link("On the timeline", "timeline?event=" + scene)] : [])));
    routes[v].push(route(name, note, visits));
  };
  thread(0, "letens", "An orphan’s two wages", "The prison pays Vis to serve the Republic. The theatre pays him to fight. Ulciscor’s third offer depends on what he learnt while Vis was at the first job.", [
    ["board", "Guardroom", "A visitor interrupts", "I · Letens Prison, game with Hrolf", "Vis watches the red stones and detects a feint. He is less certain what to make of a Sextus bearing a seal from Governance in a building run by Military.", [0, 5], "feint"],
    ["nateo", "East 41", "Going below", "I · east one to east forty-one, pp. 4–11", "They pass east one before turning towards the prisoner they need. Vis knows about Nateo’s recent transfer. He also understands the question in Vetusian but waits for the appeal in Common before acting.", [4, 5], "nateo"],
    ["coin", "Guardroom", "A price for silence", "I · stairwell and return to Hrolf", "A silver coin should close the inquiry. Then Hrolf mentions the boy’s quotation from Fulguris, drawing attention back to the education Vis had tried to conceal.", [5]],
    ["bout", "Theatre", "Ellanher’s wager", "II–IV · the bouts, pp. 18–34", "The organiser has arranged the fight well in advance. She can control what an audience hears about the outcome as well as what the fighter is paid.", [0, 4], "fighter"],
    ["choice", "Orphanage", "A senator’s offer", "V–VI · adoption and departure, p. 56", "Matron Atrox runs the institution that can still call Vis back. The prison visitor now offers a place in the Telimus household on condition that Vis investigate Caeror.", [0, 3, 4], "adopt"],
    ["cross", "Academy", "Emergency landing", "VII–X · wreck and infirmary, pp. 73–86", "A torn path in the forest shows where the Transvect went. After Sedotia’s intervention Vis helps Ulciscor escape. Emissa tells him how little of their transport reached the island.", [1, 2, 4], "attack"],
  ]);
  thread(0, "ruins", "The brothers’ message", "Follow two investigations of ruins on Solivagus. The first site is close to school. The second lies west of a river the examiners forbid the contestants to cross.", [
    ["lesson", "Villa Telimus", "Practice at home", "XI–XIII · moving walls, pp. 132–137", "Running a model Labyrinth gives Vis the sensation of manipulating Will. His patron regards mastery of it as the price of getting far enough at the Academy to help him.", [0, 4], "villa"],
    ["arrival", "Transvect", "A conscious crossing", "XXV · pp. 216–220, approach over Quus", "The hills behind the villa disappear. This time Vis is awake as the machine skims the sea. The entry point on Islington’s map lies west of the Academy.", [1, 2, 4]],
    ["practice", "Academy", "The classroom course", "XXX–XXXI · pp. 264–276, Dultatis", "A student on a balcony can direct a runner who sees little beyond the next wall. Speaking Cymrian helps Vis and Eidhin work together. Dultatis treats their language as a forbidden code.", [4], "code"],
    ["maps", "Academy ruins", "The three images", "XXXIII · pp. 288–294, first excursion", "Rubble gives way to a hall where Vis compares representations of the same island. The damaged central image is still recognisable. The warning about Obiteum has a speaker.", [2, 4], "dome"],
    ["service", "Necropolis", "The family rite", "XXXVII–XXXVIII · pp. 333–338, Telimus tomb", "The family has a place to commemorate Caeror. Vis sees Lerius conduct the service, then learns that Relucia has another use for his success at school.", [0, 1, 4], "wife"],
    ["ride", "Transvect", "An unscheduled exit", "XL–XLI · pp. 345–352, journey back", "The regular approach to the Academy gives Vis a way to reach a western site without setting out on foot from the school. He has to calculate when to leave the machine.", [2, 4]],
    ["dome", "Western ruins", "The second dome", "XL–XLI · pp. 352–358, Labyrinth", "The inscription here groups Res with Luceum and Obiteum. The maze is large enough to kill a runner. Practice at the villa acquires a purpose Ulciscor had scarcely explained.", [2, 4], "trial"],
    ["pup", "Transvect", "The cliff and the cub", "XLI–XLII · pp. 361–366, stream and locator", "Vis feeds the injured alupi with a fish. At the cliff he checks the locator and risks catching the incoming machine. This pin represents the line of approach, not a scheduled stop.", [0, 2, 4], "cub"],
    ["return", "Academy", "An ordinary timetable", "After the second ruin · p. 384, classes", "The student has to resume his routine. He measures recovery from the expedition by the physical demands of the next school day.", [4]],
  ]);
  thread(0, "palace", "Indol’s invitation", "Duty to two households follows Vis to Suus. On the shore his knowledge of the coast is a danger to his cover and a means of helping Emissa.", [
    ["city", "Caten", "A festival meeting", "L–LI · Pletuna, pp. 415–429", "Vis hopes Relucia can spare him a trip to his former kingdom. The Anguis have reason to want him close to people with Military connections.", [0, 1, 4], "festival"],
    ["guests", "Suus", "The island in sight", "LII–LVII · pp. 439–443, approach", "Travelling with Indol means explaining his own childhood. He describes an Aquirian upbringing near Cartiz. The story belongs to his disguise, so Cartiz has no stop on this journey.", [0, 1, 4]],
    ["host", "Palace", "A guest’s place", "LII–LVII · p. 443, Quiscil’s welcome", "The father who greets his son on arrival is Quiscil. One of the guests knows the residence from the days when Cristoval lived there as king.", [0, 4]],
    ["sand", "Beach", "Two sets of children", "LII–LVII · p. 455, shallows", "Emissa and Indol play in the water. On the same stretch of shore Vis remembers Ysabel’s cartwheels and Cari’s elaborate castles of sand. He avoids looking east at the cliff.", [0, 4]],
    ["lagoon", "Lagoon", "A dangerous current", "LII–LVII · pp. 462–465, Emissa and the rip", "Indol mentions the private swimming place. The current carries Vis and Emissa east towards the bluffs. Afterwards he needs an explanation for having known the danger.", [4]],
    ["steward", "Palace", "A trusted adviser", "LII–LVII · pp. 469–484, passages and Fadrique", "The old passages put a Military conversation within hearing. Steward Fadrique has saved things his old master’s son believed lost. Vis can speak to someone who knew his father.", [0, 4], "home"],
    ["board", "Academy", "Back among rivals", "LIX–LX · mess, pp. 502–510", "Vis concedes an earlier game to Emissa. He remembers allowing Cari to remove stones when they played as children. Here he uses an imbalance to persuade Belli to play.", [3, 4, 6], "terms"],
  ]);
  thread(0, "contest", "The Iudicium breaks down", "Follow the team until Vis leaves the permitted ground. On his return the failure of the safety teams makes the tower and the lookout more urgent than the score.", [
    ["plateau", "Iudicium start", "The forbidden banks", "LXIII · pp. 527–531, instructions", "A plateau opens at the top of the cliff. The two rivers mark the lateral limits and getting too close to school ends the contest. Vis needs to reach a dome beyond the western boundary.", [2, 4]],
    ["trail", "Ravine", "Only one way through", "LXIV–LXVI · p. 544, safety teams", "A narrow passage beside the ravine offers a way to predict where the safety team can go. Aequa has information about Iro. The drawing places the trail between the rivers provisionally.", [2, 4]],
    ["swim", "Western river", "Breaking the rule", "LXVI · pp. 551–552, crossing", "Vis packs his things before entering the icy water. The river is a border fixed by the examiners. On the other bank his immediate aim is the western dome.", [2, 4]],
    ["gate", "Western ruins", "The real course", "LXVI–LXVIII · pp. 554–571, red dome", "A scar helps Vis recognise Diago. Inside, the runner discovers what happened to Belli. Beyond the maze he hears commands and comes away with a wound. Diago helps him escape.", [0, 2, 4], "gate"],
    ["tower", "Fortress", "The diversion", "LXIX–LXXII · pp. 584–600, tower", "Marcellus describes Emissa’s plan for drawing off the guards. The tower brings her and Vis together against an attacker. Her reaction to his wound makes her the next danger.", [2, 4], "tower"],
    ["watch", "Lookout", "No answering signal", "LXXIII · p. 601, elevated position", "Callidus chose a place with a long view north. The nearer Vis comes without seeing his friend, the more alarming the silence becomes. The location between fortress and school is approximate.", [3, 4], "loss"],
    ["choice", "Academy", "The survivor chooses", "LXXIV · infirmary, pp. 607–610 and closing passages", "Eidhin promises they will remember Callidus together. Vis chooses Governance. Synchronism returns to the chamber. In Obiteum Caeror puts a blade in Vis’s hand so that he can warn the Vis who remains in Res.", [0, 3, 4, 8], "office"],
  ]);
  thread(1, "aequa", "Aequa and the winner", "On the track, at school and on a prison roof, the award of rank repeatedly fails to tell Vis what Aequa will do for him.", [
    ["test", "Caten", "A change of venue", "XIX–XX · pp. 164–174, Placement", "Livia has just joined the group supplying Will to Vis. On the road out of the city, she names their destination. Sciacca lies away from Caten. The circus at the edge of this map stands for that separate journey.", [1, 5]],
    ["track", "Circus Sciacca", "Two chariots to a team", "XXII–XXX · pp. 190 and 233–269, race and award", "The arch confirms the location. When Decimus challenges the result of the Iudicium, Vis offers a race. His intervention against Iro helps Aequa finish first. Afterwards Advenius advances his daughter’s claim to Quintus.", [5, 10], "race"],
    ["return", "Academy", "An expedition together", "XXXIV–XXXVII · pp. 319–328, island party", "Aequa is among the friends who tease Vis about Emissa. Back on Solivagus she joins him on the expedition that brings Diago and the ruin back into his life.", [2, 4, 5], "dog"],
    ["cache", "Transvect", "A final promise", "XLII–XLIII · p. 378 and the departure", "Before the party leaves, Vis pockets the documents from Callidus’s bedpost. The alupi can accompany the party back to the capital. Their friend’s papers can travel with them too.", [2, 4, 7], "cache"],
    ["rank", "Caten", "Civil conflict", "LVII · p. 498, return after the Basilica", "A detour through another world ends in the capital. News of the confrontation with Military threatens the institutions that handed out rank at the track.", [1, 4, 5], "forum"],
    ["ambush", "South Caten Prison", "An older grievance", "LXXI · pp. 605–609, rooftop", "Aequa jokes that Eidhin will be jealous of the adventure. Decimus holds her while confronting Vis over the death of his own daughter. He tells them Iro too is dead. The rescue attempt costs Aequa her life.", [5], "aequa"],
  ]);
  thread(1, "war", "Through the burning city", "The Basilica, the prisons and the docks belong to separate phases of the fighting. Only the last voyage takes both mourners back to the dead.", [
    ["entry", "Basilica", "An unexpected entrance", "LI–LII, LV · pp. 448–451 and 479–488", "Ostius aims for the inner chamber. Passing through Luceum gives his companion a way in. The traveller is still the Vis who attended Callidus’s funeral.", [4, 5], "ostius"],
    ["forum", "Caten", "After the confrontation", "LVII · Forum, p. 498", "Vis has to think about what news will already have reached the city. Conflict with the Military leadership is about to spread into the streets.", [4, 5]],
    ["harbour", "Docks", "A city stalled", "LXV–LXVIII · view towards the docks, pp. 581–582", "The great machines have fallen silent. A view of the waterfront gives the reader a measure of the damage before the attempt on the prison. This is a sighting from the city.", [5], "council"],
    ["cells", "South Caten Prison", "Back upstairs", "LXXII · pp. 626–628, stairs and guardroom", "The Sapper has left Ulciscor barely able to walk. Vis cedes to Lanistia again so she can help. Both guards turn away as agreed. Lanistia kills them and Vis takes a Will key to open the outer door.", [5, 11, 14], "rescue"],
    ["door", "Domus Telimus", "A plan for East Caten", "LXXII · Kadmos’s tea and the stone medallion", "The coming attack should draw patrols away from East Caten. Vis leaves Kadmos to guide the others. Outside with Diago, he crushes the medallion Ostius gave him before making for the docks.", [5], "domus"],
    ["mask", "Caten", "The man in the mask", "LXXVII and LXXX · pp. 674 and 695", "Supports from his legs can become an arm when he wears the mask. In smoke and darkness Vis wants word to spread that Carnifex has taken a side.", [5], "city"],
    ["guide", "Alta Semita", "An answer to the signal", "LXXX · p. 701, the silent guide", "The exchange with Ka has ended. The man who spoke for him still knows a route clear of patrols and blockades. Vis and Eidhin follow without further answers.", [5], "proxy"],
    ["ship", "Docks", "An empty bireme", "LXXX · p. 701, departure", "They board a ship with no one else aboard to explain its movement. The long interval before turning towards shore makes a short walk across town an inadequate picture of the return.", [1, 5]],
    ["crypt", "Necropolis", "A chain of cessions", "LXXX · pp. 704–707, awakening", "The first three restored people will give Will and use what remains to awaken others. Once his family have called him Diago, Vis hears a different voice use his adopted name.", [5, 6, 10], "cascade"],
  ]);
  thread(1, "siamun", "Siamun in Obiteum", "The pyramid is visible long before it is accessible. Follow the successive attempts to enter, first with a Gleaner, then as a performer and finally with Kiya’s help.", [
    ["glass", "Seawall", "A view through red glass", "I · threshold, crater and ridge", "The calm inside the white pillars and the swell beyond them identify Solivagus. The island’s streams and woods have vanished. The Suus that Vis recognises is an image on the sphere.", [2, 8], "wall"],
    ["crypt", "Qabr", "Cells in the rock", "IV–VI · pp. 34–47, the crevasse", "Crypts run out of sight. Caeror restores Djedef, then doubts his freedom of action. Outside, a pyramid across the dunes gives Vis a first view towards Duat.", [5], "djedef"],
    ["entry", "Duat", "Among the arrivals", "XXI, XXV · pp. 182–187 and 221–224", "By directing a Gleaner to pierce him, Vis can arrive alongside the people it carries away. He frees Ahmose, who can navigate passages the newcomer has never seen.", [4, 5], "ahmose"],
    ["dance", "Temple of Ka", "A ceremonial opening", "XL–XLI, XLVI, L · pp. 359–369 and 408–411", "Netiqret explains how the Nomarch coordinates the dead. Rehearsal gives the intruder a part in a ceremony. A child he has scarcely heard speak can judge his dancing.", [4, 5], "temple"],
    ["loss", "Duat", "Under the city", "LIII, LVI, LXI · pp. 458–465 and 529–534", "A warning spreads beneath the temple. Ahmose is lost during the escape. By the running water Netiqret identifies Kiya as her daughter.", [4, 5], "daughter"],
    ["well", "Qabr", "Under the garden", "LXIX–LXX · pp. 595–604, well and chamber", "A descent beneath the failing garden reveals the cost of purification. The crook and flail that once marked a door appear as usable weapons inside a golden room.", [4, 5], "crook"],
    ["bridge", "Duat", "The bridge", "LXXIII · pp. 635–637, Neter-khertet", "Three Overseers await him at the bridge. A single cut cannot bring down a structure secured on both banks. As he attacks the stone, Gleaners rise from the temple.", [5], "bridge"],
    ["child", "Temple of Ka", "An opening for Siamun", "LXXVI · pp. 666–667, Kiya’s answer", "Netiqret asks how long the Nomarch could be distracted. Kiya speaks privately to her mother before collapsing. This time someone inside the network has made a way through.", [5], "kiya"],
    ["table", "Pyramid", "Behind the scarab door", "LXXVIII · pp. 680–683, table and knife", "Behind the unusually still door Siamun finds a sleeping man he takes for Ka. As Gleaners break in he drives the knife into the man’s heart. He cannot see the consequences elsewhere.", [5], "blow"],
  ]);
  thread(1, "deaglan", "Deaglán in Luceum", "The stranger’s first language lessons come from children. At the end he hears a prisoner speak a language he brought with him from Res.", [
    ["boat", "Bhailcnoc", "A name on the water", "II, VII–VIII · pp. 19 and 55–66, arrival and flight", "The men on the boat repeat a word that may be a destination. Cian later helps the stranger escape. Vis is still learning which gestures to trust.", [5, 10], "cian"],
    ["family", "Farm", "A borrowed name", "XIII · pp. 104–109, Gráinne’s household", "The family settle on Deaglán. The new arrival discovers they are giving him more than they keep for themselves. Care of the children offers a way to contribute.", [5, 9], "farm"],
    ["oath", "Caer Áras", "A king’s judgement", "XVII, XXIV · pp. 137–143 and 207–212", "Lir takes the visitor from the farm to face judgement. The oath gives Rónán grounds to claim the decision for himself. It changes where Vis must go next.", [5, 9], "oath"],
    ["lake", "Loch Traenala", "Weapons practice", "XXVII, XXXV, XXXVIII, LIV · pp. 313–317 and 340", "The still lake gives the morning a deceptive calm. Tara’s abrupt reversal during practice catches Conor off balance. Her choice of Vis for a warband conflicts with Lir’s demand.", [4, 5, 9], "traenala"],
    ["house", "Farm", "An apparent loss", "LVIII–LX · pp. 507–515, road to the trial", "The burned farm makes Vis fear for those who took him in. A second reversal on the road brings him face to face with Cristoval, the father he believed dead.", [4, 5], "father"],
    ["city", "Fornax", "A city out of water", "LXII–LXIV · pp. 538–558, Columnae", "Lir brings up a city for the trial. Its wet streets are empty. The Columnae expose the visitor’s Synchronism and he barely clears the archway as the city sinks.", [4, 5], "fornax"],
    ["siege", "Caer Áras", "A challenge at the wall", "LXXIV · pp. 641–647, siege and duel", "There is little food left inside. Tara fights outside the walls. When Gallchobhar gets the better of her he makes the watching king answer for his daughter.", [5], "siege"],
    ["gift", "Lake Áras", "On the lake floor", "LXXV · pp. 651–654, lake floor and shore", "Gallchobhar sends the wounded captive into the lake. Cristoval frees his son’s bound hand and moves the medallion from his own arm to Deaglán’s neck. The silver arm that dragged Deaglán down moves at his command as he walks ashore.", [5, 12], "lake"],
    ["wake", "Caer Áras", "An invitation", "LXXIX · pp. 686–689, after the siege", "Deaglán wakes to find the fighting over. Gráinne and her family invite him back to rebuild the farm. He stays in the caer but shares a meal with them before they go.", [5, 9], "survivors"],
    ["pyre", "Lake Áras", "A king’s funeral", "LXXIX · p. 690, dusk procession", "Tara has told the people of Caer Áras that the stranger was a king. They sing as his son helps carry him to the shore. Deaglán lights the pyre beside the water where Cristoval saved him.", [5], "cairns"],
    ["burial", "Cairns", "Two fathers", "LXXIX · pp. 691–692, torchlit grove", "The bearers follow the shore and walk through the trees to a grove. Tara chose the three whorls above Cristoval’s burial place. Her own father’s cairn stands nearby.", [5], "cairns"],
    ["hut", "Caer Áras", "The old hut", "LXXIX · pp. 692–694, Ruarc’s torc", "In the hut where he was once a prisoner, Deaglán hears Ruarc give his old name, Caeror. Ruarc blames a counterpart of Deaglán for a mistake. Deaglán crushes the offered torc but agrees to wait for an explanation before revealing his identity.", [5, 13], "ruarc"],
  ]);
  const bend = (from, to, ...via) => ({ from, to, via, directed: true });
  passages.push(
    bend("Guardroom", "East 41", [117, 637], [124, 670]), bend("East 41", "Guardroom", [118, 677], [100, 662]),
    cut("Guardroom", "Theatre", "II begins the next employment. No street itinerary connects the two jobs."),
    cut("Theatre", "Orphanage", "The theatre’s treatment of the fighter precedes the offer at the orphanage."),
    cut("Orphanage", "Academy", "A damaged Transvect takes Vis out of the Letens inset. The attack is outside both views."),
    bend("Villa Telimus", "Transvect", [235, 275], [314, 367], [401, 453], [523, 489], [768, 511], [799, 644]),
    { from: "Transvect", to: "Academy", via: [[927, 763], [950, 763], [982, 776]] },
    bend("Academy", "Academy ruins", [951, 755], [939, 715], [1004, 679]),
    cut("Academy ruins", "Necropolis", "The school term continues before the family visit."),
    bend("Necropolis", "Transvect", [690, 204], [802, 394], [773, 524], [812, 645]),
    { from: "Transvect", to: "Western ruins", via: [[852, 714], [864, 626], [843, 510], [859, 465]] },
    cut("Caten", "Suus", "Suus lies far to the northeast on the Republic map. Its shore appears at a separate scale below."),
    bend("Suus", "Palace", [126, 820], [137, 857]), bend("Palace", "Beach", [218, 855], [228, 833]),
    bend("Beach", "Lagoon", [307, 822], [321, 846]), cut("Lagoon", "Palace", "The offshore drift intervenes before Vis is again inside the palace."),
    cut("Palace", "Academy", "Return from the Suus inset to the island school before the match."),
    bend("Iudicium start", "Ravine", [1026, 276], [1042, 307], [1111, 345]),
    bend("Ravine", "Western river", [1103, 362], [1042, 351], [1006, 363]),
    bend("Western river", "Western ruins", [927, 390], [910, 409]),
    cut("Western ruins", "Fortress", "The regrouping with Aequa and the search for the other students intervene before the tower."),
    bend("Fortress", "Lookout", [1060, 495], [1049, 532]), bend("Lookout", "Academy", [1033, 615], [1020, 683], [963, 737]),
    cut("Caten", "Circus Sciacca", "XX · p. 173. The travellers leave Caten. The circus at the margin is a separate destination with no fixed bearing here."),
    cut("Circus Sciacca", "Academy", "After Placement a later expedition takes the group to school."),
    bend("Transvect", "Caten", [815, 684], [766, 536], [612, 483], [425, 461], [308, 413]),
    bend("Basilica", "Caten", [282, 212], [257, 258], [277, 311]),
    bend("Caten", "Docks", [276, 376], [340, 399]), cut("Docks", "South Caten Prison", "The view of the docks precedes the move to the roof."),
    bend("Caten", "Alta Semita", [218, 357], [161, 376]), bend("Alta Semita", "Docks", [132, 405], [240, 407], [330, 425]),
    bend("Docks", "Necropolis", [430, 481], [559, 451], [686, 392], [790, 330], [812, 266], [738, 206], [690, 206]),
    cut("Seawall", "Qabr", "The Seawall is a landmark seen from the sphere. The Channel takes the travellers to Qabr."),
    { from: "Qabr", to: "Duat", via: [[559, 648], [567, 619]] },
    bend("Duat", "Temple of Ka", [624, 651], [661, 657]),
    cut("Temple of Ka", "Duat", "The escape runs beneath the complex through Infernis."),
    bend("Temple of Ka", "Pyramid", [710, 642], [733, 638]),
    cut("Bhailcnoc", "Farm", "The pursuit after the boat journey comes before the stay with Gráinne."),
    bend("Farm", "Caer Áras", [529, 839], [561, 836]), bend("Caer Áras", "Loch Traenala", [596, 849], [618, 850]),
    cut("Loch Traenala", "Farm", "The visit to the farm interrupts the expedition to Fornax."),
    cut("Farm", "Fornax", "The city is submerged until Lir intervenes. The intervening meeting with Cristoval takes place on the way."),
    cut("Fornax", "Caer Áras", "The escape from the trial precedes the siege."),
    { from: "Caer Áras", to: "Lake Áras", via: [[614, 829], [684, 848], [718, 859]] },
    bend("Lake Áras", "Cairns", [768, 834], [769, 804]),
    cut("Cairns", "Caer Áras", "After the visit to the two cairns LXXIX returns to the hut where Ruarc is held.")
  );
  return { ...read("", "From the Academy to the crypt",
    "Caten and the enlarged island of Solivagus face one another across the Sea of Quus. The two large rivers on the island mark limits of the contest. Buildings, streets and tracks give approximate positions. The Circus at the western margin stands for a trip out of Caten. Read the four lower panels separately in journey order. Each gathers scenes at a different scale. At the pyre and again after the war reaches the city, watch for the same two friends.",
    { chart: "land", climate: "none", compass: [1234, 110], cartouche: [200, 40] }, routes),
    anchors, places, land, passages, scene };
}
write(land());

// Horizontal order follows the telling. At the close of volume I two
// awakenings introduce the upper and lower tracks. A detour with Ostius
// still belongs to the middle traveller, even when he visits Luceum.
function timeline() {
  const { sources, byBook, read, cite } = series([[prison, first, glossary, print, wagerText, signal, scraps, blade],
    [ridge, funeral, second, recap, close, cache, households, guide, ...rescueSources]], [
    caveats[0] + " Pages follow the US hardcover. The two awakenings revisit the Gate after the choice in the infirmary.",
    caveats[1] + " " + secondCheck + " The effect of the blow in the pyramid remains open.",
  ]);
  const tracks = [
    ["obiteum", "Obiteum", "Siamun", "#714172"],
    ["res", "Res", "Vis · Catenicus", red],
    ["luceum", "Luceum", "Deaglán", teal],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], links = [], eras = [], segments = [], routes = [];
  // An event indexes the sheet bibliography. A route visit indexes just
  // its own novel, even when the same event appears on several paths.
  function reading(v, key, name, note, chosen) {
    const visits = chosen.map(e => ({
      id: key + "/" + e.id, place: e.name, label: tracks.find(t => t.id === e.track).label + " · " + e.name,
      locator: e.locator, note: e.note, refs: e.refs.map(i => byBook[v].indexOf(sources[i])),
    }));
    return { name, note, visits, stops: visits.map(s => s.place), refs: unique(visits.flatMap(s => s.refs)) };
  }
  function novel(id, label, name, note, scenes) {
    const v = eras.length, t0 = events.length, t1 = t0 + scenes.length;
    segments.push({ id, t0, t1, mode: "linear", weight: v ? 62 : 38, breakAfter: !v });
    eras.push({ id, label, dates: titles[v], segment: id, t0, t1 });
    for (const [key, track, title, date, urls, detail, kind = "milestone"] of scenes) {
      const readingOrder = events.length + 1;
      events.push({ id: key, track, name: title, date: date.split(" · ")[0].replace("Closing passages", "Coda").replace("After the ruin", "After XLI"), kind, readingOrder, t: readingOrder - .5,
        era: id, segment: id, major: true, books: [titles[v]], ...cite(urls, titles[v] + " · " + date, detail) });
    }
    routes.push([reading(v, id, name, note, events.slice(t0))]);
  }
  novel("school", "I · One past", "Vis and Callidus", "Read the promises in the order they are made. Only after the recess does the class list change.", [
    ["feint", "res", "Hrolf’s feint", "I · Letens", [prison], "Vis spots the ruse in Hrolf’s red formation. A visitor interrupts this first game of Foundation."],
    ["nateo", "res", "East forty-one", "I · Nateo’s cell, pp. 4–11", [prison, print], "A request to check the prison register gets Hospius past Hrolf. Vis conceals his understanding of Vetusian as the questioning turns to a gate and to Luceum."],
    ["fighter", "res", "A second wage", "II–IV · Ellanher’s bouts, p. 23", [print, glossary], "At the theatre Vis trades on his ability to survive a bout. The guards at the prison and the spectators here have very different measures of the orphan’s value."],
    ["adopt", "res", "A new name", "V–VI · orphanage and departure, p. 56", [glossary, first, print], "Ulciscor can now present Vis Telimus as a member of the family. The bargain behind the name requires Vis to find out how Caeror died at school."],
    ["attack", "res", "Sedotia", "VII–VIII · Transvect, pp. 79–81", [print, first], "After the attack Sedotia appeals to the loss of his family on Suus. His new name has hidden nothing from this stranger, who wants him to work for the Anguis."],
    ["sickbay", "res", "Before term", "IX–X · infirmary, pp. 86–91", [print], "Vis wakes on the island. Emissa supplies names for herself and Indol. The friends he will meet as classmates already know him as a survivor."],
    ["villa", "res", "Instruction", "XI–XIII · Villa Telimus, pp. 106–137", [print, glossary], "The household introduces a second kind of contest. Lanistia trains his body while the moving walls at the villa prepare him to use Will in the Academy’s Labyrinth."],
    ["sedotia", "res", "Below the Arena", "XIX–XX · sewers, pp. 167–173", [print], "Sedotia leads Vis out of the crowd and into the muck beneath the spectacle. She wants him as close as possible to the top of the graduating class."],
    ["teacher", "res", "Melior", "XX–XXI · naumachia, pp. 182–195", [glossary, print], "The leader before him knows him as Diago. Recognising his former tutor Estevan changes the meaning of a death for which the crowd gives Vis the credit.", "revelation"],
    ["cipher", "res", "A cipher", "XXII · after the Arena, pp. 198–200", [print], "Ulciscor describes the game of spies he played with his brother. The decoded message brings the word Luceum back into the story, beside Obiteum."],
    ["stables", "res", "Stable duty", "XXV–XXVIII · tables and stables, pp. 226–230", [glossary, first, print], "Vis should keep his head down in Seven. He takes Callidus’s side against Eidhin instead. His punishment gives him time in Emissa’s company."],
    ["code", "res", "Cymrian", "XXX–XXXI · teaching maze, pp. 264–276 and 404", [print], "A shared language turns Eidhin into an ally. The issue for Dultatis is whether their way of communicating counts as a prohibited code."],
    ["dome", "res", "The warning", "XXXIII · first ruin, pp. 292–293", [print], "Vis can read the message by the images on the wall. Then he sees lips moving. Another voice in the dome knows the warning against opening the Gate.", "discovery"],
    ["wife", "res", "Relucia", "XXXVII–XXXVIII · commemoration, pp. 333–338", [print, glossary], "Lerius conducts the rite and Lanistia lays a garland. Ulciscor’s wife takes Vis aside. The adopted son recognises her as the agent who approached him on the Transvect.", "revelation"],
    ["trial", "res", "A second ruin", "XL–XLI · inscriptions, pp. 352–358", [print], "Here Res stands alongside the two other names. The warning about who may remain after Synchronism raises the stakes of a course Vis had trained to run at school."],
    ["cub", "res", "A namesake", "After the ruin · stream, pp. 361–362", [glossary, print], "The wounded cub brings Cari’s pup back to mind. A fish from the stream can feed the creature. The name Vis gives the alupi once belonged to him."],
    ["festival", "res", "Pletuna", "L–LI · festival and ship, pp. 423–429", [print, first], "An encounter with Relucia during the festival gives the invitation to Suus a political purpose. Vis has someone to watch while visiting his former home."],
    ["home", "res", "A guest on Suus", "LII–LVII · beach and palace, pp. 443–484", [print, glossary], "Indol meets his father. Vis can only remember his. From the palace passages he overhears political dealings. Fadrique shows him what remains of the old household."],
    ["emissa", "res", "Vis concedes", "LX · mess, pp. 502–504", [print], "The first game with Emissa is bait. Vis gives up a game he expects to lose, then sets up the stones again where Belli can see him."],
    ["terms", "res", "Two offers", wager, [first, wagerText], "Two Praeceptors hear Vis risk a Governance pledge against Belli’s seat in Three. Vis quietly offers Belli a draw if she returns Callidus’s papers."],
    ["recess", "res", "Papers back", "LX · recess, alternate edition p. 561", [first, signal], "Belli returns after ten minutes. Callidus follows, meets Vis’s eyes, signals success and goes back upstairs. Vis takes time over a plate of food so that Callidus can hide the papers."],
    ["win", "res", "Belli yields", "LX · resumed play, p. 510 and alternate edition p. 562", [print, scraps], "Vis breaks his private promise. When Belli threatens a search, Callidus shows her burnt scraps. Belli concedes and Vis takes her place in Three. The next visit to Seven shows what survived."],
    ["records", "res", "Seven’s dorm", "LXI–LXII · papers, pp. 517–518", [print], "When their practice ends, Callidus leads Vis up to the empty dormitory. This time Vis can read the documents for himself. They record deaths at the Academy."],
    ["team", "res", "The team", "LXII–LXIV · Iudicium, pp. 524–538", [first, print], "Callidus and Aequa support Vis in the test. Belli’s invitation tempts one of them away, but Callidus refuses to go without Vis."],
    ["gate", "res", "The Gate", "LXVI–LXVIII · Labyrinth, pp. 558–566", [first, print], "Vis finds Belli dead during his attempt on the real maze. Warnings and a wound follow his passage. Only the closing scenes disclose what happened on the other side.", "divergence"],
    ["wolf", "res", "Diago returns", "LXVIII · escape, pp. 568–571", [print], "The alupi cuts through the attackers. Once clear of the passage, Vis has time to notice the animal’s breathing and his own wound."],
    ["tower", "res", "The dagger", "LXIX–LXXII · tower, pp. 587–600", [print, first], "A diversion brings Vis to the tower. Emissa helps him against an attacker, then throws her dagger at Vis when she sees what has happened to his arm."],
    ["loss", "res", "Callidus dies", "LXXIII–LXXIV · lookout and infirmary, pp. 601–608", [first, print], "The friend with a view to the north fails to signal. Vis survives, losing an arm. In the infirmary Eidhin offers to remember Callidus with him.", "death"],
    ["office", "res", "Governance", "LXXIV · the Censor’s office, p. 610", [print], "Veridius urges a choice that would keep Vis close to Religion. Vis remembers how Callidus spoke of his father and chooses to work in Governance."],
    ["toll", "luceum", "A toll", "Closing passages · Luceum, pp. 616–617", [print, first], "At a version of the chamber that demands payment, Vis sees two circles at shoulder width. The man he meets speaks Vetusian and predicts another arrival.", "divergence"],
    ["return", "obiteum", "Caeror lives", "Closing passages · Synchronism, Obiteum, alternate edition p. 684", [first, blade], "Caeror asks after Ulciscor but interrupts himself. The connection between the three versions is fading. To get a warning to the Vis still in the Gate in Res, he puts a knife into this Vis’s hand.", "revelation"],
  ]);
  novel("worlds", "II · Three lives", "The three versions", "Read in chapter order. Each new name belongs to one continuation of Vis’s life.", [
    ["wall", "obiteum", "The Seawall", "I · red glass", [ridge], "Vis recognises Solivagus by the way the white pillars tame the waves. The forests and rivers he remembers have disappeared. Caeror says two other versions of Vis exist.", "discovery"],
    ["cian", "luceum", "Cian helps", "II · the boat, p. 19", [second, guide], "Vis hears the men in the boat repeat the name Bhailcnoc. Cian wins a delay for the one-armed stranger and promises to help him escape."],
    ["pyre", "res", "Symbolic pyre", "III · funeral, pp. 23–25", [funeral, second], "Vis and Eidhin hear Ericius speak. Callidus already lies in the family crypt. Vis has been refused one last sight of his friend."],
    ["father-papers", "res", "The threat", "III · private interview, pp. 29–30", [second], "Vis tells Ericius why his son showed the documents to Belli. She threatened to give them to her own father unless Callidus dropped into Seven."],
    ["djedef", "obiteum", "Djedef restored", "IV–VI · Qabr and dunes, pp. 34–47", [second, guide], "A dead man can answer questions after Caeror restores him. Suspicion that he is acting under orders prompts Caeror to kill him in the desert."],
    ["flight", "luceum", "A pursuit", "VII–VIII · the warband, pp. 61–69", [second, recap], "After escaping Bhailcnoc the fugitives reach a settlement where a warband catches them. Cian is killed. Vis helps a mother and her children get away."],
    ["chains", "res", "Chains", "IX–X · Aurora Columnae, pp. 81–85", [second], "Lanistia comes through the guards with a knife and repeats an instruction Vis heard in the ruin. Her training makes him painfully aware of what she can do."],
    ["tash", "obiteum", "Tash", "XI–XII · Qabr, pp. 90–102", [second, recap], "Experiments in directing an iunctus bring Vis into contact with another person’s terror. A heavy door bearing the crook and flail remains closed to him."],
    ["farm", "luceum", "Farm work", "XIII · Gráinne’s home, pp. 104–109", [second, households], "A family gives its guest the largest portions and a local name. He can stay with the children while Gráinne works outside with her father."],
    ["lanistia", "res", "East Caten Prison", "XIV–XV · visit, pp. 111–120", [second, recap], "With Relucia as Military observer, Vis secures an interview with the woman who tried to kill him. Lanistia describes an outside compulsion."],
    ["lir", "luceum", "Lir intervenes", "XVII · at the farm, pp. 137–143", [second, households], "The peace in which Deaglán has begun to learn a language ends with the arrival of men who can take him to Caer Áras for judgement."],
    ["livia", "res", "Livia cedes", "XIX–XX · the line, pp. 164–167", [second], "The Censor defends his daughter’s place in the group. Vis feels the power that comes with receiving Will. The dead boy’s sister has to supply part of it."],
    ["duat", "obiteum", "A Gleaner", "XXI · departure and delivery, pp. 182–187", [second], "A Gleaner can carry a wounded body past barriers Vis cannot breach on foot. He devises a way to direct its blade while relying on a vitaerium for survival."],
    ["oath", "luceum", "An oath", "XXIV · court, pp. 207–212", [second], "Rónán treats the newcomer’s oath as a reason to overrule a druid’s objection. The hall reacts in surprise when the king names the training lake."],
    ["ahmose", "obiteum", "Ahmose", "XXI and XXV · the pyramid and its approaches, pp. 221–224", [second, recap], "Vis frees Ahmose and the two must get clear of the Gleaners. A companion able to interpret the city is worth more than an easy chance of escape."],
    ["challenge", "res", "Decimus", "XXVI · a public challenge, pp. 233–236", [second], "Decimus wants the rankings before the Iudicium to stand. Vis counters with a race. Ericius questions the wisdom of sending inexperienced young people into a chariot race."],
    ["duel", "luceum", "A halt", "XXVII · Gallchobhar, pp. 241–243", [second], "The king’s voice is enough to interrupt the struggle with Gallchobhar. A journey to Loch Traenala now lies ahead."],
    ["race", "res", "The race", "XXVIII–XXX · Circus Sciacca, pp. 254–269", [second, guide], "Vis interferes with Iro’s Will on a track where one collision could take out two teams. The senators award Quintus to Aequa. Her father has pressed her claim."],
    ["name", "obiteum", "A failed check", "XXXI–XXXII · stairs and records, pp. 274–290", [second, recap], "Ahmose guides the newcomer through a city that distinguishes easterners from westerners. Netiqret tests his account. No supporting record comes back for Siamun."],
    ["grave", "res", "Belli’s grave", "XXXIII · Necropolis, pp. 295–308", [second, recap], "From Belli’s grave Emissa leads Vis to a hidden chamber. A dead prisoner says Callidus claimed to be Catenicus to protect Vis.", "revelation"],
    ["traenala", "luceum", "Training", "XXXV · Loch Traenala, pp. 313–317", [second], "On mornings by the lake the warriors learn to judge one another’s movements. Tara reverses a strike and sends Conor sliding across the grass."],
    ["dog", "res", "Diago leads", "XXXVI–XXXVII · Solivagus, pp. 319–328", [second, recap], "Vis and Aequa follow the alupi to a ruin. The animal that helped Vis escape the maze now brings him back into contact with preserved bodies."],
    ["band", "luceum", "Warbands", "XXXVIII · the lake, p. 340", [second], "The school is training people to act as a unit in battle. Vis questions his own desire to fight for a king he scarcely knows."],
    ["marcus", "res", "A narrow interval", "XXXIX · Veridius, pp. 350–351", [second], "Veridius explains the brief interval in which a body can be retrieved from the Labyrinth defences. The accounts of Lanistia and Belli expose the cost of delay."],
    ["nomarch", "obiteum", "The Nomarch", "XL–XLI · overlooking the pyramid, pp. 355–369", [second], "The barrier guards a whole complex. Netiqret explains the collective control exercised by groups of iunctii. A failed experiment could teach the defenders how to close a weakness."],
    ["cache", "res", "The bedpost", "XLII · school dormitory, p. 378", [cache], "Vis unscrews the top of the post by the bed where Callidus slept. His identification of the papers inside connects this recovery to the blackmail before the match.", "discovery"],
    ["rehearsal", "obiteum", "A verdict", "XLVI · rehearsals, pp. 408–411", [second], "Kiya disapproves of the dancing. A conversation with her surprises Vis even more. The others have been told to avoid speaking to the child."],
    ["temple", "obiteum", "The dance", "L · Temple of Ka", [second, recap], "The rehearsals have a practical purpose. A ceremony lets Siamun pass guards who would otherwise turn him away from the heart of the city."],
    ["ostius", "res", "With Ostius", "LI–LII · through Luceum, pp. 448–451", [second, recap], "Ostius uses Luceum to get the Vis from Res inside the Basilica. In this world another Vis has sworn an oath to Rónán and trained beside Tara.", "jump"],
    ["alarm", "obiteum", "An alarm", "LIII · obsidian stairs, pp. 458–465", [second], "A rush of images overwhelms Siamun. A chorus keeps announcing the breach even as he orders it to forget. Reaching the Nomarch has given him limited control."],
    ["selection", "luceum", "Two claims", "LIV · the warband and the trial", [second, recap], "Tara chooses Deaglán for her warband. Lir’s demand for a trial at Fornax now conflicts with the service for which the school has trained him."],
    ["basilica", "res", "The Basilica", "LV · Exesius and Ostius, pp. 479–488", [second, recap], "The chamber brings back a game the prince played with his sister in their palace. Violence interrupts the confrontation with Military. Diago emerges bloodied."],
    ["escape", "obiteum", "Separation", "LVI · Infernis", [second, recap], "The escape from Duat costs Siamun the companion he freed on his first approach. Ahmose’s loss leaves him with Netiqret and the child."],
    ["forum", "res", "Back in Caten", "LVII · Forum, p. 498", [second, recap], "News from the Basilica will travel quickly. Vis returns to the capital as accusations against Military spill into open conflict."],
    ["father", "luceum", "Cristoval", "LVIII–LX · road to Fornax, pp. 507–515", [second, recap], "The burned farm leads Vis to fear a second loss of family. On meeting his restored father he asks how the encounter is possible after Fadrique’s report of a hanging."],
    ["daughter", "obiteum", "A daughter", "LXI · running water, pp. 529–533", [second], "A pause in the escape gives Netiqret room to acknowledge Kiya as her daughter. The effort to remove a child from the reach of the Nomarch has been personal all along.", "revelation"],
    ["fornax", "luceum", "Fornax rises", "LXII–LXIV · the flooded city, pp. 538–558", [second, recap], "Lir raises the city for a trial. The Columnae respond to Synchronism. Deaglán uses Adoption to survive the statues and gets through the arch as the stone begins to sink."],
    ["baine", "res", "Baine", "LXV–LXVI · the twins, pp. 569–573", [second], "Baine wants his son out of the path of the coming attack. Vis learns that Eidhin had a twin. His father tells Vis what became of Cathair."],
    ["council", "res", "At the docks", "LXVIII · council, pp. 581–588", [second], "The machines stand idle and smoke hangs over Praedium. Livia is with her father when the council gathers. News of the coming attack leaves little time to act."],
    ["water", "obiteum", "The well", "LXIX · Qabr, garden and well", [second, recap], "The garden is dying. The purification beneath the well depends on the ruined bodies of Gleaners. The means to keep a settlement alive carries a cost concealed from its surface."],
    ["crook", "obiteum", "Crook and flail", "LXX · golden chamber, pp. 602–604", [second], "What had been a symbol on a sealed door becomes a pair of objects Siamun can take in his hands. He tests the flail against stone and sees how little resistance it offers."],
    ["aequa", "res", "The rooftop", "LXXI · South Caten Prison, pp. 605–609", [second], "Decimus holds Aequa while he recalls his daughter’s death at the Arena. Iro, he says, died three days ago. Aequa dies in the ambush. The rescue now depends on a badly injured Vis.", "death"],
    ["stairs", "res", "Lanistia waits", "LXXII · South Caten Prison, first level and the news on the stairs, pp. 622–623", [second], "Vis reaches Lanistia first. His Will helps her walk but brings back the voice. On the stairs she relinquishes it. When Vis says Caeror may still live, she refuses to hide that possibility from his brother."],
    ["winch", "res", "The winch", "LXXII · lower cells, pp. 623–626", [second, winch], "Searching for Ulciscor, Vis finds Relucia. He lifts her off the Sapper to question her about the Anguis. He releases the winch and leaves her behind. The account resumes as Vis helps Ulciscor upstairs."],
    ["rescue", "res", "South Caten Prison", "LXXII · stairs and guardroom, pp. 626–628", [second, winch, keyAtDoor], "Vis helps Ulciscor upstairs past his wife’s alcove and cedes to Lanistia again. The guards turn their backs as agreed. Lanistia kills both. Vis takes a key and opens the door."],
    ["domus", "res", "Home to Kadmos", "LXXII · walk to Domus Telimus and departure", [second], "Vis denies seeing Relucia. He brings Ulciscor and Lanistia to Kadmos. Leaving the house with Diago, Vis destroys Ostius’s stone medallion. His next destination is the docks."],
    ["bridge", "obiteum", "Back to Duat", "LXXIII · the crossing, p. 637", [second, recap], "Siamun uses the crook to break up the ground as he moves. He returns to the city with weapons taken from the place where he first learnt how it was governed."],
    ["siege", "luceum", "Tara’s duel", "LXXIV · siege, pp. 641–648", [second], "Tara cuts Deaglán free. Gallchobhar intercepts them and outlasts her in the duel. Rónán must decide what he will surrender for his daughter."],
    ["lake", "luceum", "A father’s gift", "LXXV · Lake Áras, pp. 651–652", [second, medallion], "Gallchobhar kills Rónán and kicks Deaglán into the lake. Cristoval tears away the rope and fastens his own medallion around his son’s neck. He stops Deaglán from taking it off."],
    ["silver", "luceum", "Silverhand", "LXXV · lake floor and shore, pp. 653–654, then Lir’s staff and the duel", [second, medallion], "The medallion sustains Deaglán underwater. He realises he has imbued the silver arm when it moves without the straps. On shore he takes up Lir’s staff and challenges Gallchobhar. The rival’s blade breaks against the arm."],
    ["kiya", "obiteum", "Kiya decides", "LXXVI · the request, pp. 666–667", [second], "At her mother’s request Kiya connects to the Nomarch to divert attention from Siamun. She whispers to Netiqret, who catches her before she hits the floor."],
    ["city", "res", "A city divided", "LXXVII · in the armour, p. 674", [second, guide], "The mask settles into place. Vis forms an arm from the supports of his legs as he admits that he let others use him. The figure in the armour will take the name Carnifex into the streets."],
    ["blow", "obiteum", "The sleeper", "LXXVIII · pyramid, pp. 680–683", [second], "Beyond the scarab door Siamun finds a body and traces of Will. As the Gleaners break through the door he drives a knife into the man’s heart. Neither the identification as Ka nor its effect elsewhere is certain."],
    ["survivors", "luceum", "The family lives", "LXXIX · Caer Áras, pp. 686–689", [second, households], "Tara and the warriors greet Deaglán. Gráinne, the children and Onchú are there too. What he saw at the farm was insufficient to tell him who had died.", "revelation"],
    ["cairns", "luceum", "Burial", "LXXIX · procession, pyre and grove, pp. 690–692", [second], "Deaglán lights his father’s pyre at the lakeside. Tara has chosen a triskeles for the entrance to Cristoval’s cairn. Nearby, she stops at the stone that seals her own father’s resting place."],
    ["ruarc", "luceum", "Ruarc’s warning", "LXXIX · the prisoner, the torc and the door, pp. 692–694", [second, confession], "Ruarc calls himself Caeror in Common. He blames an unnamed counterpart of Vis for a mistake. Deaglán crushes the offered torc but agrees to keep his identity from the draoi until he has heard Ruarc out.", "revelation"],
    ["proxy", "res", "Ka’s guide", "LXXX · Alta Semita to the docks, pp. 695–701", [second], "A man speaks for Ka amid the smoke. Once he stops conversing he still takes Vis and Eidhin around patrols and onto an empty bireme."],
    ["cascade", "res", "The Cascade", "LXXX · Necropolis, pp. 704–707", [second, guide], "Three iunctii will cede and use their remaining Will to wake others. Vis begins the process despite Eidhin’s objections. His mother and sister recognise him."],
    ["greeting", "res", "A voice", last, [close, second], "Eidhin smiles past Vis for the first time since the Iudicium. Before Vis can turn a familiar voice addresses him. The only name in the words is his own.", "revelation"],
  ]);
  const select = id => events.find(e => e.id === id);
  function strand(v, key, name, note, keys) {
    routes[v].push(reading(v, key, name, note, keys.split(" ").map(select)));
  }
  strand(0, "inquiry", "The Telimus investigation", "Follow the secret language of the brothers from a question in the prison to Caeror himself beyond the maze.", "nateo adopt cipher dome wife trial gate return");
  strand(0, "three", "A seat in Three", "Which rules are left to the teachers and which promises are known only to the players?", "feint stables code emissa terms recess win records team loss office");
  strand(0, "anguis", "The Anguis and the heir", "Sedotia can speak to the prince under either of his names. Follow her changes of role into the old palace.", "adopt attack sedotia teacher wife festival home");
  strand(1, "censor", "The Censor’s household", "From the funeral to the last voice, follow what the dead son leaves to his family and to the winner.", "pyre father-papers livia challenge race grave cache council cascade greeting");
  strand(1, "sleeper", "The route to the sleeper", "The man who sees a Gleaner kill can learn to direct one. Each further barrier requires an ally inside the city.", "wall djedef tash duat ahmose name nomarch rehearsal temple alarm escape daughter water crook bridge kiya blow");
  strand(1, "protection", "Who protects Deaglán?", "Compare an oath, a family’s hospitality, the school’s choice of a fighter and two fathers’ answers at the lake.", "cian flight farm lir oath duel traenala band selection father fornax siege lake silver survivors cairns ruarc");
  strand(1, "prisoners", "Prisoners and messengers", "Lanistia’s account of compulsion anticipates other voices speaking through bodies in Res. Keep the excursion with Ostius on this path.", "chains lanistia grave dog marcus ostius basilica forum baine aequa stairs winch rescue domus city proxy cascade");
  function link(from, to, kind, label, note, certainty = "canonical") {
    const pair = [from, to].map(id => events.find(e => e.id === id));
    links.push({ from, to, kind, label, shortLabel: label, note, certainty, ...(kind === "foreshadow" && { curve: -168 }),
      books: unique(pair.flatMap(e => e.books)), refs: unique(pair.flatMap(e => e.refs)), locator: pair.map(e => e.locator).join(" · ") });
  }
  link("gate", "wall", "divergence", "With Caeror", "Caeror explains the Obiteum awakening as a consequence of the Gate.");
  link("gate", "cian", "divergence", "With Cian", "The second awakening opens onto a separate life in Luceum.");
  link("loss", "pyre", "causal", "In mourning", "Ericius eulogises the son lost in the Iudicium.");
  link("ostius", "forum", "world-hop", "Back to Res", "The visitor passes through Luceum and returns to the capital.");
  link("pyre", "greeting", "foreshadow", "Two mourners", "Vis and Eidhin share a loss. Their return makes Callidus a plausible speaker.", "inferred");
  const chronology = {
    basis: "Follow the chapters across the break between novels. After the Gate, three lives unfold in separate rows. The traveller with Ostius belongs to Res even while he visits Luceum.",
    uncertainty: "Spacing gives reading order. No common clock ties the blow at the pyramid to the voice in Res. Chapter III places both men at the funeral. A name in the final greeting identifies its listener alone.",
    travel: "Follow the two mourners from the symbolic pyre to the greeting. Between their visits, Emissa shows Vis what Military can do with a dead prisoner.",
    refs: sources.map((_, i) => i),
  };
  return read("-timeline", "Three lives after the Gate", chronology.basis, {
    chart: "timeline", archetype: "chronicle", calendar: "Selected scenes in chapter order",
    cartouche: [348, 43], tracks, eras, events, links, chronology,
    scale: { unit: "scene", xLeft: 163, xRight: 1360, breakGap: 23, segments },
    axis: { ticks: [["nateo", "I · Prison"], ["cipher", "XXII · Cipher"], ["terms", "LX · Match"],
      ["pyre", "III · Funeral"], ["grave", "XXXIII · Grave"], ["ostius", "LI · Detour"], ["cascade", "LXXX · Return"]]
      .map(([id, label]) => ({ t: select(id).t, segment: select(id).segment, label, major: true })) },
    annotations: [
      { at: [203, 238], width: 227, title: "What changes first?", text: "Callidus gets the papers at recess. Belli still holds her seat when play resumes." },
      { at: [203, 790], width: 227, title: "A life in common", text: "Each Vis can remember the match. Only the one in Res hears Ericius speak at the pyre." },
      { at: [630, 395], width: 225, title: "What Emissa shows him", text: "A dead man can still speak. A prisoner gives Vis an account of Callidus’s sacrifice." },
      { at: [1083, 395], width: 242, title: "The same two mourners", text: "Vis hears a familiar voice. Eidhin looks past him and smiles. Could their friend be among the awakened?" },
    ],
  }, routes);
}
write(timeline());

function family() {
  const { byBook, cite, read } = series([[glossary, prison, first, print, wagerText, signal, blade],
    [ridge, funeral, second, close, cache, households, guide, ...rescueSources]], [
    "Read the upper lines as family ties. A diamond marks adoption. The routes trace changes of obligation as well as descent. The glossary identifies the fathers. Page numbers follow the Saga Press hardcover unless marked otherwise. " + firstCheck,
    "Three paths start with the same childhood. A name used in another world can hide different memories. The farm household and the greeting appear in the indexed excerpts. " + secondCheck,
  ]);
  const houses = [
    ["telimus", "Telimus", "#5c4573", "A senator acts on his brother’s disappearance. His wife has a separate use for their adopted son."],
    ["suus", "Suus", red, "The prince who leaves Suus carries a memory of both sisters through the Gate."],
    ["ericius", "Ericius", teal, "The Censor’s son keeps his papers. His daughter is one of the people who supply Vis with Will."],
    ["quiscil", "Quiscil", "#88531d", "Military now occupies the house that Diago remembers as home."],
    ["claudius", "Claudius", "#435978", "Aequa and her father both have a part in the award following the chariot race."],
    ["volenis", "Volenis", "#713346", "Whose father would get the papers matters as much as whose son took them."],
    ["decimus", "Decimus", "#675240", "One son competes on the track. His father pursues a grievance that began at the Arena."],
    ["farm", "The farm", "#4d6627", "The family that takes Deaglán in spans three generations. Their hospitality costs each of them food."],
    ["aras", "Caer Áras", "#82471f", "The king and his daughter take different risks for the stranger. The rival stands outside their descent line."],
    ["cymr", "Cymr", "#496250", "A father’s private report gives Vis a way to understand the losses behind his friend’s silence."],
    ["duat", "Duat", "#305574", "The tie between the woman and the child in her care survives restoration."],
  ].map(([id, name, color, note]) => ({ id, name, color, note }));
  const nodes = [], edges = [];
  function member(id, x, y, house, name, epithet, urls, where, note, more = {}) {
    nodes.push({ id, name, epithet, at: [x, y], house, major: true, w: 133, h: 57, size: 17,
      ...cite(urls, where, note), ...more });
  }
  const suus = [glossary, print], inn = [households, second];
  member("lerius", 289, 137, "telimus", "Lerius", "Two sons", suus, "I · Lerius in the glossary and XXXVII–XXXVIII, pp. 333–335",
    "Lerius presides over the family rite for Caeror. As the surviving brother and Lanistia trade memories, the reader sees what a place in this household costs its newest member.");
  member("caeror", 116, 256, "telimus", "Caeror", "Reported dead", suus, "I · glossary, Caeror Telimus and the brothers’ cipher, pp. 198–200",
    "His school record ends in the Iudicium. A private code the brothers used in childhood lets Ulciscor read a warning about two places he has never seen. The warning outlives its author in Res.");
  member("relucia", 278, 256, "telimus", "Relucia", "Also Sedotia", [...suus, winch], "I · VII–VIII, pp. 79–81 and XXXVII–XXXVIII, pp. 333–338. II · LXXII, pp. 623–626",
    "Before Vis knows her as Ulciscor’s wife, Sedotia knows him as Diago. She still uses that name when he finds her in prison. Vis leaves her behind. Her husband passes the alcove without looking in.", { aliases: ["Sedotia"] });
  member("ulciscor", 457, 256, "telimus", "Ulciscor", "Adopts Vis", [glossary, prison, first, second, winch], "I · Hospius in the glossary, I, east forty-one and V–VI, orphanage. II · LXXII, stairs and farewell",
    "The man who pays for discretion after the visit to Nateo becomes Vis’s legal father. On the prison stairs he admits that sending his adopted son into the Labyrinth could have killed him.", { aliases: ["Sextus Hospius", "Hospius"] });
  member("lanistia", 416, 407, "telimus", "Lanistia", "Tutor", [glossary, second, keyAtDoor], "I · XI–XIII, tutor at the villa. II · XIV–XV, East Caten Prison and LXXII, pp. 622–623 and 627–628",
    "The tutor belongs here as a friend of the Telimus family. When Vis confides that Caeror might still be alive, she says his brother deserves to know. She later helps Ulciscor walk out of prison.", { w: 105 });
  member("cristoval", 602, 137, "suus", "Cristoval", "King of Suus", [glossary, second, medallion], "I · glossary, Cristoval and Diago. II · LIX–LX, p. 514, LXXV, p. 652 and LXXIX, pp. 690–692",
    "His son knows of the hanging from Fadrique. When Cristoval appears in Luceum, Diago’s first questions concern the other people he lost. The father who fastens his own medallion around his son’s neck receives a king’s funeral at Lake Áras.");
  member("mother", 805, 137, "suus", "Vis’s mother", "At the reunion", [second, guide], "II · LXXX, the crowd at the Necropolis, p. 707",
    "A woman addresses the prince by his old name before the final greeting. Vis finds his mother and sister in the crowd. Their recognition and the next voice come from different directions.", { w: 157 });
  member("ysabel", 710, 256, "suus", "Ysabel", "Elder sister", [...suus, second], "I · glossary, Ysabel and Suus, p. 455. II · p. 77 and LXXX, p. 707",
    "The beach brings back an image of her turning cartwheels. In the next volume Vis remembers talking with an older Ysa as darkness fell. Age and kinship favour identifying Ysa with Ysabel.");
  member("carinza", 862, 256, "suus", "Carinza", "Younger sister", [...suus, second], "I · glossary, Carinza, pp. 362, 455 and 506. II · LXXVI, p. 666",
    "Cari built sandcastles on Suus. Her brother remembers giving her a handicap at Foundation and recalls her again when Netiqret must decide whether to ask her own child for help.", { aliases: ["Cari"] });
  member("father", 1115, 137, "ericius", "Ericius", "Censor", [funeral, second], "II · III, pp. 23–30 and Placement, pp. 164–166",
    "Ericius gives the eulogy, then speaks privately to the surviving student. He later presides when his daughter cedes Will to the young man his son had helped.");
  member("callidus", 1020, 256, "ericius", "Callidus", "Class Seven", [glossary, first, print, signal, funeral, cache], "I · LX, pp. 508–510 and alternate edition p. 561, then LXII–LXIV. II · III and XLII, p. 378",
    "He catches Vis’s eye to signal that he has the papers, then leaves again to hide them. Joining Vis’s support team puts him in danger again. His father’s papers remain at school after his funeral.", { solid: true });
  member("livia", 1220, 256, "ericius", "Livia", "Callidus’s sister", [second], "II · reception before Placement, pp. 158, 164–167 and council, p. 582",
    "When Vis says how often her brother spoke of her, the formal manner slips. Later he must receive her Will with the others as Ericius looks on.");
  member("vis", 568, 386, "suus", "Vis", "Born Diago", [glossary, first, wagerText], "I · glossary, Vis, Solum and Diago. V–VI and LX, pp. 504–510",
    "Solum records an orphan’s status. Telimus records an adoption. At the school table he stakes his political future for a friend while concealing the private terms from the teachers.", { solid: true, aliases: ["Diago", "Vis Solum", "Vis Telimus"], w: 174 });
  member("caeror-east", 106, 407, "telimus", "Caeror in Obiteum", "Guide at the Seawall", [blade, ridge, second], "I · Synchronism, alternate edition p. 684. II · I, amulet and descent, pp. 5–6",
    "Hearing that his brother thinks him dead, Caeror starts to ask about Ulciscor. The need to warn Vis in Res cuts him short. On the descent Vis can tell him more about his brother’s inquiry.", { size: 15, w: 163 });
  member("ruarc", 286, 407, "telimus", "Ruarc", "In Luceum", [second, confession], "II · LXXIX, surrender, the torc and the plea at the door, pp. 686 and 692–694",
    "The prisoner speaks Common to give his old name, Caeror. He is startled to learn that Vis knows Ulciscor. He says a counterpart of Vis made a mistake, without identifying which one. He asks Deaglán to conceal his identity from the draoi.");
  member("siamun", 372, 542, "suus", "Vis in Obiteum", "Siamun", [ridge, second, guide], "II · I, XXXI–XXXII, LXXVI and LXXVIII, pp. 666–667 and 680–683",
    "The name he offers in Duat fails a check against the records. Kiya knows him by it when her mother asks for access. At the table in the pyramid he still has to guess whose body he sees.", { aliases: ["Siamun"], w: 156 });
  member("catenicus", 568, 542, "suus", "Vis in Res", "Catenicus", [ridge, funeral, second, close], "II · I, III and LXXX, pp. 704–707",
    "The public title survives the funeral. A woman in the crowd calls him Diago. Only after Eidhin looks past him does a new voice address him as Vis.", { aliases: ["Catenicus"], solid: true });
  member("deaglan", 750, 542, "suus", "Vis in Luceum", "Deaglán", [ridge, second, households, medallion], "II · I, XIII, pp. 105–107 and LXXIV–LXXV, pp. 647–654",
    "Gráinne’s household settles on a familiar local name for him. His father’s medallion preserves him underwater. The silver arm was already strapped to him when he sank. He can now move its fingers.", { aliases: ["Deaglán"], w: 151 });
  const siblings = [
    ["quiscil", "Quiscil", "Military", "indol", "Indol", "Host on Suus", suus, "I · glossary, Indol, and LII–LVII, pp. 443–455",
      "Dimidius Quiscil greets his son with an embrace. Their family’s position makes the old royal residence available to the visiting students.",
      "He welcomes his schoolmates to a place one of them already knows. Diago must behave like a guest on the beach where he played with his sisters."],
    ["claudius", "Advenius", "Governance", "aequa", "Aequa", "Quintus", [glossary, second], "I · glossary, Aequa. II · XXVIII–XXX, pp. 260–269",
      "The senator who visited Villa Telimus stands among those who approach Vis after the race. He puts his daughter forward for Quintus.",
      "Aequa and Vis cooperate on the track. When the award goes to her she asks why her friend made so little effort to contest the decision."],
    ["volenis", "Aemilius", "Sytrece", "belli", "Belli", "Class Three", [second, wagerText, print], "II · III, p. 30 and glossary, p. 713. I · LX, pp. 508–510",
      "The proconsul of Sytrece is the father to whom Belli threatens to deliver the Census documents. The threat alone has consequences for Callidus.",
      "Callidus shows her a pattern of deaths in the contest. She turns his concern into leverage, then gives up the documents on the understanding that Vis will draw."],
    ["decimus", "Decimus", "Magnus Tertius", "iro", "Iro", "Charioteer", [second], "II · XXVI–XXX, pp. 233–236 and 254–264, LXXI, pp. 607–608, and glossary, p. 713",
      "The senator challenges Vis before the race. On the prison roof he tells a much older story about the daughter he lost at the Arena.",
      "The son contests the track while his father contests Vis’s standing. On the prison roof Decimus tells Vis that Iro died three days earlier despite the vitaerium."],
  ];
  siblings.forEach(([house, parent, role, id, child, part, urls, where, elder, younger], i) => {
    const x = 897 + i * 132;
    member(house, x, 393, house, parent, role, urls, where, elder, { w: 116, size: 16 });
    member(id, x, 542, house, child, part, urls, where, younger, { w: 116 });
  });
  member("onchu", 126, 728, "farm", "Onchú", "Grandfather", inn, "II · XIII, pp. 105–109 and LXXIX, p. 689",
    "He is the least certain of Gráinne’s guest. Vis sees him take a smaller portion of food. Much later a familiar voice at his side corrects his fear that Onchú died in the fire.");
  member("grainne", 306, 728, "farm", "Gráinne", "Daughter of Onchú", inn, "II · XIII, pp. 104–109 and LXXIX, pp. 688–689",
    "She and her father work outside while the injured newcomer learns how to help with the children. At the reunion it is her puzzled reaction that first calls his account of the fire into question.", { w: 148 });
  member("roisin", 216, 855, "farm", "Róisín", "Daughter", inn, "II · XIII, p. 107 and LXXIX, p. 688",
    "The girl talks while her mother is working. The visitor’s first lessons in the household language come from people considerably younger than he is.");
  member("tadhg", 399, 855, "farm", "Tadhg", "Son", inn, "II · XIII, pp. 105–109, LXXIX, pp. 688–689 and glossary, p. 716",
    "He teases Deaglán about his usefulness to the household. Their joking resumes at the reunion. The narrative spells his name Tadhg where the glossary prints Tadgh.", { aliases: ["Tadgh"] });
  member("ronan", 583, 728, "aras", "Rónán", "King", [second], "II · XXIV, pp. 207–212 and LXXIV–LXXV, pp. 646–651",
    "He insists that an oath gives him authority to judge the newcomer. When Gallchobhar holds his daughter at spear point, the king must weigh her life against that protection.");
  member("tara", 583, 855, "aras", "Tara", "The king’s daughter", [second], "II · XXXV, pp. 316–317, LXXIV, rescue attempt and duel, LXXIX, pp. 690–692",
    "She cuts Deaglán’s bonds before Gallchobhar intercepts them and forces a choice on her father. In the grove she shows Deaglán the cairns of both their fathers.", { w: 151 });
  member("gallchobhar", 795, 855, "aras", "Gallchobhar", "Rival", [second], "II · XXVII, p. 241 and LXXIV–LXXV, pp. 644–654",
    "Rónán can halt an earlier fight. At the lake his former authority offers little protection. Gallchobhar’s treatment of the surrendered king is visible to the captive Deaglán.");
  member("baine", 1041, 728, "cymr", "Baine", "A secret visit", [second], "II · LXV–LXVI, the warning, pp. 569–573",
    "He reaches the city through the sewers without telling Eidhin. His plan for getting his son to safety forces Vis to weigh what he owes Ericius against what he owes a friend.");
  member("cathair", 974, 855, "cymr", "Cathair", "Older twin", [second], "II · LXV–LXVI, Baine’s account, p. 572",
    "Vis learns only now that the two boys were born minutes apart. Baine dates the boy’s death to the Republic’s attack four years earlier.", { w: 110 });
  member("eidhin", 1107, 855, "cymr", "Eidhin", "Younger twin", [second, funeral, close], "II · III, LXV–LXVI, p. 572 and LXXX, pp. 705–707",
    "After listening to Baine, Vis wonders how much of his friend’s grief he has missed. It is Eidhin who later objects to commanding the dead and who smiles before the greeting.", { w: 110 });
  member("netiqret", 1277, 728, "duat", "Netiqret", "Mother", [second], "II · LXI, p. 531 and LXXVI, pp. 666–667",
    "On the escape route she tells Siamun how the child is related to her. When she finally asks Kiya to act, she kneels to speak to her and catches her as she collapses.");
  member("kiya", 1277, 855, "duat", "Kiya", "Child iunctus", [second], "II · pp. 355, 408–411 and LXXVI, pp. 666–667",
    "The child who can deliver a blunt verdict on a dance can also speak to the system that controls the dead. The price of diverting its attention falls on her.");
  const tie = (from, to, kind, label, note, more = {}) =>
    edges.push({ from, to, kind, label, note, pinLabel: true, ...more });
  const unions = [{ partners: ["relucia", "ulciscor"], at: [367, 256], kind: "marriage",
    note: "I · Relucia in the glossary and XXXVII–XXXVIII. At the rite for Caeror she stands beside her husband. When they walk away she can speak to Vis alone." }];
  for (const child of ["caeror", "ulciscor"]) tie("lerius", child, "parent", "Father", "I · Glossary, Lerius Telimus. Lerius is father to both brothers.");
  tie("ulciscor", "vis", "adoptive", "Adoption", "I · V–VI, orphanage. The senator adopts Vis in order to open a second investigation of the Academy.");
  tie("cristoval", "vis", "parent", "Father", "I · Glossary, Diago. The adoption leaves the claim of birth intact.");
  tie("cristoval", "ysabel", "parent", "Father", "I · Glossary, Ysabel and Cristoval. The elder princess precedes Diago in age.");
  tie("mother", "carinza", "parent", "Mother", "I · Carinza and Diago in the glossary. II · p. 514, Cristoval and Vis remember the family they lost.");
  tie("mother", "ysabel", "parent", "Mother", "II · LXXX, p. 707, the returning women. The identification of Ysa as the older sister draws on the memory on p. 77.");
  tie("father", "callidus", "parent", "Father", "II · III, the funeral. Ericius speaks of the son already laid in the crypt.");
  tie("father", "livia", "parent", "Father", "II · pp. 164–166. Ericius defends the choice of his daughter to Vis.");
  tie("ulciscor", "lanistia", "bond", "Friends", "II · LXXII, stairs and reunion. Lanistia invokes their friendship when she refuses to hide the news of Caeror from Ulciscor.");
  tie("vis", "callidus", "bond", "Friends", "I · LX and LXII–LXIV. Vis wins the papers back. Callidus joins the support team.");
  for (const id of ["siamun", "catenicus", "deaglan"]) {
    tie("vis", id, "world-split", "The Gate", "II · I, crater ridge. Caeror explains why three people now remember a single childhood.");
  }
  tie("caeror", "caeror-east", "world-split", "Obiteum", "I · closing passages and II · I. One Caeror receives Vis at the other end of the passage.");
  tie("caeror", "ruarc", "world-split", "Luceum", "II · LXXIX. The prisoner’s account gives Vis a second identity for Ruarc.");
  for (const [house, , , id, , , , where, elder] of siblings) tie(house, id, "parent", "Father", where + ". " + elder.split(". ")[0] + ".");
  tie("onchu", "grainne", "parent", "Father", "II · XIII and glossary, Gráinne. Two adults work to feed the children and their guest.");
  tie("grainne", "roisin", "parent", "Mother", "II · XIII, pp. 105–108. The talkative child spends her days with the visitor.");
  tie("grainne", "tadhg", "parent", "Mother", "II · LXXIX, pp. 688–689. Gráinne can finally explain to Vis what the boy was burying.");
  tie("ronan", "tara", "parent", "Father", "II · LXXIV, p. 647. The victor of the duel demands a decision from Tara’s father.");
  tie("tara", "gallchobhar", "bond", "Duel", "II · LXXIV, pp. 644–646. Tara accuses her opponent of breaking his oath. This line marks a rivalry.");
  tie("baine", "eidhin", "parent", "Father", "II · pp. 569–573. Baine is looking for a way to get his surviving boy out of Caten.");
  tie("baine", "cathair", "parent", "Father", "II · p. 572. Baine speaks the name that his other son has kept from Vis.");
  tie("netiqret", "kiya", "parent", "Mother", "II · LXXVI, pp. 666–667. Siamun watches the child speak quietly into her mother’s ear.");
  const routes = [[], []];
  function trace(volume, key, name, note, list) {
    const visits = list.map(([id, label, locator, text, proof, scene], i) => ({
      id: key + "/" + id + (i && list.slice(0, i).some(r => r[0] === id) ? "-again" : ""),
      place: nodes.find(n => n.id === id).name, label, locator, note: text,
      refs: proof.map(u => byBook[volume].indexOf(u)),
      ...(scene && { links: [{ label: "On the timeline", hash: "#hierarchy-timeline?event=" + scene }] }),
    }));
    routes[volume].push({ name, note, visits, stops: visits.map(v => v.place), refs: unique(visits.flatMap(v => v.refs)) });
  }
  trace(0, "brothers", "The Telimus inquiry", "Read back from the adoption to the private language of two brothers, then follow the two uses to which the household puts its new son.", [
    ["lerius", "A missing son", "Glossary · Lerius and Caeror", "A single generation separates the bereaved father from both the subject and the author of the investigation.", [glossary]],
    ["caeror", "A message survives", "After the Arena · pp. 198–200", "Vis can read the words. Ulciscor alone can explain the childhood game that let his brother send them in secret.", [print]],
    ["ulciscor", "A way inside", "I, V–VI · census and adoption", "An identity borrowed for one visit to a prison gives way to a name Vis can use at school. Each disguise gives access to someone otherwise out of reach.", [prison, first, glossary]],
    ["vis", "Following the clue", "XXXIII · dome, pp. 292–293", "A warning in the ruin repeats the name Obiteum. The schoolboy can now test the brothers’ message against something he has seen for himself.", [print]],
    ["relucia", "The second request", "XXXVII–XXXVIII · family service, pp. 333–338", "Ulciscor sees his wife take their new son for a walk. Only Vis recognises the woman who had already approached him on behalf of the Anguis.", suus],
    ["caeror-east", "A brother remembered", "Synchronism · Obiteum, alternate edition p. 684", "Beyond the Gate, the missing brother recognises Ulciscor’s name. He has to set his questions aside to help Vis warn his counterpart.", [blade, first], "return"],
  ]);
  trace(0, "suus", "Guests in the prince’s house", "The Quiscil welcome gives the heir entry to his former home. On the shore it is the absent children who give the place its meaning.", [
    ["quiscil", "A public welcome", "LII–LVII · p. 443, arrival", "A Military officer welcomes his son before his guests. The boy from Suus must conceal that the host occupies his own family’s house.", suus],
    ["indol", "An invitation", "LII–LVII · pp. 443–455, shore", "Indol can play in the shallows in sight of the visitors. Diago has to explain his reluctance to join him.", [print]],
    ["ysabel", "A memory in motion", "LII–LVII · p. 455, beach", "The school friends in the water bring back the remembered movement of an older sister turning across the sand.", [print]],
    ["carinza", "The younger child", "LII–LVII · p. 455 and LX, p. 506", "Vis once knocked down the castles his sister laboured over. At the Foundation board he remembers how he balanced their unequal skill.", [print]],
    ["cristoval", "The old household", "LII–LVII · Fadrique, pp. 477–484", "The steward kept belongings from the royal household. Vis must decide how far his father’s confidence in this man can guide his own.", suus],
    ["vis", "A different inheritance", "LX · the wager, pp. 505–508", "What a prince learned from tutors can buy an orphan a place in Three. Vis has to make the unusual starting advantage look tempting to his opponent.", [print, wagerText], "terms"],
  ]);
  trace(0, "seat", "Who inherits a seat in Three?", "Two students lose their places for different reasons. The winner still needs the help of the boy in Seven.", [
    ["callidus", "An appeal", "LIX · papers and the challenge", "The position of the documents matters to Callidus more than his standing in school. Vis withholds the nature of the missing property even from Emissa.", [first, print]],
    ["belli", "A temporary reprieve", "LX · private offer, p. 508 and recess, alternate edition p. 561", "The offer lets Belli keep her seat if she returns what she took. Callidus catches Vis’s eye behind her to confirm that she kept her part.", [wagerText, signal], "recess"],
    ["vis", "The replacement", "LX · p. 510, concession", "Once Belli yields, the public wager settles the place in Three. The teachers have no public promise of a draw to enforce.", [print], "win"],
    ["aequa", "A new alliance", "LXII–LXIV · support team, pp. 536–538", "Belli’s approach makes it appear that the young woman from the Claudius family might desert the entrant she agreed to assist.", [first, print]],
    ["callidus", "Refusing to leave", "LXIV · p. 536, Belli’s invitation", "The boy relegated to Seven refuses to go without Vis. In the field it is his loyalty that resists the rival’s appeal.", [print], "team"],
  ]);
  trace(1, "pledge", "What the Censor receives", "A friendship outlives the Iudicium as a promise about family papers. It also changes who must cede to whom.", [
    ["father", "The survivor questioned", "III · pp. 29–30", "After the service Ericius can finally speak to Catenicus in private. Formal rank remains an awkward way to address his dead son’s friend.", [funeral, second], "pyre"],
    ["callidus", "Why he took them", "III · p. 30, deaths at school", "The papers record earlier victims. Vis explains how an attempt to warn Belli put Callidus in her power.", [second]],
    ["volenis", "The threatened recipient", "III · p. 30 and glossary, p. 713", "Belli could have given the documents to her own father. His office in Sytrece made him a politically consequential reader.", [second]],
    ["livia", "A family contribution", "XIX–XX · pp. 164–167", "She joins the line of people who cede to Vis. Seeing his friend’s sister there makes the honour of his new office much harder to accept.", [second]],
    ["catenicus", "The hollow post", "XLII · p. 378", "Vis pockets the documents from Callidus’s bed. The reader can follow their custody beyond the recess even though the original handoff went unseen.", [cache]],
  ]);
  trace(1, "double", "What survives the Gate", "Follow the Caeror inquiry into two worlds, then compare it with the three different futures of his investigator.", [
    ["caeror-east", "An answer in person", "I · descent from the sphere", "Here the missing man can hear about his brother’s efforts in Res. Vis tells him about the mission while keeping back the story of Suus.", [ridge], "wall"],
    ["siamun", "A borrowed identity", "XXXI–XXXII · Netiqret’s enquiry", "The name offered in Duat will not stand a records check. His adopted and birth names would both have been equally foreign here.", [second, guide]],
    ["deaglan", "Local recognition", "XIII, pp. 105–109 and LXXIX, pp. 686–689", "In another world a household supplies a name that neighbours understand. The welcome after the siege shows the boy who bore it still belongs with them.", [second, households]],
    ["ruarc", "A private admission", "LXXIX · pp. 693–694, interview and departure", "The captive dates his arrival almost eight years back. Deaglán refuses the torc and crushes it in his silver hand, but agrees to wait for an explanation before telling the draoi who he is.", [second, confession], "ruarc"],
    ["catenicus", "The limit of recognition", "LXXX · p. 707, Necropolis", "The man in Res cannot draw on the conversation in the hut. The last speaker behind him supplies no comparable statement of identity.", [close], "greeting"],
  ]);
  trace(1, "hospitality", "The family at the farm", "Follow the household’s work across three generations. A burned farm later proves a poor register of who survived.", [
    ["onchu", "The smaller portion", "XIII · p. 106, evening meal", "The grandfather eats less than the children. Vis realises that the family has been giving its largest share to a guest.", inn],
    ["grainne", "The working day", "XIII · p. 107, early rising", "Gráinne leaves early with her father and works late. The injured man can repay some of his keep by staying with the children.", inn],
    ["roisin", "Learning to speak", "XIII · pp. 107–108", "Her conversation fills the day. A young stranger learning local words has time to listen while the adults are away.", inn],
    ["tadhg", "A child’s verdict", "XIII · p. 109 and LXXIX, pp. 688–689", "The boy calls their guest a good slave. By the time they meet again the two can joke over the misreading of an animal’s burial.", inn],
    ["deaglan", "A mistaken loss", "LVIII–LX and LXXIX · return to Caer Áras", "The fire raised the fear that none survived. Even after seeing Gráinne and the children, he is surprised to hear the grandfather answer in person.", inn],
  ]);
  trace(1, "king", "The king’s protection", "An oath places a stranger under royal judgement. A daughter in danger forces a choice between the sworn bond and the claim of blood.", [
    ["ronan", "Claim of jurisdiction", "XXIV · pp. 211–212", "Rónán holds that the oath lets him judge the stranger despite an objection from the druids. He sends him to train.", [second], "oath"],
    ["tara", "The king’s child", "XXXV · pp. 316–317", "Tara’s skill with a sudden change of direction costs Conor his balance. In the siege she will need a different answer to a much stronger opponent.", [second]],
    ["gallchobhar", "The terms of surrender", "LXXIV · pp. 644–648", "The longer the contest goes on, the more it favours Gallchobhar. Once he has Tara on the ground he addresses the king over her head.", [second]],
    ["ronan", "The price", "LXXV · p. 651", "Gallchobhar taunts Rónán with the wound he has inflicted on Deaglán. The wounded captive watches him withdraw the sword and kill the king.", [second]],
    ["cristoval", "Another father", "LXXV · p. 652, underwater", "Cristoval rips the rope loose and moves his medallion from his own arm to his son’s neck. Diago reaches to take it off. His father holds his hand to stop him.", [second, medallion], "lake"],
    ["deaglan", "The return", "LXXV · p. 654", "The soldiers watch the silver arm rise clear of the lake. They have no similar view of the gift that preceded it.", [second], "silver"],
    ["tara", "Beside the two cairns", "LXXIX · pp. 690–692, grove", "Tara arranges royal honours for Cristoval. At her own father’s cairn she tells Deaglán that Rónán gave up his life for her.", [second], "cairns"],
  ]);
  trace(1, "brother", "Baine’s appeal", "One father has already lost a son. A second father needs the information that could cost him the other.", [
    ["baine", "A private warning", "LXV–LXVI · pp. 569–570, the fleet", "Baine tells Vis about an approaching attack. He has made his own way into Caten without the knowledge of the son he hopes to save.", [second]],
    ["father", "A duty to report", "LXV–LXVI · p. 570, Vis considers the Censor", "The Censor is the man who needs the intelligence. Vis has to decide how much of Baine’s account he can safely pass on without exposing Eidhin.", [second]],
    ["cathair", "What Vis did not know", "LXV–LXVI · p. 572, the lost brother", "The name comes as a shock. The friend who helped Vis mourn Callidus had a dead brother of his own.", [second]],
    ["eidhin", "A limit on obedience", "LXXX · p. 705, the platform", "When Vis is asked to put the dead to work, Eidhin raises the question of what it would mean for a mind to remain captive after death.", [second], "cascade"],
  ]);
  trace(1, "child", "The child and the Nomarch", "The revelation of kinship changes how Siamun understands the cost of getting past the city’s defences.", [
    ["siamun", "The rehearsal", "XLVI · pp. 408–411", "He tries to win approval for his dancing. A child who rarely speaks to him has a clear judgement of his progress.", [second]],
    ["kiya", "At the alarm", "LIII · pp. 458–464", "The venture beneath the temple brings the girl directly into the reach of the collective mind. An alarm outlasts the intruder’s attempt to command silence.", [second]],
    ["netiqret", "A reason for secrecy", "LXI · p. 531", "The woman who had restricted access to the child identifies herself as her mother. This makes the rescue a family undertaking.", [second]],
    ["kiya", "A whispered answer", "LXXVI · pp. 666–667", "Kiya can divert the Nomarch’s attention. Her last private words to her mother are beyond Siamun’s hearing.", [second]],
    ["siamun", "Beyond the scarab", "LXXVIII · pp. 680–683", "The beneficiary must make a decision on his own. He can see the table, the body and the lines of Will. He can only infer who lies there.", [second], "blow"],
  ]);
  trace(1, "telimus", "Whom Vis brings home", "The family that once sent Vis to investigate a death now depends on his choices in South Caten Prison.", [
    ["lanistia", "News on the stairs", "LXXII · first level and stairs, pp. 622–623", "The extra Will gives Lanistia strength but brings back the voice. She returns it to Vis and hears why he thinks Caeror might be alive.", [second], "stairs"],
    ["relucia", "A name from Suus", "LXXII · the Sapper, pp. 623–626", "Ulciscor’s wife calls him Diago as he questions her about the Anguis. Vis lets the chain run out. The account shifts to Ulciscor without confirming what becomes of Relucia.", [second, winch], "winch"],
    ["ulciscor", "A debt questioned", "LXXII · the ascent, pp. 626–627", "The man who sent Vis into the Labyrinth needs his help to walk. He admits knowing that his plan could have cost Vis his life.", [second, winch], "rescue"],
    ["catenicus", "One secret kept", "LXXII · outside the prison, p. 628", "Lanistia would not hide news of Ulciscor’s brother from him. When he asks about his wife, Vis says he has not seen her.", [second, keyAtDoor]],
    ["ulciscor", "A son acknowledged", "LXXII · farewell at Domus Telimus", "At Kadmos’s door the father who said Vis owed him nothing acknowledges a debt of his own. This time Vis hears no joke in being called his son.", [second], "domus"],
  ]);
  const words = (x, y, text, size = 20) => ({ at: [x, y], text, size, italic: true });
  const vignettes = [
    { name: "Two fathers", ...cite(suus, "I · glossary, Cristoval and Ulciscor, V–VI", "One name is concealed, the other opens the Academy to its bearer."),
      marks: [words(277, 48, "A missing brother", 25)] },
    { name: "The papers", ...cite([wagerText, cache], "I · LX, p. 508 and II · p. 378", "A bargain between pupils puts documents from one father beyond another father’s reach."),
      marks: [words(1114, 48, "A promise to a friend", 25)] },
    { name: "One past", ...cite([ridge], "II · I, the ridge", "The three Vis cards continue the same family history. A separation into worlds can interrupt contact without changing the descent line."),
      marks: [words(148, 529, "Three lives follow"), words(148, 558, "from one past.")] },
    { name: "The challenge", ...cite([second], "II · LXXIV, pp. 644–647", "Gallchobhar directs his demand to the king while holding Tara at his mercy."),
      marks: [words(775, 720, "A king must answer"), words(775, 749, "for his daughter.")] },
  ];
  return read("-kin", "Two fathers and a friend",
    "Start at Vis and follow the adoption and birth lines upward. His friend’s father and four other households stand to the right. Below the Gate each Vis has different ties. In the lower panels a meal, a duel, a warning and a whispered farewell disclose what four families give up.",
    { chart: "genealogy", houses, nodes, edges, unions, vignettes, cartouche: [700, 46],
      bands: [
        { id: "family", kind: "house", label: "Telimus", top: 77, bottom: 306, left: 33, right: 534 },
        { id: "royal", kind: "house", label: "Suus", top: 77, bottom: 306, left: 542, right: 939 },
        { id: "school", kind: "house", label: "Ericius", top: 77, bottom: 306, left: 946, right: 1367 },
        { id: "after", kind: "world", label: "After the Gate", top: 480, bottom: 602, left: 33, right: 834 },
        { id: "rivals", kind: "house", label: "The other families", top: 330, bottom: 602, left: 834, right: 1367 },
        { id: "farm", kind: "house", label: "Luceum · The farm", top: 637, bottom: 910, left: 33, right: 483 },
        { id: "war", kind: "house", label: "Luceum · The siege", top: 637, bottom: 910, left: 494, right: 893 },
        { id: "cymr", kind: "house", label: "Res · Cymr", top: 637, bottom: 910, left: 901, right: 1178 },
        { id: "duat", kind: "house", label: "Obiteum · Duat", top: 637, bottom: 910, left: 1186, right: 1367 },
      ] }, routes);
}
write(family());

// The arrow ends at recess. The torn red line ends separately, at the
// unkept promise. Below, two pairs of dots stand for the same two mourners.
function witnesses() {
  const { read, cite } = series([[glossary, first, print, wagerText, signal, scraps], [funeral, second, recap, close, cache]], caveats);
  const spec = [];
  let volume = 0;
  const put = mark => spec.push({ ...mark, books: [titles[volume]] });
  const words = (x, y, text, size = 24, style = "caption", tint = "ink") => put({ mark: "text", at: [x, y], text, style, size, tint });
  const rule = (points, tint = "gold", weight = 2, line = "solid") => put({ mark: "rule", points, tint, weight, line });
  const plaque = (id, x, y, w, title, tint, size, info, shape = "plain") => put({
    id, mark: "card", box: [x - w / 2, y - 35, w, 70], title, shape, size, tint, ...info,
  });
  const sketch = (id, name, at, path, tint, fill, info) => put({
    mark: "shape", id, name, at, path, tint, fill, weight: 4, ...info,
  });
  const pact = (scene, note) => cite([first], wager + " · " + scene, note);
  words(882, 68, "I · Who gives way at Foundation?", 42, "title");
  words(882, 105, "Two promises run through a single match.", 25);
  rule([[429, 123], [1350, 123]]);
  words(204, 193, "The stakes", 22, "heading");
  sketch("stones", "Two kinds of stone", [204, 269], "M-137 59 L-67 -63 L3 59 Z", "red", "red",
    cite([glossary], "Glossary · Foundation", "The red and white triangles recall the game pieces. Their positions here carry no claim about the moves or the players’ colours."));
  sketch("pledge", "The pledge", [204, 269], "M-4 -63 L136 -63 L66 59 Z", "ink", "paper",
    cite([first, print], "LX · the wager, pp. 504–505", "Vis stakes a pledge to Governance against Belli’s seat in Three. He has just conceded a game to Emissa. That concession made him look like an easier opponent."));
  words(204, 365, "Governance pledge", 29);
  words(204, 392, "against a seat in Three", 27);
  rule([[384, 142], [384, 391]]);
  words(560, 159, "At the start", 19, "heading");
  words(869, 159, "At recess", 19, "heading", "teal");
  words(1195, 159, "Play resumes", 19, "heading");
  rule([[421, 247], [421, 181], [1331, 181], [1331, 247]], "gold", 3);
  plaque("public", 564, 219, 266, "Two Praeceptors", "ink", 31, cite([print, wagerText], "LX · teachers and players, pp. 505–506 and 508",
    "Nequias and Scitus can attest to a wager about a pledge and a seat. Nothing in that announcement gives them the terms the players discuss while the game is under way."));
  plaque("seat", 869, 219, 278, "Belli holds her seat", "teal", 31, cite([signal], "LX · the break, alternate edition p. 561",
    "Callidus returns behind Belli and catches Vis’s eye. His brief confirmation settles custody of the papers. Play has yet to decide who will sit in Three."));
  plaque("result", 1195, 219, 252, "Belli concedes", "ink", 34, cite([scraps, print], "LX · p. 510 and alternate edition p. 562, the result",
    "Callidus shows Belli charred scraps when she threatens a search. The scraps do not prove he burnt the documents. Only when she concedes does Vis take her seat."));
  words(565, 283, "To Belli alone", 23);
  plaque("promise", 565, 332, 266, "Vis offers a draw", "red", 31,
    pact("the private terms", "Vis has already conceded to Emissa. Now he offers Belli a draw if she returns the census papers and Callidus confirms he has them all. A draw would leave Belli in Three."), "round");
  sketch("papers", "Papers to Callidus", [869, 311],
    "M-64 -24 V45 H50 V35 H62 V-44 H-44 V-34 H-54 V-24 Z M-44 -34 V34 H50 M-54 -24 V39 H39", "teal", "paper",
    pact("the recess", "Vis sees Callidus signal that he has the census papers. He delays resuming play so Callidus can hide them. The exchange took place out of sight. Belli still holds her seat."));
  for (const [i, end] of [45, 28, 43, 9].entries()) rule([[842, 287 + 14 * i], [869 + end, 287 + 14 * i]], "teal", 3);
  put({ mark: "link", id: "handoff", from: "promise", to: "papers", arrow: "end", weight: 6, tint: "teal",
    name: "Belli keeps her part", ...pact("the handoff", "Belli acts on the private bargain while play is suspended.") });
  words(869, 391, "Callidus has the papers.", 27, "caption", "teal");
  rule([[947, 320], [984, 320], [997, 300]], "red", 5);
  rule([[1010, 339], [1023, 320], [1053, 320]], "red", 5);
  plaque("broken", 1195, 320, 263, "Vis plays on", "red", 37, pact("the resumed match",
    "Vis rebukes Belli for betraying a confidence. He keeps faith with Callidus by breaking his promise to Belli."), "round");
  words(1195, 391, "A promise broken", 25, "caption", "red");
  rule([[49, 413], [1350, 413]], "gold", 2.4, "double");

  words(196, 449, "I · LX · Two games", 19, "heading");
  plaque("first-game", 196, 494, 303, "Vis yields to Emissa", "ink", 26,
    cite([print, first], "LX · the mess, pp. 502–504",
      "Emissa is the opponent Vis concedes to. He expects to lose that game. Resetting the stones lets him turn a display of weakness into a challenge to the stronger player."));
  rule([[364, 432], [364, 528]]);
  words(530, 449, "I · Seven’s dormitory", 19, "heading", "red");
  plaque("records", 530, 494, 288, "Vis reads the papers", "red", 25,
    cite([print], "LXI–LXII · Seven’s dormitory, pp. 517–518",
      "After practice Callidus changes course on the way to the mess. He checks that the floor is empty before showing Vis the papers. The signal had to stand for the handoff. Now Vis reads the accounts of deaths for himself."));
  rule([[694, 432], [694, 528]]);
  volume = 1;
  words(863, 449, "II · III · The threat", 19, "heading");
  plaque("census", 857, 494, 313, "Deaths in the Iudicium", "ink", 25,
    cite([second], "III · Vis speaks privately to Ericius, pp. 29–30",
      "The papers documented the deaths of students. Vis tells Ericius that Callidus showed Belli the record to protect her. Belli threatened to take it to her father unless Callidus fell back to Seven. The Censor hears this explanation only after his son has died."));
  rule([[1020, 432], [1020, 528]]);
  words(1186, 449, "II · XLII · Bedpost", 18, "heading", "teal");
  sketch("bedpost", "A hollow bedpost", [1080, 497],
    "M-25 -29 H25 V-20 H-25 Z M-20 -12 H-10 V16 H10 V-12 H20 V29 H-20 Z", "teal", "paper",
    cite([cache], "XLII · Callidus’s bed, p. 378",
      "Vis unscrews the cap of the bedpost and retrieves the documents inside. He identifies them by the pressure Belli put on Callidus. The find answers a question the earlier scene left open. The reader can follow the papers after the signal at recess."));
  words(1229, 490, "Vis retrieves", 24, "label", "teal");
  words(1229, 517, "the papers.", 24, "label", "teal");
  rule([[49, 544], [1350, 544]], "gold", 2.4, "double");

  words(700, 589, "II · Whose voice do they know?", 42, "title");
  words(267, 633, "III · The funeral", 21, "heading");
  words(700, 633, "XXXIII · Emissa", 21, "heading");
  words(1129, 633, "LXXX · The Cascade", 21, "heading");
  const pyre = note => cite([funeral, second], "III · Ericius’s eulogy, pp. 23–25", note);
  sketch("pyre", "A symbolic pyre", [143, 715],
    "M-44 29 Q-63 3 -29 -35 Q-29 -13 -17 -9 Q-2 -25 1 -65 Q32 -36 22 -11 Q33 -12 42 -30 Q57 5 43 29 Z",
    "red", "orange", pyre("Vis and Eidhin stand together while Ericius speaks. The pyre is symbolic. The body of his son lies elsewhere in the Necropolis."));
  rule([[87, 758], [199, 752], [88, 750], [200, 761]], "gold", 4);
  words(143, 793, "An empty pyre", 22);
  sketch("crypt", "The family crypt", [386, 716],
    "M-81 41 H81 V-8 C81 -79 -81 -79 -81 -8 Z M-62 41 V-8 C-62 -58 62 -58 62 -8 V41 M-43 23 H43 L48 0 H-48 Z M-48 0 L-39 -10 H39 L48 0",
    "teal", "teal", pyre("Callidus’s body already lies in the family crypt. Vis has asked to see him and been refused. The funeral gives a reason to ask about him when other dead people here begin to wake. The crypt gives no record of who can be woken."));
  words(386, 793, "Callidus lies here.", 22, "caption", "teal");
  plaque("chamber", 700, 700, 322, "A prisoner speaks", "ink", 32, cite([second, recap], "XXXIII · from Belli’s grave, pp. 295–308",
    "Emissa puts an amulet on a chained corpse. Antonius opens his eyes. Vis can see that much for himself. The account of Callidus claiming Vis’s identity to save him depends on what Antonius remembers."), "round");
  words(700, 763, "Emissa shows Vis how Military", 22);
  words(700, 792, "keeps the dead in service.", 22);
  const greeting = cite([second, close], last,
    "Eidhin looks past Vis and smiles for the first time since the Iudicium. A familiar voice comes from behind Vis before he can turn. Callidus fits that shared memory. The page gives no identifying words for him, Aequa or Ulciscor. The speaker remains unnamed.");
  plaque("greeting", 1129, 702, 240, "Callidus?", "teal", 51, greeting);
  for (const sign of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = 1129 + sign * (125 + i * 23), height = 32 + i * 15;
    put({ mark: "shape", at: [x, 702], path: "M0 -" + height + " Q" + (sign * 36) + " 0 0 " + height, tint: "teal", weight: 4 });
  }
  words(1129, 774, "Eidhin smiles. Vis hears a voice.", 23);
  words(1129, 802, "The voice names Vis alone.", 23);
  const pair = (prefix, x, accounts) => {
    for (const [who, dx, tint] of [["Vis", -21, "teal"], ["Eidhin", 21, "red"]]) {
      put({ mark: "dot", id: prefix + "-" + who.toLowerCase(), name: who + (prefix === "before" ? " at the pyre" : " at the Cascade"),
        at: [x + dx, 851], r: 14, tint, shape: "circle", ...accounts[who] });
    }
    words(x, 900, "Vis and Eidhin", 27, "label");
  };
  pair("before", 267, {
    Vis: pyre("Vis cannot see Callidus. The funeral therefore asks him to stand for a public rite that offers no private farewell. Ericius will question the survivor away from the crowd."),
    Eidhin: cite([funeral, second], "III · the two mourners, pp. 23–25",
      "Eidhin stands with the young man whose life Callidus helped save. Remember his place beside Vis when an unexpected smile directs the reader’s attention past Vis at the end."),
  });
  pair("after", 1129, {
    Vis: cite([second, close], "LXXX · the crowd, p. 707",
      "A woman first calls out to Diago. He sees his mother and sister and goes to them without asking after his father or Cari. The next speaker uses Vis, the name his Academy friends knew."),
    Eidhin: cite([second, close], "LXXX · objections and awakening, pp. 704–707",
      "The proposed Cascade starts from three iunctii. Eidhin objects. Later Vis notices him looking over his shoulder. A smile is evidence that Eidhin sees someone he recognises. Vis has no time to turn and make the same check."),
  });
  put({ mark: "link", id: "mourners", name: "The same two mourners", from: "before-eidhin", to: "after-vis",
    tint: "teal", arrow: "none", weight: 3.5, line: "dashed", ...cite([funeral, second], "III and LXXX · Necropolis",
      "At the funeral the two young men can hear a named speaker but cannot see their friend. At the Cascade one hears a voice while the other appears to see its owner. Their different lines of sight leave the final identification open.") });
  words(700, 900, "Vis in teal · Eidhin in red", 26, "caption", "teal");
  return read("-witnesses", "Vis and Callidus",
    "Read across the recess twice. The papers move first. Only later does the seat change hands. Below, follow Vis and Eidhin from the pyre to the Cascade. The middle row follows the documents into the next book. The paired dots below mark who can see and who can only hear. Select the voice to weigh the case for Callidus.",
    { chart: "diagram", archetype: "board", spec, cartouche: [214, 97], subtitle: "A promise and a voice" });
}
write(witnesses());
