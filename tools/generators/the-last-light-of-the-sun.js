// node tools/generators/the-last-light-of-the-sun.js [data/the-last-light-of-the-sun[-timeline|-kin|-claim]]
const fs = require("node:fs");
const path = require("node:path");
const { group, place, shape, arc, ring, line, ribbon, smooth, times, box } = require("../kit/shapes");
const { tree, person, fire, rider } = require("../kit/figures");
const { house, hut } = require("../kit/buildings");
const { wood, panel } = require("../kit/map");
const { tree: family } = require("../kit/tree");
const { writeJSON, writeSheet, weigh } = require("../kit/write");

const companion = "the-last-light-of-the-sun", title = "The Last Light of the Sun";
const [, schellenberg, morgan, reading] = require("../../data/plates/kay.json")[companion].sources.map(s => s[1]);
const limits = "Kay assembled the reading from separate passages. The two breaks give neither chapter boundaries nor elapsed time.";
const cite = (locator, note, refs = [0]) => ({ locator, note, refs });
function view(suffix, name, note, geography, routes = [], extra = "", sources = [reading]) {
  return {
    title, companion, id: companion + suffix, name, note, category: "Fantasy", author: "Guy Gavriel Kay",
    preview: [0, 0, 1400, 960], geography, sources,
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
  const visit = (id, place, label, locator, note, ...links) => ({ id, place, label, ...cite(locator, note), ...(links.length && { links }) });
  const link = (label, hash) => ({ label, hash: "#" + companion + hash });
  const route = (name, note, visits) => ({ name, note, visits, stops: visits.map(v => v.place), major: true, refs: [0] });
  const routes = [
    route("The faerie and Alun", "Follow the faerie down and back up, then Alun from the fence to the shallows. The two paths belong to separate passages.", [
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
    route("The queen’s gift", "Follow the diamond from the first death to the mare. The faerie can only imagine the reception awaiting the soul.", [
      visit("ride/claim", "Farmyard", "The summons", "After the first break · the spoken words",
        "The faerie touches the body. For the first time she speaks the words she was taught. The soul rises."),
      visit("ride/south", "Southward turn", "Toward the wood", "After the first break · the soul turns",
        "The soul touches ground and goes south. The faerie expects the queen to treasure him."),
      visit("ride/mare", "The Ride", "Beside the queen", "Closing image · the mare",
        "The rider has a hand in the queen’s. Alun knows his dead brother and calls to him. The rider gives no sign of hearing.",
        link("The unanswered cry", "-timeline?event=cry")),
    ]),
    route("The other rider", "Alun sees the rider rounding the water to the south. The reading leaves his destination open.", [
      visit("archer/bend", "The bend", "Beyond the trees", "Woodland pool · the other rider",
        "The first horse Alun sees at the pool is already on its way around it."),
      visit("archer/bank", "South bank", "Around the water", "Woodland pool · the turn south",
        "The turn suggests a shortcut to Alun. Only the direction of the detour is given."),
    ]),
  ];
  return {
    ...view("", "A moonless ride",
      "The faerie rejoices at the first death. The diamond above the Cyngael returns above the mare. Alun can see the rider but cannot get past the bar in the shallows. The south bank belongs to the man he had been chasing.",
      { chart: "land", climate: "none", night: true, cartouche: [242, 48], compass: [1290, 110], panels: { x: [divide] } },
      routes, "The farm and pool are separate sketches with north up. The paths, slope contours, shore, scale, dress and staging are imagined. The diamonds identify one soul. The rays show the light of the Ride."),
    places, passages, anchors, scene,
    land: { hills: [crest, beechBank, rise, forkSlope], lakes: [shoreline], forests: woodlands,
      roads: [{ kind: "track", points: path, minZoom: 1 }] },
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
  const blow = note => cite("After the first break · sword and axe", note);
  const gift = note => cite("After the first break · the summons", note);
  const water = note => cite("Woodland pool · after the horse rears", note);
  const closing = note => cite("Closing image · the mare and the queen", note);
  text(862, 86, "Why does the faerie rejoice?", 50, "title");
  text(862, 132, "The first death on a moonless night can belong to the Ride.", 25);
  stroke([[51, 181], [1349, 181]]);
  text(240, 223, "Struck", 22, "heading");
  text(706, 223, "Dead", 22, "heading");
  text(1131, 223, "The faerie’s prize", 22, "heading");
  add({ mark: "shape", path: "M-4 48 H4 V25 H20 V18 H6 V-37 L0 -51 L-6 -37 V18 H-20 V25 H-4 Z",
    at: [79, 301], tint: "teal", fill: "teal", weight: 2, id: "sword", name: "The sword strikes",
    ...blow("The sword strikes the raider. Follow the thinner line to the second death.") });
  add({ mark: "shape", path: "M-4 46 H3 V-23 Q16 -24 30 -10 Q44 -33 30 -50 Q15 -37 3 -38 H-12 V-23 H-4 Z",
    at: [79, 465], tint: "red", fill: "red", weight: 2, id: "blade", name: "The axe strikes",
    ...blow("Another Erling kills the Cyngael with his axe. The thicker line leads up to the first death.") });
  card("blow", 250, 301, 220, "1 · The raider", "teal", 36, blow(
    "The sword has already struck the fallen raider when another man swings his axe. The raider’s wound comes first."));
  card("axe", 250, 465, 220, "2 · The Cyngael", "red", 34, blow(
    "A second Erling strikes the Cyngael from behind with an axe."));
  card("death", 706, 301, 276, "1 · The Cyngael", "red", 36, blow(
    "The blow falls second. The man dies first. The watcher knows which body to approach even before Kay explains the order of the blows."),
    { name: "First dead", shape: "round", weight: 4 });
  card("later", 706, 465, 260, "2 · The raider", "teal", 36, blow(
    "The sword caught him first. By the time he dies, the Cyngael is already dead."), { name: "Second dead" });
  link("sword", "blow", "The first wound", "teal", 3, blow("The sword fells the raider first."), { arrow: "none", onFocus: "blow" });
  link("blade", "axe", "The second wound", "red", 3, blow("The axe strikes second."), { arrow: "none", onFocus: "axe" });
  link("blow", "later", "The sword", "teal", 3, blow("First wounded, second dead. The raider has no claim on the faerie’s attention."),
    { via: [[377, 301], [567, 465]], bend: "arc" });
  link("axe", "death", "The axe", "red", 7, blow("The later blow kills sooner. This is the death the faerie saw from the beech."),
    { via: [[377, 465], [567, 301]], bend: "arc" });
  gem(1131, 301, "soul", "A soul for the queen", gift("She can claim this soul because he died first and there are no moons. Her own standing in the Ride may change."));
  link("death", "soul", "Only without moons", "red", 5, gift(
    "The faerie must move quickly, while the soul is still within reach. Her joy comes with the danger of iron and hooves."),
    { via: [[934, 301]], bend: "elbow" });
  card("queen", 1131, 465, 320, "For the queen", "red", 36, gift(
    "The watcher has never said the words before. The soul responds, and she imagines how the queen will receive him."));
  link("soul", "queen", "A gift", "red", 3, gift("The faerie rejoices in what she has won for someone else."));
  stroke([[51, 554], [470, 554]]);
  stroke([[927, 554], [1349, 554]]);
  text(700, 562, "Kay breaks off the scene", 20, "heading");
  text(700, 602, "The interval stays open.", 22);
  text(351, 665, "Alun in the shallows", 37, "title");
  text(1113, 665, "On the water", 32, "title");
  card("halt", 163, 751, 227, "At a standstill", "ink", 32, water(
    "The horse comes down from the rear. Its hooves stay planted in the shallows. Alun cannot make it take another step."));
  card("music", 440, 751, 166, "Music", "teal", 34, water(
    "Alun hears music and turns his head. He has yet to see the procession."));
  card("light", 710, 751, 168, "Light", "teal", 34, water(
    "The sky has no moons. The growing light belongs to the passing company. Soon it lets him see the hammer on his own saddle cloth."));
  link("halt", "music", "He hears", "teal", 3, water("The sound reaches the rider where he is."));
  link("music", "light", "He looks", "teal", 3, water("Hearing precedes sight."));
  gem(938, 751, "mare", "The rider on the mare", closing("Alun looks back to the queen. The little mare beside her carries a rider."));
  link("light", "mare", "The passing Ride", "teal", 3, closing("By the light of the procession Alun can make out bells and ribbons in the mare’s mane."));
  card("brother", 1185, 751, 300, "Whom does he see?", "red", 30, closing(
    "His brother. The man who died in the farmyard rides by with his hand in the queen’s. Alun calls out and gets no answering glance."),
    { shape: "round", weight: 3 });
  link("mare", "brother", "Recognition", "red", 5, closing("Alun knows his brother. The rider gives no sign of knowing him."));
  link("soul", "brother", "The same man", "red", 3, cite("After the first break · the summons and closing image",
    "Read the two diamonds together. What the faerie can give her queen is the person Alun has lost."),
    { via: [[1355, 301], [1355, 690], [1185, 690]], line: "dashed", bend: "elbow", onFocus: "brother" });
  // A bar ends the horse’s movement. The arrows above it follow perception.
  stroke([[55, 840], [295, 840]], 6, "ink");
  stroke([[297, 811], [297, 868]], 7, "ink");
  text(169, 897, "The horse stays here.", 22);
  for (let i = 0; i < 3; i++)
    add({ mark: "shape", points: arc(1124, 815, 202 - i * 31, 55 - i * 9, 9, 171, 26), tint: "teal", weight: 2 });
  text(619, 848, "Only his gaze can follow.", 29);
  text(1124, 909, "His cries go unanswered.", 24);
  return view("-claim", "First struck, first dead",
    "Follow the crossed lines down from the sword and up from the axe. The faerie claims the soul marked by the diamond. After the break the arrows follow what reaches Alun as he sits motionless. Open the question beside the second diamond to see whom he recognizes.",
    { chart: "diagram", archetype: "board", preferDark: true, cartouche: [216, 98], subtitle: "The yard and the pool", spec });
}

// Ranks in the reading. The sword and axe explain something that the
// watcher has already seen. They do not mark two fresh injuries.
function timeline() {
  const tracks = [
    ["motion", "Movement", "Where they go", "#84733a"],
    ["body", "The body", "Strength and fear", "#5b4781"],
    ["sense", "The senses", "Sound and sight", "#1d6262"],
    ["knowing", "Recognition", "Whose death?", "#942f24"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], eras = [], segments = [], ticks = [], links = [];
  function section(id, label, dates, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    eras.push({ id, segment: id, t0, t1, label, dates });
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: id !== "pool" });
    ticks.push({ t: (t0 + t1) / 2, segment: id, label: id === "pool" ? "Past tense" : "Present tense", major: true });
    for (const [key, track, name, where, note, kind = "milestone", role = "main"] of rows) {
      const readingOrder = events.length + 1;
      events.push({
        id: key, name, track, kind, era: id, segment: id, t: readingOrder - .5, readingOrder,
        narrativeRole: role, date: where, books: [title], major: true, ...cite(dates + " · " + where, note),
      });
    }
  }
  section("beech", "The faerie above the yard", "Opening", [
    ["hooves", "sense", "Hooves to the west", "the first alarm", "The watcher feels hoofbeats through the ground. Her fear arrives before she can see any riders."],
    ["fence", "motion", "Through the fence", "the attack", "The riders break into the yard. People come running from the buildings with iron in their hands.", "battle"],
    ["iron", "body", "Iron and sap", "the beech", "Iron below weakens the watcher. She can stay in the tree by taking strength from it."],
    ["first", "knowing", "First dead", "the man face down", "She knows who has died first. On a moonless night she can claim his soul, but only if she reaches him in time.", "revelation"],
    ["descent", "motion", "Down the slope", "leaving the tree", "She can no longer fly. She lets go of the beech and passes a man going uphill."],
  ]);
  section("yard", "A soul for the queen", "After the first break", [
    ["sword", "motion", "The sword strikes", "the raider", "The explanation reaches us here. A sword had struck the fallen raider first.", "battle", "recap"],
    ["axe", "knowing", "The axe kills first", "the Cyngael", "The Cyngael died sooner from an axe blow. This identifies the death she had already singled out.", "death", "recap"],
    ["claim", "body", "Her hands on him", "the summons", "She touches the body and speaks the words in spite of the iron around her."],
    ["rise", "sense", "The soul rises", "over the body", "The faerie watches the soul rise and take form. The man turns south toward the trees.", "discovery"],
    ["crest", "body", "Strength returns", "the ridge", "She rejoices in the gift she can bring the queen. She regains strength going uphill, away from the iron."],
  ]);
  section("pool", "Alun among the trees", "After the second break", [
    ["chase", "motion", "After the archer", "the fence", "The telling turns to the past tense. Alun urges an Erling horse into the dark."],
    ["dai", "knowing", "A familiar fork", "the trail junction", "The path brings back the afternoon he spent here with Dai. Alun leaves it and rides into the wood."],
    ["shortcut", "motion", "The shortcut", "the other rider", "The other rider is rounding the pool to the south. Alun tries to intercept him through the shallows."],
    ["halt", "body", "The horse stops", "the rear", "The horse halts and rears. Alun loses his sword as the hooves come down. He cannot make the horse move."],
    ["music", "sense", "Music", "the turn of his head", "The music makes him turn. No light has appeared to him yet."],
    ["light", "sense", "Light", "the procession", "He sees the glow first, then the figures travelling over the surface of the pool.", "discovery"],
    ["fixed", "body", "Hands on the reins", "the sun disk", "Alun means to make a protective sign. He discovers he cannot move."],
    ["hammer", "sense", "The hammer", "the saddle cloth", "By the light of the Ride he sees the emblem on the cloth of the horse he took."],
    ["brother", "knowing", "His brother", "the mare beside the queen", "Only when Alun looks back at the queen does he recognize the rider beside her. He is the brother who died at the farm.", "revelation"],
    ["cry", "body", "The unanswered cry", "the closing image", "His mouth will move. Alun shouts against the music. His brother passes without a sign of recognition."],
  ]);
  function link(from, to, kind, label, note, certainty = "canonical") {
    const locate = key => events.find(e => e.id === key).locator;
    links.push({ from, to, kind, label, shortLabel: label, books: [title], certainty,
      ...cite(locate(from) + " · " + locate(to), note) });
  }
  link("first", "axe", "foreshadow", "Who died?", "The faerie knows before Kay gives us the order of the blows.", "inferred");
  link("axe", "claim", "causal", "Moonless", "Dying first under this sky makes the Cyngael the one she can claim.");
  link("rise", "brother", "foreshadow", "The queen’s gift", "The faerie imagines how the queen will receive the soul. Alun sees the rider holding her hand.", "inferred");
  link("music", "light", "causal", "He turns", "The sound causes Alun to turn and look. The source of the light comes into view.");
  const chronology = {
    basis: "The faerie knows who died first before Kay tells us about the sword and the axe. Read across the two breaks in his composite reading to Alun’s recognition on the water.",
    uncertainty: "Each step follows the telling. The change from present to past tense gives no measure of the interval between the claim and the procession.",
    travel: "Follow the senses at the pool. Alun hears music, sees light and notices the hammer on the saddle cloth before he recognizes his brother.",
    refs: [0],
  };
  return view("-timeline", "The delay before recognition",
    "The watcher knows almost at once. Alun waits through music and light before he recognizes the rider. Follow the bottom row across the two breaks in Kay’s reading. The spacing gives passage order only.",
    { chart: "timeline", archetype: "chronicle", calendar: "Kay’s reading · Order of passages", cartouche: [305, 37],
      chronology, tracks, eras, events, links, axis: { ticks },
      annotations: [
        { at: [192, 557], width: 226, title: "She knows already",
          text: "The faerie picks out the first dead man before we learn which weapon killed him. The blows after the break explain what she saw." },
        { at: [1046, 185], width: 286, title: "The end of the chase",
          text: "After the shortcut the horse will go no farther. Read down to the music and the first light. Alun’s eyes can follow the riders." },
      ],
      scale: { unit: "passage", xLeft: 160, xRight: 1365, breakGap: 24, segments } },
    [{ name: "The watcher and Alun", stops: events.map(e => e.name), refs: [0],
      note: "Opening to closing image · Follow the faerie and Alun to the moment each knows who died. The two blows return in an explanation after the faerie has left her tree." }]);
}

// Opposed triangles. The parent lines diverge from Owyn to his sons and
// converge on Bern. No shared allegiance or marriage follows from them.
function kin() {
  const houses = [
    { id: "owyn", name: "Owyn’s sons", color: "#206561" },
    { id: "bern", name: "Bern’s family", color: "#8b4333" },
  ];
  const rows = [216, 489];
  const branch = left => family({ rows, left, right: left + 570, gap: 142 });
  const brothers = branch(77), parents = branch(753);
  const person = (tree, id, row, name, epithet, evidence) =>
    tree.person(id, row, name, epithet, {
      w: 214, h: 83, size: 18, major: true, solid: row === 1, house: tree === brothers ? "owyn" : "bern", ...evidence,
    });
  const close = "Kay · the trail junction and the closing image";
  const cattle = "Morgan · after Brynn’s victory";
  const review = "Schellenberg · Parts 1 and 2";
  person(brothers, "owyn", 0, "Owyn", "Father of the brothers", cite(
    "Kay · Alun’s response to the vision and the closing image · " + cattle,
    "Kay calls Alun the younger son of Owyn and the man on the mare his brother. Cheryl Morgan names the two young men together as Dai and Alun ab Owyn.", [0, 1]));
  person(brothers, "alun", 1, "Alun", "The younger son", cite(close,
    "At the fork he remembers the afternoon with Dai. At the pool he calls out in vain to the brother he has just recognized."));
  person(brothers, "dai", 1, "Dai", "Beside the queen", cite(close + " · " + cattle,
    "The helmet lies beside Dai in the farmyard. The last image calls the rider Alun’s brother. Morgan’s account of the brothers’ cattle raid helps put a name to him.", [0, 1]));
  person(parents, "thorkell", 0, "Thorkell", "In exile", cite(review,
    "James Schellenberg identifies the exile as Bern’s father. After the farm attack Thorkell joins the Cyngael.", [2]));
  person(parents, "frigga", 0, "Frigga", "Bern’s mother", cite("Schellenberg · discussion of peripheral characters after Part 2",
    "Schellenberg names Frigga as Bern’s mother. The review gives no grounds for assigning her either man’s allegiance.", [2]));
  person(parents, "bern", 1, "Bern", "In Jormsvik service", cite(review,
    "In Schellenberg’s account the exile of his father costs Bern his freedom. He escapes Rabady and joins the Jormsvik mercenaries. He meets his father twice on opposing sides.", [2]));
  // Edges have a single prose note. Their endpoints carry the URL indices.
  const tie = (tree, from, to, kind, label, note) => tree.link(from, to, kind, { label, pinLabel: true, note });
  tie(brothers, "owyn", "alun", "parent", "Father", "Kay · the vision · Alun is Owyn’s younger son.");
  tie(brothers, "owyn", "dai", "parent", "Father", cattle + " · Dai and Alun bear the same patronymic.");
  tie(brothers, "alun", "dai", "kin", "Brothers", close + " · Alun tries to reach his brother.");
  tie(parents, "thorkell", "bern", "parent", "Father", review + " · Exile separates Bern from his father.");
  tie(parents, "frigga", "bern", "parent", "Mother", "Schellenberg · peripheral characters · Frigga is Bern’s mother.");
  const layouts = [brothers.layout(), parents.layout()];
  for (const chart of layouts) if (chart.crossings.length) throw Error(chart.crossings.join("\n"));
  const nodes = layouts.flatMap(l => l.nodes), edges = layouts.flatMap(l => l.edges);
  const x = Object.fromEntries(nodes.map(n => [n.id, n.at[0]]));
  const text = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const path = (pts, opts = {}) => ({
    path: "M" + pts.map(p => p.map(Math.round).join(" ")).join(" L"), weight: 2, stroke: "trim", ...opts,
  });
  const mount = (x, gait, tint) => rider(x, 735, { gait, scale: 5, horseTint: "#856748", tint })
    .structures.map(s => path([...s.points, s.points[0]], { stroke: "pen", weight: .9, fill: s.tint }));
  const direction = (dir, y) => {
    const from = x.bern - dir * 222, to = x.bern + dir * 222;
    return [
      path([[from, y], [to, y]], { weight: 3 }),
      path([[to - dir * 34, y - 12], [to, y], [to - dir * 34, y + 12], [to - dir * 25, y], [to - dir * 34, y - 12]], { fill: "trim" }),
    ];
  };
  const vignettes = [
    {
      name: "One brother sees the other", ...cite(close,
        "Alun stays in the shallows. Dai passes him. Their positions and colours are symbolic."),
      marks: [
        ...mount(x.alun, "stand", "#954732"), ...mount(x.dai, "walk", "#23706e"),
        path(diamond(x.dai, 567, 27), { fill: "#9c462e" }),
        ...times(4, i => path(arc(x.owyn, 735 + 10 * i, 253 - 20 * i, 12, 2, 178, 18), { weight: 1.5 })),
        text(x.alun, 819, "Alun calls.", 26, true), text(x.dai, 819, "Dai rides past.", 26, true),
      ],
    },
    {
      name: "Father and son on opposing sides", ...cite(review,
        "Schellenberg reports two encounters. The arrows distinguish loyalties and give no direction of travel.", [2]),
      marks: [
        text(x.bern, 603, "Thorkell joins the Cyngael.", 24, true),
        ...direction(-1, 635), ...direction(1, 700),
        text(x.bern, 748, "Bern joins the mercenaries.", 24, true),
        text(x.bern, 819, "They meet twice as opponents.", 26),
      ],
    },
  ];
  return view("-kin", "When kin meet again",
    "Alun recognizes Dai on the water. Dai gives no sign of seeing him. The other family meets across a different divide. Thorkell changes sides while his son Bern takes service with the mercenaries. The opposed arrows below Bern show loyalties.",
    { chart: "genealogy", cartouche: [700, 54], houses, nodes, edges, unions: [], vignettes,
      bands: [
        { id: "sons", label: "Owyn and his sons", left: 42, right: 682, top: 118, bottom: 864, kind: "house" },
        { id: "family", label: "Bern and his parents", left: 718, right: 1358, top: 118, bottom: 864, kind: "house" },
      ] }, [],
    "Kay gives the kinship in the closing image. Cheryl Morgan helps identify the brothers. James Schellenberg supplies Bern’s family and the two later encounters.",
    [reading, morgan, schellenberg]);
}

for (const make of [land, timeline, kin, claim]) {
  const sheet = make();
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id)
    write(process.argv[2] || path.join("data", sheet.id), sheet);
}
