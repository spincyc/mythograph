// node tools/generators/sorcerers-house.js [data/sorcerers-house[-letters|-genealogy]]
// Emits the three World-Native sheets of The Sorcerer’s House group:
//   sorcerers-house            elevation   Black House, cut open, with its garage and its window on Faerie
//   sorcerers-house-letters    board       the 44 letters and the Compiler’s Note, two cursors, one dispute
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
const { correspondenceComb } = require("../kit/board");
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
// index in research/chronology/order-late-reports.json and the letter titles
// the timeline carried. "out" is Bax writing, "in" is Bax reading.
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
const CLAP = "#f2ead8", MASON = "#b3a78f", ROOF_T = "#7a5a40", GREEN = "#7fae7a", DEEPGREEN = "#5f9a5a", GOLD = "#d9a93c";

// A sawtooth flight from (x, y) to (x + w, y - h): steps both drawn as one wall.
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
// bands are the room edges from the left wall to the right, so the rooms are
// the pairs between them; a pier with an open doorway stands between two rooms.
function storey(bands, top, bottom, tints) {
  const parts = [];
  bands.slice(0, -1).forEach((edge, i) => {
    const next = bands[i + 1];
    parts.push(K.shape(K.box(edge, top, next - edge, bottom - top), "cutaway", tints[i % tints.length]));
    if (i < bands.length - 2) parts.push(
      K.shape(K.box(next - 5, bottom - 104, 10, 104), "interior", K.shade(tints[(i + 1) % tints.length], 0.7)),
      K.shape(K.box(next - 5, top, 10, bottom - top - 104), "masonry", MASON));
  });
  return parts;
}

function elevation() {
  const SCALE = 1.5;
  const DOWN = ["#efe4c6", "#e8ddc0", "#f0e2c2", "#ead8b4", "#e4d2ac", "#eadfc0"];
  const UP = ["#eee6cc", "#e6dcc0", "#ece2c4", "#e8ddbe", "#f0e8ce"];

  // 1. A summer afternoon. The hill on the left carries the inn; the road runs
  // down it for half a mile, drawn short to say it is long.
  const sky = [
    K.shape(K.box(0, 0, 1400, GROUND), "interior", "#c3ccd1"),
    K.sun(92, 86, 26),
    K.cloud(430, 110, 120, 10, "#ccd5d7"), K.cloud(760, 70, 96, 9, "#d2dadc"), K.cloud(1010, 66, 88, 8, "#ccd5d7"),
    F.bird(540, 130, { scale: 1 }), F.bird(580, 148, { scale: 0.8, flip: true }), F.bird(900, 92, { scale: 0.7 }),
    // the hearth is lit, so the chimney breathes; the afternoon drifts it east
    K.cloud(716, 126, 46, 7, "#d7dbdd"), K.cloud(742, 100, 32, 5, "#dee2e4"), K.cloud(762, 82, 20, 4, "#e4e7e8"),
  ];
  const hillPts = K.smooth([[0, 430], [90, 452], [170, 532], [250, 660], [330, 762], [520, 770], [1000, 768], [1400, 772]], 24);
  const land = [
    K.ground(hillPts, 960, { tint: "#8f8068" }),
    K.strata([[0, GROUND], [1400, GROUND]], 960, [0, 120], { tints: ["#857660", "#786a57"], seed: 4 }),
    B.house(150, 508, { w: 66, floors: 2, floor: 24, lit: true, tint: "#d8c8a8", roofTint: "#6a5a48" }),
    K.line([[150, 540], [150, 552]], 1), K.shape([[150, 552], [172, 552], [172, 566], [150, 566]], "interior", "#8a6a2e"),
    K.shape([[128, 512], [176, 566], [150, 640], [222, 706], [288, 768], [306, 768], [244, 700], [166, 628], [196, 560], [150, 508]], "interior", "#a89a80"),
    F.tree(54, 470, { scale: 1.6, seed: 2 }), F.tree(238, 626, { scale: 1.4, seed: 5 }), F.tree(64, 646, { scale: 1.2, seed: 7 }),
    F.tree(30, 296, { scale: 1.8, seed: 11 }), F.tree(250, 736, { scale: 1.1, seed: 13 }),
  ];

  // 2. The house: white walls left and right, the front cut away, five rooms
  // down and four up, a bath on each floor, the attic and the cellar.
  const shell = [
    K.shape(K.box(296, 764, 668, 12), "foundation", "#97a09c"),
    K.shape(K.box(LEFT, EAVES, WALL, 410), "masonry", CLAP),
    K.shape(K.box(RIGHT, EAVES, WALL, 218), "masonry", CLAP),
    K.shape(K.box(RIGHT, 546, WALL, 224), "masonry", CLAP),
    K.window(RIGHT, 468, WALL, 78, { tint: GREEN }),
    K.shape(K.box(LEFT, FLOOR, 668, 10), "masonry", MASON),
    K.shape(K.box(LEFT, CEIL, 668, 8), "masonry", MASON),
    K.roof(292, EAVES, 676, EAVES - RIDGE, { style: "gable", tint: ROOF_T, over: 4, courses: true }),
    K.shape(K.box(712, 148, 16, 72), "masonry", "#8a7a62"), K.shape(K.box(708, 140, 24, 8), "masonry", "#8a7a62"),
    K.place(K.shape(K.box(0, 0, 10, 106), "interior", "#a98a5c"), 302, 672, { turn: -28 }),
    K.shape([[316, 386], [316, 262], [630, 134], [944, 262], [944, 386]], "cutaway", "#ece6d2"),
  ];
  const rooms = [
    storey([IN_R, 450, 500, 620, 720, 860, IN_L], F1, GROUND, DOWN),
    storey([IN_R, 490, 560, 700, 830, IN_L], F2, FLOOR, UP),
    flight(388, GROUND, 50, 190, 10, "#cbb896"),
    K.line([[884, 560], [884, 392]], 1.4, "deck"), K.times(6, (i) => K.line([[878, 554 - i * 26], [890, 554 - i * 26]], 0.9)),
    F.hearth(560, 766, { scale: 2.4 }), F.fire(560, 748, { scale: 2 }),
    F.table(388, 764, { scale: 2 }), F.chair(420, 764, { scale: 2 }),
    F.table(668, 764, { scale: 2.4 }), F.chair(640, 764, { scale: 2, flip: true }), F.chair(696, 764, { scale: 2 }),
    F.shelf(792, 762, { scale: 2.4, of: "bottles", w: 30, rows: 4 }), F.barrel(836, 764, { scale: 2.6 }),
    F.chest(908, 764, { scale: 2.4 }),
    F.bed(402, 578, { scale: 3 }), F.chair(600, 578, { scale: 2.2 }), F.chest(786, 578, { scale: 2.2 }),
    F.chair(902, 578, { scale: 2.2 }),
    // the attic cage, its door swung wide, and the fox who was in it
    K.times(9, (i) => K.line([[702 + i * 18, 302], [702 + i * 18, 386]], 0.9, "rail")),
    K.line([[700, 302], [860, 302]], 1.2, "rail"), K.line([[700, 386], [860, 386]], 1.2, "rail"),
    K.place(K.group(K.times(5, (i) => K.line([[(i * 17) - 34, 0], [(i * 17) - 34, -84]], 0.9, "rail"))), 866, 386, { turn: 24 }),
    // the cellar, dark, and the trap at the mouth of its stair
    K.shape(K.box(IN_R, 790, IN_L - IN_R, 148), "cutaway", "#4a4238"),
    flight(742, 936, -34, 140, 7, "#3d362e"),
    K.shape(K.box(726, 782, 30, 9), "interior", "#a98a5c"), K.line([[726, 791], [756, 786]], 1.1),
  ];

  // 3. The garage, set apart, with the antique car and the trunk.
  const garage = [
    K.shape(K.box(1090, 600, 260, 170), "masonry", "#d8cdb4"),
    K.roof(1084, 600, 272, 40, { style: "gable", tint: "#6a5a48", over: 4, courses: true }),
    K.shape(K.opening(1108, 640, 116, 130), "interior", "#5a4f42"),
    K.shape(K.box(1224, 640, 26, 130), "masonry", "#c9bda0"),
    K.shape([[1130, 766], [1130, 744], [1150, 738], [1152, 724], [1176, 724], [1178, 740], [1206, 744], [1208, 766]], "interior", "#6a5a48"),
    K.shape(K.ring(1146, 764, 9, 2.6, 10), "interior", "#4a423a"), K.shape(K.ring(1192, 764, 9, 2.6, 10), "interior", "#4a423a"),
    K.shape(K.ring(1128, 748, 2.4, 1.4, 8), "metal", "#c9b06a"), K.shape(K.ring(1208, 748, 2.4, 1.4, 8), "metal", "#c9b06a"),
    F.chest(1112, 766, { scale: 2.4 }),
  ];

  // 4. Faerie past the window: a pale country with no Michigan ground in it,
  // a white deer far off, the light it lays on the sill.
  const faerie = [
    K.shape(K.box(1000, 160, 386, 400), "glass", "#dce8d4"),
    K.shape(K.box(1000, 544, 386, 16), "glass", "#cfe0c6"),
    F.tree(1058, 548, { scale: 1.2, seed: 3, tint: "#9ec49a" }), F.tree(1120, 552, { scale: 0.9, seed: 8, tint: "#b2d0ae" }),
    F.tree(1180, 546, { scale: 0.7, seed: 4, tint: "#b2d0ae" }), F.tree(1258, 550, { scale: 0.65, seed: 10, tint: "#9ec49a" }),
    F.tree(1300, 550, { scale: 1.1, seed: 6, tint: "#9ec49a" }), F.tree(1352, 554, { scale: 0.8, seed: 9, tint: "#b2d0ae" }),
    K.shape([[1250, 420], [1244, 402], [1248, 392], [1242, 378], [1246, 366], [1250, 362], [1254, 366], [1258, 378], [1252, 392], [1256, 402], [1250, 420]], "interior", "#fbf8ee"),
    K.line([[1246, 364], [1242, 352]], 0.7), K.line([[1250, 362], [1250, 350]], 0.7), K.line([[1254, 364], [1258, 352]], 0.7),
    K.line([[1244, 402], [1236, 420]], 0.7), K.line([[1256, 402], [1264, 420]], 0.7),
    K.shape([[960, 468], [1000, 492], [1000, 544], [960, 546]], "glass", "#cfe0c6"),
    K.line([[966, 478], [996, 500]], 0.8, "guide"),
  ];

  // 5. The folding floor: the ground floor twice, rearranged between two of
  // Bax's counts. The second count is the book's own mystery, drawn as a guess.
  const inset = [
    K.shape(K.box(1000, 800, 386, 146), "interior", "#efe8d4"),
    K.times(6, (i) => K.shape(K.box(1012 + i * 28.6, 820, 28.6, 84), "cutaway", DOWN[i % DOWN.length])),
    K.line([[1012, 904], [1184, 904]], 0.9),
    K.times(8, (i) => K.shape(K.box(1202 + i * 23, 820, 23, 84), "cutaway", UP[(i + 2) % UP.length])),
    K.line([[1202, 904], [1386, 904]], 0.9),
  ];

  // 6. The people. Bax on his first night; Martha with the deed; Emlyn
  // startled; Old Nick and Toby; Winker; the siege on the yard.
  const fox = (x, y) => [
    F.person(x, y, { scale: 1.4, dress: "gown", tint: "#8a6a48", pose: "reach" }),
    K.shape([[x - 3, y - 128], [x - 8, y - 142], [x + 1, y - 132]], "interior", "#8a6a48"),
    K.shape([[x + 4, y - 128], [x + 10, y - 142], [x + 8, y - 130]], "interior", "#8a6a48"),
    K.shape([[x - 10, y - 44], [x - 26, y - 30], [x - 18, y - 12], [x - 8, y - 24]], "interior", "#a08058"),
  ];
  const people = [
    F.person(360, GROUND - 2, { scale: SCALE, pose: "walk", tint: "#5a6a7a", hat: "cap", hold: "book", flip: true }),
    F.person(322, GROUND - 2, { scale: SCALE, dress: "gown", tint: "#7a5a68", hat: "bun", pose: "hold" }),
    K.shape(K.box(330, 726, 9, 12), "interior", GOLD),
    F.person(620, FLOOR - 2, { scale: 1.4, pose: "spread", tint: "#6a5a48", hat: "hair" }),
    K.place(K.shape([[0, 0], [3, -30], [6, 0], [3, 8]], "metal", "#cfd4d8"), 648, 552, { turn: 58 }),
    K.shape(K.ring(598, 576, 4, 1.6, 8), "metal", GOLD), K.shape(K.ring(606, 574, 4, 1.6, 8), "metal", GOLD), K.shape(K.ring(602, 580, 4, 1.6, 8), "metal", GOLD),
    F.person(272, GROUND - 2, { scale: SCALE, dress: "cloak", tint: "#6b6255", hat: "brim" }),
    F.dog(252, GROUND - 2, { scale: 1.2, flip: true }),
    fox(774, 384),
    F.person(982, GROUND - 2, { scale: SCALE, tint: "#5a6a7a", pose: "point" }),
    F.person(1012, GROUND - 2, { scale: SCALE, dress: "gown", tint: "#7a4a4a", pose: "reach", flip: true }),
    F.person(1042, GROUND - 2, { scale: SCALE, dress: "robe", tint: "#4a5a6a", hat: "hood" }),
    F.person(1074, GROUND - 2, { scale: 1.6, dress: "robe", tint: "#3a3a3a", hat: "hood", pose: "stand" }),
    K.shape(K.box(1084, 700, 3, GROUND - 2 - 700), "metal", GOLD),
    K.shape(K.ring(1086, 695, 3.4, 2.6, 8), "metal", GOLD),
  ];

  const scene = K.group(sky, land, shell, rooms, garage, faerie, inset, people);

  const spot = {
    "The Riverman Inn": [[150, 506], [0, -40]], "The Road": [[204, 642], [30, 0]],
    "The Side Door": [[308, 720], [0, 34]], "The Hall": [[383, 712], [0, 30]],
    "The Kitchen": [[790, 700], [0, 30]],
    "The Stair": [[446, 660], [22, 0]], "Bax’s Bedroom": [[402, 548], [0, 26]],
    "The Upper Room": [[628, 548], [0, 26]], "The Window Room": [[884, 548], [0, 26]],
    "The Window": [[952, 507], [34, 0]], "Faerie": [[1192, 268], [0, 0]],
    "The Attic Cage": [[776, 344], [0, 36]], "The Attic Stair": [[884, 470], [30, 0]],
    "The Cellar": [[628, 884], [0, 0]], "The Cellar Trap": [[741, 800], [34, -8]],
    "The Garage": [[1218, 632], [0, -32]],
    "The Antique Car": [[1169, 738], [0, -24]], "The Trunk": [[1112, 740], [0, 20]],
  };
  const door = (a, b, via) => ({ from: a, to: b, via, mode: "land" });
  return {
    id: "sorcerers-house", name: "Black House · Medicine Man, Illinois", title, author, category, companion,
    layout: "dense", preview: [14, 14, 1372, 932], brief,
    note: "Bax writes to his brother from a house his name was already on. Five rooms down, four up, a cellar, a garage with a car older than the town, and one upstairs window that opens onto Faerie. The rooms rearrange between his counts; the second count in the folding floor is the book’s own mystery, drawn as a guess.",
    sources: [REACTOR, MACMILLAN, DEED, print("Letter 5"), print("Letter 14"), print("Letter 17"),
      print("Letter 20"), print("Letter 31"), print("Letter 34"), print("Letter 41"), print("Letter 42"), PW],
    geography: { chart: "elevation", horizon: GROUND, cartouche: [630, 64], brief, allEstimated: true,
      scale: { label: "Drawn in one cut, not to scale" } },
    scene,
    places: {
      settlements: Object.fromEntries(Object.entries(spot).map(([n, [at, offset]]) => [n, { at, offset }])),
      titles: {
        "Five rooms down and four up": { at: [630, 262], size: 13, kind: "chamber" },
        "Half a mile to the Riverman Inn": { at: [150, 420], size: 12, kind: "polity" },
        "The folding floor, both counts": { at: [1192, 934], size: 12, kind: "chamber" },
      },
      details: {
        "Room 12": { at: [150, 508], minZoom: 1.8, offset: [0, 44] },
        "The deed, p. 20": { at: [330, 726], minZoom: 2, offset: [22, -12] },
        "The Longlight falls": { at: [648, 556], minZoom: 2.2, offset: [26, -16] },
        "The Triannulus": { at: [602, 578], minZoom: 2.4, offset: [0, 22] },
        "Toby": { at: [252, 768], minZoom: 2, offset: [0, 18] },
        "The white deer": { at: [1250, 424], minZoom: 1.8, offset: [0, 30] },
        "The trunk, once open": { at: [1112, 740], minZoom: 2, offset: [-4, -20] },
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
      door("The Garage", "The Antique Car", [[1160, 726]]), door("The Antique Car", "The Trunk", [[1146, 744]]),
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

// ---- the letters board: the correspondence comb ----

// Where letter N stands on the spine.
const X = (n) => round(80.4 + (n - 1) * 28.8);
const SPINE = 468, DOT_Y = 427;
const PARTY = { Shell: "teal", George: "red", Millie: "rose", Orizia: "blue", Doris: "orange" };
const FEATURED = new Set([2, 5, 17, 18, 20, 24, 25, 26, 28, 31, 34, 41, 42]);

function letters() {
  const spec = [];

  // The comb itself: one dot a letter, gold where Bax writes, ringed where he
  // reads, diamonds for the two letters that stand apart from the exchange.
  // The parties get summary cards, not a thicket of links: the tints carry
  // the hand, the cards name its letters.
  const comb = correspondenceComb({
    box: [70, 404, 1260, 46], gap: 8, defaultTint: "gold",
    letters: LETTERS.map(([n, way, party, name, note, refs]) => ({
      id: "l" + String(n).padStart(2, "0"), r: n === 44 || n === 37 ? 7 : FEATURED.has(n) ? 6.2 : 4.6,
      shape: way === "out" ? "circle" : n === 37 || n === 44 ? "diamond" : "ring",
      tint: n === 44 ? "violet" : way === "out" ? "gold" : PARTY[party],
      name: "Letter " + n + " · " + name, note, locator: "Letter " + n, refs, books: [title],
      ...(n === 44 && { when: { hypothesis: "bax-wrote-44", tint: "rose" } }),
      ...(n === 2 && { lens: "deed" }), ...(n === 34 && { lens: "deed" }),
    })),
  });
  spec.push(...comb);

  // The two counts and the compiler, where the reading starts and ends.
  spec.push({ mark: "card", id: "bax-count", box: [64, 48, 330, 88], title: "Bax writes 43 of 44",
    text: "29 letters out, 14 in, one signed for someone else.", shape: "round", tint: "ink",
    name: "The count", locator: "Letters 1–44", refs: [0], books: [title],
    note: "Every one of the first 43 letters goes to Bax or comes from him. The 44th is addressed to Millie." });
  spec.push({ mark: "card", id: "silence", box: [1006, 48, 330, 88], title: "Fourteen letters, no reply",
    text: "George answers once: the challenge, Letter 37.", shape: "round", tint: "red",
    name: "The silence", locator: "Letters 2–41", refs: [0, 5], books: [title],
    note: "Bax sends George fourteen letters. The one word back is the duel challenge in Letter 37. Then the name George returns on Letter 44, attached to a promise of travel." });
  spec.push({ mark: "card", id: "compiler", box: [70, 530, 262, 88], title: "Compiler’s Note",
    text: "p. 299 · the letters in their order, the last one left unsettled.", shape: "page", tint: "ink",
    name: "The Compiler’s Note", locator: "Compiler’s Note", refs: [4], books: [title],
    note: "The compiler prints the letters as they came and closes with a note of his own. It leaves the authorship of Letter 44 open." });

  // Who Bax writes to, above the spine, and who writes back, below it: one
  // card a hand, its letters named.
  const out = [
    ["hub-shell-out", "Shell · 7 out", "teal", "1·3·10·15·21·27·35", "Shell’s letters out",
      "From Room 12 of the Riverman Inn, Bax’s first letter goes to Shell. Prison advice and childhood follow.", "Letters 1–35", [0]],
    ["hub-george-out", "George · 14 out", "red", "2·4·5·7·8·9·11·12·14·20·23·28·36·41", "George’s letters out",
      "Fourteen letters to George, in jail and then on bail. The challenge in Letter 37 is the only answer they get.", "Letters 2–41", [0]],
    ["hub-millie-out", "Millie · 7 out", "rose", "17·18·22·26·31·34·38", "Millie’s letters out",
      "Millie opens a private exchange in Letter 16; Bax answers her seven times.", "Letters 17–38", [0]],
    ["hub-orizia-out", "Orizia · 1 out", "blue", "25, the drive back from dinner", "Orizia’s letter out",
      "One letter to Madame Orizia: the drive back from the Lakeshore dinner, and Mary King on the road.", "Letter 25", [0]],
  ];
  const into = [
    ["hub-shell-in", "Shell · 5 in", "teal", "6·13·24·32·39", "Shell’s letters in",
      "Shell answers from prison: a lawyer, a warning about Bax’s love life, Iron Mike’s story of Skotos, p. 197, and advice for the duel.", "Letters 6–39", [0, 2]],
    ["hub-millie-in", "Millie · 3 in", "rose", "16·30·33", "Millie’s letters in",
      "Millie warns Bax that George means to confront him, reports his release on bail, and sends her photograph.", "Letters 16–33", [0]],
    ["hub-orizia-in", "Orizia · 3 in", "blue", "19·29·43", "Orizia’s letters in",
      "Madame Orizia offers her help with the house at Millie’s suggestion, plans her visit, and encloses her bill.", "Letters 19–43", [0]],
    ["hub-george-in", "George · 1 in", "red", "37, the duel challenge", "George’s letter in",
      "George writes from Faerie: he means to rule it, and challenges Bax to a duel. His only uncontested word in the book.", "Letter 37", [0]],
    ["hub-doris-in", "Doris · 2 in", "orange", "40·42", "Doris’s letters in",
      "Doris writes a farewell, then explains how she helped shut Nicholas into his trunk while Bax was on the strip.", "Letters 40–42", [0]],
  ];
  out.forEach(([id, card, tint, text, name, note, loc, refs], i) =>
    spec.push({ mark: "card", id, box: [70 + i * 314, 180, 296, 54], title: card, text, shape: "round", tint,
      name, note, locator: loc, refs, books: [title] }));
  into.forEach(([id, card, tint, text, name, note, loc, refs], i) =>
    spec.push({ mark: "card", id, box: [70 + i * 199, 690, 181, 54], title: card, text, shape: "round", tint,
      name, note, locator: loc, refs, books: [title] }));

  // The order of the print, a ruler over the spine.
  spec.push({ mark: "axis", from: [80.4, 282], to: [1320.3, 282], range: [1, 44], side: "below", size: 13,
    label: "Print order", ticks: [1, 5, 10, 15, 20, 25, 30, 35, 40, 44].map(n => [n, String(n)]) });

  // The nights the letters tell: the event cursor, where it pulls apart from
  // the report. The Lakeshore dinner is told across three letters with
  // Shell’s Iron Mike report between them; the Chinese restaurant is another
  // dinner; the siege and Doris’s return are two letters about two nights.
  const night = (id, at, label, tint, note, loc, refs) =>
    spec.push({ mark: "dot", id, at, r: 6.5, shape: "square", tint, label, side: "below",
      name: label, note, locator: loc, refs, books: [title], lens: "events" });
  const toNight = (n, id, tint, via) => spec.push({ mark: "link", from: "l" + String(n).padStart(2, "0"), to: id,
    bend: "arc", via, tint, weight: 1.2, line: "solid", lens: "events" });
  night("night-lakeshore", [750, 630], "One dinner, one drive", "teal",
    "The Lakeshore dinner and the drive home, told across Letters 23, 25 and 26. Letter 24 between them is Shell writing about Iron Mike, p. 197.", "Letters 23–26", [0, 2]);
  night("night-jacobs", [870, 630], "A different dinner", "teal",
    "Jake Jacobs tells the age of Black House over Chinese food. Letter 28 is another night, not the Lakeshore dinner.", "Letter 28", [0]);
  night("night-siege", [1100, 630], "The night of the siege", "red",
    "Lupine’s pelt, the trunk shut, Zwart’s golden staff: Bax reports it all in Letter 41, and Nicholas calls on Doris’s phone.", "Letter 41", [0]);
  night("night-doris", [1220, 630], "Doris’s own account", "orange",
    "Letter 42 is Doris’s separate report: her apology, and how she helped shut the trunk while Bax was on the strip.", "Letter 42", [0]);
  toNight(23, "night-lakeshore", "teal", [[740, 530]]);
  toNight(25, "night-lakeshore", "teal", [[768, 535]]);
  toNight(26, "night-lakeshore", "teal", [[790, 540]]);
  toNight(28, "night-jacobs", "teal", [[872, 530]]);
  toNight(41, "night-siege", "red", [[1140, 600]]);
  toNight(42, "night-doris", "orange", [[1250, 550]]);

  // The chains the letters carry: the deed, the duel, the signature, and the
  // one link that runs backwards.
  spec.push({ mark: "link", id: "deed-chain", from: "l02", to: "l34", bend: "arc", via: [[X(18), 340]],
    tint: "gold", weight: 2.6, label: "The deed, shown then explained", side: "on", lens: "deed",
    name: "The deed chain", locator: "Letters 2 and 34", refs: [1], books: [title],
    note: "Martha shows Bax his name on the deed in Letter 2, p. 20, and explains in Letter 34 why it was ever there. Letter 42 keeps out of it." });
  spec.push({ mark: "link", id: "duel-chain", from: "l37", to: "l44", bend: "arc", via: [[1218, 530]],
    tint: "violet", weight: 1.6, line: "dashed", label: "The duel", side: "on",
    name: "The duel and the last letter", locator: "Letters 37 and 44", refs: [0], books: [title],
    note: "George’s challenge in Letter 37 is his only uncontested word. The closing letter proposes travel with Millie." });
  spec.push({ mark: "link", id: "who-signs", from: "l41", to: "l44", bend: "arc", via: [[1275, 575]],
    tint: "violet", weight: 1.8, line: "dashed", label: "Who signs?", side: "on",
    name: "From the call to the signature", locator: "Letters 41 and 44", refs: [0], books: [title],
    note: "Nicholas calls Bax on Doris’s phone in Letter 41. The reread argues the same hand, Bax’s, wrote Letter 44 in George’s name." });
  spec.push({ mark: "link", id: "doris-back", from: "l42", to: "l41", arrow: "start", bend: "arc", via: [[1246, 470]],
    tint: "teal", weight: 1.6,
    name: "Doris reaches back", locator: "Letters 42 and 41", refs: [0], books: [title],
    note: "Doris’s Letter 42 reports the same night Bax reports in Letter 41: the trunk shut at Black House while he was on the strip. Her letter runs backwards to his." });

  // Letter 44, as printed and under the hypothesis. The signature never changes.
  spec.push({ mark: "card", id: "as-printed", box: [1080, 760, 298, 100], title: "As printed: George to Millie",
    text: "Home! · p. 295 · the compiler prints it as George’s.", shape: "page", tint: "violet",
    name: "Letter 44 as printed", locator: "Letter 44", refs: [0], books: [title],
    note: "Signed George and addressed to Millie, the closing letter tells her Bax has left for Faerie and proposes travel with her.", when: { hypothesis: "bax-wrote-44", show: "hide" } });
  spec.push({ mark: "card", id: "bax-pen", box: [1080, 760, 298, 100], title: "Suppose it’s Bax",
    text: "The reread’s case: Bax, in George’s name.", shape: "page", tint: "rose", line: "dashed",
    name: "The hypothesis", locator: "Letter 44", refs: [3], books: [title],
    note: "The closing letter echoes Bax’s voice and his books. The Duchy of Cumberbatch argues Bax wrote it. The signature stays as printed.",
    when: { hypothesis: "bax-wrote-44", show: "only" } });
  spec.push({ mark: "link", id: "bax-hand", from: "l44", to: "bax-pen", bend: "arc",
    via: [[1360, 620]], tint: "rose", weight: 1.4, line: "dashed",
    name: "Letter 44 in Bax’s hand, argued", locator: "Letter 44", refs: [3], books: [title],
    note: "Under the hypothesis, the closing letter belongs with Bax’s outgoing 29.",
    when: { hypothesis: "bax-wrote-44", show: "only" } });

  spec.push({ mark: "key", at: [70, 850], title: "The 44 letters", columns: 2,
    items: [
      { text: "Bax writes out", tint: "gold", shape: "circle" },
      { text: "In to Bax, by its writer", tint: "blue", shape: "ring" },
      { text: "George’s only word", tint: "red", shape: "diamond" },
      { text: "The last letter, disputed", tint: "violet", shape: "diamond" },
    ] });

  return {
    id: "sorcerers-house-letters", name: "The Sorcerer’s House · Forty-Four Letters", title, author, category, companion,
    preview: [0, 0, 1400, 960], brief,
    note: "Bax writes or receives 43 of the 44 letters: 29 out, 14 in. George never answers fourteen of them; his challenge in Letter 37 is his only word. Letter 44 is signed George and addressed to Millie; the reread argues Bax wrote it. The signature stays as printed.",
    sources: [print("Letters 1–44"), DEED, IRON_MIKE, DUCHY_41_44, print("Compiler’s Note"), PW],
    geography: {
      chart: "diagram", archetype: "board", cartouche: [700, 100], brief,
      hypotheses: [{ id: "bax-wrote-44", label: "Suppose it’s Bax", default: false,
        note: "The reread argues Bax wrote the closing letter in George’s name. The compiler prints it as George’s; the signature stays as printed." }],
      spec,
      dynamic: {
        defaultMode: "letters",
        modes: [
          { id: "letters", label: "All letters", note: "The comb as the compiler bound it." },
          { id: "events", label: "Report and event", note: "The nights the letters tell, where they pull apart from the order of the reports." },
          { id: "deed", label: "The deed chain", note: "Letter 2 and Letter 34, and the name already on the deed." },
          { id: "dispute", label: "The last letter", note: "Letter 44 as printed, and the case for Bax’s hand." },
        ],
        lenses: [
          { id: "events", label: "Event nights", note: "The Lakeshore dinner told three times, another dinner, and two letters about two nights." },
          { id: "deed", label: "The deed", note: "Letters 2 and 34 light, Letter 42 stays dim." },
        ],
        presets: [
          { id: "report-vs-events", label: "Report dates against event nights", mode: "events", lens: "events",
            note: "The Lakeshore dinner is told across Letters 23, 25 and 26, with Shell on Iron Mike between them, p. 197. Letter 28 is another dinner. Letters 41 and 42 keep two nights apart." },
          { id: "deed-trace", label: "The deed: Letter 2 to Letter 34", mode: "deed", lens: "deed", focusId: "l02",
            note: "Tracing the deed highlights Letters 2 and 34 while Letter 42 stays dim." },
          { id: "trace-letter-44", label: "Who wrote Letter 44?", mode: "dispute", focusId: "l44",
            note: "Millie writes privately to Bax and George writes once in Letter 37. The closing letter to Millie bears George’s name. Did George write it, or Bax posing as him?" },
          { id: "george-silence", label: "Fourteen letters, no reply", mode: "letters", focusId: "hub-george-out",
            note: "Bax sends George fourteen letters and hears nothing until the challenge in 37." },
        ],
        clickAction: "trace",
      },
    },
    places: { settlements: {}, titles: {} },
    passages: [],
    books: [{ title, sources: [print("Letters 1–44"), DEED, IRON_MIKE, DUCHY_41_44, print("Compiler’s Note"), PW], routes: [],
      limits: "The order is the compiler’s: the letters as bound, not the nights they tell. Senders and recipients follow the letter index; Letter 29’s addressee is read as Bax. The authorship of Letter 44 is drawn as a dispute, not settled." }],
  };
}

// ---- the genealogy: the twins, the disguises, the estate ----

function genealogy() {
  const ROWS = [190, 420, 650];
  const t = tree({ rows: ROWS, gap: 14, couple: 36 });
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
    // North-west elbow shared with Toby, then under the first row into Bax.
    via: [[60, 120], [130, 470], [424, 470]] });
  link("martha", "bax", "secret-parent", { label: "Mother, hidden", certainty: "canonical" });
  // The hidden parents reach George as two nested arms over the top right, so
  // their chords cross nothing: Zwart swings outside and enters George’s card
  // from the upper right, Martha inside his arm and to its left.
  link("zwart", "george", "secret-parent", { label: "Father, hidden", certainty: "canonical",
    via: [[280, 100], [950, 100], [950, 343], [690, 388], [650, 402]] });
  link("martha", "george", "secret-parent", { label: "Mother, hidden", certainty: "canonical",
    via: [[430, 130], [870, 130], [870, 320], [620, 402]] });
  link("dunns", "bax", "adoptive", { label: "Raised him", certainty: "canonical" });
  link("dunns", "george", "adoptive", { label: "Raised him", certainty: "canonical" });
  link("martha", "thelma", "kin", { label: "Twins", certainty: "canonical" });
  link("bax", "george", "kin", { label: "Twins", certainty: "canonical" });
  link("emlyn", "ieuan", "kin", { label: "Twins", certainty: "canonical" });
  link("ambrosius", "emlyn", "patronage", { label: "Master of the apprentice", certainty: "canonical" });
  link("winker", "bax", "patronage", { label: "Frees the fox, gives the sword", certainty: "canonical" });
  link("orizia", "bax", "patronage", { label: "Her help with the house", certainty: "canonical" });
  link("zwart", "toby", "bond", { label: "Keeps the hound", certainty: "canonical",
    via: [[60, 120]] });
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
      annotations: [
        { at: [990, 96], width: 300, kind: "note", title: "Named for",
          text: "The Dunns raised the twins and named them: Bax for an aunt Carla Baxter, George for an uncle George. The house comes to Bax from the other side of his family, unexplained until Letter 34." },
        { at: [990, 296], width: 300, kind: "note", title: "Two men, not one",
          text: "Old Nick the butler is Zwart Black in a disguise he drops in Letter 41, golden staff in hand. Nicholas is another man entirely: a vampire who travels in the trunk of the antique car. Winker the foxwoman is not Emlyn." },
        { at: [990, 566], width: 300, kind: "note", title: "The estate",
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

const SHEETS = [elevation, letters, genealogy];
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
