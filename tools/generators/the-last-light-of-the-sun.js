// node tools/generators/the-last-light-of-the-sun.js [data/the-last-light-of-the-sun[-timeline|-kin|-claim]]
const fs = require("node:fs");
const path = require("node:path");
const { group, place, shape, arc, ring, line, ribbon, smooth, times, box } = require("../kit/shapes");
const { tree, person, fire, rider } = require("../kit/figures");
const { house, hut } = require("../kit/buildings");
const { wood, panel } = require("../kit/map");
const { writeJSON, writeSheet, weigh } = require("../kit/write");

const companion = "the-last-light-of-the-sun", title = "The Last Light of the Sun";
const [market, schellenberg, morgan, reading] = require("../../data/plates/kay.json")[companion].sources.map(s => s[1]);
const limits = "Kay assembled the reading from separate passages. Its two breaks give no elapsed time. Chapter references follow the Russian translation, checked in an unofficial transcription.";
const bibliography = [
  reading, morgan, schellenberg,
  "Guy Gavriel Kay, The Last Light of the Sun (2004) · Characters (A Partial Listing), Anglcyn, Erlings and Cyngael · unofficial English transcription",
  market,
  ...[
    "Rabady market, the horse, the seer and the strait",
    "the cattle venture, Ceinion’s intervention and the feast at Brynnfell",
    "the fight in the yard, the shield and the pursuit to the pool",
    "Enid’s intervention, the vigil and the faerie by the tree",
    "Sturla’s judgment and the challenge at Jormsvik",
    "the fever, Camburn remembered and the price of peace",
    "the tribute visit, the meadow, the hall and the riverbank at Esferth",
    "the raid, the beacons and Aeldred’s council",
    "the river meetings, the call from the wood and Frigga’s walk",
    "Brogan at the mill, Guthrum’s stand and the warning",
    "Ivarr’s rescue, Brand’s blow and the change of course",
    "the third rider in the wood and the king’s discovery",
    "the hammer, the faerie’s errand and Kendra’s appeal",
    "the warning at Brynnfell and the bear at the stream",
    "the parley and the duel",
    "the pool revisited and the gate at Brynnfell",
    "the raid in Ferrieres, the marriages, the silver and the two dawns",
  ].map((scene, i) => "Guy Gavriel Kay, Последний свет Солнца (Eksmo, 2005) · Chapter " + (i + 1) + " · " + scene),
];
const cite = (locator, note, refs = [0]) => ({ locator, note, refs });
const chapter = (n, scene, note, ...extra) => cite("Chapter " + n + " · " + scene, note, [n + 4, ...extra]);
const citedBy = items => [...new Set(items.flatMap(i => i.refs))];
function journey(name, note, visits) {
  return { name, note, visits, stops: visits.map(v => v.place), major: true, refs: citedBy(visits) };
}
function view(suffix, name, note, geography, routes = [], extra = "") {
  // Source indices stay local to a sheet. The kit checks URLs, while the
  // compiler takes edition and chapter references alongside them.
  const citations = [];
  function collect(item) {
    if (!item || typeof item !== "object") return;
    if (item.refs) citations.push(item);
    Object.values(item).forEach(collect);
  }
  collect([geography, routes]);
  const used = citedBy(citations).sort((a, b) => a - b);
  const sources = used.map(index => bibliography[index]);
  for (const item of citations) item.refs = item.refs.map(index => used.indexOf(index));
  return {
    title, companion, id: companion + suffix, name, note, category: "Fantasy", author: "Guy Gavriel Kay",
    preview: [0, 0, 1400, 960], geography: { ...geography, sources }, sources: sources.filter(s => s.startsWith("https:")),
    books: [{ title, sources, limits: [limits, extra].filter(Boolean).join(" "), routes }],
  };
}

// The same long diamond appears over the fallen man and above the mare.
const diamond = (x, y, h) => [[x, y - h], [x + h * .6, y], [x, y + h], [x - h * .6, y], [x, y - h]];
const emblem = (x, y) => group(
  shape(diamond(x, y, 29), "glass", "#f8de91"),
  shape(diamond(x, y, 17), "roof", "#9b3a23"),
  times(8, i => {
    const point = r => [x + r * Math.cos(i * Math.PI / 4) * .73, y + r * Math.sin(i * Math.PI / 4)];
    return shape(ribbon([point(34), point(44)], 3, 1), "interior", "#f8de91");
  }),
);
const fence = (x, y, w) => group(
  [0, 13].map(d => shape(box(x, y - 24 + d, w, 4), "roof", "#9b7847")),
  times(Math.ceil(w / 40) + 1, (i, n) => shape(box(x - 3 + w * i / (n - 1), y - 31, 6, 32), "roof", "#704634")),
);
const offset = ([x, y], dx, dy) => [x + dx, y + dy];

function farm({ beech, yard }) {
  const scale = 3;
  return group(
    house(171, 345, { scale, w: 62, pitch: 21, stuff: "timber", chimney: false }),
    hut(370, 345, { scale, w: 32 }), fire(375, 300, { scale: 11, logs: false }),
    fire(350, 295, { scale: 6, logs: false }),
    line([[48, 346], [444, 346]], 2),
    person(...offset(yard, -115, -9), { pose: "lie", scale: 4, tint: "#a07150" }),
    person(...yard, { pose: "lie", scale: 4, tint: "#287772" }),
    person(...offset(yard, 52, 0), { pose: "kneel", flip: true, scale: 3.6, dress: "robe", tint: "#e5cfa7" }),
    emblem(...offset(yard, 0, -60)),
    fence(51, 528, 117), fence(232, 528, 203),
    tree(...beech, { h: 185, tint: "#738357" }),
    person(...offset(beech, 23, -19), { pose: "point", flip: true, scale, tint: "#e5cfa7", dress: "robe" }),
    [0, 1].map(i => tree(397 + i * 33, 789, { seed: 9 + i, h: 94 - i * 27 })),
  );
}

function pool({ shallows, ride, south }) {
  const scale = 5.5;
  // The bank below the riders is left clear for their reflections.
  const reflection = (x, y, w) => times(6, i => line(
    arc(x, y + i * 9, w - i * 8, 8 + i, 11, 169, 14), 2 - i * .2, "canal"));
  const litter = group(
    [-1, 1].map(s => person(s * 46, 0, { scale, pose: "walk", tint: "#e9e4cb", dress: "robe" })),
    shape(box(-69, -65, 138, 9), "roof", "#b99754"),
    person(0, -65, { scale, pose: "sit", flip: true, tint: "#fff8df", hair: "#c78455", hat: "long", dress: "gown" }),
  );
  return group(
    // The fan of light belongs to the passing company. No moon shines.
    times(19, i => {
      // Keep the repeated diamond clear of the fan, even at small sizes.
      if (i >= 11 && i <= 13) return;
      const point = d => offset(ride, 81 + d * Math.cos(i * Math.PI / 18), -64 - d * Math.sin(i * Math.PI / 18));
      return shape(ribbon([point(108), point(i % 2 ? 163 : 186)], 1, 9), "glass", "#fce5a1");
    }),
    place(litter, ...offset(ride, 142, 0)),
    rider(...ride, { scale, gait: "walk", tint: "#287772", horseTint: "#b69a70", saddle: "#c87443" }),
    times(3, i => shape(ring(...offset(ride, 35 + i * 7, -105 - i * 11), 3), "glass", "#f2d075")),
    emblem(...offset(ride, 0, -194)),
    reflection(...offset(ride, 74, 3), 147),
    // Let the light break up on the water beneath the rider and queen.
    [0, 142].map(dx => times(5, i => {
      const [x, y] = offset(ride, dx + (i % 2 ? 5 : -5), 15 + i * 9);
      return shape(ribbon([[x - 23 + i * 3, y], [x + 19 - i * 3, y]], 4, 1), "glass", "#fce5a1");
    })),
    rider(...shallows, { scale, gait: "stand", horseTint: "#514640", tint: "#963f30" }),
    reflection(...offset(shallows, 4, -2), 88),
    shape(box(...offset(shallows, 103, -95), 7, 115), "roof", "#d37740"),
    rider(...south, { gait: "gallop", scale: 3.6, tint: "#574434" }),
  );
}

function land() {
  const divide = 492;
  const anchors = {
    beech: [140, 761], slope: [227, 613], fence: [199, 507], yard: [265, 457], ridge: [323, 803],
    leap: [1010, 103], fork: [754, 219], trees: [609, 448], shallows: [815, 598],
    turn: [350, 608], ride: [1066, 522], bend: [620, 699], south: [942, 864],
  };
  const { beech, fence: wait, yard, ridge, leap, fork, trees, shallows, turn, ride, bend, south } = anchors;
  // The faerie goes down from the beech and returns to the crest.
  const crest = [[42, 809], [131, 801], [234, 820], ridge, [448, 818]];
  const beechBank = [[43, 594], [79, 569], [111, 566], [145, 577], [180, 568]];
  const rise = [[201, 757], [221, 733], [257, 716], [278, 691], [319, 680]];
  // After the second break Alun recalls climbing the slope at the fork
  // with Dai. The reading gives no route from the farm crest to that slope.
  const forkSlope = [[695, 192], [746, 175], [789, 175], [820, 159], [836, 137], [856, 126]];
  const shoreline = smooth([[674, 512], [747, 429], [868, 407], [956, 251], [1152, 227],
    [1303, 312], [1351, 479], [1283, 661], [1105, 760], [943, 758], [813, 764], [682, 670]], 30, true);
  const woodlands = [
    wood([[519, 83], [797, 86], [729, 168], [537, 288]]),
    wood([[787, 316], [901, 197], [1167, 163], [1299, 211], [1339, 289], [1150, 201], [969, 223], [850, 372], [712, 388]]),
    wood([[533, 763], [680, 801], [782, 927], [522, 921]]),
    wood([[1172, 836], [1364, 666], [1368, 910], [1198, 923]]),
  ];
  const path = [leap, [899, 135], [842, 197], fork, [651, 231], [536, 350]];
  const descent = [[219, 677]], ascent = [[372, 491], [423, 570], [421, 665], [325, 744]];
  const dots = (points, tint = "#e3c289") =>
    points.map(([x, y]) => shape(ring(x, y, 3.4, 3.4, 8), "interior", tint));
  const scene = group(
    // The first break interrupts the descent before she reaches the fence.
    dots(smooth([beech, ...descent, anchors.slope], 16).slice(3), "#aadaad"),
    dots(smooth([yard, ...ascent, ridge], 16).slice(3, -1), "#aadaad"),
    farm(anchors), pool(anchors),
    fence(871, 108, 100), fence(1052, 108, 101),
    shape(ribbon(smooth(path, 17), 17, 9), "interior", "#cead75"),
    // End the dotted path at the near horse. Leave a clear gap to the Ride.
    dots(smooth([fork, [671, 314], [650, 402], trees, [690, 536], [747, 573]], 18).slice(1, -1)),
    dots(smooth([bend, [711, 784], [816, 836], [868, 847]], 18)),
    [[554, 190, 71], [609, 155, 98], [676, 161, 69], [807, 395, 71], [883, 333, 109],
      [974, 235, 79], [1138, 216, 86], [1201, 216, 68], [567, 869, 112], [641, 889, 84],
      [710, 917, 67], [1238, 903, 99], [1324, 858, 123]].map(([x, y, h], seed) => tree(x, y, { h, seed })),
  );
  const stop = (at, x, y) => ({ at, offset: [x, y], major: true, kind: "illustrated" });
  const places = {
    settlements: {
      "Beech": stop(beech, 3, 16), "Slope": stop(anchors.slope, 15, 4), "Fence": stop(wait, 0, 43),
      "Farmyard": stop(yard, 108, -17), "Ridge": stop(ridge, 0, 49), "The leap": stop(leap, -3, -41),
      "The fork": stop(fork, 10, 38), "Wood": stop(trees, -27, -20), "Shallows": stop(shallows, 0, 90),
      "Southward turn": stop(turn, 0, 35), "The Ride": stop(ride, 67, 106),
      "The bend": stop(bend, -35, -42), "South bank": stop(south, 5, 36),
    },
    titles: {
      "First struck": [148, 395, 0, 22, "plain"],
      "First to die": [372, 395, 0, 23, "warning"], "The faerie draws strength": [241, 899, 0, 22, "plain"],
      "Alun’s pursuit": [680, 58, 0, 22, "region"], "The horse stops": [830, 731, 0, 25, "warning"],
      "The queen and the rider": [1124, 670, 0, 22, "sea"], "The other rider": [1100, 865, 0, 20, "plain"],
    },
    regions: { "The farm": panel(0, 0, divide, 960), "The pool": panel(divide, 0, 1400, 960) },
  };
  const passages = [
    { from: "Beech", to: "Slope", via: descent },
    { from: "Slope", to: "Fence", directed: true, break: "First break · She passes a man on the slope. Kay resumes with the order of the blows, then shows her by the fence." },
    { from: "Fence", to: "Farmyard", via: [[219, 449]] },
    { from: "Farmyard", to: "Ridge", via: ascent },
    { from: "Ridge", to: "The leap", directed: true, break: "Second break · Kay leaves the faerie looking back and takes up Alun’s pursuit. The interval is unknown." },
    { from: "The leap", to: "The fork", via: path.slice(1, 3) },
    { from: "The fork", to: "Wood", via: [[671, 314], [650, 402]] },
    { from: "Wood", to: "Shallows", via: [[690, 536]] },
    { from: "Farmyard", to: "Southward turn", via: [[340, 487]] },
    { from: "Southward turn", to: "The Ride", directed: true, break: "Second break and closing image · The faerie anticipates the soul’s arrival. Alun later sees the rider. The passage leaves the journey between them untold." },
    { from: "The bend", to: "South bank", via: [[711, 784], [816, 836]] },
  ];
  const visit = (id, place, label, locator, note, ...links) => ({ id, place, label, ...chapter(3, locator, note, 0), ...(links.length && { links }) });
  const link = (label, hash) => ({ label, hash: "#" + companion + hash });
  const routes = [
    journey("The faerie and Alun", "Follow the faerie down and back up, then Alun from the fence to the shallows. The two paths belong to separate passages.", [
      visit("faerie/beech", "Beech", "Strength from the tree", "Opening · iron in the yard",
        "Iron weakens the watcher. Against the beech she can stay and see which man dies first."),
      visit("faerie/slope", "Slope", "On foot", "Before the first break · the descent",
        "Without wings she must go down the slope. The man coming up passes her without knowing it."),
      visit("faerie/fence", "Fence", "A moment to wait", "After the first break · pause at the fence",
        "She crouches by the fence and waits until the living have moved away from the two bodies."),
      visit("faerie/yard", "Farmyard", "The first to die", "After the first break · sword and axe",
        "The sword catches the raider first. An axe kills the Cyngael sooner. With no moons in the sky, the faerie can take his soul for the queen.",
        link("Two orders reversed", "-claim?item=death")),
      visit("faerie/ridge", "Ridge", "Looking back", "Before the second break · crest of the ridge",
        "She clears the fence. With every step uphill she leaves more iron behind and grows stronger."),
      visit("alun/leap", "The leap", "After the archer", "After the second break · fence and path",
        "Alun has taken an unfamiliar Erling horse. He clears the fence with the archer well ahead of him."),
      visit("alun/fork", "The fork", "An afternoon with Dai", "Pursuit · branching trail",
        "Where the slope meets the trail, Alun remembers climbing with Dai and coming down with the cleric that afternoon. Now he rides off the path."),
      visit("alun/trees", "Wood", "The clearing", "Pursuit · first sight of the pool",
        "Emerging from the trees he sees the other rider taking the long way round."),
      visit("alun/halt", "Shallows", "The horse stops", "Woodland pool · the shortcut",
        "Alun cuts across the shallows. His mount halts, rears and stands fast. He can hear music before he sees anything passing.",
        link("What he hears first", "-timeline?event=music"), link("The last recognition", "-claim?item=brother")),
    ]),
    journey("The queen’s gift", "Follow the diamond from the first death to the mare. The faerie can only imagine the reception awaiting the soul.", [
      visit("ride/claim", "Farmyard", "The summons", "After the first break · the spoken words",
        "The faerie touches the body. For the first time she speaks the words she was taught. The soul rises."),
      visit("ride/south", "Southward turn", "Toward the wood", "After the first break · the soul turns",
        "The soul touches ground and goes south. The faerie expects the queen to treasure him."),
      visit("ride/mare", "The Ride", "Beside the queen", "Closing image · the mare",
        "The rider has a hand in the queen’s. Alun knows his dead brother and calls to him. The rider gives no sign of hearing.",
        link("The unanswered cry", "-timeline?event=cry")),
    ]),
    journey("The other rider", "Alun sees the rider rounding the water to the south. The reading leaves his destination open.", [
      visit("archer/bend", "The bend", "Beyond the trees", "Woodland pool · the other rider",
        "The first horse Alun sees at the pool is already on its way around it."),
      visit("archer/bank", "South bank", "Around the water", "Woodland pool · the turn south",
        "The turn suggests a shortcut to Alun. Only the direction of the detour is given."),
    ]),
  ];
  // The yard and pool keep their original local coordinates above. Project
  // every layer of the close-ups together, including the bends of the paths.
  const x0 = 738, y0 = 489, scale = .46;
  const shift = ([x, y]) => [Math.round(x0 + x * scale), Math.round(y0 + y * scale)];
  const close = points => points.map(shift);
  for (const [key, p] of Object.entries(anchors)) anchors[key] = shift(p);
  for (const point of Object.values(places.settlements)) {
    point.at = shift(point.at);
    point.offset = point.offset.map(v => Math.round(v * scale));
    point.major = false;
  }
  for (const [name, [x, y, angle, size, kind]] of Object.entries(places.titles))
    places.titles[name] = [...shift([x, y]), angle, Math.round(size * .55), kind];
  for (const p of passages) if (p.via) p.via = close(p.via);
  const split = shift([divide, 0])[0];
  places.regions = {
    "The farm": panel(x0, y0, split, 940), "The pool": panel(split, y0, 1385, 940),
    "Cadyr and Arberth": panel(16, 100, 355, 606), "The forest crossing": panel(218, 155, 535, 454),
    "The Anglcyn pursuit": panel(392, 134, 714, 594), "Ferrieres": panel(182, 676, 723, 946),
    "Rabady Isle": panel(740, 26, 1082, 430), "The road south": panel(1024, 18, 1382, 463),
  };
  Object.assign(places.titles, {
    "ARBERTH": [223, 201, -5, 17, "region"], "CYNGAEL": [137, 429, 8, 18, "region"],
    "ANGLCYN": [575, 106, 0, 22, "region"], "The spirit wood": [357, 238, -69, 16, "plain"],
    "Coast road": [369, 501, 15, 14, "plain"], "The westward raid": [310, 646, 4, 19, "sea"],
    "FERRIERES": [351, 856, -16, 23, "region"], "The return voyage": [536, 696, -10, 17, "sea"],
    "RABADY": [919, 100, 2, 21, "region"], "VINMARK": [1180, 158, -11, 21, "region"],
    "The strait": [1098, 235, -81, 15, "sea"], "The yard": [847, 532, 0, 18, "region"],
  });
  const point = (x, y, kind = "landmark", major = false, dx = 8, dy = 4) => ({ at: [x, y], kind, major, offset: [dx, dy] });
  const station = (x, y, dx, dy) => point(x, y, "landmark", false, dx, dy);
  Object.assign(places.settlements, {
    "Halldr’s house": point(856, 150, "city", true), "Field stone": station(880, 202),
    "The pines": station(967, 230), "Women’s settlement": point(933, 282, "temple", true, -12, 6),
    "Rocky shore": station(1040, 318, -10, 6), "Vinmark shore": station(1115, 305, 10, 15),
    "Fishing village": point(1136, 249, "port"), "North road": station(1200, 359),
    "Jormsvik": point(1261, 417, "fortress", true), "Sea challenge": station(1225, 440, -11, 6),
    "Cadyr": point(215, 470, "city", true), "Brynnfell": point(236, 249, "fortress", true),
    "Ridge lookout": station(219, 298), "Llywerth shore": point(53, 275, "port", true, 8, -12),
    "Hill track": station(119, 207), "Low fields": station(137, 263), "Duel slope": point(184, 233, "battlefield", false, -10, -4),
    "Esferth": point(572, 205, "capital", true), "Court meadow": station(520, 219, -8, 5),
    "Riverbank": station(502, 263, 9, 4), "West bank": station(464, 302, -10, 3),
    "Brogan’s mill": point(633, 331, "city"), "Mill field": point(606, 362, "battlefield", false, 12, 5),
    "Second fight": point(570, 410, "battlefield", false, 12, 3), "Scout’s ridge": station(497, 390, -9, -3),
    "The ford": station(536, 447), "Salt valley": station(491, 487, -10, 2),
    "Hidden cove": point(537, 555, "port", true), "Wood entry": station(412, 424, -8, 15),
    "Dark lake": station(350, 372, -12, 9), "Bear stream": station(306, 315, -7, 5),
    "First pasture": station(282, 264, 11, 3), "Open sea": station(453, 612),
    "Ship council": station(368, 711), "Shallow bay": point(484, 765, "port", true, -12, 7),
    "Valley mouth": station(638, 829), "Royal sanctuary": point(536, 886, "temple", true),
    "The ash": stop(shift([820, 845]), -6, 17), "Mossy stone": stop(shift([701, 902]), 0, 17),
    "Grass verge": stop(shift([1010, 786]), 24, 3),
  });
  // The channel is crossed in opposite directions at different landings.
  const leg = (from, to, via, mode = "land") => passages.push({ from, to, via, mode });
  const gap = (from, to, why) => passages.push({ from, to, directed: true, break: why });
  leg("Halldr’s house", "Field stone", [[869, 162], [869, 180]]);
  leg("Field stone", "The pines", [[917, 211], [940, 204]]);
  leg("The pines", "Women’s settlement", [[958, 258]]);
  leg("The pines", "Rocky shore", [[1024, 245], [1034, 274]]);
  leg("Rocky shore", "Vinmark shore", [[1079, 313]], "sea");
  leg("Vinmark shore", "North road", [[1155, 334]]);
  leg("North road", "Jormsvik", [[1242, 373], [1265, 390]]);
  leg("Jormsvik", "Sea challenge", [[1234, 422]]);
  leg("North road", "Fishing village", [[1163, 319], [1156, 276]]);
  leg("Fishing village", "Rocky shore", [[1095, 268], [1064, 297]], "sea");
  leg("Field stone", "Women’s settlement", [[907, 234], [906, 260]]);
  leg("Cadyr", "Ridge lookout", [[244, 406], [231, 351]]);
  leg("Ridge lookout", "Brynnfell", [[242, 268]]);
  leg("Brynnfell", "Cadyr", [[223, 277], [231, 351], [244, 406]]);
  leg("Cadyr", "Court meadow", [[275, 461], [355, 513], [439, 532], [478, 542], [520, 476], [486, 401], [505, 323]]);
  leg("Court meadow", "Esferth", [[552, 225]]);
  leg("Esferth", "Riverbank", [[547, 231]]);
  leg("Riverbank", "West bank", [[482, 278]]);
  leg("West bank", "Scout’s ridge", [[464, 333], [480, 353]]);
  leg("Scout’s ridge", "Salt valley", [[474, 432]]);
  leg("Salt valley", "Hidden cove", [[516, 513]]);
  leg("Esferth", "Mill field", [[575, 274], [563, 323]]);
  leg("Mill field", "Brogan’s mill", [[624, 345]]);
  leg("Mill field", "Second fight", [[585, 376]]);
  leg("Second fight", "The ford", [[552, 424]]);
  leg("The ford", "Hidden cove", [[517, 464], [506, 492], [522, 516]]);
  leg("Hidden cove", "Wood entry", [[490, 524], [456, 485], [438, 443]]);
  leg("Wood entry", "Dark lake", [[385, 415], [378, 388]]);
  leg("Dark lake", "Bear stream", [[323, 357], [318, 334]]);
  leg("Bear stream", "First pasture", [[305, 291]]);
  leg("First pasture", "Brynnfell", [[258, 255]]);
  leg("Hidden cove", "Open sea", [[542, 594]], "sea");
  leg("Open sea", "Llywerth shore", [[259, 581], [210, 567], [53, 495], [24, 398], [32, 315]], "sea");
  leg("Llywerth shore", "Hill track", [[69, 247], [96, 236]]);
  leg("Hill track", "Low fields", [[133, 232]]);
  leg("Low fields", "Duel slope", [[160, 252]]);
  leg("Duel slope", "Brynnfell", [[210, 230]]);
  leg("Llywerth shore", "Ship council", [[26, 332], [29, 437], [105, 572], [213, 652]], "sea");
  leg("Ship council", "Shallow bay", [[455, 705]], "sea");
  leg("Shallow bay", "Valley mouth", [[506, 811], [565, 799], [616, 800]]);
  leg("Valley mouth", "Royal sanctuary", [[620, 850], [582, 865]]);
  leg("Royal sanctuary", "Shallow bay", [[592, 867], [639, 848], [627, 804], [559, 790], [509, 803]]);
  gap("Shallow bay", "Jormsvik", "Chapter 17 · The ships pass through a storm before they reach Jormsvik. The northern sketch has a separate scale.");
  gap("Ridge", "The bend", "Chapter 3 · Alun spots the archer on the ridge and next sees a rider at the pool. The sketches give no intervening track.");
  leg("Wood", "South bank", close([[579, 581], [622, 729], [765, 812]]));
  leg("South bank", "The ash", close([[877, 834]]));
  leg("The ash", "Mossy stone", close([[773, 852], [737, 871]]));
  leg("Mossy stone", "Grass verge", close([[851, 913], [979, 856]]));
  const stopAt = (id, place, label, n, scene, text, ...extra) => ({ id, place, label, ...chapter(n, scene, text, ...extra) });
  const pathOf = (key, name, note, rows) => routes.push(journey(name, note, rows.map(([id, ...rest]) => stopAt(key + "/" + id, ...rest))));
  const archer = routes[2];
  archer.visits.unshift(stopAt("archer/ridge", "Ridge", "A poisoned arrow", 3, "the shield and the fleeing bowman",
    "Thorkell names Ivarr. Alun sees him running on the ridge where he and Dai lay earlier. The next sighting is at the pool."));
  archer.stops.unshift("Ridge");
  archer.refs = citedBy(archer.visits);
  pathOf("escape", "Bern and the stolen horse", "On the night behind the merchant’s report, a return to the same trees changes Bern’s destination. The mainland route is schematic.", [
    ["house", "Halldr’s house", "The funeral horse", 1, "the ride and the dead governor’s favourite", "The missing horse has halted the market. Bern remembers riding away with the stallion intended for the pyre.", 4],
    ["fields", "Field stone", "A difficult field", 1, "the memorial boulder", "Bern steers by an old stone. The ground is hard enough to break ploughs, whatever blessing the sacrifice here was meant to buy."],
    ["trees", "The pines", "A concealed mount", 1, "the northern edge of the wood", "He dismounts and ties the horse just inside the trees. His next approach must be on foot."],
    ["seer", "Women’s settlement", "The seer’s promise", 1, "lights among the pines", "Two lights guide him to Iord. Leaving her house, he still has to judge whether he can rely on what she has done."],
    ["warning", "The pines", "A second adviser", 1, "at the tethered horse", "Anrid is waiting in the dark. Her advice saves him from putting the seer’s assurances to the test."],
    ["beach", "Rocky shore", "No boat", 1, "southeast of the pines", "He brings the stallion down to a stretch of coast empty of fishermen and urges him into the surf."],
    ["mainland", "Vinmark shore", "Swimming with Gyllir", 5, "the crossing remembered at Jormsvik", "Bern remembers hanging on to the horse in the cold channel. The later fishing village is a known landing, but his first exact landfall is uncertain."],
    ["road", "North road", "A solitary traveller", 17, "remembering the ambush", "On the ride home Bern passes the spot where he ambushed a man the first time down this road."],
    ["wall", "Jormsvik", "The challenge", 5, "outside the main gate", "He approaches the walls across open fields. The company will choose an opponent for the stranger."],
    ["water", "Sea challenge", "A horse in deep water", 5, "Gurd’s charge", "Bern draws the armoured opponent off the stony beach. A mount that starts swimming loses the footing it needs for a charge."],
  ]);
  pathOf("widow", "Frigga goes for help", "Her son is across the sea. Frigga unwittingly takes almost the same road he took before leaving Rabady.", [
    ["house", "Halldr’s house", "An uncertain roof", 9, "the rights of a second wife", "Halldr’s first wife and sons inherit. Frigga fears being turned out before winter."],
    ["field", "Field stone", "The execution", 9, "moonlight in the field", "A boulder reminds her of the stoning of the old seer. She has little faith in the tale of magic that decided the case."],
    ["edge", "The pines", "Lights ahead", 9, "the first trees", "She sees light as she reaches the trees. The woman whose decision matters now is the young one who took Iord’s place."],
    ["door", "Women’s settlement", "Inside the door", 9, "the snake and the visitor", "Anrid closes the door to other visitors. The seer begins to cry and the woman who came for help comforts her."],
  ]);
  pathOf("guests", "A raid becomes a visit", "The road from Cadyr leads to an ambush the brothers never attempt. A guest dies in a different raid that night.", [
    ["north", "Cadyr", "Away from home", 2, "the party in Arberth", "Owyn is away. His sons have gone north with their cousin and companions to take cattle."],
    ["ridge", "Ridge lookout", "The scout is missing", 2, "behind the leaves", "Dai and Alun study the house and its defences. Gryffeth has been taken with the harp he cannot play."],
    ["hall", "Brynnfell", "Ceinion’s solution", 2, "the cleric’s arrival at the house", "The cleric brings the princes in as his companions. The owner they meant to rob receives them in his hall."],
  ]);
  pathOf("east", "The visitors at Esferth", "Alun, Ceinion and Thorkell go round the wood on the way east. Later the riders face the cost of that detour.", [
    ["home", "Brynnfell", "A reluctant escort", 7, "Thorkell remembers the departure", "Enid’s new guard has little wish to go south with the Cyngael prince and cleric."],
    ["valley", "Cadyr", "The longer way", 10, "Ceinion measures the return journey", "The coast road reaches Cadyr. From there he reckons another four days up the river valley to Brynnfell."],
    ["grass", "Court meadow", "The newcomers", 7, "Hakon looks across the stream", "The Cyngael party interrupts a royal family quarrel. The stranger that unsettles Hakon most is a dog."],
    ["guest", "Esferth", "Among the guests", 7, "the hall and the queen’s withdrawal", "Ceinion has his place of honour in the hall. Outside it, Thorkell puts his knowledge of the town to use."],
  ]);
  pathOf("scout", "Bern races the king", "Bern takes his father’s warning south. His position above the fighting leaves him a chance to reach the ships before the king.", [
    ["town", "Esferth", "A prisoner in disguise", 7, "through the little gate", "The gatekeeper sees an Erling with what appears to be a drunk. Thorkell is carrying his son."],
    ["water", "Riverbank", "Father and son", 9, "the meeting in the river", "Bern names the man paying the mercenaries. Thorkell tells him to keep their kinship from Ivarr."],
    ["horse", "West bank", "The hidden horse", 9, "the trees south of the meeting", "Bern climbs the bank, ducks under the trees and unties Gyllir. The other horse stays behind."],
    ["watch", "Scout’s ridge", "Arrows below", 11, "the view from the crest", "Bern backs away on hands and knees when the shooting begins. His task is to bring word to the coast."],
    ["salt", "Salt valley", "A familiar descent", 11, "the smell of the sea", "He keeps close to the forest edge, recognizes the valley and makes for the southeast. The air tastes of salt."],
    ["camp", "Hidden cove", "Just in time", 11, "the camp breaks up", "He gallops into camp shouting. The last two vessels get away short of men, with Brand’s ship behind the rest."],
  ]);
  pathOf("pursuit", "Aeldred follows two sets of tracks", "A miller watches the first encounter. The loss of a second force sends the king after the men who can still reach the coast.", [
    ["alarm", "Esferth", "The beacon chain", 8, "Osbert brings word to the hall", "Fires on the hills south of the town have repeated the news from the coast."],
    ["field", "Mill field", "Guthrum’s answer", 10, "the stand across the water", "Surrounded by mounted men, Guthrum says who hired him and who killed the earl."],
    ["second", "Second fight", "The archers", 10, "Athelbert’s bowmen", "A second group comes within range. The archers can collect their arrows before the king has finished here."],
    ["ford", "The ford", "A prince in front", 10, "turning southwest", "Alun splashes across the river first. Riders find two sets of hoofprints, one on top of the other."],
    ["empty", "Hidden cove", "Empty beach", 10, "the setting sun", "The tracks lead between river and wood to clear traces of ships. Only open water meets the pursuers."],
  ]);
  pathOf("mill", "Brogan’s unwanted charge", "Follow the miller’s view across the stream and the return of captured gear. The wheel keeps turning through the killing.", [
    ["wheel", "Brogan’s mill", "Opening the shutters", 10, "the window above the millstream", "The wheel turns on a tributary of the busy river. Brogan opens up before the day’s work."],
    ["dead", "Mill field", "Counting the dead", 10, "a rider calls across the water", "The king’s man orders him to account for the arms and armour of eighteen dead Erlings across the stream."],
    ["store", "Brogan’s mill", "Under lock", 10, "the smaller storeroom", "The captured gear is carried over to the mill. Brogan locks the door and takes precautions against theft."],
  ]);
  pathOf("woodland", "The warning through the wood", "Ceinion reconstructs the departure from hoofprints. The interior path is conjectural. Alun sends the faerie ahead while Cafall guides the riders.", [
    ["ford", "The ford", "Alun leads", 10, "the crossing", "The prince leads the tired company across the river. Two sets of hoofprints show the way towards the sea."],
    ["cove", "Hidden cove", "A council without Alun", 10, "the invitation on the shore", "When the king calls his men together, Alun, Thorkell and the dog are missing. Thorkell will tell Alun he took food from here for the journey.", 16],
    ["in", "Wood entry", "A third rider", 12, "a song in the dusk", "Alun and Thorkell turn at the unexpected sound of singing. Athelbert has come after them."],
    ["camp", "Dark lake", "A hammer left behind", 13, "the clearing and the cry", "Cafall whines. Thorkell gives up his hammer. The light buys Alun time to ask the faerie to go ahead to Brynnfell."],
    ["bear", "Bear stream", "The cub", 14, "the leap into shallow water", "A cub on the other bank and a mother behind them put the riders between two dangers. Cafall holds the bear off."],
    ["pasture", "First pasture", "At dawn", 14, "the girl beyond the trees", "People on this side have already received the warning. Riders from Brynnfell have called up the men."],
    ["farm", "Brynnfell", "A household roused", 15, "Athelbert describes the crossing", "The princes have found the house already alerted. Brynn has seen the messenger his daughter could not see. The approach from the pasture is schematic.", 18],
    ["stand", "Duel slope", "Three together", 15, "the parley", "The men who crossed the wood stand with Brynn above the approaching company. One of them proposes a duel."],
  ]);
  pathOf("company", "Brand turns west", "Ivarr dies on board. His proposal survives him. The line around the coast shows the change of course, with no claim to a precise sailing track.", [
    ["aboard", "Hidden cove", "A call from shore", 11, "the last ship", "Brand turns back for the man in the surf. The passenger taken aboard is Ivarr."],
    ["course", "Open sea", "The captains decide", 11, "the council after Ivarr’s death", "The company still wants a victory to take home. Brand offers the quest for the Volgan’s sword."],
    ["west", "Llywerth shore", "Landfall in the west", 14, "before dawn on the Cyngael coast", "Five ships have come west. Men have to stay behind to guard the beached vessels. The burial in chapter 17 places the returning force on the shore of Llywerth.", 21],
    ["hills", "Hill track", "The scouts", 15, "wooded hills and narrow valleys", "The captains know the harbour better than the interior. Riders search both sides of a cart track for a guide."],
    ["mist", "Low fields", "Beyond the hills", 15, "an eastward march", "Morning mist lingers on lower ground. For a time a river runs to the south and woods stand to the north."],
    ["hill", "Duel slope", "The father above", 15, "the end of surprise", "As the company climbs the slope Bern looks up. His father is among the waiting men."],
  ]);
  pathOf("release", "The return to the pool", "The second visit to the water starts in the wood. The ash and boulder mark the search for the silver blade. Their distances from the first chase are unknown.", [
    ["wood", "Wood", "Torchlight", 16, "the winding path", "Alun follows Brynn through the trees on foot. They have to carry their torches with care in the summer wood."],
    ["edge", "South bank", "Finding the spot", 16, "beside the water", "Brynn gives Alun his torch, strides south beside the pool and pauses to get his bearings."],
    ["ash", "The ash", "Away from the water", 16, "the large ash", "Turning his back to the water, Brynn passes around the ash, counts out more trees and turns left."],
    ["stone", "Mossy stone", "The hiding place", 16, "a hollow beneath the boulder", "Brynn shifts the rock. A cloth covers the object beneath it, the Volgan’s little jewelled sword."],
    ["release", "Grass verge", "The last release", 16, "Dai dismounts", "After the other souls, Dai comes over the water alone. Alun can finally use the blade to set his brother free."],
  ]);
  pathOf("silver", "The last word at sea", "A dying man’s uncertain syllables become a destination in his son’s hearing. The valley opens to the east. The final sea passage changes scale.", [
    ["rites", "Llywerth shore", "The burial", 17, "Brand listens to Bern", "The company has buried Thorkell on this coast with the rites Brand promised."],
    ["vote", "Ship council", "Nine nights out", 17, "boats lashed together at dawn", "Rowing east near Ferrieres to avoid the Anglcyn ships, Bern thinks he knows what his father said. The crews agree to try the old target."],
    ["bay", "Shallow bay", "West of the river", 17, "the landing", "They beach their vessels west of the river mouth. Their fathers’ generation had left the burial valley alone after Siggur’s expedition."],
    ["valley", "Valley mouth", "The eastern entrance", 17, "beyond the river", "The men find their way into the secluded valley from the east. Its long axis runs east to west."],
    ["raid", "Royal sanctuary", "Three nights later", 17, "the tombs of the kings", "They loot and burn the sanctuary, killing clergy and guards. This time they find no second silver sword."],
    ["captives", "Shallow bay", "Back to the boats", 17, "the burden of plunder", "The company loads horses and men with valuables and forces captives down to the ships."],
    ["harbour", "Jormsvik", "The storm’s cost", 17, "singing at the oars", "The crews reach harbour singing. A ship and thirty-two men have been lost on the passage."],
  ]);
  pathOf("home", "Bern returns to Rabady", "The man who crossed the strait with a stolen horse comes home in a hired boat. The last light on this path is dawn.", [
    ["out", "Jormsvik", "The fifth challenger", 17, "at the gates in spring", "Bern gives a challenger his place and rides out to the sound of weapons beating against shields."],
    ["road", "North road", "The old ambush", 17, "the ride north", "This time he can enter villages and taverns openly. He passes the place where he once waited for a lone traveller."],
    ["boat", "Fishing village", "An exchange", 17, "a fisherman’s hut", "Bern leaves his new horse with a fisherman and pays more for the boat than the day’s catch would have brought."],
    ["shore", "Rocky shore", "The same beach", 17, "rowing under the stars", "He lands where he set out a year earlier, taking care to arrive while the darkness still conceals him."],
    ["voice", "The pines", "A familiar voice", 17, "the breaking twig", "A voice he knows tells him that Iord is dead. His rescuer has taken the old woman’s place."],
    ["fields", "Field stone", "First grey light", 17, "the walk with Anrid", "He can make out the stone again as the day begins behind it. The message from his mother concerns a barn door."],
    ["door", "Women’s settlement", "A light ahead", 17, "before the western dawn", "Frigga is waiting. The chapter leaves the two walking towards the light, before a reunion or an agreement to buy back the house."],
  ]);
  const campaign = [[19, 14], [714, 14], [719, 102], [710, 194], [691, 229], [696, 266], [711, 278], [699, 329],
    [675, 361], [679, 404], [704, 448], [664, 455], [650, 488], [626, 509], [618, 550], [566, 582], [552, 560],
    [537, 555], [531, 570], [499, 585], [456, 576], [413, 580], [397, 563], [358, 555], [339, 531], [293, 526],
    [273, 551], [229, 544], [212, 518], [176, 523], [128, 500], [100, 461], [84, 469], [74, 417], [48, 396],
    [65, 358], [59, 324], [39, 293], [53, 275], [36, 248], [45, 203], [29, 193], [45, 148], [27, 118]];
  const island = [[786, 148], [832, 90], [895, 67], [939, 77], [984, 60], [1040, 106], [1028, 144], [1062, 184],
    [1069, 235], [1051, 253], [1040, 318], [996, 352], [945, 371], [914, 343], [867, 335], [824, 298], [810, 259],
    [781, 225], [769, 169]];
  const vinmark = [[1146, 12], [1388, 12], [1388, 452], [1326, 452], [1304, 430], [1261, 417], [1230, 432],
    [1197, 424], [1176, 395], [1136, 373], [1139, 335], [1115, 305], [1121, 270], [1136, 249], [1120, 198],
    [1126, 147], [1109, 122], [1143, 83], [1129, 49]];
  const ferrieres = [[82, 945], [128, 883], [197, 876], [247, 822], [342, 815], [373, 784], [425, 750], [455, 747],
    [484, 765], [512, 742], [545, 731], [570, 756], [621, 720], [678, 707], [716, 737], [719, 946]];
  const coastRoad = [[236, 249], [223, 277], [231, 351], [244, 406], [215, 470], [275, 461], [355, 513],
    [439, 532], [478, 542], [520, 476], [486, 401], [505, 323], [520, 219], [572, 205]];
  const margin = [[281, 16], [304, 134], [322, 185], [309, 234], [366, 318], [395, 411], [392, 484], [358, 555]];
  // No border runs through the pool close-up. Its frame and the adjacent
  // vertical rule mark a change of scale without inventing an island.
  const detail = group(
    shape(box(734, 478, 652, 465), "interior", "#193957"),
    shape(close(shoreline), "water", "#1a5878"),
    [crest, beechBank, rise, forkSlope].map(points => shape(ribbon(close(points), 2.2, .6), "interior", "#618299")),
    line([[734, 473], [1388, 473]], 2), line([[split, 484], [split, 942]], 1.6),
    place(scene, x0, y0, { scale }),
    tree(...places.settlements["The ash"].at, { h: 37, seed: 3 }),
    shape(ring(...places.settlements["Mossy stone"].at, 10, 6, 8), "masonry", "#879271"),
  );
  const sceneAnchors = Object.values(anchors);
  for (const item of Object.values(places.settlements)) {
    const shared = sceneAnchors.find(p => p[0] === item.at[0] && p[1] === item.at[1]);
    if (shared) item.at = shared;
  }
  return {
    ...view("", "A moonless ride",
      "Compare the two approaches to Brynnfell. Brand rows west while three riders risk the wood. Above the close-ups, Bern crosses the strait twice. In the yard and at the pool the diamonds pick out the same soul. Follow Alun back to the water for the final release.",
      { chart: "land", climate: "none", night: true, cartouche: [164, 50], compass: [826, 402],
        panels: { x: [729] }, boundaries: [margin], symbolScale: .84 },
      routes, "North is up. The western campaign, northern shores and the two scenes below them use separate scales. Outlines, paths, the frontier through the wood and relative distances are schematic. The seaward course and unreported landfalls are conjectural. The rays show the light of the Ride."),
    places, passages, anchors, scene: detail,
    land: {
      coast: [campaign, island, vinmark, ferrieres],
      hills: [crest, beechBank, rise, forkSlope].map(close).concat([
        [[82, 185], [98, 174], [136, 175], [170, 198]], [[166, 242], [177, 227], [197, 223], [204, 230]],
        [[443, 365], [466, 375], [492, 372], [512, 387]], [[479, 473], [489, 504], [507, 520], [512, 544]],
        [[576, 469], [592, 454], [614, 456], [623, 448]], [[470, 856], [522, 837], [564, 839], [598, 828]],
        [[489, 915], [547, 906], [571, 908], [640, 884]],
      ]),
      ridges: [[[1205, 30], [1217, 61], [1271, 132], [1260, 192], [1289, 239], [1337, 270], [1329, 349]]],
      lakes: [close(shoreline), [[340, 366], [346, 352], [362, 353], [369, 367], [363, 376], [350, 372]]],
      rivers: [
        [[475, 119], [500, 165], [511, 212], [502, 263], [525, 290], [544, 342], [536, 378], [551, 413], [536, 447], [561, 498], [573, 526], [566, 582]],
        [[677, 282], [633, 331], [610, 342], [569, 357], [544, 342]],
        [[175, 174], [154, 221], [128, 242], [141, 281], [195, 275], [209, 313], [198, 390], [223, 424], [208, 484], [176, 523]],
        [[334, 260], [306, 315], [267, 351], [224, 371], [198, 390]],
        [[678, 945], [616, 919], [497, 908], [451, 863], [527, 824], [562, 766], [545, 731]],
      ],
      forests: [...woodlands.map(close),
        wood([[279, 81], [365, 108], [411, 145], [476, 264], [440, 388], [465, 460], [396, 462],
          [304, 400], [283, 302], [299, 261], [269, 181]]),
        wood([[78, 135], [147, 152], [173, 220], [134, 221], [96, 231]]),
        wood([[891, 231], [973, 206], [1012, 239], [1012, 303], [934, 317], [906, 287]]),
        wood([[1283, 20], [1368, 47], [1364, 209], [1320, 184]]),
      ],
      roads: [
        { kind: "track", points: close(path), minZoom: 1 },
        { name: "The coast road and the valley", kind: "road", points: coastRoad, minZoom: 1 },
        { name: "The road to Jormsvik", kind: "road", points: [[1136, 249], [1156, 276], [1163, 319], [1200, 359], [1242, 373], [1265, 390], [1261, 417]], minZoom: 1 },
        { name: "The cart track", kind: "track", points: [[53, 275], [96, 236], [119, 207], [137, 263], [184, 233]], minZoom: 1 },
        { name: "The king’s road", kind: "road", points: [[572, 205], [575, 274], [563, 323], [586, 373], [570, 410], [571, 459], [599, 502]], minZoom: 1 },
      ],
    },
  };
}

function write(dir, sheet) {
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    // writeSheet checks coordinates numerically. Preserve named vertices in
    // the authored paths and places once their positions have been checked.
    const manifest = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...manifest, anchors: sheet.anchors });
    const named = new Map(Object.entries(sheet.anchors).map(([id, pt]) => [pt, id]));
    for (const part of ["land", "places", "passages"]) {
      const data = JSON.stringify(sheet[part], (_, value) => named.get(value) ?? value);
      writeJSON(path.join(dir, manifest[part]), JSON.parse(data));
    }
  }
  console.log(sheet.id, weigh(spec).bytes, "bytes");
}
// The blow and death ranks have opposite order. Keep the upper and
// lower scenes apart until the reader asks who is beside the queen.
function claim() {
  const spec = [];
  const add = m => spec.push({ ...m, books: [title] });
  const text = (x, y, text, size, style = "caption", tint = "ink") =>
    add({ mark: "text", at: [x, y], text, style, size, tint });
  const stroke = (points, weight = 1.4, tint = "gold") => add({ mark: "rule", points, weight, tint });
  const card = (id, x, y, width, title, tint, size, evidence, options = {}) => add({
    mark: "card", id, box: [x - width / 2, y - 37, width, 74], title, shape: "plain", tint, size, ...options, ...evidence,
  });
  const link = (from, to, name, tint, weight, evidence, opts = {}) => add({
    mark: "link", id: from + "-" + to, from, to, name, arrow: "end", weight, tint, ...evidence, ...opts,
  });
  const gem = (x, y, id, name, evidence) => {
    add({ mark: "shape", points: diamond(x, y, 48), id, name, tint: "red", weight: 4, fill: "gold", ...evidence });
    add({ mark: "shape", points: diamond(x, y, 29), tint: "red", weight: 3, fill: "red" });
  };
  const blow = note => chapter(3, "after the first break · sword and axe", note, 0);
  const gift = note => chapter(3, "after the first break · the summons", note, 0);
  const water = note => chapter(3, "woodland pool · after the horse rears", note, 0);
  const closing = note => chapter(3, "closing image · the mare and the queen", note, 0);
  text(862, 71, "Why does the faerie rejoice?", 50, "title");
  text(862, 115, "The first death on a moonless night can belong to the Ride.", 25);
  stroke([[445, 143], [1349, 143]]);
  text(249, 199, "Order of blows", 19, "heading");
  text(706, 177, "Order of death", 22, "heading");
  text(1131, 177, "The faerie’s prize", 22, "heading");
  add({ mark: "shape", path: "M-4 48 H4 V25 H20 V18 H6 V-37 L0 -51 L-6 -37 V18 H-20 V25 H-4 Z",
    at: [79, 242], tint: "teal", fill: "teal", weight: 2, id: "sword", name: "The sword strikes",
    ...blow("The sword strikes the raider. Follow the thinner line to the second death.") });
  add({ mark: "shape", path: "M-4 46 H3 V-23 Q16 -24 30 -10 Q44 -33 30 -50 Q15 -37 3 -38 H-12 V-23 H-4 Z",
    at: [79, 373], tint: "red", fill: "red", weight: 2, id: "blade", name: "The axe strikes",
    ...blow("Another Erling kills the Cyngael with his axe. The thicker line leads to the first death.") });
  card("blow", 250, 242, 220, "1 · The raider", "teal", 36, blow(
    "The sword has already struck the fallen raider when another man swings his axe. The raider’s wound comes first."));
  card("axe", 250, 373, 220, "2 · The Cyngael", "red", 34, blow(
    "A second Erling strikes the Cyngael from behind with an axe."));
  card("death", 706, 242, 276, "1 · The Cyngael", "red", 36, blow(
    "The blow falls second. The man dies first. The watcher knows which body to approach even before Kay explains the order of the blows."),
    { name: "First dead", shape: "round", weight: 4 });
  card("later", 706, 373, 260, "2 · The raider", "teal", 36, blow(
    "The sword caught him first. By the time he dies, the Cyngael is already dead."), { name: "Second dead" });
  link("sword", "blow", "The first wound", "teal", 3, blow("The sword fells the raider first."), { arrow: "none", onFocus: "blow" });
  link("blade", "axe", "The second wound", "red", 3, blow("The axe strikes second."), { arrow: "none", onFocus: "axe" });
  link("blow", "later", "The sword", "teal", 3, blow("First wounded, second dead. The raider has no claim on the faerie’s attention."),
    { via: [[382, 242], [551, 373]], bend: "arc" });
  link("axe", "death", "The axe", "red", 7, blow("The later blow kills sooner. This is the death the faerie saw from the beech."),
    { via: [[382, 373], [551, 242]], bend: "arc" });
  gem(1131, 242, "soul", "A soul for the queen", gift("She can claim this soul because he died first and there are no moons. Her own standing in the Ride may change."));
  link("death", "soul", "Only without moons", "red", 5, gift(
    "The faerie must move quickly, while the soul is still within reach. Her joy comes with the danger of iron and hooves."),
    { via: [[934, 242]], bend: "elbow" });
  card("queen", 1131, 373, 320, "For the queen", "red", 36, gift(
    "The watcher has never said the words before. The soul responds, and she imagines how the queen will receive him."));
  link("soul", "queen", "A gift", "red", 3, gift("The faerie rejoices in what she has won for someone else."));
  stroke([[51, 447], [470, 447]]);
  stroke([[927, 447], [1349, 447]]);
  text(700, 455, "Kay breaks off the scene", 20, "heading");
  text(700, 481, "The reading leaves the interval open.", 22);
  text(351, 533, "Alun in the shallows", 37, "title");
  text(1113, 533, "On the water", 32, "title");
  card("halt", 163, 599, 227, "At a standstill", "ink", 32, water(
    "The horse comes down from the rear. Its hooves stay planted in the shallows. Alun cannot make it take another step."));
  card("music", 440, 599, 166, "Music", "teal", 34, water(
    "Alun hears music and turns his head. He has yet to see the procession."));
  card("light", 710, 599, 168, "Light", "teal", 34, water(
    "The sky has no moons. The growing light belongs to the passing company. Soon it lets him see the hammer on his own saddle cloth."));
  link("halt", "music", "He hears", "teal", 3, water("The sound reaches the rider where he is."));
  link("music", "light", "He looks", "teal", 3, water("Hearing precedes sight."));
  gem(938, 599, "mare", "The rider on the mare", closing("Alun looks back to the queen. The little mare beside her carries a rider."));
  link("light", "mare", "The passing Ride", "teal", 3, closing("By the light of the procession Alun can make out bells and ribbons in the mare’s mane."));
  card("brother", 1185, 599, 300, "Whom does he see?", "red", 30, closing(
    "His brother. The man who died in the farmyard rides by with his hand in the queen’s. Alun calls out and gets no answering glance."),
    { shape: "round", weight: 3 });
  link("mare", "brother", "Recognition", "red", 5, closing("Alun knows his brother. The rider gives no sign of knowing him."));
  link("soul", "brother", "The same man", "red", 3, chapter(3, "after the first break · the summons and closing image",
    "Read the two diamonds together. What the faerie can give her queen is the person Alun has lost.", 0),
    { via: [[1355, 242], [1355, 548], [1185, 548]], line: "dashed", bend: "elbow", onFocus: "brother" });
  // A bar ends the horse’s movement. The arrows above it follow perception.
  stroke([[55, 676], [295, 676]], 6, "ink");
  stroke([[297, 650], [297, 697]], 7, "ink");
  text(169, 719, "The horse stays here.", 22);
  for (let i = 0; i < 3; i++)
    add({ mark: "shape", points: arc(1124, 641, 202 - i * 31, 45 - i * 8, 9, 171, 26), tint: "teal", weight: 2 });
  text(619, 690, "Only his gaze can follow.", 29);
  text(1124, 722, "His cries go unanswered.", 24);
  // The final row changes scale. The brother passes without response
  // in the reading. The later return is a new encounter in the novel.
  stroke([[51, 752], [468, 752]], 2);
  stroke([[932, 752], [1349, 752]], 2);
  text(700, 759, "A second visit to the water", 22, "heading");
  card("care", 216, 839, 308, "Care for him", "teal", 30,
    chapter(4, "the hill above Brynnfell", "Alun asks the faerie to look after his brother. When Brynn asks about the request, Alun will give him no answer. The man beside him has seen the same light on the hill."));
  card("errand", 675, 839, 348, "Carry a warning", "teal", 30,
    chapter(13, "after the cry in the great wood", "The faerie who might protect Alun cannot both stay and take a message. He asks her to go ahead to the farm. She wonders what she will feel if he never gets back."));
  card("release", 1172, 839, 318, "Let him choose", "red", 30,
    chapter(16, "the second Ride at the pool", "The procession stops this time. The queen releases Dai’s hand. His brother cannot make the choice for him. Dai crosses the water alone and steps ashore within reach of the blade."),
    { shape: "round", weight: 3 });
  link("care", "errand", "A second request", "teal", 3, cite("Chapters 4 and 13 · two requests of the same faerie",
    "The first request concerns the dead. The second concerns the living people at Brynnfell, who might still be warned in time.", [8, 17]));
  link("errand", "release", "A gift in return", "red", 3, cite("Chapters 13 and 16 · sorrow and the open hand",
    "Alun remembers the faerie’s words about grief as he watches the queen signal. The story leaves space for Dai’s willing response to her gesture.", [17, 20]));
  text(216, 912, "Ch. 4 · At the tree", 21);
  text(675, 912, "Ch. 13 · In the great wood", 21);
  text(1172, 912, "Ch. 16 · Back at the pool", 21);
  add({ mark: "shape", path: "M-7 -10 L0 -26 L7 -10 L4 9 L17 10 L17 14 L3 14 L3 26 L-3 26 L-3 14 L-17 14 L-17 10 L-4 9 Z",
    at: [935, 902], tint: "gold", fill: "gold", weight: 2, id: "silver", name: "The Volgan’s sword",
    ...chapter(16, "the cloth beneath the boulder and the final release",
      "The first sword in the diagram struck a raider. This one has been hidden beyond the ash by the pool. Brynn gives it to Alun, who uses it to free the kneeling souls and finally his brother.") });
  return view("-claim", "First struck, first dead",
    "Follow the thinner line down from the sword and the thicker line up from the axe. The axe falls second and kills first. The faerie claims the soul marked by the diamond. After the break the arrows follow what reaches Alun as he sits motionless. Open the question beside the second diamond to see whom he recognizes. The last row follows the novel beyond the reading.",
    { chart: "diagram", archetype: "board", preferDark: true, cartouche: [216, 98], subtitle: "The yard and the pool", spec });
}


// Across the volume each step is a scene or a change of perspective.
// Inside chapter 3 keep the finer spacing and both cuts in Kay’s reading.
function timeline() {
  const tracks = [
    ["island", "Erlings", "Island and sea", "#924526"],
    ["motion", "Movement", "Road and wood", "#796628"],
    ["body", "The body", "Risk and injury", "#5b4781"],
    ["sense", "The senses", "Signals and sight", "#1d6262"],
    ["knowing", "Recognition", "What changes", "#942f24"],
    ["court", "The court", "Pacts and heirs", "#425e7b"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], eras = [], segments = [], ticks = [], links = [];
  function section(id, label, dates, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    const selection = ["beech", "yard", "pool"].includes(id);
    eras.push({ id, segment: id, t0, t1, label, dates });
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: ["beech", "yard"].includes(id) });
    const tick = selection ? (id === "pool" ? "Past tense" : "Present tense")
      : ({ isle: "Spring", oaths: "New allegiances", river: "Late summer", sea: "The pursuit", wood: "The crossing", return: "Back in Arberth", dawn: "Autumn to spring" })[id];
    ticks.push({ t: (t0 + t1) / 2, segment: id, label: tick, major: true });
    for (const [key, track, name, where, note, kind = "milestone", role = "main"] of rows) {
      const readingOrder = events.length + 1;
      const inReading = selection && !Array.isArray(where);
      const [n, scene] = inReading ? [3, dates + " · " + where] : where;
      const refs = inReading ? [0] : key === "market" || key === "translation" ? [4] : [];
      events.push({
        id: key, name, track, kind, era: id, segment: id, t: readingOrder - .5, readingOrder,
        narrativeRole: role, date: "Ch. " + n, books: [title], major: true, ...chapter(n, scene, note, ...refs),
      });
    }
  }
  section("isle", "Horse and harp", "Ch. 1–2", [
    ["market", "island", "Market closed", [1, "Firaz waits on Rabady"], "A merchant who has survived three storms cannot begin trading. Halldr’s funeral has to wait for a missing horse. The dried fish and resale in Ferrieres belong to a calculation he makes while he waits."],
    ["translation", "knowing", "A guess at the pines", [1, "Ofnir explains the search"], "The trader learns of the exiled father through his interpreter. It is Firaz who suggests the trees. Ofnir’s shrug leaves him with no better knowledge of the fugitive’s whereabouts."],
    ["theft", "motion", "The theft", [1, "the sleeping groom"], "Kay goes back to the night behind the news. Having lost his freedom when Thorkell was exiled, Bern leads Halldr’s favourite out without waking the groom.", "milestone", "flashback"],
    ["iord", "sense", "The seer’s trick", [1, "Iord and the candles"], "Bern has to decide what credence to give a woman promising to conceal him from other eyes. If he acts on her assurance and she has lied, he will be caught."],
    ["anrid", "knowing", "A marriage", [1, "the stranger by the tethered horse"], "A limping young woman explains her help by a marriage on the mainland. Her brother married Athira. Bern does not even learn the young woman’s name this night.", "revelation"],
    ["swim", "body", "Into the surf", [1, "the stony beach"], "The horse that makes Bern conspicuous on a small island also gives him a chance to survive the freezing channel. Kay leaves him entering the water."],
    ["scout", "motion", "The harp", [2, "Dai on the ridge"], "Gryffeth carried a harp ahead as cover. He cannot play and has fallen into the hands of the household below. The cousins need a rescue plan as much as a plan for the cattle."],
    ["welcome", "court", "Guests at the farm", [2, "Ceinion’s entrance"], "Ceinion gives the princes a way into the very hall they were watching. Brynn’s welcome now places the safety of the sons of Owyn in his hands."],
  ]);
  section("beech", "The beech", "Opening", [
    ["hooves", "sense", "Hooves to the west", "the first alarm", "The watcher feels hoofbeats through the ground. Her fear arrives before she can see any riders."],
    ["fence", "motion", "Through the fence", "the attack", "The riders break into the yard. People come running from the buildings with iron in their hands.", "battle"],
    ["iron", "body", "Iron and sap", "the beech", "Iron below weakens the watcher. She can stay in the tree by taking strength from it."],
    ["first", "knowing", "First dead", "the man face down", "She knows who has died first. On a moonless night she can claim his soul, but only if she reaches him in time.", "revelation"],
    ["descent", "motion", "Downhill", "leaving the tree", "She can no longer fly. She lets go of the beech and passes a man going uphill."],
  ]);
  section("yard", "The gift", "First cut", [
    ["rescue", "island", "A thrown hammer", [3, "in the novel’s first intervening scene, Rhiannon’s room"], "An Erling hurls his hammer at the man holding an axe to Rhiannon’s throat. Rhiannon tells Siawn to spare her rescuer. Kay omits this scene from the public reading."],
    ["hostage", "court", "Brynn a hostage", [3, "outside with the prisoners"], "There is another captive in the yard. The man who holds Brynn is a grandson of the Volgan. The novel returns to the watcher before the hostage crisis ends."],
    ["sword", "motion", "Sword blow", "the raider", "The explanation reaches us here. A sword had struck the fallen raider first.", "battle", "recap"],
    ["axe", "knowing", "Axe kills first", "the Cyngael", "The Cyngael died sooner from an axe blow. This identifies the death she had already singled out.", "death", "recap"],
    ["claim", "body", "Her hands on him", "the summons", "She touches the body and speaks the words in spite of the iron around her."],
    ["rise", "sense", "The soul rises", "over the body", "The faerie watches the soul rise and take form. The man turns south toward the trees.", "discovery"],
    ["crest", "body", "Strength returns", "the ridge", "She rejoices in the gift she can bring the queen. She regains strength going uphill, away from the iron."],
  ]);
  section("pool", "The pool", "Second cut", [
    ["mikkel", "island", "Mikkel falls", [3, "in the novel’s second interval, the brewery door"], "A door opens behind Mikkel. Brynn breaks free, catches the sword thrown to him and kills the grandson of the man he defeated a generation ago.", "death"],
    ["shield", "court", "The shield", [3, "Thorkell sees the other grandson"], "The prisoner seizes a shield and blocks the arrow. He identifies Ivarr, brother of the man lying dead in the yard. Alun spots the archer in flight."],
    ["chase", "motion", "After the archer", "the fence", "The telling turns to the past tense. Alun urges an Erling horse into the dark."],
    ["dai", "knowing", "A familiar fork", "the trail junction", "The path brings back the afternoon he spent here with Dai. Alun leaves it and rides into the wood."],
    ["shortcut", "motion", "The shortcut", "the other rider", "The other rider is rounding the pool to the south. Alun tries to intercept him through the shallows."],
    ["halt", "body", "The horse stops", "the rear", "The horse halts and rears. Alun loses his sword as the hooves come down. He cannot make the horse move."],
    ["music", "sense", "Music", "the turn of his head", "The music makes him turn. No light has appeared to him yet."],
    ["light", "sense", "Light", "the procession", "He sees the glow first, then the figures travelling over the surface of the pool.", "discovery"],
    ["fixed", "body", "The reins", "the sun disk", "Alun means to make a protective sign. He discovers he cannot move."],
    ["hammer", "sense", "The hammer", "the saddle cloth", "By the light of the Ride he sees the emblem on the cloth of the horse he took."],
    ["brother", "knowing", "His brother", "the mare beside the queen", "Only when Alun looks back at the queen does he recognize the rider beside her. He is the brother who died at the farm.", "revelation"],
    ["cry", "body", "No answer", "the closing image", "His mouth will move. Alun shouts against the music. His brother passes without a sign of recognition."],
  ]);
  const reading = events.filter(e => e.refs.includes(0));
  section("oaths", "Oaths and service", "Ch. 4–6", [
    ["guard", "court", "Enid intervenes", [4, "the question about the ships"], "The captive will offer service, but refuses to give up the ships even to save his life. Enid claims him as her own guard. Only now does she insist that he tell them his name."],
    ["vigil", "sense", "The vigil", [4, "the room by the chapel"], "Rhiannon begins to prepare her father’s dead guest. Alun makes an accusation about the circumstances of Dai’s death. She asks him to remember the purpose of his own visit."],
    ["hill", "knowing", "Dai’s keeper", [4, "Alun and the faerie"], "The young woman on the hill insists that Dai’s soul belongs to the queen. Alun can ask for care for his brother. Release looks much further away."],
    ["cafall", "motion", "Cafall", [4, "Brynn whistles in the dark"], "Brynn gives Alun his finest hunting dog. Cafall crosses from one master to the other and settles by the chapel door when Alun gives him a quiet command."],
    ["accuse", "island", "An accusation", [5, "what Sturla hears"], "The version heard on Rabady blames the theft on magic and has the boy and horse escaping on a southern ship. The reader has already seen Bern arrive at a beach without a vessel."],
    ["stoning", "body", "Six deaths", [5, "the first stones"], "The old seer’s account of a deception fails to save her. The injured families get the privilege of beginning the execution of Iord and five others.", "death"],
    ["office", "court", "Anrid chosen", [5, "the governor’s appointment"], "Sturla gives the office of seer to the young woman who brought him the accusation. The reader now knows a name that Bern did not learn by the trees."],
    ["wager", "island", "Thira’s wager", [5, "the crowd at the gate"], "Thira risks money on the young challenger. When Gurd rides through the gates the onlookers have a new reason to laugh at her."],
    ["gurd", "motion", "Gurd in the sea", [5, "the contest below the walls"], "Bern keeps backing his horse deeper. The experienced fighter on the charging horse has armour in his favour but needs solid ground. The winner drags Gurd out of the sea.", "battle"],
    ["fever", "body", "The king’s fever", [6, "the bedside vigil"], "Aeldred’s illness takes him back to the loss of his father and brother. The private cost of kingship comes into view before the account of how he saved the kingdom."],
    ["camburn", "sense", "Winter at Camburn", [6, "the winter battlefield returns"], "Cold rain and a killing field fill the king’s mind. What follows belongs to an earlier war. Osbert’s ingenuity matters as much as the fugitive’s claim by descent.", "battle", "flashback"],
    ["peace", "court", "A spared enemy", [6, "the conversation after the settlement"], "Burgred would have preferred vengeance on Ingemar. Osbert explains what the king gained by obtaining an oath, a conversion and a tributary.", "milestone", "flashback"],
    ["tribute", "knowing", "The son arrives", [6, "Osbert reports at the bedside"], "The boy who has brought tribute is the defeated leader’s son. Decades of policy come down to a visit that the king’s own sons have had to handle for him."],
  ]);
  section("river", "The river at night", "Ch. 7–9", [
    ["rose", "court", "A skull and a rose", [7, "Hakon watches the king’s children"], "Judit comes after Athelbert with a sword for his trick with a skull. A glimpse of her later standing in Rheden interrupts the comedy of a family quarrel."],
    ["arrival", "sense", "The hound", [7, "the approaching guests"], "Hakon sees the newcomers while attending to Judit. It is the sight of the wolfhound that makes the boy shiver. Kendra is also looking across the stream."],
    ["gate", "motion", "The postern opens", [7, "the gatekeeper’s view"], "The man at the gate has trouble explaining why a princess would want an Erling carrying what looks like a drunk as her escort outside the walls."],
    ["son", "knowing", "The man he carries", [7, "southwest of the town"], "Thorkell lays his son beside the water where the party passed earlier. His suspicions about who bought the services of the mercenaries sharpen the danger of this reunion.", "revelation"],
    ["earl", "body", "Burgred killed", [8, "the raid and Guthrum’s anger"], "A captive earl could have been worth enough in ransom to end the expedition. Ivarr destroys that possibility and brings the company into conflict with the king.", "death"],
    ["fires", "sense", "The beacon chain", [8, "Osbert interrupts the talk"], "Fires from the hills south of Esferth bring word up from the coast. The king’s calculations about marriage and government give way to an immediate question of pursuit."],
    ["funds", "island", "Who paid?", [9, "Bern answers in the water"], "Bern confirms the name of the employer. His father sees an explanation for both the useless attack and the loss of a valuable captive. The real destination may be a farm in the west.", "discovery"],
    ["warning", "motion", "Back to Gyllir", [9, "the parting by the west bank"], "Thorkell tells Bern to conceal his parentage from Ivarr. Bern climbs out, goes south under the trees and recovers his horse."],
    ["call", "knowing", "Kendra intervenes", [9, "at the edge of the wood"], "Kendra’s words bring Alun across the stream. Thorkell’s hint about the leader of the raid breaks his remaining distraction. The princess’s brother arrives in time to misread the scene."],
    ["rideout", "court", "The army leaves", [9, "torchlight at the gates"], "The princes see the army leaving. Their quarrel by the water cannot hold them here. Athelbert joins the pursuit alongside men he has lately treated as rivals."],
    ["widow", "island", "Frigga calls", [9, "back on Rabady a little earlier"], "While father and son have been speaking in the river, Frigga has been crossing the fields towards the women’s settlement. The person who breaks down when the door closes is Anrid.", "milestone", "recap"],
  ]);
  section("sea", "A race to the ships", "Ch. 10–11", [
    ["wheel", "sense", "At the mill window", [10, "Brogan opens the shutters"], "The man who wants to be left alone can see the pursuit approaching his millstream. The working wheel carries on through the encounter on the opposite bank."],
    ["guthrum", "body", "Guthrum’s stand", [10, "the surrounded company"], "The captain says Ivarr acted against his wishes in killing the earl. The king refuses ransom. The eighteen sets of arms left after the killing become the miller’s responsibility.", "battle"],
    ["target", "knowing", "The target", [10, "Ceinion hears the name"], "Ceinion knows what happened in the spring and who killed the brothers’ grandfather. He can see a motive for steering a company of soldiers to Brynnfell."],
    ["bows", "court", "Athelbert’s archers", [10, "the next encounter"], "The king’s men can reach another party. Ceinion sees the difference between being able to kill these men and being able to deliver the warning in time.", "battle"],
    ["tracks", "motion", "Hoofprints to the sea", [10, "the cove at sunset"], "The second horse has been following the first. The tracks end on a beach with traces of an encampment and ships already gone."],
    ["detour", "knowing", "Four days too far", [10, "scouts report tracks in the wood"], "Ceinion reckons how many days the journey inland from Cadyr would take. That reckoning explains why a prince might enter a wood ordinary travellers go around."],
    ["signal", "sense", "A shout", [11, "the last longship"], "Kay returns to the shore before the king’s arrival. Bern has got the alarm through. A cry from the water makes Brand turn back to take a rider and his horse aboard.", "milestone", "recap"],
    ["scheme", "island", "The sword as bait", [11, "Ivarr remembers his brother"], "Mikkel imagined what a leader could do with the Volgan’s sword. Ivarr wants the household in his power for other reasons. He still needs a captain who can take him there."],
    ["ivarr", "body", "Brand strikes first", [11, "on the deck"], "Brand kills Ivarr before Bern acts on his own sudden violent impulse. The young man wonders how much of his father’s destructive temper he carries.", "death"],
    ["course", "motion", "West after all", [11, "the captains debate"], "The employer is dead. The company still has to reckon with the disgrace of the campaign. Retrieving the sword offers a new way to tell the story of the voyage.", "divergence"],
  ]);
  section("wood", "Through the wood", "Ch. 12–14", [
    ["song", "sense", "Singing", [12, "the third arrival"], "Alun and Thorkell hear the Anglcyn heir attempting to sing. Athelbert dismounts, nursing the place where his head met a branch."],
    ["missing", "court", "A king on the beach", [12, "Ceinion and Aeldred"], "Word that the king’s son has gone into the forest changes the weight of the conversation. Aeldred and the cleric find themselves each trying to comfort the other."],
    ["shiver", "body", "Cafall trembles", [13, "by the black lake"], "Thorkell is on watch when the dog gives a warning. A war hammer that would serve him well against men offers small comfort against what is approaching in the dark."],
    ["ahead", "knowing", "Go or stay?", [13, "Alun asks for a gift"], "She cannot both stay to guard him and run ahead to warn Brynn. Alun asks her to go. She wants him to teach her about sorrow."],
    ["hammerwood", "motion", "The hammer left", [13, "the departure from camp"], "Alun sends the dog ahead. The three leave a weapon behind by the water as they turn west on the faint path."],
    ["appeal", "sense", "Green light", [13, "west of Esferth"], "Kendra ventures under the trees and asks for help for the riders. She sees a green figure, but the faerie who might have answered left long ago. The reader learns why courage can go unrewarded."],
    ["heresy", "court", "A confession", [14, "the ride back beside the river"], "Aeldred tells Ceinion what he believes about the beings in the forest. He fears the fever may be punishment for holding a conviction at odds with the teaching he defends."],
    ["message", "sense", "Brynn sees her", [14, "the night watch with Rhiannon"], "The daughter sees an empty slope where the father sees a visitor. When he comes back through the gate he has news that changes what everyone in the household will do next."],
    ["west", "island", "Five ships in the west", [14, "Bern on the beach"], "The company has rounded the coast and landed in the Cyngael country. Bern looks inland at the hills and wonders which men will have to stay to guard the ships."],
    ["bear", "body", "Between bear and cub", [14, "the stream"], "Alun’s leap into the water discloses the cub. Its mother comes from behind the riders. Cafall’s attack gives them time to get past."],
    ["pasture", "motion", "Out at sunrise", [14, "a girl at the pasture"], "All three think they have crossed the forest impossibly fast. A girl at the pasture tells them Brynnfell has already called up the men. Their warning has outrun them."],
    ["find", "knowing", "No rust", [14, "the later woodcutters"], "Long after this crossing a man cutting wood finds an Erling hammer by a pool. The head and handle are curiously untouched by age.", "discovery"],
  ]);
  section("return", "Duel and release", "Ch. 15–16", [
    ["church", "court", "Kendra confides", [15, "the old church during the fair"], "She tells Ceinion that she could sense Alun’s whereabouts until he went into the wood. The point where the knowledge stops is precisely where she needs it most."],
    ["foes", "island", "The father", [15, "the slope at day’s end"], "After the night march Bern looks uphill at the men who have been expecting them. Thorkell is among them. The advantage of surprise has gone."],
    ["terms", "knowing", "Terms", [15, "the offer of a duel"], "Thorkell explains what a warrior company might agree to after losing a contest. A defeat under agreed terms leaves its honour intact. Brynn’s side will also have to keep its word."],
    ["choice", "motion", "Thorkell offers", [15, "choosing a champion"], "Others have claims to fight for the defenders. The one who knows about the son among the enemy is also the one who takes the contest upon himself."],
    ["left", "body", "Brand’s left", [15, "the opening and the fatal blow"], "Thorkell can read the movement that betrays Brand’s next stroke. He tells his opponent about the fault only after the stroke has landed.", "battle"],
    ["word", "sense", "Last word", [15, "the fall in the grass"], "The dying man turns towards the Erlings. Even the sound of the place name is uncertain here. The sailors’ later certainty about the message will be much greater.", "death"],
    ["reading", "court", "Grief from afar", [16, "Kendra with the king and Ceinion"], "Kendra reads grief in Alun. Her listeners infer a duel and try to put a name to the loser. The emotion reaches them more clearly than its cause."],
    ["price", "island", "A chosen loss", [16, "Brand and Brynn after the contest"], "Brynn says the champion meant to lose. Brand has to reconsider the advice he heard just after striking. The offer of safe withdrawal stands."],
    ["stone", "motion", "Round the ash", [16, "the second approach to the pool"], "Brynn walks south along the water, turns inland by an ash and moves the great stone. Alun keeps both torches alight while the hiding place is opened."],
    ["blade", "island", "The prize", [16, "the cloth unwrapped"], "The small jewelled sword the Erlings wanted was taken on a raid in Ferrieres. The blade passes instead to a man who has a task to perform for the dead.", "revelation"],
    ["souls", "body", "Kneeling souls", [16, "the figures by the water"], "Alun uses the blade again and again to free souls once taken and then cast off. The clearing grows quiet before the music starts."],
    ["gesture", "sense", "Her hand", [16, "the procession halts"], "The queen lets go of the rider’s hand. This time the company waits. Alun has to let Dai choose whether to leave that brilliance."],
    ["free", "knowing", "Dai comes ashore", [16, "the last gift"], "Dai rides across alone and comes forward on foot. With Brynn praying behind him, Alun can use the sword one last time to release his brother.", "revelation"],
    ["gatehome", "motion", "The gate", [16, "the return from the trees"], "Alun asks Rhiannon to forgive what he said the night Dai died. She asks him to sing in the hall. At the gate another prince has waited to walk back in with her."],
  ]);
  section("dawn", "Two dawns", "Ch. 17", [
    ["meaning", "knowing", "Nine nights", [17, "Bern at the oar"], "Near Ferrieres, Bern hears a destination in his father’s last word. Brand treats the idea as guidance from the dead. The company can make one more attempt at a profitable return."],
    ["gold", "island", "The royal tombs", [17, "the valley beyond the river"], "Following an old raiding route, the men kill the few defenders and carry away treasure, books and people. They do not find another silver sword.", "battle"],
    ["storm", "body", "A ship lost", [17, "the homeward storm"], "They sing coming into Jormsvik. The price of the voyage includes the ship and thirty-two men lost after the company had already secured the plunder."],
    ["winter", "court", "Winter in Rheden", [17, "Judit’s marriage"], "The northern marriage has its public ceremony, including homage to Aeldred. The court has already begun to consider the terms of another union, this time to the west."],
    ["intent", "court", "News of Alun", [17, "Kendra tells the king where Alun is"], "Kendra can report her intended husband’s plans before a formal embassy arrives. Her father and Ceinion have reason by now to believe her.", "milestone", "recap"],
    ["chest", "island", "Silver for Frigga", [17, "the three messengers"], "A small boat brings a chest and key to Rabady. The news includes the death of Frigga’s first husband. The young man who sent the silver does not know where she now lives."],
    ["vacancy", "motion", "Gates open", [17, "the spring challenges"], "A stranger can have the place in the company that Bern once had to fight for. The departing man hears the company strike their shields as he rides north."],
    ["voice", "sense", "Her voice", [17, "a twig breaks on Rabady"], "The voice that once directed his escape is unmistakable in the dark. Anrid has already arranged the death of the woman Bern had come prepared to kill."],
    ["door", "knowing", "A barn door", [17, "first light over the fields"], "Frigga’s message tells Bern a door needs mending. The family house could be bought back. He and Anrid set out towards the settlement as dawn shows behind the old stone."],
    ["dawnwest", "court", "Dawn", [17, "Ceinion at the open window"], "Ceinion thinks of travelling home with a royal wedding ahead and a grave to visit by the sea. The chapter leaves Kendra and Alun’s wedding in the future."],
  ]);
  const get = id => events.find(e => e.id === id);
  function link(from, to, kind, label, note, certainty = "canonical") {
    const both = [get(from), get(to)];
    links.push({ from, to, kind, label, shortLabel: label, books: [title], certainty,
      ...cite(both.map(e => e.locator).join(" · "), note, citedBy(both)) });
  }
  link("market", "theft", "retrograde", "Night before", "Bern’s account takes the story behind the merchant’s morning wait.");
  link("first", "axe", "foreshadow", "Who died?", "The faerie knows before Kay gives us the order of the blows.", "inferred");
  link("axe", "claim", "causal", "Moonless", "Dying first under this sky makes the Cyngael the one she can claim.");
  link("rise", "brother", "foreshadow", "The queen’s gift", "The faerie imagines how the queen will receive the soul. Alun sees the rider holding her hand.", "inferred");
  link("music", "light", "causal", "He turns", "The sound causes Alun to turn and look. The source of the light comes into view.");
  link("accuse", "stoning", "causal", "Blame", "The public explanation of the missing horse gives the islanders people to punish.");
  link("fever", "camburn", "retrograde", "The old war", "The fever returns the king to the scene of his father’s defeat.");
  link("peace", "tribute", "causal", "The payment", "The defeated leader’s tribute fulfils the terms that once so offended Burgred.");
  link("guthrum", "target", "causal", "The name", "What Guthrum tells Aeldred allows Ceinion to see a purpose in a senseless raid.");
  link("signal", "scheme", "causal", "A rescue", "Picking up the straggler gives Ivarr a chance to persuade Brand to go west.");
  link("ahead", "message", "causal", "The warning", "A rider’s request reaches the house before the riders themselves.");
  link("word", "reading", "convergence", "The loss", "Kendra knows Alun grieves before the party in Esferth can tell who has fallen.");
  link("stone", "blade", "causal", "Recovered", "Moving the boulder brings the long-sought prize back into view.");
  link("gesture", "free", "causal", "His choice", "The queen leaves Dai free to move. The brother who once failed to reach him waits on shore.");
  link("meaning", "gold", "causal", "A destination", "The company votes to act on Bern’s interpretation of the word heard on the hillside.");
  function follow(name, note, stops) {
    const rows = typeof stops === "string" ? stops.split(" ").map(get) : stops;
    return { name, note, stops: rows.map(e => e.name), refs: citedBy(rows) };
  }
  const routes = [
    follow("The watcher and Alun", "Chapter 3 · Keep Kay’s two editorial breaks. The blows return as an explanation after the watcher has left the tree. The music at the pool precedes recognition.", reading),
    follow("What became of the horse?", "Chapters 1, 5, 9 and 17 · Compare the guess in the market, the version used at the trial and the means by which Bern makes each crossing.",
      "market translation theft iord anrid swim accuse wager gurd warning vacancy voice door"),
    follow("The cost of being an heir", "Chapters 2–17 · The loss of one prince changes the fate of his brother. An Anglcyn succession that looked secure is also in doubt when two heirs enter the same wood.",
      "scout welcome axe chase vigil fever camburn peace tribute rose rideout song missing church gatehome winter intent dawnwest"),
    follow("Thorkell’s loyalties", "Chapters 4–17 · What Enid asks of a prisoner matters again when the only man able to avert a battle sees his own child among the attackers.",
      "rescue hostage mikkel shield guard gate son funds warning hammerwood foes terms choice left word price meaning chest"),
    follow("The attack no one ordered", "Chapters 8–15 · The killing of a valuable captive gives the cleric a clue to an expedition’s real purpose. The company adopts the plan even after the employer dies.",
      "earl fires funds wheel guthrum target bows tracks detour signal scheme ivarr course west foes"),
    follow("Who carried the warning?", "Chapters 4 and 10–15 · Follow the two efforts to get word through the forest. Kendra’s green visitor has a different role from the faerie who gets to Brynn first.",
      "cafall detour song shiver ahead hammerwood appeal message bear pasture find church"),
    follow("The sword at the water", "Chapters 3–17 · Compare the two visits to the water and the two expeditions to the same sanctuary. What attracts a raider to the weapon differs from what Alun can do with it.",
      "claim rise brother cry hill scheme stone blade souls gesture free meaning gold storm"),
    follow("The two women of Rabady", "Chapters 1–17 · Anrid’s decision in the pines, her rise to power and the arrival of Frigga all complicate Bern’s intention to settle accounts and leave the island.",
      "theft iord anrid accuse stoning office widow chest voice door"),
    follow("What Kendra knows", "Chapters 7–17 · Read the distance between a perception and the event that might explain it. The princess tells Ceinion where her knowledge ends.",
      "arrival gate call rideout missing appeal heresy church reading intent dawnwest"),
  ];
  const chronology = {
    basis: "Read left to right in narrative order. In chapter 3 the clock slows to follow the two breaks in Kay’s reading, then returns to the scale of whole scenes. Two dawns end the volume, first on Rabady and then further west.",
    uncertainty: "The shift in tense gives no measure of the interval between the claim and the Ride. The Camburn sequence reaches back into Aeldred’s youth. The scenes of the pursuit revisit the same afternoon from shore and sea.",
    travel: "The two riders who enter the wood acquire a third companion. The faerie gets to Brynn before them. Kendra’s appeal in a different part of the wood cannot have started that errand.",
    refs: [0, 7, 10, 14, 15, 16, 17, 18, 21],
  };
  return view("-timeline", "The delay before recognition",
    "The watcher knows almost at once. Alun must wait to recognize the rider, and much longer to release him. Follow the order of the telling through three parts, from the merchant’s interrupted trade to Ceinion’s last waking thoughts.",
    { chart: "timeline", archetype: "chronicle", calendar: "The novel and Kay’s reading · Narrative order", cartouche: [305, 37],
      chronology, tracks, eras, events, links, axis: { ticks },
      scale: { unit: "passage", xLeft: 142, xRight: 1365, breakGap: 13, segments } },
    routes, "The first route isolates the composite reading. In chapter 3 the chart restores the intervening events after each break, starting with the hammer and the death of Mikkel respectively. Spacing indicates reading order, including recollections and changes of viewpoint.");
}

// Two generations per band. A betrothal, an inherited feud and a change
// of office have different meanings here from the marriages.
function kin() {
  const houses = [
    ["owyn", "Cadyr", "#206561"], ["king", "Anglcyn", "#604977"], ["rheden", "Rheden", "#4a6492"],
    ["brynn", "Brynnfell", "#846525"], ["volgan", "The Volgan", "#8b4333"], ["erlond", "Erlond", "#594937"],
    ["bern", "Rabady", "#8b4333"], ["compound", "The women’s settlement", "#29665d"],
  ].map(([id, name, color]) => ({ id, name, color }));
  const nodes = [], edges = [], unions = [];
  function add(house, id, x, row, name, epithet, evidence, w = 128) {
    nodes.push({ id, house, name, epithet, ...evidence, at: [x, [164, 286, 430, 557, 712, 842][row]],
      generation: row % 2, w, h: 60, size: 15, major: true, solid: row % 2 === 1 });
  }
  const tie = (from, to, kind, label, note) => edges.push({ from, to, kind, label, note });
  const marry = (id, partners, children, note) => unions.push({ id, partners, kind: "marriage", children, note });
  add("owyn", "ludh", 116, 0, "Ludh", "Scout’s father", chapter(2, "Ceinion names the prisoner’s father",
    "The cleric asks if the captive is Ludh’s son. The scouts’ mistake has put a cousin of both princes in the hands of the man whose cattle they meant to drive off.", 3));
  add("owyn", "owyn", 343, 0, "Owyn", "Prince of Cadyr", chapter(2, "the princes in Arberth while their father is away",
    "Dai is his heir when the two leave Cadyr. The change in succession comes in the farmyard. By the time of the marriage negotiations it is Alun who must ride home to consult him.", 0, 1, 3, 7, 21));
  add("owyn", "gryffeth", 116, 1, "Gryffeth", "The captive", chapter(2, "Alun’s borrowed harp",
    "The cousin goes ahead with the harp as his disguise, though he cannot play. Captured in Arberth, he gives Dai an urgent reason to consider a raid even after the other men have lost the advantage of surprise.", 3));
  add("owyn", "dai", 267, 1, "Dai", "First heir", chapter(3, "the yard and the mare",
    "At the head of the cattle party he is the future ruler. His death leaves Alun that place. At the second meeting by the water the queen opens her hand and Dai can finally choose whether to approach his brother.", 0, 1, 3, 20));
  add("owyn", "alun", 423, 1, "Alun", "Surviving heir", chapter(3, "Ceinion calls for a horse",
    "The cleric names Alun as heir even as the young man risks his life pursuing the archer. The brother he fails to reach in the shallows comes back to him beside the same water in chapter 16.", 0, 3, 20));
  tie("owyn", "alun", "parent", "Younger son", "Chapter 3 · Ceinion urges Brynn to send riders after the surviving heir.");
  tie("owyn", "dai", "parent", "First heir", "Chapter 2 · Dai thinks of the duties of his father’s successor on the ridge.");
  tie("alun", "dai", "kin", "Brothers", "Chapters 3 and 16 · The cry from the water goes unanswered. At the next Ride it is Dai who comes to Alun.");
  tie("ludh", "gryffeth", "parent", "Son", "Chapter 2 · Ceinion confirms the scout’s patronymic when he questions the brothers.");
  tie("gryffeth", "dai", "kin", "Cousins", "Chapter 2 · The captive’s cousins discuss rescue. The particular side of the family stays open.");

  add("king", "gademar", 550, 0, "Gademar", "Lost at Camburn", chapter(6, "the fever and the winter defeat",
    "The king and one of his sons die at Camburn. In the fever that returns to Aeldred years later, the disaster that put him on the throne can still start all over again.", 3));
  add("king", "aeldred", 745, 0, "Aeldred", "Surviving son", chapter(6, "Osbert in the marshes and the return to Redhill",
    "The last son of Gademar builds a force from a handful of fugitives. At victory he has a harder task for his followers. They must accept as a tributary the man they had hoped to kill.", 3));
  add("king", "elswith", 970, 0, "Elswith", "The queen", chapter(17, "the queen revises her timetable",
    "Elswith once hoped to withdraw to a religious house. After Judit’s match there will be Kendra’s wedding to manage, and the king’s health will still require her attention even after she retires.", 3, 10));
  add("king", "kendra", 614, 1, "Kendra", "Younger daughter", chapter(15, "the confession in the old church",
    "She tells Ceinion what she can sense of Alun and exactly where that knowledge failed her. Later she brings news of the duel to her father. She takes the initiative again in telling him whom she will marry.", 3, 20, 21));
  add("king", "gareth", 774, 1, "Gareth", "Younger son", chapter(13, "Kendra and the watcher by the river",
    "With Athelbert gone, the possibility of inheriting the kingdom hangs over Gareth. He keeps watch while Kendra ventures into the trees. The court knows how little he wants to be king.", 3, 19));
  add("king", "athelbert", 937, 1, "Athelbert", "Heir to the king", chapter(12, "the song in the wood",
    "The Anglcyn heir comes after Alun and Thorkell in person. At Brynnfell he waits for Rhiannon at the gate. Her imagined future there remains distinct from Aeldred’s later calculations about the match.", 3, 20, 21));
  add("king", "judit", 1094, 1, "Judit", "Lady of Rheden", chapter(7, "the sword in the meadow",
    "The narrator looks ahead from her pursuit of her brother to her fame in Rheden. The winter ceremonies in chapter 17 join her marriage to a public act of submission before her father.", 3, 21));
  add("rheden", "prince", 1281, 1, "The prince", "Of Rheden", chapter(17, "Judit’s wedding in the north",
    "Judit marries the prince in Rheden over the winter festivities. The king and queen travel north for this union. By then they are already considering terms for a second alliance in the west.", 12));
  tie("gademar", "aeldred", "parent", "Son", "Chapter 6 · After Camburn Aeldred must recover his father’s kingdom.");
  marry("anglcyn", ["aeldred", "elswith"], ["kendra", "gareth", "athelbert", "judit"],
    "Characters · The Anglcyn. Chapters 6–7 · The royal marriage and the four children who entertain Ingemar’s son while the king recovers.");
  marry("winter", ["judit", "prince"], [], "Chapter 17 · The court travels to Rheden for the wedding at the winter solstice.");
  tie("alun", "kendra", "bond", "Promised", "Chapter 17 · The families are arranging the marriage. Ceinion still looks forward to the royal party sailing west.");

  add("brynn", "brynn", 126, 2, "Brynn", "Erling’s Bane", chapter(4, "the captive recalls his former escape",
    "The man who killed Siggur recognizes an old enemy in the prisoner. In the second confrontation he has to trust Thorkell to fight for the household that took him prisoner.", 3, 19));
  add("brynn", "enid", 314, 2, "Enid", "Takes a guard", chapter(4, "the price of Thorkell’s life",
    "Her husband has demanded that the prisoner reveal his comrades’ ships. Enid interrupts when Thorkell prefers death. She claims him for her own guard and insists on knowing his name.", 3));
  add("brynn", "rhiannon", 220, 3, "Rhiannon", "Eldest daughter", chapter(4, "the vigil by Dai’s body",
    "Preparing the dead guest, she faces his brother’s accusation. At the second alarm she and her mother must alert the workers and prepare to tend the wounded. Alun later asks her forgiveness.", 3, 7, 18, 20));
  marry("arberth", ["brynn", "enid"], ["rhiannon"], "Chapters 2–4 · Rhiannon is their eldest daughter. Other sisters are mentioned among those used to taking her orders.");
  add("volgan", "siggur", 602, 2, "Siggur", "The Volgan", chapter(11, "Ivarr thinks of the songs",
    "Brynn killed Siggur before Ivarr was born. The songs keep the defeat alive, along with the desire to recover a weapon that the older raider once carried. The branches below skip a generation.", 3, 8));
  add("volgan", "mikkel", 510, 3, "Mikkel", "First attack", chapter(3, "Brynn held at sword point",
    "The attacker invokes his grandfather when he thinks the advantage is his. Brynn breaks free and kills him. Ivarr remembers how much his brother had counted on the prestige of the recovered sword.", 3, 15));
  add("volgan", "ivarr", 694, 3, "Ivarr", "Last grandson", chapter(11, "the argument aboard ship",
    "The surviving heir uses his wealth to hire men from Jormsvik. He wants revenge on everyone in Brynn’s household. Brand kills him, yet the company can still see an advantage in taking the sword.", 3, 19));
  for (const id of ["mikkel", "ivarr"]) tie("siggur", id, "ancestor", "Grandson",
    id === "mikkel" ? "Chapter 3 · Mikkel announces his descent in the yard." : "Chapter 11 · Ivarr calculates the cost of hiring the company with his inheritance.");
  tie("mikkel", "ivarr", "kin", "Brothers", "Chapter 3 · Thorkell names the archer by pointing to the brother Brynn just killed.");
  add("erlond", "ingemar", 895, 2, "Ingemar", "Pays tribute", chapter(6, "the settlement at Redhill",
    "Aeldred accepts his oath and conversion. Burgred cannot understand this mercy. Years of tribute and the arrival of the defeated leader’s son give Osbert an answer.", 3));
  add("erlond", "hakon", 895, 3, "Hakon", "Carries tribute", chapter(7, "the visitor in the meadow",
    "Much younger than his brothers, Hakon has come west with the payment. He can spend time with all four royal children. On the night of the alarm he recognizes Kendra by the river.", 3, 13));
  tie("ingemar", "hakon", "parent", "Youngest", "Chapters 6–7 · The father who fought the king sends his son to the king’s court.");

  add("bern", "thorkell", 167, 4, "Thorkell", "First husband", chapter(9, "a warning in the river",
    "Exile cost his son his freedom. Serving the Cyngael after the first attack, Thorkell warns Bern that the truth about his parentage could now cost him his life. Schellenberg follows the change of sides.", 2, 3, 5, 8));
  add("bern", "frigga", 350, 4, "Frigga", "Twice married", chapter(9, "the walk past the execution stone",
    "Skadi’s daughter has little standing as a second wife in the dead governor’s house. She seeks Anrid out after dark. Their shared knowledge of Bern’s escape will matter when the silver arrives.", 2, 3, 21));
  add("bern", "halldr", 530, 4, "Halldr", "Second husband", chapter(1, "Bern remembers the confiscation",
    "The governor takes Frigga as his second wife after exiling her husband. His own funeral comes to a standstill because the son he reduced to servitude has made off with his favourite horse.", 3, 4));
  add("bern", "bern", 112, 5, "Bern", "Only son", chapter(15, "looking uphill at his father",
    "The escaped servant joins the company from Jormsvik. He meets his father twice on opposing sides. After the duel, his reading of a last word finances a gift to the mother he left behind.", 2, 3, 9, 13, 21));
  add("bern", "siv", 264, 5, "Siv", "In Vinmark", chapter(1, "the garment against the cold",
    "Wearing the clothing his older sister made, Bern wonders how many children she has now. Her marriage took her across the strait, but he fears that news of the theft may still reach her.", 3));
  add("bern", "athira", 420, 5, "Athira", "A message home", chapter(1, "a correction in the dark",
    "Bern guesses the wrong sister. It is Athira who married the young woman’s brother. She also sent a message to Frigga, one reason the apprentice knows more of Bern’s family than he expects.", 3));
  add("compound", "husband", 602, 5, "Her husband", "Anrid’s brother", chapter(1, "the marriage across the strait",
    "The man stays off the island in this account. His marriage to Athira gives his sister a reason to feel connected to a household from which Bern thinks she is quite independent."));
  marry("first", ["thorkell", "frigga"], ["bern", "siv", "athira"],
    "Chapter 1 · The only son stays on Rabady and both daughters marry on the mainland. Chapter 9 · Frigga thinks about her three absent children.");
  marry("second", ["frigga", "halldr"], [], "Chapters 1 and 9 · A second marriage for Frigga, and a subordinate place in Halldr’s household.");
  marry("mainland", ["athira", "husband"], [], "Chapter 1 · Anrid explains why she considers Bern family. He objects to the inference.");
  add("compound", "anrid", 782, 5, "Anrid", "The new seer", chapter(17, "the voice among the trees",
    "When Bern recognizes her voice, the apprentice has become the island’s seer. She has arranged for Frigga to be waiting. She explains that a successor could release her from office.", 3, 5, 9));
  add("compound", "iord", 782, 4, "Iord", "The former seer", chapter(5, "the accusation before Sturla",
    "Anrid attributes Bern’s theft and escape to the seer’s magic. Iord says she only pretended to help. The death sentence establishes who controls the settlement, leaving the story of the spell contested.", 3, 5));
  add("bern", "sturla", 952, 4, "Sturla", "New governor", chapter(5, "the assembly and the appointment",
    "The free islanders elect the governor. He appoints Anrid after the stoning. In their later bargaining, she can raise the matter of Bern’s old family house and get new buildings for the women.", 3, 21));
  tie("husband", "anrid", "kin", "Siblings", "Chapter 1 · The apprentice identifies Athira as her brother’s wife.");
  tie("iord", "anrid", "substitution", "Office", "Chapters 5 and 17 · An appointment by the governor transfers the office of seer.");
  tie("sturla", "anrid", "bond", "Appoints", "Chapter 5 · Sturla chooses Iord’s successor. Chapter 17 · The pair negotiate almost as equals.");

  const text = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const path = (pts, opts = {}) => ({
    path: "M" + pts.map(p => p.map(Math.round).join(" ")).join(" L"), weight: 2, stroke: "trim", ...opts,
  });
  const mount = (x, gait, tint) => rider(x, 509, { gait, scale: 2.7, horseTint: "#856748", tint })
    .structures.map(s => path([...s.points, s.points[0]], { stroke: "pen", weight: .9, fill: s.tint }));
  const direction = (dir, y) => {
    const from = 1199 - dir * 117, to = 1199 + dir * 117;
    return [path([[from, y], [to, y]], { weight: 3 }),
      path([[to - dir * 20, y - 8], [to, y], [to - dir * 20, y + 8], [to - dir * 14, y], [to - dir * 20, y - 8]], { fill: "trim" })];
  };
  const vignettes = [
    {
      name: "One brother sees the other", ...chapter(3, "Alun’s first sight of the Ride",
        "Alun stays in the shallows. Dai passes him. The diamond follows Dai’s soul on the map and in the diagram.", 0),
      marks: [
        ...mount(1127, "stand", "#954732"), ...mount(1270, "walk", "#23706e"),
        path(diamond(1270, 412, 16), { fill: "#9c462e" }),
        ...times(4, i => path(arc(1199, 512 + 6 * i, 136 - 13 * i, 7, 2, 178, 18), { weight: 1.5 })),
        text(1127, 569, "Alun calls.", 18, true), text(1270, 569, "Dai rides past.", 18, true),
      ],
    },
    {
      name: "Father and son on opposing sides", ...chapter(15, "the armies below Brynnfell",
        "The arrows distinguish loyalties. Schellenberg counts the meeting at the river as well as the confrontation at the slope.", 2, 13),
      marks: [
        text(1199, 712, "Thorkell guards the farm.", 18, true),
        ...direction(-1, 746), ...direction(1, 798),
        text(1199, 839, "Bern rows for Jormsvik.", 18, true),
        text(1199, 882, "Twice they meet as foes.", 17),
      ],
    },
  ];
  const routes = [];
  function trace(key, name, note, rows) {
    const visits = rows.map(([id, label, n, where, detail]) => ({
      id: key + "/" + id, place: nodes.find(p => p.id === id).name, label, ...chapter(n, where, detail),
    }));
    const route = journey(name, note, visits);
    // The stops identify the scenes. The route also cites the family ties that join them.
    route.refs = citedBy([route, ...rows.map(([id]) => nodes.find(p => p.id === id))]);
    routes.push(route);
  }
  trace("heir", "The heir on the mare", "An affair among cousins becomes a question of succession for Cadyr and a marriage negotiation for two courts.", [
    ["gryffeth", "The risk to a cousin", 2, "the lost scout", "The two brothers might abandon the cattle raid. Leaving their cousin in captivity presents another problem."],
    ["dai", "Responsibility", 2, "the brothers in hiding", "Dai measures his own conduct against the leadership expected of the eldest son."],
    ["alun", "The chase", 3, "the order to ride after Alun", "One son has already died as a guest of Brynn. The other, now the heir, is riding a strange horse into darkness."],
    ["owyn", "Consent", 17, "news from Cadyr", "Even when Kendra knows the answer she wants, her father can still ask whether Owyn approves."],
    ["kendra", "Her own terms", 17, "the declaration before Ceinion", "The young woman is prepared to follow Alun. Her resolve makes the question of a formal alliance urgent."],
    ["aeldred", "Two children", 17, "the calculation after the interview", "If Kendra secures the tie to the west, the king sees less political use for a similar match for Athelbert."],
  ]);
  trace("tributary", "The price of a crown", "A household broken in the winter campaign has to decide how to treat the enemy’s children and whom to send into danger next.", [
    ["gademar", "The winter field", 6, "the king’s nightmare", "The dead at Camburn include the king and a son. The survivor carries their deaths back into the present in his sleep."],
    ["aeldred", "Recovery", 6, "the marsh refuge", "The life Osbert saves is now the future of a dynasty. The fugitive can still call men to him."],
    ["ingemar", "Terms", 6, "Burgred and Osbert after the victory", "Conversion and tribute spare the defeated leader. Burgred has to decide if he can live with that decision."],
    ["hakon", "Proof of payment", 6, "Osbert reports to the king", "The arrival of a son bearing tribute is evidence that the king’s much disputed settlement can hold."],
    ["athelbert", "In the king’s place", 6, "who received the visitor", "With Aeldred ill, his heir receives the son of their old adversary with his own brother beside him."],
    ["gareth", "An unwanted prospect", 13, "waiting by the river", "While the older prince is missing, the boy waiting for his sister may have become the heir."],
  ]);
  trace("feud", "Who inherits the sword?", "The grandsons have a claim to avenge. The sword itself has an entirely different use at the end of the confrontation.", [
    ["siggur", "The first defeat", 4, "Brynn recognizes a survivor", "Thorkell is a living connection to the attack twenty-five years earlier in which the Volgan died."],
    ["mikkel", "A family name", 3, "the hostage", "Mikkel claims his place in the line with his sword at Brynn’s body. A distraction at the brewery breaks his advantage."],
    ["ivarr", "The inheritance", 11, "the expense of the expedition", "Now sole heir, Ivarr can afford to set a much larger force in motion. He disguises his interest in Brynnfell."],
    ["brynn", "The missing enemy", 15, "terms from the slope", "Brynn demands Ivarr and discovers that the men in front of him have already killed the man who paid them."],
    ["thorkell", "One champion", 15, "the proposed settlement", "He finds a way to secure a retreat the company could accept without surrender, then takes the risk himself."],
    ["alun", "Another use for the blade", 16, "the unwrapped sword", "Brynn brings the weapon to the water. The last person Alun uses it to release is the heir whose place he has taken."],
  ]);
  trace("kinship", "The reach of a marriage", "The tie Bern dismisses in the dark is the one his rescuer says she came to honour.", [
    ["siv", "A mistaken guess", 1, "the apprentice speaks", "Bern knows both sisters married on the mainland. Siv is the first he thinks of."],
    ["athira", "The correction", 1, "the other sister", "Athira’s marriage has made a connection between two households across the water."],
    ["husband", "A brother left behind", 1, "kin on the island", "His sister has been brought to an unfamiliar place where the women are discouraged from keeping their old ties."],
    ["anrid", "A reason to intervene", 1, "the escape plan", "The connection gives her a reason to approach Bern at real risk to herself. He has no idea who she is."],
    ["bern", "The voice returns", 17, "footsteps by the fields", "A year of service has changed his appearance. He recognizes the voice before he can see her face."],
    ["frigga", "An invitation", 17, "the broken door", "The message about a repair to the barn makes home imaginable again. The young people walk towards the settlement together."],
  ]);
  trace("offices", "Two vacancies on Rabady", "The assembly fills one office. The man it chooses can then decide the fate of another.", [
    ["halldr", "A delayed funeral", 1, "the empty market", "The death of the governor has halted trade while the islanders wait to burn his body with his favourite horse."],
    ["sturla", "The assembly’s man", 5, "the formal visit", "The elected governor brings gifts to the powerful seer. The meeting gives him a personal stake in the subsequent accusation."],
    ["iord", "The condemned", 5, "the six women", "Iord and five others die by stoning. Each household eager for public redress has reason to back the charge."],
    ["anrid", "The appointment", 5, "after the southern ship has left", "The governor gives the young accuser the office of the woman against whom she testified."],
    ["frigga", "The visitor", 9, "the settlement door", "Frigga comes for help. The young woman who receives her with the snake coiled around her breaks down in tears."],
  ]);
  trace("matches", "A queen’s calendar", "A winter wedding, a proposed spring journey and a moment of possibility at a farm gate belong to different stages of courtship.", [
    ["rhiannon", "The gate", 16, "the torch and the waiting prince", "On her way back from speaking to Alun she discovers another prince waiting. Her mother has told him where she went."],
    ["athelbert", "A possible future", 16, "inside the fence", "The heir returns with Rhiannon through the gate she bars behind them. She has begun to picture a life that might follow."],
    ["judit", "A public marriage", 17, "the journey north", "The first daughter marries in Rheden. The ceremony brings together two courts at the winter solstice."],
    ["prince", "A political price", 17, "the kiss of the ring", "The festivities for the young couple include a formal acknowledgment of Aeldred’s authority by the ruler of Rheden."],
    ["elswith", "One more wedding", 17, "the queen’s new plan", "The prospect of arranging another ceremony gives Elswith an argument for staying at court."],
    ["kendra", "The spring crossing", 17, "Ceinion waits for daybreak", "The king and queen are to go west. Ceinion thinks of the influence Kendra’s husband will have in more than one of the Cyngael lands."],
  ]);
  const band = (id, label, left, right, top, bottom) => ({ id, label, left, right, top, bottom, kind: "house" });
  return view("-kin", "When kin meet again",
    "Follow the gap between the heirs of Cadyr and the Anglcyn court. The dashed bond anticipates Kendra’s marriage. Judit’s wedding has already taken place. Below, the grandsons of the Volgan inherit a quarrel, while on Rabady a marriage on the mainland helps Bern escape.",
    { chart: "genealogy", cartouche: [700, 49], houses, nodes, edges, unions, vignettes,
      bands: [
        band("sons", "Cadyr and the two royal matches", 31, 1369, 94, 340),
        band("hall", "Brynnfell", 31, 409, 361, 616), band("sword", "The Volgan’s grandsons", 427, 775, 361, 616),
        band("tribute", "Erlond", 793, 997, 361, 616), band("water", "The first Ride", 1015, 1369, 361, 616),
        band("family", "Rabady and the mainland", 31, 1035, 638, 909), band("foes", "The second raid", 1053, 1369, 638, 909),
      ] }, routes, "The English character list supplies names and family ties. The routes follow the consequences of those ties across households. A dashed tie to Kendra records a planned marriage. The two directions under the second raid stand for different allegiances.");
}

for (const make of [land, timeline, kin, claim]) {
  const sheet = make();
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id)
    write(process.argv[2] || path.join("data", sheet.id), sheet);
}
