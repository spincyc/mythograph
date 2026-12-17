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
const sample = "https://samples.overdrive.com/?crid=9fecf24d-9fcf-4802-b619-37049d589ac5&.epub-sample.overdrive.com";
const made = [...urls(groupId).slice(0, 7), sample], precious = urls("precious-little-things");
// A query can give several passages. Cite the results once and identify
// each passage by PT number on the visit or claim that uses it.
const indexed = sources => (query, page = 1) => {
  const params = new URLSearchParams({ id: "3IKODwAAQBAJ", pg: "PT" + page, vq: query });
  const url = "https://books.google.com/books?" + params;
  if (!sources.includes(url)) sources.push(url);
  return sources.indexOf(url);
};
const meta = {
  title: novella, author: "Adrian Tchaikovsky", category: "Science fiction",
  companion: groupId, preview: [0, 0, 1400, 960],
};
const stories = (city, tower, a = [], b = []) => [
  { title: novella, sources: city, limits: "The UK OverDrive sample reaches Shallis’s entrance in chapter 2. PT numbers locate separate passages in the US ebook on Google Books. A scene can appear under two numbers. The closing sentence is at PT110 and PT122. The passages show the second raid but leave parts of the capture and escape untraced.", routes: a },
  { title: story, sources: tower, limits: "Pages refer to the printed folios in Tor.com Short Fiction, Fall 2019. Tam’s climb takes a day. The year before Liat rides the lift is time spent growing up. The ride itself goes untimed. The council’s last proposal gives no itinerary.", routes: b },
];

// Use the board palette for the engravings so that the same outlines are
// legible as pen strokes, pale lines on dark paper and monochrome rulings.
function board() {
  const spec = [], pt = indexed(made);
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
    claim("partners", "The homunculi", "Tchaikovsky · Made Things, final synopsis paragraph and Made Things ch. 1 · the rolling file", [1, 7],
      "Coppelia works a puppet by its strings. Her partners choose when to show themselves, rolling a file to bring her face level with theirs. She did not make them, though she can now assemble parts of new bodies."));
  text(1150, 126, "They have an errand of their own", 23, "caption");
  for (const x of [250, 1150]) rule([[x - 175, 162], [x + 175, 162]], "gold", 1.8);

  // A single clickable seal. Its engraved figure is an emblem, with an
  // empty centre in the chest, like the hole left by a missing answer.
  const cy = 400;
  disc(700, cy, 197, "ink", "paper", 4,
    claim("golem", "One golem", "PT55, PT61, PT106, PT110", [4, 5, pt("Shallis", 61), pt("golem's head", 106), pt("hoard", 110)],
      "Rosso asks about weight. Effl fears a puppet under the magicians’ control. When the head falls, a figure with a spear and screwdriver leaps out. A metal head supports the colony’s hoard in the last sentence. The seal is imaginary."));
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
  card(1150, 341, 372, "Is it like us?", 39,
    claim("arc", "Arc and Effl", "PT61", [5, pt("Arc", 61), pt("Shallis", 61)],
      "Arc wants to rescue Moppet. He starts to speak about the golem. Effl the Scrimshander cuts in with a warning. She expects the magicians to control it as they would a puppet, a fate she fears for her people too."));
  text(250, 348, "Rosso · PT55", 23, "caption");
  text(1150, 392, "Effl warns Arc · PT61", 23, "caption");
  for (const [from, tint, y, x, id, locator, refs, note] of [
    ["rosso", "teal", 291, 460, "weight", "PT55", [4], "Rosso asks about the weight of the golem the crew has found."],
    ["arc", "red", 341, 940, "danger", "PT61", [5, pt("Shallis", 61)], "Arc raises the subject. Effl thinks this golem could be a dangerous instrument in the magicians’ hands."],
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

  text(1147, 466, "The colony · Ch. 2", 18, "heading");
  card(1050, 515, 126, "Tef", 31, claim("tef", "Tef", "Ch. 2 · Tef remembers Orvenizzo and the spread of the colonies", [7],
    "Tef has passed through five human cities on her way to Loretz. She remembers why the magicians sent them out. If more treasure seekers come and the Tower falls, another colony might survive."));
  card(1242, 515, 130, "Arc", 31, claim("envoy", "Arc as envoy", "Ch. 2 · the Beetle Chamber and Publishers Weekly · delegation", [7, 6],
    "Arc acts out his theft of a razor for the little colony. Only he and Tef have much taste for stealing, a perilous pursuit when their orders require secrecy. Publishers Weekly calls them members of a delegation."));
  add({ mark: "link", from: "tef", to: "envoy", line: "dashed", weight: 2.6,
    ...claim("delegation", "A shared mission", "Publishers Weekly · delegation and Made Things ch. 2 · why the colonies spread", [6, 7],
      "Publishers Weekly describes a delegation sent to increase its people’s numbers. Tef recalls the larger aim. The colonies need enough local magic to bring more bodies to life, in case the Tower itself is lost.") });
  text(1147, 567, "Find magic to give life", 21, "caption");
  text(1147, 593, "far from the Tower", 21, "caption");

  books = [story];
  const page = (id, name, locator, note) => claim(id, name, locator, [made.length], note);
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
    "The giants’ gear survives the discharge at the Base. Liat proposes colonies around charged devices, then asks the council to send people into the giants’ world to learn their ways and magic. She names no members of a future delegation."));
  text(1076, 905, "A proposal to the council · p. 159", 21, "caption");
  return {
    ...meta, id: groupId, name: "One golem", sources: [...made, ...precious],
    note: "Select the golem to compare Rosso’s question with Effl’s warning to Arc, then see what happens to the head. Select Tef for the threat to the Tower in chapter 2. The dashed link adds the reviewer’s account of the delegation. In the prequel, a coin presents another problem of judgment. What looks like wealth enough to share can also be a warning.",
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

const slate = "#354958", silver = "#a2b2b1";
const way = (points, tint) =>
  shape(K.arrow(points, { tail: 3.3, neck: 4.5, head: 13, length: 16 }), "roof", tint);
const rule = (a, b, y) => band([[a, y], [b, y]], 1.8, oak);

// A raven with the notch of its beak picked out against the sky. The
// red bead and coil at the saddle identify the one-eyed Fabricker.
function raven(x, y, scale, riders = false) {
  const feather = (pts, tint = slate) => shape(pts, "interior", tint);
  return place(group(
    feather([[-24, -7], [-43, -26], [-60, -31], [-47, -16], [-55, -18], [-35, 2]], iron),
    feather([[-55, 14], [-20, -3], [5, -7], [23, -17], [30, -16], [35, -12], [46, -10],
      [51, -5], [34, -5], [25, 4], [12, 10], [-14, 9], [-45, 22], [-53, 22]]),
    pin(30, -11, 1.9, lamp),
    riders && [
      plank(-19, -8, 30, 4, oak),
      place(woodfolk(0, 0, "liat"), -13, -8, { scale: 0.24 }),
      feather([[-6, -6], [0, -19], [-1, -25], [7, -25], [6, -16], [10, -9], [-1, -2]], silver),
      pin(5, -22, 2, red), band([[3, -10], [-2, -5], [0, -1], [6, -1], [8, -6]], 3, silver),
      band([[-19, -19], [-8, -14], [-12, -6]], 1.5, bone),
    ],
    feather([[-12, 2], [-40, -22], [-72, -28], [-83, -24], [-57, -17],
      [-79, -13], [-53, -9], [-70, -3], [-45, -2], [-52, 4], [-27, 9]]),
    K.line([[-70, -23], [-39, -14], [-20, 1], [-42, -8], [-64, -12]], 0.9)
  ), x, y, { scale });
}

// The gilding bridges the two drawings of Shelf Hall. Red and green
// arrows trace the climb and the ride at exactly the same scale.
function shelfHall() {
  const thread = smooth([[202, 146], [180, 143], [194, 165], [283, 174], [356, 135], [452, 134], [492, 195],
    [464, 244], [431, 227], [454, 214], [530, 261], [581, 277], [636, 242], [742, 265],
    [767, 302], [737, 315], [750, 287], [790, 294], [822, 349], [867, 391]], 9);
  const halls = group(hall(0, false), hall(500, true), band(thread, 4.5, gold),
    shape(K.arrow([[166, 824], [194, 705], [181, 594], [207, 471], [186, 345], [166, 190]]), "roof", red),
    shape(K.arrow([[688, 824], [688, 495], [688, 190]]), "roof", green));
  return place(halls, 12, 47, { scale: 0.44 });
}

function sourceHall() {
  // One loaded handcart on the road. The second view shows the instant
  // after Tam has backed away from the edge of the circle.
  const road = smooth([[57, 675], [50, 745], [155, 792], [194, 833], [280, 859]], 12);
  const rays = times(12, i => {
    const a = K.rad(i * 30);
    const p = (r, t) => [334 + r * Math.cos(a + t), 779 + 0.5 * r * Math.sin(a + t)];
    return band([p(76, 0), p(93, -0.06), p(98, 0.05), p(108, 0)], 2.6, lamp);
  });
  return group(
    rule(42, 421, 468),
    plank(44, 634, 109, 8, oak), plank(52, 642, 7, 28), plank(137, 642, 7, 28),
    place(woodfolk(0, 0, "liat"), 73, 626, { scale: 0.55, turn: 90 }),
    band([[115, 631], [122, 625], [120, 620], [129, 617]], 2, gold),
    shape(ribbon(road, 19), "interior", "#caad83"),
    plank(50, 735, 67, 9), plank(108, 739, 36, 3, oak), pin(76, 745, 12, oak), pin(76, 745, 6),
    place(woodfolk(0, 0, "liat"), 59, 722, { scale: 0.55, turn: 90 }),
    place(woodfolk(0, 0, "tam"), 152, 767, { scale: 0.67, flip: true }),
    way([[145, 793], [186, 836], [234, 849]], green),
    shape(ring(334, 779, 88, 44, 42), "metal", gold),
    shape(ring(334, 779, 80, 39, 42), "metal", silver),
    shape(ring(334, 779, 71, 35, 42), "metal", slate), rays,
    F.person(334, 787, { pose: "spread", dress: "robe", scale: 13.5, tint: green }),
    band([[323, 650], [334, 685], [345, 650]], 3, gold),
    band([[334, 685], [334, 774]], 4, gold),
    times(4, i => pin(334, 699 + i * 19, 3.4, lamp)),
    raven(216, 598, 0.65),
    band([[321, 810], [313, 821], [319, 822], [301, 835]], 3, lamp),
    place(woodfolk(0, 0, "liat"), 289, 837, { scale: 0.36, turn: 90 }),
    place(woodfolk(0, 0, "tam"), 237, 879, { scale: 0.37, flip: true })
  );
}

function camp() {
  const grass = (x, y) => group(...[-1, 0, 1].map(k =>
    shape([[x - 2, y], [x + 12 * k, y - 22 + k * k * 8], [x + 3, y]], "interior", green)));
  return group(
    // The upper chamber. Cut-outs in the sheets are patterns for children.
    K.wall(489, 101, 130, 147, { tint: "#b6ab95" }),
    K.arch(540, 118, 64, 99, { tint: "#c2cfcd" }), plank(534, 216, 77, 7, ash),
    plank(487, 245, 139, 10, oak), plank(495, 220, 6, 27), plank(555, 220, 6, 27),
    shape([[495, 220], [553, 213], [565, 227], [559, 239], [498, 241]], "interior", bone),
    times(3, i => band([[505 + i * 19, 225], [512 + i * 19, 230], [506 + i * 19, 235]], 4, oak)),
    raven(705, 159, 1.1, true),
    way([[589, 193], [741, 204], [866, 271], [885, 344]], green),
    // A firelight view of the two sleepers and sentry. The small figure
    // is Liat on foot. Her route passes behind Steel Hat, away from the fire.
    plank(480, 488, 428, 5, oak),
    shape(ring(689, 420, 40, 6, 18), "interior", "#ad9067"),
    times(4, i => grass(488 + i * 17, 488)), grass(900, 488),
    F.person(588, 486, { pose: "sit", scale: 7.3, tint: ash, flip: true }),
    band([[585, 413], [578, 422], [573, 413]], 5, iron),
    place(group(band([[656, 451], [716, 439]], 9, oak), band([[656, 439], [716, 451]], 9, ash),
    shape([[658, 436], [667, 413], [680, 424], [679, 384], [693, 399], [700, 419],
      [716, 406], [710, 435], [684, 446]], "interior", red),
    shape([[673, 435], [688, 409], [692, 425], [701, 419], [698, 438], [685, 441]], "glass", gold)), 0, -31),
    F.person(704, 474, { pose: "lie", scale: 7.9, tint: green }),
    K.arch(603, 457, 23, 19, { tint: silver }), plank(600, 476, 30, 4, slate),
    pin(698, 480, 10, oak), pin(698, 480, 6, gold), band([[694, 486], [701, 478]], 2, iron),
    shape(ring(818, 427, 71, 7, 18), "interior", "#ad9067"),
    F.person(816, 426, { pose: "lie", scale: 7.6, tint: red, flip: true }),
    place(woodfolk(0, 0, "liat"), 552, 488, { scale: 0.34, flip: true })
  );
}

function base() {
  return group(
    rule(487, 901, 548),
    K.wall(484, 628, 420, 191, { tint: "#bb9974" }),
    K.arch(497, 647, 392, 172, { style: "vault", tint: "#736051" }),
    K.stairs(762, 819, 116, 105, 7, { tint: "#ceb28d" }),
    K.door(510, 712, 80, 107, { tint: oak }),
    [758, 801].map(y => plank(514, y, 71, 5, gold)),
    plank(478, 819, 432, 10, oak),
    F.person(600, 819, { pose: "walk", scale: 5.3, tint: ash }),
    F.person(645, 819, { pose: "walk", scale: 5.8, tint: green, hat: "helmet" }),
    F.person(702, 819, { pose: "point", scale: 6.2, tint: red }),
    plank(836, 676, 12, 58, bone), shape([[841, 651], [849, 666], [842, 676], [836, 668]], "glass", gold),
    plank(824, 734, 35, 5, gold),
    place(woodfolk(0, 0, "liat"), 866, 712, { scale: 0.2 }),
    band([[512, 738], [572, 701], [650, 719], [677, 689], [755, 734], [812, 696]], 3, lamp),
    K.line([[559, 712], [602, 682], [651, 719], [629, 730]], 1.4),
    pin(741, 802, 7, oak), pin(743, 802, 4, gold), plank(731, 807, 22, 4, silver),
    way([[565, 823], [660, 823], [752, 823]], red),
    // The final council has no stated room. Use the surviving gear as an
    // emblem of the proposal instead of assigning another hall.
    pin(521, 903, 21, gold), pin(521, 903, 16, oak), pin(521, 903, 12, gold),
    raven(860, 903, 0.65)
  );
}

function loretz() {
  const water = smooth([[1166, 307], [1150, 356], [1162, 431], [1157, 470]]);
  return group(
    K.skyline(958, 368, 167, { low: 17, high: 41, depth: 16, tint: "#b5946a" }),
    [0, 1, 2].map(i => {
      const x = 973 + i * 44, y = i === 1 ? 293 : 320;
      return group(K.wall(x, y, 38, 380 - y, { tint: "#bf9658" }),
        K.roof(x, y, 38, i === 1 ? 35 : 23, { style: i === 1 ? "cone" : "dome", tint: green }),
        times(3, j => K.window(x + 3 + j * 11, y + 9, 9, 23, { tint: lamp, bars: false })));
    }),
    raven(1185, 269, 0.66), way([[1113, 287], [1188, 308], [1269, 294]], slate),
    shape(ribbon(water, 21), "interior", "#779d99"),
    // Tef locates the monument only in one of the city squares.
    F.person(1323, 278, { scale: 2.65, dress: "robe", pose: "point", tint: silver, skin: silver, flip: true }),
    plank(1309, 278, 28, 6, slate), plank(1303, 284, 40, 5, iron),
    shape(ribbon([[1128, 434], [1154, 428], [1194, 433]], 17), "roof", oak),
    times(7, i => K.line([[1134 + i * 9, 425], [1134 + i * 9, 438]], 0.8)),
    // A portable box stage and the fountain against which it is set.
    shape(ring(978, 451, 25, 9, 16), "masonry", silver), plank(975, 411, 6, 39, slate),
    shape(ring(978, 413, 17, 5, 16), "metal", green),
    band([[967, 415], [963, 424], [959, 444]], 3, "#84acae"),
    F.person(1027, 453, { pose: "hold", scale: 3.6, dress: "gown", tint: green }),
    plank(1045, 437, 35, 16), place(woodfolk(0, 0, "tam"), 1063, 437, { scale: 0.21 }),
    K.line([[1061, 420], [1040, 410], [1067, 430]], 0.6),
    F.person(1100, 453, { dress: "robe", tint: slate, scale: 3.7, flip: true }),
    K.skyline(1194, 393, 161, { low: 28, high: 60, depth: 60, tint: "#95694b" }),
    K.wall(1260, 352, 88, 102, { tint: "#dcc79b" }),
    K.roof(1257, 334, 94, 33, { tint: iron }),
    plank(1260, 334, 88, 17, oak), plank(1261, 407, 87, 7, ash),
    K.window(1323, 335, 15, 15, { tint: lamp, bars: false, style: "round" }),
    K.window(1269, 361, 16, 28, { tint: lamp }), K.door(1306, 421, 26, 33),
    plank(1298, 387, 43, 4, oak), plank(1300, 391, 4, 16), plank(1334, 391, 4, 16),
    place(woodfolk(0, 0, "liat"), 1311, 387, { scale: 0.19 }),
    F.person(1326, 387, { tint: silver, scale: 1.19, plain: false }),
    way([[1017, 459], [1117, 460], [1159, 429], [1221, 434], [1243, 423]], green),
    rule(960, 1363, 532)
  );
}

// Keep the seal apart from the two views of Phenrir’s workshop. In the
// first, show how close the hatch is to the golem. In the second, bring the
// viewers down to floor level where the head and tools can be seen.
function heist() {
  const seal = group(
    shape(ring(0, 0, 43, 43, 40), "metal", gold), shape(ring(0, 0, 39, 39, 40), "interior", bone),
    [-1, 1].map(s => {
      const half = [[0, -54], [14, -49], [12, -34], [39, -26], [46, 8], [34, 22],
        [28, 16], [25, -7], [17, 13], [24, 42], [9, 49], [0, 22]];
      return shape(half.map(([u, v]) => [s * u * 0.56, v * 0.56]), "metal", s < 0 ? green : red);
    }),
    pin(0, -1, 6), pin(0, -1, 3, iron)
  );
  const head = group(
    shape([[-9, -6], [-4, -11], [5, -10], [10, -6], [8, 6], [0, 11], [-8, 7]], "metal", gold),
    shape([[-8, -4], [0, -2], [8, -4], [6, 4], [0, 9], [-6, 4]], "metal", bone),
    pin(-4, -1, 1.7, slate), pin(4, -1, 1.7, slate), band([[-3, 4], [3, 4]], 1.2, red)
  );
  const table = (x, y, w, tint) => group(plank(x, y, w, 5, tint), plank(x + 4, y + 5, 4, 14), plank(x + w - 8, y + 5, 4, 14));
  return group(
    // A thief’s introduction to the small people.
    place(group(
      F.person(963, 904, { scale: 4.3, pose: "reach", dress: "coat", tint: slate }),
      plank(980, 876, 77, 6), plank(985, 882, 5, 22), plank(1047, 882, 5, 22),
      shape([[995, 876], [995, 854], [1001, 848], [1001, 836], [1008, 836], [1008, 848],
      [1014, 854], [1014, 876]], "glass", green), plank(995, 859, 19, 9, bone),
      place(woodfolk(0, 0, "tam"), 1027, 875, { scale: 0.26 }),
      F.person(1045, 875, { scale: 1.3, tint: silver, pose: "point", plain: false })
    ), 391, -282, { scale: 0.58 }),
    // Two rooms in the Barrio. The plates, the figurine and the gilded table mark
    // successive encounters. The streets between them are unknown.
    plank(1188, 365, 49, 3, oak), pin(1196, 359, 6, bone), pin(1208, 359, 6, bone),
    F.person(1224, 365, { dress: "gown", tint: gold, scale: 1.3, plain: false }),
    table(1194, 396, 44, gold), pin(1216, 391, 5, lamp),
    // First entry, by the gate.
    place(palace(), 581, 478, { scale: 0.355 }),
    plank(955, 551, 20, 17, oak), plank(959, 548, 14, 21, bone),
    times(3, i => rule(961, 971, 554 + 4 * i)),
    way([[1047, 649], [1054, 670], [1014, 682], [974, 710], [962, 752], [962, 772]], red),
    place(seal, 1131, 627),
    // PT20 calls the room after its lantern. PT110 returns to the
    // expanded chamber. Its hoard now surrounds a second, metal face.
    plank(1244, 827, 15, 3, iron), plank(1244, 841, 15, 3, iron),
    plank(1246, 830, 11, 11, "#6dadce"), pin(1251, 835, 3, "#b2e4fa"),
    band([[1248, 827], [1251, 822], [1256, 827]], 2, iron),
    pin(1271, 843, 4, gold), pin(1263, 844, 3, silver), pin(1296, 842, 5, gold), pin(1303, 844, 3, red),
    place(head, 1282, 836, { scale: 0.89 }), plank(1260, 847, 46, 3, oak),
    // The first view of the workshop. Coppelia and the golem face each other over the
    // bench. The jointed arm is drawn large to show the wrist.
    K.wall(1192, 582, 173, 85, { tint: "#c6ac8a" }),
    K.arch(1198, 586, 162, 80, { style: "vault", tint: "#665245" }),
    F.person(1260, 666, { pose: "reach", dress: "gown", scale: 3.4, tint: green }),
    table(1273, 635, 50, ash), plank(1276, 655, 43, 4, iron),
    pin(1289, 631, 3.5), plank(1276, 632, 9, 3, silver), pin(1306, 629, 5, red), pin(1306, 628, 2.4, lamp),
    band([[1331, 632], [1323, 665]], 7, silver), band([[1333, 632], [1344, 665]], 7, silver),
    shape([[1316, 606], [1343, 606], [1338, 639], [1323, 638]], "metal", green),
    pin(1330, 619, 6), place(head, 1330, 599, { scale: 0.77 }),
    band([[1317, 610], [1311, 622], [1292, 618], [1282, 619]], 6, silver),
    pin(1317, 610, 5), pin(1311, 622, 4), pin(1292, 618, 4),
    plank(1190, 666, 177, 6, oak), plank(1200, 662, 40, 9, iron),
    times(6, i => plank(1202 + i * 6, 661, 3, 10, silver)),
    // The smaller party gets past the lock and leaves signs for Shabby.
    K.wall(1087, 724, 276, 58, { tint: "#b69a7a" }),
    K.arch(1095, 729, 56, 53, { tint: iron }), K.door(1099, 734, 48, 48, { tint: gold }),
    [749, 775].map(y => plank(1097, y, 12, 4, iron)),
    K.arch(1160, 727, 151, 55, { style: "vault", tint: "#645246" }),
    band([[1169, 778], [1169, 742], [1196, 742], [1196, 779]], 2, lamp),
    K.arch(1321, 729, 33, 53, { tint: iron }), times(4, i => plank(1327 + i * 7, 738, 2, 44, silver)),
    place(woodfolk(0, 0, "tam"), 1212, 780, { scale: 0.28 }),
    F.person(1257, 780, { scale: 1.6, pose: "reach", tint: silver }),
    band([[1222, 761], [1241, 759], [1249, 755]], 7, ash),
    times(4, i => band([[1237, 758], [1238 + i * 4, 748 + i]], 2, bone)),
    F.person(1303, 782, { scale: 1.4, pose: "reach", hold: "spear", tint: bone, plain: false, flip: true }),
    way([[1271, 744], [1283, 743], [1297, 744]], lamp),
    plank(1082, 782, 286, 5, oak)
  );
}

function rescue() {
  return group(
    rule(956, 1367, 811),
    // The first descent passes a chapel crypt and a dry sewer. A split in
    // the masonry marks the leap before the thieves reach the vaulted halls.
    K.wall(947, 838, 118, 67, { tint: "#af8864" }),
    K.arch(951, 844, 28, 59, { tint: iron }), K.arch(981, 864, 31, 39, { tint: slate }),
    plank(952, 891, 23, 12, silver), plank(950, 887, 27, 5, bone),
    K.arch(1028, 846, 33, 57, { style: "vault", tint: iron }),
    shape([[1012, 876], [1026, 877], [1025, 884], [1019, 891], [1023, 896],
      [1019, 910], [1012, 912], [1016, 899], [1011, 894], [1015, 885]], "interior", iron),
    way([[965, 881], [987, 894], [1001, 894], [1019, 870], [1042, 892]], red),
    plank(946, 904, 64, 5, oak), plank(1024, 904, 43, 5, oak),
    // The broken body in the workshop, with one of the rescuers emerging.
    F.person(1096, 904, { scale: 4.7, dress: "robe", pose: "point", tint: red }),
    band([[1123, 838], [1145, 850], [1138, 854], [1167, 868]], 4.2, red),
    band([[1119, 846], [1123, 862], [1134, 859], [1156, 876]], 2.4, lamp),
    shape([[1144, 888], [1189, 878], [1201, 897], [1178, 903], [1149, 901]], "metal", green),
    pin(1181, 889, 6), pin(1197, 888, 5), pin(1203, 899, 4),
    shape([[1208, 888], [1218, 882], [1230, 892], [1226, 902], [1213, 904]], "metal", gold),
    pin(1217, 895, 2, slate), pin(1224, 891, 2, slate),
    F.person(1193, 875, { scale: 1.9, pose: "cheer", hold: "spear", tint: silver }),
    band([[1180, 832], [1189, 854]], 2, iron), band([[1179, 830], [1182, 838]], 4, ash),
    plank(1081, 904, 153, 5, oak),
    // A separate close view of the vessels brought for inspection.
    place(paperWoman(0, 0), 1344, 892, { scale: 0.71, flip: false }),
    place(woodfolk(0, 0, "tam"), 1253, 867, { scale: 0.58, turn: 90 }),
    place(woodfolk(0, 0, "tam"), 1253, 889, { scale: 0.58, turn: 90 }),
    plank(1251, 894, 113, 8, oak), plank(1257, 902, 5, 6), plank(1353, 902, 5, 6)
  );
}

function land() {
  const anchors = {
    book: [85, 410], bargain: [85, 131], lift: [315, 410], school: [315, 131],
    gate: [1047, 649], cellar: [962, 772],
  };
  const point = (at, dx, dy, minZoom = 1) => ({
    at, offset: [dx, dy], kind: "illustrated", ...(minZoom === 1 ? { major: true } : { minZoom }),
  });
  const detail = (x, y, dx = 0, dy = -15) => point([x, y], dx, dy, 2);
  const places = {
    settlements: {
      "Stripped book": point(anchors.book, 20, 37), "Stone wall": detail(96, 357, 15, 0),
      "Lift shadow": detail(90, 265, 18, 10), "Braided line": detail(106, 203, 12, 8),
      "Right Bookend": detail(82, 158, 12, 4), "Shelf": point(anchors.bargain, -10, -22),
      "Lift": point(anchors.lift, -15, 37), "Shelf school": point(anchors.school, -9, -22),
      "Tam’s moulds": point([120, 626], -6, -36),
      "Cart road": point([75, 744], 0, 43),
      "Caravans": detail(150, 790, 20, 5), "Source Hall": point([192, 831], -15, 31),
      "Parents’ line": detail(234, 844, 0, -20), "Circle": point([305, 824], 36, 19),
      "Source floor": detail(239, 868, 22, 7), "Maker’s gaze": point([308, 596], -19, -31),
      "Upper halls": detail(505, 243, 0, 17), "Bed": detail(537, 225, -12, -20),
      "Window": point([573, 186], 0, -24), "Foot of the Tower": detail(857, 257, 0, 25),
      "Landing": point([886, 345], -12, 3), "Undergrowth": detail(500, 443, 4, -25),
      "Tussock": point([533, 483], 0, 34), "Open ground": detail(555, 469, 0, -20),
      "Mouse Face": point([583, 437], 0, -57), "Steel Hat": point([620, 467], 0, 50),
      "Belt pouch": point([699, 481], 9, 36), "Steel Hat’s feet": detail(766, 463, 16, 14),
      "Red Coat": point([870, 417], 0, -40), "Campfire": point([684, 400], 0, -53),
      "Forest Tower": detail(509, 114, 0, -16), "Tribal halls": detail(495, 170, 0, -19), "Council floor": point([393, 409], 0, 38),
      "Tower door": point([552, 783], 0, 72), "Base": point([649, 810], 0, 45),
      "Steps": point([762, 812], 0, 43), "Candle shadow": point([866, 710], -55, -44),
      "Abandoned gear": detail(742, 801, 17, -32), "Second council": detail(521, 903, 24, 3),
      "Orvenizzo": { at: [1080, 214], offset: [0, -16], minZoom: 2, kind: "city" }, "Siderea": point([1037, 285], 0, -38), "Dark streets": detail(1227, 342, 0, -14),
      "Arcantel’s statue": point([1323, 261], 0, -38),
      "Box stage": detail(1061, 441, 0, -24), "Redfountain Square": point([977, 440], 6, 49),
      "Lancemill Alley bridge": point([1159, 431], 0, 83),
      "Barrio": point([1235, 433], 0, 56), "Studio": point([1278, 397], 24, 92),
      "Workbench": detail(1317, 384, 0, 16), "Attic": detail(1282, 343, 0, -25),
      "Beetle Chamber": detail(1331, 342, 0, -25),
      "Auntie’s parlour": detail(1203, 359, 0, -15), "Gilt table": detail(1216, 395, 0, -12),
      "Wine bottle": detail(974, 219, 0, 39),
      "Meeting place": point([965, 559], 17, 5),
      "Palace wall": point(anchors.gate, -19, 23), "Cellars": point(anchors.cellar, 11, 29),
      "Chapel crypts": detail(963, 881, 1, -26), "Dry sewers": detail(993, 893, 0, -41),
      "Fissure": detail(1019, 870, -14, -40), "Vaults": detail(1042, 892, 0, -23),
      "Grate": point([1217, 663], 0, 24), "Red lamps": detail(1285, 634, 0, 17),
      "Golem": point([1131, 627], 0, 60), "Workshop floor": detail(1255, 662, 0, 22),
      "Metal wrist": point([1292, 618], 0, 69),
      "Wall top": detail(1012, 589, 3, -13), "Gilded door": point([1123, 767], 0, 35),
      "Hidden door": detail(1183, 751, 0, -30), "Crossroads": point([1232, 756], 0, 46),
      "Arrow": detail(1284, 745, 0, -33), "Buried ways": detail(1267, 764, 0, -43),
      "Colony debates": detail(1157, 604, 0, -30), "Metal head": detail(1282, 836, 21, -12),
      "Cell": point([1337, 756], 0, 46),
      "Prisoners": detail(1110, 883, 0, -61), "Firmin": point([1096, 853], 0, 76),
      "Fallen head": point([1217, 895], -12, 34), "New vessels": detail(1280, 878, 0, 37),
      "Blue Lantern": point([1251, 835], 18, 94),
    },
    titles: {
      "A day’s climb": [128, 47, 0, 20, "region"],
      "Tam climbs alone": [128, 74, 0, 17, "warning"],
      "To school": [336, 47, 0, 20, "region"],
      "Tam and Liat ride": [336, 74, 0, 17, "warning"],
      "Tam hides": [163, 303, 0, 17, "warning"],
      "Liat’s summons": [382, 303, 0, 16, "warning"],
      "Source-day": [230, 508, 0, 26, "region"],
      "How close dare a parent go?": [230, 536, 0, 19, "warning"],
      "The spark reaches Liat": [235, 915, 0, 21, "warning"],
      "The raven flight": [691, 52, 0, 26, "region"],
      "Beyond the high windows": [691, 81, 0, 20, "warning"],
      "Within arm’s reach": [674, 291, 0, 21, "plain"],
      "One missing coin": [674, 317, 0, 20, "warning"],
      "The door gives way": [693, 584, 0, 24, "region"],
      "The hidden magicians draw on the ward": [693, 611, 0, 18, "warning"],
      "Liat’s proposal": [696, 898, 0, 20, "plain"],
      "Take the magic abroad": [696, 924, 0, 18, "warning"],
      "Loretz": [1165, 217, 0, 26, "region"],
      "Two palace raids": [1232, 562, 0, 20, "region"],
      "The way below": [1005, 930, 0, 17, "warning"],
      "The rescue": [1224, 712, 0, 18, "warning"],
    },
    regions: {
      "Tam climbs": panel(12, 15, 232, 467), "Liat rides": panel(232, 15, 457, 467),
      "Source Hall": panel(15, 469, 457, 943), "The camp": panel(469, 20, 922, 546),
      "The Base": panel(469, 548, 922, 943), "Loretz": panel(938, 187, 1380, 535),
      "The palace": panel(938, 535, 1380, 943),
    },
  };

  const visit = (id, place, label, locator, note, ref = 0, item, link) => ({
    id, place, label, locator, refs: [ref].flat(), note,
    ...(item && { links: [{ label: link, hash: "#made-things?item=" + item }] }),
  });
  const trail = (name, tint, note, ...visits) => ({
    name, tint, major: true, note, refs: [...new Set(visits.flatMap(v => v.refs))],
    stops: visits.map(v => v.place), visits,
  });
  const city = [sample, made[2], made[3], made[4], made[5]], pt = indexed(city);
  const escape = trail("Coppelia", green,
    "Chapter 1 · A puppet play holds the audience until the thieves are safe on Coppelia’s back. The bridge gets her within three streets of the Barrio.",
    visit("moppet/stage", "Box stage", "Simeon confronts his makers", "Ch. 1 · Simeon the Garden-Born",
      "Coppelia gives Simeon such a convincing voice that she loses track of the hat and the audience. By the time she looks up, the Broadcaps are watching."),
    visit("moppet/splash", "Redfountain Square", "What brings the Catchpole down?", "Ch. 1 · Maulhands in the fountain",
      "Her accomplices signal from under her shirt. She runs, then looks back at a splash. The marble figure seems to have seized Lucas Maulhands until she spots his tied boots."),
    visit("moppet/bridge", "Lancemill Alley bridge", "One pursuer left", "Ch. 1 · Lynx gives chase",
      "Belly Keach stays behind to pull Lucas out. Lynx sets off after the puppeteer, who crosses the bridge with both puppets still trailing."),
    visit("moppet/barrio", "Barrio", "From run to walk", "Ch. 1 · leaning walls and torn awnings",
      "The sight of the neighbourhood’s awnings marks the end of the sprint. Coppelia keeps walking fast until she reaches her room."),
    visit("moppet/studio", "Studio", "Two streets from the bells", "Ch. 1 · return to the upper room",
      "Bells from Beggar’s Chapel and voices from the family downstairs reach her studio. Her allies slip off her shoulders as she comes in."),
    visit("moppet/file", "Workbench", "Eye to eye", "Ch. 1 · the rolling file",
      "A file rolls towards the edge. In reaching to save one of the tools she owes Auntie Countless for, Coppelia brings herself level with Tef and Arc. A later commission interrupts her work on a tiny body.", 0, "partners", "Who made the thieves?"));
  const partners = trail("Tef and Arc", slate,
    "Chapters 1–2 · The accomplices can work under the audience’s feet, slip home on a hidden strap and divide the proceeds with their human partner.",
    visit("tef/pockets", "Redfountain Square", "In among the spectators", "Ch. 1 · Coppelia recalls Tef at work",
      "The Catchpole scans the crowd for accomplices. Tef can climb the spectators’ legs and get inside their bags. Coppelia remembers this agility when she examines Tef’s delicate hands."),
    visit("tef/strap", "Box stage", "A signal on the shoulder", "Ch. 1 · two knocks",
      "Both thieves clamber up Coppelia’s back. She has a strap under her shirt for them. Even hidden there, Arc makes himself felt by his steel weight and sharp knees."),
    visit("tef/loot", "Workbench", "A pouch becomes a sack", "Ch. 1 · sorting the takings",
      "To Tef, Coppelia’s spare pouch is a sack. She tips out a toy mouse, a doll, jewellery and other spoils. Coppelia can sell the jewellery while her partners have a use for enchantments."),
    visit("tef/colony", "Attic", "The burden of the loot", "Chs. 1–2 · after the division",
      "Coppelia reckons six or more live above her studio. On the way through the clutter Tef hauls the loot alone. She can already hear Arc boasting ahead."),
    visit("tef/beetle", "Beetle Chamber", "Seven in the colony", "Ch. 2 · Arc’s performance",
      "Tef finds Arc acting out the theft of his razor. Of the seven in the colony, those two have the appetite for theft. The performance ends when Shallis, the Folded One in charge of the expedition, enters.", 0, "delegation", "The colony’s purpose"));
  const arrival = trail("Tef remembers Loretz", "#615484",
    "Chapter 2 · Tef looks back to the flight from the forest Tower. The colony needs darkness to hide and conspicuous wealth to rob. It looks for the two on opposite banks.",
    visit("arrival/tower", "Forest Tower", "Ravens from home", "Ch. 2 · Tef remembers the journey",
      "The treasure hunters have shown how vulnerable the Tower is. The magicians send out settlers to find enough magic to animate new bodies elsewhere. Tef remembers riding birds bred in her birthplace.", 0, "tef", "A safeguard against loss"),
    visit("arrival/orvenizzo", "Orvenizzo", "Five cities before Loretz", "Ch. 2 · the earlier colony",
      "Tef visits five human cities before Loretz. She singles out Orvenizzo, whose colony leader believes Arcantel chose to stand in the circle for his creations. Tef doubts that story."),
    visit("arrival/palace", "Siderea", "The palace never goes dark", "Ch. 2 · Shallis’s first choice",
      "Shallis, their leader, aims for the greatest concentration of magic. Arriving at night, the raven riders circle the palace on high ground. They see lamps everywhere and no chance of staying hidden."),
    visit("arrival/cover", "Dark streets", "A colony in the shadows", "Ch. 2 · choice of hunting grounds",
      "They seek poorly lit streets for shelter. A missing charm matters to a poor owner. The colony plans to hunt across the river where losses will attract less notice."),
    visit("arrival/statue", "Arcantel’s statue", "An old face in another square", "Ch. 2 · the story of the magus",
      "In a separate recollection Tef recognises the mage who left Loretz and built the Tower. She knows the statue is a good likeness because she has seen Arcantel himself."));
  const work = trail("Coppelia and Auntie", "#846136",
    "PT19–45 · The colony needs bodies. Auntie needs a likeness of a living woman. Coppelia works on both commissions before Ferrulio’s enforcer comes looking for her.",
    visit("craft/share", "Beetle Chamber", "Who took the best pieces?", "Ch. 2 · PT19, Shallis inspects the spoils",
      "Shallis peers into the opening with folded paper fingers and suspects Coppelia took the best of the haul. Tef defends the division. Her arrangement with Coppelia is at stake.",
      [0, pt("Shallis", 61), pt("Tef")]),
    visit("craft/lantern", "Blue Lantern", "The first hoard", "PT20 · the Blue Lantern Room",
      "Tef adds the spoils to a pile around an enchanted lantern. Its glow never goes out. This hoard is larger than the other colonies’ combined. She sees magic entering a body of scrimshaw, rare woods and brass. The metal head in the drawing comes later.",
      [pt("Blue Lantern"), pt("hoard", 110), pt("bodies")]),
    visit("craft/hand", "Workbench", "An experiment with a hand", "PT23–25 · Tef and the drying figures",
      "Tef’s people usually make the hands and faces themselves. Coppelia tries a hand and offers to improve it. Shallis wants the bodies ready despite her doubts about the arrangement. Arc leaps onto the bench in costume, razor raised.",
      [pt("flesh", 12), pt("homunculus"), pt("Shallis", 61), pt("Arc", 61)]),
    visit("craft/errand", "Auntie’s parlour", "A figure for Auntie", "PT26–30 · the delivery and Kernel’s summons",
      "Coppelia puts on her harness for the visit. Her companions look out from her collar as she holds a figure magically linked to a real woman. Ferrulio’s enforcer Kernel arrives with an invitation and a hint about puppets.",
      [pt("Auntie"), pt("Coppelia's"), pt("Kernel")]),
    visit("craft/dancer", "Studio", "The dancer", "PT31–32 · shelves as a ladder",
      "Tef and Arc use the shelves to climb. Arc has a figurine from a music box. Coppelia recognises an ornament from Auntie’s parlour. Arc wants to remove the mechanism and give the dancer life, despite the risk of provoking Shallis.",
      [pt("studio"), pt("shelves"), pt("bodies"), pt("Arc", 61)]),
    visit("craft/dinner", "Gilt table", "News from below the palace", "PT34–38 · dinner with the Iron End",
      "Ferrulio’s table is itself enchanted. Coppelia thinks it might serve for scrying. Over dinner she hears about a workshop beneath the palace. Ferrulio wants Auntie’s apprentice to accompany Shabby’s crew on its return.",
      [pt("Ferrulio"), pt("Iron End"), pt("Auntie")], "job", "The commission"),
    visit("craft/argument", "Colony debates", "Could this be the Maker’s workshop?", "PT40–41 · the colony hears the report",
      "Arc thinks the workshop belonged to Arcantel, the Maker. Effl scoffs at the idea that a room left for centuries would be so free of dust and cobwebs. Shallis accuses Tef of risking everyone’s secrecy for Coppelia. The seal marks this earlier debate too.",
      [pt("gold"), pt("workshop"), pt("head"), pt("Shallis", 61)]),
    visit("craft/answer", "Auntie’s parlour", "A chance to decline", "PT42–43 · the old woman’s armchair",
      "Auntie tells Coppelia she can stay behind. The puppeteer sees a reason to go. Whatever the mages tried in their workshop sounds like the rituals that give life to inert bodies in her attic.",
      [pt("Iron End"), pt("mage-lords")]),
    visit("craft/shabby", "Meeting place", "Shabby takes charge", "PT45 · the crew assembles",
      "Shabby Lilith Yarney wears the same colours she wore at Ferrulio’s. In her own parish she is already a legend. Coppelia feels very young beside her.", pt("Shabby")));
  const crew = trail("Doublet and the crew", red,
    "PT45–61 · The crew passes the gate in work clothes, opens a damaged wall and descends to the crypts. Rosso and Shabby lead the way below the city. The grate opens upwards into a workshop.",
    visit("crew/meeting", "Meeting place", "A known rendezvous", "PT45 · Ferrulio’s people",
      "Coppelia knows the place where Ferrulio’s people assemble for a job. Its position and the streets to the palace remain open.", 1, "job", "The forced commission"),
    visit("crew/wall", "Palace wall", "A familiar face", "PT50",
      "Doublet’s familiar face and the brown smocks have a ready explanation for the majordomo. The crew looks like a party of workmen.", 2, "job", "Coppelia’s job"),
    visit("crew/cellars", "Cellars", "Below the palace", "PT50",
      "Once inside the cellars the thieves can put away their brown smocks to get at their tools. They open a damaged wall that the majordomo probably expects them to mend.",
      [2, pt("Doublet"), pt("Rosso")]),
    visit("crew/crypts", "Chapel crypts", "A change of level", "PT50 · Shabby and Rosso lead",
      "The leaders take the party down from the cellars into the crypts of a chapel. The passage gives their order of travel without naming the chapel.", pt("sewer", 50)),
    visit("crew/sewers", "Dry sewers", "Past the ruins", "PT50 · after the crypts",
      "Beyond the crypts Shabby and Rosso lead the party past broken walls and dry sewers. They have yet to reach the palace vaults.", pt("sewer", 50)),
    visit("crew/leap", "Fissure", "One leap", "PT50 · the split in the ground",
      "Between the sewers and the halls the party has to jump a crack so deep that Coppelia cannot see its end.", pt("sewer", 50)),
    visit("crew/vault", "Vaults", "Whose halls?", "PT50 · the vaults",
      "Coppelia takes the chambers on the far side for the palace’s own vaulted halls. Their position under the city is her inference.", pt("sewer", 50)),
    visit("crew/grate", "Grate", "The way up", "PT51 · Rosso at the opening",
      "Rosso slides aside the overhead grate. Tef and Arc crowd Coppelia’s collar to look. She can distinguish her passengers by touch, metal on one side and wood on the other.",
      [pt("Coppelia's"), pt("metal head")]),
    visit("crew/bench", "Red lamps", "A second workbench", "PT52–54 · Losef’s lamps and Rosso’s lock",
      "Rosso pulls Coppelia up. The red light reaches a workbench but falls short of the walls. Coppelia compares the tools to her own. Others take gold and pigments. Beyond a lock Rosso opens lies a golem of silver and gold.",
      [pt("Rosso"), pt("workbench", 52), pt("Doublet"), pt("gold")]),
    visit("crew/golem", "Golem", "Two assessments", "PT55 · Rosso and PT61 · Arc and Effl",
      "Rosso pushes past Coppelia to examine the golem. His concern is its weight. The seal pairs his question with Effl’s later warning to Arc about the danger of a puppet controlled by magicians.", [3, 4, pt("Shallis", 61)], "golem", "Weight and danger"));
  const captive = trail("Coppelia in the workshop", "#7b3542",
    "PT55–82 · What the crew intended to carry away can move on its own. Coppelia survives the raid, then has to work on the body that cut her off from escape.",
    visit("captive/bed", "Golem", "A bed stripped for the job", "PT55 · Rosso and the bedding",
      "Rosso pulls down the curtains and gathers whatever bedding the golem’s weight leaves free. Coppelia recognises a pattern and tries to stop him.",
      [pt("golem's", 55), pt("Doublet"), pt("steal", 55)]),
    visit("captive/grate", "Grate", "Two strides", "PT56 · the blocked hatch",
      "Doublet is killed. Losef follows Shabby down the hatch. The golem reaches for Coppelia and gets between the two women and the opening in two strides, sending the grate across the floor.",
      [pt("Doublet"), pt("hatch"), pt("workshop")]),
    visit("captive/stroke", "Workshop floor", "An escape for two", "PT57 · the cudgel and the razor, PT77 · memory of Auntie",
      "A Broadcap strikes Auntie down with a cudgel. Arc cuts the wrist of the man pinning Coppelia. Tef takes Arc with her down into the dark, leaving Coppelia behind.",
      [pt("Broadcaps"), pt("Arc", 61), pt("Coppelia's"), pt("shelves")]),
    visit("captive/cell", "Cell", "Room to stand", "PT64–66 · the underground arcade",
      "The captors have divided a high arcade into roughly two dozen cells. The floor of each is barely a yard and a half across. Rosso, Doublet and Auntie are dead. Coppelia is alive on the word of a made thing.",
      [pt("cell"), pt("Doublet")]),
    visit("captive/name", "Golem", "Shorj Phenrir", "PT68–70 · the name and the claim",
      "Coppelia asks who made the golem. It claims to have made itself and gives the name of Loretz’s chief magus. She considers whether Phenrir put his mind into a metal body but already doubts the story.",
      [pt("your honour", 68), pt("made thing", 68), pt("Archmagister"), pt("Phenrir")]),
    visit("captive/wrist", "Metal wrist", "An artisan’s education", "PT77–82 · a return to the workshop",
      "Rosso was tortured and hanged. Coppelia protects the colony by casting suspicion on Phenrir’s confidant. Magic helps her work metal like wood. As she replaces pins and tightens screws, magic spreads into the hand. How do Homunculi repair themselves?",
      [pt("metal head"), pt("dead"), pt("Phenrir"), pt("magic", 82)]));
  const scouts = trail("Tef and the rescuers", green,
    "PT57–90 · Arc asks the colony for a rescue. Four small scouts carry a hand on their return. Effl leaves marks for the humans following them.",
    visit("scouts/leap", "Grate", "Out of reach", "PT57 · Arc at the hatch",
      "Arc skids between the golem’s feet and nearly goes down the hatch alone. Tef runs between the humans’ feet, grabs Arc and jumps with him.",
      [pt("hatch"), pt("Coppelia's")]),
    visit("scouts/council", "Colony debates", "What happened to Moppet?", "PT59–62 · the colony hears the news",
      "Shallis questions Tef. Arc wants to rescue Moppet. She helped find magic for their bodies and helped Tef get him out alive. Effl fears becoming a magician’s puppet. Morpo wants to leave the city. The seal marks the debate, whose room is uncertain.",
      [pt("Shallis", 61), pt("Tef"), pt("Arc", 61), pt("Effl"), pt("bodies")], "arc", "Effl warns Arc"),
    visit("scouts/bottle", "Wine bottle", "Two introductions", "PT73–74 · at Shabby’s table",
      "A tiny metal figure with a razor steps out of the shadow of Shabby’s bottle. She wonders whether the magicians are still taking revenge. A second figure, this one wooden, runs down her arm to the table.",
      [pt("metal head"), pt("razor"), pt("Shabby")]),
    visit("scouts/hinges", "Gilded door", "Where the magic stops", "PT87 · Tef’s observation",
      "Tef points out that nobody wards the hinges. Once the party has crossed the threshold, Doctor Losef has just the adhesive to put the door back.", pt("Tef")),
    visit("scouts/wall", "Hidden door", "Effl goes ahead", "PT87–89 · map and flint",
      "Tef rides on Shabby, who has bought a map of the lower palace. The scouts include Effl Ratkiller and Morpo the Candling. Effl scratches out part of a hidden door’s outline before the humans reach it.",
      [pt("Shabby"), pt("Arc", 61)]),
    visit("scouts/crossing", "Crossroads", "A hand for a guide", "PT88–89 · the four scouts",
      "Arc and his companions bring along the jointed hand that Coppelia made. At a junction he takes it out again. Effl has a piece of flint ready to leave directions for Shabby.",
      [pt("razor"), pt("homunculus")]),
    visit("scouts/arrow", "Arrow", "A sound on the wall", "PT90 · Effl’s mark",
      "Effl climbs the wall and scratches an arrow into it as the humans approach. The sound alerts a Broadcap. Effl attacks the man as boldly as she would a rat.", [pt("Effl"), pt("Broadcaps")]));
  const second = trail("Shabby, Losef and Kernel", slate,
    "PT62–99 · Ferrulio’s headquarters is gone. This time the thieves climb the wall. The party gets through a locked door only to face Firmin and Lucrece.",
    visit("second/bolt", "Gilt table", "The end of the Iron End", "PT62 · the bolt of magic",
      "A bolt of magic from the Siderea destroys Ferrulio’s headquarters. The Iron End and everyone inside are gone. The table stands for the loss of his court.", [pt("Iron End"), pt("magic", 82)]),
    visit("second/wall", "Wall top", "Another way into the Siderea", "PT84–85 · an unexpected patrol",
      "Shabby has her gloves, Kernel his reach and Doctor Losef a sticky ointment for fingers and toes. When a Broadcap patrols the top, Shabby tries to hide all three under a cloak. Losef douses the man in rum.",
      [pt("Doublet"), pt("Kernel"), pt("Ferrulio"), pt("throat")]),
    visit("second/door", "Gilded door", "A door for deliveries", "PT85–87 · Shabby tests the entrance",
      "The mage-lords keep their service gates out of sight. Even this small entrance has gilded wood. Shabby finds it locked. Losef patches it back in place after they enter. All three have scores to settle after the Convocation’s reprisal.",
      [pt("mage-lords"), pt("Kernel"), pt("Tef"), pt("dead")]),
    visit("second/hidden", "Hidden door", "A trail of scratches", "PT89 · Shabby follows the scouts",
      "The small guides have hidden by the time the humans arrive. Shabby still wants to keep their existence from her companions. Effl has left the door partly outlined for her.", pt("Shabby")),
    visit("second/bonds", "Prisoners", "Firmin has them", "PT97–99 · Coppelia recognises the thieves",
      "Kernel and Shabby are among the captives. Firmin has bound the thieves with magic. He reports the second intrusion to the Archmagister with the three prisoners in tow.",
      [pt("Kernel"), pt("Shabby"), pt("Archmagister"), pt("Firmin")]));
  const final = trail("Coppelia and the rescuers", "#8d5e19",
    "PT95–110 · Firmin brings the prisoners before the golem. Its claim to be the Archmagister comes under attack. The last view sets a motionless metal face among signs of new life.",
    visit("end/cell", "Cell", "A prisoner taken out", "PT95 · the Catchpole",
      "The Catchpole pulling Coppelia out of her cell wrenches her arm. She recognises a personal pleasure in what is supposed to be official business.", [pt("Broadcaps"), pt("cell")]),
    visit("end/below", "Buried ways", "Under the palace", "PT96 · an unexpected destination",
      "Her escort drags her through buried passages to a small room. Coppelia had expected to return to the workshop or to the immaculate bedroom that serves as its antechamber.", [pt("workshop"), pt("arm")]),
    visit("end/prisoners", "Prisoners", "An unexpected reunion", "PT97–99 · the second party",
      "Coppelia gives away her recognition of the thieves. Firmin goes ahead into the workshop. Lynx and Belly Keach handle the three thieves whose wrists are bound.",
      [pt("Kernel"), pt("workshop"), pt("Firmin")]),
    visit("end/question", "Metal wrist", "An accusation turns back", "PT99–102 · the question and the sleeve",
      "Phenrir wants Firmin to account for the little guides it saw at the first break-in. Suspicion starts to run both ways. Lynx takes hold of a metal sleeve. The golem tears its arm free.",
      [pt("Archmagister"), pt("Firmin"), pt("metal head")]),
    visit("end/firmin", "Firmin", "A fight on two scales", "PT105 · the fight, PT119 · confirmation of Firmin’s death",
      "Kernel turns Lucas’s knife against him. Firmin, shielding himself against the golem, calls it an impostor. Lucrece stays close to Shabby. Arc reaches Firmin’s shoulder with his blade. Firmin dies.",
      [pt("Kernel"), pt("golem", 105), pt("Lucrece"), pt("Firmin's throat")]),
    visit("end/head", "Fallen head", "A screwdriver and a spear", "PT106 · the golem’s last threat",
      "The golem insists it is the Archmagister and threatens to silence everyone. Parts rattle inside it. An arm comes off at the elbow. The other hand breaks up. When the head falls, a homunculus leaps out through the neck with a spear and screwdriver.",
      [pt("Firmin"), pt("golem", 105), pt("arm"), pt("golem's head", 106)], "golem", "What became of the find?"),
    visit("end/leave", "Siderea", "Leave while you can", "After the fall · PT119 in the repeated passage",
      "Lucrece has kept her magic in reserve. Instead of renewing the fight, she tells the survivors to take what they need and get out of the Siderea. The city view marks her order. The streets of the escape are unknown.",
      [pt("Lucrece"), pt("throat"), pt("head")]),
    visit("end/studio", "Studio", "A vacancy at the top", "PT108 · news in the Barrio",
      "Back in the Barrio, the studio and the Siderea seem worlds apart. Shabby brings news of a political struggle. No one has named a new Archmagister.",
      [pt("studio"), pt("Archmagister")]),
    visit("end/vessels", "New vessels", "Work for the colony", "PT108–109 · bodies and inspection, also at PT121",
      "Coppelia works in wood and tries one body in metal. She wants to learn from candle-makers, tailors and bone-workers. Shallis inspects the vessels. Arc and Tef have other plans. Arc announces a job with Shabby at a rich house.",
      [pt("bodies"), pt("Shallis", 61), pt("Arc", 61)]),
    visit("end/lantern", "Blue Lantern", "Magic to spare", "PT110 · the Blue Lantern Chamber",
      "The colony has enlarged its chamber to accommodate the takings. Bodies and stored magic come together here. Much of the loot has already gone out by raven to the other colonies.",
      [pt("bodies"), pt("Blue Lantern")]),
    visit("end/face", "Metal head", "What remains", "PT110 · final sentence, also indexed at PT122",
      "The hoard rests against a metal head. Its expression stays fixed as new life stirs around it. The ending reverses the proportions of the workshop scene. The little bodies now hold the promise of movement.",
      [pt("hoard", 110), pt("metal head")]));

  const climb = trail("Tam climbs", red,
    "pp. 143–146 · Tam wants gold for the child he is carving. The Folded Woman sees in his climb a quality she looks for in a magician.",
    visit("tam/book", "Stripped book", "The gold is gone", "p. 143",
      "The fallen book once drew treasure seekers across the Tower. Its gold lettering, leather, thread and even glue are gone. Only the magicians still work the decaying paper for knowledge.", 0, "climb", "A day on the wall"),
    visit("tam/stone", "Stone wall", "A labourer’s hands", "p. 143 · the first handholds",
      "On the wall Tam’s rough hands come into their own. He digs at lichen and grips the gaps between stones. The ascent will take a day."),
    visit("tam/shadow", "Lift shadow", "Beneath the passengers", "pp. 143–144 · the descending platform",
      "Tam holds still as the lift descends. The patchy grey stone conceals his unvarnished wood. He cannot risk looking at passengers who might sense his gaze."),
    visit("tam/rope", "Braided line", "A second halt", "p. 144 · the lift returns",
      "The line starts to reel in. Tam freezes again as the platform swings by with its many shadows in the light of the ever-burning candles."),
    visit("tam/bookend", "Right Bookend", "The gargoyle", "p. 144 · level with the Shelf",
      "A gargoyle five times Tam’s height marks his arrival at Shelf level. A Scull with a spear stands ready to lever him off the wood as soon as he hauls himself up."),
    visit("tam/offer", "Shelf", "An unexpected price", "pp. 145–146",
      "The Folded Woman looks down over the edge. Servants are plentiful, so Tam’s offer of labour counts for little. His determination wins a shaving of gold on condition that the child study here.", 0, "bargain", "The Folded Woman’s offer"));
  const ride = trail("Tam and Liat ride", green,
    "pp. 148–150 · The summons brings Liat to school. During her studies she goes back to the Source to examine the power that gave her life.",
    visit("liat/lift", "Lift", "A child sent for", "pp. 147–149",
      "Tam names her Liat when the Source brings her to life. A year passes before they ride. Other hopefuls risk rejection. The Folded Woman has already called for Liat.", 0, "bargain", "Why Liat can stay"),
    visit("liat/school", "Shelf school", "A pupil of magic", "pp. 148–150",
      "Even her gold filigree looks poor beside the other pupils’ finery. Liat learns the tribes’ common name in her first year. By the second, persistence has earned her grudging respect.", 0, "warning", "What Liat learns about wealth"),
    visit("liat/study", "Source Hall", "Gift or accident?", "pp. 149–150 · rival histories",
      "Liat returns several times to study the workings. Tam taught her that the Maker chose to give them perpetual life. Some Folded Ones think a mistake trapped him in a spell that slows time."),
    visit("liat/face", "Maker’s gaze", "A forbidden view", "p. 150 · the rider’s crossing",
      "A raven-rider carries her through the line of the Maker’s gaze. She can see the model for her own eyes, nose and mouth. The curse she has heard about fails to materialise."),
    visit("liat/reunion", "Shelf school", "Her father calls", "p. 150 · third year",
      "Liat’s first impulse is to hide her shame at her father’s coarse workmanship. After the Folded Woman greets him with respect she runs to him. Tam’s joints have warped and a crack runs through his face."));
  const source = trail("Tam on Source-day", "#8b532a",
    "pp. 146–148 · A face costs Tam a year’s labour. Life depends on how far he will venture towards the Maker before he sets his child down.",
    visit("source/moulds", "Tam’s moulds", "The price of an expression", "p. 146 · preparing the body",
      "Tam melts the gold and casts fine threads for the grooves he cut in advance. An Artificer from Long Clock supplied the pattern for the face in return for a year’s work."),
    visit("source/cart", "Cart road", "A body in a handcart", "p. 147 · setting out",
      "On Source-day he loads his work into a handcart. At first he travels among other Woodfolk of his own station."),
    visit("source/caravans", "Caravans", "A road shared with enemies", "p. 147 · the procession grows",
      "Tam gives way to guarded caravans. Fabrickers, Sculls and Scrimshanders join the road. For a day even enemies remember their common origin."),
    visit("source/hall", "Source Hall", "At the sight of the Maker", "p. 147 · the dropped handles",
      "Tam lets go of the cart and falls to his knees. The Maker stands with outstretched arms in a circle of wood and metal. Even the knob of his ankle would be beyond Tam’s reach."),
    visit("source/courage", "Parents’ line", "The cost of going too close", "pp. 147–148 · molten wax",
      "Parents stoop to lay their work down as their courage fails. Tam presses on. A flash and the smell of melted wax tell him that one of the Candle Lords has come too close."),
    visit("source/edge", "Circle", "At the limit", "p. 148 · silver light",
      "The air tightens and his feet stop. Near the bright edge of the circle he sets the body down, hoping that the magic can still reach it."),
    visit("source/first", "Source floor", "A daughter at last", "p. 148 · naming",
      "Tam backs away to watch. The power brushes the wooden body almost last of all. When it begins to move he gives his daughter her name."));
  const flight = trail("Liat and the Fabricker", green,
    "pp. 150–152 · A one-eyed Fabricker brings news too frightening to name. Liat volunteers to see what lies outside.",
    visit("flight/news", "Shelf school", "The rider’s warning", "pp. 150–151 · the volunteer",
      "Mist soaks the cloth messenger. He fears a curse if he names what he has seen. Of the magicians who volunteer, the Folded Ones choose Liat."),
    visit("flight/halls", "Upper halls", "An extra passenger", "p. 151 · mounting the raven",
      "The rider persuades his bird to bear both their weights. It climbs through the halls towards the highest room. For Liat each wingbeat brings a new sense of freedom."),
    visit("flight/bed", "Bed", "Patterns for children", "p. 151 · highest chamber",
      "Below the riders lies the Bed. The holes in the sheets show where Fabrickers have cut out the shapes of their children."),
    visit("flight/window", "Window", "Past the sill", "p. 151 · the open window",
      "The rider coils his lower body round the saddle. Tied behind him, Liat feels the wind catch at her as they pass from the highest chamber into open sky."),
    visit("flight/door", "Foot of the Tower", "Three figures below", "p. 151 · descent",
      "From above she can see the magic guarding a door of wood and brass. By the fire sit three beings on the scale of the Maker. Like him they are flesh."),
    visit("flight/landing", "Landing", "Two measures of safety", "pp. 151–152 · landing",
      "The rider sets down as near as he dares. What looks a great distance to Liat is close enough for a seated giant to reach her."),
    visit("flight/cover", "Undergrowth", "On her own feet", "p. 152 · following the glow",
      "Liat unties herself and drops into cover. She skirts beetles and centipedes on her way towards the light."),
    visit("flight/voices", "Tussock", "A familiar language", "p. 152 · the voices resolve",
      "From a clump of grass Liat begins to pick words out of the thunder. The visitors speak the Maker’s language, which is her own."));
  const spy = trail("Liat in the camp", "#695180",
    "pp. 152–154 · The scout follows a sentry’s blind spot to a sleeping giant’s purse. She leaves before anyone can see her.",
    visit("spy/watch", "Tussock", "Three names", "p. 152 · planning the next attempt",
      "Red Coat plans to try Isomon’s Compass on the wards. Steel Hat favours an axe. Mouse Face doubts the tower belonged to Arcantel and gets the first watch."),
    visit("spy/leaf", "Open ground", "Like a dry leaf", "p. 153 · the veil",
      "She uses just enough magic to dull sight, scent and sound. A more powerful veil might itself give her away. Her erratic movements imitate windblown litter."),
    visit("spy/sentry", "Mouse Face", "In the sentry’s shadow", "p. 153 · back to the fire",
      "Mouse Face watches for animals large enough to endanger the giants. Liat moves through the shadow cast by the sentry’s own body."),
    visit("spy/ring", "Steel Hat", "A fortune on one finger", "p. 153 · the helmet and ring",
      "The sleeping giant’s helmet alone could supply the Sculls with metal. A single ring makes Liat’s precious gilding seem pitiful.", 0, "climb", "What gold cost Tam"),
    visit("spy/pouch", "Belt pouch", "The cut", "p. 153 · the shard of glass",
      "Using Steel Hat’s sleeping body to screen her from the fire and Red Coat, Liat cuts the bag at the giant’s waist. Inside are gold discs like those on the Shelf. She recoils.", 0, "coin", "Steel Hat’s loss"),
    visit("spy/feet", "Steel Hat’s feet", "Round the sleeper", "p. 153 · Steel Hat’s feet",
      "Liat trembles at every joint. To approach the other magician she makes her way round Steel Hat’s mountainous feet."),
    visit("spy/contact", "Red Coat", "Almost a greeting", "pp. 153–154 · face to face",
      "Red Coat faces her in sleep. The giant’s features are too mobile for her to read. She wants to greet a fellow magician, but the decision belongs to all her people."),
    visit("spy/raven", "Landing", "Back to the bird", "p. 154 · breaking off",
      "Liat runs to the waiting raven and rider. She has gathered enough to report without making the giants aware of their hosts."),
    visit("spy/report", "Shelf school", "The rider backs her account", "p. 154 · report to the magicians",
      "Some listeners call her a liar. The Fabricker can vouch for much of her report, though only Liat went among the sleeping giants."));
  const alarm = trail("Riders of the Tower", slate,
    "pp. 154–155 · Warnings move both down and up the Tower. To decide on a welcome the magicians have to bring every tribe to Shelf Hall.",
    visit("alarm/dispatch", "Shelf school", "A door nobody uses", "p. 154 · Liat considers the door",
      "The magicians speculate about the world outside. Liat remembers the attempt to open the door. Her people have always relied on ravens for their journeys beyond the walls."),
    visit("alarm/down", "Base", "Two warnings meet", "p. 154 · message to the lower tribes",
      "A rider goes down to warn the tribes of the Base and Cellar. Messengers from below have already begun climbing the Steps to alert the upper storeys."),
    visit("alarm/return", "Shelf school", "An urgent return", "p. 154 · the raven comes back",
      "The first bird returns quickly. The Folded Ones and the other magicians summon every rider willing to answer them."),
    visit("alarm/tribes", "Tribal halls", "Beyond the magicians", "p. 154 · the general summons",
      "The messengers fan out to gather leaders and advisers from every hall. The marked hall stands for many destinations, with no order of calls implied."),
    visit("alarm/floor", "Council floor", "Below the Shelf", "pp. 154–156 · the first council",
      "The birds bring delegates of a hundred tribes to the floor of Shelf Hall. The council plans to welcome the visitors on the Steps where some extra height might help."));
  const returnFlight = trail("Liat’s second reconnaissance", "#225d71",
    "p. 156 · While the leaders compete for a place in the delegation, Liat looks first at the Maker and then at his living kin.",
    visit("watch/source", "Source Hall", "An independent inquiry", "p. 156 · leaving the debate to others",
      "Liat takes a raven to the Source while the council is deciding how to impress its visitors. She has a question of her own about the welcome they might receive."),
    visit("watch/maker", "Maker’s gaze", "No smile", "p. 156 · a second look",
      "Flying past the Maker’s stern expression, she wonders why he left his children no smile if he knew of them."),
    visit("watch/loss", "Campfire", "Only one coin", "p. 156 · the second watch",
      "A rider takes her down to watch the giants. Mouse Face returns with rabbits. Steel Hat has found the cut and complains of a lost coin. Red Coat expects more treasure inside.", 0, "coin", "The value of a coin"),
    visit("watch/horizon", "Window", "How far does their world go?", "p. 156 · the windowsill",
      "Back in the high halls she looks across a wooded mountainside. To a whole nation of such beings, her world could amount to a tower among a handful of trees."),
    visit("watch/council", "Council floor", "A landing among the grandees", "p. 156 · interruption",
      "She flies into the council still in session. The raven’s wingbeats scatter the finely finished leaders before she demands a hearing.", 0, "warning", "The case against a welcome"));
  const giants = trail("Red Coat and companions", red,
    "pp. 155–158 · Red Coat finds a way through the ward. Enough power remains in the walls and floor for the Tower’s magicians to turn it on the intruders.",
    visit("entry/ward", "Tower door", "A gap in the ward", "pp. 155–157 · the breach",
      "The observers can see Red Coat unravelling the ward by degrees. The day after Liat’s interruption the magician opens a way through and leads the other two inside."),
    visit("entry/base", "Base", "Evidence of habitation", "p. 157 · Fizzard’s Diviner",
      "The instrument detects a mass of magic above. Mouse Face notices that candles are still burning here. Red Coat thinks an old enchantment could keep them lit."),
    visit("entry/steps", "Steps", "A welcome withheld", "pp. 157–158 · the approach to the stairs",
      "The three head towards the stairs where the council had planned a reception. The magicians are hiding. Red Coat senses the danger too late and Mouse Face tries to turn back."));
  const defence = trail("Liat and the hidden magicians", "#8d5637",
    "pp. 157–159 · A shaving of gold and a lost coin change the fate of the Tower. The survivors consider how they could raise children far from the Source.",
    visit("ward/candle", "Candle shadow", "The price of trust", "pp. 157–158 · the Casket of the Hoard",
      "Crouching with the magicians, Liat recalls the casket beside the Left Bookend. Its entire contents could fit in Steel Hat’s hands. Tam risked death for a shaving from one coin.", 0, "warning", "Why Liat changed her mind"),
    visit("ward/web", "Base", "The ward turns inward", "p. 158 · the discharge",
      "Working together from hiding, the magicians draw the force of the damaged ward through the hall. The white fire consumes all three giants and even the small animals living here."),
    visit("ward/gear", "Abandoned gear", "What the fire spared", "p. 158 · emerging from cover",
      "The Homunculi emerge unharmed to inspect the scene. The visitors’ gear has also survived intact. Its stores of magic give Liat another way to think about the Source."),
    visit("ward/council", "Second council", "An outward proposal", "pp. 158–159 · the next day",
      "Liat proposes colonies around charged devices and new sources of power to carry by raven. She wants to learn the giants’ ways in secret and gather enough strength to offer peace. The meeting room goes unnamed.", 0, "council", "Liat’s closing proposal"));

  // Use the same break for a change of view in either direction. Keep
  // different trajectories for outward and returning flights in one panel.
  const leg = (from, to, ...via) => ({ from, to, via, directed: true });
  const fly = (from, to, ...via) => ({ ...leg(from, to, ...via), mode: "air" });
  const cut = (from, to, reason) => ({ from, to, break: reason });
  const passages = [
    leg("Box stage", "Redfountain Square", [1056, 460], [1021, 463], [997, 457]),
    leg("Redfountain Square", "Lancemill Alley bridge", [1005, 463], [1117, 460]),
    leg("Lancemill Alley bridge", "Barrio", [1190, 431], [1217, 440]),
    leg("Barrio", "Studio", [1256, 427], [1267, 413]),
    leg("Studio", "Workbench", [1294, 395]),
    leg("Redfountain Square", "Box stage", [1007, 429], [1031, 415]),
    leg("Box stage", "Workbench", [1103, 463], [1159, 431], [1209, 438], [1244, 435], [1276, 398]),
    leg("Workbench", "Attic", [1304, 364]),
    leg("Attic", "Beetle Chamber", [1306, 338]),
    cut("Forest Tower", "Orvenizzo", "The five cities Tef visited before Loretz are only partly named. Orvenizzo has no plotted position here."),
    cut("Orvenizzo", "Siderea", "The expedition followed magic to Loretz. Tef describes the night arrival without naming the intervening landmarks."),
    fly("Siderea", "Dark streets", [1097, 274], [1160, 303], [1203, 304]),
    cut("Dark streets", "Arcantel’s statue", "Tef remembers seeing the statue without dating that visit or naming the square."),
    cut("Meeting place", "Palace wall", "PT45 gives a known rendezvous. PT50 resumes the action at the palace wall."),
    leg("Palace wall", "Cellars", [1054, 670], [1014, 682], [974, 710], [962, 752]),
    cut("Beetle Chamber", "Blue Lantern", "A separate detail of the colony shows the lantern amid the wealth it acquires later."),
    cut("Blue Lantern", "Workbench", "The view shifts from Shallis’s inspection of the haul to Coppelia at work below."),
    cut("Workbench", "Auntie’s parlour", "Coppelia puts on her harness for the visit. The streets to Auntie’s house are uncharted."),
    cut("Auntie’s parlour", "Studio", "The figurine identifies the room it came from. The route home goes undescribed in these passages."),
    cut("Studio", "Gilt table", "From the discussion of Ferrulio’s power to his dinner table. The streets are unknown."),
    cut("Gilt table", "Colony debates", "The view shifts to the small people discussing what they heard. The seal stands for their debate."),
    cut("Colony debates", "Auntie’s parlour", "Coppelia finds Auntie at home again after Ferrulio’s demand."),
    cut("Auntie’s parlour", "Meeting place", "The scene shifts from Auntie’s armchair to the rendezvous. No street plan is implied."),
    cut("Cellars", "Chapel crypts", "The descent continues in a separate view below the cellars."),
    leg("Chapel crypts", "Dry sewers", [977, 886], [987, 894]),
    leg("Dry sewers", "Fissure", [1001, 894], [1009, 877]),
    leg("Fissure", "Vaults", [1029, 875]),
    cut("Vaults", "Grate", "The ceiling grate opens into the workshop shown above. The approach through the vaults is uncertain."),
    leg("Grate", "Red lamps", [1229, 648], [1258, 642]),
    cut("Red lamps", "Golem", "Rosso opens a lock at PT54. The seal stands for the find beyond, with no measured distance from the bench."),
    cut("Golem", "Grate", "The seal stands for the golem on the bed. The action resumes as the party tries to reach the hatch."),
    leg("Grate", "Workshop floor", [1239, 657]),
    cut("Workshop floor", "Cell", "The captive reappears in the divided arcade below ground. The transfer is uncharted."),
    cut("Cell", "Golem", "The seal marks the golem’s claim to be Phenrir. It gives no address for the conversation."),
    cut("Golem", "Metal wrist", "The story returns to the workshop for the repair."),
    cut("Grate", "Colony debates", "The pair escape through the hatch. Their route back to the colony is unknown."),
    cut("Colony debates", "Wine bottle", "Arc urges a rescue. The approach to Shabby’s table is outside these passages."),
    cut("Wine bottle", "Gilded door", "The second raid brings the Homunculi to a locked door. The passages do not trace their entire approach."),
    leg("Gilded door", "Hidden door", [1148, 770], [1169, 764]),
    leg("Hidden door", "Crossroads", [1198, 764], [1211, 766]),
    leg("Crossroads", "Arrow", [1250, 751], [1273, 747]),
    cut("Gilt table", "Wall top", "Kernel joins Shabby and Losef. The table marks the loss of Ferrulio’s household, not their departure point."),
    cut("Wall top", "Gilded door", "The thieves get past a patrol and seek out a service entrance. The intervening route is unknown."),
    cut("Hidden door", "Prisoners", "Firmin has the thieves bound by the time Coppelia recognises them. The intervening chase is unclear."),
    leg("Cell", "Buried ways", [1320, 774], [1292, 777]),
    cut("Buried ways", "Prisoners", "The passages lead to an encounter with the captives, without a plan of the chambers along the way."),
    cut("Prisoners", "Metal wrist", "Firmin leads the party into the workshop. The earlier drawing of the arm marks where the confrontation turns violent."),
    cut("Metal wrist", "Firmin", "The lower drawing shows the fight in the same workshop."),
    leg("Firmin", "Fallen head", [1126, 850], [1163, 877], [1181, 891]),
    cut("Fallen head", "Siderea", "Lucrece orders the survivors to leave the district. The streets are unknown."),
    cut("Siderea", "Studio", "The departure order and the later studio scene establish no route out of the Siderea."),
    cut("Studio", "New vessels", "The closing detail enlarges the figures that Shallis inspects."),
    cut("New vessels", "Blue Lantern", "The scene moves from the inspection to the colony’s hoard. Their positions in the drawing are illustrative."),
    leg("Blue Lantern", "Metal head", [1261, 838], [1270, 841]),
    leg("Stripped book", "Stone wall", [92, 381]),
    leg("Stone wall", "Lift shadow", [93, 318], [92, 296]),
    leg("Lift shadow", "Braided line", [103, 243]),
    leg("Braided line", "Right Bookend", [90, 184]),
    leg("Right Bookend", "Shelf", [81, 142]),
    leg("Lift", "Shelf school", [315, 266]),
    cut("Shelf school", "Source Hall", "Liat makes several study visits to the Source during her apprenticeship. The connecting corridors go undescribed."),
    fly("Source Hall", "Maker’s gaze", [170, 742], [181, 634], [216, 598], [265, 579]),
    cut("Maker’s gaze", "Shelf school", "The next scene at school is Tam’s visit in Liat’s third year."),
    leg("Tam’s moulds", "Cart road", [55, 651], [39, 693], [54, 736]),
    leg("Cart road", "Caravans", [110, 773]),
    leg("Caravans", "Source Hall", [170, 804]),
    leg("Source Hall", "Parents’ line", [209, 843]),
    leg("Parents’ line", "Circle", [267, 838]),
    leg("Circle", "Source floor", [284, 853]),
    cut("Shelf school", "Upper halls", "The bird climbs from Shelf Hall. The upper chamber is drawn separately."),
    fly("Upper halls", "Bed", [514, 222]),
    fly("Bed", "Window", [555, 197]),
    fly("Window", "Foot of the Tower", [648, 201], [753, 206], [821, 229]),
    fly("Foot of the Tower", "Landing", [878, 295]),
    leg("Landing", "Undergrowth", [824, 342], [737, 324], [564, 335], [508, 389]),
    leg("Undergrowth", "Tussock", [514, 455]),
    leg("Tussock", "Open ground", [542, 473]),
    leg("Open ground", "Mouse Face", [575, 458]),
    leg("Mouse Face", "Steel Hat", [599, 449]),
    leg("Steel Hat", "Belt pouch", [653, 481]),
    leg("Belt pouch", "Steel Hat’s feet", [725, 487], [761, 479]),
    leg("Steel Hat’s feet", "Red Coat", [823, 455], [851, 434]),
    leg("Red Coat", "Landing", [892, 391]),
    cut("Landing", "Shelf school", "The raven returns to the Shelf. The passage back through the Tower is elided."),
    cut("Shelf school", "Base", "The lower halls are drawn separately. The rider goes down and immediately returns."),
    cut("Shelf school", "Tribal halls", "The messengers disperse throughout the Tower. The halls are shown together."),
    cut("Tribal halls", "Council floor", "The delegates converge on the floor below the Shelf."),
    cut("Maker’s gaze", "Campfire", "A rider takes Liat down to observe the camp. Her exact vantage point is unknown."),
    fly("Campfire", "Window", [801, 366], [875, 334], [817, 257], [748, 218], [622, 212]),
    cut("Window", "Council floor", "From the high halls Liat rides straight into the assembly in Shelf Hall."),
    leg("Tower door", "Base", [580, 807]),
    leg("Base", "Steps", [696, 815]),
    cut("Candle shadow", "Base", "The spell moves through the hall. Liat and the other magicians remain hidden until the fire is over."),
    leg("Base", "Abandoned gear", [689, 811], [724, 808]),
    cut("Abandoned gear", "Second council", "The next day’s meeting has no stated location. The coin stands for the proposal discussed there."),
  ];
  const scene = group(shelfHall(), sourceHall(), camp(), base(), loretz(), heist(), rescue());
  return {
    ...meta, id: groupId + "-land", name: "Who gets in?", scene, anchors, places,
    geography: { chart: "land", survey: true, climate: "none", allEstimated: true, panels: { x: [460, 928] }, cartouche: [1164, 48] },
    land: { coast: [] }, sources: [...city, ...precious],
    note: "Read Shelf Hall twice, from floor to Shelf. The gold thread runs from the Folded Woman to Liat. Below, a parent risks the circle. Follow the raven in the middle panel to see why the giants receive a different welcome. At right, Tef remembers arriving over Loretz and Doublet gains admission on the strength of a familiar face. Orvenizzo appears as an inset at high magnification. Arrows mark movement. The scenes change scale and the architecture, costumes and relative positions are illustrative. The first crew passes crypts and dry sewers. Follow Shabby’s second party past the gilded door, then look for the fallen head and Shallis’s new vessels. The golem seal gathers judgments about the same body. The final view adds the metal head to the hoard at the Blue Lantern. The cell and the passage drawings show the sequence, without locating them on a palace plan.",
    passages,
    books: stories(city, precious, [crew, escape, partners, arrival, work, captive, scouts, second, final],
      [climb, ride, source, flight, spy, alarm, returnFlight, giants, defence]),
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
