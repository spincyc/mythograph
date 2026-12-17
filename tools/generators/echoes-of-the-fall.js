// node tools/generators/echoes-of-the-fall.js [data/<sheet-id>]
const path = require("node:path");
const fs = require("node:fs");
const {group, place, shape, stroke, line, smooth, box, ring, arc, ribbon, moon, times, arrow, round, offset, heightAt} = require("../kit/shapes");
const {tree, person, dog, horse, boat, bird, fire, rider} = require("../kit/figures");
const {panel, wood} = require("../kit/map");
const {tree: pedigree} = require("../kit/tree");
const {writeSheet, writeJSON, weigh} = require("../kit/write");
const plates = require("../../data/plates/tchaikovsky.json");
const groupId = "echoes-of-the-fall", titles = ["The Tiger and the Wolf", "The Bear and the Serpent"];
const first = plates["the-tiger-and-the-wolf"], second = plates["the-bear-and-the-serpent"];
const chapters = [first.sources[0][1], second.sources[0][1]];
const limits = [
  "The opening hunt and the history of the mound come from chapter one of The Tiger and the Wolf.",
  "Chapter one of The Bear and the Serpent moves between Maniye’s memories and the raid. She promises a return. The chapter leaves that journey ahead.",
];

function reading(id, name, note, geography, routes = [[], []], more = ["", ""], sources = chapters) {
  return {
    id: groupId + id,
    name,
    note,
    geography,
    sources,
    companion: groupId,
    title: "Echoes of the Fall",
    author: "Adrian Tchaikovsky",
    category: "Science fiction",
    preview: [0, 0, 1400, 960],
    books: titles.map((title, i) => ({
                        title,
                        sources: routes[i].length ? [chapters[i]] : sources,
                        limits: [limits[i], more[i]].filter(Boolean).join(" "),
                        routes: routes[i]
                      })),
  };
}
const chapter = (i, scene, note) => ({locator: titles[i] + " · Chapter 1 · " + scene, note, refs: [i]});
const point = ([x, y], dx, dy) => [x + dx, y + dy];

// An antler branches into tines on the inside of the beam. The same
// profile appears in the clearing and beside the injury on the second row.
const tine = pts => shape(ribbon(smooth(pts, 5), 5, .45), "roof", "#643e24");
const beam = group(
  tine([[0, 0], [-6, -11], [-26, -21], [-35, -37], [-35, -51]]),
  tine([[-9, -14], [-6, -21], [-9, -34]]),
  tine([[-21, -17], [-20, -28], [-24, -45]]),
  tine([[-34, -34], [-46, -42], [-51, -56]]),
);
const stag = group(
  place(beam, 37, -86),
  place(beam, 45, -87, {flip: true, scale: .81}),
  shape(
    [
      [-52, -47], [-58, -65], [-41, -56], [-30, -59], [8, -55],  [24, -68], [35, -81],  [25, -91],  [39, -86], [48, -89], [59, -80],
      [73, -76],  [70, -70],  [54, -68],  [47, -70],  [41, -48], [32, -33], [36, -12],  [40, -3],   [36, 0],   [31, -1],  [22, -31],
      [13, -30],  [7, -5],    [14, -2],   [13, 0],    [3, 0],    [5, -31],  [-18, -36], [-29, -20], [-20, -3], [-20, 0],  [-26, 0],
      [-37, -19], [-35, -31], [-44, -18], [-47, -4],  [-40, -1], [-41, 0],  [-53, 0],   [-51, -21], [-45, -36]
    ],
    "roof", "#ae6331"),
  shape(ring(53, -79, 1.6), "interior", "#ffe9a7"),
);
const wolf = dog(0, 0, {scale: 8, gait: "walk", tint: "#536670"});
const tiger = group(
  shape(ribbon(smooth([[-38, -38], [-59, -44], [-78, -25], [-92, -25], [-98, -40]], 5), 7, 4), "roof", "#b9511b"),
  shape(
    [
      [-47, -38], [-37, -49], [-8, -48], [24, -52], [41, -50],  [48, -59], [55, -51], [68, -48], [78, -38], [75, -30], [58, -28],
      [40, -15],  [47, -7],   [58, -5],  [58, 0],   [38, 0],    [21, -20], [17, -5],  [23, 0],   [9, 0],    [11, -18], [-22, -22],
      [-25, -11], [-12, -6],  [-11, 0],  [-30, 0],  [-37, -20], [-50, -5], [-47, 0],  [-61, 0],  [-46, -25]
    ],
    "roof", "#d5862b"),
  times(
    7,
    i => {
      const x = 34 - 11 * i, y = -49 + i;
      return shape([[x, y], [x + 6, y], [x, y + 13], [x + 1, y + 21], [x - 4, y + 10]], "metal", "#3c271d");
    }),
);

// The two openings read down opposite columns. The horizontal rules change
// scale within each, from the hunt to the mound and from memory to the raid.
function divider(x, end, y) {
  const mid = (x + end) / 2;
  return group(
    [x, mid, end].map(cx => shape([[cx - 9, y], [cx, y - 5], [cx + 9, y], [cx, y + 5]], "roof", "#9b562a")),
    [[x, mid], [mid, end]].map(([a, b]) => [
      line([[a + 6, y - 2], [b - 6, y - 2]], 1.4),
      line([[a + 6, y + 2], [b - 6, y + 2]], .7),
    ]),
  );
}

function clearing({glade, mound, flank}) {
  // Compensate for the different x and y scales of the chapter-one panel.
  function animal(part, x, y, options) {
    const drawing = place(part, x, y, options);
    for (const piece of [...drawing.structures, ...drawing.lines])
      piece.points = piece.points.map(([a,b]) => [x + (a-x)*.63/.95,b]);
    return drawing;
  }
  const pack = [[-155, -16], [-119, -103], [-130, 62], [155, -75], [178, 10], [135, 99]];
  const bank = smooth([[52, 867], [133, 858], [189, 810], [254, 799], [383, 798], [446, 835], [496, 864], [550, 865]], 20);
  return group(
    [
      [71, 276, 117], [133, 368, 155], [464, 226, 98], [527, 307, 179], [471, 360, 112], [415, 323, 106], [58, 450, 84], [518, 429, 94],
      [110, 721, 107], [525, 707, 113], [488, 718, 82]
    ].map(([x, y, h], seed) => tree(x, y, {h, seed})),
    animal(wolf, ...point(flank, 37, -30), {scale: .49, turn: 8}),
    animal(stag, ...point(glade, 19, 2), {scale: 1.16}),
    pack.map(([x, y]) => animal(wolf, ...point(glade, x, y), {scale: .6, flip: x > 0})),
    divider(43, 561, 739),
    shape([...bank, [550, 881], [52, 881]], "foundation", "#a78556", "diagonal"),
    // The bank follows the profile below Maniye's smoke-hole.
    [13, 30, 49].map((dy, i) => line(bank.filter(([, y]) => y + dy < 878).map(p => point(p, 0, dy)), 1.2 - .2 * i)),
    shape(box(mound[0] - 83, 772, 166, 33), "masonry", "#bb955f"),
    times(10, i => shape(box(mound[0] - 83 + 18 * i, 775, 4, 30), "roof", "#695035")),
    shape([[mound[0] - 111, 777], [mound[0] - 61, 754], [mound[0] + 77, 754], [mound[0] + 100, 777]], "roof", "#60533e"),
    times(3, i => line([[211 + 14 * i, 772 - 6 * i], [404 - 6 * i, 772 - 6 * i]], .9)),
    shape(box(mound[0] - 37, 779, 30, 11), "metal", "#34291f"),
    shape(ring(mound[0] - 22, 785, 4.5, 3), "interior", "#eabe72"),
  );
}

// The text supplies the downriver journey but no survey. One line locates
// the boats, their route, the engraved banks and the relief in the inset.
function memory(river, {fords, south}) {
  const channel = smooth(river, 14);
  const row = (x, k, crew) => boat(x, heightAt(channel, x), {scale: k, crew});
  return group(
    shape(ribbon(channel, 42, 60), "water", "#619999", "wave"),
    [-1, 1].map(side => [
      line(offset(channel, side * 34).slice(2, -2), 1.1),
      line(offset(channel, side * 39).slice(2, -2), .6),
    ]),
    row(738, 1.7, 1), row(821, 2.15, 2), row(958, 2.6, 3),
    shape(arrow([point(fords, 30, 39), [1110, 267], south], {tail: 6, neck: 11, head: 30}), "roof", "#9a412d"),
    divider(638, 1366, 364),
  );
}

function plains({grass, climb, lookout, firelight}) {
  // The span of the climb is four standing figures. The base of the rock
  // is a profile, independent of the direction of the remembered journey.
  const scale = (climb[1] - lookout[1]) / 64;
  const slab = smooth(
    [climb, point(climb, 15, -97), point(lookout, -19, 36), lookout, point(lookout, 61, 9), [1187, 586], firelight, [1350, 758]], 15);
  const grassAt = (x, y, h) => times(4, i => {
    const foot = [x + i * 6, y];
    return shape([foot, point(foot, i * 11 - 19, -h - (i % 3) * 11), point(foot, 4, 0)], "roof", "#998244");
  });
  return group(
    moon(735, 468, 53, .5, "#efa45b"),
    shape([...slab, [1350, 806], [climb[0], 806]], "masonry", "#ae8856", "diagonal"),
    shape(
      [
        climb, ...slab.slice(1, slab.findIndex(([x, y]) => x === lookout[0] && y === lookout[1]) + 1), point(lookout, 6, -2), [1064, 565],
        [1080, 617], [1075, 672], [1112, 746], [1112, 804], [climb[0], 804]
      ],
      "roof", "#53666d"),
    line(slab, 2),
    // The tiger grips cracks in the shaded face. The fire catches the
    // facets on the opposite slope, above the foot of the climb.
    shape([[1031, 501], [1048, 583], [1038, 668], [1066, 803], [1107, 803], [1106, 748], [1071, 670], [1077, 615]],
          "roof", "#374850"),
    shape([[1046, 494], [1088, 606], [1133, 677], [1115, 595]], "interior", "#c59b68"),
    shape([[1102, 526], [1174, 674], [1303, 736], [1196, 605]], "roof", "#d99444"),
    shape([[1117, 631], [1148, 736], [1253, 762], [1175, 705]], "interior", "#875636"),
    shape([[1175, 705], [1240, 677], [1296, 733]], "interior", "#eab358"),
    [[1010, 542], [1001, 582], [1006, 684], [1016, 735]].map(([x, y]) =>
      line([[x, y], [x + 10, y - 7], [x + 11, y - 15], [x + 21, y - 23]], 1.6)),
    times(
      8,
      i => {
        const x = 1118 + i * 25;
        const tip = Math.max(736 - i * 5, heightAt(slab, x + 28) + 8);
        return line([[x, 783], [x + 14, 765 - i * 3], [x + 19, 765 - i * 3], [x + 28, tip]], 1.3, "rail", 1.6);
      }),
    person(...point(lookout, 18, -2), {scale, pose: "stand", flip: true, tint: "#863e25"}),
    fire(...firelight, {scale: 10}),
    person(...point(firelight, -54, -54), {scale, tint: "#c7a064", dress: "robe"}),
    place(wolf, ...point(grass, 7, 26), {scale: scale / 8}),
    place(tiger, ...point(climb, 21, -123), {scale: scale / 8, turn: -73}),
    [644, 673, 791, 830, 895, 931].map((x, i) => grassAt(x, 772, 43 + i * 3)),
    line([[639, 778], climb], 2),
    line([[641, 841], [1355, 841]], 1.2, "rail"),
    // Pair the invitation and the debt in the caption, outside the scene.
    [911, 1000].map(x => group(
      shape(ring(x, 891, 37, 37, 32), "interior", "#f6e5bf"),
      shape(ring(x, 891, 33, 33, 32), "scaffold"),
    )),
    dog(911, 907, {scale: 3.7, tint: "#755840"}),
    horse(1000, 911, {scale: 1.85, flip: true, tint: "#9a412d"}),
  );
}

function land() {
  const split = 604;
  const anchors = {
    wait: [231, 312],
    flank: [305, 353],
    trees: [225, 400],
    glade: [298, 552],
    mound: [310, 799],
    crown: [706, 131],
    fords: [1053, 199],
    south: [1150, 313],
    grass: [721, 745],
    dogs: [862, 748],
    climb: [978, 778],
    lookout: [1022, 490],
    firelight: [1271, 663],
  };
  const {wait, flank, trees, glade, mound, crown, fords, south, grass, dogs, climb, lookout, firelight} = anchors;
  const bends = [[820, 140], [897, 191]];
  const river = [[631, 119], crown, ...bends, fords, [1170, 165], [1273, 218], [1371, 223]];
  const stop = (at, x, y) => ({at, offset: [x, y], kind: "illustrated", major: true});
  const places = {
    settlements: {
      "Akrit waits": stop(wait, -6, -15),
      "The flank": stop(flank, -42, -15),
      "Close trees": stop(trees, -18, -6),
      "Glade": stop(glade, 0, 43),
      "Winter Runners’ mound": stop(mound, 0, 109),
      "Crown of the World": stop(crown, 0, -55),
      "Where the Fords Meet": stop(fords, 0, -98),
      "Farther south": stop(south, 26, -26),
      "Plains": stop(grass, -3, 65),
      "Plains Dogs": stop(dogs, -1, -112),
      "Shaded face": stop(climb, 31, 49),
      "Lookout": stop(lookout, -61, -42),
      "Lion fire": stop(firelight, 0, 159),
    },
    titles: {
      "Akrit names him": [291, 633, 0, 23, "plain"],
      "Running Deer": [291, 684, 0, 35, "warning"],
      "The river in memory": [946, 55, 0, 24, "region"],
      "Horse carries Maniye": [813, 275, 0, 24, "sea"],
      "Asmander goes ahead": [1211, 336, 0, 21, "warning"],
      "A hunt together": [796, 592, 0, 25, "plain"],
      "The captive": [1224, 468, 0, 23, "plain"],
      "Horse’s messenger": [1226, 503, 0, 25, "warning"],
      "Dog can wait": [773, 894, 0, 30, "plain"],
      "Horse is still host": [1169, 894, 0, 31, "warning"],
    },
    regions: {
      "The Crown": panel(0, 0, split, 960),
      "The river in memory": panel(split, 0, 1400, 364),
      "The raid": panel(split, 364, 1400, 960),
    },
  };
  const passages = [
    {from: "Akrit waits", to: "The flank", via: [[256, 321], [286, 340]]},
    {from: "The flank", to: "Close trees", via: [[275, 369], [250, 385]]},
    {from: "Close trees", to: "Glade", via: [[249, 455], [298, 499]]},
    {
      from: "Glade",
      to: "Winter Runners’ mound",
      directed: true,
      break: "Chapter 1 · The account turns from Akrit after the kill to the history of the mound and Maniye’s view of the hunters’ return."
    },
    {
      from: "Plains",
      to: "Crown of the World",
      directed: true,
      break: "Chapter 1 · In the grass Maniye remembers why she left home. The river belongs to that memory."
    },
    {from: "Crown of the World", to: "Where the Fords Meet", via: bends},
    {
      from: "Where the Fords Meet",
      to: "Plains Dogs",
      directed: true,
      break: "Chapter 1 · The fire brings us back to the raid. The route from the fords to the Lion camp remains untold."
    },
    {from: "Where the Fords Meet", to: "Farther south", via: [[1110, 267]]},
    {from: "Plains Dogs", to: "Shaded face", via: [[922, 765]]},
    {from: "Shaded face", to: "Lookout", via: [[977, 690], [986, 589]]},
    {from: "Lookout", to: "Lion fire", via: [[1098, 504], [1187, 586]]},
  ];
  function journey(i, name, note, rows) {
    const visits = rows.map(([id, place, label, scene, text, links]) => ({id, place, label, ...chapter(i, scene, text), refs: [0], links}));
    return {name, note, visits, refs: [0], major: true, stops: visits.map(v => v.place)};
  }
  const item = (label, id) => ({label, hash: "#" + groupId + "-steps?item=" + id});
  const event = (label, id) => ({label, hash: "#" + groupId + "-timeline?event=" + id});
  const chase = journey(
    0, "Akrit and the pack",
    "Chapter 1 · Follow the narrowing choices of the stag. After the glade the point of view changes to Maniye at home.", [
      [
        "hunt/wait", "Akrit waits", "Voices in the pack", "before the chase",
        "Akrit can pick out which of his people is leading just by listening."
      ],
      [
        "hunt/flank", "The flank", "A path cut off", "Bleeding Arrow",
        "Akrit takes wolf shape and the lead. Bleeding Arrow closes an opening to one side."
      ],
      [
        "hunt/trees", "Close trees", "The antlers catch", "turn into the glade",
        "Smiles Without Teeth helps drive the stag deeper into the trees. The stag rears at the waiting pack and strikes the branches."
      ],
      [
        "hunt/glade", "Glade", "Running Deer", "the tribute",
        "Dirhathli becomes a boy. The stag becomes a wounded man. Akrit insists on the title that came with his selection as tribute. We never hear his own name.",
        [item("The cut-off words", "tribute"), event("Two wounds", "boy")]
      ],
      [
        "hunt/home", "Winter Runners’ mound", "Maniye looks out", "the alcove",
        "Inside her great-grandfather’s mound Maniye watches from a widened smoke-hole in the longhouse. Her father’s return worries her."
      ],
    ]);
  const raid = journey(
    1, "Maniye",
    "Chapter 1 · Pause in the grass for the river journey. Resume with the Plains Dogs behind the Iron Wolves. Maniye takes the climb alone.",
    [
      [
        "raid/grass", "Plains", "A wolf downwind", "opening",
        "Scent travels from the Lions to Maniye. The strange smells of these grasslands conceal a second band of hunters."
      ],
      [
        "raid/crown", "Crown of the World", "Why leave?", "memory of home",
        "Her followers make her a leader. Staying in the north would make her a rival."
      ],
      [
        "raid/boats", "Where the Fords Meet", "Horse Society boats", "memory of the river",
        "Asmander invites her south. Horse takes her downriver to its settlement. She waits for word before entering the prince’s lands.",
        [event("Who goes on?", "prince")]
      ],
      [
        "raid/dogs", "Plains Dogs", "The first offer", "the crescent in the grass",
        "Maniye wants the Horse captive. Once Dog has seen the Champion, he offers to hunt together. She agrees.",
        [item("Yes to the hunt", "hunt")]
      ],
      [
        "raid/claws", "Shaded face", "Her mother’s shape", "the climb",
        "The fire lights the other face. As a tiger, Maniye can make footholds of the cracks in the rock."
      ],
      [
        "raid/crest", "Lookout", "The Champion again", "the sentry",
        "She reaches him as a tiger. The Champion takes over and sweeps him off the rock."
      ],
      [
        "raid/horse", "Lion fire", "A guest of Horse", "the rescue and Dog’s invitation",
        "The Lions have Asmander’s messenger. Maniye cuts his bonds. She puts off a visit to Dog because she owes Horse the return of their man.",
        [item("What she owes", "guest"), event("Dog asks again", "welcome")]
      ],
    ]);
  const envoy = journey(
    1, "Asmander",
    "Chapter 1 · Maniye recalls his journey. The arrow indicates south. His reply reaches the Lions by a route we cannot draw.", [
      ["envoy/fords", "Where the Fords Meet", "A parting", "the river", "The Iron Wolves must avoid appearing to invade."],
      [
        "envoy/south", "Farther south", "To consult his prince", "Asmander’s errand",
        "Asmander goes on ahead. The arrow ends short of any town or court."
      ],
    ]);
  const layout = "The drawings have independent scales. Positions, paths, costumes and numbers of figures are schematic.";
  return {
    ...reading(
      "", "The glade and the rock",
      "The pack closes the glade around a man Akrit calls Running Deer. Across the Plains another hunt leaves Maniye free to answer Dog. Read the upper river as a memory, then climb the dark face of the rock. Only Asmander goes on south at the fords. The compass applies to the river alone.",
      {chart: "land", climate: "none", cartouche: [247, 47], compass: [1300, 100], panels: {x: [split]}}, [[chase], [raid, envoy]],
      [layout, layout + " The river’s bends and width are illustrative. The rock rises four human heights in chapter one. Its profile and slope are imagined."]),
    anchors,
    places,
    passages,
    scene: group(clearing(anchors), memory(river, anchors), plains(anchors)),
    land: {
      rivers: [river],
      forests: [
        wood([[40, 144], [158, 178], [209, 274], [164, 354], [192, 435], [92, 501], [45, 535]]),
        wood([[415, 124], [568, 107], [562, 482], [447, 413], [348, 340]]), wood([[40, 560], [171, 652], [216, 725], [50, 723]]),
        wood([[567, 529], [565, 727], [439, 726], [428, 677]])
      ],
      roads: [{kind: "track", points: [wait, [256, 321], flank, trees, [249, 455], glade], minZoom: 1}]
    },
  };
}

// The kit checks numeric positions. Then retain the shared named vertices
// in the source files so places, bends and paths can be edited together.
function write(dir, sheet) {
  const {spec} = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, {...map, anchors: sheet.anchors});
    const named = new Map(Object.entries(sheet.anchors).map(([name, pt]) => [pt, name]));
    for (const key of ["places", "land", "passages"]) {
      const data = JSON.stringify(sheet[key], (_, v) => named.get(v) ?? v);
      writeJSON(path.join(dir, map[key]), JSON.parse(data));
    }
  }
  console.log(sheet.id, weigh(spec).bytes, "bytes");
}

// Read in order of disclosure. The second chapter opening folds a journey
// into its first few moments. The cuts are not elapsed intervals.
function timeline() {
  const tracks = [
    ["shape", "Shape", "Who Steps?", "#166269"],
    ["danger", "Danger", "Wound or bond", "#8f5025"],
    ["words", "Words", "Who answers?", "#852941"],
    ["ground", "Ground", "Where they stand", "#4e6740"],
  ].map(([id, label, sublabel, tint]) => ({id, label, sublabel, tint}));
  const events = [], eras = [], segments = [], ticks = [];
  function passage(id, i, label, scene, sequence, flashback = false) {
    const t0 = events.length, t1 = t0 + sequence.length;
    segments.push({id, t0, t1, mode: "linear", weight: sequence.length, breakAfter: id !== "raid"});
    eras.push({id, segment: id, t0, t1, dates: "Book " + (i + 1) + " · Chapter 1", label});
    ticks.push({t: (t0 + t1) / 2, label: scene, major: true, segment: id});
    for (const [key, track, name, where, note, kind = "milestone"] of sequence) {
      events.push({
        id: key,
        track,
        name,
        kind,
        era: id,
        segment: id,
        t: events.length + .5,
        readingOrder: events.length + 1,
        narrativeRole: flashback ? "flashback" : "main",
        date: where,
        books: [titles[i]],
        major: true,
        ...chapter(i, where, note),
      });
    }
  }
  passage("forest", 0, "Akrit’s hunt", "The glade", [
    ["lead", "shape", "Akrit leads", "the wait ends", "He listens as a man, joins as a wolf and takes command of the chase."],
    ["flank", "ground", "Into the trees", "the flank", "Bleeding Arrow turns the stag towards the close trees."],
    [
      "gash", "danger", "A gashed leg", "Smiles Without Teeth",
      "The pack drives the stag across the waiting hunter. We learn which of his blows landed when the quarry becomes a man."
    ],
    [
      "glade", "ground", "The glade", "the stag turns",
      "Ahead of him already, the wolves bar the open ground. His antlers strike the branches."
    ],
    ["tines", "danger", "Antlers strike", "Dirhathli’s lunge", "A boy on his first hunt hopes to earn a name. He springs too soon."],
    ["boy", "shape", "A boy again", "first Step in the glade", "Dirhathli presses a hand to the side he had been trying to lick."],
    ["man", "shape", "The wounded man", "the quarry Steps", "The wound made by Smiles Without Teeth shows on his leg.", "revelation"],
    [
      "address", "words", "A title", "Akrit speaks",
      "Akrit takes human shape and addresses the man as Running Deer before the man tries to name himself."
    ],
    ["attempt", "words", "He tries to speak", "the interrupted name", "The man starts to give his name. We never hear it."],
    ["decree", "words", "Running Deer", "Akrit shouts", "Akrit insists the title has applied since the choice of tribute."],
  ]);
  passage("approach", 1, "Downwind", "Plains", [
    [
      "grass", "shape", "Wolf", "opening",
      "Maniye and her Iron Wolves approach the Lions through tall grass. The telling pauses here for the journey south."
    ],
  ]);
  passage(
    "memory", 1, "In memory", "Earlier",
    [
      [
        "recruits", "danger", "A rival at home", "the new soul",
        "The young people who gather around her make it dangerous for Maniye to stay."
      ],
      [
        "fords", "ground", "The fords", "the invitation south",
        "At Asmander’s invitation, Maniye takes Horse Society boats downriver to Where the Fords Meet."
      ],
      [
        "prince", "ground", "Farther south", "the parting",
        "Asmander goes on ahead to consult his prince before the Iron Wolves cross into southern lands uninvited."
      ],
    ],
    true);
  passage("raid", 1, "The two offers from Dog", "By the Lion fire", [
    ["reply", "danger", "Lion hands", "sight of the fire", "The reply has already gone astray. Now she can see the glow of the camp."],
    ["human", "shape", "Human again", "the halt", "Maniye pauses in the grass and returns to human form."],
    [
      "beast", "shape", "The Champion", "the challenge",
      "Dog threatens to take the Iron Wolves too. Maniye grows huge over the leader of the Dogs."
    ],
    ["allies", "words", "Hunt together", "the first offer", "Dog offers to join forces against Lion. Maniye dips her head in agreement."],
    ["climb", "shape", "Tiger", "the rock face", "Maniye climbs in her mother’s shape, using the cracks in the rock."],
    ["again", "shape", "Champion again", "the lookout", "The Champion takes over from the tiger at the last instant."],
    ["rope", "danger", "A captive freed", "the cut bonds", "Maniye cuts the rope from the messenger’s neck and frees his hands."],
    ["welcome", "words", "Stay with Dog", "the second offer", "After the raid the leader welcomes her as a guest."],
    [
      "return", "words", "Horse comes first", "Maniye’s answer",
      "She leaves open a future visit. For now she has to return their man to Horse."
    ],
  ]);
  const links = [
    ["gash", "man", "The leg", "As the stag becomes a man, the wound identifies him."],
    ["tines", "boy", "The side", "Dirhathli drops out of wolf shape after the blow."],
    ["attempt", "decree", "Cut short", "The chief drowns out the man’s own name."],
    ["beast", "allies", "A joint hunt", "After seeing the Champion, Dog proposes hunting together."],
    ["fords", "return", "Still a guest", "Horse received her. The second offer finds her still bound to her hosts."],
  ].map(([from, to, label, note]) => {
    const a = events.find(e => e.id === from), b = events.find(e => e.id === to);
    return {from, to, label, shortLabel: label, note, refs: a.refs, books: a.books, kind: "causal", locator: a.locator + " · " + b.date};
  });
  const chronology = {
    basis:
      "Follow the two chapter openings in reading order. Akrit uses the tribute title before the wounded man tries to speak his name. Maniye agrees to hunt with Dog before he invites her to stay.",
    uncertainty:
      "Spacing counts selected moments. The cuts mark a change of book and the turn into and out of memory. They give no elapsed time.",
    travel: "The river journey has already ended when Maniye crosses the grass. Only Asmander goes on to consult his prince.",
    refs: [0, 1],
  };
  const routes = ["Akrit’s interruption", "Maniye’s two answers"].map(
    (name, i) => [{
      name,
      stops: events.filter(e => e.books[0] === titles[i]).map(e => e.name),
      refs: [0],
      note: i ? "Chapter 1 · Read the parting as memory. The first offer comes before the climb, the second after the rescue." :
                "Chapter 1 · Follow both wounds through the changes of shape before Akrit interrupts the man.",
    }]);
  return reading(
    "-timeline", "Who answers whom?",
    "Start with the wounds and finish with the voices. The chief interrupts the tribute. The Champion gets to answer Dog twice. The first invitation is to hunt, the next to stay.",
    {
      chart: "timeline",
      archetype: "chronicle",
      calendar: "Chapter openings · Reading order",
      cartouche: [270, 39],
      chronology,
      tracks,
      eras,
      events,
      links,
      axis: {ticks},
      annotations: [
        {
          at: [385, 192],
          width: 232,
          title: "One wound apiece",
          text:
            "Follow the lines up from Danger. The later wound belongs to the first hunter to Step back. The earlier one identifies the second man."
        },
        {
          at: [184, 789],
          width: 252,
          title: "A title twice over",
          text: "Akrit has already called him Running Deer. When the man tries to give his own name, Akrit insists on the title again."
        },
        {
          at: [974, 202],
          width: 331,
          title: "The long line from the fords",
          text: "Horse takes Maniye downriver. The memory ends before the raid. Her obligation to her hosts lasts through it."
        },
      ],
      scale: {unit: "passage", xLeft: 151, xRight: 1368, breakGap: 21, segments}
    },
    routes);
}

function kin() {
  const family = pedigree({rows: [218, 334, 445, 679], left: 82, right: 742, gap: 180});
  const tie = (branch, from, to, kind, label, note) => branch.link(from, to, kind, {label, pinLabel: true, note});
  const large = {w: 230, h: 84, size: 18, major: true};
  family.person("builder", 0, "The mound builder", "Akrit’s grandfather", {
    ...large,
    house: "wolf",
    ...chapter(
      0, "the mound’s history",
      "Maniye’s great-grandfather raised the mound. The loss of the old northern home belongs one generation further back."),
  });
  family.person("akrit", 2, "Akrit Stone River", "Chief of the Winter Runners", {
    ...large,
    house: "wolf",
    ...chapter(
      0, "Akrit at the hunt and Maniye at home",
      "Akrit can impose the title Running Deer on a man in the clearing. At home his own daughter is afraid to face him."),
  });
  family.person("queen", 2, "The Tiger queen", "Maniye’s mother", {
    ...large,
    house: "tiger",
    locator: "The Tiger and the Wolf · Author’s synopsis, opening paragraph",
    refs: [2],
    note:
      "The author identifies Maniye’s mother as queen of the Tiger. The descent lines leave the circumstances of the parents’ relationship open.",
  });
  family.person("maniye", 3, "Maniye", "Daughter and Champion", {
    ...large,
    solid: true,
    house: "child",
    locator: "The Tiger and the Wolf · Author’s synopsis · The Bear and the Serpent · Chapter 1, approach and lookout",
    note:
      "In the grass she is a wolf. To climb the rock she takes her mother’s shape. The Champion who appears at the lookout is still Maniye.",
    refs: [2, 1],
    forms: [
      {name: "Wolf", kind: "transformation", context: "Chapter 1 · Crossing the grass downwind of the Lions.", refs: [1]},
      {name: "Tiger", kind: "transformation", context: "Chapter 1 · Her mother’s shape gives her a way up the rock.", refs: [1]},
      {
        name: "Champion",
        kind: "transformation",
        context:
          "Chapter 1 · Before Dog and at the lookout. At the fire she uses a move learned from the Bear Loud Thunder. The author’s synopsis calls him Lord Thunder. Resemblance in battle gives no further kinship.",
        refs: [1, 2]
      },
    ],
  });
  tie(
    family, "builder", "akrit", "ancestor", "Grandfather",
    "The Tiger and the Wolf · Chapter 1, mound history · Two generations separate the builder and Akrit.");
  tie(
    family, "akrit", "maniye", "parent", "Father",
    "The Tiger and the Wolf · Chapter 1, the returning hunters · Maniye dreads her father’s reaction.");
  tie(family, "queen", "maniye", "parent", "Mother", "The Tiger and the Wolf · Author’s synopsis · Maniye takes after both parents.");

  const royals = pedigree({rows: [222], left: 801, right: 1337, gap: 140});
  const small = {w: 192, h: 80, size: 18, major: true};
  const royal =
    {...small, house: "prince", locator: "The Bear and the Serpent · Pan Macmillan synopsis, struggle for the throne", refs: [3]};
  royals.person(
    "tecuman", 0, "Tecuman", "Prince",
    {...royal, note: "The publisher names the prince Maniye supports. The warband’s task gives him no place at the Lion fire."});
  royals.person(
    "sister", 0, "His twin sister", "Rival claimant",
    {...royal, note: "The publisher identifies her as Tecuman’s twin and opponent. Only one can rule."});
  tie(
    royals, "tecuman", "sister", "kin", "Twins",
    "The Bear and the Serpent · Pan Macmillan synopsis · The rivals for the throne are siblings.");

  const scouts = pedigree({rows: [592], left: 801, right: 1337, gap: 140});
  scouts.person("feeds", 0, "Feeds on Rags", "Raven", {
    ...small,
    house: "scouts",
    ...chapter(
      1, "the Raven’s return", "Maniye asks where the Twins are. The Raven returns without Sathewe and reports on the Horse prisoner.")
  });
  scouts.person("sathewe", 0, "Sathewe", "Coyote", {
    ...small,
    house: "scouts",
    ...chapter(
      1, "the Twins and the cry from the rock",
      "Maniye hears Sathewe just before agreeing to hunt with Dog. She spots her near the fire as she charges.")
  });
  tie(
    scouts, "feeds", "sathewe", "bond", "Partners",
    "The Bear and the Serpent · Chapter 1, after the Raven’s report · Their talent for trouble earns them the nickname Twins.");
  const charts = [family, royals, scouts].map(branch => branch.layout());
  for (const c of charts)
    if (c.crossings.length) throw Error(c.crossings.join("\n"));
  const nodes = charts.flatMap(c => c.nodes), edges = charts.flatMap(c => c.edges);
  const x = Object.fromEntries(nodes.map(n => [n.id, n.at[0]]));
  const text = (x, y, text, size, italic = false) => ({at: [x, y], text, size, italic});
  const path = pts => "M" + pts.map(p => p.map(round).join(" ")).join(" L") + " Z";
  const glyph = part => part.structures.map(s => ({path: path(s.points), fill: s.tint, stroke: "pen", weight: 1.4}));
  const vignettes = [
    {
      name: "Family memory",
      ...chapter(
        0, "the Winter Runners’ mound",
        "The mound and the longhouse roof meet at a slope. This outline marks a family memory. It gives no dimensions."),
      marks: [
        {path: path([[380, 273], [476, 210], [619, 210], [707, 273]]), stroke: "pen", weight: 2, fill: "#a58d5f"},
        {path: path([[472, 211], [477, 173], [608, 173], [627, 211]]), stroke: "pen", weight: 2, fill: "#9d6a39"},
        {path: path(box(511, 188, 36, 6)), fill: "pen"},
        text(540, 313, "He raised the mound.", 25, true),
      ],
    },
    {
      name: "Her parents’ shapes",
      ...chapter(
        1, "Plains grass and the dark face of the rock",
        "One girl can hunt in both her father’s and her mother’s forms. The Champion also appears at the lookout."),
      marks: [
        ...glyph(place(wolf, x.akrit, 794, {scale: 1.25})),
        ...glyph(place(tiger, x.queen, 794, {scale: 1.18, flip: true})),
        text(x.akrit, 837, "Wolf", 26),
        text(x.queen, 837, "Tiger", 26),
      ],
    },
    {
      name: "Rival heirs",
      locator: royal.locator,
      refs: [3],
      note:
        "The publisher describes twin claimants and one throne. Neither the namesake scouts nor the rescue at the rock belong to this succession.",
      marks: [
        text(1066, 342, "Only one can rule.", 34),
        text(1066, 392, "The synopsis confirms they are twins.", 23, true),
      ],
    },
    {
      name: "Twins in mischief",
      ...chapter(1, "the absent scouts", "The nickname links a Raven and a Coyote. Maniye explains just how far the resemblance extends."),
      marks: [
        ...glyph(bird(x.feeds, 718, {scale: 9})),
        ...glyph(dog(x.sathewe, 767, {scale: 9, flip: true, tint: "#9a6139"})),
        text(1066, 829, "“The Twins” is a nickname.", 29, true),
      ],
    },
  ];
  const houses = [
    ["wolf", "Winter Runners", "#496572"],
    ["tiger", "Tiger", "#aa551f"],
    ["child", "Wolf and Tiger", "#763342"],
    ["prince", "Royal twins", "#845c2b"],
    ["scouts", "Scouts", "#24665e"],
  ].map(([id, name, color]) => ({id, name, color}));
  const band = (id, label, left, top, right, bottom) => ({id, label, left, top, right, bottom, kind: "house"});
  return reading(
    "-kin", "Who counts as kin?",
    "Akrit’s grandfather built the mound. His daughter inherits two shapes. The next book raises a different question. The publisher calls the royal rivals twins. Chapter one gives two scouts the same name for the trouble they make together.",
    {
      chart: "genealogy",
      cartouche: [700, 52],
      houses,
      nodes,
      edges,
      unions: [],
      vignettes,
      bands: [
        band("family", "Maniye’s family", 39, 110, 744, 879),
        band("crown", "The succession", 765, 110, 1360, 453),
        band("grass", "The scouts in the grass", 765, 478, 1360, 879),
      ]
    },
    [[], []],
    [
      "The author’s synopsis identifies the queen. The two parent lines make no claim about marriage.",
      "Chapter one explains the scouts’ nickname. The publisher’s synopsis supplies the royal twins and their contest."
    ],
    [...chapters, first.sources[2][1], second.sources[1][1]]);
}

// One row per body. The slash changes position with its owner. The lower
// fork follows the two separate things that Dog asks of Maniye.
function steps() {
  const spec = [];
  let volume = 0, scene = "Dirhathli’s first hunt";
  const add = mark => spec.push({books: [titles[volume]], ...mark});
  const source = (id, name, note) => ({id, name, ...chapter(volume, scene, note)});
  const words = (x, y, text, size, style = "caption", tint = "ink") => add({mark: "text", at: [x, y], text, size, style, tint});
  const stroke = (points, weight = 1.5, tint = "gold") => add({mark: "rule", points, weight, tint});
  function card(id, x, y, w, title, tint, size, note, shape = "plain") {
    add({
      mark: "card",
      box: [x - w / 2, y - 42, w, 84],
      title,
      tint,
      size,
      shape,
      weight: shape === "round" ? 4 : 2,
      ...source(id, title, note)
    });
  }
  const join = (from, to, name, note, tint, weight = 3, opts = {}) =>
    add({mark: "link", from, to, arrow: "end", tint, weight, ...source(from + "-" + to, name, note), ...opts});
  function figure(id, name, part, tint, note) {
    // A compound path keeps each figure selectable as a single person.
    const path = part.structures.map(s => "M" + s.points.map(p => p.map(round).join(" ")).join(" L") + " Z").join(" ");
    add({mark: "shape", path, fill: tint, tint, weight: 2, ...source(id, name, note)});
  }
  function wound(x, y) {
    add({mark: "shape", points: arc(x, y, 13, 13, 0, 360, 16), fill: "paper", tint: "red", weight: 3});
    stroke([[x - 6, y + 7], [x + 6, y - 7]], 6, "red");
  }
  words(873, 77, "Who names the wounded man?", 49, "title");
  words(873, 122, "Follow each wound through a Step.", 27);
  stroke([[440, 154], [1353, 154]]);
  const boy = person(425, 293, {pose: "stand", scale: 7});
  const man = person(425, 494, {pose: "reach", scale: 8.8});
  figure(
    "wolf", "The young wolf", place(wolf, 155, 292, {scale: 1.22}), "teal",
    "Dirhathli tries to win a hunter’s name. The antlers catch him in the side.");
  figure("boy", "Dirhathli as a boy", boy, "teal", "The wolf who licks his side becomes the boy clutching the same wound.");
  wound(155, 242);
  wound(414, 231);
  join("wolf", "boy", "The side", "The first of the two to Step is a hunter.", "teal", 4, {label: "1", size: 26, side: "above"});
  card(
    "hunter", 670, 237, 254, "Dirhathli", "teal", 39, "He already has a personal name. What he wants from this hunt is a hunter’s name.");
  join("boy", "hunter", "The first Step", "Akrit knows the boy. He also knows what a poor name a misjudged lunge might earn.", "teal");
  words(1092, 225, "A hunter’s name", 35, "title", "teal");
  words(1092, 268, "The boy hopes to earn one.", 25);
  words(153, 325, "A wound in his side", 21);
  scene = "the quarry Steps and Akrit replies";
  figure(
    "stag", "The stag", place(stag, 141, 499, {scale: 1.08}), "gold",
    "Smiles Without Teeth has wounded one leg. The stag still carries the injury into the glade.");
  figure("man", "The man in the glade", man, "gold", "He crouches with one leg bleeding, then holds out his hands.");
  wound(172, 481);
  wound(432, 469);
  words(153, 536, "A gashed leg", 21);
  join(
    "stag", "man", "The leg", "The hunted man is the same person the wolves drove into the trees.", "gold", 4,
    {label: "2", size: 26, side: "above"});
  card("name", 670, 427, 244, "“My name—”", "gold", 36, "He starts to tell Akrit his name. The interruption leaves it unknown.");
  join("man", "name", "His own words", "Having begged for his life, the man tries to identify himself.", "gold");
  card(
    "tribute", 1135, 427, 322, "Running Deer", "red", 41,
    "Akrit Stone River cuts him off. He insists that being chosen as tribute made the man Running Deer. The role is all we hear of his name.",
    "round");
  join("name", "tribute", "The interruption", "Akrit had already used the title. Here he asserts the right to impose it.", "red", 6);
  stroke([[853, 391], [853, 463]], 7, "red");
  words(1135, 357, "Akrit cuts him off.", 27, "caption", "red");
  words(1135, 521, "The title belongs to the tribute.", 26);
  words(670, 522, "His name goes unheard.", 24);
  stroke([[47, 569], [1353, 569]], 2);
  volume = 1;
  scene = "the Plains Dog leader in the grass";
  words(708, 628, "What can Maniye accept?", 39, "title");
  figure(
    "dog", "The Plains Dog", dog(163, 793, {scale: 13, tint: "#755840"}), "ink",
    "The leader meets Maniye before the climb and again after the raid. The offers ask different things of her.");
  words(162, 848, "Dog asks twice.", 28);
  card(
    "hunt", 550, 709, 293, "Hunt with us", "teal", 35,
    "At first the leader threatens to take Maniye too. Facing the Champion, he offers to hunt Lion together.", "box");
  card("yes", 917, 709, 224, "She agrees", "teal", 33, "Sathewe cries out on the rock. Maniye signals agreement and Dog races away.");
  join("dog", "hunt", "Before the climb", "Dog offers cooperation against Lion.", "teal");
  join("hunt", "yes", "A nod", "Maniye accepts the joint hunt.", "teal", 5);
  words(1210, 718, "Before the climb", 27);
  scene = "the rescue and invitation to stay";
  card(
    "guest", 550, 839, 293, "Be our guest", "red", 35,
    "After the fight the same leader offers hospitality. Horse still hosts Maniye. She must bring back their messenger before she can visit Dog.",
    "box");
  card(
    "horse", 1119, 839, 332, "Horse comes first", "red", 32,
    "Maniye has cut the ropes. She still owes the Horse Society the return of its messenger.", "round");
  join("dog", "guest", "After the rescue", "The invitation to stay comes only after the Horse man is free.", "red");
  join(
    "guest", "horse", "A visit deferred", "She can accept the hunt while remaining a guest of Horse. She must take their man back.", "red",
    5, {label: "Later", size: 24, side: "above"});
  words(1119, 920, "Maniye must bring their man back.", 25);
  return reading(
    "-steps", "A title and a debt",
    "In the glade, match the marks on the boy’s side and the man’s leg. Open Running Deer to hear who stops the man speaking. On the Plains, compare the two things Dog offers. Maniye can help him hunt and still owe Horse the return of their messenger.",
    {chart: "diagram", archetype: "board", cartouche: [218, 98], subtitle: "The glade and the Plains", spec}, [[], []], [
      "The slashes identify injuries across a change of shape. The outlines, poses and side of each wound are illustrative.",
      "The two offers are paraphrases of the Dog leader’s words. The branching lines separate the occasions."
    ]);
}

// The third volume has its own opening and a distinct question. Its four
// views share the sampled edition, not a clock or a continuous itinerary.
const basinId = groupId + "-basin", finale = "The Hyena and the Hawk";
const sample = "https://samples.overdrive.com/?crid=27b4a543-7b4e-499c-81f1-67ed5f30e619&.epub-sample.overdrive.com";
const atScene = (where, note, refs = [0]) => ({locator: finale + " · " + where, note, refs});
const opening = (where, note) => atScene("Chapter 1 · " + where, note);
function third(suffix, name, note, geography, limit, routes = [], sources = [sample]) {
  const limits = "Pan Macmillan ebook sample · Prologue and chapter 1. " + limit;
  return {
    id: basinId + suffix, title: finale, name, note, geography, sources, companion: groupId,
    author: "Adrian Tchaikovsky", category: "Science fiction", preview: [0, 0, 1400, 960],
    books: [{title: finale, sources, limits, routes}],
  };
}

// A profile of Hesprec’s ride above an enlargement of the view from
// the rim. The rivers belong to the basin. The riders never cross them.
function basin() {
  const anchors = {
    sand: [141, 305], fire: [404, 341], cactus: [657, 317], brink: [1071, 329], slope: [1295, 431],
    bend: [557, 692], fork: [743, 796], city: [1022, 728],
  };
  const {sand, fire: ash, cactus, brink, slope, bend, fork, city} = anchors;
  const placeName = (at, x, y) => ({at, offset: [x, y], kind: "illustrated", major: true});
  const places = {
    settlements: {
      "Dry lands": placeName(sand, 0, 83), "The fire": placeName(ash, 0, 66),
      "Cactus": placeName(cactus, 20, 79), "The brink": placeName(brink, 0, 73),
      "Descent": placeName(slope, 0, -141),
    },
    titles: {
      "Hesprec follows the tracks": [647, 86, 0, 27, "region"],
      "Therumit leads": [1056, 80, 0, 28, "warning"],
      "Two watchers": [692, 169, 0, 22, "plain"],
      "What the riders see": [255, 523, 0, 31, "region"],
      "Orchards in the forest": [272, 864, 0, 27, "plain"],
      "The Oldest Kingdom": [986, 525, 0, 34, "region"],
      "White strands over warm stone": [1085, 890, 0, 27, "warning"],
    },
    regions: {"The crossing": panel(0, 0, 1400, 469), "The basin": panel(0, 469, 1400, 960)},
  };
  const route = [
    ["sand", "Dry lands", "A loan from Horse", "first view of the riders",
      "The priestesses leave the south bank behind. Their borrowed mounts carry water and supplies. Hesprec is already sore after three days."],
    ["ashes", "The fire", "Therumit has gone", "waking at the fire",
      "Hesprec scatters the ashes and packs up alone. She follows the hoofprints south without trying to close the gap quickly."],
    ["sign", "Cactus", "A sign with two readings", "the watchers at mid-morning",
      "Two figures gesture before they Step and hurry away. Hesprec cannot decide whether they are warding her off or doing her honour."],
    ["rim", "The brink", "What looks like mist", "the two riders look down",
      "The city Therumit longs for lies among cultivated trees. Hesprec sees pale strands that persist in sunlight. She can make out no life inside the city.",
      [{label: "The strands", hash: "#" + basinId + "-timeline?event=veil"}]],
    ["slope", "Descent", "Therumit leads", "a way down",
      "Therumit smiles and looks for a path down the slope. Her companion’s mount follows. Their view from above cannot establish that the city is empty."],
  ];
  const visits = route.map(([key, place, label, where, note, links]) =>
    ({id: "riders/" + key, place, label, ...opening(where, note), links}));
  const stops = visits.map(v => v.place);
  const turns = [[[235, 324], [314, 321]], [[483, 332], [560, 344]], [[770, 329], [908, 343]], [[1159, 333], [1220, 371]]];
  const passages = turns.map((via, i) => ({from: stops[i], to: stops[i + 1], via}));
  const riding = {name: "Hesprec", major: true, stops, visits, refs: [0],
    note: "Chapter 1 · Follow Hesprec from the dry lands to the start of the descent. The lower view shows what she sees."};
  const rivers = [
    [[485, 497], [498, 549], [593, 578], [623, 638], bend, [564, 738], [649, 779], fork, [791, 832], [724, 910]],
    [[84, 552], [193, 577], [341, 568], [425, 628], bend],
    [[1348, 773], [1228, 801], [983, 803], [904, 834], fork],
  ];
  const earth = [[39, 312], sand, ...turns[0], ash, ...turns[1], cactus, ...turns[2], brink, ...turns[3], slope, [1353, 445]];
  const mound = group(
    shape([[-66, 0], [-38, -41], [-26, -120], [-19, -72], [-9, -161], [4, -169], [15, -123],
      [19, -72], [32, -102], [39, -40], [61, 0]], "foundation", "#b67a41", "diagonal"),
    shape([[-30, -9], [-18, -37], [-9, -153], [-7, -66], [9, -20]], "interior", "#dfac65"),
    line([[-4, -13], [10, -45], [5, -99]], 1.3));
  const prickles = group(
    shape(ribbon(smooth([[0, 0], [3, -59], [-2, -94]], 14), 19, 11), "roof", "#597657"),
    ...[-1, 1].map(d => shape(ribbon(smooth([[1, -16], [d * 21, -30], [d * 26, -63 + 10 * d]], 10), 13, 10), "roof", "#50754a")),
    shape(ring(-2, -96, 6, 4), "interior", "#bd442a"));
  const crossing = group(
    shape([...earth, [1353, 452], [39, 452]], "foundation", "#cfaa78", "diagonal"),
    line(earth, 1.6),
    place(mound, ...sand, {scale: .54}), place(mound, 222, 320, {scale: .43, flip: true}),
    times(5, i => shape(ring(ash[0] - 35 + i * 15, ash[1] - 12 - (i % 2) * 9, 10, 5), "roof", "#625851")),
    times(8, i => line(arc(455 + 15 * i, 300 - i * 3 + i % 2 * 15, 4, 7, -120, 120, 6), 3)),
    place(prickles, ...point(cactus, -13, 4)), place(prickles, ...point(cactus, -63, 14), {scale: .62}),
    person(711, 323, {pose: "hold", scale: 6.1, tint: "#97623b", flip: true, dress: "robe"}),
    person(758, 327, {pose: "hold", scale: 6.1, tint: "#796343", flip: true, dress: "robe"}),
    rider(...point(brink, -153, 12), {scale: 6.3, tint: "#3a7075", horseTint: "#764834", hat: "long"}),
    rider(...point(brink, 25, 2), {scale: 6.3, tint: "#8c3432", horseTint: "#b67536", gait: "stand", hat: "bun"}),
    divider(42, 1356, 470),
  );
  const crown = group(
    shape(box(-4, -35, 8, 35), "roof", "#673e26"),
    shape(ring(0, -42, 26, 22, 10), "interior", "#597659"),
    shape(ring(-4, -51, 20, 16, 9), "interior", "#8e9a50"));
  const temple = group(
    shape([[-82, 0], [-46, -72], [46, -72], [82, 0]], "masonry", "#d69a45"),
    shape(box(-43, -110, 86, 45), "masonry", "#efc072"),
    shape(box(-52, -116, 104, 10), "roof", "#995c29"),
    shape(box(-16, -102, 32, 34), "roof", "#593923"),
    times(5, i => stroke([[-48 - 6 * i, -58 + 11 * i], [48 + 6 * i, -58 + 11 * i]], "scaffold", "#6e4726")),
  );
  // The strands sag from canopy to roof without obscuring the stone below.
  const veil = [[-284, -97], [-177, -89], [-39, -119], [39, -115], [172, -82], [251, -119]];
  const strand = (a, b, drop) => shape(ribbon(smooth([a, [(a[0] + b[0]) / 2, a[1] + drop], b], 12), 5, 3),
    "interior", "#fff6de");
  const valley = group(
    rivers.map((p, i) => shape(ribbon(smooth(p, 14), i ? 7 : 12, i ? 17 : 35), "water", i ? "#7fa8a0" : "#34737b", "wave")),
    times(3, i => stroke([[54 + 25 * i, 678 + 69 * i], [241 + 27 * i, 683 + 69 * i], [400 + 34 * i, 665 + 69 * i]], "scaffold", "#776339")),
    times(3, i => times(6, j => place(crown, 87 + 58 * j + 31 * i, 664 + 70 * i + 14 * Math.sin(j), {scale: .88}))),
    place(group(
      [[-286, -32], [-242, -12], [-114, 1], [99, -22], [213, 12], [249, -51], [281, -9]].map(
        ([x, y], i) => place(crown, x, y, {scale: 1.08 + (i % 3) * .38})),
      place(temple, -173, -8, {scale: .71}), temple, place(temple, 165, 4, {scale: .75}),
      times(5, i => [strand(veil[i], veil[i + 1], 35), strand(veil[i], veil[i + 1], 64),
        strand(veil[i], [-239 + 111 * i, 14], 52), strand(veil[i + 1], [-249 + 111 * i, 14], 68)]),
      times(8, i => place(crown, -235 + 66 * i, 54 - 13 * (i % 2), {scale: 1.17})),
    ), ...city),
  );
  return {
    ...third("", "Above the city",
      "Trace the hoofprints to Therumit. Below the rim, follow the trees from the rows of the orchard into the city. What looks at first like mist stays caught on the roofs.",
      {chart: "land", climate: "none", cartouche: [204, 66], panels: {y: [469]}},
      "Read the ride from left to right, south from the fire. The views have independent scales. The river courses, arrangement of buildings, costumes and shapes of the strands are illustrative.", [riding]),
    anchors, places, passages, scene: group(crossing, valley), land: {rivers},
  };
}

// Separate what the prologue tells us from what Asman hears. On the
// second bank, the most important interval is between seeing and knowing.
function openingOrder() {
  const tracks = [
    ["motion", "Travel", "Who goes?", "#325558"],
    ["words", "News", "Who tells?", "#94382c"],
    ["sight", "Sight", "What shows?", "#60743d"],
    ["doubt", "Doubt", "What holds?", "#714170"],
  ].map(([id, label, sublabel, tint]) => ({id, label, sublabel, tint}));
  const segments = [], eras = [], events = [], ticks = [];
  function section(id, label, title, rows) {
    const t0 = events.length, t1 = t0 + rows.length, dates = id === "tale" ? "Prologue" : "Chapter 1";
    segments.push({id, t0, t1, mode: "linear", weight: rows.length, breakAfter: id !== "ride"});
    eras.push({id, label, dates, segment: id, t0, t1});
    ticks.push({segment: id, t: (t0 + t1) / 2, label: title, major: true});
    rows.forEach(([key, track, name, where, note, role, certainty]) => {
      events.push({
        id: key, name, date: where, era: id, segment: id, track, t: events.length + .5, readingOrder: events.length + 1,
        major: true, kind: key === "veil" ? "revelation" : "milestone", narrativeRole: role || "main", certainty,
        books: [finale], ...atScene(dates + " · " + where, note),
      });
    });
  }
  section("tale", "The tale", "Told of the past", [
    ["ocean", "motion", "A flight", "the three brothers", "In the old story, fire called down to shield the fugitives makes an ocean.", "prologue"],
    ["camp", "words", "Horse land", "the list of defenders", "The teller puts the camp Maniye found where the Horse once lived.", "prologue"],
    ["coast", "words", "The coast", "Loud Thunder", "Loud Thunder fought on the northern coast. The list gives no interval between the two encounters.", "prologue"],
  ]);
  section("barge", "Atahlan", "The Tsotec", [
    ["mask", "sight", "The mask", "opening recollection", "Tecumet has already shown herself to her subjects.", "flashback"],
    ["speech", "words", "Esumit", "the public address", "The priestess spoke in place of the ruler. Few in Atahlan have heard the news from the Plains.", "flashback"],
    ["deck", "motion", "Aboard", "the docks", "Asman boards the barge. The force at his disposal is a fraction of the one being raised."],
    ["door", "doubt", "A threat?", "the cabin door", "When Venat stops, Asman expects a fight and Steps into his Champion’s shape."],
    ["visit", "sight", "Tecumet", "inside the cabin", "The person waiting is his mate. Esumit arranged her visit."],
    ["river", "motion", "Cast off", "the prow", "Only when Tecumet has left does the barge move into the river. Umethret is still ahead."],
    ["fall", "words", "Fords lost?", "Asman at the rail", "Asman has heard that Where the Fords Meet is taken. He and Venat have yet to see it.", "main", "disputed"],
    ["doubt", "doubt", "Venat doubts", "the pirate’s reply", "Venat questions the report even after Asman recalls how well the Horse defended their home."],
  ]);
  section("ride", "The dry lands", "South of the river", [
    ["horses", "motion", "Two mounts", "after the scene break", "Hesprec and Therumit have left the River behind on horses borrowed from the Horse Society."],
    ["news", "words", "Word of loss", "the Pale Shadow invitation", "Hesprec recalls the news about the Fords that made her reconsider a dangerous offer.", "flashback"],
    ["alone", "sight", "One trail", "the fire", "Therumit has gone. The hoofprints lead south."],
    ["sign", "doubt", "A warning?", "by the cactus", "Hesprec sees the gesture clearly but cannot decide what it means."],
    ["edge", "motion", "Together", "Therumit waiting", "Hesprec’s horse draws alongside Therumit’s at the sharp drop."],
    ["trees", "sight", "Orchards", "first view of the basin", "Fields and orchards emerge from what looks like unbroken forest."],
    ["home", "words", "A question", "Therumit turns to Hesprec", "Therumit asks whether Hesprec shares her feeling. Hesprec says she does not."],
    ["veil", "sight", "White strands", "second look at the city", "Hesprec’s first thought was mist. The strands over the trees and buildings neither move nor burn away."],
    ["life", "doubt", "Anyone there?", "fields and city", "She cannot be sure she sees workers in the fields. Within the city she sees nothing stir."],
    ["down", "motion", "Descent", "the slope", "Therumit seeks a way down. Hesprec’s mount follows."],
  ]);
  const links = [
    ["fall", "doubt", "A challenge", "Venat explicitly questions whether the news Asman has just repeated is true."],
    ["veil", "life", "A closer look", "The strands hold still in sunlight. Hesprec searches the city beneath them for signs of life."],
  ].map(([from, to, label, note]) => ({
    from, to, label, shortLabel: label, kind: "causal", books: [finale],
    ...opening(events.find(e => e.id === from).date + " · " + events.find(e => e.id === to).date, note),
  }));
  const chronology = {
    basis: "Read the prologue’s account of the camp first. On the barge, Venat challenges what Asman has heard. On the other side of the Tsotec, Hesprec tests her own first impression of the city.",
    uncertainty: "The spaces count selected moments in reading order. No common clock joins the two journeys. The prologue lists defenders without dating their encounters.",
    travel: "The barge casts off. Asman’s disembarkation at Umethret is still a plan. The riders begin their descent without reaching the city in this view.",
    refs: [0],
  };
  const routes = [{name: "From story to sight", stops: events.map(e => e.name), refs: [0], note: chronology.basis}];
  return third("-timeline", "What holds up?",
    "Begin with the tale of a camp, then listen to the doubts on the river. At the rim above the forest, follow Hesprec from first glance to second thoughts.", {
      chart: "timeline", archetype: "chronicle", calendar: "Prologue and chapter 1 · Reading order", cartouche: [221, 42],
      tracks, events, links, chronology, eras, axis: {ticks},
      scale: {unit: "passage", xLeft: 154, xRight: 1370, breakGap: 25, segments},
      annotations: [
        {at: [367, 187], width: 290, title: "Already over", text: "The chapter opens after the ceremony. Only Esumit spoke for the ruler there."},
        {at: [850, 190], width: 300, title: "The same news", text: "Venat questions it. For Hesprec, it makes the offer of help worth the risk."},
        {at: [904, 778], width: 288, title: "Two kinds of stillness", text: "The veil does not lift. The city shows no movement either."},
      ],
    }, chronology.uncertainty, routes);
}

// Kin across the centre, commands below. A consort’s bond says nothing
// about descent. The father is deliberately unnamed in the opening.
function consort() {
  const family = pedigree({rows: [239, 483], left: 85, right: 1315, gap: 225});
  const card = {w: 260, h: 102, major: true, size: 18};
  const champion = {house: "river", ...card}, palace = {house: "throne", ...card};
  family.person("father", 0, "Asman’s father", "Venat brings news", {
    ...champion, ...opening("news at the docks", "Venat has brought word of his death. Asman acknowledges ordering it.")});
  family.person("asman", 1, "Asman", "Champion of the River", {
    ...champion, solid: true, aliases: ["Asmander"],
    ...atScene("Chapter 1 · docks and cabin · Google Books PT179, Shyri’s correction",
      "The opening calls him newly named. Shyri’s later switch from Asmander to Asman identifies the same man without explaining the change.", [0, 1]),
    forms: [{name: "Champion", kind: "transformation", refs: [0],
      context: "Chapter 1 · At the cabin door Asman takes the shape of a lizard that runs on two legs."}],
  });
  family.person("tecumet", 1, "Tecumet", "Kasra", {
    ...palace, solid: true, ...opening("the cabin", "The woman in the cabin rules the Sun River Nation. Asman is her mate.")});
  family.person("tecuman", 1, "Tecuman", "Sailing for the levy", {
    ...palace, ...opening("rivals for the throne", "Her brother once had his own supporters. Hesprec persuaded him to stand down.")});
  family.link("father", "asman", "parent", {label: "Father", pinLabel: true, note: "Chapter 1 · Venat’s news at the docks."});
  family.link("asman", "tecumet", "bond", {label: "Consort", pinLabel: true,
    note: "Prologue · the list of defenders. Chapter 1 · Asman’s thoughts aboard the war-barge."});
  family.link("tecumet", "tecuman", "kin", {label: "Siblings", pinLabel: true,
    note: "Chapter 1 · Asman remembers the two parties among the priests."});
  const {nodes, edges, unions, crossings} = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const [a, b, c] = nodes.slice(1).map(n => n.at[0]);
  const text = (x, y, text, size, italic = false) => ({at: [x, y], text, size, italic});
  const ink = (points, fill, weight = 1.4) => ({path: "M" + points.map(p => p.map(round).join(" ")).join(" L") + " Z",
    fill, stroke: "pen", weight});
  const crest = (x, y, tint) => [
    ink([[x - 19, y + 45], [x + 13, y - 64], [x + 18, y - 64], [x - 12, y + 45]], "#9c7745"),
    ink([[x + 7, y - 60], [x + 25, y - 93], [x + 25, y - 54]], "#4b4e4a"),
    ink(ring(x, y, 42, 49, 20), tint), ink(ring(x, y, 28, 34, 20), "#cd9654"), ink(ring(x, y, 13), tint)];
  const vignettes = [
    {name: "The order", ...opening("Venat’s news", "Asman has ordered his own father’s death. Few people know of it."), marks: [
      text(528, 183, "Asman ordered", 29, true), text(528, 222, "his father’s death.", 29, true),
    ]},
    {name: "The succession", ...opening("Asman recalls the dispute",
      "Different groups of priests backed each sibling. Hesprec helped Tecumet take the throne."), marks: [
      text(1188, 183, "Hesprec persuades", 26, true), text(1188, 222, "Tecuman to yield.", 26, true),
      ink(arc(905, 252, 79, 79, 180, 360, 30), "#edb24b"),
      ...times(4, i => ink(box(815 - 14 * i, 252 + 13 * i, 180 + 28 * i, 11), "#a96332")),
      text(905, 359, "Two rivals for the Daybreak Throne", 29, true),
    ]},
    {name: "The first to go", ...opening("the expedition", "The troops on the barge salute Asman with their spears and shields. Their immediate task includes scouting."), marks: [
      ...crest(a + 40, 677, "#355d5a"),
      ink([[74, 717], [140, 724], [370, 724], [461, 710], [411, 759], [122, 759]], "#895332"),
      text(a + 40, 803, "The vanguard", 32), text(a + 40, 847, "Scouts and soldiers cast off.", 25, true),
    ]},
    {name: "Tecumet’s part", ...opening("plans for the levy", "Asman expects Tecumet to bring half the army. These troops have yet to join him."), marks: [
      ...crest(b, 694, "#993f2f"), text(b, 803, "Still to come", 32), text(b, 847, "She is to bring half the army.", 25, true),
    ]},
    {name: "The other half", ...opening("Tecuman’s voyage", "Tecuman is already sailing to raise the other half from the Estuary. The two forces have yet to meet."), marks: [
      ...crest(c - 40, 677, "#993f2f"),
      ink([[945, 717], [1011, 724], [1241, 724], [1332, 710], [1282, 759], [993, 759]], "#895332"),
      text(c - 40, 803, "The Estuary", 32), text(c - 40, 847, "He sails to raise the rest.", 25, true),
    ]},
  ];
  const houses = [{id: "river", name: "The Champion", color: "#275d5c"}, {id: "throne", name: "The Daybreak Throne", color: "#8c392d"}];
  return third("-kin", "Kin and command",
    "Begin at Asman. His father is dead, his mate holds the throne and her brother is raising troops. Only the vanguard goes aboard with him.", {
      chart: "genealogy", cartouche: [700, 54], nodes, houses, edges, unions, vignettes,
      bands: [{id: "kin", kind: "house", label: "Kin at the River", left: 38, top: 110, right: 1362, bottom: 553},
        {id: "command", kind: "house", label: "The muster", left: 38, top: 568, right: 1362, bottom: 884}],
    }, "Shyri’s correction comes from the separate PT179 passage. Each shield marks a responsibility. The emblems give no troop numbers or heraldry.",
    [], [sample, plates["the-hyena-and-the-hawk"].sources[3][1]]);
}

// Esumit joins two audiences but plays a different part in each.
// One mask, one open door. The shapes are emblems, not replicas.
function farewells() {
  const spec = [];
  const mark = m => spec.push({books: [finale], ...m});
  const claim = (id, name, where, note) => ({id, name, ...opening(where, note)});
  const words = (x, y, text, size, tint = "ink", style = "caption") =>
    mark({mark: "text", at: [x, y], text, size, tint, style});
  const rule = (points, tint, weight) => mark({mark: "rule", points, tint, weight});
  const emblem = (points, fill, evidence) => mark({mark: "shape", points, fill, tint: fill === "paper" ? "ink" : fill, weight: 2, ...evidence});
  const face = [[156, 292], [309, 255], [462, 292], [439, 412], [366, 502], [309, 529], [252, 502], [179, 412]];
  const palace = "the farewell at Atahlan", cabin = "Tecumet inside the cabin";
  words(881, 76, "Who speaks for Tecumet?", 53, "ink", "title");
  words(881, 126, "One priestess makes both farewells possible.", 29);
  rule([[440, 168], [1353, 168]], "gold", 2);
  words(309, 226, "Before the palace", 37, "gold", "title");
  words(1086, 226, "Below decks", 37, "teal", "title");
  emblem(face, "gold", claim("mask", "The ruler in the mask", palace,
    "Robed and masked, Tecumet descends from the Daybreak Throne and opens her arms to the people."));
  for (const d of [-1, 1]) {
    const wing = points => points.map(([x, y]) => [309 + x * d, y]);
    emblem(wing([[23, 367], [47, 346], [114, 340], [84, 378], [43, 381]]), "paper");
    rule(wing([[23, 393], [93, 396], [40, 453]]), "orange", 5);
    rule(wing([[24, 333], [69, 312], [111, 320]]), "ink", 5);
  }
  emblem([[309, 340], [325, 421], [309, 431], [293, 421]], "orange");
  rule([[272, 461], [346, 461]], "ink", 7);
  const frame = [[966, 518], [966, 266], [1206, 266], [1206, 518], [1178, 518], [1178, 291],
    [994, 291], [994, 518]];
  emblem(frame, "teal", claim("door", "An unexpected visitor", "Venat at the door",
    "Venat stops short. Asman gets ready to fight. He opens the door to find his mate without her mask."));
  emblem([[1178, 291], [1281, 329], [1281, 548], [1178, 518]], "green");
  emblem(ring(1254, 437, 8), "paper");
  const silhouettes = group(
    person(1054, 514, {pose: "kneel", scale: 9.8}),
    person(1115, 514, {pose: "reach", scale: 10.6, flip: true, dress: "gown", hat: "long"}));
  const path = silhouettes.structures.map(s => "M" + s.points.map(p => p.map(round).join(" ")).join(" L") + " Z").join(" ");
  mark({mark: "shape", path, fill: "teal", tint: "teal", weight: 1.6, ...claim("kneel", "A hand on his head", cabin,
    "Asman kneels and Tecumet puts a hand on his head. Here he can look up at her face.")});
  words(309, 901, "The people see the mask.", 28);
  words(1086, 901, "Asman sees her face.", 28);
  const speaker = (id, title, x, y, tint, scene, note) => mark({
    mark: "card", box: [x - 152, y - 46, 304, 92], title, tint, weight: 3, size: 36, shape: "round",
    ...claim(id, title, scene, note),
  });
  speaker("priestess", "Esumit", 697, 392, "red", "palace ceremony and private visit",
    "The chief priestess voices the ruler’s message at the palace. She also arranges for Tecumet to come aboard.");
  speaker("crowd", "The crowd", 309, 755, "gold", palace,
    "The people hear their ruler’s reassuring words through Esumit. News from the eastern Plains is still scarce.");
  speaker("asman", "Asman", 1086, 755, "teal", cabin,
    "Tecumet tells him she wanted a more personal parting. He waits on deck until she is safely away.");
  const link = (to, where, tint, name, note) => mark({mark: "link", from: "priestess", to, weight: 5,
    tint, arrow: "end", ...claim("to-" + to, name, where, note)});
  link("mask", palace, "gold", "She speaks", "The Kasra acknowledges the crowd. Esumit delivers the words.");
  link("door", cabin, "teal", "She arranges", "Esumit has found a way for Tecumet to board. Asman has to ask how she did it.");
  words(697, 312, "Chief priestess", 27, "red");
  words(697, 482, "Speaks at the palace", 23, "gold");
  words(697, 518, "Arranges the visit", 23, "teal");
  for (const [x, tint, from, to, where, name, note] of [
    [309, "gold", "mask", "crowd", palace, "Through Esumit", "The ruler appears in person while another speaks."],
    [1086, "teal", "door", "asman", cabin, "In her own voice", "In the cabin Tecumet can speak for herself."],
  ]) {
    mark({mark: "link", from, to, via: [[x, 646]], arrow: "end", tint, weight: 4, ...claim(from + "-" + to, name, where, note)});
    words(x, 854, name, 36, tint, "title");
  }
  words(697, 740, "Who hears", 31);
  words(697, 785, "her words?", 31);
  return third("-farewells", "Two farewells",
    "Open Esumit and follow the two lines. At the palace she supplies the ruler’s voice. On the barge she makes it possible for Tecumet to speak for herself.",
    {chart: "diagram", archetype: "board", cartouche: [205, 100], subtitle: "Chapter one", spec},
    "The mask, door and gestures are emblems. Asman hopes the crew have failed to guess the visitor’s identity. We never hear their verdict.");
}

// The UK ebook previews expose passages by keyword. PT identifies the page
// within that edition only. Use one bibliography entry per concordance, then
// the precise page and episode on each card and visit.
const volumes = [
  [
    "atoUCwAAQBAJ", titles[0],
    [
      0,   1,   26,  41,  52,  64,  76,  88,  99,  113, 124, 139, 152, 166, 180, 196, 208, 220, 231, 249, 259, 270, null, 290,
      303, 317, 328, 338, 347, 359, 368, 380, 391, 402, 419, 431, 446, 456, 471, 483, 494, 507, 522, 536, 546, 559, 569,  582
    ]
  ],
  [
    "ubvBDAAAQBAJ", titles[1],
    [
      0,   8,   22,  31,  40,  53,  66,  75,  84,  94,  106, 118, 128, 139, 150, 161, 174, 185, 192, 199, 212, null, 235,
      245, 250, 260, 271, 279, 287, 297, 306, 318, 331, 339, 346, 356, 363, 375, 382, 394, 409, 421, 432, 443, 450
    ]
  ],
  [
    "llQ7DwAAQBAJ", finale,
    [
      0,   8,   20,  30,  39,  48,  57,   69,  84,  93,  102, 111, 122, 130, 142, 152, 163, 173,
      187, 196, 208, 220, 232, 241, null, 265, 277, 289, 301, 317, 326, 338, 351, 366, 380, 393
    ]
  ],
];
const distinct = list => [...new Set(list)];
const indexOf = (list, v) => list.includes(v) ? list.indexOf(v) : list.push(v) - 1;
// The same keyword opens at the same passage across companion sheets.
const entryPages = [
  {mother: 36, queen: 79, "Broken Axe": 502, mound: 19, Kalameshli: 23, Akrit: 95, "my father": 512, after: 217, hill: 547},
  {Akrit: 158, Tecumet: 87, Bluegreen: 283, Venat: 70, Tsokawan: 84, Asman: 279, father: 339, Fords: 22},
  {
    brother: 93,
    Esumit: 116,
    Tecumet: 10,
    Tecuman: 11,
    battle: 191,
    Venat: 74,
    Therumit: 49,
    Galethea: 70,
    father: 20,
    peace: 93,
    Maniye: 137,
    camp: 161,
    ship: 366
  },
];
function register(sheet) {
  const keys = new Map();
  const volume = i => sheet.books[i].title === finale ? 2 : i;
  const source = (i, page, keyword, v = volume(i)) => {
    if (!page) return v === 2 ? sample : chapters[v];
    const [id] = volumes[v];
    const key = id + ":" + keyword;
    if (!keys.has(key))
      keys.set(
          key,
          "https://books.google.com/books?id=" + id + "&pg=PT" + (entryPages[v][keyword] || page) +
              "&vq=" + encodeURIComponent(keyword));
    return keys.get(key);
  };
  const citation = (i, page, keyword, scene, note, v = volume(i)) => {
    const [, title, starts] = volumes[v];
    const n = starts.findLastIndex(p => p !== null && p <= page);
    const section = !page ? "Chapter 1" : !n ? "Recap" : "Chapter " + n;
    const locator = title + " · " + section + (page ? " · PT" + page : "") + " · " + scene;
    const terms = Array.isArray(keyword) ? keyword : [keyword];
    return {locator, note, refs: terms.map(term => indexOf(sheet.sources, source(i, page, term, v)))};
  };
  function tour(i, key, name, note, rows) {
    const book = sheet.books[i];
    const visits = rows.map(([id, place, label, page, keyword, scene, text, target]) => {
      const claim = citation(i, page, keyword, scene, text);
      const refs = claim.refs.map(j => indexOf(book.sources, sheet.sources[j]));
      const links = target ?
          [{label: "Read the turning point", hash: "#" + (volume(i) === 2 ? basinId : groupId) + "-timeline?event=" + target}] :
          undefined;
      return {id: key + "/" + id, place, label, ...claim, refs, links};
    });
    book.routes.push({name, note, visits, refs: distinct(visits.flatMap(v => v.refs)), stops: visits.map(v => v.place)});
    return visits.map(v => v.place);
  }
  for (const b of sheet.books) {
    b.sources = b.sources.slice();
    b.limits +=
        " Later scenes cite selected Pan Macmillan ebook passages in Google Books. PT numbers belong to that preview. Intervening action is omitted.";
  }
  sheet.sources = sheet.sources.slice();
  return {citation, tour};
}

// Shrink the chapter-one emblems as a group so the expedition and the
// assembly can be read together, with the original details still selectable.
function fitMarks(vignette, factor, x, y) {
  const at = ([a, b]) => [round(a * factor + x), round(b * factor + y)];
  for (const m of vignette.marks) {
    if (m.path) m.path = m.path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => at([a, b]).join(" "));
    if (m.at) {
      m.at = at(m.at);
      m.size = Math.max(15, round(m.size * factor));
    }
  }
}

function extendedFamily(sheet) {
  const {citation, tour} = register(sheet);
  const {nodes, edges, houses, vignettes, unions} = sheet.geography;
  if (sheet.books.length === 2)
    for (const b of sheet.books) b.sources = [];
  const members = Object.fromEntries(nodes.map(n => [n.id, n]));
  const card = (id, house, name, epithet, x, y, generation, i, page, keyword, where, note) => {
    const node = {
      id,
      house,
      name,
      epithet,
      at: [x, y],
      generation,
      w: 190,
      h: 71,
      size: 16,
      major: true,
      ...citation(i, page, keyword, where, note)
    };
    members[id] = node;
    nodes.push(node);
    return node;
  };
  function tie(from, to, kind, label, note, extra = {}) { edges.push({from, to, kind, label, pinLabel: true, note, ...extra}); }
  function walk(i, key, name, note, rows) {
    tour(i, key, name, note, rows.map(([id, ...row], j) => [id + "-" + (j + 1), members[id].name, ...row]));
    const book = sheet.books[i];
    rows.forEach(([id], j) => {
      const visit = book.routes.at(-1).visits[j];
      const person = members[id];
      person.refs = distinct([...person.refs, ...visit.refs.map(r => sheet.sources.indexOf(book.sources[r]))]);
    });
  }
  const house = (id, name, color) => houses.push({id, name, color});
  const band = (id, label, left, top, right, bottom) => ({id, label, left, top, right, bottom, kind: "house"});
  const position = (id, x, y, w = 190) => Object.assign(members[id], {at: [x, y], w, h: 71, size: 16});
  if (sheet.id === basinId + "-kin") {
    sheet.note =
        "The two claimants now serve one throne. Follow Tecuman’s levy to the balcony, then see who can still speak to Tecumet through her mask. The dawn and shields recall the departure, before the cost of command becomes clear.";
    sheet.geography.bands = [
      band("kin", "The two families", 34, 104, 1366, 425),
      band("allies", "Who can speak for whom?", 34, 439, 1366, 697),
      band("command", "The muster", 34, 710, 1366, 898),
    ];
    house("dragon", "Black Teeth", "#695074");
    house("voice", "Serpent", "#85581d");
    house("shadow", "Pale Shadow", "#3d6474");
    house("wolf", "Crown", "#78503d");
    position("father", 160, 192, 206);
    position("asman", 445, 346, 200);
    position("tecumet", 746, 346, 192);
    position("tecuman", 1050, 346, 188);
    edges.splice(1, 1);
    unions.push({
      id: "kasra",
      kind: "marriage",
      partners: ["asman", "tecumet"],
      at: [595, 346],
      label: "Married",
      pinLabel: true,
      note: "Chapter 9 · PT95, the Estuary muster. Asman calls the Kasra his wife. Her brother has become his brother by marriage."
    });
    Object.assign(
        members.asman,
        citation(
            0, 95, "brother", "the message for Asman’s wife",
            "Tecuman receives his sister’s husband. A childhood friendship now carries a formal bond and a military obligation. Shyri’s correction at PT179 connects the consort to the older name Asmander."));
    members.asman.refs.push(0, 1);
    members.asman.locator += " · Chapter 1, the cabin · Chapter 17, PT179, Shyri’s correction";
    for (const v of vignettes.slice(0, 2)) fitMarks(v, .56, 155, 65);
    for (const [j, v] of vignettes.slice(2).entries()) fitMarks(v, .54, [112, 320, 508][j], 410);
    card(
        "venat", "dragon", "Venat", "Black Teeth", 160, 346, 1, 0, 284, "islands", "the delegation at camp",
        "He reports leaving Whale Seat as chief, with little confidence that the office will last another night. A score of boats for the coalition is the dividend of his brief authority.");
    card(
        "matsur", "voice", "Matsur", "Prince’s spokesman", 1226, 192, 1, 0, 93, "brother", "reception at Tsokawan",
        "His welcome carries a list of distinct titles. The personal friend is also the Kasra’s consort and envoy. The prince’s impatience shows how much work it takes to say all that out loud.");
    card(
        "therumit", "voice", "Therumit", "The older priestess", 160, 522, 0, 0, 56, "Therumit", "the written exchange",
        "The Oldest Kingdom offers a refuge and a lever. She imagines people coming to the Serpent for safety and accepting direction in exchange. Hesprec recognises the price.");
    card(
        "hesprec", "voice", "Hesprec", "The mediator", 449, 522, 1, 0, 93, "peace", "Asman watches the siblings’ truce hold",
        "The Serpent who persuaded the prince to withdraw has another argument on her hands. Can former rivals accept a representative from the people who hold the old Serpent capital?");
    card(
        "esumit", "voice", "Esumit", "Chief priestess", 746, 522, 1, 0, 117, "Esumit", "audience before the Kasra",
        "Esumit Aras Talien speaks for the ruler and looks after the dispossessed. The arrival of another Serpent with an unconventional ally tests the limits of both responsibilities.");
    card(
        "queen", "shadow", "The queen", "Palace in the basin", 1226, 522, 0, 0, 54, "Queen", "the audience in the old halls",
        "The queen offers the visitors the services of her household. Hesprec hears an unspoken request in the welcome. Galethea has to discuss what her ruler leaves unsaid.");
    card(
        "galethea", "shadow", "Galethea", "Ambassador", 1013, 632, 1, 0, 118, "Galethea", "through the River camp",
        "The ambassador Hesprec escorts among the soldiers has a means of altering their impression of her. That very capacity makes trust a political problem at the audience.");
    card(
        "takes", "wolf", "Kalameshli", "Wolf priest", 160, 636, 0, 0, 20, "father", "the hooks of iron",
        "The priest has carried the hooks from the north, hoping for the day his daughter will ask for this rite. Maniye comes to him after seeing what the enemy can do to a person’s souls.");
    card(
        "maniye", "wolf", "Maniye", "Champion of the north", 449, 636, 1, 0, 25, "Kalameshli", "after the blessing",
        "Maniye expects the old disappointment in her father’s face. Instead she sees pleasure in her achievement, a rare moment when the interests of the father and priest coincide.");
    tie("venat", "asman", "bond", "Comrades", "Chapter 7 · PT74. The Dragon remains with Asman after rewards go to the Black Teeth.");
    tie("matsur", "tecuman", "bond", "Voice", "Chapter 9 · PT93. Matsur conducts the formal reception on the prince’s behalf.");
    tie("tecumet", "esumit", "bond", "Voice", "Chapter 1 · Ceremony at Atahlan. The ruler shows herself while the priestess speaks.");
    tie("therumit", "hesprec", "bond", "Rivals", "Chapter 7 · PT80–82. Their competing obligations divide the two priestesses.");
    tie("hesprec", "esumit", "bond", "Debate", "Chapter 11 · PT117–119. The two Serpents differ over the risk posed by the visitor.");
    tie("hesprec", "galethea", "bond", "Escort", "Chapter 11 · PT118. Hesprec accompanies the ambassador through camp.",
        {via: [[572, 632]]});
    tie("queen", "galethea", "bond", "Envoy",
        "Chapters 5 and 7 · PT53–54, 70. The envoy discusses the question the queen leaves unspoken.");
    tie("takes", "maniye", "parent", "Father", "Chapter 2 · PT20–25. The Wolf priest’s daughter asks for a blessing.");
    walk(
        0, "levy", "Who commands the Estuary?",
        "Read the same partnership first at a parting and then at a reception. The army is to follow Asman, yet a prince must be allowed to lead his own people.",
        [
          [
            "tecumet", "One army in two parts", 0, "", "the conversation on the barge",
            "In the privacy of the cabin the ruler is also a departing soldier’s mate. Asman counts on her bringing half the force. Her presence here does not mean her soldiers have already boarded."
          ],
          [
            "tecuman", "The other half", 11, "Tecuman", "Estuary orders",
            "The former claimant sails to gather the rest. An independent following once threatened the succession. Now his ability to muster men at a distance is part of the defence."
          ],
          [
            "asman", "An advance force", 0, "", "the small expedition at the docks",
            "The salute on deck belongs to the men already assembled. Asman can direct the eventual march without taking the whole levy along on a scouting expedition."
          ],
          [
            "matsur", "Titles at the threshold", 93, "brother", "the formal welcome",
            "At Tsokawan, Matsur makes public how fully the peace has taken. Even the welcome to a friend has to specify which ruler has sent him and how he is entitled to speak."
          ],
          [
            "tecuman", "Recognition at court", 93, "Tecuman", "the prince receives his friend",
            "The prince accepts his sister’s authority in front of his own court. Then he cuts through the lengthy formality to make room for the business that has brought Asman."
          ],
          [
            "asman", "A choice to stay", 95, "brother", "the message for his wife",
            "He can send his wife a message with all speed and remain in the Estuary to march with her brother. Kinship now runs along the same line as the chain of command."
          ],
        ]);
    walk(
        0, "balcony", "The two war masks",
        "Follow how an echo of the sovereign’s mask at the inspection becomes a story about her brother that the survivors tell upriver.",
        [
          [
            "tecumet", "A face for the state", 0, "", "farewell at Atahlan",
            "The Kasra can embrace the people with a gesture and leave the speaking to Esumit. The mask belongs to this public parting, before the unannounced meeting below decks."
          ],
          [
            "tecuman", "An echo in flint", 122, "Tecuman", "a path laid with rushes",
            "The prince reviews soldiers in crocodile armour studded with stone. His fierce mask calls his sister’s image to Asman’s mind. The resemblance honours her authority now."
          ],
          [
            "asman", "A Heron too early", 123, "Tecuman", "the review interrupted",
            "The scout is back far too soon for the full journey to the Horse stronghold. Recognition of a local commander suddenly has consequences for the immediate defence of the Estuary."
          ],
          [
            "tecuman", "Stone gives way", 171, "Tecuman", "the broken balcony",
            "Asman reaches for the prince when the wall starts to come apart. Neither the men on guard nor the heavy defences of the fortress can keep Tecuman on the balcony."
          ],
          [
            "maniye", "The story upriver", 191, "battle", "what the survivors tell",
            "The versions Maniye hears in transit become more extravagant with each telling. At the audience she allows the account of a princely victory to stand."
          ],
          [
            "tecumet", "An unbearable report", 193, "Tecumet", "Asman recalls the news",
            "The news of the death moves Tecumet to Step at once. Asman remembers the force of her jaws on him and recognises in it a grief as powerful as his own."
          ],
        ]);
    walk(
        0, "price", "What an office costs",
        "One chief dies by his son’s order. Another may forfeit his rule by sailing to the war. The two losses touch the same man at very different moments.",
        [
          [
            "father", "News on the quay", 0, "", "Venat’s report at the docks",
            "The dead man belongs to an earlier struggle for command. Asman admits having ordered the death, so the message brings confirmation to someone already implicated in it."
          ],
          [
            "asman", "A name in transition", 179, "Asmander", "Shyri corrects herself",
            "When Shyri speaks of the man sent to his mate’s brother, she corrects Asmander to Asman. Her slip connects the former name to the commander who sailed from Atahlan."
          ],
          [
            "venat", "Another source of loyalty", 74, "Venat", "rewards for the Dragon",
            "Payment for earlier service has gone to Venat’s own people, the Black Teeth. The old pirate stays by Asman. That distinction between a tribe and one companion will matter when the call for ships goes out."
          ],
          [
            "tecuman", "The call to the islands", 95, "Venat", "an envoy to the Dragon",
            "The prince has sent a man to the islands to discharge a formal obligation. He tells Venat how little help he expects without a show of force, and Venat has little to say against it."
          ],
          [
            "venat", "A chief for how long?", 284, "islands", "boats from Whale Seat",
            "Venat distinguishes the authority he held when he left from whatever will happen next at home. He has turned a precarious claim to command into twenty boats for the fight."
          ],
          [
            "tecumet", "A different reception", 284, "Tecumet", "meeting the old pirate",
            "Asman watches his wife look at Venat. The hostility he had expected is missing. For an instant the question of who rules the islands matters less to him than this small sign of acceptance."
          ],
          [
            "asman", "Held back from the fire", 387, "Venat", "the burning camp",
            "Venat holds on even when Asman struggles to break free and run into the flames. The consort gets to hold Tecumet again. Here the friend saves him by refusing to let him lead."
          ],
        ]);
    walk(
        0, "homeland", "Whose kingdom can be recovered?",
        "Two Serpents go south on one invitation. Follow the claim of prior possession through the palace audience and the argument it provokes among the visitors.",
        [
          [
            "galethea", "The promise", 32, "Pale Shadow", "memory of an earlier embassy",
            "The offer began in the Estuary. Galethea encouraged Therumit and other Serpents to believe that their old kingdom might be available to them again. The promise precedes any inspection of the city."
          ],
          [
            "therumit", "A place she knows", 0, "", "looking into the basin",
            "The old priestess reacts as if she recognises the place. A sense of return can be this strong even in someone who has never seen the city for herself."
          ],
          [
            "hesprec", "History in the hangings", 49, "Therumit", "the silk in the palace compound",
            "Hesprec tries to read the intervening generations in the state of the palace. The stories about former guests taking possession acquire a material setting in the frayed fabric."
          ],
          [
            "queen", "An offer of service", 54, "Queen", "the audience",
            "The reigning queen presents help as a gift to her guests. Hesprec is already listening for what these hosts might want from the Serpent, and for who will risk asking for it."
          ],
          [
            "therumit", "A gate with conditions", 56, "Therumit", "the exchange in writing",
            "Therumit imagines the people who survive coming to them for protection. Her hopes of victory depend on those survivors submitting to the Serpent’s authority first."
          ],
          [
            "galethea", "A lesson in souls?", 70, "Galethea", "the question of teaching",
            "The ambassador invokes the skills the Serpent taught along the River. She wants to know whether the same teachers could give her people something much harder to acquire."
          ],
          [
            "hesprec", "A duty beyond the gates", 82, "Therumit", "decision to leave",
            "Hesprec intends to take one of the Pale Shadow with her and take her chances alongside everyone else. Rival understandings of duty turn into physical conflict between the priestesses."
          ],
        ]);
    walk(
        0, "petition", "A guest the Kasra wants to see",
        "The ruler’s adviser can admit displaced strangers and still distrust an ambassador. The person whose help is most urgently needed may also be the hardest to present safely.",
        [
          [
            "esumit", "Shelter and food", 116, "Esumit", "refugees reach the muster",
            "Esumit and her fellows arrange provision for people fleeing the fighting. Even with supplies stretched dangerously thin, the priesthood opposes shutting the newcomers out."
          ],
          [
            "hesprec", "A difficult audience", 117, "Esumit", "the petition",
            "Hesprec appears before Tecumet in the company of the most influential priestess of Atahlan. She has arrived with business that complicates the usual arrangement of petitioner and intermediary."
          ],
          [
            "tecumet", "A request for proof", 118, "Galethea", "the Kasra responds",
            "The ruler asks to see the ambassador herself. Presence has a different evidentiary value for the Kasra than a story brought to her by one of her own priests."
          ],
          [
            "galethea", "Passing through camp", 118, "Galethea", "Hesprec remembers the escort",
            "Hesprec has seen how the crowd looks at her companion. What appears to be a merely unfamiliar face keeps the deeper strangeness of the visitor from those looking at her."
          ],
          [
            "esumit", "An objection", 119, "Esumit", "the possibility of a spy",
            "The chief priestess raises the possibility of infiltration. It is an objection to the timing of this offer of help. It supplies no proof that the ambassador serves the enemy."
          ],
          [
            "maniye", "What an eyewitness can say", 189, "Galethea", "questions about enemy weapons",
            "Now it is Galethea asking the questions. Maniye can describe specific weapons she has seen yet finds that much of what she is telling this stranger means very little to her."
          ],
        ]);
    walk(
        0, "blessing", "A father and a public voice",
        "The hooks bind one household to an old priestly office. Across the river another priest must turn a Champion’s private resolve into a public answer.",
        [
          [
            "maniye", "The reason to ask", 20, "father", "after meeting the enemy",
            "Maniye has encountered a terror capable of trapping people in their animal shapes. She seeks her father out by choice to ask for the Wolf’s final blessing."
          ],
          [
            "takes", "Tools from the north", 20, "father", "the iron hooks",
            "Kalameshli has carried the iron south in anticipation of this day. The same instrument means something different once the daughter who resisted him asks him to use it."
          ],
          [
            "maniye", "The god within reach", 21, "father", "the fangs",
            "In the encounter with the Wolf, Maniye reaches up and touches teeth large enough to serve as swords. Her long resistance is part of her relationship with her father’s god."
          ],
          [
            "takes", "A change in his face", 25, "Kalameshli", "the rite completed",
            "Maniye sees an expression she has hardly dared to expect. His satisfaction belongs both to a priest who has pleased his god and to a father seeing what a daughter can do."
          ],
          [
            "esumit", "The question of service", 192, "Esumit", "audience with the northern Champion",
            "The chief priestess puts a question in the Kasra’s name. No one would hold it against Maniye if her part in the war were already over. The choice is now hers to announce."
          ],
          [
            "maniye", "A public undertaking", 192, "north", "answer to the mask",
            "She means to go north to the gathering, tell people about the enemy and seek her own warband. The voice that answers owes much to another source of courage, her Champion soul."
          ],
        ]);
    return sheet;
  }
  sheet.note =
      "The hunt calls Akrit the father. Test that claim against what Maniye learns of Kalameshli and the queen. At the River a son must decide what taking his father’s name will cost. The scouts’ nickname makes a third, quite different kind of pair.";
  sheet.geography.bands = [
    band("family", "Who can claim Maniye?", 34, 108, 690, 881),
    band("crown", "The Daybreak Throne", 702, 108, 1364, 566),
    band("grass", "The scouts", 702, 580, 1364, 881),
  ];
  position("builder", 166, 204, 211);
  position("akrit", 158, 411);
  position("queen", 562, 411);
  position("maniye", 358, 586, 144);
  position("tecuman", 832, 223);
  position("sister", 1237, 223);
  position("feeds", 855, 652);
  position("sathewe", 1219, 652);
  house("reach", "Bluegreen Reach", "#4c6166");
  house("serpent", "Serpent", "#5c583a");
  house("dragon", "Dragon", "#7d526a");
  Object.assign(edges[1], {
    certainty: "false-belief",
    label: "Claimed",
    dotted: true,
    note:
        "The Tiger and the Wolf · Chapter 1 calls Akrit her father. Chapter 47, PT592 and 604, rejects the claim. The Bear and the Serpent · Recap, PT6, identifies Kalameshli."
  });
  members.builder.note +=
      " This is her genealogy as the household understands it at the opening. Akrit’s descent from the builder stands when the paternity claim fails.";
  members.akrit.epithet = "Father in the first account";
  Object.assign(members.queen, {name: "Joalpey", epithet: "The Tiger queen", aliases: ["Strength Under Moonlight"]});
  members.queen.refs.push(...citation(0, 386, "queen").refs);
  members.queen.locator += " · Chapter 31, PT386";
  members.queen.note =
      "The queen is alive. She looks her daughter in the face at last. The name Joalpey belongs to the woman whose supposed death Akrit has made part of his strategy.";
  members.maniye.note += " Her Wolf descent survives the discovery that Akrit has no biological claim on her.";
  members.sister.name = "Tecumet";
  members.sister.epithet = "Twin at Atahlan";
  members.sister.refs.push(...citation(1, 41, "Tecuman").refs);
  members.sister.locator += " · Chapter 4, PT41";
  members.sister.note =
      "Asmander remembers Tecumet in possession of the capital. The river divides the seats of the two claimants. It does not divide the office of Kasra.";
  members.tecuman.epithet = "Twin at Tsokawan";
  for (const [i, v] of vignettes.entries()) fitMarks(v, [.72, .74, .78, .73][i], [88, 65, 208, 253][i], [4, 199, -120, 201][i]);
  vignettes[2].marks = [{at: [1035, 285], text: "One throne, two courts", size: 22, italic: true}];
  vignettes[2].note =
      "The two seats in chapter 4 give political form to the rivalry described by the publisher. The partners in the lower panel have only a nickname in common with the royal pair.";
  vignettes[2].refs.push(...citation(1, 41, "Tecuman").refs);
  vignettes[2].locator += " · Chapter 4, PT41";
  card(
      "takes", "wolf", "Kalameshli", "Takes Iron", 358, 411, 2, 1, 256, "Akrit", "the dagger and the argument",
      "He has denied fathering Maniye even before the Wolf. Now his thought acknowledges that he sired her. What a priest may claim in public and what he wants for his daughter pull him in different directions.");
  card(
      "axe", "wolf", "Broken Axe", "Tracker and challenger", 158, 586, 2, 0, 574, "Broken Axe", "the challenge",
      "Sent to recover Maniye after her escape, he finally calls the man who gave that order to single combat. The challenge buys time that the girl can use to bring forth her Champion.");
  card(
      "hesprec", "serpent", "Hesprec", "Serpent priest", 563, 586, 2, 0, 55, "mound", "Maniye remembers a stranger’s name",
      "The captive whose unfamiliar name lodges in Maniye’s mind becomes a companion. A bond first formed around the sacrifice pit outlasts her attempt to find a place with either parent.");
  card(
      "asman", "reach", "Asman", "Clan head", 834, 492, 0, 1, 283, "Bluegreen", "advice for his son",
      "Old Asman expects his son to take his name one day. His doubts about the boy’s judgement are a particular danger for a clan that joins a fight only when it expects to win.");
  card(
      "son", "reach", "Asmander", "Firstborn", 834, 361, 1, 1, 420, ["Bluegreen", "Asman"], "negotiating his father’s retirement",
      "The son invokes his future seat beside the Kasra as proof that his father’s ambitions for the family have been fulfilled. That success is an argument for handing over power.");
  card(
      "esumit", "serpent", "Esumit", "Tecumet’s voice", 1237, 361, 1, 1, 89, "Tecumet", "the embassy on the barge",
      "Esumit addresses the chief of the Bluegreen Reach on the ruler’s behalf. The formal honours offered to an envoy coexist with an unambiguous charge of rebellion against the prince.");
  card(
      "venat", "dragon", "Venat", "Pirate in exile", 1237, 492, 1, 1, 357, "Venat", "the encounter before the duel",
      "Venat presses the son about a much earlier order from the father. The question of when Asmander first disobeyed Asman hangs over their fight.");
  tie("takes", "maniye", "secret-parent", "Father",
      "The Bear and the Serpent · Recap, PT6, and chapter 24, PT256. The Wolf priest fathered Maniye.");
  tie("akrit", "axe", "bond", "Orders", "The Tiger and the Wolf · Chapter 7, PT97. Broken Axe receives the pursuit order.");
  tie("axe", "maniye", "bond", "Time", "The Bear and the Serpent · Recap, PT7. The duel gives the Champion time to emerge.");
  tie("maniye", "hesprec", "bond", "Frees",
      "The Tiger and the Wolf · Chapter 7, PT96. The girl takes the intended sacrifice with her.");
  tie("asman", "son", "parent", "Father", "The Bear and the Serpent · Chapter 40, PT420. The firstborn asks his father to retire.");
  tie("son", "tecuman", "bond", "Ally",
      "The Bear and the Serpent · Chapter 23, PT249. Asmander offers the prince options beyond the fortress.");
  tie("esumit", "sister", "bond", "Voice", "The Bear and the Serpent · Chapter 8, PT89. Esumit announces the Kasra’s reply.");
  tie("venat", "asman", "bond", "Enemies",
      "The Bear and the Serpent · Chapter 39, PT395–396. The chief accuses Venat of undermining his son.");
  members.axe.w = members.hesprec.w = 150;
  edges[1].via = [[230, 490], [315, 530]];
  edges[2].via = [[490, 490], [403, 530]];
  fitMarks(vignettes[3], 1, 0, 35);
  walk(
      0, "claim", "The child of a dead queen?",
      "Akrit wants to turn both sides of the girl’s ancestry to his own advantage. The plan has two premises. Follow what becomes of each when the daughter meets the woman the chief believes dead.",
      [
        [
          "builder", "A shared past", 0, "", "the building of the mound",
          "The chief’s grandfather has become Maniye’s great-grandfather in the accepted family story. The longhouse and earthwork give that account a physical presence even before the chief comes home."
        ],
        [
          "akrit", "A shortage of heirs", 0, "", "thoughts before the hunt",
          "Akrit thinks back on three more wives and the sons he has never had. The daughter who once promised a political advantage is also a reminder of that failure."
        ],
        [
          "maniye", "One expected allegiance", 78, "mother", "the loss of a shape",
          "She tries to accept the idea that she belongs entirely to Wolf. The great cat within her seems more distant just as her standing as the Tiger queen’s child is about to become important to Akrit."
        ],
        [
          "akrit", "The proposed submission", 79, "queen", "the chief describes his plan",
          "He expects the Tiger to recognise their dead queen’s offspring. Recognition of the girl would then carry a further obligation, submission to the man who claims her."
        ],
        [
          "queen", "A living rival", 361, "queen", "the audience with the queen",
          "The supposed vacancy on which the plan depends does not exist. The queen herself judges what she sees in her daughter, and what she sees belongs to the other side."
        ],
        [
          "maniye", "What she tells the chief", 475, "I am your", "confronting the claim",
          "The mother who rules will not accept her, Maniye insists. Akrit cannot take command of the Tiger through a daughter whose claim the Tiger reject."
        ],
      ]);
  walk(
      0, "tracker", "The man sent after her",
      "An order to kill and an order to recover someone alive give Broken Axe very different places in Maniye’s understanding of her family.",
      [
        [
          "queen", "A sentence remembered", 39, "Broken Axe", "what Maniye has heard",
          "The story that circulates in the village gives the work of killing her mother to Broken Axe. It makes the tracker an enemy well before the new order comes."
        ],
        [
          "hesprec", "A dangerous stranger", 55, "mound", "waiting for night",
          "The girl has learned the captive’s name and thinks of returning after dark. The decision to treat a sacrifice as a person will also make a fugitive of her."
        ],
        [
          "takes", "Signs in wet earth", 95, "Kalameshli", "the tracks near the pit",
          "The priest points out a trail that the rain has almost erased. The chief might have missed it. The discovery makes it possible to assign a pursuit."
        ],
        [
          "akrit", "Unequal orders", 97, "Akrit", "instructions in the rain",
          "The girl is to come back alive. As to the Snake, the chief gives Broken Axe discretion. The tracker receives two different measures of the value of the lives at stake."
        ],
        [
          "queen", "The evidence of a face", 386, "queen", "the queen turns to look",
          "The face Maniye wants to have turned towards her belongs to the very person who should have died at the tracker’s hands. The old account can no longer stand."
        ],
        [
          "axe", "A direct challenge", 574, "Broken Axe", "counting the survivors",
          "Axe counts the remaining able Wolves and names his opponent. The chief who once directed his movements must now answer a challenge from the man he sent out."
        ],
        [
          "akrit", "A weapon changes hands", 583, "Akrit", "the single combat",
          "When the chief changes shape in the grapple he leaves the shaft in his opponent’s grip. The fight changes again as the wolf turns on the backs of the other man’s legs."
        ],
      ]);
  walk(
      0, "names", "What the daughter keeps",
      "Separate the inheritance of forms from the right to command a daughter. Read the last two encounters with the queen against the assertion that the chief once made in the longhouse.",
      [
        [
          "maniye", "Another way out", 36, "mother", "tiger eyes in the dark",
          "The climb beyond the reach of a girl or a wolf becomes possible to the tiger. A shape from her mother gives Maniye a way past the restrictions of her father’s house."
        ],
        [
          "queen", "A test of allegiance", 361, "queen", "the queen’s objection",
          "A demonstration of Stepping cannot by itself answer the queen’s demand. For her the test concerns which soul the daughter is prepared to give up."
        ],
        [
          "maniye", "A different education", 364, "queen", "training with the daughters",
          "Among the other girls Maniye discovers how much her flight has taught her. Her ability to climb and run owes something to having needed those skills to survive."
        ],
        [
          "queen", "Mother against daughter", 466, "mother", "a strike at throat height",
          "Her mother changes shape in mid-attack. The resemblance between them does nothing to soften the impact of a larger tiger striking a smaller adversary."
        ],
        [
          "takes", "A defence of Broken Axe", 502, "Broken Axe", "the question of a sacrifice",
          "The priest talks as though a traitor must pay for turning against Wolf. Maniye defends her protector in the language of the god whose authority the priest invokes."
        ],
        [
          "akrit", "A claim denied", 592, "my father", "correction in Maniye’s thoughts",
          "She checks the familiar way of identifying him. The man who tried to make her his has never been her father. The correction comes from Maniye herself."
        ],
        [
          "maniye", "The remaining inheritance", 604, "Gives", "the shadow she grew up in",
          "She knows whose daughter she is not. She also knows that growing up under Stone River still affects the way she responds to the temptation to strike first."
        ],
      ]);
  walk(
      1, "priest", "What a priest can admit",
      "Read the sequel’s account of the duel against the priest’s solitary ritual. The rules of his office make a daughter harder to acknowledge than an enemy.",
      [
        [
          "axe", "The duel recalled", 7, "Akrit", "the sequel’s account of the last battle",
          "The retelling makes the cost of the challenge explicit. Broken Axe falls and Maniye has enough time for her Champion to emerge."
        ],
        [
          "takes", "A choice of loyalties", 7, "Akrit", "the priest intervenes",
          "He chooses his daughter over his chief. The action resolves a question of obedience that has dogged the fugitive from the moment he found the tracks."
        ],
        [
          "maniye", "An inheritance acknowledged", 158, "Akrit", "she hears the claim again",
          "The priest’s acknowledgement of blood sounds different from the chief’s old claims of ownership. She moves quickly from the admission to asking what has become of the others."
        ],
        [
          "takes", "A shrine in private", 197, "Kalameshli", "a stone head and a small fire",
          "He finds a private space and builds the shape of a wolf’s head from stones. A priest is supposed to have no offspring, yet the vision he wants is a way to save his daughter."
        ],
        [
          "hesprec", "A rival for affection", 256, "his daughter", "the dagger and the admission",
          "The admission about Maniye’s love for someone else costs the Wolf priest dearly. His memory of denying paternity clashes with the authority he wants to claim now."
        ],
      ]);
  walk(
      1, "throne", "Whose voice carries?",
      "The two claimants begin with different cities and different speakers. The offer of hospitality on a barge leaves the central dispute quite intact.",
      [
        [
          "sister", "The capital", 41, "Tecuman", "a recollection of the divided River",
          "When Asmander went north, Tecumet held Atahlan. The familiar name Kasra belongs to both twins in the account of the split, although the country can sustain only one ruler."
        ],
        [
          "tecuman", "The fortress", 41, "Tecuman", "the rival in the Estuary",
          "His position at Tsokawan puts the defence of the Estuary in the hands of the other claimant. Control of a fortress gives the prince something quite different from possession of the capital."
        ],
        [
          "son", "A shared childhood", 86, "Tecumet", "old acquaintances",
          "Asmander grew up at Atahlan with both siblings because of his father’s standing. The conflict divides three people who knew one another long before the claims became irreconcilable."
        ],
        [
          "asman", "An envoy received", 87, "Bluegreen", "approach beneath the awnings",
          "The father acknowledges the invitation on the barge. Escort to the stern brings his household into the presence of the woman whose brother he represents."
        ],
        [
          "esumit", "Honour and rebellion", 89, "Tecumet", "a tap on the throne",
          "Esumit offers the visitors the honours due to guests while describing the absent brother as a rebel. The ceremony gives no ground on his underlying claim."
        ],
        [
          "hesprec", "An unexpected reply", 296, "Kalameshli", "a question of backing",
          "Kalameshli reads the argument as support for the girl. Hesprec declines to declare for either claimant. The result need not be a personal victory for a favourite."
        ],
        [
          "tecuman", "An offer of blood", 398, "throne", "the prince and Hesprec",
          "The prince speaks of giving his sister both blood and the right he derives from it. Hesprec answers in terms of the generosity of a host."
        ],
      ]);
  walk(
      1, "chief", "The price of a name",
      "For the Bluegreen Reach the question of which claimant wins is inseparable from who inherits the clan. The exiled pirate becomes a test of the firstborn’s independence.",
      [
        [
          "venat", "An old seat", 70, "Venat", "the lord of Shark Hilt",
          "Venat recognises a throne that used to be his. He can imagine what sort of ruler he might have become if he had stayed in the islands."
        ],
        [
          "son", "Another option for the prince", 249, "Tsokawan", "advice outside the fortress",
          "Asmander urges his friend to look beyond Tsokawan. The prince immediately wants to know whose support could substitute for the security of his old seat."
        ],
        [
          "asman", "The clan first", 283, "Bluegreen", "when the name will pass",
          "Old Asman treats his heir’s future possession of his name as a risk to the family. No public commitment to either side is worth making without the prospect of victory."
        ],
        [
          "venat", "The order that failed", 357, "Venat", "a question before combat",
          "The pirate asks whether refusing to kill him was the son’s first act of disobedience. The struggle between a father’s orders and an older friendship becomes an actual fight."
        ],
        [
          "asman", "A complaint against a friend", 395, "Asman", "the prisoner before the chief",
          "The chief credits the Kasra with staying Venat’s execution. His next complaint, about Venat’s influence over his son, shows why a pirate’s fate matters to this particular household."
        ],
        [
          "son", "The retirement demand", 420, ["Asman", "Bluegreen"], "the price named",
          "Asmander makes his bid for power by using the old man’s own argument. If the clan has secured the highest possible place beside the ruler, its chief can step aside."
        ],
      ]);
  return sheet;
}

// Put the later campaigns on their own strip. All coordinates in the strip
// are diagrammatic. A break in a journey keeps a switch of scene or scale
// from turning into a road, notably the jump to the airship.
function expandMap(sheet) {
  const {tour} = register(sheet);
  const {places, scene, geography, land, anchors, passages} = sheet;
  const south = sheet.id === basinId;
  const frame = ([x, y]) => [round(x * .95 + 35), round(y * .63 + 10)];
  const original = new Map(Object.values(anchors).map(pt => [pt, frame(pt)]));
  const transform = pt => original.get(pt) || frame(pt);
  for (const [k, p] of Object.entries(anchors)) anchors[k] = transform(p);
  for (const p of Object.values(places.settlements)) {
    p.at = transform(p.at);
    p.offset = [round(p.offset[0] * .95), round(p.offset[1] * .63)];
  }
  for (const p of Object.values(places.titles)) {
    [p[0], p[1]] = transform(p);
    p[3] = round(p[3] * .8);
  }
  for (const [k, [x, y, w, h]] of Object.entries(places.regions))
    places.regions[k] = panel(...frame([x, y]), ...frame([x + w, y + h]));
  for (const s of [...scene.lines, ...scene.structures, ...(land.roads || [])]) s.points = s.points.map(transform);
  for (const k of ["forests", "rivers"])
    if (land[k]) land[k] = land[k].map(p => p.map(transform));
  for (const p of passages)
    if (p.via) p.via = p.via.map(transform);
  geography.cartouche = south ? [204, 48] : [222, 48];
  if (geography.compass) geography.compass = [1280, 96];
  if (!south) {
    delete geography.panels.x;
    sheet.scene = group(sheet.scene, line([[609, 40], [609, 605]], 2));
  }
  geography.panels.y = [...(geography.panels.y || []).map(y => frame([0, y])[1]), 618];
  const stop = (name, x, y, dy = 21, kind = "landmark", zoom = 1) => {
    const at = [x, y];
    places.settlements[name] = {at, offset: [0, dy], major: zoom === 1, kind, minZoom: zoom};
    return at;
  };
  const anchor = name => places.settlements[name].at;
  const divide = x => line([[x, 643], [x, 906]], 1.4);
  const title = (name, x, y = 651, kind = "region") => {
    places.titles[name] = [x, y, 0, 21, kind];
  };
  const route = (i, key, name, note, rows, turns) => {
    const stops = tour(i, key, name, note, rows);
    for (let j = 1; j < stops.length; j++) {
      const from = stops[j - 1], to = stops[j], bend = turns[j - 1];
      if (passages.some(p => p.from === from && p.to === to || !p.directed && p.from === to && p.to === from)) continue;
      if (!bend) throw Error("Missing leg to " + to);
      passages.push(
          typeof bend === "string" ? {from, to, directed: true, break: bend} :
                                     {from, to, via: Array.isArray(bend[0]) ? bend : [bend]});
    }
  };
  const track = (name, points, kind = "track") => ({name, kind, points, minZoom: 1});
  const add = (...parts) => {
    sheet.scene = group(sheet.scene, ...parts);
  };
  for (const book of sheet.books)
    book.limits +=
        " The lower strip joins independent episodes. Read a break as a change in viewpoint. Only named roads and paths have a stated function. No interval or compass bearing can be measured from these panels.";
  if (south) {
    sheet.note +=
        " Below the city, read the Tsotec from the capital to the fortress, then follow the road towards the lake. The last inset looks up from the gathering on the Plains.";
    for (const shape of scene.structures)
      if (shape.points.every(([x, y]) => x < 308 && y < 217) && shape.points.some(([, y]) => y > 153)) {
        shape.points = shape.points.map(([x, y]) => [x, round(212 + (y - 212) * .48)]);
      }
    places.settlements["The brink"].offset = [119, -74];
    title("The River musters", 298);
    title("Lake defence", 796);
    title("Above the Plains", 1168);
    places.regions["The Tsotec"] = panel(25, 620, 613, 932);
    places.regions["The Estuary"] = panel(614, 620, 965, 932);
    places.regions["The war host"] = panel(966, 620, 1376, 932);
    stop("Atahlan", 102, 748, -24, "capital");
    const docks = stop("Docks", 124, 795, 27, "port");
    stop("War-barge", 200, 815, 32, "illustrated");
    stop("River muster", 219, 706, -18, "camp");
    stop("Umethret", 363, 742, -20, "fortress");
    const fortress = stop("Tsokawan", 517, 766, -24, "fortress");
    stop("Balcony", 564, 815, 24, "ruin");
    stop("Rush path", 490, 868, 26, "landmark");
    const road = stop("North road", 704, 694, -16, "pass"), lake = stop("Chumatla", 799, 756, -26, "camp");
    stop("Walkways", 872, 787, 20, "landmark");
    stop("Lake huts", 730, 820, 22, "camp");
    stop("Waterline", 830, 874, 26);
    stop("Plains camp", 1096, 874, 27, "camp");
    stop("Prison", 1030, 777, 22, "camp");
    stop("Ritual", 1267, 819, 17, "temple");
    stop("The Ship", 1190, 707, -25, "illustrated");
    stop("Clear wall", 1301, 718, 28, "illustrated");
    stop("Palace silk", 943, 467, 28, "illustrated", 1.7);
    stop("Old halls", 1036, 473, 26, "illustrated", 1.7);
    stop("Parting", 1162, 438, 34, "illustrated", 1.7);
    stop("Cage", 1065, 738, -16, "camp", 1.8);
    stop("Assembly", 1150, 838, 22, "camp", 1.7);
    stop("Eyrie flight", 1085, 708, -16, "illustrated", 1.7);
    stop("Dragon Isles", 336, 881, 25, "port");
    const river = [[60, 821], docks, [159, 803], anchor("War-barge"), [285, 811], [356, 791], [417, 801], [493, 791], [594, 804]];
    land.rivers.push(river);
    land.hills = [
      [[81, 209], [124, 190], [165, 198], [193, 211]],
      [[186, 212], [220, 200], [246, 191], [276, 213]],
    ];
    land.ridges = [[[1068, 259], [1126, 230], [1163, 223], [1191, 241], [1260, 271], [1317, 287]]];
    land.roads = [
      track("Road north past Chumatla", [fortress, [595, 750], [664, 772], lake, [748, 742], road], "road"),
      track("Floating walks", [[719, 804], [756, 816], [797, 796], [872, 787], [904, 803]], "lane")
    ];
    const ship = group(
        shape(ring(1192, 711, 92, 25, 26), "roof", "#875342", "diagonal"), shape(ring(1192, 708, 84, 12, 22), "foundation", "#dcae65"),
        shape([[1148, 732], [1174, 750], [1237, 750], [1251, 730]], "masonry", "#63554d"),
        shape([[1220, 732], [1262, 730], [1237, 746], [1220, 746]], "water", "#9dc4be"),
        times(4, i => line([[1151 + 22 * i, 687], [1150 + 22 * i, 730]], 1.1)));
    add(divide(613), divide(966), shape(ribbon(smooth(river, 8), 12, 24), "water", "#6e9e98", "wave"),
        boat(201, 813, {crew: 2, scale: 1.45}), shape(ring(791, 807, 139, 52, 25), "water", "#96b2a8", "wave"),
        times(4, i => shape(box(700 + i * 42, 805 - 9 * i, 46, 6), "roof", "#91643d")), ship, bird(1059, 708, {scale: 4}),
        bird(1121, 768, {scale: 3.7}),
        times(3, i => shape([[1180 + 42 * i, 878], [1198 + 42 * i, 851], [1216 + 42 * i, 878]], "roof", "#936039")));
    route(
        0, "consort", "Asman’s vanguard",
        "The ceremonial farewell is over before the expedition sails. At Umethret the proposed stop becomes a recruiting station. Follow Asman on to his brother by marriage.",
        [
          [
            "palace", "Atahlan", "Royal farewell", 0, "", "recollection on the quay",
            "The Kasra came down from the throne in a mask. Esumit supplied the words heard in public."
          ],
          [
            "wharf", "Docks", "Advance party", 0, "", "embarkation",
            "Venat brings news of Asman’s father. A smaller force than the one still assembling is ready to sail."
          ],
          [
            "cabin", "War-barge", "Private farewell", 0, "", "cabin and prow",
            "Only after the unexpected visitor is safely away can the barge put out into the Tsotec.", "visit"
          ],
          [
            "village", "Umethret", "A stop on the north bank", 74, "Umethret", "orders for the head of the clan",
            "Asman tells the village leader to go on gathering soldiers while his scouts investigate. PT73 locates the village between the two seats of power."
          ],
          [
            "fort", "Tsokawan", "Received in state", 93, "Tsokawan", "Matsur’s address",
            "Before the Estuary throne stand Asman and Venat. The prince has his own spokesman. This welcome puts the truce between the siblings on public display."
          ],
          [
            "stone", "Balcony", "A hand beyond reach", 171, "Tecuman", "the wall gives way",
            "Asman reaches for the falling prince. The weapon dropped from above has made a fortress dangerous to the very people on its walls."
          ],
        ],
        [[104, 770], [159, 803], [[285, 811], [356, 791]], [[417, 801], [493, 791]], [558, 782]]);
    route(
        0, "wryneck", "The Wryneck report",
        "Read the scout’s outward road, then her report at the review. The speed of the return rules out a completed investigation of the Fords.",
        [
          [
            "orders", "River muster", "A message for the Estuary", 123, "brother", "the scroll carried between siblings",
            "The same flight service that scouts for danger also carries Tecumet’s news downriver. The scroll and the spoken warning have different subjects."
          ],
          [
            "lake", "Chumatla", "Trading town", 124, "Chumatla", "road named in the report",
            "The Wryneck uses the lake settlement to place the scouting flight. Horse trade once enriched it."
          ],
          [
            "limit", "North road", "A flight cut short", 124, "Tsokawan", "the scout’s estimate",
            "She followed the road north past the town. The approaching force could be at the lake in two days or less. Its precise position is unknown here."
          ],
          [
            "report", "Rush path", "The reviewing party", 123, "Tecuman", "return of the Heron",
            "A large bird breaks into the review. The trip could not have taken her all the way to the Fords and back."
          ],
          [
            "alarm", "Tsokawan", "Another warning", 151, "Tsokawan", "the Wryneck descend",
            "After the lake fighting, scouts return to the fortress with word of something like another fortress approaching through the air."
          ],
        ],
        [
          "Chapter 12 · The message and the flight are reported together. No itinerary connects the sender to Chumatla.", [748, 742],
          "Chapter 12 · The telling returns from the flight to the report at the review.", [515, 825]
        ]);
    route(
        0, "lake", "The trap at Chumatla",
        "The empty settlement hides defenders. Switch from the approaching force to Orabin and the concealed attackers before following the retreat north.",
        [
          [
            "empty", "Tsokawan", "Shelter for the town", 144, "Chumatla", "refuge from the lake",
            "Chumatla’s people have fled towards the fortress. Their absence from the walkways is real, yet the apparent absence of opposition is deceptive."
          ],
          [
            "town", "Chumatla", "The pause", 144, "Chumatla", "arrival at the lake",
            "The newcomers hesitate at the water’s edge before sending people towards the abandoned huts and floating paths."
          ],
          [
            "beneath", "Waterline", "A signal underwater", 145, "Chumatla", "Orabin waits",
            "The enemy has failed to detect the danger all around. Orabin takes heart before the rumble through the water tells him the wait is over."
          ],
          [
            "timber", "Lake huts", "Paint and cane", 147, "Chumatla", "concealment among the houses",
            "A fighter in patterned paint is almost within arm’s reach of the enemy. The cane and wood of a house can hide her in plain view."
          ],
          [
            "attack", "Walkways", "Out of the lake", 148, "Tsokawan", "the defenders surface",
            "The surface fills with animal backs and shells. Toads reach the floating walks and turn into fighters on the boards."
          ],
          [
            "north", "North road", "An exit closes", 150, "Chumatla", "Asman watches the northern edge",
            "The enemy tries to get back the way it came. Asman watches to see whether the northern part of his attack is in position."
          ],
        ],
        [[[595, 750], [664, 772]], [885, 824], [775, 866], [797, 796], [798, 724]]);
    route(
        0, "guest", "Hesprec and the ambassador",
        "After the descent, the account moves inside the city. Follow the disagreement over who may claim the palace, then cross to the River audience.",
        [
          [
            "home", "The brink", "An old promise", 0, "", "two views from above",
            "Therumit sees a home to be reclaimed. Hesprec cannot share her certainty about a place neither has ever visited."
          ],
          [
            "down", "Descent", "Following the older priestess", 0, "", "start of the descent",
            "At the end of the opening their horses are only beginning the journey down. The next scene here belongs to a later chapter."
          ],
          [
            "hangings", "Palace silk", "History in cloth", 49, "Therumit", "the compound",
            "The neglected silk gives Hesprec a means of imagining the history of the palace since the dispossession of her people."
          ],
          [
            "queen", "Old halls", "A royal audience", 54, "Queen", "welcome from the queen",
            "Therumit invokes the stories of these rooms. Hesprec listens for the request beneath the offer of assistance."
          ],
          [
            "choice", "Parting", "Whose refuge?", 82, "Therumit", "the dispute before separation",
            "Hesprec resolves to leave with one of the Pale Shadow. The parting has no surveyed location within the old kingdom."
          ],
          [
            "camp", "River muster", "A stranger passes through", 118, "Galethea", "the audience with Tecumet",
            "Hesprec remembers escorting Galethea among the soldiers when the Kasra asks to see the envoy herself."
          ],
        ],
        [
          null, "Chapter 5 · Change of scale to the view inside the palace compound.", [991, 451],
          "Chapter 7 · The argument moves from possession of the city to the decision to leave.",
          "Chapter 11 · The telling moves to the River camp without giving this route across the dry lands."
        ]);
    route(
        0, "captive", "Maniye’s return",
        "Follow the captive from an unexpected visit to her first public account. The prison and the later meeting ground are separate camps.",
        [
          [
            "trial", "Cage", "Memories of the Testing", 137, "Maniye", "a woman prepares for an ordeal",
            "Watching a Plague Woman prepare herself, Maniye remembers the lash under which she proved herself Wolf."
          ],
          [
            "serpent", "Prison", "An unexpected remedy", 139, "Maniye", "Hesprec speaks softly",
            "The Serpent asks her to keep still and imagine a path beneath the dead ground. Maniye checks inwardly for a pain she can no longer feel."
          ],
          [
            "escape", "Cage", "A blade through a slit", 159, "Maniye", "a cut in the enclosure",
            "The opening is far too small for a prisoner to squeeze through. It lets a knife fall where Maniye can pick it up."
          ],
          [
            "outside", "Prison", "A wolf escapes", 161, "camp", "beyond the enclosure",
            "She leaves the camp in wolf shape, thinking about the others she could never have set free."
          ],
          [
            "witness", "River muster", "An answer for Esumit", 192, "north", "the Kasra asks what comes next",
            "After listening to reports of the lake victory on her upriver journey, Maniye announces that she will seek the gathering to the north."
          ],
          [
            "return", "Plains camp", "Known again", 213, "father", "the welcome",
            "Her father receives a daughter back. Maniye still has to lead under the eyes of everyone else who has come to see her."
          ],
        ],
        [
          [1028, 754], null, null, "Chapter 18 · An intervening upriver journey. No surveyed track from the prison.",
          "Chapters 18–20 · The intention and the welcome bracket a journey with Hesprec."
        ]);
    route(
        0, "dragon", "Venat’s obligation",
        "The question of whether the Dragon will answer the call follows an old pirate from the river to an island council and back to his companions.",
        [
          [
            "quay", "Docks", "His news", 0, "", "the exchange with Asman",
            "The report of a death reaches the new consort through a man who can speak to him without ceremony."
          ],
          [
            "prow", "War-barge", "Doubts at the rail", 0, "", "debate over the Fords",
            "Venat wants to know whether the news of defeat can be trusted. The barge is still far from the place under discussion."
          ],
          [
            "scouts", "Umethret", "The meaning of flight", 77, "Venat", "a wave of refugees",
            "The accounts from the displaced people have made the old pirate question what this enemy means to take."
          ],
          [
            "call", "Tsokawan", "A summons is no guarantee", 95, "Venat", "the prince mentions the islands",
            "Tecuman doubts that his formal appeal will bring the Dragon without a stronger inducement."
          ],
          [
            "council", "Dragon Isles", "A voice in council", 127, "Venat", "Gupmet replies",
            "Venat invokes what he has seen in the enemy’s wake. Gupmet brings the question back to his strength and age."
          ],
          [
            "boats", "Plains camp", "What he can promise", 284, "islands", "the delegation meets the Kasra",
            "His authority at Whale Seat may already have ended, but it lasted long enough for him to raise boats for the war."
          ],
        ],
        [
          null, null, null, "Chapter 12 · Cut from the royal appeal to the Dragon council.",
          "Chapter 26 · Venat reports the outcome to his companions. The island voyage is omitted."
        ]);
    route(
        0, "hawk", "Kailovela above the host",
        "From interpreter to observer in the air, the Hawk needs other people to understand what she can see.",
        [
          [
            "tent", "Assembly", "Listening to the stranger", 277, "Kailovela", "the large tent",
            "Kailovela cradles her son as she listens to the Pale Shadow woman. She feels the force of the ambassador’s interest in her."
          ],
          [
            "crowd", "Plains camp", "A change in the crowd", 281, "Galethea", "the relay to the assembly",
            "Kailovela can see when the ambassador starts to soften the anger directed at her. What the crowd hears and what it feels are both at stake."
          ],
          [
            "wings", "Eyrie flight", "Aerial assault", 366, "ship", "Yellow Claw leads",
            "The attackers rise to meet the Eyrie. Concentrating on individual fighters may leave the much greater danger untouched."
          ],
          [
            "glass", "The Ship", "A manufactured threat", 368, "ship", "the transparent front",
            "The Hawk sees people inside the transparent lower section. The craft is approaching the camp below, close enough for the crew to see their target."
          ],
          [
            "signal", "Clear wall", "Trying to point", 375, "ship", "the swoop",
            "She circles the clear walls to show what she means. When the signal fails she changes shape and crouches above the transparent section."
          ],
        ],
        [[1105, 854], "Chapter 33 · The account shifts to the sky above the camp.", [1131, 687], [1246, 699]]);
    route(
        0, "host", "The Bear and the priestess",
        "A camp that exceeds Thunder’s expectations becomes a map in the dust. The attack threatens the people conducting a ritual there.",
        [
          [
            "size", "Plains camp", "The scale of the gathering", 202, "camp", "Thunder arrives",
            "Thunder had imagined orderly groups of tribesmen. The camp he finds upsets that mental picture."
          ],
          [
            "charge", "Assembly", "A public accusation", 259, "Tsokawan", "voices from the crowd",
            "One speaker invokes the fall of Tsokawan and another blames the northerners. Thunder fears a general breakdown of the meeting."
          ],
          [
            "sketch", "Plains camp", "A smaller map", 357, "Esumit", "the priestess in the dirt",
            "Esumit sketches the positions of the forces and the progress of the enemy so that Thunder can follow the battle."
          ],
          [
            "interrupted", "Ritual", "Attack from above", 359, "Esumit", "the attackers descend",
            "Esumit falls wounded. Thunder realises that the attackers have seen the ritual. A bloodstain in the next scene leaves her fate open."
          ],
        ],
        [null, null, [1180, 812]]);
    return;
  }
  sheet.note +=
      " In the strip below, compare the hill of stones, the northern beach and the two courts of the River. The hill and the Stone Place are separate scenes.";
  places.regions["Wolf and Tiger"] = panel(30, 620, 532, 929);
  places.regions["The northern shore"] = panel(536, 620, 888, 929);
  places.regions["The southern claimants"] = panel(894, 620, 1370, 929);
  title("From mound to sanctuary", 278);
  title("The Seal shore", 710);
  title("The two courts", 1132);
  stop("Sacrifice pit", 114, 753, 22, "temple");
  stop("Herder’s hut", 185, 694, 25, "camp");
  stop("Stone Place", 269, 769, 24, "temple");
  stop("Shining Halls", 432, 713, -21, "fortress");
  stop("Wolf camp", 165, 862, 21, "camp");
  const path = stop("Hill of stones", 409, 857, 23, "temple");
  stop("Bluff", 810, 795, -38, "pass");
  stop("Seal beach", 650, 821, 21, "camp");
  stop("Bear council", 650, 704, 24, "camp");
  stop("White walls", 769, 723, -23, "camp");
  stop("Atahlan", 982, 724, 21, "capital");
  stop("Tsokawan", 1195, 720, 24, "fortress");
  stop("Bluegreen Reach", 1065, 820, 23, "camp");
  stop("Jetties", 1005, 879, 24, "port");
  stop("Shark Hilt", 1276, 857, 26, "port");
  stop("Barge", 1138, 785, -15, "illustrated", 1.6);
  stop("Lake channels", 1296, 779, 24, "illustrated", 1.6);
  stop("Wolf forge", 145, 813, 23, "temple", 1.7);
  stop("Hidden way", 239, 851, 25, "illustrated", 1.8);
  stop("Loose horses", 908, 103, 29, "illustrated", 1.8);
  stop("The mist", 1002, 109, -20, "illustrated", 1.8);
  stop("Safe grass", 1207, 163, -22, "illustrated", 1.8);
  land.hills = [
    [[218, 527], [252, 511], [311, 506], [388, 510], [451, 535]],
    [[92, 731], [149, 719], [210, 739], [197, 761]],
    [[371, 849], [401, 838], [447, 842], [478, 862]],
  ];
  land.ridges = [[[362, 735], [392, 720], [445, 717], [467, 730], [493, 752]], [[737, 813], [780, 793], [827, 794], [860, 811]]];
  land.roads.push(track("Climb to the stones", [[367, 884], [439, 899], [476, 877], [446, 858], path]));
  const inlet = smooth([[77, 828], [165, 845], [239, 851], [316, 838]], 8);
  const sea = smooth([[560, 881], [645, 870], [707, 856], [792, 856], [863, 830]], 10);
  const channel = smooth([[917, 755], [982, 779], [1110, 792], [1224, 766], [1335, 795]], 10);
  add(divide(536), divide(892), shape(ribbon(inlet, 10, 6), "interior", "#669793", "wave"),
      shape([...sea, [867, 906], [560, 906]], "interior", "#739ea2", "wave"), line(sea, 1.4),
      shape(ribbon(channel, 11, 30), "interior", "#568e95", "wave"), boat(1138, 789, {scale: 1.3, crew: 2}),
      boat(762, 887, {scale: 1.65, crew: 1}), bird(830, 706, {scale: 3.3}));
  route(
      0, "pit", "Maniye and the captive",
      "The first circuit of the settlement ends at a hiding place. Return in moonlight to learn what lies below the Wolf idol.",
      [
        [
          "home", "Winter Runners’ mound", "An eye on the hunt", 0, "", "the smoke-hole",
          "Maniye opens a way to watch from the house where the chief lives. Her position at the top of the settlement offers a view but little freedom."
        ],
        [
          "shelter", "Herder’s hut", "An empty shelter", 19, "mound", "the unused hut",
          "Before the winter flocks move in, a hut at the foot of the bank offers a place away from the scrutiny of the chief’s household."
        ],
        [
          "offer", "Wolf forge", "A priest’s decision", 23, "Kalameshli", "the proposed offering",
          "Kalameshli considers the old man as an offering to the Wolf. The forge stands for his office here. The meeting need not have happened inside it."
        ],
        [
          "idol", "Sacrifice pit", "Below the idol", 38, "mound", "the approach in tiger shape",
          "The girl has used the tiger’s grip to move about the village in the dark. Below the weight of the idol she changes back and feels the cold."
        ],
        [
          "signs", "Winter Runners’ mound", "Tracks after rain", 95, "Akrit", "the discovery of the escape",
          "The perspective shifts to Kalameshli beside the pit. Rain has filled the tracks of those leaving the village without completely washing away their traces."
        ],
      ],
      [
        "Chapter 1 · Switch to the enlarged village and journey strip.", [148, 766], [108, 789],
        "Chapter 7 · The hunters examine the traces left at the mound after the escape."
      ]);
  route(
      0, "queen", "The queen’s daughter",
      "A fugitive reaches Tiger territory and finds another test of allegiance. The second book’s opening recap (PT5) identifies the westward turn from the Stone Place.",
      [
        [
          "plan", "Winter Runners’ mound", "An inheritance proposed", 79, "queen", "Akrit’s plan",
          "Akrit expects the Tiger to kneel to the child of a supposedly dead queen. His proposed use of Maniye’s inheritance gives her a reason to leave."
        ],
        [
          "meeting", "Stone Place", "A bargain remembered", 512, "my father", "Asmander recalls a promise",
          "An arrangement made here once gave a stranger an interest in Maniye’s capture. He tells her about it only much later."
        ],
        [
          "court", "Shining Halls", "An unwelcome return", 347, "Shining Halls", "approach to the fortress",
          "The stronghold climbs a steep hillside. The comparison with her own village measures how far Maniye has travelled from the Wolf."
        ],
        [
          "return", "Wolf camp", "Guards on land", 499, "river", "a gap in the watch",
          "Akrit has sentries in both human and wolf form. A small river offers a way past them."
        ],
        [
          "hill", "Hill of stones", "An older sanctuary", 547, "hill", "Hesprec calls a halt",
          "The priest insists on looking over the way up. The arrangement of the stones and the coiling path make this a very different sanctuary from the Tiger’s hillside."
        ],
      ],
      [
        "The recalled meeting lies beyond the opening map. The intermediate travels are omitted.", [323, 716],
        "Chapter 40 · Change from the Tiger stronghold to Akrit’s guarded camp.",
        "Chapter 44 · A separate journey brings the party to the hill."
      ]);
  route(
      0, "pursuit", "The hunt changes sides",
      "The person Akrit sends after his daughter eventually challenges him. Compare two uses of a trail and two kinds of concealment.",
      [
        [
          "orders", "Sacrifice pit", "A tracker commissioned", 97, "Akrit", "Broken Axe receives orders",
          "The chief demands the girl back alive. He gives his hunter much wider discretion over what happens to her companion."
        ],
        [
          "shelter", "Shining Halls", "A queen still living", 386, "queen", "Joalpey looks at her daughter",
          "Here is the evidence against the old story about what Broken Axe did. Joalpey, the intended victim, is very much alive."
        ],
        [
          "watch", "Wolf camp", "A sacrifice debated", 502, "Broken Axe", "the prisoner argues with the priest",
          "Maniye objects to treating Broken Axe as a traitor to be sacrificed. She now identifies him more closely with the Wolf than his accusers."
        ],
        [
          "water", "Hidden way", "A way out", 513, "after", "the river party sets out",
          "The party follows the river in uncertainty about the range of Wolf scouts and whether Tiger hunters have turned home."
        ],
        [
          "duel", "Hill of stones", "An open challenge", 574, "Broken Axe", "the surviving opponents",
          "Broken Axe counts the Wolves still in fighting condition and challenges the chief himself. This time he faces the man who issued the original order."
        ],
      ],
      [
        "Chapter 31 · Cut to the daughter’s encounter with the queen. Broken Axe need not be present.", null, [198, 847],
        "Chapters 44–46 · Switch to the confrontation at the hill."
      ]);
  route(
      1, "bear", "Loud Thunder and the coast",
      "Read the disaster through successive observers. A sign on the beach, a report to the Bear and an explanation from the Owl precede the counterattack.",
      [
        [
          "tide", "Seal beach", "At high water", 38, "Seal", "Sees More examines the beach",
          "Marks far up the disturbed shore suggest that an enormous boat came in on the tide. Sees More is still trying to understand what left them."
        ],
        [
          "guest", "Bear council", "A name recovered", 114, "Seal", "Two Heads Talking identifies the survivor",
          "Sees More has been able to tell them very little. That limitation matters when more distant people begin to interpret the disaster."
        ],
        [
          "children", "Seal beach", "Who cannot follow?", 204, "Seal", "the children at the water",
          "In danger the adults take their seal shapes and seek water. The children cannot yet make that change. The Owl later makes the separation the centre of an argument."
        ],
        [
          "plans", "White walls", "A village replaced", 347, "Plague", "the size of the camp",
          "The account places the strange walls around the site of a single Seal settlement. The speaker uses its small scale to argue for action."
        ],
        [
          "flight", "Bluff", "Driven to the edge", 428, "Plague", "the boat and the line of warriors",
          "A machine that sounds like an animal comes into view. At the edge of the bluff the enemy fighters shield those behind them."
        ],
        [
          "sea", "Seal beach", "An enemy afloat", 431, "Loud Thunder", "the view from the bluff",
          "The host celebrates as the enemy retreats to sea. The marker returns to the shore they contested. The observers remain above it."
        ],
      ],
      [
        "Chapter 10 · From Sees More’s experience to a report at the gathering.", "Chapter 19 · A separate visit to the shore.",
        [691, 748], [808, 747], [735, 831]
      ]);
  route(
      1, "river", "The rival seats",
      "The succession follows two seats of power and one clan. The landings and the audience aboard the barge matter as much as the throne rooms.",
      [
        [
          "capital", "Atahlan", "Tecumet’s position", 41, "Tecuman", "Asmander recalls the division",
          "He remembers the capital in Tecumet’s hands when he left for the north. The two claims have different territorial bases."
        ],
        [
          "prince", "Tsokawan", "The Estuary seat", 84, "Tsokawan", "a fortress with two functions",
          "The fortress defends the mouth of the river and keeps its quarrelling peoples within the River Lords’ power."
        ],
        [
          "cabin", "Barge", "A mobile court", 87, "Tecumet", "the audience under awnings",
          "Asmander’s father and his companions are led towards the stern to see Tecumet. The other claimant can travel with the trappings of rule."
        ],
        [
          "retreat", "Tsokawan", "A night departure", 279, "Asman", "the clan withdraws",
          "More of Tecumet’s supporters have arrived. Asman’s people leave in their boats as confidence in the prince recedes."
        ],
        [
          "home", "Jetties", "A warning in cloth", 339, ["Bluegreen", "father"], "the Bluegreen landing",
          "Funeral banners are flying at the docks. Asmander is mistaken about whose death the cloth announces."
        ],
        [
          "estate", "Bluegreen Reach", "The bargaining changes", 420, ["Bluegreen", "Asman"], "the firstborn’s demand",
          "Asmander argues that a seat beside the Kasra is the highest reward the clan could gain and asks his father to retire."
        ],
      ],
      [
        "Chapter 4 · These are simultaneous rival seats, not a journey between them.", [1182, 772], null,
        "Chapter 33 · New landing at the clan estate.", [1052, 858]
      ]);
  route(
      1, "pirate", "Venat comes home",
      "A man returning from exile looks at the seat he held, then offers a challenge in the name of a people living at the seaward edge of the kingdom.",
      [
        [
          "water", "Lake channels", "An eastern horizon", 66, "islands", "Venat remembers the sea",
          "The Dragon islands stand at the ocean side of the Estuary. A childhood memory of storms orients the traveller approaching home."
        ],
        [
          "house", "Shark Hilt", "A seat once his", 70, "Venat", "under the eaves",
          "Venat keeps to the shadows while looking at the man on his old throne. What might he have become if he had never left?"
        ],
        [
          "report", "Bluegreen Reach", "Approach to the house", 383, "Bluegreen", "the estate and the fields",
          "The view across the fields includes the big house and the vessels gathered near it. The girl claimant’s barge dominates the jetties."
        ],
        [
          "claim", "Jetties", "A voice for Dragon", 385, "Venat", "the challenge at the estate",
          "Venat calls out on behalf of the Dragon. The landing identifies the household being challenged. His exact vantage point on the estate is uncertain."
        ],
        [
          "old", "Bluegreen Reach", "A father’s charge", 395, "Asman", "confrontation with old Asman",
          "The elder Asman says that only the ruler’s word saved the pirate from execution. The next exchange turns on Venat’s influence over his son."
        ],
      ],
      [[1319, 822], "Chapter 38 · A shift from the islands to the estate after the contest with Asmander.", null, null]);
  route(
      1, "fog", "The return to Horse country",
      "The Horse hosts of the opening now need help. The approach ends in retreat with a companion who cannot change back.",
      [
        [
          "south", "Tsokawan", "Looking back", 451, "Fords", "the return journey",
          "As she talks with Shyri, Maniye remembers her feelings before they came to Tsokawan. The question now is whom she hopes to meet on her way back."
        ],
        [
          "herd", "Loose horses", "Herds without protection", 452, "Fords", "discussion of possible raiders",
          "The herd is difficult to explain as the result of a raid. Other peoples cannot ride the animals with the skill of Horse."
        ],
        [
          "crow", "The mist", "A scout’s report", 453, "Fords", "Feeds on Rags stammers",
          "White fog stands among the buildings of Where the Fords Meet. The scout struggles even to put it into words."
        ],
        [
          "loss", "Where the Fords Meet", "Something to see", 454, "Fords", "Maniye insists on going closer",
          "Kalameshli agrees with her. As the party draws closer it sees more animals, one so distressed that it attacks them."
        ],
        [
          "flight", "Safe grass", "Carried away", 457, "Sathewe", "retreat with the Coyote",
          "Maniye carries Sathewe in her jaws until the whole warband is clear. When Maniye returns to human shape the Coyote does not follow."
        ],
      ],
      ["Chapter 44 · The telling leaves a remembered city for the approach to the Fords.", [954, 97], [1022, 123], [1115, 158]]);
}
// Lower registers compare the openings to later decisions. Gold connects
// public declarations and teal the people who must act on them.
function boards(sheet) {
  const {citation} = register(sheet);
  const {spec} = sheet.geography;
  const south = sheet.id === basinId + "-farewells";
  const ratio = south ? .665 : .75;
  const y = n => round((south ? 60 : 51) + n * (ratio - .04));
  const xy = ([a, b]) => [a, y(b)];
  for (const m of spec) {
    if (m.at) m.at = xy(m.at);
    if (m.box) m.box = [...xy(m.box), m.box[2], round(m.box[3] * ratio)];
    if (m.points) m.points = m.points.map(xy);
    if (m.path) m.path = m.path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => a + " " + y(+b));
    if (m.via) m.via = m.via.map(xy);
    if (m.size) m.size = round(m.size * (south ? .72 : .79));
  }
  sheet.geography.cartouche = [210, 99];
  sheet.geography.subtitle = south ? "Two ceremonies" : "The glade and the Plains";
  const row = (i, top, tint, rows) => {
    for (const [j, [id, title, page, keyword, scene, note, join, relation]] of rows.entries()) {
      const books = [sheet.books[i].title];
      const claim = citation(i, page, keyword, scene, note);
      spec.push({
        mark: "card",
        id,
        name: title,
        title,
        box: [77 + j * 330, top, 253, 54],
        shape: "round",
        size: 23,
        tint,
        weight: 2,
        books,
        ...claim
      });
      if (j) {
        const from = rows[j - 1][0], prev = spec.find(m => m.id === from);
        spec.push({
          mark: "link",
          id: from + "-" + id,
          from,
          to: id,
          arrow: "end",
          weight: 3,
          tint,
          books,
          name: join,
          locator: prev.locator + " · " + claim.locator,
          note: relation,
          refs: distinct([...prev.refs, ...claim.refs])
        });
      }
    }
  };
  const label = (x, y, text, tint = "ink", size = 21) => spec.push({mark: "text", at: [x, y], text, tint, size, style: "caption"});
  const rule = (y, tint) => spec.push({mark: "rule", points: [[58, y], [1342, y]], weight: 2, tint});
  if (south) {
    sheet.note += " Compare two later receptions below. Follow gold for a public voice and teal for personal contact.";
    rule(637, "gold");
    label(700, 666, "In public  ·  Who can speak for a ruler?", "gold", 24);
    row(0, 684, "gold", [
      [
        "charge", "Esumit’s charge", 0, "", "the ceremonial words before the palace",
        "Atahlan has heard very little from the east. Tecumet makes herself visible in the robes and mask of office, and Esumit voices the reassurance. What the people see and what they hear come from two women performing a single public act."
      ],
      [
        "matsur", "Matsur’s welcome", 93, "brother", "the ceremony at Tsokawan",
        "The former rival has his own speaker. Matsur rehearses the various capacities in which Asman is welcome, including consort and emissary. The prince and his friend exchange their impatient reactions while formal language binds their two households together.",
        "One office, two ceremonies",
        "A priest at the Estuary court now does for Tecuman what a priestess at the capital did for his sister. The welcome extends the authority of the Kasra even while the prince sits on a throne of his own."
      ],
      [
        "petition", "A petition", 117, "Esumit", "Hesprec at the Kasra’s audience",
        "Hesprec appears beside the chief priestess, but the usual relationship of petitioner to intermediary will not do. The visitor has brought a question on which Esumit and the ruler may need persuading separately. The Pale Shadow ambassador is waiting for a hearing.",
        "From envoy to petitioner",
        "At Tsokawan Asman’s titles place him safely inside the ceremonial welcome. Hesprec comes to the River court with someone whose entitlement to be heard the chief priestess will question."
      ],
      [
        "question", "What comes next?", 192, "Esumit", "a question to Maniye",
        "Maniye hears the Kasra’s question through Esumit. She will seek the gathering to the north and look for her warband. Esumit sees nothing surprising in that answer. The young woman who gives it is far less sure of herself.",
        "A voice for two purposes",
        "Esumit has opinions of her own when Hesprec asks for an audience. Here she frames a question as the ruler’s. The mask moves, but the priestess must still make the response intelligible to the Champion."
      ],
    ]);
    label(700, 783, "In private  ·  Who recognises the woman?", "teal", 24);
    row(0, 801, "teal", [
      [
        "chin", "A lifted chin", 10, "Tecumet", "the private parting",
        "Asman has knelt to the woman in the cabin. A knuckle beneath his chin brings his eyes up to hers. Both know the language of a court appearance. In the time available before the vessel leaves they can choose another way of saying farewell."
      ],
      [
        "jaws", "A sister’s grief", 193, "Tecumet", "the news from the balcony",
        "The news of Tecuman’s death overcomes his sister’s self-control. Asman remembers what it felt like when she changed shape and her jaws closed on him. He can understand the action because he has just lost someone dear to him too.",
        "Two touches",
        "The earlier gesture lets the consort look up. Now physical contact carries the force of the grief that drives Tecumet into another shape. Only Asman’s account tells us how he understands both encounters."
      ],
      [
        "regalia", "The robes come off", 283, "Esumit", "the delegation at the Plains camp",
        "Tecumet leads her force wearing the fierce face of war, with armour beneath her clothing. Esumit helps her out of the heavy regalia. To Asman the unadorned face now shows how much sleep the effort of mustering an army has cost her.",
        "Behind the appearance",
        "After the recollection of a moment when grief overcame her, the ruler can again appear before the army in the face her office requires. Her priestess helps Asman see what that appearance conceals."
      ],
      [
        "fire", "After the fire", 387, "Tecumet", "the reunion among the servants",
        "Venat holds Asman back when he tries to charge towards the flames. The woman he feared lost is there among her servants, coughing and stained with soot. For once the people around her form the screen that robes and mask usually supply.",
        "Another reunion",
        "At the first meeting the priestess can remove ceremonial layers. In the emergency the servants themselves screen the sovereign. Asman recognises and embraces the same person in circumstances no court ceremony could prepare him for."
      ],
    ]);
    rule(879, "teal");
    label(207, 912, "Atahlan", "ink", 19);
    label(536, 912, "Tsokawan and its news", "ink", 19);
    label(867, 912, "A gathering of armies", "ink", 19);
    label(1196, 912, "The war on the Plains", "ink", 19);
  } else {
    sheet.note += " Read the two lower lines for the name Maniye accepts and what happens when she goes back to Horse.";
    rule(734, "gold");
    label(700, 762, "A name she can keep", "gold", 23);
    row(0, 776, "gold", [
      [
        "chief", "A title imposed", 0, "", "Akrit’s interruption",
        "The hunt gives the quarry a title in advance. Akrit will not let him set another name beside it."
      ],
      [
        "choice", "Many Tracks", 217, "after", "the hunter name",
        "Maniye has time to try her hunter name on for herself. She likes the fit despite her feelings towards its source.",
        "Two recipients", "The man in the clearing has no say. The girl can form a judgement about what others call her."
      ],
      [
        "family", "Joalpey", 386, "queen", "the queen’s secret name",
        "Her mother has a second name too, Strength Under Moonlight. This is the living queen whose death Akrit has counted on.",
        "Another double name", "A hunter name and a secret name tell different things about how a person may be known."
      ],
      [
        "claim", "No daughter of his", 592, "my father", "Maniye’s self-correction",
        "She catches herself calling Akrit her father. Her correction removes a claim he had taken for granted.",
        "Kinship reconsidered",
        "The queen can reject her daughter and remain her mother. The authority the chief exercised at home cannot make him her father."
      ],
    ]);
    label(700, 855, "What awaits a guest of Horse?", "teal", 22);
    row(1, 868, "teal", [
      [
        "escort", "The escort", 22, "Fords", "the messenger on the Sand Pearl route",
        "One horse among predators is an extraordinary escort party. The guest’s obligation explains what holds the group together."
      ],
      [
        "absence", "Loose horses", 452, "Fords", "the return to Horse territory",
        "A herd where it should be difficult to steal one invites an uneasy debate about raiders.", "A later journey",
        "The same country that could provide transport to the Wolves now presents them with horses whose protectors are missing."
      ],
      [
        "report", "White mist", 453, "Fords", "a scout reports",
        "Feeds on Rags struggles to describe what now stands among the buildings at the Fords.", "An inadequate explanation",
        "The report from the settlement adds a danger that ordinary raiding cannot explain."
      ],
      [
        "still", "Still a coyote", 457, "Sathewe", "Maniye puts Sathewe down",
        "Once out of danger Maniye returns to human form. Sathewe remains a coyote while the others wait.", "The cost of looking",
        "The scout’s report prompts an approach to the Fords. The flight that follows brings a friend back alive while leaving her companions unable to reach the girl."
      ],
    ]);
  }
}
// Keep the opening microchronologies intact. Later stretches compress long
// intervals and have their own chapter labels. Each route has a second,
// close-reading question at every new stop.
function chronicle(sheet) {
  const {citation} = register(sheet);
  const g = sheet.geography, finaleOnly = sheet.id === basinId + "-timeline";
  const old = g.events, byId = Object.fromEntries(old.map(e => [e.id, e]));
  g.events = [];
  g.eras = [];
  g.scale.segments = [];
  g.axis.ticks = [];
  g.scale.breakGap = 14;
  g.annotations = [];
  const series = (i, id, label, dates, rows, story, question, weight) => {
    const book = sheet.books[i], t0 = g.events.length;
    const visits = [];
    for (const row of rows) {
      let e;
      if (typeof row === "string")
        e = byId[row];
      else {
        const [key, track, name, page, keyword, where, note, prompt] = row;
        const evidence = citation(i, page, keyword, where, note);
        e = {id: key, name, track, kind: "milestone", books: [book.title], date: where, narrativeRole: "main", ...evidence};
        byId[key] = e;
        visits.push({
          id: id + "/" + key,
          place: name,
          label: where,
          locator: e.locator,
          note: prompt,
          refs: e.refs.map(r => indexOf(book.sources, sheet.sources[r]))
        });
      }
      g.events.push({
        ...e,
        t: g.events.length + .5,
        readingOrder: g.events.length + 1,
        era: id,
        segment: id,
        major: rows.length < 10 ||
            ["man", "decree", "return", "beast", "climb", "fall", "veil", "down", "visit", "grass", "prince"].includes(e.id)
      });
    }
    const t1 = g.events.length;
    g.scale.segments.push({id, t0, t1, mode: "linear", weight: weight || rows.length, breakAfter: true});
    g.eras.push({id, segment: id, t0, t1, label, dates});
    const centre = g.events[t0 + Math.floor(rows.length / 2)];
    g.axis.ticks.push({t: (t0 + t1) / 2, label: centre.name, major: true, segment: id});
    if (visits.length)
      book.routes.push(
          {name: story, note: question, stops: visits.map(v => v.place), visits, refs: distinct(visits.flatMap(v => v.refs))});
  };
  const connect = (a, b, label, note) => {
    const start = byId[a], end = byId[b];
    g.links.push({
      from: a,
      to: b,
      label,
      shortLabel: label,
      kind: "causal",
      note,
      locator: start.locator + " · " + end.locator,
      books: start.books,
      refs: distinct([...start.refs, ...end.refs])
    });
  };
  const openingIds = i => old.filter(e => e.books[0] === sheet.books[i].title).map(e => e.id);
  if (finaleOnly) {
    g.calendar = "A war in reports · Reading order";
    sheet.note =
        "Who can say that a city has fallen? Begin with the prologue and the two journeys away from Atahlan. Follow reports to the lake, the air and the Godsland before returning to Horse country.";
    g.chronology.travel =
        "The barge and the riders diverge in chapter one. By chapter seven Umethret is a recruiting station. The scouts use the road past Chumatla. The later aerial attack and the journey into the Godsland occupy separate planes.";
    g.chronology.basis =
        "The prologue locates a camp. Venat doubts the news on the river and Hesprec questions her first impression of the city. The last chapter returns to Horse territory with a survivor who remembers the place.";
    series(0, "tale", "The tale", "Prologue", openingIds(0).slice(0, 3), null, null, 6);
    series(0, "barge", "Atahlan", "Ch. 1", openingIds(0).slice(3, 11));
    series(0, "ride", "The brink", "Ch. 1", openingIds(0).slice(11));
    series(
        0, "palace", "Two claims", "Ch. 2–9",
        [
          [
            "hooks", "motion", "Iron hooks", 20, "father", "Maniye asks for the Wolf’s blessing",
            "Having felt the Terror, Maniye goes to the Wolf priest of her own accord. From the north Kalameshli has carried the hooks for just such a moment. The danger to her souls changes what she is prepared to endure.",
            "Who has been waiting for this day? Compare the priest’s long preparation with the experience that finally brings his daughter to him."
          ],
          [
            "father", "sight", "Pride", 25, "Kalameshli", "the expression after the rite",
            "Instead of the look of disappointment she knows so well, Maniye finds pleasure in her father’s face. She can distinguish the priest’s satisfaction from the father’s pride without having to choose between them.",
            "What can Maniye now read in a face she has known since childhood? Keep that recognition in mind when another familiar face appears in the Godsland."
          ],
          [
            "invitation", "words", "A promise", 32, "Pale Shadow", "the earlier embassy recalled",
            "Galethea came to the Estuary promising Therumit and other Serpents the recovery of the Oldest Kingdom. The readers who have seen the silken veil from the brink now learn more of the invitation behind the journey.",
            "Who offered what to whom? Does a chance to return to an old capital carry any guarantee about the government of the city?"
          ],
          [
            "argument", "doubt", "Dog divided", 44, "Grass Shadow", "the chief and the war party",
            "Grass Shadow wants action. His chief urges caution, and a Boar asks what would follow the destruction of the enemy scouts. A plan for the first skirmish leaves the fate of the Plains unsettled.",
            "Listen for the difference between opposing a fight and asking about the move after it. Which objection could a successful skirmish answer?"
          ],
          [
            "silk", "sight", "Frayed silk", 49, "Therumit", "inside the palace compound",
            "Inside the palace Hesprec tries to reconstruct the long history of occupation from what she sees. The silken material that looked like mist from a distance now carries signs of age and neglect.",
            "Read back to the uncertainty at the rim. How much of the intervening history belongs to the visible condition of the palace, and how much to stories about past guests?"
          ],
          [
            "conditions", "words", "The gates", 56, "Therumit", "the written exchange",
            "Therumit imagines those with the sense to seek refuge at their gates yielding to Serpent direction. For Hesprec the proposed defence of the world comes uncomfortably close to a plan for ruling its survivors.",
            "Why write the argument down in front of hosts? Watch for the space between the words Hesprec records and the judgement she leaves unexpressed."
          ],
          [
            "rally", "motion", "A joint run", 62, "Grass Shadow", "the charge across flattened grass",
            "The rushing Boar are followed by Grass Shadow’s Dogs. Maniye’s own band joins in without waiting for her command. Longstanding enmities on the Plains briefly yield to a common aim.",
            "Which people need an order to take the field? Compare the speed of this response with the slow debate that brought the hunters together."
          ],
          [
            "retreat", "words", "Get clear", 67, "Grass Shadow", "Maniye’s warning",
            "With the Plague People all around them and little support left to the Dogs, Maniye resists the Terror long enough to tell her allies to get away. The ability to speak in the middle of it is itself an achievement.",
            "Put the unheard order to join battle beside the difficulty of giving an audible order to retreat. What must the speaker control before she can warn anyone else?"
          ],
          [
            "souls", "doubt", "A lesson?", 70, "Galethea", "what the queen did not ask",
            "Galethea appeals to the example of the Serpent teaching the people of the River. She presses Hesprec on whether the same principle might extend to souls. Hospitality at the palace now has a different explanation.",
            "Which of the Serpent’s older gifts make Galethea think her request might be possible? Locate the moment when the visitor starts to negotiate with her host."
          ],
          [
            "recruits", "motion", "Umethret", 74, "Umethret", "the village on the north bank",
            "The village named on the barge has become a place for gathering soldiers. Asman gives orders to its clan head while retaining a much smaller party for the work of approaching the enemy.",
            "The plan for Umethret at the rail can now be checked against what happens there. Which part of raising the army can the advance party leave to somebody else?"
          ],
          [
            "divide", "doubt", "The split", 82, "Therumit", "Hesprec’s choice",
            "Hesprec will leave and take a representative of the Pale Shadow with her. Therumit still imagines the old kingdom remaining safe if the world beyond is lost. The dispute between the two priestesses turns physical.",
            "How does the geography of the basin support Therumit’s argument? What is Hesprec prepared to give up by treating the danger to other peoples as her own?"
          ],
          [
            "reception", "words", "Old friends", 93, "Tsokawan", "Matsur at the Estuary court",
            "Tecuman’s formal welcome for his sister’s husband and envoy is lengthy enough to make both young men restless. The ceremony makes the reconciliation of two former claimants a matter of public record.",
            "At Atahlan, one person gives voice to another. At Tsokawan, whose voice now carries the words of welcome, and who can bring the performance to an end?"
          ],
        ],
        "Promises and their cost",
        "Trace how claims of service to one’s people turn into decisions about whom to leave, whom to receive and when to run.");
    byId.invitation.narrativeRole = "flashback";
    series(
        0, "lake", "The lake", "Ch. 11–18",
        [
          [
            "strangers", "motion", "Displaced", 116, "Esumit", "food and shelter",
            "Esumit and the other priests find provisions for refugees despite the pressure on supplies. Advice to turn them away has failed to convince the Serpent. A second kind of stranger is about to test this policy.",
            "Who bears the cost of receiving the fugitives? Hold the priesthood’s position here beside the suspicion expressed at the ensuing audience."
          ],
          [
            "envoy", "doubt", "A spy?", 119, "Esumit", "the ambassador questioned",
            "The priestess points to the convenient timing of Galethea’s arrival. The accusation is a possibility raised by Esumit, and the Kasra’s request to see the ambassador supplies no answer to it yet.",
            "Which is easier to assess, a visitor’s appearance or the timing of her offer? Why might the priestess who shelters refugees doubt this particular guest?"
          ],
          [
            "wryneck", "sight", "Too early", 123, "Tecuman", "the inspection cut short",
            "Asman sees a Heron where he expected a Crow. The scouts cannot have completed a journey to Where the Fords Meet in the time available. The hour of their appearance itself carries information.",
            "Which observation makes the route to the Horse stronghold impossible? Follow the inference before reading what the scout actually says."
          ],
          [
            "road", "words", "Two days", 124, "Chumatla", "the road north",
            "The Wryneck places the enemy within two days of the trading town on the lake. Chumatla is close enough that an enemy reaching it could see the crown of the fortress at Tsokawan.",
            "Distinguish an estimate of how quickly the enemy can reach Chumatla from a report of occupation. What does the line of sight beyond it put at risk?"
          ],
          [
            "serpent", "words", "The remedy", 139, "Maniye", "Hesprec’s instructions",
            "In captivity Maniye listens to Hesprec and imagines the body of the Serpent running beneath the ground. When the voice tells her the wound has gone she searches for the pain, expecting it to return.",
            "Is Maniye being asked to see something outside the prison or to picture something beneath her? What change can she check for herself?"
          ],
          [
            "empty", "sight", "Empty huts", 144, "Chumatla", "the approach to the lake",
            "The people have fled to the protection of the fortress. The enemy finds huts and floating walkways apparently deserted. The view from the bank conceals how many fighters are already close by.",
            "Contrast this deserted-looking town with the Oldest Kingdom. Why might a completely accurate report of vacant dwellings still be a disastrous guide to action?"
          ],
          [
            "signal", "motion", "The ambush", 148, "Tsokawan", "fighters break the surface",
            "The lake fills with ridged backs, crests and shells. Toads leap out onto the wooden walks and turn into fighters. The water and the footways serve different bodies in successive moments of the same attack.",
            "Which fighters can move through the lake, and which bodies are needed on the boards? Track what the change of shape buys them in the few steps between."
          ],
          [
            "sky", "words", "A warning", 151, "Tsokawan", "the next report",
            "Almost as soon as news can go upriver, Wryneck descend on Tsokawan with another sighting. The object coming through the air resembles a fortress. The defenders have just fought a very different battle on the water.",
            "How does a victory message age while it travels? Compare the time needed to pass word upriver with the speed of the next threat."
          ],
          [
            "knife", "motion", "A narrow cut", 159, "Maniye", "a blade reaches the captive",
            "The slit in the enclosure could never let Maniye through. The knife that made it passes easily and falls at her feet. A glance tells the captive how to make use of it.",
            "Attend to the size of the cut. At what point can an observer tell the difference between trying to make an exit and giving someone the means to make one?"
          ],
          [
            "seeds", "sight", "Seeds", 170, "Tecuman", "watching from a balcony",
            "The prince is still speculating about the construction of the hovering ship when his attention catches on something falling from it. The word he uses gives Asman very little time to recognise a weapon.",
            "Read the prince’s description before the result on the next page. Which part of his comparison can Asman understand only after the objects land?"
          ],
          [
            "loss", "motion", "The fall", 171, "Tecuman", "the wall fails",
            "The stone gives way while Asman reaches towards Tecuman. A prince in the very centre of the Estuary defences falls beyond help. Later, the response of his sister confirms what his friend has lost.",
            "How does a fortress built to hold the Estuary become a source of danger? Compare the weakness here with the surprise made possible by floating walkways."
          ],
          [
            "victory", "words", "Only victory", 191, "Chumatla", "the story upriver",
            "Maniye has heard several versions of the lake fight from participants. At the audience, the victory credited to the prince stands. No one supplies the next episode at the fortress to complete the public account.",
            "Consider what a listener would learn from the ceremony alone. What part of the prince’s story does silence leave untouched, even for those who know the outcome?"
          ],
          [
            "grief", "doubt", "The jaws", 193, "Tecumet", "the news of her brother recalled",
            "Asman remembers the moment Tecumet heard of her brother’s death. The change came at once. The jaws that closed on him expressed a grief he understood from his own response to the loss.",
            "Place the public story next to this private reaction. How does Asman’s knowledge of the two siblings alter his reading of the physical danger to himself?"
          ],
        ],
        "Two messages from the Estuary",
        "The victory travels upriver. The disaster catches up with it in the telling. Follow the interval between what the court says and what Asman remembers.");
    series(
        0, "host", "The host", "Ch. 19–30",
        [
          [
            "camp-size", "sight", "A vast camp", 202, "camp", "Thunder reaches the gathering",
            "The Bear’s imagined camp of separate tribal contingents ready to march proves inadequate. The gathering is on a scale that leaves his experience of moving a warband a poor guide to what he sees.",
            "What would a camp ready to move at once look like to Thunder? Use the difference between that picture and the gathering to judge what he can ask of it."
          ],
          [
            "coyote", "doubt", "Still there?", 206, "Coyote", "Feeds watches the animal",
            "At times the familiar behaviour of the animal makes Feeds expect the girl to reappear at any instant. Her liveliness offers him a reason for hope even while her inability to change back endures.",
            "What counts as evidence of the girl’s persistence for her closest companion? Recall the prologue’s warning about the fate of those overtaken by Terror."
          ],
          [
            "company", "motion", "With Hesprec", 208, "Maniye", "travelling with the ambassador",
            "At times Hesprec rides on the shoulders of Maniye’s Champion. Galethea’s mount troubles Maniye, who cannot dismiss the possibility that it was once a person. The question haunts even a journey among allies.",
            "What does the reader know of the mount, and what is only Maniye’s fear? Compare the earlier loan from Horse in the dry lands."
          ],
          [
            "speech-camp", "words", "More spears", 216, "Tsokawan", "Asman addresses the Plains",
            "Asman invokes the Sun River Nation’s commitment of every soldier it can spare. He cannot promise that the enemy will simply fall dead at the sight of numbers. His willingness to recognise the difficulty earns a hearing.",
            "Where does the name of a fallen fortress enter this address? Listen for how the speaker avoids promising another easy victory."
          ],
          [
            "bar", "motion", "A smith’s bar", 244, "Kalameshli", "the crack in the stone",
            "Shyri’s climb brings a smith’s tools into play. Kalameshli selects a flattened bar, fitting it to the crack before they descend into a cramped space. The priest is useful here for a practical skill.",
            "Compare the iron at the beginning of the book with this selection from the tool roll. How does each object let Maniye approach a space otherwise closed to her?"
          ],
          [
            "feet", "sight", "Dust", 246, "Kalameshli", "the covered passage",
            "The priest points to footprints among the bones. Someone living has entered the fortress a different way and moved along the passage ahead of them. The dust preserves what the entrance did not show.",
            "Set these marks beside the tracks from the fire. Which details tell the followers anything about the identity of those who went before?"
          ],
          [
            "rat", "doubt", "Another god", 268, "Godsland", "the emergence in the Godsland",
            "What claws its way out of the earth is the Rat. Maniye had hoped for the Serpent. The appearance of a buried power answers the expectation of an arrival in precisely the wrong way.",
            "What kind of help is Maniye looking for? Separate the expectation that a god will appear from the assumption that it will be the god she wants."
          ],
          [
            "glamour", "sight", "The crowd", 281, "Galethea", "Kailovela watches the ambassador",
            "Under a weight of hostility Galethea uses her power to soften the attention of the gathering. Kailovela recognises when it happens. The effect of the message cannot be separated easily from the way the hearers receive it.",
            "What might the crowd fail to notice about its own change of feeling? Use Kailovela’s point of view to test the earlier suspicions at the River court."
          ],
          [
            "boats", "words", "Twenty boats", 284, "islands", "the delegation",
            "Venat doubts how long he will remain chief once he has left the islands. In the time available he has brought a score of boats to the fight. His earlier scepticism about what the Dragon would do now has an answer.",
            "Which title could Venat lose before the next sunrise? What has he already accomplished that the next chief cannot take away simply by assuming office?"
          ],
          [
            "rescue", "motion", "Bring her out", 309, "souls", "the wounded ambassador",
            "Galethea must survive if anyone else is to learn what passed between her and the enemy. Kailovela comes running to help. Preserving a life and preserving the possibility of understanding an encounter become the same task.",
            "Whose account is still missing? Compare the difficulty of getting the speaker to safety with the earlier effort of getting her a hearing."
          ],
          [
            "nopeace", "words", "No more talk", 317, "peace", "Kailovela hears the verdict",
            "The refusal of further negotiation reaches Kailovela as a sentence of catastrophe. The fighting to come will still involve people who have tried to understand the enemy through words.",
            "What can the survivors of an unsuccessful approach contribute to a defence? Keep the ambassador in view when the argument turns back to a surprise attack."
          ],
          [
            "strike", "doubt", "A first blow?", 323, "Venat", "the debate at the gathering",
            "Venat and Asman speak for a fight. Asman argues for mass and surprise. Two men who doubted what could be achieved by a summons alone now have to decide what the assembled forces are for.",
            "What does speed add to a force of many spears? Compare the proposal to the earlier experience of being taken by surprise at Tsokawan."
          ],
        ],
        "The gathering on the Plains",
        "Track attempts to communicate across lines of tribe, shape and allegiance before the coalition chooses how to fight.");
    series(
        0, "ritual", "Two fronts", "Ch. 30–35",
        [
          [
            "wake", "words", "Wake up", 336, "Galethea", "Hesprec’s urgent question",
            "Hesprec approaches Galethea as she wakes and asks how much strength she has left. The negotiation with the enemy is over, yet the Serpent still needs the help of someone who tried to undertake it.",
            "Return to the discussion of souls in the old kingdom. Which of the two is asking for something now?"
          ],
          [
            "bolt", "motion", "Last bolt", 350, "battle", "the death of Tchoche",
            "A Champion’s soul cannot keep Tchoche alive against sustained fire. The final bolt strikes his head. The chapter breaks here, immediately before the rhythm of a different collective effort takes over the narrative.",
            "What limit does Tchoche’s death put on a strategy of deploying stronger fighters? Listen for the change in sound across the chapter break."
          ],
          [
            "spectre", "sight", "A faint hand", 353, "Galethea", "a passenger in the Godsland",
            "The contact feels to Maniye like the afterimage of a handclasp. Even so she can pull her companion up behind her. The traveller whose possession of a soul has been in question can follow her here.",
            "Compare the faint touch with Hesprec riding on the Champion earlier. What does Maniye actually have to hold on to this time?"
          ],
          [
            "map", "words", "A dirt map", 357, "Esumit", "a plan for the Bear",
            "Esumit makes the battle legible to Thunder in a set of small drawings on the ground. He can now follow where the attackers have got to. The advantage of being able to see a camp works both ways.",
            "Who needs this drawing when so many fighters are close by? How much easier is it to read a small sketch than the gathering that once exceeded Thunder’s imagination?"
          ],
          [
            "wound", "motion", "From above", 359, "Esumit", "an attack on the ritual",
            "The priestess falls and attackers descend on Thunder. As he changes shape he thinks about what they could have seen from above, including the ritual. The ground on which she lay soon shows only blood.",
            "What does Thunder infer about the enemy’s view? Avoid treating the absence of a body as an answer about what has happened to Esumit."
          ],
          [
            "other", "doubt", "Sathewe?", 364, "Coyote", "recognition in the Godsland",
            "Maniye recognises the features of Sathewe and speaks the name. The girl is unsure the name belongs to her. The coyote meanwhile remains alive in Maniye’s lap in the human world.",
            "Compare the girl’s hesitation with the confidence of the person naming her. What becomes of the old assumption that finding the girl would mean losing the coyote?"
          ],
          [
            "glass", "sight", "Clear walls", 368, "ship", "the Hawk circles",
            "The transparent section lets the Hawk see people inside the flying ship. She realises what those people will be able to see below them. Another camp lies in the path of a weapon already used over a fortress.",
            "The people inside can look down. What can someone circling outside the same window learn that the people in the camp cannot?"
          ],
          [
            "taunts", "motion", "Higher", 371, "Coyote", "the Coyote leads",
            "The Coyote climbs on a stream of insults. Galethea follows, gaining substance as the ritual continues. The movement upwards belongs to the Godsland, in a break from the physical flight above the camp.",
            "Two parties now go upward in different senses. How does the route available to the newcomer depend on the guide and on people still in the other world?"
          ],
          [
            "signal-hawk", "words", "A gesture", 375, "ship", "another attempt at the clear walls",
            "Circling the window fails to convey the point. The Hawk changes back and crouches at the front of the craft. A gesture that seemed obvious to the person making it has failed to communicate urgency to another.",
            "Compare this failed signal with the gesture of the watchers in the desert. Which side of the misunderstanding does the reader occupy each time?"
          ],
          [
            "embrace", "sight", "Alive", 387, "Tecumet", "after the fire",
            "The coughing figure screened by servants has neither the mask nor the robes of the ruler. Asman takes her in his arms. The chance to see Tecumet again recalls the unexpected visitor aboard the barge.",
            "What were the two occasions on which the mask was absent? Compare the people who secured privacy in a cabin and the people who now screen her in a camp."
          ],
          [
            "wasp", "motion", "New wings", 394, "Wasp", "a first awkward flight",
            "Maniye watches a human-sized wasp free itself from clothing and metal. The newly acquired shape is hard to control. A power the defenders take for granted initially puts its new possessors at a disadvantage.",
            "What piece of the old body’s equipment becomes an obstacle to the new one? Decide how long such an advantage could last."
          ],
          [
            "opened", "words", "A way open", 395, "souls", "the explanation to Shyri",
            "Shyri hears that the way to the strangers’ gods has been opened. To her this sounds like the worst possible news. The staggering of the newly transformed fighters explains only the immediate military advantage.",
            "Why might returning a power to an enemy look catastrophic to an ally? Read her objection before the account returns to the Horse homeland."
          ],
          [
            "back", "sight", "Horse land again", 403, "Plague", "Alladai at the transformed settlement",
            "Alladai is with Maniye as he sees the place his people called home. An unfamiliar maze covers the site. Those defending it have now had time to learn how their souls work and can fight in their new shapes.",
            "Return to the prologue’s account of the camp. Who can now recognise the site from personal knowledge, and what has changed since the first unsteady flight?"
          ],
          [
            "future", "doubt", "A future?", 407, "souls", "the closing discussion of souls",
            "The possibility of sharing a way of life opens a prospect of hope. Talk of wanting one of the other people’s souls leaves Thunder uneasy. Victory has not settled who might want to change next.",
            "Set this exchange against Galethea’s earlier question of whether a people can learn to have souls. Which direction might the next exchange take?"
          ],
        ],
        "A battle across worlds",
        "Move between the ritual, the attack in the air and the bodies on the ground. Each strand changes what the other fighters can do.");
    connect(
        "wryneck", "road", "Too soon",
        "The timing of the scouts’ return makes their report urgent. They have met a threat well short of the intended destination.");
    connect(
        "seeds", "loss", "Impact",
        "The falling weapons set the stone breaking beneath Tecuman. Asman is close enough to reach out but cannot save him.");
    connect(
        "rally", "retreat", "Outflanked",
        "Maniye joins the charge with Grass Shadow. The collapse of support around the Dogs prompts a warning to get clear.");
    connect(
        "opened", "back", "Practice",
        "Opening the way makes new shapes available. By the return to Horse territory their users have had time to master them.");
  } else {
    sheet.note =
        "Who has the right to name someone else? From a chief’s interruption to a Champion’s challenge, trace the people who answer back. In the second volume follow the two claimants, the Bear’s warnings and a return to Horse country.";
    g.calendar = "Two volumes · Reading order";
    g.chronology.basis =
        "Read the hunt and the raid closely, then follow the changes of authority each anticipates. The second book inserts an earlier river passage into the approach through the grass.";
    g.chronology.travel =
        "The Tiger court and the hill of stones interrupt the northern pursuit. After the rock, Maniye returns to the Fords. Later the same route home brings the warband within reach of an unexpected enemy.";
    byId.boy.track = "danger";
    series(0, "forest", "The hunt", "I · 1", openingIds(0));
    series(
        0, "flight", "The claim", "I · 1–28",
        [
          [
            "window", "ground", "Smoke-hole", 0, "", "Maniye in the longhouse",
            "The widened opening gives Maniye a view of her father’s returning party. Neither a girl nor a wolf should be able to negotiate the near-vertical drop outside. She has a reason to want him to believe it.",
            "Which part of the building matters to someone watching the hunt return, and which part would matter to someone trying to get out?"
          ],
          [
            "pit", "danger", "The captive", 23, "Kalameshli", "Kalameshli inspects the captive",
            "The Wolf priest finds the prospect of offering up a follower of the Snake entirely appropriate. What he has overlooked gives Maniye a distinct reason to hope that the killing might prove difficult.",
            "Why might treating a prisoner as a helpless old man be a dangerous mistake here? Recall what the hunters already know about bodies that can change."
          ],
          [
            "iron", "words", "The forge", 29, "iron", "a history of hard iron",
            "In the heat of his forge the priest recalls what was learned over generations about iron in red stone and how to harden it. His authority rests on inherited knowledge as well as the ability to read signs.",
            "Whose grandfather figures in the history of the iron? Keep the priest’s account separate from the history of Akrit’s longhouse."
          ],
          [
            "claws", "shape", "A climber", 36, "mother", "a view by moonlight",
            "The great cross of the village stands out to the tiger’s eyes. A shape small enough to cling to wattle and able to use claws gives the girl access to ground where the wolf would fall.",
            "Return to the drop outside the smoke-hole. Which assumption about descent from a Wolf household has allowed Maniye to keep this route to herself?"
          ],
          [
            "stranger", "words", "Hesprec", 55, "mound", "the name she remembers",
            "The foreign name of the man in the pit stays with Maniye while she tries to keep out of sight the following day. She plans another visit once the light has gone.",
            "The opening let the chief deny a captive his name. What difference does it make to Maniye that she has heard and can remember this prisoner’s name?"
          ],
          [
            "dead", "danger", "A dead queen?", 79, "queen", "what Akrit expects",
            "Having just tried to become wholly Wolf, Maniye hears that her mother’s standing among the Tiger is essential to the chief. He expects them to submit to her as the dead queen’s child, and through her to him.",
            "What information must the Tiger possess for Akrit’s plan to succeed? Test both his picture of the queen and his expectation about the daughter’s future allegiance."
          ],
          [
            "tracks", "ground", "Rain tracks", 95, "Kalameshli", "the priest finds a trail",
            "The offering is gone. The tracks beyond the pit have filled with rainwater without quite disappearing. The priest points them out to the chief, an accomplished hunter who might have missed them.",
            "Who reads the ground this time? Compare that division of labour to the chief’s confidence in reading his hunters’ movements from their voices."
          ],
          [
            "order", "words", "Bring her back", 97, "Akrit", "Broken Axe commissioned",
            "Akrit asks for the girl alive and leaves the fate of her fellow fugitive to Broken Axe. The unequal terms of the order will look different once Maniye learns more about his conduct towards her mother.",
            "Which of these two lives does the order protect? Does the chief’s choice of hunter guarantee the outcome he wants?"
          ],
          [
            "hunter", "words", "Many Tracks", 217, "after", "a name accepted",
            "Left to consider her hunter name, Maniye discovers how well Many Tracks suits her. A title given by somebody else can acquire its force from the response of the person who has to wear it.",
            "What makes this scene different from the insistence on Running Deer? Look for the point at which the recipient of a name gets time to think about it."
          ],
          [
            "stories", "words", "Your turn", 255, "Loud Thunder", "an evening with the Bear",
            "After telling his own story Loud Thunder invites Maniye to supply one. The prospect alarms her. The exchange at his hearth asks something different of a guest than a declaration of who her people are.",
            "Why might an invitation to tell a story be harder to accept than hospitality? Notice who has already made the first contribution."
          ],
          [
            "west", "ground", "Shining Halls", 347, "Shining Halls", "the Tiger stronghold",
            "The hillside settlement that comes into view dwarfs the home of the Winter Runners. Its scale gives the claim made for the daughter of its queen a new significance, even before Maniye meets that queen.",
            "What is Maniye using as a measure of the size and splendour of this place? What has she still to find out about who lives there?"
          ],
        ],
        "The hunt leaves the glade",
        "Follow another endangered captive and the girl who remembers his name. The chief’s opportunity for conquest becomes his reason to give chase.");
    series(
        0, "daughter", "The hill", "I · 29–47",
        [
          [
            "refusal", "words", "Only Wolf", 361, "queen", "what the queen sees",
            "The queen judges the girl before her as a Wolf. An ability to assume another shape carries little weight before a ruler who expects a soul to be cut away to prove where the girl belongs.",
            "Try to reconcile Akrit’s idea of a royal birthright with the proof demanded here. What would the daughter have to lose to claim it?"
          ],
          [
            "joalpey", "shape", "Joalpey", 386, "queen", "the queen faces her daughter",
            "A lapse into wolf shape has given Maniye reason to fear a reckoning. Joalpey finally looks straight at her. Whatever happens next, the old story of her death cannot stand.",
            "Trace the news back to the man said to have carried out the killing. How much of the old order can be true if the intended victim is ruling here?"
          ],
          [
            "strike", "danger", "A leap", 466, "mother", "a mother’s attack",
            "A hand aimed high misses its target when the mother changes shape in mid-leap. The tiger strikes from underneath, and the girl experiences her mother’s advantage in size and speed at close quarters.",
            "Keep the two bodies separate as both fighters move. At which moment does the target of the hand cease to be at throat height?"
          ],
          [
            "reply-chief", "words", "She lives", 475, "I am your", "Maniye answers Akrit",
            "The daughter can now tell Akrit that the queen lives, rules and will not accept her. The very rejection that has endangered Maniye gives her something with which to defeat his claim on the Tiger.",
            "Which part of this news concerns the existence of the queen? Which part concerns the prospect of her daughter ever succeeding her?"
          ],
          [
            "river-watch", "ground", "A gap", 499, "river", "the guarded camp",
            "Akrit has posted scouts in two shapes, yet a river winds into the camp without a sentry over it. What looks like drifting wood can pass an array of watchful eyes.",
            "Read the camp as a hunter might. What assumptions about the body of an intruder would make the stream look secure without a guard?"
          ],
          [
            "host", "words", "Alladai", 534, "I am your", "the Horse host speaks",
            "Alladai refuses to detain Many Tracks on somebody else’s demand. The person entitled to decide when a guest must leave turns out to be the guest herself.",
            "How does an obligation to a guest limit what a powerful host can do? Remember this when the second book takes the warband back into Horse hospitality."
          ],
          [
            "coils", "ground", "Coiled hill", 549, "hill", "from the stones at the top",
            "From above, the route around the hill resembles the coils of a serpent. At the head are the stones. The resemblance invites a question about the builders without settling their identity.",
            "What could someone at the top see about the path that would have been difficult to appreciate during the climb? Separate resemblance from a history of the site."
          ],
          [
            "challenge", "words", "A challenge", 574, "Broken Axe", "the surviving Wolves",
            "Broken Axe counts those still able to fight and calls Akrit out. The man who was to recover the girl for his chief now forces that chief to reckon with him first.",
            "Compare the audience for the challenge with the audience for the original pursuit order. Who is in a position to issue commands at each encounter?"
          ],
          [
            "grapple", "danger", "The falx", 583, "Akrit", "the struggle over the shaft",
            "Akrit changes shape during the grapple, leaving Broken Axe in possession of the weapon. For a moment the wolf has another means of attack and can turn towards his opponent’s legs.",
            "Track which fighter holds the shaft on either side of the Step. Does losing a weapon necessarily leave its previous owner defenceless?"
          ],
          [
            "father", "words", "No father", 592, "my father", "Maniye corrects herself",
            "The familiar designation comes to mind and Maniye rejects it. Akrit tried to make her his. She recognises that he has never been her father. The sequel’s recap (PT6) identifies Kalameshli in his place.",
            "Why must she correct even the language of her own thoughts? The genealogy distinguishes the household that raised her from the parentage the priest tried to conceal."
          ],
          [
            "champion", "shape", "Bear-dog", 602, "mother", "a meeting with the Bear’s Mother",
            "Maniye shows the bear-dog shape and looks the woman in the eye. The Mother gives a nod. By the close of the book the girl can present the shape that changes her standing in the north.",
            "Compare the two meetings with women who speak for a people. Why can a shape the Tiger queen would never have asked her to display matter here?"
          ],
        ],
        "Two claims overturned",
        "The mother lives. The man named as father has no right to the name. Follow the changes of shape and acts of resistance that separate one discovery from the next.");
    series(1, "raid", "The raid", "II · 1", openingIds(1));
    series(
        1, "river", "Two courts", "II · 2–24",
        [
          [
            "sand", "ground", "Sand Pearl", 22, "Fords", "escorting the messenger",
            "The Horse boats brought the party along the Sand Pearl. Now the company escorts a Horse man in his animal shape amid a group of predators. The promised return has a very particular appearance.",
            "Whose presence in this company would be hardest to explain to a stranger? Put the identity of the traveller beside the appearance of his escort."
          ],
          [
            "sees", "danger", "High tide", 38, "Seal", "marks at the beach",
            "Sees More finds marks high on the shore that suggest the arrival of a very large boat. The evidence disturbs him even before he can put together what has happened to the settlement.",
            "Which part of this discovery concerns the tide and which part the size of a vessel? Keep his uncertainty about the traces apart from what later observers will see."
          ],
          [
            "twins", "words", "Two Kasras", 41, "Tecuman", "a memory of the divided realm",
            "Asmander remembers the seats held by the twins when he left. Tecumet had the capital and Tecuman the fortress controlling the Estuary. The country can have only one ruler.",
            "Where would a subject have to go to petition each claimant? Does control of either place settle who can use the title?"
          ],
          [
            "pirate", "ground", "Shark Hilt", 70, "Venat", "under the eaves",
            "The old throne looks different to Venat on his return. For the exile it offers an image of the man he might have been had he never gone away.",
            "While the twins contend over a throne, who has come within reach of an old one? What does Venat see in the person who now occupies it?"
          ],
          [
            "charge", "words", "Rebellion", 89, "Tecumet", "the answer on the barge",
            "Esumit addresses the rival envoy with elaborate courtesy on Tecumet’s behalf. The reception honours the visitors as guests while characterising the prince’s conduct as rebellion against the throne.",
            "What does the ruler concede about the status of her guests? How does the choice of speaker help preserve her own claim to authority?"
          ],
          [
            "survivor", "words", "Sees More", 114, "Seal", "Two Heads Talking supplies a name",
            "The news of the Leatherbacks comes in fragments. Two Heads Talking can offer a name for the survivor when others can report little beyond an impression of disaster.",
            "Which detail has survived transmission from the coast? Recall how the hunter’s title at the beginning of the first volume displaced a man’s personal name."
          ],
          [
            "plea", "danger", "Ulsen’s plea", 136, "Tecuman", "a prince in flight",
            "Ulsen tells Tecuman that all the River has turned against him and that he can still survive with honour. The prince’s broken laugh shows how little comfort the proposed distinction brings.",
            "Who is making the claim about the River’s loyalties? Test the claim later against the actions of the men still willing to speak for the prince."
          ],
          [
            "bond", "words", "His blood", 158, "Akrit", "the priest and the daughter",
            "The words of possession remind Maniye of the dead chief, but she hears a different meaning in them now. Kalameshli is acknowledging blood. She immediately asks what has happened to the others.",
            "In whose mouth would this form of address once have marked a plan for conquest? What has changed for Maniye since she last heard it?"
          ],
          [
            "shrine", "ground", "A shrine", 197, "Kalameshli", "stones in a private chamber",
            "Alone with a fire the priest arranges stones into a wolf’s head. His office allows him no children and he wants a vision of how to save his daughter. Both desires accompany him into the makeshift sanctuary.",
            "Which of the actions in this room belongs to a priest? Which question he hopes to answer would never arise if he could live by the rule of his office?"
          ],
          [
            "children", "shape", "Left behind", 204, "Seal", "the adults enter the water",
            "In danger the adults take the shapes that should keep them safe. The children cannot yet make the same change, and going into the water will not save them.",
            "Consider the limits of treating a tribe as a group of people who can all change alike. Whose experience would be lost in such an account?"
          ],
          [
            "admit", "danger", "The dagger", 256, "Akrit", "the priest’s admission",
            "Kalameshli remembers just how far he has gone in denying that he sired Maniye. With a dagger in his hand he is unable to deny it to himself. Authority over the girl and her affection remain different things.",
            "What question about the household is finally settled from the father’s own perspective? What can his knowledge of their relationship never guarantee?"
          ],
        ],
        "Offices and obligations",
        "Watch for people who are entitled to speak, people who have lost the right to rule and people whose obligations run against the claims of office.");
    series(
        1, "coast", "Three fronts", "II · 27–44",
        [
          [
            "retire", "ground", "Night boats", 279, "Asman", "the Bluegreen withdrawal",
            "With more of Tecumet’s supporters slipping into Tsokawan, Asman and his people leave the fortress by night. Esumit has so far managed to prevent the drawing of knives.",
            "What has the priestess prevented and what is changing in the absence of open combat? Compare the loss of support to Ulsen’s earlier assertion."
          ],
          [
            "cloth", "danger", "Ochre cloth", 339, ["Bluegreen", "father"], "a landing at the family estate",
            "Funeral banners greet Asmander at the docks. The sight leads him to imagine that his father is dead. A glimpse of old Asman himself, injured and walking towards the jetty, dispels that assumption.",
            "What can the colours establish about the household? Which part of the story does the son supply for himself before he sees the bandaged hand?"
          ],
          [
            "walls", "words", "White walls", 347, "Plague", "the northern discussion",
            "One Seal settlement is the measure of the enemy’s encampment. A speaker stresses how little ground the pale walls cover even after describing a terror capable of severing people from themselves.",
            "Why might the physical size of this camp be an attractive measure of danger to those about to attack it? What does it leave out?"
          ],
          [
            "duel", "shape", "Talons", 360, "Champion", "the fight with Venat",
            "A change of form breaks the hold on Asmander. Wings drive the pirate down and the Champion strikes from the air. Their earlier argument about his father’s command has become a fight between old companions.",
            "Compare this escape from a grapple with Akrit’s change during the duel. How many different ways of attacking can one fighter bring to a single encounter?"
          ],
          [
            "explain", "words", "The Owl", 379, "Seal", "the missing children",
            "The Owl explains the separation of parents and children to the assembly. Something robbed the adults of the capacity to think of their young. The disaster cannot be explained simply as a flight to safety.",
            "What has the explanation added to the sight of the adults taking to the water? Which part depends on interpreting a state of mind?"
          ],
          [
            "pursuit", "ground", "Father’s men", 392, "father", "the flight with Tecumet",
            "Asmander spots his father’s men following and cannot trust them. Tecumet slows but he has every reason to keep moving. The people who might once have made an escort are a threat.",
            "Who could give an order to the men of the Bluegreen Reach? Which earlier encounter in the household makes the prospect of a formal escort dangerous?"
          ],
          [
            "offer", "words", "The right", 398, "throne", "the prince’s offer",
            "Tecuman invokes blood as the ground of his right and offers his sister both. Hesprec’s reply describes a host giving what need never have been demanded. A public claim has become a possible gift.",
            "Why answer an argument about the throne in the language of hospitality? Think back to the very different use of a guest’s status on the royal barge."
          ],
          [
            "price", "words", "Retire", 420, ["Bluegreen", "Asman"], "what the son asks",
            "Asmander turns his father’s pursuit of advancement into an argument for retirement. The Bluegreen firstborn will sit beside the Kasra. What higher honour can the old man still be working towards?",
            "Does the son reject the goal of the clan, or use the father’s own measure of success? Notice when the issue of who holds the family name becomes urgent."
          ],
          [
            "bluff", "ground", "The bluff", 431, "Loud Thunder", "the northern victory",
            "The enemy retreats to sea. Loud Thunder and his people can celebrate on the bluff above the water. The news from another part of the country will put limits on what the victory has secured.",
            "The first marks on this beach hinted at the presence of a vessel. What can the people on the bluff now say about the direction in which the enemy has gone?"
          ],
          [
            "mist", "danger", "Solid mist", 453, "Fords", "a report from Feeds on Rags",
            "The scout has trouble describing the white mass among the buildings at Where the Fords Meet. Even before Maniye looks for herself, the Horse settlement of the earlier visit has become unfamiliar.",
            "How does this report compare to the account of the northern settlement? Take care to distinguish two different camps even when the descriptions seem to echo one another."
          ],
          [
            "trapped", "shape", "Still Coyote", 457, "Sathewe", "the warband stops running",
            "Maniye carries Sathewe away from the Fords and changes back once clear. The others wait for the Coyote to follow. She whines and stares at them, still in animal shape.",
            "Both people in the first clearing returned to human form despite their injuries. What does the warband discover when it waits for the same familiar sequence to finish?"
          ],
        ],
        "From one settlement to another",
        "Follow the negotiations and the fighting to the last changed body. The retreat to sea and the return to the Plains end two very different encounters.");
    connect(
        "tracks", "order", "Pursuit",
        "The discovery of the fugitives’ tracks puts the chief in need of a hunter he trusts to bring the girl back.");
    connect(
        "dead", "reply-chief", "Refusal",
        "The proposal to rule through a dead queen’s daughter fails when the girl returns with news that the queen still rules.");
    connect(
        "sees", "survivor", "A report",
        "The visitor from the shore is identified when news of the disaster reaches the Bear’s gathering.");
    connect(
        "mist", "trapped", "A rescue",
        "The scout’s alarming account leads to an investigation and a flight that saves Sathewe’s life but leaves her unable to change back.");
    for (const id of ["twins", "iron"]) byId[id].narrativeRole = "flashback";
  }
  g.scale.segments.at(-1).breakAfter = false;
  for (const event of g.events) event.narrativeRole = byId[event.id].narrativeRole;
}
for (const build of [land, timeline, kin, steps, basin, openingOrder, consort, farewells]) {
  const sheet = build();
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) continue;
  if (sheet.geography.chart === "genealogy") extendedFamily(sheet);
  if (sheet.geography.chart === "land") expandMap(sheet);
  if (sheet.geography.chart === "timeline") chronicle(sheet);
  if (sheet.geography.chart === "diagram") boards(sheet);
  write(process.argv[2] || path.join("data", sheet.id), sheet);
}
