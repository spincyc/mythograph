// node tools/generators/sorcerers-house.js [data/sorcerers-house[-letters|-genealogy]]
// Emits the four World-Native sheets of The Sorcerer’s House group:
//   sorcerers-house            elevation   Black House, cut open, with its garage and its window on Faerie
//   sorcerers-house-letters    board       the 44 letters around Bax’s central seal, and Letter 44 out of place
//   sorcerers-house-timeline   timeline    story chronology vs. print order across 47 canonical beats
//   sorcerers-house-genealogy  genealogy   the twins, the disguises and the estate
// The design is fixed by docs/briefs/memory.md#sorcerers-house. Rerunning the
// script writes the same bytes.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const TIMELINE_MANIFEST = require("../../research/manifests/sorcerers-house.json");
const { tree, bands, regions } = require("../kit/tree");
const { round } = require("../kit/shapes");

const title = "The Sorcerer’s House";
const companion = "sorcerers-house";
const author = "Gene Wolfe";
const category = "Fantasy";
const brief = "docs/briefs/memory.md#sorcerers-house";

// Page-locked proofs, the two publisher excerpts and one review, all registered
// in data/citations.json. Everything else is an honest print citation.
const REACTOR = "https://reactormag.com/excerpt-the-sorcerers-house-by-gene-wolfe/";
const MACMILLAN = "https://us.macmillan.com/books/9781429991773/thesorcerershouse/";
const DEED = "https://books.google.com/books?id=QXHEG4KIiyAC&pg=PA20&vq=deed";
const IRON_MIKE = "https://books.google.com/books?id=QXHEG4KIiyAC&pg=PA197&vq=Iron%20Mike";
const DUCHY_34_37 = "https://duchyofcumberbatch.wordpress.com/2015/06/22/the-sorcerers-house-letters-34-37/";
const DUCHY_41_44 = "https://duchyofcumberbatch.wordpress.com/2015/06/22/the-sorcerers-house-letters-41-44/";
const PW = "https://www.publishersweekly.com/9780765324580";
const print = (loc) => `Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), ${loc}`;

// The 44 letters: sender, recipient, title and one line each, from the letter
// index in research/chronology/order-late-reports.json. "out" is Bax writing,
// "in" is Bax reading, "x" is the disputed closing letter signed George.
const LETTERS = [
  [1, "out", "Shell", "Bax Writes to Shell", "Fresh out of prison, Bax writes from Room 12 of the Riverman Inn, on notebook paper, short of cash.", [0]],
  [2, "out", "George", "The Deed to Black House", "Doris Griffin sends Bax to Martha Murrey, who shows him his own name on the deed. Mr. Black deeded him the house.", [0, 1]],
  [3, "out", "Shell", "Repairs at Black House", "Bax tells Shell the news of his house and its repairs, and keeps looking for work.", [0]],
  [4, "out", "George", "Three Fish & a Ring", "The Triannulus, a device of three rings, has fallen into Bax’s hands. He tries it out for George.", [0]],
  [5, "out", "George", "Bax Frees a Fox", "In the attic Bax finds a fox in a cage, and frees her.", [0]],
  [6, "in", "Shell", "Shell Writes from Prison", "Shell answers, looking back on childhood and ahead to seeing Bax again.", [0]],
  [7, "out", "George", "Ieuan Attacks Bax", "Bax describes Winker and a dream. His account of Ieuan jumps back and forth in time.", [0]],
  [8, "out", "George", "Bax Meets Emlyn Again", "Mistaking Emlyn for Ieuan, Bax gets into a fight, then reports the reconciliation.", [0]],
  [9, "out", "George", "Emlyn Explains the Rings", "Emlyn explains the three rings, and names Ambrosius against Goldwurm.", [0]],
  [10, "out", "Shell", "Bax Seeks Legal Counsel", "Bax asks Shell where to find a lawyer for his new wealth.", [0]],
  [11, "out", "George", "Bax Meets Officer Finn", "Officer Kate Finn takes Bax home, where he finds more money in his mattress.", [0]],
  [12, "out", "George", "Doris & the Skotos Strip", "Bax engages Doris as his agent. Her employer has been looking for the owner of the Skotos Strip.", [0]],
  [13, "in", "Shell", "Shell Recommends Ramsey", "Shell has a lawyer to recommend, and a warning about Bax’s love life.", [0]],
  [14, "out", "George", "Hardaway & the Antique Car", "Hardaway explains how he came to act for Alexander Skotos. Bax learns the extent of the inheritance, car and all.", [0]],
  [15, "out", "Shell", "Bax Confides in Shell", "Bax confides in Shell about Winker and Doris.", [0]],
  [16, "in", "Millie", "Millie Writes to Bax", "Millie opens a private exchange with Bax, and warns him that George intends to confront him.", [0]],
  [17, "out", "Millie", "Quorn & the Tramp", "Bax has keys made, and finds unexpected occupants: Quorn, and a tramp.", [0]],
  [18, "out", "Millie", "Bax Takes On a Butler", "The tramp returns. Millie hears how Bax came to hire a butler.", [0]],
  [19, "in", "Orizia", "Madame Orizia’s Offer", "At Millie’s suggestion, Madame Orizia offers Bax her help with the house.", [0]],
  [20, "out", "George", "Winker Leads Bax Outside", "Winker leads Bax through the upstairs window into Faerie. Orizia suggests that they are dreaming.", [0]],
  [21, "out", "Shell", "Bax Queries Skotos’s Past", "Bax asks Shell to look into Alexander Skotos and Mary King.", [0]],
  [22, "out", "Millie", "Lupine & George’s Arrival", "Bax tells Millie of a talk with Emlyn about Lupine. George interrupts the reading of the will.", [0]],
  [23, "out", "George", "The Lakeshore Dinner", "Bax tells George the aftermath of his leaving the office, and begins the Lakeshore dinner.", [0]],
  [24, "in", "Shell", "Shell’s Report", "Shell passes on a fellow prisoner’s recollection of Iron Mike and Skotos.", [0, 2]],
  [25, "out", "Orizia", "The Hitchhiker", "Bax tells Madame Orizia of the drive back from dinner with Doris, and Mary King on the road.", [0]],
  [26, "out", "Millie", "Wolves on the Road", "Bax carries the same drive into a letter to Millie. Wolves surround the car.", [0]],
  [27, "out", "Shell", "Bax Asks About Pistols", "Bax thanks Shell for his inquiries and asks his advice about pistols.", [0]],
  [28, "out", "George", "Jake Jacobs on the House", "Over dinner Jake Jacobs tells Bax and Doris the age of Black House. Bax sends the story to George in jail.", [0]],
  [29, "in", "Orizia", "Orizia Plans Her Visit", "Madame Orizia announces her visit to Medicine Man. The reread reads her addressee Dunn as Bax.", [0]],
  [30, "in", "Millie", "George Released on Bail", "Millie says George is out of jail but must stay in Medicine Man until his trial.", [0]],
  [31, "out", "Millie", "George Pursues Nicholas", "Alerted by Toby, Bax and Doris banish Quorn from the cellar, save Cathy and Orizia, and receive the Fox Sword. George opens the trunk and chases Nicholas indoors.", [0]],
  [32, "in", "Shell", "Shell Replies on Skotos", "Shell’s inquiries about Skotos continue, with advice on pistols.", [0]],
  [33, "in", "Millie", "Millie Sends a Photograph", "Millie writes about the women in Bax’s life and sends her photograph.", [0]],
  [34, "out", "Millie", "Martha Explains the Deed", "At Skotos’s funeral, Martha explains the deed: her decision to give Bax the house. She is Thelma Naber’s twin.", [0]],
  [35, "out", "Shell", "Bax Trains for a Duel", "Bax tells Shell how far he might go if George forces a confrontation.", [0]],
  [36, "out", "George", "Old Nick Speaks of Zwart", "Bax recounts a long talk with his butler about Zwart.", [0]],
  [37, "in", "George", "George’s Duel Challenge", "George writes from Faerie: he means to rule it, and challenges Bax to a duel.", [0]],
  [38, "out", "Millie", "Shrine of Manjushri", "Bax describes another journey with Winker, and advice at a shrine about finding George.", [0]],
  [39, "in", "Shell", "Shell’s Duel Advice", "Shell sends his advice about the impending duel.", [0]],
  [40, "in", "Doris", "Doris Writes a Farewell", "Doris writes a farewell and ends her relationship with Bax.", [0]],
  [41, "out", "George", "Lupine & the Riverman", "Bax reports the Skotos Strip: Lupine’s pelt stripped, the pack fought, the Riverman summoned, Zwart’s golden staff. Nicholas calls on Doris’s phone.", [0]],
  [42, "in", "Doris", "Doris Explains Her Return", "Doris apologizes and explains how she helped George and Orizia lock Nicholas into his trunk while Bax was on the strip.", [0]],
  [43, "in", "Orizia", "Madame Orizia’s Bill", "Madame Orizia offers final advice about Nicholas and encloses her bill.", [0]],
  [44, "x", "Millie", "Home! · Signed George", "The closing letter, signed George, tells Millie that Bax has left for Faerie and proposes travel. The authorship is disputed.", [0, 3]],
];

// ---- the elevation: Black House, cut open ----

const GROUND = 770, F1 = 590, FLOOR = 580, F2 = 400, CEIL = 392, EAVES = 250, RIDGE = 120;
const LEFT = 300, RIGHT = 944, WALL = 16, IN_R = 316, IN_L = 944;
const CLAP = "#f4eee0", MASON = "#b6aa93", ROOF_T = "#7a5c44", GREEN = "#7fae7a", FAERIE_LIGHT = "#cde0c5", GOLD = "#d9a93c";

// A sawtooth flight from (x, y) to (x + w, y - h): steps drawn as one wall.
function flight(x, y, w, h, steps, tint) {
  const pts = [[x, y]];
  for (let i = 0; i < steps; i++) {
    pts.push([x + (w * (i + 1)) / steps, y - (h * i) / steps]);
    pts.push([x + (w * (i + 1)) / steps, y - (h * (i + 1)) / steps]);
  }
  pts.push([x + w, y], [x, y]);
  return K.shape(pts, "interior", tint);
}

// The rooms of one storey, with the piers between them and open doorways below.
function storey(bands, top, bottom, tints) {
  const parts = [];
  bands.slice(0, -1).forEach((edge, i) => {
    const next = bands[i + 1];
    parts.push(K.shape(K.box(edge, top, next - edge, bottom - top), "cutaway", tints[i % tints.length]));
    if (i < bands.length - 2) parts.push(
      K.shape(K.box(next - 5, bottom - 104, 10, 104), "interior", K.shade(tints[(i + 1) % tints.length], 0.72)),
      K.shape(K.box(next - 5, top, 10, bottom - top - 104), "masonry", MASON));
  });
  return parts;
}

// A white stag in side profile, grounded at (x, y), facing left toward the house.
function whiteStag(x, y, scale = 1) {
  const cream = "#faf6ec", shadow = "#e2ddd0";
  const body = K.smooth([
    [-22, -26], [-12, -29], [4, -28], [16, -26], [20, -20],
    [16, -15], [2, -16], [-11, -15], [-19, -18],
  ], 3, true);
  const neckHead = K.smooth([
    [-16, -24], [-21, -36], [-23, -44], [-31, -43], [-33, -40],
    [-26, -38], [-22, -33], [-13, -20],
  ], 2.5, true);
  const tail = K.smooth([[18, -24], [24, -26], [25, -21], [19, -20]], 2, true);
  const stag = K.group(
    K.shape([[-13, -17], [-14, -8], [-11, 0], [-9, 0], [-11, -8], [-10, -17]], "interior", shadow),
    K.shape([[13, -17], [15, -8], [17, 0], [19, 0], [17, -8], [16, -17]], "interior", shadow),
    K.shape(tail, "interior", cream),
    K.shape(body, "interior", cream),
    K.shape(neckHead, "interior", cream),
    K.shape([[-16, -18], [-18, -9], [-19, 0], [-17, 0], [-16, -9], [-13, -17]], "interior", cream),
    K.shape([[10, -18], [11, -9], [9, 0], [11, 0], [13, -9], [14, -17]], "interior", cream),
    K.line([[-23, -44], [-26, -54], [-31, -59]], 0.9),
    K.line([[-25, -50], [-20, -56]], 0.75),
    K.line([[-21, -44], [-19, -53], [-14, -58]], 0.9),
    K.line([[-20, -49], [-24, -55]], 0.75),
  );
  return K.place(stag, x, y, { scale });
}

// Winker Inari at unified human scale: dressed foxwoman with ears on her head
// and a russet fox tail sweeping from her hip (scale 1 = 16 units tall).
function fox(x, y, scale = 2.2) {
  const h = 16 * scale;
  const tail = K.smooth([
    [x - 3, y - h * 0.44], [x - 14, y - h * 0.52], [x - 22, y - h * 0.36],
    [x - 16, y - h * 0.18], [x - 4, y - h * 0.30],
  ], 3, true);
  const tip = K.smooth([
    [x - 16, y - h * 0.46], [x - 22, y - h * 0.36], [x - 18, y - h * 0.24], [x - 13, y - h * 0.34],
  ], 2, true);
  return [
    K.shape(tail, "interior", "#9d6840"),
    K.shape(tip, "interior", "#f2e6cf"),
    F.person(x, y, { scale, dress: "gown", tint: "#8c613f", hair: "#72492a", pose: "reach" }),
    K.shape([[x - 2.8, y - h * 0.96], [x - 5.4, y - h * 1.15], [x - 0.5, y - h * 1.0]], "interior", "#8c613f"),
    K.shape([[x + 0.6, y - h * 1.0], [x + 4.8, y - h * 1.15], [x + 3.0, y - h * 0.96]], "interior", "#8c613f"),
  ];
}

function elevation() {
  // Unified human & furniture scale: figures.js draws dressed people above 1.5.
  const SCALE = 2.35;
  const DOWN = ["#f1e8d0", "#ebe1c8", "#f3ead2", "#ede3c9", "#e7ddc2", "#efe6cd"];
  const UP = ["#f2ead4", "#eae0c7", "#efe6ce", "#ece2c8", "#f4ecd6"];

  // 1. A summer afternoon. The hill on the left carries the inn; the road runs
  // down it for half a mile, drawn short to say it is long. Only Faerie is green;
  // left-hill foliage stays warm grey-taupe so the colour discipline holds.
  const sky = [
    K.shape(K.box(0, 0, 1400, GROUND), "interior", "#c5cdd2"),
    K.sun(92, 84, 24),
    K.cloud(310, 112, 118, 10, "#ced6d8"), K.cloud(760, 68, 96, 9, "#d4dcde"), K.cloud(1020, 66, 88, 8, "#ced6d8"),
    F.bird(540, 128, { scale: 1 }), F.bird(582, 146, { scale: 0.8, flip: true }), F.bird(904, 90, { scale: 0.72 }),
    K.cloud(716, 124, 44, 7, "#d9dddf"), K.cloud(742, 98, 30, 5, "#e0e4e6"), K.cloud(762, 80, 20, 4, "#e6e9ea"),
  ];
  const hillPts = K.smooth([[0, 434], [90, 456], [170, 534], [250, 664], [330, 764], [520, 770], [1000, 768], [1400, 772]], 24);
  const onHill = (x, dy = 4) => round(K.heightAt(hillPts, x) + dy);
  const land = [
    K.ground(hillPts, 960, { tint: "#8f8370" }),
    K.strata([[0, GROUND], [1400, GROUND]], 960, [0, 120], { tints: ["#857966", "#786d5c"], seed: 4 }),
    B.house(148, onHill(148, 2), { w: 68, floors: 2, floor: 24, lit: true, tint: "#d9d0bd", roofTint: "#6c6154" }),
    // Grey-brown Riverman Inn signpost (no gold; gold belongs only to the deed and Zwart's staff).
    K.line([[148, onHill(148, 22)], [148, onHill(148, 36)]], 1.1),
    K.shape(K.box(148, onHill(148, 36), 24, 13), "interior", "#7b7164"),
    // Half-mile road winding down to the broken side door.
    K.shape([[130, 520], [174, 574], [148, 646], [220, 710], [286, 768], [304, 768], [242, 704], [164, 634], [194, 568], [150, 514]], "interior", "#a89f8d"),
    // Grounded grey-taupe trees along the crest and lower hillside (zero floating trees, zero green outside Faerie).
    F.tree(38, onHill(38, 6), { scale: 1.5, seed: 2, tint: "#958d7c" }),
    F.tree(88, onHill(88, 6), { scale: 1.25, seed: 11, tint: "#8a8272" }),
    F.tree(206, onHill(206, 6), { scale: 1.15, seed: 5, tint: "#9e9685" }),
    F.tree(252, onHill(252, 5), { scale: 0.95, seed: 13, tint: "#918978" }),
    F.tree(68, 648, { scale: 1.3, seed: 7, tint: "#8f8777" }),
    F.tree(118, 728, { kind: "bush", scale: 1.3, seed: 15, tint: "#98907f" }),
    // Low white fence by Thelma Naber's yard.
    K.line([[210, 750], [254, 750]], 1.1),
    K.line([[210, 759], [254, 759]], 0.9),
    K.times(6, (i) => K.line([[212 + i * 8, 744], [212 + i * 8, 768]], 1)),
  ];

  // 2. The house: white walls left and right, the front cut away, five rooms
  // down and four up, a bath on each floor, the attic and the cellar.
  // courses: false keeps roof shingle lines from slicing across the attic cutaway.
  const shell = [
    K.shape(K.box(296, 764, 668, 12), "foundation", "#97a09c"),
    K.shape(K.box(LEFT, EAVES, WALL, 412), "masonry", CLAP),
    K.shape(K.box(RIGHT, EAVES, WALL, 218), "masonry", CLAP),
    K.shape(K.box(RIGHT, 546, WALL, 224), "masonry", CLAP),
    K.window(RIGHT, 468, WALL, 78, { tint: GREEN }),
    K.shape(K.box(LEFT, FLOOR, 668, 10), "masonry", MASON),
    K.shape(K.box(LEFT, CEIL, 668, 8), "masonry", MASON),
    K.roof(292, EAVES, 676, EAVES - RIDGE, { style: "gable", tint: ROOF_T, over: 4, courses: false }),
    K.shape(K.box(768, 166, 16, 56), "masonry", "#8a7a62"), K.shape(K.box(764, 158, 24, 8), "masonry", "#8a7a62"),
    // Broken side door standing swung open at the lower left wall.
    K.place(K.shape(K.box(0, 0, 10, 102), "interior", "#a98a5c"), 302, 668, { turn: -28 }),
    // Attic interior cleanly aligned inside the gable slope (no white gap).
    K.shape([[316, 392], [316, 256], [630, 134], [944, 256], [944, 392]], "cutaway", "#efe8d4"),
    K.line([[462, 202], [798, 202]], 1.4, "deck"),
  ];
  const rooms = [
    storey([IN_R, 450, 500, 620, 720, 860, IN_L], F1, GROUND, DOWN),
    storey([IN_R, 490, 560, 700, 830, IN_L], F2, FLOOR, UP),
    // Soft green Faerie light laid across the window sill and touching the stair head.
    K.shape([[872, 578], [944, 476], [944, 546], [912, 578]], "glass", FAERIE_LIGHT),
    K.shape([[428, 578], [468, 558], [490, 558], [490, 578]], "glass", FAERIE_LIGHT),
    flight(388, GROUND, 50, 190, 10, "#cbb896"),
    K.line([[884, 560], [884, 392]], 1.4, "deck"), K.times(6, (i) => K.line([[878, 554 - i * 26], [890, 554 - i * 26]], 0.9)),
    F.hearth(560, 766, { scale: 2.3 }), F.fire(560, 748, { scale: 1.9 }),
    F.table(388, 764, { scale: 2.1 }), F.chair(420, 764, { scale: 2.1 }),
    F.table(668, 764, { scale: 2.3 }), F.chair(638, 764, { scale: 2.1, flip: true }), F.chair(698, 764, { scale: 2.1 }),
    F.shelf(792, 762, { scale: 2.3, of: "bottles", w: 28, rows: 4 }), F.barrel(836, 764, { scale: 2.3 }),
    F.chest(906, 764, { scale: 2.2 }),
    F.bed(402, 578, { scale: 2.5 }), F.chair(590, 578, { scale: 2.1 }), F.chest(784, 578, { scale: 2.1 }),
    F.chair(906, 578, { scale: 2.1 }),
    // The attic cage, its door swung wide, neatly tucked inside the roof slope.
    K.times(9, (i) => K.line([[702 + i * 17, 308], [702 + i * 17, 390]], 0.9, "rail")),
    K.line([[700, 308], [842, 308]], 1.2, "rail"), K.line([[700, 390], [842, 390]], 1.2, "rail"),
    K.place(K.group(K.times(4, (i) => K.line([[i * 14, 0], [i * 14, -82]], 0.9, "rail"))), 844, 390, { turn: 24 }),
    // The cellar, ink-dark, and the trap at the mouth of its stair.
    K.shape(K.box(IN_R, 790, IN_L - IN_R, 148), "cutaway", "#453e35"),
    flight(742, 936, -34, 140, 7, "#39322b"),
    K.shape(K.box(726, 782, 30, 9), "interior", "#a98a5c"), K.line([[726, 791], [756, 786]], 1.1),
  ];

  // 3. The garage, set apart, with Les Nilsen, the antique car, and the trunk.
  const garage = [
    K.shape(K.box(1094, 600, 260, 170), "masonry", "#dcd3bf"),
    K.roof(1088, 600, 272, 42, { style: "gable", tint: "#6c6154", over: 4, courses: false }),
    K.shape(K.opening(1122, 640, 152, 130), "interior", "#52493f"),
    K.shape(K.box(1274, 640, 24, 130), "masonry", "#ccc2aa"),
    // 1920s antique coupe with circular spoked wheels and pale glass headlamps.
    K.shape([[1150, 758], [1150, 738], [1168, 734], [1174, 714], [1222, 714], [1228, 734], [1252, 738], [1254, 758]], "interior", "#6a6258"),
    K.shape(K.box(1180, 719, 17, 15), "glass", "#d5d8d0"),
    K.shape(K.box(1202, 719, 17, 15), "glass", "#d5d8d0"),
    K.line([[1146, 758], [1258, 758]], 1.4),
    F.wheel(1168, 758, 10, 8), F.wheel(1236, 758, 10, 8),
    K.shape(K.ring(1148, 744, 2.4, 2.4, 8), "glass", "#ece7d8"),
    K.shape(K.ring(1255, 744, 2.4, 2.4, 8), "glass", "#ece7d8"),
    // The trunk behind the car, shut (once opened in Letter 31).
    F.chest(1134, 766, { scale: 2.1 }),
  ];

  // 4. Faerie past the window: the one strong green on the sheet, with a gentle
  // pale-green knoll, layered trees, a grounded white stag, and light onto the sill.
  const faerieFar = K.smooth([[1000, 456], [1096, 418], [1206, 434], [1316, 402], [1386, 424]], 18);
  const faerieHill = K.smooth([[1000, 540], [1082, 524], [1180, 518], [1284, 528], [1386, 536]], 18);
  const onFaerie = (x, dy = 2) => round(K.heightAt(faerieHill, x) + dy);
  const onFar = (x, dy = 4) => round(K.heightAt(faerieFar, x) + dy);
  const faerie = [
    K.shape(K.box(1000, 160, 386, 400), "glass", "#ddebd6"),
    // Distant misty Faerie wood rising gently behind the meadow
    K.shape([...faerieFar, [1386, 560], [1000, 560]], "glass", "#d0e4c8"),
    F.tree(1062, onFar(1062, 6), { scale: 1.55, seed: 14, tint: "#b7d7b2" }),
    F.tree(1134, onFar(1134, 6), { scale: 1.25, seed: 19, tint: "#c0ddc0" }),
    F.tree(1268, onFar(1268, 6), { scale: 1.35, seed: 22, tint: "#b7d7b2" }),
    F.tree(1338, onFar(1338, 6), { scale: 1.65, seed: 25, tint: "#a8cfa3" }),
    // Foreground meadow knoll, grove, and grounded white stag
    K.shape([...faerieHill, [1386, 560], [1000, 560]], "glass", "#c4dbb9"),
    F.tree(1046, onFaerie(1046, 4), { scale: 1.25, seed: 3, tint: "#8fb98a" }),
    F.tree(1106, onFaerie(1106, 4), { scale: 0.92, seed: 8, tint: "#a4cca0" }),
    F.tree(1162, onFaerie(1162, 4), { scale: 0.72, seed: 4, tint: "#aed3a9" }),
    F.tree(1288, onFaerie(1288, 4), { scale: 0.72, seed: 10, tint: "#8fb98a" }),
    F.tree(1324, onFaerie(1324, 4), { scale: 1.15, seed: 6, tint: "#82b27e" }),
    F.tree(1360, onFaerie(1360, 4), { scale: 0.85, seed: 9, tint: "#a4cca0" }),
    whiteStag(1232, onFaerie(1232, 0), 1.2),
    K.shape([[960, 468], [1000, 480], [1000, 548], [960, 546]], "glass", FAERIE_LIGHT),
    K.line([[966, 476], [996, 490]], 0.8, "guide"),
  ];

  // 5. The folding floor: the ground floor twice, rearranged between two of
  // Bax's counts. The second count is the book's own mystery, drawn as a guess.
  const inset = [
    K.shape(K.box(1000, 800, 386, 146), "interior", "#efe8d4"),
    // First count: 5 rooms + bath
    K.times(6, (i) => K.shape(K.box(1014 + i * 27, 822, 25, 80), "cutaway", DOWN[i % DOWN.length])),
    K.line([[1014, 902], [1174, 902]], 1.0),
    // Double shift arrow between counts
    K.line([[1180, 862], [1202, 862]], 1.1),
    K.line([[1185, 857], [1180, 862], [1185, 867]], 1.0),
    K.line([[1197, 857], [1202, 862], [1197, 867]], 1.0),
    // Later count: shifted rooms, extra bays
    K.times(8, (i) => K.shape(K.box(1208 + i * 20.8, 822, 19, 80), "cutaway", UP[(i + 2) % UP.length])),
    K.line([[1208, 902], [1373, 902]], 1.0),
  ];

  // 6. The people, all drawn at coherent human scale (SCALE = 2.35 -> ~38 px tall):
  // Mrs. Naber at the fence; Old Nick & Toby; Martha with the deed (gold #1);
  // Bax on his first night; Emlyn startled with silver Longlight & Triannulus;
  // Winker at the attic cage; siege on the yard (George, Doris, Orizia, Zwart with
  // golden staff, gold #2); Les Nilsen, locksmith at the garage door.
  const people = [
    // Mrs. Naber (Thelma) at the yard fence
    F.person(222, GROUND - 2, { scale: 2.25, dress: "gown", tint: "#6f6a62", hat: "bun", pose: "stand" }),
    // Old Nick (Zwart in disguise) and his hound Toby
    F.person(274, GROUND - 2, { scale: SCALE, dress: "cloak", tint: "#6b6255", hat: "brim" }),
    F.dog(250, GROUND - 2, { scale: 2.0, flip: true }),
    // Martha Murrey at the side door holding the deed (Gold #1 of 2)
    F.person(326, GROUND - 2, { scale: SCALE, dress: "gown", tint: "#7a5c68", hat: "bun", pose: "hold" }),
    K.shape(K.box(336, GROUND - 27, 8, 10), "interior", GOLD),
    // Bax Dunn entering on his first night
    F.person(366, GROUND - 2, { scale: SCALE, pose: "walk", tint: "#5a6875", hat: "cap", hold: "book", flip: true }),
    // Emlyn startled upstairs: silver Longlight falling & silver Triannulus rings
    F.person(618, FLOOR - 2, { scale: 2.05, pose: "spread", tint: "#6a5c4c", hat: "hair" }),
    K.place(K.shape([[0, 0], [2.5, -24], [5, 0], [2.5, 6]], "metal", "#cfd4d8"), 638, FLOOR - 18, { turn: 56 }),
    K.shape(K.ring(600, FLOOR - 4, 3.6, 1.8, 8), "metal", "#aeb5ba"),
    K.shape(K.ring(607, FLOOR - 6, 3.6, 1.8, 8), "metal", "#aeb5ba"),
    K.shape(K.ring(603, FLOOR - 2, 3.6, 1.8, 8), "metal", "#aeb5ba"),
    // Winker Inari at the open attic cage
    fox(770, 388, 2.2),
    // The night of the siege on the yard: George, Doris, Madame Orizia, Zwart with golden staff (Gold #2 of 2)
    F.person(976, GROUND - 2, { scale: SCALE, tint: "#5a6672", pose: "point" }),
    F.person(1004, GROUND - 2, { scale: SCALE, dress: "gown", tint: "#7d4f4f", pose: "reach", flip: true }),
    F.person(1034, GROUND - 2, { scale: SCALE, dress: "robe", tint: "#4d5966", hat: "hood" }),
    F.person(1062, GROUND - 2, { scale: 2.45, dress: "robe", tint: "#3b3834", hat: "hood", pose: "stand" }),
    K.shape(K.box(1072, GROUND - 50, 3, 48), "metal", GOLD),
    K.shape(K.ring(1073.5, GROUND - 53, 3.4, 3.4, 10), "metal", GOLD),
    // Les Nilsen, locksmith, at the garage door with his toolbox
    F.person(1100, GROUND - 2, { scale: 2.3, tint: "#686258", hat: "cap", pose: "stand", flip: true }),
    K.shape(K.box(1107, GROUND - 9, 9, 7), "metal", "#6a645c"),
  ];

  const scene = K.group(sky, land, shell, rooms, garage, faerie, inset, people);

  const spot = {
    "The Riverman Inn": [[148, 510], [0, -42]], "The Road": [[200, 646], [30, 0]],
    "The Side Door": [[308, 720], [0, 34]], "The Hall": [[383, 712], [0, 30]],
    "The Kitchen": [[790, 646], [0, -18]],
    "The Stair": [[446, 660], [22, 0]], "Bax’s Bedroom": [[402, 524], [0, -16]],
    "The Upper Room": [[628, 506], [0, -20]], "The Window Room": [[884, 548], [0, 24]],
    "The Window": [[952, 507], [34, 0]], "Faerie": [[1192, 232], [0, 0]],
    "The Attic Cage": [[772, 306], [0, -18]], "The Attic Stair": [[884, 470], [30, 0]],
    "The Cellar": [[628, 884], [0, 0]], "The Cellar Trap": [[741, 800], [34, -8]],
    "The Garage": [[1222, 632], [0, -32]],
    "The Antique Car": [[1202, 736], [0, -24]], "The Trunk": [[1134, 742], [0, 22]],
  };
  const door = (a, b, via) => ({ from: a, to: b, via, mode: "land" });
  return {
    id: "sorcerers-house", name: "Black House · Medicine Man", title, author, category, companion,
    layout: "dense", preview: [14, 14, 1372, 932], brief,
    note: "Bax writes to his brother from a house his name was already on. Five rooms down, four up, a cellar, a garage with a car older than the town, and one upstairs window that opens onto Faerie. The rooms rearrange between his counts; the second count in the folding floor is the book’s own mystery, drawn as a guess.",
    sources: [REACTOR, MACMILLAN, DEED, print("Letter 5"), print("Letter 14"), print("Letter 17"),
      print("Letter 20"), print("Letter 31"), print("Letter 34"), print("Letter 41"), print("Letter 42"), PW],
    geography: { chart: "elevation", horizon: GROUND, cartouche: [630, 64], brief, allEstimated: true,
      scale: { label: "Drawn in one cut, not to scale" } },
    scene,
    places: {
      settlements: Object.fromEntries(Object.entries(spot).map(([n, [at, offset]]) => [n, { at, offset }])),
      regions: {
        "The road": [14, 380, 286, 420],
        "The ground floor": [300, 580, 664, 200],
        "Upstairs": [300, 392, 664, 198],
        "The attic": [300, 120, 664, 280],
        "The cellar": [300, 774, 664, 174],
        "The garage": [1084, 554, 286, 224],
        "Faerie": [950, 154, 440, 412],
      },
      titles: {
        "Five rooms down and four up": { at: [630, 246], size: 13, kind: "chamber" },
        "Half a mile to the Riverman Inn": { at: [150, 390], size: 12, kind: "polity" },
        "The folding floor, both counts": { at: [1192, 932], size: 12, kind: "chamber" },
      },
      details: {
        "Room 12": { at: [148, 510], minZoom: 1.8, offset: [0, 44] },
        "Mrs. Naber at the fence": { at: [222, 748], minZoom: 2, offset: [0, -24] },
        "The deed, p. 20": { at: [336, 742], minZoom: 2, offset: [24, -14] },
        "The Longlight falls": { at: [640, 560], minZoom: 2.2, offset: [26, -16] },
        "The Triannulus": { at: [603, 576], minZoom: 2.4, offset: [0, 20] },
        "Toby": { at: [250, 768], minZoom: 2, offset: [0, 18] },
        "The white deer": { at: [1232, 496], minZoom: 1.8, offset: [0, -26] },
        "Les Nilsen, locksmith": { at: [1100, 748], minZoom: 2, offset: [-8, -26] },
        "The trunk, once open": { at: [1134, 748], minZoom: 2, offset: [-4, -22] },
        "The trap at the cellar mouth": { at: [741, 786], minZoom: 2.2, offset: [40, 10] },
        "The Parlor": { at: [558, 700], minZoom: 1.8, offset: [0, 30] },
        "The Folding Floor": { at: [1192, 792], minZoom: 1.8, offset: [0, -12] },
      },
    },
    passages: [
      door("The Road", "The Side Door", [[286, 742]]), door("The Side Door", "The Hall", [[318, 730]]),
      door("The Hall", "The Stair", [[404, 716]]), door("The Stair", "Bax’s Bedroom", [[440, 596]]),
      door("The Attic Cage", "The Attic Stair", [[852, 368]]), door("The Attic Stair", "The Kitchen", [[866, 640]]),
      door("The Kitchen", "The Hall", [[640, 726]]), door("The Window Room", "The Window", [[948, 540]]),
      door("The Window", "Faerie", [[1010, 496], [1120, 372]]),
      door("The Garage", "The Antique Car", [[1196, 724]]), door("The Antique Car", "The Trunk", [[1162, 744]]),
      door("The Upper Room", "The Stair", [[520, 640]]), door("The Stair", "The Side Door", [[366, 700]]),
      door("The Riverman Inn", "The Road", [[164, 566], [190, 610]]),
      door("The Kitchen", "The Cellar Trap", [[778, 758], [750, 788]]),
      door("The Cellar Trap", "The Cellar", [[726, 830], [688, 866]]),
    ],
    books: [{
      title, sources: [REACTOR, MACMILLAN, DEED, print("Letter 5"), print("Letter 14"), print("Letter 17"),
        print("Letter 20"), print("Letter 31"), print("Letter 34"), print("Letter 41"), print("Letter 42"), PW],
      limits: "The house, its rooms and its garage come from Letters 1–2 and the letters that follow. The inn, the road, the grounds and the people’s clothes are drawn freely around them. The second count in the folding floor is a guess.",
      routes: [
        { name: "Bax’s first night", stops: ["The Riverman Inn", "The Road", "The Side Door", "The Hall", "The Stair", "Bax’s Bedroom"], refs: [0, 1, 2, 8, 11],
          time: "The first night out of prison",
          note: "Bax walks from the Riverman Inn, comes in through the broken side door, and takes an upstairs room. Martha shows him the deed next day: his name is already on it, p. 20; in Letter 34 she calls the decision her own." },
        { name: "Winker’s release", stops: ["The Attic Cage", "The Attic Stair", "The Kitchen", "The Hall"], refs: [3],
          time: "Letter 5",
          note: "Freed from the cage in the attic, the foxwoman comes down through the house and stays." },
        { name: "Through the window", stops: ["The Window Room", "The Window", "Faerie"], refs: [6],
          time: "Letter 20",
          note: "Winker leads Bax out through the upstairs window and into Faerie. The way in is upstairs, never the cellar." },
        { name: "The trunk", stops: ["The Garage", "The Antique Car", "The Trunk"], refs: [4, 5, 7, 10],
          time: "Letters 14 to 42",
          note: "The inheritance includes a car older than the town, and a trunk in it. George opens it once, Letter 31, and on the night of the siege Nicholas is shut back in." },
        { name: "Emlyn’s flight", stops: ["The Upper Room", "The Stair", "The Side Door", "The Road"], refs: [0],
          time: "Letter 2",
          note: "Startled by Bax in the dark, the boy drops the Longlight and the Triannulus and is gone." },
        { name: "Quorn out of the cellar", stops: ["The Kitchen", "The Cellar Trap", "The Cellar"], refs: [7, 9],
          time: "Letter 31",
          note: "Toby’s barking brings Bax and Doris down through the kitchen to the cellar, and Quorn is banished from it. The cellar stays a trap, Letter 41: the way into Faerie is the window upstairs, never down." },
      ],
    }],
  };
}

// ---- the letters board: radial Bax-centered correspondence wheel ----

const GEORGE_LETTERS = new Set([2, 4, 5, 7, 8, 9, 11, 12, 14, 20, 23, 28, 36, 37, 41]);
const DISPUTE_LETTERS = new Set([37, 41, 44]);

function letterLenses(n) {
  const out = ["correspondence"];
  if (n === 2 || n === 34) out.push("deed");
  if (GEORGE_LETTERS.has(n)) out.push("george");
  if (DISPUTE_LETTERS.has(n)) out.push("dispute");
  return out;
}

function letters() {
  const spec = [];
  const CX = 700, CY = 528;
  const R_SEAL_OUTER = 86, R_SEAL_SOLID = 80, R_SEAL_DASH = 72;
  const R_BADGE = 274, R_ARC = 304, R_NAME = 333, R_44 = 342;

  const pt = (r, deg) => [
    round(CX + r * Math.sin((deg * Math.PI) / 180)),
    round(CY - r * Math.cos((deg * Math.PI) / 180)),
  ];
  const arcPath = (r, a0, a1, step = 2) => {
    const span = a1 - a0;
    const n = Math.max(4, Math.ceil(Math.abs(span) / step));
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(pt(r, a0 + (span * i) / n));
    return "M" + pts.map(([x, y]) => x + " " + y).join("L");
  };
  const circlePath = (r, steps = 72) => {
    const pts = [];
    for (let i = 0; i < steps; i++) pts.push(pt(r, (360 * i) / steps));
    return "M" + pts.map(([x, y]) => x + " " + y).join("L") + "Z";
  };

  // Five correspondents spaced at uniform 7.0° pitch around Bax, matching Study 03.
  const GROUPS = [
    ["George", "George", -112, -14],
    ["Millie", "Millie", 14, 77],
    ["Shell", "Shell", 91, 168],
    ["Doris", "Doris", 185, 192],
    ["Orizia", "Madame Orizia", 209, 230],
  ];

  const byNumber = new Map(LETTERS.map((row) => [row[0], row]));
  const letterAngles = new Map();

  // 1. Outer seal rim (paper-filled halo behind the dark central medallion)
  spec.push({ mark: "shape", path: circlePath(R_SEAL_OUTER), fill: "paper", tint: "ink", weight: 1.5 });

  // 2. Correspondent outer brackets, end-cap pips, and arc names
  for (const [key, displayName, start, end] of GROUPS) {
    const subset = LETTERS.filter(([, way, party]) => way !== "x" && party === key).map(([n]) => n);
    subset.forEach((n, i) => {
      const deg = subset.length > 1 ? start + ((end - start) * i) / (subset.length - 1) : (start + end) / 2;
      letterAngles.set(n, deg);
    });
    const a0 = start - 3.3, a1 = end + 3.3;
    spec.push({ mark: "shape", path: arcPath(R_ARC, a0, a1), tint: "ink", weight: 1.4 });
    for (const edge of [a0, a1]) {
      spec.push({ mark: "dot", at: pt(R_ARC, edge), r: 2.5, shape: "circle", tint: "ink" });
    }
    const midDeg = (start + end) / 2;
    const flip = midDeg > 90 && midDeg < 270;
    const textAngle = round(flip ? midDeg - 180 : midDeg);
    const namePos = pt(flip ? R_NAME + 9 : R_NAME - 3, midDeg);
    spec.push({
      mark: "text",
      at: namePos,
      text: displayName,
      size: 21,
      anchor: "middle",
      angle: textAngle,
      tint: "ink",
    });
  }

  // 3. Central Bax medallion (dark walnut-ink seal with paper-engraved envelope and live 43/44 <-> 44/44 counter)
  spec.push({
    mark: "dot",
    id: "bax-seal",
    at: [CX, CY],
    r: R_SEAL_SOLID,
    shape: "circle",
    tint: "ink",
    name: "Bax Dunn · Center of the Correspondence",
    locator: "Letters 1–43",
    refs: [0],
    books: [title],
    note: "Every one of the first 43 letters either leaves Bax’s hand (29 outgoing) or arrives at his desk (14 incoming). Only Letter 44 breaks the radial pattern.",
  });
  spec.push({ mark: "shape", path: circlePath(R_SEAL_DASH, 64), tint: "paper", line: "dotted", weight: 0.9 });
  spec.push({
    mark: "shape",
    path: `M${CX - 18} ${CY - 30}L${CX + 18} ${CY - 30}L${CX + 18} ${CY - 50}L${CX - 18} ${CY - 50}ZM${CX - 18} ${CY - 50}L${CX} ${CY - 37}L${CX + 18} ${CY - 50}`,
    tint: "paper",
    weight: 1.4,
  });
  spec.push({ mark: "text", at: [CX, CY + 14], text: "Bax", size: 42, anchor: "middle", tint: "paper" });
  spec.push({
    mark: "text",
    at: [CX, CY + 45],
    text: "43 / 44",
    size: 13.5,
    anchor: "middle",
    tint: "paper",
    when: { hypothesis: "bax-wrote-44", show: "hide" },
  });
  spec.push({
    mark: "text",
    at: [CX, CY + 45],
    text: "44 / 44",
    size: 13.5,
    anchor: "middle",
    tint: "paper",
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });

  // 4. All 44 numbered letter badges (1..43 around the rim, 44 standing alone at 12 o'clock)
  for (let n = 1; n <= 44; n++) {
    const [, way, party, shortName, note, refs] = byNumber.get(n);
    const id = "l" + String(n).padStart(2, "0");
    const lens = letterLenses(n);
    if (n === 44) {
      spec.push({
        mark: "dot",
        id,
        at: pt(R_44, 0),
        r: 21,
        shape: "circle",
        tint: "red",
        label: "44",
        side: "on",
        size: 19,
        name: "Letter 44 · " + shortName,
        note,
        locator: "Letter 44",
        refs,
        books: [title],
        lens,
        when: { hypothesis: "bax-wrote-44", tint: "rose" },
      });
    } else {
      const deg = letterAngles.get(n);
      const isOut = way === "out";
      spec.push({
        mark: "dot",
        id,
        at: pt(R_BADGE, deg),
        r: 13.5,
        shape: isOut ? "circle" : "ring",
        tint: isOut ? "teal" : "gold",
        label: String(n),
        side: "on",
        size: 12.5,
        name: "Letter " + n + " · " + shortName,
        note: `${isOut ? "Bax → " + (party === "Orizia" ? "Madame Orizia" : party) : (party === "Orizia" ? "Madame Orizia" : party) + " → Bax"}. ${note}`,
        locator: "Letter " + n,
        refs,
        books: [title],
        lens,
      });
    }
  }

  // 5. Radial swirling cords connecting Bax's seal rim to all 43 correspondent badges
  for (let n = 1; n <= 43; n++) {
    const [, way] = byNumber.get(n);
    const id = "l" + String(n).padStart(2, "0");
    const deg = letterAngles.get(n);
    const originDeg = deg + 28;
    const isOut = way === "out";
    const rimPt = pt(R_SEAL_OUTER + 1.5, originDeg);
    const mid1 = pt(148, deg + 22);
    const mid2 = pt(210, deg + 6);
    const lens = letterLenses(n);
    spec.push({
      mark: "link",
      from: isOut ? rimPt : id,
      to: isOut ? id : rimPt,
      via: isOut ? [mid1, mid2] : [mid2, mid1],
      bend: "arc",
      arrow: "end",
      tint: isOut ? "teal" : "gold",
      weight: 1.45,
      lens,
    });
  }

  // 6. Letter 44's crimson bridge across the top gap (George -> 44 -> Millie as printed; Bax -> 44 -> Millie under hypothesis)
  spec.push({
    mark: "dot",
    id: "l44-from-george",
    at: pt(R_ARC, -21),
    r: 4.5,
    shape: "circle",
    tint: "red",
    lens: ["correspondence", "george", "dispute"],
    when: { hypothesis: "bax-wrote-44", show: "hide" },
  });
  spec.push({
    mark: "link",
    from: "l44-from-george",
    to: "l44",
    bend: "arc",
    via: [pt(334, -10.5)],
    tint: "red",
    weight: 3.4,
    lens: ["correspondence", "george", "dispute"],
    when: { hypothesis: "bax-wrote-44", show: "hide" },
  });
  spec.push({
    mark: "dot",
    id: "l44-from-bax",
    at: pt(R_SEAL_OUTER + 1.5, 28),
    r: 4.5,
    shape: "circle",
    tint: "rose",
    lens: ["correspondence", "dispute"],
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });
  spec.push({
    mark: "link",
    id: "bax-arc-44",
    from: "l44-from-bax",
    to: "l44",
    bend: "arc",
    via: [pt(160, 12), pt(245, 0)],
    arrow: "end",
    tint: "rose",
    line: "dashed",
    weight: 3.2,
    lens: ["correspondence", "dispute"],
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });
  spec.push({
    mark: "link",
    from: "l44",
    to: pt(R_ARC, 21),
    bend: "arc",
    via: [pt(334, 10.5)],
    arrow: "end",
    tint: "red",
    weight: 3.4,
    lens: ["correspondence", "dispute"],
    when: { hypothesis: "bax-wrote-44", tint: "rose" },
  });

  // 7. Flanking archival cards (cleanly framed in the left & right folio margins, clear of the wheel)
  spec.push({
    mark: "card",
    id: "bax-count",
    box: [42, 258, 276, 98],
    title: "Bax writes or reads 43 of 44",
    text: "29 letters out, 14 in, one signed George.",
    shape: "round",
    tint: "ink",
    name: "The count",
    locator: "Letters 1–44",
    refs: [0],
    books: [title],
    note: "Every one of the first 43 letters goes to Bax or comes from him. The 44th is addressed to Millie and signed George.",
    when: { hypothesis: "bax-wrote-44", show: "hide" },
  });
  spec.push({
    mark: "card",
    id: "bax-count-hyp",
    box: [42, 258, 276, 98],
    title: "Under the hypothesis: 44 of 44",
    text: "30 out, 14 in · Letter 44 in Bax’s hand.",
    shape: "round",
    tint: "rose",
    line: "dashed",
    name: "The count under the hypothesis",
    locator: "Letters 1–44",
    refs: [0, 3],
    books: [title],
    note: "If Bax wrote Letter 44 in George’s name, every letter in the book passes through Bax’s desk: 30 out, 14 in. The printed signature stays George.",
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });

  spec.push({
    mark: "card",
    id: "silence",
    box: [42, 384, 276, 98],
    title: "Fourteen letters, no reply",
    text: "George answers once: the challenge, Letter 37.",
    shape: "round",
    tint: "red",
    lens: ["george", "dispute"],
    name: "The silence",
    locator: "Letters 2–41",
    refs: [0, 5],
    books: [title],
    note: "Bax sends George fourteen letters. The one word back is the duel challenge in Letter 37. Then the name George returns on Letter 44, attached to a promise of travel.",
  });

  spec.push({
    mark: "card",
    id: "millie-channel",
    box: [42, 510, 276, 108],
    title: "Millie’s private channel",
    text: "Ten letters with Bax (16–38), then Letter 44 arrives signed George.",
    shape: "round",
    tint: "gold",
    lens: ["dispute", "deed"],
    name: "Millie’s private channel",
    locator: "Letters 16–44",
    refs: [0],
    books: [title],
    note: "Millie initiates a private exchange with Bax in Letter 16 outside George’s view (7 from Bax, 3 from Millie). Letter 44 addresses her again — bearing George’s signature.",
  });

  spec.push({
    mark: "card",
    id: "as-printed",
    box: [1082, 56, 276, 116],
    title: "As printed: George to Millie",
    text: "Home! · p. 295 · the compiler prints it as George’s.",
    shape: "page",
    tint: "red",
    lens: "dispute",
    name: "Letter 44 as printed",
    locator: "Letter 44",
    refs: [0],
    books: [title],
    note: "Signed George and addressed to Millie, the closing letter tells her Bax has left for Faerie and proposes travel with her.",
    when: { hypothesis: "bax-wrote-44", show: "hide" },
  });
  spec.push({
    mark: "card",
    id: "bax-pen",
    box: [1082, 56, 276, 116],
    title: "Suppose it’s Bax",
    text: "The reread’s case: Bax, in George’s name.",
    shape: "page",
    tint: "rose",
    line: "dashed",
    lens: "dispute",
    name: "The hypothesis",
    locator: "Letter 44",
    refs: [3],
    books: [title],
    note: "The closing letter echoes Bax’s voice and his books. The Duchy of Cumberbatch argues Bax wrote it. The signature stays as printed.",
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });
  spec.push({
    mark: "link",
    id: "bax-hand",
    from: "l44",
    to: "bax-pen",
    bend: "arc",
    via: [[904, 112]],
    tint: "rose",
    weight: 1.8,
    line: "dashed",
    lens: "dispute",
    name: "Letter 44 in Bax’s hand, argued",
    locator: "Letter 44",
    refs: [3],
    books: [title],
    note: "Under the hypothesis, the closing letter belongs with Bax’s outgoing 29 (making 30 out, 44 of 44).",
    when: { hypothesis: "bax-wrote-44", show: "only" },
  });

  spec.push({
    mark: "card",
    id: "correspondents-tally",
    box: [1082, 258, 276, 144],
    title: "Five correspondents",
    text: "George · 14 out, 1 in (#37)\nMillie · 7 out, 3 in (plus #44)\nShell · 7 out, 5 in\nMadame Orizia · 1 out, 3 in\nDoris · 2 in",
    shape: "box",
    align: "left",
    tint: "ink",
    name: "The five correspondents",
    locator: "Letters 1–43",
    refs: [0],
    books: [title],
    note: "Every letter from 1 to 43 pairs Bax with one of five readers: George (15), Shell (12), Millie (10), Madame Orizia (4), and Doris (2). Only Letter 44 connects two rim arcs directly.",
  });
  spec.push({
    mark: "card",
    id: "chronology-note",
    box: [1082, 502, 276, 118],
    title: "Print order vs. event nights",
    text: "Split dinners and Letter 42’s look-back live on the Chronology plate.",
    shape: "round",
    tint: "teal",
    name: "Print order vs. event chronology",
    locator: "Letters 23–28, 41–42",
    refs: [0, 2],
    books: [title],
    note: "This wheel maps who writes to whom across the bound letters. For when events occur — the Lakeshore dinner split across 23, 25 and 26, and Doris’s Letter 42 reaching back to siege night — open the companion Chronology sheet.",
  });

  spec.push({
    mark: "card",
    id: "compiler",
    box: [1082, 796, 276, 116],
    title: "Compiler’s Note",
    text: "p. 299 · sits outside the count, the last letter left unsettled.",
    shape: "page",
    tint: "ink",
    lens: "dispute",
    name: "The Compiler’s Note",
    locator: "Compiler’s Note",
    refs: [4],
    books: [title],
    note: "The compiler prints the letters as they came and closes with a note of his own outside the 44-letter count. It leaves the authorship of Letter 44 open.",
  });

  // 8. Interactive lens-only analytical overlays (invisible at rest so the resting wheel stays pure Study 03)
  spec.push({
    mark: "link",
    id: "deed-chain",
    from: "l02",
    to: "l34",
    bend: "arc",
    via: [[540, 682], [700, 694], [860, 628]],
    tint: "gold",
    weight: 2.6,
    label: "The deed, shown then explained",
    side: "on",
    lens: "deed",
    when: { lens: "deed", show: "only" },
    name: "The deed chain",
    locator: "Letters 2 and 34",
    refs: [1],
    books: [title],
    note: "Martha shows Bax his name on the deed in Letter 2, p. 20, and explains in Letter 34 why it was ever there. Letter 42 keeps out of it.",
  });
  spec.push({
    mark: "link",
    id: "duel-chain",
    from: "l37",
    to: "l44",
    bend: "arc",
    via: [[598, 178]],
    tint: "violet",
    weight: 1.9,
    line: "dashed",
    label: "The duel",
    side: "above",
    lens: ["george", "dispute"],
    when: { lens: "dispute", show: "only" },
    name: "The duel and the last letter",
    locator: "Letters 37 and 44",
    refs: [0],
    books: [title],
    note: "George’s challenge in Letter 37 is his only uncontested word. The closing letter proposes travel with Millie.",
  });
  spec.push({
    mark: "link",
    id: "who-signs",
    from: "l41",
    to: "l44",
    bend: "arc",
    via: [[686, 238]],
    tint: "violet",
    weight: 2.0,
    line: "dashed",
    label: "Who signs?",
    side: "right",
    lens: "dispute",
    when: { lens: "dispute", show: "only" },
    name: "From the call to the signature",
    locator: "Letters 41 and 44",
    refs: [0],
    books: [title],
    note: "Nicholas calls Bax on Doris’s phone in Letter 41. The reread argues the same hand, Bax’s, wrote Letter 44 in George’s name.",
  });

  // 9. Clean bottom-left legend
  spec.push({
    mark: "key",
    at: [42, 774],
    title: "The 44 letters",
    columns: 1,
    items: [
      { text: "From Bax · 29 letters", tint: "teal", shape: "circle" },
      { text: "To Bax · 14 letters", tint: "gold", shape: "ring" },
      { text: "Letter 44 · signed George", tint: "red", shape: "circle" },
      { text: "Suppose it’s Bax · hypothesis", tint: "rose", line: "dashed", arrow: true },
    ],
  });

  return {
    id: "sorcerers-house-letters",
    name: "The Sorcerer’s House · Forty-Four Letters",
    title,
    author,
    category,
    companion,
    preview: [0, 0, 1400, 960],
    brief,
    note: "Every one of the first 43 letters goes to Bax or comes from him: 29 out, 14 in, grouped radially around his central seal by correspondent. George never answers fourteen letters; his challenge in Letter 37 is his only word. Letter 44 breaks the wheel, signed George to Millie; toggle the hypothesis to see the case for Bax’s hand while keeping the printed signature untouched.",
    sources: [print("Letters 1–44"), DEED, IRON_MIKE, DUCHY_41_44, print("Compiler’s Note"), PW],
    geography: {
      chart: "diagram",
      archetype: "board",
      cartouche: [204, 122],
      subtitle: "Forty-three through Bax, one out of place",
      brief,
      hypotheses: [{
        id: "bax-wrote-44",
        label: "Suppose it’s Bax",
        default: false,
        note: "The reread argues Bax wrote the closing letter in George’s name (44/44 through Bax). The compiler prints it as George’s; the signature stays as printed.",
      }],
      spec,
      dynamic: {
        defaultMode: "all",
        modes: [
          { id: "all", label: "George, as signed", note: "The compiler prints Letter 44 as George’s (43/44 through Bax)." },
          { id: "bax-wrote-44", label: "Suppose it’s Bax", note: "The reread argues Bax wrote Letter 44 in George’s name (44/44 through Bax). The signature stays as printed." },
        ],
        lenses: [
          { id: "all", label: "All 44 letters" },
          { id: "george", label: "George’s silence (14:1)", note: "Fourteen unanswered letters from Bax and one duel challenge back." },
          { id: "deed", label: "The deed (2 & 34)", note: "Letters 2 and 34 light, Letter 42 stays dim." },
          { id: "dispute", label: "Letter 44 dispute", note: "From the duel challenge and siege phone call to the disputed signature." },
        ],
        presets: [
          { id: "all-letters", label: "Letter 1 & all 44 letters", lens: "all", focusId: "l01",
            note: "Bax opens the correspondence writing from the Riverman Inn to Shell (Letter 1). Compare any signed letter around Bax’s seal with the disputed Letter 44 at twelve o’clock." },
          { id: "trace-letter-44", label: "Who wrote Letter 44?", lens: "dispute", focusId: "l44",
            note: "Millie writes privately to Bax and George writes once in Letter 37. The closing letter to Millie bears George’s name. Did George write it, or Bax posing as him?" },
          { id: "suppose-bax", label: "Suppose it’s Bax (44 of 44)", mode: "bax-wrote-44",
            note: "Flips the hypothesis toggle: Letter 44 shifts to Bax’s hand (30 out, 44 of 44) while the printed signature remains George." },
          { id: "george-silence", label: "Fourteen letters, no reply", lens: "george", focusId: "silence",
            note: "Bax sends George fourteen letters and hears nothing until the challenge in 37." },
          { id: "deed-trace", label: "The deed: Letter 2 to Letter 34", lens: "deed", focusId: "l02",
            note: "Tracing the deed highlights Letters 2 and 34 while Letter 42 stays dim." },
        ],
        clickAction: "trace",
      },
    },
    places: { settlements: {}, titles: {} },
    passages: [],
    books: [{
      title,
      sources: [print("Letters 1–44"), DEED, IRON_MIKE, DUCHY_41_44, print("Compiler’s Note"), PW],
      routes: [],
      limits: "Letters 1–43 are grouped around Bax by correspondent; numbers give each letter’s printed position. Letter 29’s addressee is read as Bax. Authorship of Letter 44 stays disputed, never overwritten. Event chronology lives on the companion timeline sheet.",
    }],
  };
}

// ---- the chronology: story time vs. report order across the 44 letters ----

function timeline() {
  const tlSources = [
    print("Letters 1–44"),
    REACTOR,
    MACMILLAN,
    DEED,
    IRON_MIKE,
    DUCHY_34_37,
    DUCHY_41_44,
    print("Compiler’s Note"),
    PW,
  ];
  const events = TIMELINE_MANIFEST.events.map((e) => ({
    ...e,
    books: [title],
  }));
  const byId = new Map(events.map((e) => [e.id, e]));
  const nameOf = (id) => byId.get(id).name;

  return {
    id: "sorcerers-house-timeline",
    name: "The Sorcerer’s House · Chronology",
    title,
    author,
    category,
    companion,
    preview: [0, 0, 1400, 960],
    brief,
    note: "Story chronology versus report order across all 44 letters and the separate Compiler’s Note (p. 299). Events are placed when they happen so split reports (the Lakeshore dinner across Letters 23, 25 and 26, separated by Shell’s Letter 24 on Iron Mike, p. 197; and Doris’s Letter 42 reaching back to the siege night of Letter 41) stand apart cleanly from print sequence. Switch between Story Time and Reading Order in the bar below.",
    sources: tlSources,
    geography: {
      chart: "timeline",
      archetype: "chronicle",
      cartouche: [700, 46],
      calendar: "Story Time vs. Print Order · Letters 1–44 + Compiler’s Note",
      brief,
      chronology: {
        basis: "The 44 letters of the 2010 Tor edition set print order, while internal clues separate event time: the Lakeshore dinner split across Letters 23, 25 and 26 around Shell’s Letter 24, and Doris’s Letter 42 recalling Letter 41’s siege.",
        travel: "Movements span Medicine Man (Riverman Inn, Black House, Martha Murrey’s office, Lakeshore Drive, the Skotos Strip) and the adjacent realm of Faerie entered through the marsh and Black House’s doors.",
        uncertainty: "The letters omit fixed calendar dates, so Story Time uses continuous letter-index coordinates to preserve relative order and simultaneous nights without inventing dates; Letter 44’s authorship remains explicitly disputed.",
        refs: [0, 3, 4, 5, 6, 7],
      },
      scale: TIMELINE_MANIFEST.scale,
      axis: {
        ticks: [
          { segment: "arrival-deed", t: 1, label: "L1 · Arrival", major: true },
          { segment: "arrival-deed", t: 6, label: "L6" },
          { segment: "house-correspondents", t: 12, label: "L12 · Skotos Strip", major: true },
          { segment: "house-correspondents", t: 18, label: "L18 · Old Nick" },
          { segment: "dinners-bail-trunk", t: 23, label: "L23 · Lakeshore", major: true },
          { segment: "dinners-bail-trunk", t: 28, label: "L28 · Jacobs" },
          { segment: "funeral-siege-closing", t: 34, label: "L34 · Funeral", major: true },
          { segment: "funeral-siege-closing", t: 41, label: "L41 · Siege night", major: true },
          { segment: "funeral-siege-closing", t: 44, label: "L44" },
        ],
      },
      eras: TIMELINE_MANIFEST.eras,
      tracks: TIMELINE_MANIFEST.tracks,
      spans: TIMELINE_MANIFEST.spans,
      events,
      links: TIMELINE_MANIFEST.links,
      dynamic: {
        defaultProjection: "story",
        projections: ["story", "reading"],
        actors: TIMELINE_MANIFEST.actors,
        presets: [
          {
            id: "story-overview",
            label: "Story time (all 47 beats)",
            projection: "story",
            note: "Places each episode when it occurs: the three Lakeshore letters cluster on one evening while Shell’s Letter 24 stays apart, and Doris’s Letter 42 aligns with the siege night of Letter 41.",
          },
          {
            id: "reading-order",
            label: "Reading order (Letters 1–44)",
            projection: "reading",
            note: "Reorders all 47 beats into the exact sequence bound by the compiler, pulling apart split evenings and showing how late reports reach backward.",
          },
          {
            id: "early-house",
            label: "Arrival & deed (L1–15)",
            projection: "story",
            domain: [0.5, 15.5],
            fitAxes: true,
            note: "Zooms across the opening fifteen letters: Riverman Inn, Black House deed (p. 20), Winker’s release, Emlyn & Ieuan, and the antique car.",
          },
          {
            id: "dinners-and-reports",
            label: "Dinners & reports (L22–32)",
            projection: "story",
            domain: [21.5, 32.5],
            fitAxes: true,
            note: "Separates the Lakeshore dinner and wolf drive (Letters 23, 25, 26) from Shell’s prison report on Iron Mike (Letter 24, p. 197) and the separate Chinese dinner with Jake Jacobs (Letter 28).",
          },
          {
            id: "siege-and-dispute",
            label: "Siege and closing letter (L34–45)",
            projection: "story",
            domain: [33.5, 45.5],
            fitAxes: true,
            note: "Follows Martha’s explanation of the deed (L34), George’s lone challenge (L37), the simultaneous siege night (L41 & L42 retrograde), and the disputed closing letter (L44) ahead of the Compiler’s Note (p. 299).",
          },
        ],
      },
    },
    places: { settlements: {}, titles: {} },
    passages: [],
    books: [{
      title,
      sources: tlSources,
      limits: "Letter numbers give the printed order; Story Time clusters episodes told across multiple letters (Letters 23/25/26 Lakeshore dinner; Letters 41/42 siege night) without inventing calendar dates the text does not supply.",
      routes: [
        {
          name: "The Deed & the Estate",
          stops: ["sh-arrival", "sh-retro-deed", "sh-skotos-estate", "sh-george-suspects", "sh-martha"].map(nameOf),
          refs: [0, 1, 2, 3, 5],
          note: "From Bax’s arrival at the Riverman Inn to Martha showing the deed (Letter 2, p. 20), Hardaway revealing the Skotos inheritance (Letter 14), George’s outburst at the will (Letter 22), and Martha’s explanation at the funeral (Letter 34).",
        },
        {
          name: "The Lakeshore Night vs. Other Dinners",
          stops: ["sh-lakeshore", "sh-mary", "sh-wolves", "sh-shell", "sh-jacobs"].map(nameOf),
          refs: [0, 4],
          note: "One evening and drive home told in three installments across Letters 23, 25 and 26, cleanly separated from Shell’s intervening Iron Mike letter (Letter 24, p. 197) and the separate Chinese dinner with Jake Jacobs (Letter 28).",
        },
        {
          name: "Old Nick, Nicholas & the Siege",
          stops: ["sh-old-nick", "sh-nicholas", "sh-nick-talk", "sh-midnight-siege", "sh-doris-return", "sh-cellar-trap", "sh-black-returns"].map(nameOf),
          refs: [0, 5, 6],
          note: "Tracks Old Nick (Zwart Black) separately from the trunk vampire Nicholas through the siege night reported across Letters 41 and 42.",
        },
        {
          name: "George’s Challenge & Letter 44",
          stops: ["sh-millie-letters", "sh-george-bail", "sh-george-challenge", "sh-final-letter", "sh-compilers-note"].map(nameOf),
          refs: [0, 5, 6, 7, 8],
          note: "From Millie’s private channel and George’s sole uncontested letter (Letter 37) to the disputed closing letter (Letter 44, p. 295) and the separate Compiler’s Note (p. 299).",
        },
        {
          name: "Faerie, Winker & the Rings",
          stops: ["sh-winker-arrives", "sh-emlyn-rooms", "sh-faerie", "sh-wolves", "sh-manjushri", "sh-midnight-siege"].map(nameOf),
          refs: [0, 1, 6],
          note: "Follows Bax’s crossings into Faerie from freeing Winker and meeting Emlyn through the window crossing, wolf drive, Manjushri’s shrine, and summoning the Riverman.",
        },
      ],
    }],
  };
}

// ---- the genealogy: the twins, the disguises, the estate ----

function genealogy() {
  const ROWS = [208, 430, 682];
  const t = tree({ rows: ROWS, left: 48, right: 980, gap: 20, couple: 38 });
  const { person, marry, link } = t;
  const at = (locator, note, refs) => ({ locator, note, refs });

  // The parents, in two worlds.
  person("ambrosius", 0, "Ambrosius", "A sorcerer of Faerie", { house: "faerie",
    ...at("Letter 9", "Emlyn’s master. In Emlyn’s account, Ambrosius stands against Goldwurm.", [5]) });
  person("zwart", 0, "Zwart Black", "Master of Black House", { house: "black", major: true,
    forms: [
      { name: "Zwart Black", kind: "name", certainty: "canonical", refs: [8],
        context: "Letter 36 · The butler speaks of the master of Black House." },
      { name: "Mr. Black", kind: "alias", certainty: "canonical", refs: [2],
        context: "The deed, p. 20 · Mr. Black deeded Bax the house." },
      { name: "Old Nick, the butler", kind: "disguise", certainty: "canonical", refs: [8],
        context: "The tramp taken on as butler in Letter 18; Zwart drops the disguise with a golden staff in Letter 41." },
      { name: "Goldwurm", kind: "identity", certainty: "inferred", refs: [5],
        context: "Letter 9 · Emlyn’s word for Ambrosius’s enemy; that he is Zwart is the reread’s inference." },
    ],
    ...at("Letters 36 and 41", "Bax’s butler speaks of Zwart, and in Letter 41 Zwart drops the Old Nick disguise with a golden staff, hails Bax as a brother sorcerer, and agrees to return to Faerie with Martha. Whether he is Goldwurm is an inference.", [8, 9]) });
  person("martha", 0, "Martha Murrey", "Real-estate agent, Thelma’s twin", { house: "black", major: true,
    ...at("Letters 2 and 34", "Martha shows Bax his name on the deed, p. 20, and explains in Letter 34 that giving him the house was her own decision. She is Thelma Naber’s twin and the mother of four sons, two raised in each world.", [2, 7, 10]) });
  person("thelma", 0, "Thelma Naber", "The neighbour", { house: "town",
    ...at("Letter 34", "Mrs. Naber lives beside Black House. Letter 34 reveals her as Martha Murrey’s twin.", [0, 7]) });
  person("dunns", 0, "The Dunns", "Who raised the twins", { house: "dunn", kind: "composite",
    ...at("Letters 1–2", "Bax and George, orphaned, were raised by the Dunns, and named for an aunt Carla Baxter and an uncle George. The house in the letters comes to Bax from the other side of his family.", [0, 1]) });

  // The twins, and the house’s others.
  person("toby", 1, "Toby", "Old Nick’s hound", { house: "black", kind: "animal",
    ...at("Letter 31", "The tramp keeps a hound. Toby’s barking alerts Bax and Doris to the cellar.", [6]) });
  person("emlyn", 1, "Emlyn", "Ambrosius’s apprentice", { house: "black", major: true,
    ...at("Letters 2 and 9", "Startled by Bax in the dark of the house, the boy drops the Longlight and the Triannulus, then teaches the rings and speaks for Ambrosius against Goldwurm.", [1, 5]) });
  person("ieuan", 1, "Ieuan", "His twin", { house: "black",
    ...at("Letter 7", "Ieuan attacks Bax in the house. The letters mistake him for Emlyn more than once.", [4, 0]) });
  person("winker", 1, "Winker Inari", "A foxwoman of Faerie", { house: "faerie", kind: "animal", major: true,
    ...at("Letters 5, 20 and 31", "Freed from the cage in the attic, Winker leads Bax through the upstairs window into Faerie, takes him to Manjushri’s shrine, and gives him the Fox Sword. She is no one’s twin and not Emlyn.", [3, 6]) });
  person("bax", 1, "Bax Dunn", "Out of prison, in the house", { house: "dunn", major: true,
    ...at("Letters 1–2", "Paroled, Bax writes the first letter from the Riverman Inn, finds the house his name is already on, and stays. He writes 29 of the 44 letters.", [0, 1]) });
  person("george", 1, "George Dunn", "His twin, in jail, then on bail", { house: "dunn", major: true,
    ...at("Letters 30 and 37", "George interrupts the reading of the will, is released on bail, writes Faerie he means to rule it, and challenges Bax to a duel. His letter 37 is his only uncontested word.", [0, 12]) });
  person("nicholas", 1, "Nicholas", "A vampire, in the trunk", { major: true,
    ...at("Letters 31 and 41", "Nicholas travels in the trunk of the antique car. George opens it in Letter 31 and chases him indoors; on the night of the siege George, Doris and Madame Orizia shut him back in, and he calls Bax on Doris’s phone.", [6, 8]) });

  // The correspondents, and the trunk.
  person("doris", 2, "Doris Griffin", "Bax’s agent, then his farewell", { house: "town",
    ...at("Letters 2, 40 and 42", "Doris sends Bax to Martha, writes him a farewell, then explains how she helped shut Nicholas into his trunk while Bax was on the strip.", [0]) });
  person("orizia", 2, "Madame Orizia", "Her help, and her bill", { house: "town",
    ...at("Letters 19 and 43", "Madame Orizia offers her help with the house at Millie’s suggestion, helps confine Nicholas on the night of the siege, and encloses her bill.", [0]) });
  person("shell", 2, "Shell", "Bax’s former cellmate", { house: "town",
    ...at("Letters 1 and 24", "The first letter goes to Shell. From prison he passes on Iron Mike’s story of Skotos, p. 197, and advice for the duel.", [0]) });
  person("millie", 2, "Millie", "Writes to Bax in her own hand", { house: "town", major: true,
    ...at("Letters 16 and 44", "Millie opens a private exchange with Bax, sends him her photograph, and warns him about George. The closing letter is addressed to her, with a promise of travel.", [0, 11]) });
  person("trunk", 2, "The trunk", "In the antique car", { kind: "artifact", major: true,
    ...at("Letters 14, 31 and 41", "The inheritance includes an antique car and a trunk. Nicholas is freed from it once and shut back in on the night of the siege.", [6, 8]) });

  marry("zwart", "martha", ["emlyn", "ieuan"], { kind: "liaison", label: "Eloped to Faerie",
    note: "Zwart and Martha eloped to Faerie and raised Emlyn and Ieuan there. In Letter 41 they return together." });

  link("zwart", "bax", "secret-parent", { label: "Father, hidden", certainty: "canonical",
    note: "Not said until Letter 34, and only fully in Letter 41.",
    // Tight north-west elbow clearing Ambrosius & Toby, then straight under Row 1 into Bax.
    via: [[70, 134], [146, 488], [462, 488]] });
  link("martha", "bax", "secret-parent", { label: "Mother, hidden", certainty: "canonical",
    note: "Revealed in Letter 34: Martha is the mother of both twin pairs." });
  // Nested over-top arms into George stay well clear of the x=1048 annotations.
  link("zwart", "george", "secret-parent", { label: "Father, hidden", certainty: "canonical",
    via: [[295, 108], [944, 108], [944, 344], [740, 382]] });
  link("martha", "george", "secret-parent", { label: "Mother, hidden", certainty: "canonical",
    via: [[445, 132], [892, 132], [892, 324], [700, 382]] });
  link("dunns", "bax", "adoptive", { label: "Raised him", certainty: "canonical" });
  link("dunns", "george", "adoptive", { label: "Raised him", certainty: "canonical" });
  link("martha", "thelma", "kin", { label: "Twins", certainty: "canonical" });
  link("bax", "george", "kin", { label: "Twins", certainty: "canonical" });
  link("emlyn", "ieuan", "kin", { label: "Twins", certainty: "canonical" });
  link("ambrosius", "emlyn", "patronage", { label: "Master of the apprentice", certainty: "canonical" });
  link("winker", "bax", "patronage", { label: "Frees the fox, gives the sword", certainty: "canonical" });
  link("orizia", "bax", "patronage", { label: "Her help with the house", certainty: "canonical" });
  link("zwart", "toby", "bond", { label: "Keeps the hound", certainty: "canonical",
    via: [[50, 114], [50, 348]] });
  link("george", "nicholas", "bond", { label: "Frees him once, shuts him back", certainty: "canonical" });
  link("nicholas", "trunk", "possession", { label: "Confined in the trunk", certainty: "canonical" });
  link("bax", "doris", "liaison", { label: "Ends in Letter 40", certainty: "canonical" });
  link("george", "millie", "professed", { label: "The last letter proposes travel", certainty: "disputed" });
  link("bax", "george", "substitution", { label: "Letter 44 in Bax’s hand?", certainty: "disputed",
    note: "The closing letter is signed George and addressed to Millie. The reread argues Bax wrote it. The signature stays as printed." });
  link("shell", "bax", "bond", { label: "Cellmates", certainty: "canonical" });

  const drawn = t.layout();
  if (drawn.crossings.length) throw Error("The tree crosses: " + drawn.crossings.join("; "));
  const ROW = bands(ROWS, ["The parents, in two worlds", "The twins, and the house’s others", "The correspondents, and the trunk"], { half: 104 });

  return {
    id: "sorcerers-house-genealogy", name: "The Sorcerer’s House · The Families", title, author, category, companion,
    preview: [0, 0, 1400, 960], layout: "dense", brief,
    note: "Three pairs of twins, two men in one name, and one signature in dispute. The Dunns raised Bax and George; the Blacks kept Emlyn and Ieuan; Martha belongs to both families, and so does the house.",
    sources: [print("Letters 1–44"), REACTOR, DEED, print("Letter 5"), print("Letter 7"), print("Letter 9"),
      print("Letter 31"), print("Letter 34"), print("Letter 36"), print("Letter 41"), DUCHY_34_37, DUCHY_41_44, PW],
    geography: {
      chart: "genealogy", cartouche: [700, 40], brief,
      houses: [
        { id: "black", name: "Black", color: "#5a4a3a" }, { id: "dunn", name: "Dunn", color: "#3f5f7a" },
        { id: "faerie", name: "Of Faerie", color: "#3b6e58" }, { id: "town", name: "Medicine Man", color: "#55606e" },
      ],
      bands: ROW, nodes: drawn.nodes, unions: drawn.unions, edges: drawn.edges,
      keyLabels: { substitution: "One name signed for another", possession: "Confined in the trunk" },
      dynamic: {
        presets: [
          { id: "old-nick-vs-nicholas", label: "Old Nick vs. Nicholas", mode: "cone", focusId: "zwart", direction: "both", depth: 2, showForms: true,
            note: "Expands Zwart Black’s four names and disguises (Mr. Black, Old Nick, inferred Goldwurm) across his family while Nicholas remains outside his lineage." },
          { id: "hidden-parents", label: "The hidden parents", mode: "cone", focusId: "bax", direction: "ancestors", depth: 2,
            note: "Traces Bax’s adoptive Dunns alongside his hidden biological parents Martha Murrey and Zwart Black." },
          { id: "letter-44-dispute", label: "The disputed signature", mode: "cone", focusId: "george", direction: "both", depth: 1,
            note: "Focuses on George Dunn, his twin Bax’s disputed substitution edge, Millie, and Nicholas." },
        ],
      },
      annotations: [
        { at: [1024, 96], width: 326, kind: "note", title: "Named for",
          text: "The Dunns raised the twins and named them: Bax for an aunt Carla Baxter, George for an uncle George. The house comes to Bax from the other side of his family, unexplained until Letter 34." },
        { at: [1024, 336], width: 326, kind: "note", title: "Two men, not one",
          text: "Old Nick the butler is Zwart Black in a disguise he drops in Letter 41, golden staff in hand. Nicholas is another man entirely: a vampire who travels in the trunk of the antique car. Winker the foxwoman is not Emlyn." },
        { at: [1024, 558], width: 326, kind: "note", title: "The estate",
          text: "Bax’s name is on the deed before he has bought anything, p. 20. Martha shows him in Letter 2 and explains in Letter 34. In Letter 41 Zwart and Martha return to Faerie, and the last letter tells Millie that Bax has left for it." },
      ],
    },
    places: { regions: regions(ROW) },
    books: [{
      title, sources: [print("Letters 1–44"), REACTOR, DEED, print("Letter 5"), print("Letter 7"), print("Letter 9"),
        print("Letter 31"), print("Letter 34"), print("Letter 36"), print("Letter 41"), DUCHY_34_37, DUCHY_41_44, PW],
      limits: "What the letters say outright is drawn solid; Goldwurm stays an inference and Letter 44 a dispute. The Dunns are drawn as one house, not as two people. Nothing here settles who wrote the last letter.",
      routes: [
        { name: "The hidden parents", stops: ["The Dunns", "Bax Dunn", "Zwart Black", "Martha Murrey", "Emlyn"], refs: [1, 7, 9],
          note: "Raised by the Dunns, Bax learns in Letter 34 that the house came from Martha, and in Letter 41 that Zwart is his father. He and George hang from the Dunns, not the Blacks, until the letters give them back." },
        { name: "The last signature", stops: ["Bax Dunn", "George Dunn", "Millie"], refs: [0, 11, 12],
          note: "Fourteen letters from Bax go unanswered; the challenge in Letter 37 is George’s only uncontested word. The last letter bears his name and proposes travel with Millie. The reread argues Bax wrote it; the signature stays as printed." },
        { name: "The master and his hound", stops: ["Zwart Black", "Toby"], refs: [8, 9],
          note: "The butler Bax takes on in Letter 18 keeps a hound. He speaks of Zwart in Letter 36, and drops the Old Nick disguise with a golden staff on the night of the siege." },
        { name: "The trunk and its vampire", stops: ["George Dunn", "Nicholas", "The trunk"], refs: [6, 9, 11],
          note: "George opens the trunk in Letter 31 and chases Nicholas indoors. On the night of the siege George, Doris and Madame Orizia shut him back in, and Nicholas calls Bax on Doris’s phone." },
        { name: "Martha’s two families", stops: ["Thelma Naber", "Martha Murrey", "Zwart Black", "Emlyn", "Ambrosius"], refs: [2, 5, 7, 9, 10],
          note: "Martha shows the deed in Letter 2 and explains her own decision in Letter 34. She is Thelma Naber’s twin, eloped to Faerie with Zwart, and raised Emlyn and Ieuan there. Emlyn’s master is Ambrosius." },
        { name: "The cellmate and the agent", stops: ["Shell", "Bax Dunn", "Doris Griffin"], refs: [0, 1],
          note: "The first letter goes to Shell from Room 12 of the Riverman Inn. From prison he passes on Iron Mike’s story of Skotos and advice for the duel. Doris sends Bax to Martha, then writes her farewell." },
        { name: "The foxwoman", stops: ["Winker Inari", "Bax Dunn"], refs: [3, 6],
          note: "Freed from the cage in the attic, Winker leads Bax through the upstairs window into Faerie and gives him the Fox Sword. She is no one’s twin and not Emlyn." },
        { name: "Emlyn and Ieuan", stops: ["Emlyn", "Ieuan"], refs: [4, 5],
          note: "The letters mistake Ieuan for Emlyn more than once. Ieuan attacks Bax in the dark of the house; Emlyn teaches the rings and speaks for Ambrosius against Goldwurm." },
      ],
    }],
  };
}

// ---- the runner ----

const SHEETS = [elevation, letters, timeline, genealogy];
const want = process.argv[2] || null;
let written = 0;
for (const make of SHEETS) {
  const sheet = make();
  if (want && path.basename(want) !== sheet.id) continue;
  const dir = want || path.resolve(__dirname, "../../data", sheet.id);
  const { bytes, limit } = writeSheet(dir, sheet);
  assert.ok(bytes < limit, sheet.id + " takes " + bytes + " of " + limit);
  const legacy = path.join(dir, "sh-01.json");
  if (sheet.id === "sorcerers-house" && fs.existsSync(legacy)) fs.rmSync(legacy);
  written++;
  console.log(sheet.id, bytes, "of", limit);
}
if (want && !written) throw Error("No sheet is called " + want);
