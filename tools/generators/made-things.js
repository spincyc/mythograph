// node tools/generators/made-things.js [data/made-things[-land]]
// The two halves of the device and the two drawings of Shelf Hall share
// their geometry. Only the travellers and the terms of admission change.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { group, shape, place, ring, arc, box, ribbon, smooth, times } = K;
const F = require("../kit/figures");
const { panel } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const plates = require("../../data/plates/worldbooks.json");
const groupId = "made-things", novella = "Made Things", story = "Precious Little Things";
const urls = id => plates[id].sources.map(([, url]) => url);
const made = urls(groupId), precious = urls("precious-little-things");
const meta = {
  title: novella, author: "Adrian Tchaikovsky", category: "Science fiction",
  companion: groupId, preview: [0, 0, 1400, 960],
};
const stories = (city, tower, a = [], b = []) => [
  { title: novella, sources: city, limits: "PT numbers refer to the Google Books preview. The purpose of the delegation and the peril beneath the city come from Publishers Weekly. The preview gives no continuous journey underground.", routes: a },
  { title: story, sources: tower, limits: "Pages refer to the printed folios in Tor.com Short Fiction, Fall 2019. Tam’s climb takes a day. The year before Liat rides the lift is time spent growing up. The ride itself goes untimed.", routes: b },
];

// Use the board palette for the engravings so that the same outlines are
// legible as pen strokes, pale lines on dark paper and monochrome rulings.
function board() {
  const spec = [];
  let books = [novella];
  const add = mark => spec.push({ ...mark, books });
  const text = (x, y, text, size, style = "label", tint) =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, tint = "ink", weight = 1.3) => add({ mark: "rule", points, tint, weight });
  const claim = (id, name, locator, refs, note) => ({ id, name, locator, refs, note });
  const card = (x, y, w, title, size, evidence, style = {}) =>
    add({ mark: "card", box: [x - w / 2, y - 27, w, 54], title, size, shape: "plain", ...style, ...evidence });
  const draw = (points, tint = "ink", fill, weight = 2, evidence) =>
    add({ mark: "shape", points: points.map(p => p.map(K.round)), tint, fill, weight, ...evidence });
  const disc = (x, y, r, tint, fill, weight, evidence) =>
    draw(arc(x, y, r, r, 0, 360, r > 50 ? 64 : 20), tint, fill, weight, evidence);
  const mirror = make => [-1, 1].forEach(sign => make(sign, dx => 700 + sign * dx));

  add({ mark: "band", box: [954, 427, 386, 188], line: "dashed", tint: "ink" });
  card(250, 78, 358, "Coppelia’s job", 35,
    claim("job", "Coppelia’s job", "Pan Macmillan · synopsis, PT45, PT50", [0, 2, 3],
      "A crime boss forces the thief of Fountains Parish into a palace job. She already knows where Ferrulio’s crew gathers before a heist. The majordomo admits the crew after recognizing Doublet."));
  text(250, 126, "Break into a mage’s palace", 23, "caption");
  card(1150, 78, 390, "Her companions", 35,
    claim("partners", "The homunculi", "Tchaikovsky · Made Things, final synopsis paragraph", [1],
      "Coppelia knows how to work a puppet. The homunculi she works with came to the city on their own errand. She had no hand in making them."));
  text(1150, 126, "They have an errand of their own", 23, "caption");
  for (const x of [250, 1150]) rule([[x - 175, 162], [x + 175, 162]], "gold", 1.8);

  // A single clickable seal. Its engraved figure is an emblem, with an
  // empty centre in the chest, like the hole left by a missing answer.
  const cy = 400;
  disc(700, cy, 197, "ink", "paper", 4,
    claim("golem", "One golem", "PT55, PT61", [4, 5],
      "The crew examines the golem at close range. Rosso wants to know its weight. Arc later asks what danger it poses. Both questions concern the same find. The design of the seal is imaginary."));
  disc(700, cy, 188, "gold", "gold", 2);
  disc(700, cy, 169, "ink", "paper", 2);
  for (let a = 0; a < 360; a += 10) {
    const pt = (r, deg) => [700 + Math.cos(K.rad(deg)) * r, cy + Math.sin(K.rad(deg)) * r];
    draw([pt(173, a), pt(179, a - 1.3), pt(185, a), pt(179, a + 1.3), pt(173, a)], "gold", "paper", 1);
  }
  const torso = [[0, 239], [39, 252], [42, 285], [33, 311], [70, 312], [111, 336],
    [135, 392], [122, 447], [100, 464], [77, 449], [85, 409], [73, 381],
    [49, 431], [71, 507], [61, 531], [24, 541], [0, 463]];
  draw([...torso.map(([x, y]) => [700 + x, y]), ...torso.slice().reverse().map(([x, y]) => [700 - x, y]), [700, 239]],
    "ink", "ink", 4.5);
  mirror((s, x) => {
    const tint = s === -1 ? "teal" : "red";
    const facet = pts => draw(pts.map(([u, v]) => [x(u), v]), tint, tint, 2.5);
    facet([[0, 244], [34, 256], [37, 281], [0, 291], [0, 244]]);
    facet([[0, 357], [53, 319], [100, 337], [68, 373], [41, 427], [0, 445], [0, 357]]);
    facet([[43, 444], [64, 503], [34, 524], [13, 456], [43, 444]]);
    draw([[x(9), 293], [x(27), 289]], "ink", undefined, 6);
    draw([[x(77), 375], [x(112), 343], [x(104), 397], [x(91), 407]], tint, undefined, 3);
    draw([[x(88), 410], [x(127), 400], [x(112), 443]], tint, undefined, 3);
    times(4, i => draw([[x(22 + i * 4), 361 + i * 6], [x(61 + i * 5), 334 + i * 3]], tint, undefined, 1.2));
  });
  disc(700, 389, 26, "ink", "paper", 3);
  disc(700, 389, 17, "gold", "gold", 2);
  draw([[700, 369], [707, 389], [700, 409], [693, 389], [700, 369]], "ink", "ink", 2);

  text(250, 228, "Weight", 25, "heading", "teal");
  text(1150, 228, "Danger", 25, "heading", "red");
  card(250, 291, 364, "How heavy is it?", 39,
    claim("rosso", "Rosso weighs the find", "PT55", [4],
      "Rosso has a practical question for a crew on a job. How much weight would they have to move? The question gives no measurement."));
  card(1150, 341, 372, "How dangerous is it?", 37,
    claim("arc", "Arc weighs the risk", "PT61", [5],
      "Arc asks how dangerous the golem is. A creature with plans of its own can see a threat where a thief sees a load to carry."));
  text(250, 348, "Rosso · PT55", 23, "caption");
  text(1150, 392, "Arc · PT61", 23, "caption");
  for (const [from, tint, y, x, id, locator, refs, note] of [
    ["rosso", "teal", 291, 460, "weight", "PT55", [4], "Rosso asks about the weight of the golem the crew has found."],
    ["arc", "red", 341, 940, "danger", "PT61", [5], "Arc considers the threat posed by this same golem."],
  ]) add({ mark: "link", from, to: "golem", tint, via: [[x, y], [x, cy]], weight: 3,
    ...claim(id, from === "rosso" ? "A burden" : "A threat", locator, refs, note) });

  // An empty balance with neither a weight nor a reading.
  rule([[250, 399], [250, 567]], "teal", 4);
  rule([[132, 443], [250, 415], [368, 443]], "teal", 5);
  disc(250, 415, 10, "teal", "paper", 3);
  for (const cx of [132, 368]) {
    rule([[cx - 56, 520], [cx, 443], [cx + 56, 520]], "teal", 2);
    draw([...arc(cx, 520, 56, 29, 0, 180, 20), [cx + 56, 520]], "teal", "teal", 3);
  }
  draw([[192, 584], [232, 571], [250, 527], [268, 571], [308, 584], [192, 584]], "teal", "teal", 3);

  text(1147, 466, "Publishers Weekly", 18, "heading");
  card(1050, 515, 126, "Tef", 31, claim("tef", "Tef", "Publishers Weekly · delegation", [6],
    "The reviewer names Tef as a fellow member of Arc’s delegation. Its purpose helps explain the stakes for the little people."));
  card(1242, 515, 130, "Arc", 31, claim("envoy", "Arc as envoy", "Publishers Weekly · delegation", [6],
    "Arc belongs to a delegation sent to increase its people’s numbers. The review supplies this purpose. Arc’s assessment at PT61 stands on its own."));
  add({ mark: "link", from: "tef", to: "envoy", line: "dashed", weight: 2.6,
    ...claim("delegation", "A shared mission", "Publishers Weekly · delegation", [6],
      "Tef and Arc serve on the same delegation. The reviewer distinguishes their errand from Coppelia’s inquiry with Auntie Countless.") });
  text(1147, 567, "Two envoys seeking to increase", 21, "caption");
  text(1147, 593, "their people’s numbers", 21, "caption");

  books = [story];
  const page = (id, name, locator, note) => claim(id, name, locator, [7], note);
  rule([[68, 650], [482, 650]], "gold", 2);
  rule([[918, 650], [1332, 650]], "gold", 2);
  text(700, 657, story, 23, "heading");
  text(700, 710, "What is gold worth?", 33);
  disc(700, 830, 85, "gold", "gold", 4,
    page("coin", "Steel Hat’s coin", "pp. 157–158",
      "Liat remembers Steel Hat’s anger at losing even one coin. Tam risked his life for a shaving of gold. To Liat, the giant’s anger makes the expectation of generosity look dangerous."));
  disc(700, 830, 74, "gold", "paper", 2);
  disc(700, 830, 65, "gold", "gold", 1.5);
  mirror((s, x) => {
    draw([[700, 782], [x(41), 830], [700, 878], [x(17), 830], [700, 782]], "gold", "paper", 2);
    for (const y of [813, 847]) disc(x(47), y, 4, "gold", "paper", 1.5);
  });
  card(324, 754, 445, "Tam asks for gold", 29, page("climb", "Tam’s climb", "pp. 143–145",
    "The gold letters are long gone from the fallen book. Tam spends a day on the wall of Shelf Hall in hopes of winning gold for his child."));
  text(324, 800, "A day on the wall · p. 143", 21, "caption");
  card(324, 856, 444, "Gold for a pupil", 29, page("bargain", "The Folded Woman’s offer", "pp. 145–146",
    "The Folded Woman admires Tam’s determination. She offers gold on condition that his child come to study on the Shelf. He melts the shaving and fits the gold into the carved wood."));
  text(324, 905, "The Folded Woman’s price · p. 146", 21, "caption");
  card(1076, 754, 445, "Liat sees a warning", 29, page("warning", "Liat’s judgment", "pp. 155–158",
    "The giants look rich enough to share. Steel Hat’s reaction to a lost coin persuades Liat that her people would be taking a risk if they counted on that."));
  text(1076, 800, "A giant’s anger · p. 157", 21, "caption");
  card(1076, 856, 445, "Send our people out", 29, page("council", "Liat’s proposal", "pp. 158–159",
    "Liat asks the council to send people into the giants’ world to learn their ways and magic. She names no members of a future delegation."));
  text(1076, 905, "A proposal to the council · p. 159", 21, "caption");
  return {
    ...meta, id: groupId, name: "One golem", sources: [...made, ...precious],
    note: "Select the golem to bring Rosso’s question and Arc’s later assessment together. The dashed margin adds the reviewer’s account of the delegation. In the prequel, a coin presents another problem of judgment. What looks like wealth enough to share can also be a warning.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 95], spec },
    books: stories(made, precious),
  };
}

const gold = "#eab243", ash = "#a4784c", oak = "#855035", lamp = "#ffe4a1";
const green = "#316760", red = "#963b31", bone = "#f2e2bb", iron = "#574237";
const plank = (x, y, w, h, tint = ash) => shape(box(x, y, w, h), "roof", tint);
const band = (points, w, tint) => shape(ribbon(points, w), "scaffold", tint);
const pin = (x, y, r, tint = gold) => shape(ring(x, y, r, r, 10), "metal", tint);

// Homunculi have articulated wooden limbs. Draw the same Tam on the
// stonework and on the platform. Liat has fine gold set into the wood.
function woodfolk(x, floor, pose) {
  const climbing = pose === "climb", liat = pose === "liat";
  const tone = liat ? "#c98741" : ash;
  const leg = (s, knee, foot) => group(
    band([[s * 6, -39], knee, foot], 8, tone), pin(...knee, 4.5, oak),
    plank(foot[0] - 7, foot[1] - 4, 11, 5, iron));
  const arm = (s, elbow, hand) => group(
    band([[s * 10, -60], elbow, hand], 6, tone),
    pin(s * 10, -60, 4.5, oak), pin(...elbow, 3.6, oak), pin(...hand, 4, tone));
  return place(group(
    leg(-1, climbing ? [-23, -27] : [-7, -22], climbing ? [-17, -9] : [-9, 0]),
    leg(1, climbing ? [1, -22] : [7, -22], climbing ? [-6, 0] : [10, 0]),
    plank(-4, -75, 8, 14, oak), plank(-10, -62, 20, 26, tone),
    shape([[-11, -85], [8, -85], [12, -76], [8, -68], [-8, -68], [-12, -74]], "roof", tone),
    liat && [
      band([[-9, -81], [0, -78], [9, -81]], 2.6, lamp),
      band([[-7, -59], [6, -52], [-6, -45], [7, -39]], 3, lamp),
      pin(0, -81, 3), pin(0, -51, 3.4),
    ],
    pin(-7, -75, 1.8, iron),
    arm(-1, climbing ? [-22, -67] : [-16, -47], climbing ? [-29, -85] : [-20, -39]),
    arm(1, climbing ? [11, -48] : [17, -49], climbing ? [-16, -41] : [20, -39])
  ), x, floor);
}

function paperWoman(x, y) {
  const fold = (pts, tint = bone) => shape(pts, "interior", tint);
  return place(group(
    fold([[-23, 0], [2, -57], [27, 0], [4, -9]]),
    fold([[2, -57], [4, -9], [27, 0]], "#c5a96c"),
    fold([[-22, -64], [19, -57], [-2, -29]]),
    fold([[-6, -60], [-39, -40], [-25, -36]], lamp),
    fold([[-13, -78], [5, -88], [18, -75], [-3, -56]]),
    fold([[18, -75], [2, -76], [-3, -56]], "#d4b579"),
    pin(-6, -73, 2, iron), pin(-38, -44, 5),
    times(5, i => band([[-10 + i, -60 + i * 4], [8 - i, -56 + i * 4]], 1.3, gold))
  ), x, y);
}

// A platform hangs from the braided line. The
// suspension points and colours belong to the illustration.
function lift(x, y, returning) {
  return group(
    band([[x, 200], [x, y - 149]], 7, oak),
    times(12, i => band([[x - 3, 205 + i * 9], [x + 3, 210 + i * 9]], 2, bone)),
    pin(x, y - 145, 10, iron), pin(x, y - 145, 6),
    [-1, 1].map(s => band([[x, y - 140], [x + s * 80, y]], 3, oak)),
    returning ? [woodfolk(x - 20, y, "tam"), woodfolk(x + 21, y, "liat")] :
      [F.person(x - 17, y, { dress: "robe", scale: 5.1, tint: green }),
       F.person(x + 17, y, { dress: "robe", scale: 5.1, tint: red, flip: true })],
    plank(x - 87, y, 174, 11, oak), plank(x - 81, y + 11, 162, 6, ash),
    times(7, i => pin(x - 72 + 24 * i, y + 5, 2.3))
  );
}

function book(x, y) {
  const page = (a, b) => [[x, y - 98 + a], [x + 55, y - 81 + b], [x + 174, y - 64 + b], [x + 231, y - 47 + a]];
  return group(plank(x - 6, y - 13, 249, 13, oak),
    shape([...page(0, 0), [x + 232, y - 13], [x, y - 13]], "interior", bone),
    times(6, i => band(page(7 + i * 3, 7 + i * 6), 1.1, ash)),
    band(page(-3, -3), 12, ash));
}

function hall(x, returning) {
  const floor = 828, shelf = 190;
  // Draw the irregular ends of the stones as handholds at Tam’s scale.
  const blocks = times(12, i => {
    const y = 217 + 51 * i, edge = 121 + [8, 2, 16, 5, 12][i % 5];
    const stone = [[36, y], [edge - 4, y], [edge, y + 8], [edge - 2, y + 46], [edge - 11, y + 50], [36, y + 50]];
    return group(shape(stone, "masonry", ["#b7ab9a", "#c6bdab", "#a49a86"][i % 3]),
      shape([[edge - 4, y], [edge, y + 8], [edge - 2, y + 46], [edge - 13, y + 50], [edge - 11, y + 10]],
        "foundation", "#877663"),
      K.line([[49, y + 13], [58, y + 19], [54, y + 27], [75, y + 27]], 1, "wall", 1.5));
  });
  return place(group(
    blocks,
    plank(34, shelf, 429, 19, oak), plank(34, shelf + 19, 429, 8),
    times(8, i => pin(50 + 56 * i, shelf + 9, 3)),
    shape([[38, 227], [38, 289], [110, 227]], "roof", oak),
    plank(34, floor, 429, 17), plank(34, floor + 17, 429, 8, oak),
    book(192, floor),
    paperWoman(240, shelf),
    lift(345, 474, returning),
    returning ? [
      shape(K.arrow([[438, 396], [438, 338], [438, 283]]), "metal", green),
      // Echo the coiling gold shaving on Liat’s cheek.
      pin(367, 391, 4), pin(367, 391, 2, lamp),
    ] : [
      woodfolk(156, 528, "climb"),
      shape(K.arrow([[438, 283], [438, 338], [438, 396]]), "metal", red),
    ]
  ), x, 0);
}

// Isolate the palace threshold at human scale. PT50 permits a descent
// into the cellars, but neither a floor plan nor a tunnel to the streets.
function palace() {
  const gate = 474;
  return group(
    K.wall(1065, 326, 280, gate - 326, { stuff: "brick", tint: "#dec095" }),
    K.battlement(1065, 326, 280, { n: 8, h: 18, tint: "#cda674" }),
    K.arch(1080, 350, 90, 124, { tint: iron }),
    K.arch(1091, 362, 68, 112, { tint: "#f4d896" }),
    K.times(3, i => K.window(1194 + 49 * i, 345, 29, 59, { tint: lamp })),
    F.person(1117, gate, { scale: 4.3, pose: "walk", tint: ash }),
    F.person(1153, gate, { scale: 4.3, pose: "walk", tint: oak }),
    F.person(1249, gate, { scale: 4.3, dress: "robe", pose: "point", flip: true, tint: green }),
    plank(1040, gate, 320, 18), plank(1040, gate + 18, 320, 8, oak),
    K.wall(1040, 563, 320, 265, { stuff: "brick", tint: "#ab8f70" }),
    K.arch(1060, 581, 280, 247, { style: "vault", tint: "#645246" }),
    K.stairs(1118, 828, 206, 228, 12, { tint: "#cda879" }),
    plank(1039, 828, 322, 16, oak), plank(1039, 844, 322, 9),
    F.person(1281, 638, { scale: 4.3, flip: true, tint: ash, pose: "walk" }),
    F.person(1212, 714, { scale: 4.3, flip: true, tint: oak, pose: "walk" }),
    F.person(1144, 790, { scale: 4.3, flip: true, tint: ash, pose: "walk" })
  );
}

function land() {
  const anchors = {
    book: [166, 824], bargain: [166, 190],
    lift: [688, 824], school: [688, 190],
    gate: [1304, 480], cellar: [1090, 828],
  };
  const { book, bargain, lift, school, gate, cellar } = anchors;
  const first = [book, [194, 705], [181, 594], [207, 471], [186, 345], bargain];
  const second = [lift, [688, 495], school];
  const third = [gate, [1291, 523], [1190, 565], [1105, 650], [1082, 748], cellar];
  const way = (pts, tint) =>
    shape(K.arrow(pts, { tail: 5, neck: 8, head: 23, length: 26 }), "roof", tint);
  // A fine metallic thread follows the bargain across the two illustrations.
  // It ends at Liat’s filigree and is deliberately separate from the routes.
  const thread = smooth([[202, 146], [180, 143], [194, 165], [283, 174], [356, 135], [452, 134], [492, 195],
    [464, 244], [431, 227], [454, 214], [530, 261], [581, 277], [636, 242], [742, 265],
    [767, 302], [737, 315], [750, 287], [790, 294], [822, 349], [867, 391]], 9);
  const scene = group(hall(0, false), hall(500, true), palace(),
    band(thread, 3.4, gold), way(first, red), way(second, green), way(third, red));
  const point = (at, dx, dy) => ({ at, offset: [dx, dy], major: true, kind: "illustrated" });
  const places = {
    settlements: {
      "Stripped book": point(book, 0, 66), "Shelf": point(bargain, -28, -30),
      "Lift": point(lift, 0, 66), "Shelf school": point(school, -22, -30),
      "Palace wall": point(gate, -102, 56), "Cellars": point(cellar, 0, 62),
    },
    titles: {
      "A day on the wall": [250, 60, 0, 27, "region"],
      "Tam climbs alone": [250, 91, 0, 22, "warning"],
      "The lift descends": [337, 551, 0, 22, "warning"],
      "Tam hides": [337, 597, 0, 23, "plain"],
      "Gold for his child": [307, 897, 0, 21, "warning"],
      "A place to study": [750, 60, 0, 27, "region"],
      "Tam and Liat ride": [750, 91, 0, 22, "warning"],
      "The lift rises": [840, 551, 0, 22, "warning"],
      "Others risk refusal": [840, 597, 0, 20, "plain"],
      "Liat has a summons": [840, 642, 0, 22, "warning"],
      "After a year of growth": [839, 897, 0, 20, "plain"],
      "The palace": [1200, 242, 0, 27, "region"],
      "The majordomo lets them in": [1200, 280, 0, 20, "warning"],
      "The crew enters": [1250, 897, 0, 21, "warning"],
    },
    regions: {
      "Tam climbs": panel(0, 0, 500, 960), "Liat rides": panel(500, 0, 1000, 960),
      "The palace": panel(1000, 0, 1400, 960),
    },
  };
  const visit = (id, place, label, locator, note, item, link) => ({
    id, place, label, locator, refs: [0], note, links: [{ label: link, hash: "#made-things?item=" + item }],
  });
  const trail = (name, tint, note, ...visits) => ({
    name, tint, major: true, note, refs: [0], stops: visits.map(v => v.place), visits,
  });
  const crew = trail("Doublet and the crew", red,
    "PT50 · The majordomo sees brown smocks and a face he knows. That is enough to get the crew into the cellars.",
    visit("crew/wall", "Palace wall", "A familiar face", "PT50",
      "PT50 · The majordomo recognizes Doublet’s face among the brown smocks. A familiar face gives the crew a way in.", "job", "Coppelia’s job"),
    visit("crew/cellars", "Cellars", "Below the palace", "PT50",
      "PT50 · The crew gains access to the cellars. The preview stops short of tracing any further descent.", "golem", "What the crew finds"));
  const climb = trail("Tam climbs", red,
    "pp. 143–146 · Tam wants gold for a child he is making. The Folded Woman sees in his climb a quality she looks for in a magician.",
    visit("tam/book", "Stripped book", "The gold is gone", "p. 143",
      "p. 143 · Others have already stripped the gold letters from the book. Tam digs his fingers between the stones and freezes as a platform descends past him.", "climb", "A day on the wall"),
    visit("tam/offer", "Shelf", "An unexpected price", "pp. 145–146",
      "pp. 145–146 · Tam offers his labour. The Folded Woman asks him instead to send his child here to study. She gives him a shaving of gold.", "bargain", "The Folded Woman’s offer"));
  const ride = trail("Tam and Liat ride", green,
    "pp. 146–149 · Tam fits gold to the carved body. The Source gives it life. After a year of growth, Liat goes to the Shelf with her father.",
    visit("liat/lift", "Lift", "A child sent for", "pp. 147–149",
      "pp. 147–149 · Tam names her Liat when the Source brings her to life. A year passes before they ride. Other hopefuls risk rejection. The Folded Woman has already called for Liat.", "bargain", "Why Liat can stay"),
    visit("liat/school", "Shelf school", "A pupil of magic", "pp. 148–150",
      "pp. 148–150 · Despite the gold filigree, Liat looks poor beside the other students. By her third year of study it is Tam whose joints have warped.", "warning", "What Liat learns about wealth"));
  const passage = (route, points) => ({
    from: route.stops[0], to: route.stops[1], directed: true, via: points.slice(1, -1),
  });
  const city = [made[3]];
  return {
    ...meta, id: groupId + "-land", name: "Who gets in?", scene, anchors, places,
    geography: { chart: "land", survey: true, climate: "none", allEstimated: true, panels: { x: [500, 1000] }, cartouche: [1200, 59] },
    land: { coast: [] }, sources: [...city, ...precious],
    note: "Read Shelf Hall twice, from floor to Shelf. Tam’s climb wins gold on condition that his child study there. Follow the fine gold thread from the Folded Woman to Liat. The arrows follow movement. At right the crew gains admission to a palace on the strength of a familiar face. These are schematic illustrations at different scales. The stairs, costumes and proportions are imagined. There is no trail between the stories.",
    passages: [passage(crew, third), passage(climb, first), passage(ride, second)],
    books: stories(city, precious, [crew], [climb, ride]),
  };
}

function write(dir, sheet) {
  const { spec } = writeSheet(dir, sheet);
  // writeSheet checks unexpanded drawing points. Preserve the place anchors
  // for the compiler after those checks so both paths use the same points.
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    const keys = new Map(Object.entries(sheet.anchors).map(([name, point]) => [point, name]));
    const places = JSON.stringify(sheet.places, (_, value) => keys.get(value) ?? value);
    writeJSON(path.join(dir, map.places), JSON.parse(places));
  }
  const [world] = require("../data").compile({ spec }).worlds;
  const { renderThumbSVG, plateLimit } = require("../build");
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error("Plate too large for " + world.id);
  console.log(world.id, bytes, "/", plateLimit(world));
}

const dir = process.argv[2];
for (const sheet of [board(), land()]) {
  if (!dir || path.basename(dir) === sheet.id) write(dir || path.join("data", sheet.id), sheet);
}
