// node tools/generators/children-of-earth-and-sky.js [data/children-of-earth-and-sky-…]
// The coast follows lines of sight in the Fantasy Café passage. No published map is used.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { clip } = require("../kit/map");
const { tree } = require("../kit/tree");

const group = "children-of-earth-and-sky";
const title = "Children of Earth and Sky";
const [, [, bay], [, kay], [, allbery]] = require("../../data/plates/kay.json")[group].sources;
const cite = (locator, note, refs = [0]) => ({ locator: "Bay excerpt · " + locator, note, refs });
const breeze = cite("first warning, just after Tico at the prow",
  "The elder Neven notices the wind first. He borrows Danica’s senses. She becomes aware of the change as his warning reaches her in thought.");
const lull = cite("pause at the oars, before the wisewomen",
  "Danica fears a bura could spoil her shot. The breeze eases. She stops rowing to watch. Her grandfather falls quiet, and nothing here says she has shut him out.");
const flight = cite("the pyre and the flight at ten",
  "After the raid Danica escapes to Senjan with her mother and maternal grandfather. Her father and older brother die. The raiders carry off the younger boy.");
const lamp = cite("second flash on the headland",
  "Danica sees the light again. Tico growls. She hushes him and rows north, still watching the water to the west.");
const sheet = (suffix, name, note, limits, geography, sources = [bay], routes = [], extra = {}) => ({
  id: group + suffix, companion: group, title, name, author: "Guy Gavriel Kay", category: "Fantasy",
  preview: [0, 0, 1400, 960], note, geography, sources, books: [{ title, sources, limits, routes }], ...extra
});
const rounded = points => points.map(p => p.map(K.round));
const close = points => [...points, points[0]];

// A single boat big enough to show its two occupants. The dog is out at the prow.
function boat(x, y, scale) {
  return K.place(K.group(
    F.dog(13, -3, { gait: "stand", tint: "#aa8653" }),
    F.person(-2, 0, { pose: "sit", plain: false, hair: "#eebd66", tint: "#86b4d5", hat: "long" }),
    F.boat(0, 0, { crew: 0, w: 44, tint: "#b14b34" }),
    K.shape(K.ribbon([[2, -8], [-10, 5]], 0.5, 1), "interior", "#b68f56")
  ), x, y, { scale, flip: true });
}

function bayMap() {
  const anchors = { strand: [1040, 606], boat: [662, 590], bow: [662, 339], headland: [683, 197] };
  const { strand, boat: afloat, bow, headland } = anchors;
  const shore = (points, seed) => rounded(clip(K.rough(points, { amp: 12, seed }), [-8, -8, 1408, 968]));
  const island = shore([[317, 236], [342, 288], [400, 354], [380, 412], [412, 459], [381, 530],
    [360, 571], [350, 654], [298, 674], [253, 729], [192, 660], [171, 579], [182, 522],
    [153, 443], [209, 400], [221, 320], [275, 297]], 30);
  const mainland = shore([[860, -70], [775, 53], [722, 63], [636, 132], [617, 164], headland, [761, 180],
    [828, 218], [878, 207], [912, 270], [1006, 264], [1035, 357], [990, 414], [1018, 487], [998, 541],
    strand, [1011, 664], [976, 678], [945, 777], [851, 798], [848, 851], [757, 899], [702, 1010],
    [1510, 1010], [1510, -70]], 7);
  // Danica places the raiders’ pass east of town. Mirko remembers her family
  // beyond the mountains. Break the inland spine at the pass, leaving Hrak
  // and both channels free of conjectural peaks.
  const ridges = [
    [[1041, 53], [1117, 90], [1177, 77], [1218, 147], [1277, 166], [1311, 214]],
    [[1357, 335], [1350, 408], [1356, 471], [1336, 558], [1343, 592], [1295, 671], [1198, 693]]
  ];
  const hills = [
    [[903, 44], [981, 75], [1024, 142], [1098, 147], [1149, 196]],
    [[1065, 377], [1119, 338], [1113, 298], [1173, 261]],
    [[1283, 618], [1238, 645], [1175, 641]],
    [[1143, 912], [1059, 925], [982, 893], [918, 897]]
  ];
  const visits = [
    { id: "watch/strand", place: "The strand", label: "A stowaway",
      ...cite("opening, pushing off", "Danica tries to leave quietly. Tico jumps in and refuses to get out. Pushing him overboard would bring a volley of barking."),
      links: [{ label: "Where the story begins", hash: "#" + group + "-timeline?event=launch" }] },
    { id: "watch/wind", place: "Senjan bay", label: "The wind changes", ...breeze,
      links: [{ label: "Who notices first?", hash: "#" + group + "-wind?item=warning" }] },
    { id: "watch/bow", place: "Within bowshot?", label: "Two ways to look",
      ...cite("northward pull, then the shipped oars",
        "Danica rows closer to the headland. Her grandfather still doubts the range. She waits with her bow, looking between the lantern and the channel by Hrak."),
      links: [{ label: "The splash of oars", hash: "#" + group + "-wind?item=splash" }] }
  ];
  const passages = [
    { from: visits[0].place, to: visits[1].place, mode: "sea", via: [[932, 626], [809, 625]] },
    { from: visits[1].place, to: visits[2].place, mode: "sea", via: [[667, 458]] }
  ];
  const route = {
    name: "Danica and Tico", stops: visits.map(v => v.place), visits, major: true, refs: [0], time: "Early spring",
    note: "The moonless outing · From the strand to the lull, then north towards the signal. Danica never goes ashore on the headland in this passage."
  };
  const gold = "#f4c962";
  const light = (x, y, size) => K.place(K.group(
    K.shape(K.ring(0, 0, 7, 7), "glass", gold),
    K.times(12, i => {
      const a = i * Math.PI / 6, p = r => [r * Math.sin(a), r * Math.cos(a)];
      return K.shape(K.ribbon([p(10), p(i % 2 ? 18 : 26)], 3, 0.6), "glass", gold);
    })
  ), x, y, { scale: size });
  const [x, y] = afloat;
  const wind = K.times(3, i => {
    const px = x + 33 * i, py = y + 30 * i;
    return K.shape(K.ribbon(K.smooth([[px + 225, py - 274], [px + 197, py - 190], [px + 109, py - 148],
      [px + 46, py - 120], [px + 4, py - 90]], 17), 2, 8 - 1.8 * i), "glass", gold);
  });
  const wake = K.times(4, i => K.line(K.smooth([[x - 156 + 17 * i, y + 12 + 9 * i],
    [x - 16, y + 19 + 10 * i], [x + 165 - 21 * i, y + 10 + 10 * i]], 22), 1.5 - 0.2 * i, "canal"));
  const galley = (x, y) => K.place(K.group(
    F.boat(0, 0, { crew: 0, w: 76 }),
    K.shape(K.box(-29, -9, 56, 5), "interior", "#b04b34"),
    K.line(K.comb([-22, -6], [23, -6], 12, [-8, 14]), 1.1),
    K.line([[-5, -10], [-5, -26]], 1.2),
    K.shape([[-5, -26], [8, -26], [13, -23], [-5, -20]], "roof", "#a73427")
  ), x, y, { scale: 2.1 });
  const town = K.group(
    B.tower(1289, 522, { w: 46, h: 172, stuff: "stone", lit: false }),
    K.times(5, i => B.house(1100 + i * 33, 570, { floors: 2 + (i % 2), lit: false })),
    K.wall(1082, 558, 201, 31, { stuff: "stone" }), K.battlement(1082, 558, 201, { n: 13 }),
    B.gatehouse(1160, 590, { scale: 0.85 }),
    K.times(3, i => F.boat(1065 + 42 * i, 605, { crew: 0, turn: 7 }))
  );
  const reefs = [[421, 259], [469, 285], [453, 491], [436, 547], [388, 702], [825, 724], [944, 479],
    [965, 457], [766, 250], [782, 256]].map(([rx, ry], i) =>
    K.group(F.rock(rx, ry, { scale: (i % 3) * 0.4 + 1 }),
      K.line([[rx - 18, ry + 4], [rx - 3, ry + 6], [rx + 15, ry + 4]], 1, "canal")));
  // Mirko recalls trading across the bay. Keep the goods on Hrak so that
  // his earlier crossing cannot be mistaken for another boat on this watch.
  const trade = K.group(F.barrel(231, 560, { scale: 5.8 }), F.fish(306, 517, { scale: 2.5, turn: -9, tint: "#8eb9cb" }),
    F.fish(303, 547, { scale: 2.1, turn: 6, tint: "#a3bfbe" }));
  const scene = K.group(town, trade, reefs, galley(270, 145), galley(235, 836),
    light(...headland, 1.6), light(466, 318, 1), wind, wake, boat(x, y, 5.7),
    K.shape(K.ring(...bow, 8, 8), "glass", "#83b6c8"), K.line([[bow[0], bow[1] - 12], [bow[0], bow[1] - 78]], 1.2, "guide"),
    K.line([[bow[0] - 10, bow[1]], [518, 324]], 1.2, "guide"));
  const roads = passages.map((p, i) => ({
    kind: "sealane", points: [i ? afloat : strand, ...p.via, i ? bow : afloat]
  }));
  const places = {
    settlements: {
      "The strand": { at: strand, offset: [33, 42], kind: "illustrated" },
      "Senjan bay": { at: afloat, offset: [0, 86], kind: "illustrated", major: true },
      "Within bowshot?": { at: bow, offset: [0, 36], kind: "illustrated" }
    },
    titles: {
      "Hrak Island": [276, 465, 0, 26, "polity"], "Senjan": [1170, 476, 0, 29, "polity"],
      "The northern galley": [270, 201, 0, 20, "chamber"], "The southern galley": [235, 894, 0, 20, "chamber"],
      "A lantern on the headland": [836, 127, 0, 21, "chamber"], "A light clears Hrak": [499, 372, 0, 18, "chamber"],
      "Northeast wind": [821, 327, -30, 20, "sea"],
      "Neven feels it first": [662, 721, 0, 28, "chamber"], "through Danica’s senses": [662, 753, 0, 22, "chamber"],
      "Reefs and shallows": [468, 584, 0, 18, "sea"], "The garrison": [1275, 321, 0, 17, "chamber"],
      "Mirko’s trade": [270, 594, 0, 19, "chamber"], "The eastern pass": [1282, 260, 0, 21, "chamber"]
    }
  };
  return sheet("", "A watch on the bay",
    "Follow the three curves from the northeast to Danica’s boat. Her grandfather notices the breeze through her senses. Later the two lights split her attention between the northern headland and the approach past Hrak. The galleys guard the two channels. Mirko recalls trading fish or wine across the bay. A raiding party went east through the pass a week earlier. The passage gives the bearings. Coastlines, mountains, reefs, symbols and course are schematic, with the boat enlarged.",
    "Kay’s spring excerpt runs from Tico’s leap aboard to the first arrow. The lantern bearer’s identity is still open. The encounter with Leonora belongs to a later voyage.",
    { chart: "land", night: true, climate: "none", allEstimated: true, cartouche: [1131, 749], compass: [494, 138],
      scale: { label: "Senjan · schematic" } }, [bay], [route], { anchors, land: { coast: [island, mainland], ridges, hills, roads }, scene, places, passages });
}

// The kit needs numeric points for distance checks. Preserve their named anchors in
// the editable files once it has weighed the drawing, then recompile the result.
function generate(s) {
  const out = process.argv[2];
  if (out && path.basename(out) !== s.id) return;
  const { dir, spec } = writeSheet(out || path.join(__dirname, "../../data", s.id), s);
  if (s.anchors) {
    const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
    const names = new Map(Object.entries(s.anchors).map(([id, at]) => [at.join(), id]));
    const named = p => names.get(p.join()) || p;
    writeJSON(spec, { ...read(spec), anchors: s.anchors });
    for (const v of Object.values(s.places.settlements)) v.at = named(v.at);
    for (const r of s.land.roads) r.points = r.points.map(named);
    s.land.coast = s.land.coast.map(c => c.map(named));
    writeJSON(path.join(dir, "places.json"), s.places);
    writeJSON(path.join(dir, "land.json"), s.land);
  }
  const { bytes, limit } = weigh(spec);
  console.log(s.id, bytes, "/", limit);
}

// Attention takes a detour through the elder Neven. The lower register compares
// Tico’s own responses to two later cues without claiming that he hears the voice.
function wind() {
  const text = (x, y, text, size = 24, style = "label", tint = "ink") => ({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight = 1.2, tint = "ink") => ({ mark: "rule", points, tint, weight });
  const mark = (id, name, source) => ({ id, name, ...source, books: [title] });
  function card(x, y, w, title, subtitle, source, tint = "ink", size = 27, shape = "plain") {
    return { mark: "card", box: [x - w / 2, y - 51, w, 102], title: title + "\n" + subtitle, shape, tint, size, weight: 3, ...source };
  }
  const breezeMark = (cx, cy, size = 1) => K.times(3, i => {
    const x = cx - (i % 2) * 8, y = cy + 23 * size * (i - 1);
    const p = [[-59, 0], [20 - 18 * i, 0], [42 - 18 * i, -1], [54 - 18 * i, -9], [48 - 18 * i, -20], [39 - 18 * i, -17]];
    return rule(rounded(K.smooth(p.map(([a, b]) => [x + a * size, y + b * size]), 4)), 3.4, "teal");
  });
  const dog = F.dog(339, 805, { gait: "stand", scale: 10 });
  const spec = [
    ...breezeMark(192, 119, 1.65),
    text(1180, 120, "In Senjan bay", 30, "caption"),
    rule([[54, 204], [1346, 204]]),
    text(158, 297, "Neven", 36), text(158, 327, "her grandfather", 21, "caption"),
    text(158, 508, "Danica", 36), text(158, 538, "at the oars", 21, "caption"),
    card(377, 512, 218, "Her senses", "The wind turns", mark("senses", "One set of senses",
      cite("the wind and the five senses", "Sight, smell, touch, hearing, taste. Danica thinks he shares all five. She cannot explain how.")), "teal", 28, "round"),
    card(623, 287, 344, "He notices first", "and warns her", mark("warning", "Neven warns Danica", breeze), "red", 36, "round"),
    card(867, 512, 240, "She knows", "as he tells her", mark("answer", "Danica’s quick reply",
      cite("the reply and his laughter", "She answers as if she already knew. His laugh catches the tiny delay she would like to deny.")), "red", 29, "round"),
    { mark: "link", from: "senses", to: "warning", bend: "arc", via: [[382, 339]], tint: "teal", arrow: "end",
      weight: 7, ...mark("borrow", "What he borrows", cite("first warning and Danica’s reply", "Her body supplies the evidence that he is quicker to read.")) },
    { mark: "link", from: "warning", to: "answer", bend: "arc", via: [[857, 339]], tint: "red", arrow: "end",
      weight: 7, ...mark("return", "Word reaches Danica", breeze) },
    text(612, 488, "She can shut", 23, "caption"),
    text(612, 519, "him out", 23, "caption"),
    { mark: "link", from: "answer", to: "senses", bend: "arc", via: [[612, 615]], tint: "teal",
      line: "dashed", weight: 3, ...mark("choice", "Who controls the exchange?",
        cite("after the name zadek", "Danica can cut off both conversation and perception. She recalls using this power for privacy on other nights.")) },
    ...K.times(3, i => rule([[1110, 296 + 13 * i], [1230 - i * 18, 296 + 13 * i]], 1.6, "teal")),
    card(1170, 512, 292, "The wind eases", "She stops rowing", mark("lull", "The breeze eases", lull)),
    text(1170, 600, "No bura comes", 22, "caption"),
    rule([[54, 659], [1346, 659]]),
    text(158, 768, "Tico", 36), text(158, 798, "at the prow", 21, "caption"),
    ...dog.structures.map(s => ({ mark: "shape", points: close(rounded(s.points)), tint: "ink", fill: "ink" })),
    card(627, 770, 282, "A light blinks", "He growls", mark("growl", "The lantern ashore", lamp), "teal", 29),
    card(1101, 770, 337, "Oars splash", "He stiffens", mark("splash", "Oars in the channel",
      cite("splash and a second light", "Tico stiffens at the sound. Danica hears the incoming boat before its light clears the island.")), "teal", 29),
    { mark: "link", from: "growl", to: "splash", tint: "teal", line: "dotted", weight: 2, arrow: "end",
      ...mark("watch", "The watch after the lull", cite("northward pull to approaching oars",
        "Between these cues Danica rows north. She watches both the signal ashore and the channel where the boat will appear.")) },
    text(846, 890, "Later that night, Danica hushes him both times.", 24, "caption")
  ];
  return sheet("-wind", "Who notices the wind first?",
    "Follow the arch from Danica’s senses up to the dead man and back to her reply. The broken arc marks a power she can exercise. His silence in the lull gives no sign she used it. The lower scene follows Tico through two later moments.",
    "The watch in the bay, from the wind at the prow to the approaching oars. Only Danica reports what her grandfather tells her. The scene gives no measure of Tico’s hearing.",
    { chart: "diagram", archetype: "board", preferDark: true, subtitle: "One breeze and two minds", cartouche: [700, 109], spec });
}


// Family lines meet under the parents. The text identifies both parents but
// supplies no wedding, so use parent links in place of a marriage symbol.
function family() {
  const rows = [169, 471, 756];
  const t = tree({ rows });
  const child = { size: 18, w: 206, h: 74, major: true };
  const focal = { ...child, house: "voice", solid: true };
  const raid = "Bay excerpt · Antunic and the two sons of Vuk Gradek";
  const naming = cite("the name zadek, after the wind warning",
    "Neven’s daughter tells Danica the family word for grandfather. The elder Neven also gives his name to the younger boy.");
  t.person("elder", 0, "Neven the elder", "Danica’s zadek", { ...focal,
    ...cite("pyre and first warning", "After the pyre Danica hears her dead grandfather ask what has happened. The voice that warns her about the wind belongs to him.") });
  t.person("mother", 1, "Danica’s mother", "Died in the plague", { ...child,
    ...cite("first exchange about Obravic", "She reaches Senjan with her daughter and her own father. Last summer the plague took her too. Danica hears only him.") });
  t.person("vuk", 1, "Vuk Gradek", "Died at Antunic", { ...child, locator: raid, refs: [0],
    note: "Danica’s father was a fighter. In Senjan his reputation weighs against his daughter when she asks to raid." });
  t.person("danica", 2, "Danica Gradek", "Hears her grandfather", { ...focal, ...breeze });
  t.person("brother", 2, "Older brother", "Died with his father", { ...child, ...flight });
  t.person("younger", 2, "Neven the younger", "Taken at Antunic", { ...child,
    locator: "Bay excerpt · raid and namesake · Allbery’s review, final viewpoint character", refs: [0, 1],
    note: "The raiders abduct Danica’s little brother. The people of Senjan speculate about his fate. Russ Allbery’s review identifies him later as Damaz." });
  t.link("elder", "mother", "parent", { note: naming.locator + " · Neven is her father. [1]" });
  const { nodes } = t.layout();
  const center = 700;
  const x = { elder: center, mother: center - 150, vuk: center + 150, danica: center - 321, brother: center, younger: center + 321 };
  for (const n of nodes) n.at[0] = x[n.id];
  const stem = [center, rows[1] + 90], branch = rows[2] - 102;
  for (const from of ["mother", "vuk"]) for (const to of ["danica", "brother", "younger"]) {
    t.link(from, to, "parent", {
      via: [[x[from], rows[1] + 70], stem, [center, branch - 44], ...(to === "brother" ? [] : [[x[to], branch]])],
      note: raid + " · " + flight.note + " [1]"
    });
  }
  const bond = (to, side, label, source) => {
    const elbow = center + side * 555;
    t.link("elder", to, "bond", { via: [[elbow, rows[0]], [elbow, rows[2]]],
      label, dotted: side > 0, note: source.locator + " · " + source.note + " [1]" });
  };
  bond("danica", -1, "He speaks to her", breeze);
  bond("younger", 1, "He gives his name", naming);
  const { edges } = t.layout();
  const letters = (x, y, text, size = 24, italic = true) => ({ text, at: [x, y], size, italic, fill: "pen" });
  const ornament = (points, stroke = "trim", weight = 2) =>
    ({ path: "M" + rounded(points).map(p => p.join(" ")).join("L"), stroke, weight });
  const echo = (x, name, phrase, source, voice) => ({
    name, ...source, marks: [
      letters(x, 94, name, 34, false), letters(x, 131, phrase),
      ...K.times(3, i => {
        const w = 53 + 15 * i, h = 12 + 4 * i;
        const p = voice ? K.smooth([[-w, 0], [-w / 2, -h], [0, 0], [w / 2, h], [w, 0]])
          : [[-w, 0], [-w / 2, -h], [0, 0], [w / 2, -h], [w, 0]];
        return ornament(p.map(([a, b]) => [a + x, b + 325 + i * 25]), "trim", 3);
      })
    ]
  });
  const vignettes = [
    echo(344, "The voice", "To the granddaughter", breeze, true),
    echo(1056, "The name", "To the grandson", naming, false),
    { name: "What Danica calls him", ...naming, marks: [
      letters(754, 380, "His daughter teaches Danica the word zadek.", 22),
      letters(700, 853, "Danica can answer one Neven. She can only remember the other.", 26),
      ornament([[345, 884], [1055, 884]])
    ] }
  ];
  return sheet("-kin", "The two Nevens",
    "Read the family down the middle. The two outer lines leave the same grandfather. The one on the left carries a voice to Danica. The one on the right carries a name to her younger brother. Open the younger Neven for the later identification in Allbery’s review.",
    "The bay passage names both Nevens and distinguishes their fates. The tradition of second sight in Danica’s mother’s family gives the elder Neven no precedent for their exchange.",
    { chart: "genealogy", cartouche: [700, 59], subtitle: "Who speaks in the boat?",
      houses: [{ id: "voice", name: "The private conversation", color: "#295e6b" }],
      nodes, edges, vignettes }, [bay, allbery]);
}

// The abscissa counts selected passages. The ordinate ranks the incidents
// within their own stretches of story. The cuts have no assigned duration.
function memories() {
  const sections = [
    ["launching", "The departure", "Moonless night", 0.5, 2.5],
    ["kin", "Danica remembers", "The voice and the village", 2.5, 6.5],
    ["weather", "The breeze", "At the prow", 6.5, 8.5],
    ["islander", "Mirko remembers", "The warning ashore", 8.5, 11.5],
    ["signals", "On watch", "Two lights", 11.5, 14.5],
    ["ship", "A later raid", "Kay’s account", 14.5, 15.5]
  ].map(([id, label, dates, t0, t1]) => ({ id, label, dates, t0, t1, segment: id }));
  const periods = [
    ["village", "Before the plague", 0.5, 2.5], ["plague", "Last summer", 2.5, 4.5],
    ["news", "Days before", 4.5, 7.5], ["bay", "That night", 7.5, 14.5],
    ["friends", "Later at sea", 14.5, 15.5]
  ].map(([id, label, t0, t1]) => ({ id, label, t0, t1 }));
  const scale = (spans, unit) => ({ unit, breakGap: 15,
    segments: spans.map(({ id, t0, t1 }, i) => ({ id, t0, t1, mode: "linear", weight: t1 - t0,
      breakAfter: i < spans.length - 1 && (spans === periods || id === "signals") })) });
  const ticks = spans => spans.map(({ id, label, t0, t1 }) => ({ t: (t0 + t1) / 2, segment: id, label, major: true }));
  const sequence = [
    ["launch", "Tico boards", 8, "Danica", cite("opening, the strand", "The would-be raider acquires an unexpected companion before her boat has even cleared the beach.")],
    ["reply", "An answer in thought", 9, "Danica", cite("question about Obravic", "Danica wonders why the court ignores Senjan. Her grandfather answers before the reader learns he is dead.")],
    ["loss", "The plague", 3, "Family", cite("the reply about courts", "The previous summer Danica lost both her mother and grandfather."), "death"],
    ["pyre", "His first words", 4, "Family", cite("walking away from the pyre", "Danica screams when the dead man speaks. The mourners mistake her terror for grief."), "revelation"],
    ["flight", "Flight to Senjan", 1, "Family", flight],
    ["learning", "Lessons in a boat", 2, "Family", cite("vengeance and training", "Both Danica and her grandfather learn to handle boats in Senjan. She learns to judge the motion of water when shooting.")],
    ["wind", "Neven notices first", 10, "Danica", breeze, "discovery"],
    ["lull", "She stops rowing", 11, "Danica", lull],
    ["wine", "Wine on the strand", 6, "Mirko", cite("Mirko recalls his visit before dawn", "Mirko remembers coming ashore with wine a few days before Danica’s watch.")],
    ["galley", "An overheard plan", 5, "Mirko", cite("supplying the northern galley", "Three days before that landing, Mirko heard talk of burning the Senjani boats. A moonless night is his guess."), "discovery"],
    ["promise", "A promise to Mirko", 7, "Mirko", cite("the kiss and the captains", "Danica promises to warn the captains. She later explains to her grandfather that withholding the news protects Mirko.")],
    ["lamp", "Light on the headland", 12, "Danica", lamp],
    ["oars", "Sound before sight", 13, "Danica", cite("splash, then the light by Hrak", "The oars betray the approaching boat before Danica sees it.")],
    ["arrow", "Her first arrow", 14, "Danica", cite("last paragraph", "Danica takes her shot from the small boat. The selection ends before the arrow lands."), "battle"],
    ["leonora", "Leonora and Danica", 15, "Later", { locator: "Kay · Danica and Leonora, the shipboard encounter and final paragraph", refs: [1],
      note: "On another voyage Danica is a raider and Leonora a passenger on the ship under attack. Kay says they find a friend in one another within a morning." }, "convergence"]
  ];
  const events = sequence.map(([id, name, t, track, source, kind = "milestone"], i) => {
    const order = i + 1;
    const era = sections.find(s => order > s.t0 && order < s.t1);
    const period = periods.find(s => t > s.t0 && t < s.t1);
    return { id, name, t, date: period.label, track: track.toLowerCase(), segment: period.id,
      order, orderSegment: era.id, readingOrder: order, axisLabel: name, kind, major: true, books: [title],
      narrativeRole: t < 8 ? "flashback" : "main", ...source };
  });
  const tracks = [["danica", "On the bay", "#21657b"], ["family", "Danica’s family", "#93414a"],
    ["mirko", "Mirko of Hrak", "#96611a"], ["later", "At sea", "#494777"]]
    .map(([id, label, tint]) => ({ id, label, tint, kind: "thread" }));
  const chronology = {
    basis: "Read across the bay excerpt, then Kay’s account of a later raid. Height gives the sequence of events in Danica’s life. The curve drops back to the funeral and the flight from Antunic. Later it dips into Mirko’s memories.",
    uncertainty: "The spacing shows order alone. Mirko gives an interval of three days between overhearing the plan and landing with wine. The interval from the watch to the later raid is open.",
    travel: "The downward turns return to memories. Only the later morning puts Danica and Leonora together.", refs: [0, 1]
  };
  return sheet("-timeline", "Two warnings in the dark",
    "Her grandfather answers Danica before we learn he is dead. The wind has already turned by the time we learn what she is waiting for. Each downward turn takes us into the past. The last morning comes from Kay’s commentary.",
    "The last scene belongs to a different ship. Kay dates the friendship to one morning at sea. The watch in the bay ends here with Danica’s first shot.",
    { chart: "timeline", archetype: "warp", cartouche: [277, 38], calendar: "Danica’s memories and one spring night",
      warp: { mode: "narrative", readingScale: scale(sections, "passage"), storyScale: scale(periods, "incident"),
        storyLabel: "In her life ↑", storyTicks: ticks(periods) },
      axis: { label: "As we learn it →", ticks: ticks(sections) }, eras: sections, tracks, events, chronology },
    [bay, kay], [{ name: "The order of telling", stops: events.map(e => e.name), refs: [0, 1], major: true,
      note: "Bay excerpt, then Kay’s account of the shipboard meeting. The pauses in Danica’s watch hold memories of her family and of Mirko’s visit." }],
    { places: { regions: { "The watch and the memories": [144, 75, 1132, 808] } } });
}
if (require.main === module) [bayMap(), wind(), family(), memories()].forEach(generate);
