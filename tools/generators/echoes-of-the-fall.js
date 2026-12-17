// node tools/generators/echoes-of-the-fall.js [data/echoes-of-the-fall[-timeline|-kin|-steps]]
const path = require("node:path");
const fs = require("node:fs");
const {group, place, shape, line, smooth, box, ring, arc, ribbon, moon, times, arrow, round, offset, heightAt} = require("../kit/shapes");
const {tree, person, dog, horse, boat, bird, fire} = require("../kit/figures");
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
  const pack = [[-155, -16], [-119, -103], [-130, 62], [155, -75], [178, 10], [135, 99]];
  const bank = smooth([[52, 867], [133, 858], [189, 810], [254, 799], [383, 798], [446, 835], [496, 864], [550, 865]], 20);
  return group(
    [
      [71, 276, 117], [133, 368, 155], [464, 226, 98], [527, 307, 179], [471, 360, 112], [415, 323, 106], [58, 450, 84], [518, 429, 94],
      [110, 721, 107], [525, 707, 113], [488, 718, 82]
    ].map(([x, y, h], seed) => tree(x, y, {h, seed})),
    place(wolf, ...point(flank, 1, -30), {scale: .49, turn: 8}),
    place(stag, ...point(glade, 0, -12), {scale: 1.32}),
    pack.map(([x, y]) => place(wolf, ...point(glade, x, y), {scale: .6, flip: x > 0})),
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
    wait: [237, 216],
    flank: [304, 276],
    trees: [250, 331],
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
      "Akrit waits": stop(wait, 22, -15),
      "The flank": stop(flank, -42, -15),
      "Close trees": stop(trees, -8, -10),
      "Glade": stop(glade, 0, 29),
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
    {from: "Akrit waits", to: "The flank", via: [[256, 236], [286, 252]]},
    {from: "The flank", to: "Close trees", via: [[275, 283], [250, 310]]},
    {from: "Close trees", to: "Glade", via: [[261, 410], [298, 462]]},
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
      roads: [{kind: "track", points: [wait, [256, 236], flank, trees, [261, 410], glade], minZoom: 1}]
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
    ["ground", "Ground", "Where they stand", "#4e6740"],
    ["shape", "Shape", "Who Steps?", "#166269"],
    ["danger", "Danger", "Wound or bond", "#8f5025"],
    ["words", "Words", "Who answers?", "#852941"],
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

for (const build of [land, timeline, kin, steps]) {
  const sheet = build();
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id) write(process.argv[2] || path.join("data", sheet.id), sheet);
}
