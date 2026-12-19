// node tools/generators/sorcerers-house.js [data/sorcerers-house[-letters|-timeline|-genealogy]]
// Emits the four World-Native sheets of The Sorcerer’s House group:
//   sorcerers-house            elevation   Black House, cut open, with its garage and its window on Faerie
//   sorcerers-house-letters    board       the 44 letters around Bax’s central seal, and Letter 44 out of place
//   sorcerers-house-timeline   timeline    story chronology vs. print order across 47 canonical beats
//   sorcerers-house-genealogy  genealogy   the twins, the disguises, GEAS Inc., and the estate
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

// Track B primary-text print citations (Tor Books, 2010 first edition,
// ISBN 978-0-7653-2458-0; Letters 1–44 pp. 9–297, Compiler’s Note pp. 299–300,
// Significant Names pp. 301–302). Zero blog summaries or snippet-locked URLs.
const print = (loc) => `Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), ${loc}`;

// The 44 letters: sender, recipient, title and one line each, verified against
// the Tor Books 2010 first edition. "out" is Bax writing, "in" is Bax reading,
// "x" is the disputed closing letter (“Home!”, pp. 295–297) signed George.
const LETTERS = [
  [1, "out", "Shell", "Bax Writes to Shell", "Fresh out of prison, Bax writes from Room 12 of the Riverman Inn on notebook paper, short of cash (pp. 9–10).", [0]],
  [2, "out", "George", "The Deed to Black House", "Startling Emlyn out an upstairs window (p. 15), Bax is sent by Doris to Martha Murrey, who shows him his own name already on Mr. Black’s deed (p. 20).", [0, 1]],
  [3, "out", "Shell", "Repairs at Black House", "Bax tells Shell that Black House is deeded to him, describes repairs, and keeps looking for work (pp. 23–24).", [0]],
  [4, "out", "George", "Three Fish & a Ring", "Testing the three-ringed Triannulus Emlyn dropped, Bax gets three fish and cuts a strange gold ring from the third (pp. 25–29).", [0]],
  [5, "out", "George", "Bax Frees a Fox", "Doris gives Bax her late husband Ted’s wedding band; in the attic Bax finds the foxwoman Winker Inari caged and frees her (pp. 31–42).", [0]],
  [6, "in", "Shell", "Shell Writes from Prison", "Sheldon Hawes answers from prison, recalling old times and looking ahead to parole (pp. 43–44).", [0]],
  [7, "out", "George", "Ieuan Attacks Bax", "After a dream of dancers leaving a fairy ring, Bax is beaten by Ieuan until Ted Griffin’s ghost intervenes; the letter jumps in time (pp. 45–50).", [0]],
  [8, "out", "George", "Bax Meets Emlyn Again", "Mistaking Emlyn for his twin Ieuan, Bax starts a fight, then reconciles and compares notes on the shifting house (pp. 51–62).", [0]],
  [9, "out", "George", "Emlyn Explains the Rings", "Emlyn teaches the Triannulus, names his murdered master Ambrosius against Goldwurm, and reveals a hidden helical pantry stair; Ieuan’s attic impersonation is exposed (pp. 63–77).", [0]],
  [10, "out", "Shell", "Bax Seeks Legal Counsel", "Bax asks Shell where to find discreet legal counsel for his sudden wealth (pp. 79–80).", [0]],
  [11, "out", "George", "Bax Meets Officer Finn", "Officer Kate Finn questions Bax amid Star Paxton’s severed-leg inquiry and drives him home, where a naked Japanese woman reveals cash in his mattress (pp. 81–88).", [0]],
  [12, "out", "George", "Doris & the Skotos Strip", "Bax engages Doris Griffin as his agent; her firm has been hunting for the owner of the Skotos Strip (pp. 89–98).", [0]],
  [13, "in", "Shell", "Shell Recommends Ramsey", "Shell recommends attorney Ramsey from prison and warns Bax to be careful with women (p. 99).", [0]],
  [14, "out", "George", "Hardaway & the Antique Limousine", "Jim Hardaway explains how he acted for Alexander Skotos; Bax learns his estate includes a massive 6-door, 3-axle antique limousine and strapped-on rear trunk (pp. 101–109).", [0]],
  [15, "out", "Shell", "Bax Confides in Shell", "Bax writes openly to Shell about his tangled attachments to Winker and Doris (pp. 111–112).", [0]],
  [16, "in", "Millie", "Millie Writes to Bax", "George’s wife Millie opens a private channel with Bax outside George’s sight and warns him George intends a confrontation (pp. 113–115).", [0]],
  [17, "out", "Millie", "Quorn & the Tramp", "Locksmith Les Nilsen cuts keys for house and garage; Bax encounters Quorn and evicts an old tramp named Nick and his terrier (pp. 117–119).", [0]],
  [18, "out", "Millie", "Old Nick Returns & Lupine", "Nick returns acting as butler with a nurse’s severed head under a silver bell and takes $40 to sink it; Bax and Doris meet Lupine on the Skotos Strip (pp. 121–134).", [0]],
  [19, "in", "Orizia", "Madame Orizia’s Offer", "At Millie’s suggestion, medium Madame Orizia writes offering professional help with Black House (pp. 135–136).", [0]],
  [20, "out", "George", "Nick Hired & Window to Faerie", "Bax formally hires Old Nick as butler (pp. 140–141); Winker then leads Bax through the master-bedroom window into Faerie, where they sight a white deer (pp. 146–148).", [0]],
  [21, "out", "Shell", "Bax Queries Skotos’s Past", "Bax asks Shell to dig through prison memory for anything known about Alexander Skotos and Mary King (pp. 155–157).", [0]],
  [22, "out", "Millie", "Lupine & George’s Arrival", "Emlyn warns Bax about Lupine; at attorney Urban Trelawny’s office (271 Wilson), George bursts into the reading of Skotos’s will (pp. 159–171).", [0]],
  [23, "out", "George", "The Lakeshore Dinner", "Bax tells George the aftermath of his arrest at Trelawny’s office, recalls Aunt Carla Baxter’s college trust (pp. 177–178), and begins recounting dinner with Doris at the Lakeshore (pp. 173–196).", [0]],
  [24, "in", "Shell", "Shell’s Report", "Shell passes on a fellow prisoner’s recollection of Iron Mike and Alexander Skotos (“the Greek”, pp. 197–198).", [0, 2]],
  [25, "out", "Orizia", "The Hitchhiker", "Bax tells Madame Orizia of the drive back from the Lakeshore dinner with Doris and picking up Mary King on the road (pp. 199–200).", [0]],
  [26, "out", "Millie", "Wolves on the Road", "Bax carries the same Lakeshore drive into a third letter—to Millie—reporting the wolf pack that surrounds the car (pp. 201–208).", [0]],
  [27, "out", "Shell", "Bax Asks About Pistols", "Bax thanks Shell for his prison inquiries into Skotos and asks his advice about pistols (pp. 209–210).", [0]],
  [28, "out", "George", "Jake Jacobs on the House", "On a separate night over Chinese food, Jake Jacobs tells Bax and Doris the startling age of Black House and mentions Skotos’s closed-casket funeral (pp. 211–220).", [0]],
  [29, "in", "Orizia", "Orizia Plans Her Visit", "Madame Orizia announces her visit to Medicine Man; her addressee Dunn is read as Bax continuing Letters 19 and 25 (pp. 221–222).", [0]],
  [30, "in", "Millie", "George Released on Bail", "Millie warns Bax that George is out of jail on bail and required to remain in Medicine Man until trial (pp. 223–224).", [0]],
  [31, "out", "Millie", "Cellar Banishing & Trunk Opened", "Alerted by Toby, Bax and Doris banish Quorn in the cellar, rescue Cathy and Orizia, and receive Winker’s 12th-century Japanese ken (Fox Sword); George breaks open the limousine trunk and chases Nicholas indoors (pp. 225–233).", [0]],
  [32, "in", "Shell", "Shell Replies on Skotos", "Shell sends further findings on Skotos and answers Bax’s questions about pistols (pp. 235–236).", [0]],
  [33, "in", "Millie", "Millie Sends a Photograph", "Millie writes about the women in Bax’s life and encloses a photograph of herself (pp. 237–239).", [0]],
  [34, "out", "Millie", "Martha Confesses at Her House", "Checking GEAS Inc. officers (Martha CEO, Z. Black VP, A. Skotos Sec/Treas) and visiting 90-year-old twin Thelma Naber, Bax confronts Martha at her house; she confirms Zwart = Skotos, owns giving Bax the deed, and confesses she is the twins’ birth mother (pp. 241–250).", [0]],
  [35, "out", "Shell", "Bax Trains for a Duel", "Bax admits to Shell how far he might go if George forces an armed confrontation (pp. 251–253).", [0]],
  [36, "out", "George", "Old Nick Speaks of Zwart", "Bax recounts a long talk with Old Nick, who claims Zwart Black grew him and Nicholas in the same trough; Bax still fails to recognize his father (pp. 255–260).", [0]],
  [37, "in", "George", "George’s Duel Challenge", "George’s lone uncontested letter writes from Faerie: he intends to rule it and challenges Bax to a duel (pp. 261–262).", [0]],
  [38, "out", "Millie", "Shrine of Manjushri", "Winker leads Bax through Black House’s bedroom fireplace screen (p. 264) to Manjushri’s shrine for counsel on George and hears more of Goldwurm’s Spire (pp. 263–270).", [0]],
  [39, "in", "Shell", "Shell’s Duel Advice", "Shell sends prison-hardened advice on surviving the coming duel with George (pp. 271–272).", [0]],
  [40, "in", "Doris", "Doris Writes a Farewell", "Doris writes a farewell and breaks off her relationship with Bax (pp. 273–274).", [0]],
  [41, "out", "George", "Lupine & the Rivermen", "Bax strips Lupine’s wolfskin and summons three eight-foot Rivermen; Nicholas calls on Doris’s phone from inside the locked luggage trunk; Zwart drops Old Nick’s disguise walking with his gold-headed crutch (pp. 275–287).", [0]],
  [42, "in", "Doris", "Doris Explains Her Return", "Warned at her apartment by Ted’s ghost and a TAG handkerchief, Doris apologizes and explains how she, Zwart/Nick, George, and Orizia locked Nicholas back into the trunk at Black House (pp. 289–291).", [0]],
  [43, "in", "Orizia", "Madame Orizia’s Bill", "Madame Orizia sends final advice on keeping Nicholas safely confined inside the luggage trunk and encloses her bill (pp. 293–294).", [0]],
  [44, "x", "Millie", "Home! · Signed George", "The closing letter (“Home!”, pp. 295–297), signed George, tells Millie that Bax has left for Faerie and proposes travel. The authorship is disputed.", [0, 3]],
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
  const SCALE = 2.35;
  const DOWN = ["#f1e8d0", "#ebe1c8", "#f3ead2", "#ede3c9", "#e7ddc2", "#efe6cd"];
  const UP = ["#f2ead4", "#eae0c7", "#efe6ce", "#ece2c8", "#f4ecd6"];

  const elevSources = [
    print("Letter 1, “Your Old Cellmate”, pp. 9–10"),
    print("Letter 2, “Your Brother”, pp. 11–21"),
    print("Letter 2, “Your Brother”, p. 20 (Black House deed)"),
    print("Letter 5, “So Many Shades of Black”, pp. 31–42"),
    print("Letter 9, “Sorcery”, pp. 63–77"),
    print("Letter 14, “Is It a Ghost?”, pp. 101–109"),
    print("Letter 17, “A Tramp”, pp. 117–119"),
    print("Letter 20, “A Very Strange House”, pp. 137–153"),
    print("Letter 31, “Get Out—and Got Out”, pp. 225–233"),
    print("Letter 34, “Fox and Wolf”, pp. 241–250"),
    print("Letter 38, “Manjushri”, pp. 263–270"),
    print("Letters 41–42, “The Riverman” & “A Terrible Mistake”, pp. 275–291"),
  ];

  // 1. A summer afternoon in Medicine Man (state unnamed; shuttle runs to Chicago).
  // Only Faerie is green; hillside foliage stays warm grey-taupe so the colour discipline holds.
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
    K.line([[148, onHill(148, 22)], [148, onHill(148, 36)]], 1.1),
    K.shape(K.box(148, onHill(148, 36), 24, 13), "interior", "#7b7164"),
    // Half-mile road winding down from the Riverman Inn to the broken side door.
    K.shape([[130, 520], [174, 574], [148, 646], [220, 710], [286, 768], [304, 768], [242, 704], [164, 634], [194, 568], [150, 514]], "interior", "#a89f8d"),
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

  // 2. Black House: two storeys, white clapboard, five rooms down plus bath,
  // four bedrooms up plus bath, attic with cage & dormer, cavernous cellar.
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
    // Attic interior cleanly aligned inside the gable slope.
    K.shape([[316, 392], [316, 256], [630, 134], [944, 256], [944, 392]], "cutaway", "#efe8d4"),
    K.line([[462, 202], [798, 202]], 1.4, "deck"),
    // Painted-shut attic dormer facing Goldwurm's Spire (Letters 9 & 38).
    K.shape(K.box(436, 290, 34, 46), "masonry", "#d5ccb8"),
    K.line([[453, 290], [453, 336]], 0.9), K.line([[436, 313], [470, 313]], 0.9),
  ];
  const rooms = [
    storey([IN_R, 450, 500, 620, 720, 860, IN_L], F1, GROUND, DOWN),
    storey([IN_R, 490, 560, 700, 830, IN_L], F2, FLOOR, UP),
    // Soft green Faerie light laid across the upstairs window sill and touching the stair head.
    K.shape([[872, 578], [944, 476], [944, 546], [912, 578]], "glass", FAERIE_LIGHT),
    K.shape([[428, 578], [468, 558], [490, 558], [490, 578]], "glass", FAERIE_LIGHT),
    // Bedroom fireplace screen portal to Manjushri's shrine (Letter 38, p. 264).
    K.shape(K.box(518, 530, 26, 48), "interior", "#8d7c63"),
    K.shape(K.box(522, 536, 18, 38), "glass", FAERIE_LIGHT),
    flight(388, GROUND, 50, 190, 10, "#cbb896"),
    // Hidden helical staircase behind the butler's pantry (Letter 9, p. 70).
    K.line([[884, 560], [884, 392]], 1.4, "deck"), K.times(6, (i) => K.line([[878, 554 - i * 26], [890, 554 - i * 26]], 0.9)),
    K.line([[918, 764], [918, 594]], 1.2, "deck"), K.times(5, (i) => K.line([[911, 748 - i * 32], [925, 738 - i * 32]], 0.85)),
    F.hearth(560, 766, { scale: 2.3 }), F.fire(560, 748, { scale: 1.9 }),
    F.table(388, 764, { scale: 2.1 }), F.chair(420, 764, { scale: 2.1 }),
    F.table(668, 764, { scale: 2.3 }), F.chair(638, 764, { scale: 2.1, flip: true }), F.chair(698, 764, { scale: 2.1 }),
    F.shelf(792, 762, { scale: 2.3, of: "bottles", w: 28, rows: 4 }), F.barrel(836, 764, { scale: 2.3 }),
    F.chest(894, 764, { scale: 2.1 }),
    F.bed(402, 578, { scale: 2.5 }), F.chair(590, 578, { scale: 2.1 }), F.chest(784, 578, { scale: 2.1 }),
    F.chair(906, 578, { scale: 2.1 }),
    // The attic cage, its door swung wide, neatly tucked inside the roof slope.
    K.times(9, (i) => K.line([[702 + i * 17, 308], [702 + i * 17, 390]], 0.9, "rail")),
    K.line([[700, 308], [842, 308]], 1.2, "rail"), K.line([[700, 390], [842, 390]], 1.2, "rail"),
    K.place(K.group(K.times(4, (i) => K.line([[i * 14, 0], [i * 14, -82]], 0.9, "rail"))), 844, 390, { turn: 24 }),
    // The cavernous cellar (Letter 31, pp. 226–230): ink-dark with Quorn's domain & uneven stair.
    K.shape(K.box(IN_R, 790, IN_L - IN_R, 148), "cutaway", "#453e35"),
    flight(742, 936, -34, 140, 7, "#39322b"),
    K.shape(K.box(726, 782, 30, 9), "interior", "#a98a5c"), K.line([[726, 791], [756, 786]], 1.1),
  ];

  // 3. The detached garage: Les Nilsen, the massive 6-door, 3-axle antique limousine
  // (AQ1313, Letter 14, pp. 108–109; Letter 20, p. 151) with 1 front axle, 2 rear axles,
  // folding driver top, enclosed passenger cabin, and heavy strapped-on rear luggage trunk.
  const garage = [
    K.shape(K.box(1090, 600, 286, 170), "masonry", "#dcd3bf"),
    K.roof(1084, 600, 298, 42, { style: "gable", tint: "#6c6154", over: 4, courses: false }),
    K.shape(K.opening(1114, 638, 198, 132), "interior", "#52493f"),
    K.shape(K.box(1312, 638, 28, 132), "masonry", "#ccc2aa"),
    // Massive 6-door, 3-axle antique limousine (front hood at right, rear trunk at left).
    K.shape([
      [1148, 758], [1148, 732], [1154, 710], [1246, 710],
      [1250, 728], [1274, 730], [1298, 735], [1300, 758],
    ], "interior", "#5c544b"),
    // Folding leather driver canopy & enclosed 3-pane passenger compartment.
    K.shape(K.box(1160, 715, 22, 16), "glass", "#d5d8d0"),
    K.shape(K.box(1188, 715, 22, 16), "glass", "#d5d8d0"),
    K.shape(K.box(1216, 715, 22, 16), "glass", "#d5d8d0"),
    K.shape(K.box(1246, 717, 16, 13), "glass", "#c8ccc4"),
    // Three-door division seams on the visible side (6-door body).
    K.line([[1185, 713], [1185, 756]], 0.8),
    K.line([[1213, 713], [1213, 756]], 0.8),
    K.line([[1243, 713], [1243, 756]], 0.8),
    K.line([[1144, 758], [1304, 758]], 1.4),
    // Three axles: two close-set rear wheels (left) and one front wheel (right).
    F.wheel(1164, 758, 9.5, 8), F.wheel(1188, 758, 9.5, 8), F.wheel(1284, 758, 9.5, 8),
    // Pale brass/glass headlamps at nose.
    K.shape(K.ring(1301, 743, 2.5, 2.5, 8), "glass", "#ece7d8"),
    // Massive strapped-on rear luggage trunk (Nicholas's confinement, Letters 14, 31, 41–43).
    F.chest(1130, 764, { scale: 2.3 }),
    K.line([[1122, 742], [1148, 742]], 1.0),
    K.line([[1122, 752], [1148, 752]], 1.0),
  ];

  // 4. Faerie past the window: the one strong green on the sheet, with layered wood
  // and grounded white deer (Letter 20, pp. 146–148).
  const faerieFar = K.smooth([[1000, 456], [1096, 418], [1206, 434], [1316, 402], [1386, 424]], 18);
  const faerieHill = K.smooth([[1000, 540], [1082, 524], [1180, 518], [1284, 528], [1386, 536]], 18);
  const onFaerie = (x, dy = 2) => round(K.heightAt(faerieHill, x) + dy);
  const onFar = (x, dy = 4) => round(K.heightAt(faerieFar, x) + dy);
  const faerie = [
    K.shape(K.box(1000, 160, 386, 400), "glass", "#ddebd6"),
    K.shape([...faerieFar, [1386, 560], [1000, 560]], "glass", "#d0e4c8"),
    F.tree(1062, onFar(1062, 6), { scale: 1.55, seed: 14, tint: "#b7d7b2" }),
    F.tree(1134, onFar(1134, 6), { scale: 1.25, seed: 19, tint: "#c0ddc0" }),
    F.tree(1268, onFar(1268, 6), { scale: 1.35, seed: 22, tint: "#b7d7b2" }),
    F.tree(1338, onFar(1338, 6), { scale: 1.65, seed: 25, tint: "#a8cfa3" }),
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

  // 5. The folding floor: the ground floor twice, rearranged between two of Bax's counts.
  const inset = [
    K.shape(K.box(1000, 800, 386, 146), "interior", "#efe8d4"),
    K.times(6, (i) => K.shape(K.box(1014 + i * 27, 822, 25, 80), "cutaway", DOWN[i % DOWN.length])),
    K.line([[1014, 902], [1174, 902]], 1.0),
    K.line([[1180, 862], [1202, 862]], 1.1),
    K.line([[1185, 857], [1180, 862], [1185, 867]], 1.0),
    K.line([[1197, 857], [1202, 862], [1197, 867]], 1.0),
    K.times(8, (i) => K.shape(K.box(1208 + i * 20.8, 822, 19, 80), "cutaway", UP[(i + 2) % UP.length])),
    K.line([[1208, 902], [1373, 902]], 1.0),
  ];

  // 6. People at unified human scale (SCALE = 2.35):
  // Gold appears twice only: Martha's deed (Letter 2, p. 20) and Zwart's gold-headed crutch (Letter 41, p. 284).
  const people = [
    F.person(222, GROUND - 2, { scale: 2.25, dress: "gown", tint: "#6f6a62", hat: "bun", pose: "stand" }),
    F.person(274, GROUND - 2, { scale: SCALE, dress: "cloak", tint: "#6b6255", hat: "brim" }),
    F.dog(250, GROUND - 2, { scale: 2.0, flip: true }),
    // Martha Murrey at the side door holding the deed (Gold #1 of 2).
    F.person(326, GROUND - 2, { scale: SCALE, dress: "gown", tint: "#7a5c68", hat: "bun", pose: "hold" }),
    K.shape(K.box(336, GROUND - 27, 8, 10), "interior", GOLD),
    F.person(366, GROUND - 2, { scale: SCALE, pose: "walk", tint: "#5a6875", hat: "cap", hold: "book", flip: true }),
    // Emlyn startled upstairs: silver Longlight falling & Triannulus rings.
    F.person(618, FLOOR - 2, { scale: 2.05, pose: "spread", tint: "#6a5c4c", hat: "hair" }),
    K.place(K.shape([[0, 0], [2.5, -24], [5, 0], [2.5, 6]], "metal", "#cfd4d8"), 638, FLOOR - 18, { turn: 56 }),
    K.shape(K.ring(600, FLOOR - 4, 3.6, 1.8, 8), "metal", "#aeb5ba"),
    K.shape(K.ring(607, FLOOR - 6, 3.6, 1.8, 8), "metal", "#aeb5ba"),
    K.shape(K.ring(603, FLOOR - 2, 3.6, 1.8, 8), "metal", "#aeb5ba"),
    // Winker Inari at the open attic cage.
    fox(770, 388, 2.2),
    // Siege night on the yard: George, Doris, Madame Orizia, and Zwart with his gold-headed crutch (Gold #2 of 2).
    F.person(976, GROUND - 2, { scale: SCALE, tint: "#5a6672", pose: "point" }),
    F.person(1004, GROUND - 2, { scale: SCALE, dress: "gown", tint: "#7d4f4f", pose: "reach", flip: true }),
    F.person(1034, GROUND - 2, { scale: SCALE, dress: "robe", tint: "#4d5966", hat: "hood" }),
    F.person(1062, GROUND - 2, { scale: 2.45, dress: "robe", tint: "#3b3834", hat: "hood", pose: "stand" }),
    // Gold-headed crutch held like a hiking staff (Letter 41, p. 284).
    K.shape(K.box(1072, GROUND - 47, 3, 45), "interior", "#5c4a38"),
    K.shape(K.box(1067, GROUND - 50, 13, 4), "metal", GOLD),
    K.shape(K.box(1071, GROUND - 47, 5, 4), "metal", GOLD),
    // Les Nilsen, locksmith, at the garage door with his toolbox.
    F.person(1096, GROUND - 2, { scale: 2.25, tint: "#686258", hat: "cap", pose: "stand", flip: true }),
    K.shape(K.box(1103, GROUND - 9, 9, 7), "metal", "#6a645c"),
  ];

  const scene = K.group(sky, land, shell, rooms, garage, faerie, inset, people);

  const spot = {
    "The Riverman Inn": [[148, 510], [0, -42]], "The Road": [[200, 646], [30, 0]],
    "The Side Door": [[308, 720], [-42, -20]], "The Hall": [[383, 712], [0, -22]],
    "The Kitchen": [[790, 646], [0, -18]],
    "The Stair": [[446, 660], [22, 0]], "Bax’s Bedroom": [[402, 524], [0, -16]],
    "The Upper Room": [[628, 506], [0, -20]], "The Window Room": [[884, 548], [-54, -10]],
    "The Window": [[952, 507], [24, -18]], "Faerie": [[1192, 232], [0, 0]],
    "The Attic Cage": [[772, 306], [0, -18]], "The Attic Stair": [[884, 470], [-48, 0]],
    "The Cellar": [[628, 884], [0, 0]], "The Cellar Stair": [[741, 800], [34, -8]],
    "The Garage": [[1222, 632], [0, -32]],
    "The Antique Limousine": [[1224, 734], [0, -24]], "The Trunk": [[1130, 742], [0, 22]],
  };
  const door = (a, b, via) => ({ from: a, to: b, via, mode: "land" });
  return {
    id: "sorcerers-house", name: "Black House · Medicine Man", title, author, category, companion,
    layout: "dense", preview: [14, 14, 1372, 932], brief,
    note: "Bax writes to his brother from a white two-storey house his name was already on (p. 20). Five rooms down, four bedrooms up, a cavernous cellar, a detached garage holding a 6-door, 3-axle antique limousine (AQ1313) with a strapped-on rear trunk, and two upstairs portals onto Faerie: the master-bedroom window (Letter 20) and the bedroom fireplace screen (Letter 38). The rooms shift between counts; the folding floor shows the second count as an acknowledged guess.",
    sources: elevSources,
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
        "The garage": [1084, 554, 298, 224],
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
        "Bedroom fireplace screen (L38)": { at: [531, 554], minZoom: 2.1, offset: [0, -34] },
        "Helical pantry stair (L9)": { at: [918, 676], minZoom: 2.2, offset: [-26, 0] },
        "Attic dormer · Goldwurm’s Spire": { at: [453, 312], minZoom: 2.1, offset: [0, -30] },
        "Toby": { at: [250, 768], minZoom: 2, offset: [0, 18] },
        "Gold-headed crutch (L41)": { at: [1073, 720], minZoom: 2.2, offset: [-14, -18] },
        "The white deer": { at: [1232, 496], minZoom: 1.8, offset: [0, -26] },
        "Les Nilsen, locksmith": { at: [1096, 748], minZoom: 2, offset: [-10, -26] },
        "Limousine AQ1313 (3 axles)": { at: [1224, 758], minZoom: 2.1, offset: [0, 18] },
        "The trunk, once open": { at: [1130, 748], minZoom: 2, offset: [-4, -22] },
        "Second uneven cellar stair (L31)": { at: [741, 786], minZoom: 2.2, offset: [44, 10] },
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
      door("The Garage", "The Antique Limousine", [[1216, 696]]), door("The Antique Limousine", "The Trunk", [[1162, 744]]),
      door("The Upper Room", "The Window Room", [[754, 526]]),
      door("The Riverman Inn", "The Road", [[164, 566], [190, 610]]),
      door("The Kitchen", "The Cellar Stair", [[778, 758], [750, 788]]),
      door("The Cellar Stair", "The Cellar", [[726, 830], [688, 866]]),
    ],
    books: [{
      title, sources: elevSources,
      limits: "The two-storey white house, its shifting rooms, cellar, and 6-door, 3-axle limousine come from Letters 1–42 (Tor Books, 2010). The Riverman Inn, road, yard, and clothes are drawn freely around them; the second ground-floor count in the folding inset is an acknowledged guess.",
      routes: [
        { name: "Bax’s first night", stops: ["The Riverman Inn", "The Road", "The Side Door", "The Hall", "The Stair", "Bax’s Bedroom"], refs: [0, 1, 2, 9],
          time: "Letters 1–2 & 34",
          note: "Paroled, Bax walks half a mile from Room 12 of the Riverman Inn through the broken side door. Next day Martha shows his name on Mr. Black’s deed (p. 20); in Letter 34 at her house she confesses she is his mother." },
        { name: "Winker’s release", stops: ["The Attic Cage", "The Attic Stair", "The Kitchen", "The Hall"], refs: [3],
          time: "Letter 5",
          note: "Freed from the iron cage in the attic (pp. 34–38), the foxwoman Winker Inari comes down into Black House and remains Bax’s guide into Faerie." },
        { name: "Through the window", stops: ["The Window Room", "The Window", "Faerie"], refs: [7, 10],
          time: "Letters 20 & 38",
          note: "Winker leads Bax out through the master-bedroom window into Faerie (Letter 20, pp. 146–148) and later through the bedroom fireplace screen to Manjushri’s shrine (Letter 38, p. 264). The way into Faerie lies upstairs, never down in the cellar." },
        { name: "The trunk", stops: ["The Garage", "The Antique Limousine", "The Trunk"], refs: [5, 6, 8, 11],
          time: "Letters 14 to 42",
          note: "Skotos’s estate includes a 6-door, 3-axle antique limousine (AQ1313) with a strapped-on rear trunk (Letter 14, pp. 108–109). George breaks it open in Letter 31; on siege night Zwart, George, Doris, and Orizia lock Nicholas back inside (Letters 41–42)." },
        { name: "Emlyn’s flight", stops: ["The Upper Room", "The Window Room", "The Window"], refs: [1, 4],
          time: "Letter 2",
          note: "Startled by Bax in the dark (Letter 2, p. 15), Ambrosius’s apprentice Emlyn drops the Longlight and Triannulus and flees straight out through a closed upstairs window." },
        { name: "Quorn out of the cellar", stops: ["The Kitchen", "The Cellar Stair", "The Cellar"], refs: [8],
          time: "Letter 31",
          note: "Alerted by Toby’s barking (Letter 31, pp. 226–231), Bax and Doris descend the cellar stair into the cavernous basement, banish Quorn, rescue Cathy and Madame Orizia, and receive Winker’s 12th-century Japanese ken (Fox Sword)." },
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

  // Pinned indices: [0] full letters, [1] Letter 2 deed p. 20, [2] Letter 24 Iron Mike p. 197,
  // [3] Letter 44 Home! pp. 295–297, [4] Compiler's Note pp. 299–300, [5] Significant Names pp. 301–302.
  const letterSources = [
    print("Letters 1–44, pp. 9–297"),
    print("Letter 2, “Your Brother”, p. 20"),
    print("Letter 24, “Never Trust”, pp. 197–198"),
    print("Letter 44, “Home!”, pp. 295–297"),
    print("Compiler’s Note, pp. 299–300"),
    print("Significant Names, pp. 301–302"),
  ];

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
    note: "Every one of the first 43 letters goes to Bax or comes from him. The 44th (“Home!”, pp. 295–297) is addressed to Millie and signed George.",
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
    note: "Bax sends George fourteen letters. The one word back is the duel challenge in Letter 37 (pp. 261–262). Then the name George returns on Letter 44, attached to a promise of travel.",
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
    refs: [0, 3],
    books: [title],
    note: "Signed George and addressed to Millie (“Home!”, pp. 295–297), the closing letter tells her Bax has left for Faerie and proposes travel with her.",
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
    refs: [3, 4],
    books: [title],
    note: "Internal echoes of Bax’s voice, his books, and his private channel with Millie support the reread’s case that Bax wrote Letter 44 in George’s name. The signature stays as printed.",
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
    text: "p. 299 · sits outside the count, dates omitted, last letter open.",
    shape: "page",
    tint: "ink",
    lens: "dispute",
    name: "The Compiler’s Note",
    locator: "Compiler’s Note",
    refs: [4],
    books: [title],
    note: "Sitting outside the 44-letter count (pp. 299–300), the compiler omits dates, arranges the letters in a logical order rather than by receipt, notes Bax’s legal death, George’s disappearance, and an empty cabinet where the Fox Sword belonged, and leaves the authorship of Letter 44 open.",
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
    note: "Martha shows Bax his name on the deed in Letter 2, p. 20, and confesses at her house in Letter 34 (pp. 244–250) why it was ever there. Letter 42 keeps out of it.",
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
    refs: [0, 3],
    books: [title],
    note: "George’s challenge in Letter 37 (pp. 261–262) is his only uncontested word. The closing letter (“Home!”, pp. 295–297) proposes travel with Millie.",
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
    refs: [0, 3],
    books: [title],
    note: "Nicholas calls Bax on Doris’s phone from inside the locked trunk in Letter 41 (pp. 282–283). The reread argues the same hand, Bax’s, wrote Letter 44 in George’s name.",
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
    note: "Every one of the first 43 letters goes to Bax or comes from him: 29 out, 14 in, grouped radially around his central seal by correspondent. George never answers fourteen letters; his challenge in Letter 37 is his only word. Letter 44 (“Home!”, pp. 295–297) breaks the wheel, signed George to Millie; toggle the hypothesis to see the case for Bax’s hand while keeping the printed signature untouched.",
    sources: letterSources,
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
      sources: letterSources,
      routes: [],
      limits: "Letters 1–43 are grouped around Bax by correspondent; numbers give each letter’s printed position in the 2010 Tor first edition. Letter 29’s addressee is read as Bax. Authorship of Letter 44 stays disputed, never overwritten. Event chronology lives on the companion timeline sheet.",
    }],
  };
}

// ---- the chronology: story time vs. report order across the 44 letters ----

function timeline() {
  const tlSources = [
    print("Letters 1–44, pp. 9–297"),
    print("Letter 1, “Your Old Cellmate”, pp. 9–10"),
    print("Letters 2–13, pp. 11–99"),
    print("Letter 2, “Your Brother”, p. 20 (Black House deed)"),
    print("Letter 24, “Never Trust”, pp. 197–198 (Iron Mike)"),
    print("Letters 34–37, pp. 241–262"),
    print("Letters 41–43, pp. 275–294"),
    print("Compiler’s Note, pp. 299–300"),
    print("Letter 44, “Home!”, pp. 295–297"),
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
    note: "Story chronology versus report order across all 44 letters and the separate Compiler’s Note (pp. 299–300). Events are placed when they happen so split reports (the Lakeshore dinner across Letters 23, 25 and 26, separated by Shell’s Letter 24 on Iron Mike, p. 197; and Doris’s Letter 42 reaching back to siege night in Letter 41) stand apart cleanly from print sequence. Switch between Story Time and Reading Order in the bar below.",
    sources: tlSources,
    geography: {
      chart: "timeline",
      archetype: "chronicle",
      cartouche: [700, 46],
      calendar: "Story Time vs. Print Order · Letters 1–44 + Compiler’s Note",
      brief,
      chronology: {
        basis: "The 44 letters of the 2010 Tor first edition set print order, while internal clues separate event time: the Lakeshore dinner split across Letters 23, 25 and 26 around Shell’s Letter 24, and Doris’s Letter 42 recalling Letter 41’s siege.",
        travel: "Movements span Medicine Man (Riverman Inn, Black House, Martha Murrey’s office and house, Urban Trelawny’s office at 271 Wilson, Port Saint Jude, Lakeshore Drive, the Skotos Strip) and Faerie entered through Black House’s upstairs window and bedroom fireplace screen.",
        uncertainty: "The Compiler deliberately omitted all dates (p. 299), so Story Time uses continuous letter-index coordinates to preserve relative order and simultaneous nights without inventing dates; Letter 44’s authorship remains explicitly disputed.",
        refs: [0, 3, 4, 5, 6, 7],
      },
      scale: TIMELINE_MANIFEST.scale,
      axis: {
        ticks: [
          { segment: "arrival-deed", t: 1, label: "L1 · Arrival", major: true },
          { segment: "arrival-deed", t: 6, label: "L6" },
          { segment: "house-correspondents", t: 12, label: "L12 · Skotos Strip", major: true },
          { segment: "house-correspondents", t: 18, label: "L18–20 · Old Nick" },
          { segment: "dinners-bail-trunk", t: 23, label: "L23 · Lakeshore", major: true },
          { segment: "dinners-bail-trunk", t: 28, label: "L28 · Jacobs" },
          { segment: "funeral-siege-closing", t: 34, label: "L34 · Martha & GEAS", major: true },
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
            note: "Reorders all 47 beats into the exact logical sequence bound by the Compiler, pulling apart split evenings and showing how late reports reach backward.",
          },
          {
            id: "early-house",
            label: "Arrival & deed (L1–15)",
            projection: "story",
            domain: [0.5, 15.5],
            fitAxes: true,
            note: "Zooms across the opening fifteen letters: Riverman Inn, Black House deed (p. 20), Winker’s release, Emlyn & Ieuan, Officer Kate Finn, and the 3-axle limousine.",
          },
          {
            id: "dinners-and-reports",
            label: "Dinners & reports (L22–32)",
            projection: "story",
            domain: [21.5, 32.5],
            fitAxes: true,
            note: "Separates the Lakeshore dinner and wolf drive (Letters 23, 25, 26) from Shell’s prison report on Iron Mike (Letter 24, p. 197), Jake Jacobs’s Chinese dinner (Letter 28), and the cellar Quorn banishing (Letter 31).",
          },
          {
            id: "siege-and-dispute",
            label: "GEAS, siege & closing (L34–45)",
            projection: "story",
            domain: [33.5, 45.5],
            fitAxes: true,
            note: "Follows Martha’s confession at her house (L34), George’s lone challenge (L37), the simultaneous siege night (L41 & L42 retrograde), and the disputed closing letter (L44) ahead of the Compiler’s Note (pp. 299–300).",
          },
        ],
      },
    },
    places: { settlements: {}, titles: {} },
    passages: [],
    books: [{
      title,
      sources: tlSources,
      limits: "Letter numbers give the Compiler’s logical print order (dates omitted, p. 299); Story Time clusters episodes told across multiple letters (Letters 23/25/26 Lakeshore dinner; Letters 41/42 siege night) without inventing calendar dates the text does not supply.",
      routes: [
        {
          name: "The Deed & GEAS Inc.",
          stops: ["sh-arrival", "sh-retro-deed", "sh-skotos-estate", "sh-george-suspects", "sh-martha"].map(nameOf),
          refs: [0, 1, 2, 3, 5],
          note: "Traces the estate trail from Bax’s parole at the Riverman Inn to Martha’s deed (p. 20), Hardaway’s 3-axle limousine inventory (L14), Trelawny’s will reading (L22), and Martha’s GEAS confession at her house (L34).",
          visits: [
            { id: "deed/inn", place: nameOf("sh-arrival"), label: "Parole in Medicine Man", locator: "Letter 1, pp. 9–10", note: "Penniless in Room 12 of the Riverman Inn, Bax writes Shell while hoping his twin George will lend him travel money.", refs: [1] },
            { id: "deed/paper", place: nameOf("sh-retro-deed"), label: "Name already recorded", locator: "Letter 2, p. 20", note: "Martha Murrey produces Black House’s deed bearing Bax’s name before Bax has paid a cent or met Mr. Black.", refs: [3] },
            { id: "deed/limo", place: nameOf("sh-skotos-estate"), label: "Banker’s estate disclosure", locator: "Letter 14, pp. 101–109", note: "Jim Hardaway ties Bax’s property to Alexander Skotos’s wider holdings, including the 6-door, 3-axle limousine AQ1313.", refs: [0] },
            { id: "deed/will", place: nameOf("sh-george-suspects"), label: "Outburst at 271 Wilson", locator: "Letter 22, pp. 166–171", note: "George storms into attorney Urban Trelawny’s office to contest Skotos’s will, ending the session in handcuffs.", refs: [0] },
            { id: "deed/geas", place: nameOf("sh-martha"), label: "Corporate & blood proof", locator: "Letter 34, pp. 244–250", note: "Public filings for GEAS Inc. unite Martha, Z. Black, and Alexander Skotos, forcing Martha’s maternity confession at her own house.", refs: [5] },
          ],
        },
        {
          name: "The Lakeshore Night vs. Other Dinners",
          stops: ["sh-lakeshore", "sh-mary", "sh-wolves", "sh-shell", "sh-jacobs"].map(nameOf),
          refs: [0, 4],
          note: "One evening and drive home told in three installments across Letters 23, 25 and 26, cleanly separated from Shell’s intervening Iron Mike letter (Letter 24, p. 197) and the separate Chinese dinner with Jake Jacobs (Letter 28).",
          visits: [
            { id: "dinners/lakeshore", place: nameOf("sh-lakeshore"), label: "Evening opens in L23", locator: "Letter 23, pp. 184–196", note: "Writing to George after Trelawny’s office, Bax starts recounting dinner with Doris at the Lakeshore but stops mid-evening.", refs: [0] },
            { id: "dinners/hitchhiker", place: nameOf("sh-mary"), label: "Mid-drive pick-up in L25", locator: "Letter 25, pp. 199–200", note: "Switching recipients to Madame Orizia, Bax picks up the exact same drive home and describes hitchhiker Mary King.", refs: [0] },
            { id: "dinners/wolves", place: nameOf("sh-wolves"), label: "Roadside pack in L26", locator: "Letter 26, pp. 201–208", note: "Addressing Millie in a third letter, Bax finishes the Lakeshore night with wolves ringing the car before town.", refs: [0] },
            { id: "dinners/iron-mike", place: nameOf("sh-shell"), label: "Intervening prison mail", locator: "Letter 24, pp. 197–198", note: "Bound physically between Letters 23 and 25, Shell’s note relays Iron Mike’s older prison memory of Skotos (“the Greek”).", refs: [4] },
            { id: "dinners/jacobs", place: nameOf("sh-jacobs"), label: "Distinct Chinese dinner", locator: "Letter 28, pp. 211–220", note: "On a separate night altogether, Jake Jacobs discusses Black House’s impossible age and Skotos’s three-person closed-casket funeral.", refs: [0] },
          ],
        },
        {
          name: "Old Nick, Nicholas & the Siege",
          stops: ["sh-old-nick", "sh-nicholas", "sh-nick-talk", "sh-midnight-siege", "sh-doris-return", "sh-cellar-trap", "sh-black-returns"].map(nameOf),
          refs: [0, 5, 6],
          note: "Tracks Old Nick (Zwart Black, returning in Letter 18 and hired in Letter 20) separately from the trunk vampire Nicholas through Letter 31’s trunk opening, Letter 36’s “same trough” talk, and siege night across Letters 41 and 42.",
          visits: [
            { id: "siege/nick", place: nameOf("sh-old-nick"), label: "Uninvited butler returns", locator: "Letter 18, pp. 121–124", note: "After eviction in Letter 17, Old Nick walks back into Black House with Toby and earns $40 disposing of a severed head.", refs: [0] },
            { id: "siege/trunk", place: nameOf("sh-nicholas"), label: "Limousine trunk broken", locator: "Letter 31, pp. 231–233", note: "Hours after Quorn’s banishing in the cellar, George pries open AQ1313’s strapped-on trunk and drives Nicholas inside.", refs: [0] },
            { id: "siege/trough", place: nameOf("sh-nick-talk"), label: "“Same trough” hint", locator: "Letter 36, pp. 255–260", note: "Old Nick tells Bax that Zwart Black grew both Nick and Nicholas in the same trough, yet Bax misses the disguise.", refs: [5] },
            { id: "siege/strip", place: nameOf("sh-midnight-siege"), label: "Three Rivermen called", locator: "Letter 41, pp. 275–284", note: "On the Skotos Strip, Bax rips off Lupine’s pelt and calls three eight-foot Rivermen to scatter the pack.", refs: [6] },
            { id: "siege/retro", place: nameOf("sh-doris-return"), label: "Late apology aligns", locator: "Letter 42, pp. 289–291", note: "Bound after Letter 41, Doris’s account reaches back to siege night, explaining Ted’s TAG handkerchief and shutting the trunk.", refs: [6] },
            { id: "siege/phone", place: nameOf("sh-cellar-trap"), label: "Call from locked trunk", locator: "Letter 41, pp. 282–283", note: "Nicholas phones Bax on Doris’s cell from inside the locked luggage trunk, naming Zwart, George, and two women.", refs: [6] },
            { id: "siege/crutch", place: nameOf("sh-black-returns"), label: "Gold-headed crutch", locator: "Letter 41, pp. 284–286", note: "Martha calls Old Nick “Zwart”; striding with his gold-headed crutch like a staff, Zwart claims Bax and leaves for Faerie.", refs: [6] },
          ],
        },
        {
          name: "George’s Challenge & Letter 44",
          stops: ["sh-millie-letters", "sh-george-bail", "sh-george-challenge", "sh-final-letter", "sh-compilers-note"].map(nameOf),
          refs: [0, 5, 6, 7, 8],
          note: "From Millie’s private channel and George’s sole uncontested letter (Letter 37, pp. 261–262) to the disputed closing letter (“Home!”, pp. 295–297) and the Compiler’s Note reporting the empty Fox Sword cabinet (pp. 299–300).",
          visits: [
            { id: "dispute/millie", place: nameOf("sh-millie-letters"), label: "Secret channel opens", locator: "Letter 16, pp. 113–115", note: "Millie starts writing Bax behind George’s back, initiating the ten-letter exchange that shapes how Letter 44 reads.", refs: [0] },
            { id: "dispute/bail", place: nameOf("sh-george-bail"), label: "George loose in town", locator: "Letter 30, pp. 223–224", note: "Millie alerts Bax that George made bail but is ordered to remain in Medicine Man pending trial.", refs: [0] },
            { id: "dispute/challenge", place: nameOf("sh-george-challenge"), label: "One uncontested reply", locator: "Letter 37, pp. 261–262", note: "After fourteen silent letters from Bax, George writes once from Faerie claiming dominion and demanding an armed duel.", refs: [5] },
            { id: "dispute/home", place: nameOf("sh-final-letter"), label: "Contested “Home!”", locator: "Letter 44, pp. 295–297", note: "Signed George to Millie, the closing letter declares Bax gone to Faerie and proposes travel; authorship stays disputed.", refs: [8] },
            { id: "dispute/compiler", place: nameOf("sh-compilers-note"), label: "Empty cabinet & dates", locator: "Compiler’s Note, pp. 299–300", note: "Dropping all dates for a logical sequence, the Compiler reports Bax legally dead, George vanished, and the Fox Sword gone.", refs: [7] },
          ],
        },
        {
          name: "Faerie, Winker & the Portals",
          stops: ["sh-winker-arrives", "sh-emlyn-rooms", "sh-faerie", "sh-wolves", "sh-manjushri", "sh-midnight-siege"].map(nameOf),
          refs: [0, 2, 6],
          note: "Follows Bax’s crossings into Faerie from freeing Winker and meeting Emlyn through the upstairs window (Letter 20), wolf drive (Letter 26), bedroom fireplace screen to Manjushri’s shrine (Letter 38), and summoning three eight-foot Rivermen (Letter 41).",
          visits: [
            { id: "faerie/cage", place: nameOf("sh-winker-arrives"), label: "Attic cage opened", locator: "Letter 5, pp. 34–38", note: "Freeing the foxwoman Winker Inari from Black House’s attic secures Bax’s sole reliable guide between worlds.", refs: [2] },
            { id: "faerie/emlyn", place: nameOf("sh-emlyn-rooms"), label: "Reconciling with Emlyn", locator: "Letter 8, pp. 51–62", note: "After mistaking Emlyn for twin Ieuan, Bax learns Black House bends room counts and links directly to Faerie.", refs: [2] },
            { id: "faerie/window", place: nameOf("sh-faerie"), label: "Master-bedroom sill", locator: "Letter 20, pp. 146–148", note: "Winker leads Bax out an upstairs window into green forest where they glimpse a white deer.", refs: [0] },
            { id: "faerie/pack", place: nameOf("sh-wolves"), label: "Lupine’s road ambush", locator: "Letter 26, pp. 201–208", note: "Faerie’s predators spill onto Medicine Man’s highways as wolves ring Bax and Doris on the drive from Lakeshore.", refs: [0] },
            { id: "faerie/screen", place: nameOf("sh-manjushri"), label: "Fireplace screen portal", locator: "Letter 38, pp. 263–270", note: "Stepping through a second upstairs portal—the bedroom fireplace screen—Bax visits Manjushri’s shrine and hears of Goldwurm’s Spire.", refs: [0] },
            { id: "faerie/rivermen", place: nameOf("sh-midnight-siege"), label: "Pelt stripped on Strip", locator: "Letter 41, pp. 277–284", note: "Using sorcery learned across both worlds, Bax defeats Lupine and summons three towering Rivermen before Zwart’s farewell.", refs: [6] },
          ],
        },
      ],
    }],
  };
}

// ---- the genealogy: the twins, the disguises, GEAS Inc., and the estate ----

function genealogy() {
  const ROWS = [170, 370, 570, 770];
  const t = tree({ rows: ROWS, left: 82, right: 1004, gap: 22, couple: 32 });
  const { person, marry, link } = t;
  const at = (locator, note, refs) => ({ locator, note, refs });

  const genSources = [
    print("Letters 1–44, pp. 9–297"),
    print("Letters 1–2, pp. 9–21"),
    print("Letter 2, “Your Brother”, p. 20 (Black House deed)"),
    print("Letter 5, “So Many Shades of Black”, pp. 31–42"),
    print("Letter 7, “Bax Takes a Beating”, pp. 45–50"),
    print("Letter 9, “Sorcery”, pp. 63–77"),
    print("Letter 14, “Is It a Ghost?”, pp. 101–109"),
    print("Letters 18 & 20, pp. 121–153"),
    print("Letters 22–23, pp. 159–196"),
    print("Letter 24, “Never Trust”, pp. 197–198"),
    print("Letter 31, “Get Out—and Got Out”, pp. 225–233"),
    print("Letter 34, “Fox and Wolf”, pp. 241–250"),
    print("Letter 36, “Wherever You Are”, pp. 255–260"),
    print("Letters 37–38, pp. 261–270"),
    print("Letters 41–43, pp. 275–294"),
    print("Letter 44, “Home!” (pp. 295–297), Compiler’s Note (pp. 299–300) & Significant Names (pp. 301–302)"),
  ];

  // Row 0: Elder generation, rival sorcerers, and adoptive house (6 cards).
  person("goldwurm", 0, "Goldwurm", "Warlock of the Spire", { house: "faerie", major: true,
    ...at("Letters 9 & 38", "Separate criminal warlock dwelling in Goldwurm’s Spire (seen through Black House’s painted-shut attic dormer) who murdered Emlyn’s master Ambrosius; he is NOT Zwart Black (Letters 9, pp. 73–74; 38, pp. 269–270).", [5, 13]) });
  person("ambrosius", 0, "Ambrosius", "Faerie sorcerer", { house: "faerie", major: true,
    ...at("Letters 9 & 38", "Emlyn’s master and a friendly rival of Zwart Black in Faerie; murdered by the criminal warlock Goldwurm (Letter 9, pp. 73–74; Letter 38, pp. 269–270).", [5, 13]) });
  person("zwart", 0, "Zwart Black", "Master of Black House", { house: "black", major: true,
    forms: [
      { name: "Zwart Black", kind: "name", certainty: "canonical", refs: [11, 12, 14],
        context: "Letters 34, 36 & 41 · Master of Black House and biological father of Bax, George, Emlyn, and Ieuan." },
      { name: "Mr. Black", kind: "alias", certainty: "canonical", refs: [2, 11],
        context: "Letter 2, p. 20 & Letter 34, p. 244 · Named on the Black House deed and listed as Vice President of GEAS Inc." },
      { name: "Alexander Skotos", kind: "alias", certainty: "canonical", refs: [6, 9, 11],
        context: "Letter 24, p. 197 & Letter 34, pp. 244–247 · “The Greek,” GEAS Inc. Sec/Treas, and closed-casket fake funeral; confirmed as Zwart Black by Martha." },
      { name: "Old Nick, the butler", kind: "disguise", certainty: "canonical", refs: [7, 12, 14],
        context: "Letters 17–20 & 41 · Evicted tramp who returns acting as butler (L18), is formally hired (L20), and drops the disguise with his gold-headed crutch (L41, pp. 284–286)." },
    ],
    ...at("Letters 2, 18–20, 34, 36 & 41", "Master of Black House, GEAS Inc. officer as both Z. Black and Alexander Skotos (L34), and butler Old Nick. In Letter 41 (pp. 284–286) he drops his disguise with his gold-headed crutch and returns to Faerie with Martha. Goldwurm is separate.", [2, 7, 11, 12, 14]) });
  person("martha", 0, "Martha Murrey", "GEAS CEO · Twin", { house: "black", major: true,
    forms: [
      { name: "Martha Murrey", kind: "name", certainty: "canonical", refs: [2, 11],
        context: "Letter 2, p. 20 & Letter 34, p. 244 · Real-estate agent who shows Bax his deed and serves as CEO of GEAS Inc." },
      { name: "Martha Murray", kind: "alias", certainty: "canonical", refs: [11],
        context: "Letter 34, pp. 243–249 · Birth surname shared with her 90-year-old twin sister Thelma Murray Naber." },
    ],
    ...at("Letters 2, 34 & 41", "Real-estate agent and GEAS Inc. CEO who shows Bax his deed (p. 20). At her own house in Letter 34 (pp. 244–250), she confirms Zwart = Skotos, owns gifting Black House, and confesses she mothered both twin pairs.", [2, 11, 14]) });
  person("thelma", 0, "Thelma Naber", "Neighbor · Twin", { house: "town",
    ...at("Letter 34", "Ninety-year-old neighbor beside Black House (née Murray). Bax visits her in Letter 34 (pp. 243–246) and learns she is Martha Murrey’s twin sister.", [0, 11]) });
  person("dunns", 0, "The Dunns", "Adoptive parents", { house: "dunn", kind: "composite",
    ...at("Letters 1–2 & 23", "Adoptive family who raised orphaned twins Bax and George; Aunt Carla Baxter’s college-trust will (Letter 23, pp. 177–178, alongside Mother’s brother George) funded Bax’s two Ph.D.s and soured the brothers’ rivalry.", [1, 8]) });

  // Row 1: The twins, the foxwoman, and the lawn hound (6 cards).
  person("toby", 1, "Toby", "Iron lawn hound", { house: "black", kind: "animal",
    forms: [
      { name: "Toby", kind: "name", certainty: "canonical", refs: [7, 10],
        context: "Letters 17–18 & 31 · Old Nick’s terrier companion whose barking alerts Bax and Doris to Quorn in the cellar." },
      { name: "Animated iron hound", kind: "transformation", certainty: "canonical", refs: [7, 14],
        context: "Letters 20 & 41 · One of the cast-iron lawn hounds guarding Black House animated by Zwart Black." },
    ],
    ...at("Letters 17–18, 20 & 31", "Old Nick’s loyal hound, tied to Black House’s iron lawn dogs; Toby’s barking alerts Bax and Doris to rescue Cathy and Orizia from Quorn in the cellar (Letter 31, pp. 226–230).", [7, 10, 14]) });
  person("emlyn", 1, "Emlyn", "Ambrosius’s boy", { house: "black", major: true,
    ...at("Letters 2, 8 & 9", "Younger twin raised in Faerie and apprenticed to Ambrosius. Startled by Bax in Letter 2 (p. 15), he drops the Longlight and Triannulus and flees through a closed upstairs window; in Letter 9 he teaches the rings and exposes Ieuan.", [1, 5]) });
  person("ieuan", 1, "Ieuan", "Emlyn’s twin", { house: "black",
    ...at("Letters 7, 8 & 9", "Emlyn’s violent twin raised in Faerie. He beats Bax in the dark until Ted Griffin’s ghost intervenes (Letter 7, pp. 47–49) and impersonates Emlyn in the attic before being unmasked (Letter 9).", [4, 5]) });
  person("winker", 1, "Winker Inari", "Foxwoman", { house: "faerie", kind: "animal", major: true,
    forms: [
      { name: "Winker Inari", kind: "name", certainty: "canonical", refs: [3, 7, 10],
        context: "Letters 5, 20, 31 & 38 · Foxwoman freed from Black House’s attic cage; guides Bax into Faerie and gifts the Fox Sword." },
      { name: "Silver-red vixen", kind: "transformation", certainty: "canonical", refs: [3, 13],
        context: "Letters 5 & 38 · Shifts between woman and fox across Black House, Faerie, and Manjushri’s shrine." },
    ],
    ...at("Letters 5, 20, 31 & 38", "Freed from the attic cage in Letter 5, Winker leads Bax into Faerie through the upstairs window (Letter 20) and bedroom fireplace screen (Letter 38), and gifts him the 12th-century Japanese ken Fox Sword (Letter 31). She is no one’s twin and not Emlyn.", [3, 7, 10, 13]) });
  person("bax", 1, "Bax Dunn", "Black House heir", { house: "dunn", major: true,
    forms: [
      { name: "Bax Dunn", kind: "name", certainty: "canonical", refs: [1, 2],
        context: "Letters 1–43 · Paroled two-Ph.D. narrator whose name is already on Black House’s deed (p. 20); writes 29 letters." },
      { name: "Signatory “George”?", kind: "disguise", certainty: "disputed", refs: [15],
        context: "Letter 44, pp. 295–297 · Contested reading that Bax wrote “Home!” to Millie in George’s name; Compiler leaves it open." },
    ],
    ...at("Letters 1–44 & Compiler’s Note", "Paroled from prison, Bax writes Letter 1 from Room 12 of the Riverman Inn, inherits Black House and Skotos’s estate, and writes 29 of the 44 letters. Declared legally dead by the Compiler’s Note (p. 299).", [0, 1, 2, 15]) });
  person("george", 1, "George Dunn", "Bax’s twin", { house: "dunn", major: true,
    ...at("Letters 22, 30, 31, 37 & 44", "Bax’s estranged twin, arrested after bursting into Skotos’s will reading at Urban Trelawny’s office (Letters 22–23), bailed out (Letter 30), opens Nicholas’s trunk (Letter 31), sends his lone uncontested duel challenge (Letter 37), and vanishes two years before the Compiler’s Note (p. 299).", [0, 8, 10, 13, 15]) });

  // Row 2: Perils, confidants, and the trunk vampire (6 cards).
  person("lupine", 2, "Lupine", "Wolf sorceress", { house: "faerie", major: true,
    ...at("Letters 18, 22 & 41", "Werewolf sorceress hunting Emlyn and leading the wolf pack on the Skotos Strip; in Letter 41 (pp. 277–284) Bax strips her wolfskin and summons three eight-foot Rivermen against her pack.", [7, 8, 14]) });
  person("quorn", 2, "Quorn", "Cellar ogre", { house: "faerie",
    ...at("Letters 17 & 31", "House monster first sighted in Letter 17 and banished from the cavernous cellar by Bax and Doris (after Toby’s barking warns them) to rescue Cathy and Madame Orizia in Letter 31 (pp. 226–230).", [0, 10]) });
  person("doris", 2, "Doris Griffin", "Agent & ally", { house: "town", major: true,
    ...at("Letters 2, 5, 31, 40 & 42", "Agent who directs Bax to Martha, gifts Ted’s ring (L5), fights Quorn in the cellar (L31), writes a farewell (L40), then returns after Ted’s warning to help confine Nicholas in the trunk (L42, pp. 289–291).", [1, 3, 10, 14]) });
  person("shell", 2, "Sheldon Hawes", "Prison cellmate", { house: "town", major: true,
    ...at("Letters 1, 6, 13, 24, 32 & 39", "Bax’s former cellmate (“Shotgun” Shell Hawes), recipient of Letter 1 (pp. 9–10), recommends attorney Ramsey (Letter 13), passes on Iron Mike’s account of Alexander Skotos (Letter 24, pp. 197–198), and advises Bax on pistols and dueling.", [1, 9, 13, 15]) });
  person("millie", 2, "Millie Dunn", "George’s wife", { house: "town", major: true,
    ...at("Letters 16, 30, 33 & 44", "George’s wife who opens a private ten-letter exchange with Bax outside George’s sight (Letter 16), recommends Madame Orizia, sends her photograph (Letter 33), and receives the contested closing letter (“Home!”, pp. 295–297).", [0, 15]) });
  person("nicholas", 2, "Nicholas", "Trunk vampire", { major: true,
    ...at("Letters 31, 36 & 41–43", "Vampire confined in limousine AQ1313’s rear trunk—separate from Old Nick, though “grown in the same trough” (L36, p. 259). Freed by George (L31), re-locked on siege night by Zwart, George, Doris, and Orizia, he calls Bax on Doris’s phone (L41).", [10, 12, 14]) });

  // Row 3: Estate officers, ghost, medium, compiler, and the trunk artifact (6 cards).
  person("hardaway", 3, "Jim Hardaway", "Skotos banker", { house: "town",
    ...at("Letters 14, 28 & 34", "Banker and estate manager for Alexander Skotos, one of only three mourners at Skotos’s closed-casket funeral (with Martha and Zwart), who reveals the 6-door, 3-axle antique limousine and Skotos estate (Letter 14, pp. 101–109).", [6, 11]) });
  person("trelawny", 3, "Urban Trelawny", "Estate attorney", { house: "town",
    ...at("Letters 20, 22 & 23", "Estate lawyer at 271 Wilson (3rd floor) who presides over the reading of Alexander Skotos’s will that George interrupts, leading to George’s arrest by Officer Kate Finn (Letters 22–23, pp. 166–176).", [7, 8]) });
  person("ted", 3, "Ted Griffin", "Doris’s late husband", { house: "town",
    ...at("Letters 5, 7 & 42", "Doris’s late husband whose wedding band she gives Bax (Letter 5); his ghost intervenes to save Bax from Ieuan (Letter 7, pp. 47–49) and warns Doris at her apartment with a TAG handkerchief on siege night (Letter 42, pp. 289–290).", [3, 4, 14]) });
  person("compiler", 3, "The Compiler", "Posthumous editor", { house: "town", major: true,
    ...at("Compiler’s Note & Significant Names", "Posthumous editor who omits all dates, arranges the 44 letters in a logical order rather than by receipt, notes Bax’s legal death, George’s disappearance, and the empty locked basement cabinet for the 12th-century Japanese ken (Fox Sword), and leaves Letter 44 unsettled (pp. 299–302).", [15]) });
  person("orizia", 3, "Madame Orizia", "Occult medium", { house: "town", major: true,
    ...at("Letters 19, 29, 31 & 41–43", "Professional medium recommended by Millie (Letter 19), rescued from Quorn in Black House’s cellar (Letter 31), helps Zwart, George, and Doris seal Nicholas back into the luggage trunk on siege night, and sends her final bill (Letter 43, pp. 293–294).", [0, 10, 14]) });
  person("trunk", 3, "Luggage Trunk", "On limousine AQ1313", { kind: "artifact", major: true,
    ...at("Letters 14, 31 & 41–43", "Heavy strapped-on rear trunk of the 6-door, 3-axle antique limousine (AQ1313, pp. 108–109, 151) requiring four men to lift; Nicholas’s prison broken open by George (L31) and shut again on siege night (L41–43).", [6, 10, 14]) });

  // Union & orthogonally planned edges (verified zero crossings, zero card piercings).
  marry("zwart", "martha", ["emlyn", "ieuan"], { kind: "liaison", label: "Eloped to Faerie",
    note: "Zwart Black and Martha Murrey eloped to Faerie and raised Emlyn and Ieuan there; in Letter 41 (pp. 284–286) they depart together for Faerie." });

  // Row 0 internal & elder-to-Row-1 relationships.
  link("goldwurm", "ambrosius", "counterpart", { label: "Murdered rival", certainty: "canonical",
    note: "Goldwurm murdered Emlyn’s master Ambrosius; Bax identifies Ambrosius as a friendly rival of Zwart Black, proving Goldwurm and Zwart are distinct sorcerers (Letters 9 & 38)." });
  link("martha", "thelma", "kin", { label: "Twins", certainty: "canonical" });
  link("ambrosius", "emlyn", "patronage", { label: "Master & apprentice", certainty: "canonical" });
  link("dunns", "bax", "adoptive", { label: "Raised him", certainty: "canonical" });
  link("dunns", "george", "adoptive", { label: "Raised him", certainty: "canonical" });

  // Hidden biological parenthood (Zwart & Martha -> Bax & George) & Zwart -> Toby via clean outer corridors (outside band left=66 and top=84).
  link("zwart", "toby", "bond", { label: "Animated hound", certainty: "canonical",
    via: [[310, 126], [50, 126], [50, 370]] });
  link("zwart", "bax", "secret-parent", { label: "Father, hidden", certainty: "canonical",
    note: "Revealed via GEAS Inc. and Martha in Letter 34 (pp. 244–250) and confirmed by Zwart in Letter 41 (pp. 284–286).",
    via: [[326, 76], [36, 76], [36, 470], [430, 470]] });
  link("martha", "bax", "secret-parent", { label: "Mother, hidden", certainty: "canonical",
    note: "Confessed at Martha’s house in Letter 34 (pp. 246–250): Martha is birth mother of both twin pairs." });
  link("zwart", "george", "secret-parent", { label: "Father, hidden", certainty: "canonical",
    via: [[360, 66], [984, 66], [984, 370]] });
  link("martha", "george", "secret-parent", { label: "Mother, hidden", certainty: "canonical",
    via: [[480, 124], [954, 124], [954, 344]] });

  // Row 1 internal relationships.
  link("emlyn", "ieuan", "kin", { label: "Twins", certainty: "canonical" });
  link("winker", "bax", "patronage", { label: "Frees fox · Fox Sword", certainty: "canonical",
    note: "Freed in Letter 5, Winker leads Bax into Faerie (Letters 20 & 38) and gifts him the 12th-century Japanese ken Fox Sword (Letter 31)." });
  link("bax", "george", "kin", { label: "Twins", certainty: "canonical" });
  link("bax", "george", "substitution", { label: "Letter 44 in Bax’s hand?", certainty: "disputed",
    note: "The closing letter (“Home!”, pp. 295–297) is signed George and addressed to Millie. Close readers argue Bax wrote it in George’s name; the printed signature stays George." });

  // Row 1 -> Row 2 clean fanning drops + Row 2 adjacencies.
  link("bax", "lupine", "counterpart", { label: "Strips wolfskin, L41", certainty: "canonical",
    note: "On siege night on the Skotos Strip, Bax strips Lupine’s wolfskin and summons three eight-foot Rivermen against her pack (Letter 41, pp. 277–284)." });
  link("doris", "quorn", "counterpart", { label: "Banishes in cellar, L31", certainty: "canonical",
    note: "Alerted by Toby’s barking, Doris and Bax descend into the cavernous cellar, banish Quorn, and rescue Cathy and Madame Orizia (Letter 31, pp. 226–230)." });
  link("bax", "doris", "liaison", { label: "Ends L40 · returns L42", certainty: "canonical" });
  link("bax", "shell", "bond", { label: "Former cellmates", certainty: "canonical" });
  link("george", "millie", "marriage", { label: "Wife · L44 disputed", certainty: "canonical",
    note: "George’s wife; Letter 44 proposes travel with her under George’s disputed signature." });
  link("george", "nicholas", "bond", { label: "Frees L31 · seals L41", certainty: "canonical" });

  // Row 2 -> Row 3 clean straight vertical drops + Row 3 adjacencies.
  link("doris", "ted", "marriage", { label: "Late husband · ghost", certainty: "canonical",
    note: "Ted’s ghost saves Bax from Ieuan (Letter 7) and warns Doris with a TAG handkerchief on siege night (Letter 42)." });
  link("shell", "compiler", "bond", { label: "Letters compiled", certainty: "canonical",
    note: "Letters to and from Shell, Millie, Doris, Orizia, and George are assembled without dates in the Compiler’s logical order (pp. 299–300)." });
  link("millie", "orizia", "patronage", { label: "Recommends medium", certainty: "canonical" });
  link("nicholas", "trunk", "possession", { label: "Confined in trunk", certainty: "canonical" });
  link("orizia", "trunk", "bond", { label: "Helps seal trunk", certainty: "canonical" });
  link("hardaway", "trelawny", "bond", { label: "Skotos estate & will", certainty: "canonical" });
  link("hardaway", "zwart", "patronage", { label: "Acts for Skotos", certainty: "canonical",
    via: [[22, 770], [22, 56], [344, 56]] });

  const drawn = t.layout();
  if (drawn.crossings.length) throw Error("The tree crosses: " + drawn.crossings.join("; "));
  const ROW = bands(ROWS, [
    "Elders, rival sorcerers & adoptive house",
    "The twins, foxwoman & iron hound",
    "Faerie perils, confidants & trunk vampire",
    "Estate agents, ghost, medium, compiler & trunk",
  ], { left: 66, right: 1376, half: 86 });

  return {
    id: "sorcerers-house-genealogy", name: "The Sorcerer’s House · The Families", title, author, category, companion,
    preview: [0, 0, 1400, 960], layout: "dense", brief,
    note: "Three pairs of twins, one sorcerer behind four names (Zwart Black, Mr. Black, Alexander Skotos, Old Nick), a separate rival warlock (Goldwurm), a separate trunk vampire (Nicholas), and one closing signature in dispute. The Dunns raised Bax and George; Zwart and Martha raised Emlyn and Ieuan in Faerie.",
    sources: genSources,
    geography: {
      chart: "genealogy", cartouche: [700, 26], brief,
      houses: [
        { id: "black", name: "Black / GEAS", color: "#5a4a3a" },
        { id: "dunn", name: "Dunn", color: "#3f5f7a" },
        { id: "faerie", name: "Of Faerie", color: "#3b6e58" },
        { id: "town", name: "Medicine Man", color: "#55606e" },
      ],
      bands: ROW, nodes: drawn.nodes, unions: drawn.unions, edges: drawn.edges,
      keyLabels: {
        substitution: "One name signed for another (disputed)",
        possession: "Confined in the limousine trunk",
      },
      dynamic: {
        presets: [
          { id: "old-nick-vs-nicholas", label: "Old Nick vs. Nicholas", mode: "cone", focusId: "zwart", direction: "both", depth: 2, showForms: true,
            note: "Expands Zwart Black’s four confirmed names (Mr. Black, Alexander Skotos, Old Nick) across his family while both Goldwurm and the trunk vampire Nicholas stand outside his lineage." },
          { id: "geas-and-skotos", label: "GEAS Inc. & Skotos", mode: "cone", focusId: "martha", direction: "both", depth: 2, showForms: true,
            note: "Traces GEAS Inc. CEO Martha Murrey (née Murray), VP/Sec-Treas Zwart Black / Alexander Skotos, banker Jim Hardaway, and twin Thelma Naber." },
          { id: "hidden-parents", label: "The hidden parents", mode: "cone", focusId: "bax", direction: "ancestors", depth: 2,
            note: "Traces Bax’s adoptive Dunns alongside his hidden biological parents Martha Murrey and Zwart Black." },
          { id: "letter-44-dispute", label: "The disputed signature", mode: "cone", focusId: "george", direction: "both", depth: 1,
            note: "Focuses on George Dunn, his twin Bax’s disputed substitution edge, Millie Dunn, and Nicholas." },
        ],
      },
      annotations: [
        { at: [1032, 118], width: 326, kind: "note", title: "Aunt Carla’s trust",
          text: "The Dunns raised orphaned twins Bax and George; Aunt Carla Baxter’s college-trust will (Letter 23, pp. 177–178) paid for Bax’s two Ph.D.s and deepened the twins’ rift. Black House comes from his birth family, confessed by Martha in Letter 34." },
        { at: [1032, 326], width: 326, kind: "note", title: "Two Nicks · Goldwurm separate",
          text: "Old Nick is Zwart Black—also GEAS officer Alexander Skotos—who drops his disguise with a gold-headed crutch in Letter 41. Nicholas is a separate trunk vampire (“same trough,” L36). Goldwurm is a separate warlock who killed Ambrosius (Letters 9 & 38)." },
        { at: [1032, 718], width: 326, kind: "note", title: "GEAS Inc. & the empty cabinet",
          text: "Checking GEAS Inc. officers (Martha CEO, Z. Black VP, A. Skotos Sec/Treas) leads Bax to Martha’s house in Letter 34. In the Compiler’s Note (pp. 299–300), Bax is legally dead, George vanished, and the Fox Sword cabinet stands empty." },
      ],
    },
    places: { regions: regions(ROW) },
    books: [{
      title, sources: genSources,
      limits: "Every solid edge reflects the Tor Books 2010 text directly; Letter 44’s authorship stays marked disputed and unresolved. The Dunns are drawn as one adoptive household. Goldwurm is drawn as a separate sorcerer rather than an alias of Zwart Black.",
      routes: [
        { name: "The hidden parents", stops: ["The Dunns", "Bax Dunn", "Zwart Black", "Martha Murrey", "Emlyn"], refs: [1, 11, 14],
          note: "Raised by the Dunns with Aunt Carla’s college trust, Bax learns at Martha’s house (Letter 34, pp. 244–250) that Martha and Zwart Black = Alexander Skotos are his birth parents, confirmed on siege night in Letter 41.",
          visits: [
            { id: "parents/dunns", place: "The Dunns", label: "Adoptive household", locator: "Letter 23, pp. 177–178", note: "Raised orphaned Bax and George; Aunt Carla Baxter’s odd college-trust will funded Bax’s two Ph.D.s and soured George.", refs: [8] },
            { id: "parents/bax", place: "Bax Dunn", label: "Unexpected deed holder", locator: "Letter 2, p. 20", note: "Arriving paroled in Medicine Man, Bax finds his own name already recorded on Mr. Black’s deed to Black House.", refs: [2] },
            { id: "parents/zwart", place: "Zwart Black", label: "Father unveiled", locator: "Letter 41, pp. 284–286", note: "Shedding the Old Nick disguise with his gold-headed crutch, Zwart hails Bax as brother sorcerer and son.", refs: [14] },
            { id: "parents/martha", place: "Martha Murrey", label: "Maternity confession", locator: "Letter 34, pp. 246–250", note: "Confronted at her house after Bax inspects GEAS Inc. records, Martha confesses she bore both twin pairs.", refs: [11] },
            { id: "parents/emlyn", place: "Emlyn", label: "Faerie half-raised twin", locator: "Letters 2 & 9", note: "Younger son of Zwart and Martha raised in Faerie; drops the Longlight and Triannulus when Bax startles him.", refs: [1, 5] },
          ] },
        { name: "GEAS Inc. & the Skotos estate", stops: ["Jim Hardaway", "Urban Trelawny", "Zwart Black", "Martha Murrey", "Thelma Naber"], refs: [2, 6, 8, 11],
          note: "Banker Jim Hardaway and attorney Urban Trelawny administer Alexander Skotos’s estate until GEAS Inc. records lead Bax via 90-year-old Thelma Naber to Martha’s confession uniting Zwart Black and Skotos.",
          visits: [
            { id: "geas/hardaway", place: "Jim Hardaway", label: "Funeral & limousine", locator: "Letter 14, pp. 101–109", note: "One of only three mourners at Skotos’s closed-casket burial, Hardaway inventories the estate and 3-axle limousine AQ1313.", refs: [6] },
            { id: "geas/trelawny", place: "Urban Trelawny", label: "Will reading at 271 Wilson", locator: "Letters 22–23, pp. 166–176", note: "Estate attorney whose reading of Skotos’s will ends when George storms the office and Officer Kate Finn arrests him.", refs: [8] },
            { id: "geas/zwart", place: "Zwart Black", label: "VP & Sec/Treas", locator: "Letter 34, pp. 244–247", note: "Corporate filings list Z. Black as VP and Alexander Skotos as Sec/Treas of GEAS Inc.—two aliases of one sorcerer.", refs: [11] },
            { id: "geas/martha", place: "Martha Murrey", label: "GEAS Inc. CEO", locator: "Letter 34, pp. 244–250", note: "As GEAS Inc. CEO and real-estate agent, Martha directed Black House’s deed to Bax and confirms Zwart = Skotos.", refs: [11] },
            { id: "geas/thelma", place: "Thelma Naber", label: "Ninety-year-old twin", locator: "Letter 34, pp. 243–246", note: "Black House’s elderly neighbor (née Murray) provides the family link proving Martha’s age, birth surname, and elopement.", refs: [11] },
          ] },
        { name: "The last signature & archive", stops: ["Bax Dunn", "George Dunn", "Millie Dunn", "The Compiler"], refs: [0, 13, 15],
          note: "After fourteen unanswered letters, George sends one duel challenge (Letter 37). Letter 44 (“Home!”, pp. 295–297) carries George’s name to Millie; the Compiler omits dates and leaves authorship open.",
          visits: [
            { id: "sig/bax", place: "Bax Dunn", label: "29 outgoing letters", locator: "Letters 1–43", note: "Writes or receives every one of the first 43 letters; declared legally dead in the posthumous Compiler’s Note.", refs: [0, 15] },
            { id: "sig/george", place: "George Dunn", label: "Silence & challenge", locator: "Letter 37, pp. 261–262", note: "Answers fourteen letters only once—a duel challenge from Faerie—then vanishes two years before the edition appears.", refs: [13, 15] },
            { id: "sig/millie", place: "Millie Dunn", label: "Private correspondent", locator: "Letters 16 & 44", note: "Maintains a ten-letter secret exchange with Bax and receives the contested “Home!” travel proposal signed George.", refs: [0, 15] },
            { id: "sig/compiler", place: "The Compiler", label: "Undated logical order", locator: "Compiler’s Note, pp. 299–300", note: "Strips dates, arranges letters logically, reports the locked Fox Sword cabinet empty, and declines to settle Letter 44.", refs: [15] },
          ] },
        { name: "The master and his iron hound", stops: ["Zwart Black", "Toby", "Quorn"], refs: [7, 10, 12, 14],
          note: "Returning in Letter 18 and formally hired in Letter 20, Old Nick keeps his terrier Toby—tied to the iron lawn hounds—whose barking prompts Quorn’s Letter 31 cellar banishing.",
          visits: [
            { id: "hound/zwart", place: "Zwart Black", label: "Butler in disguise", locator: "Letters 18, 20 & 41", note: "Evicted as a tramp (L17), returns acting as butler (L18), formally hired (L20), and unmasked carrying his gold-headed crutch (L41).", refs: [7, 14] },
            { id: "hound/toby", place: "Toby", label: "Iron lawn sentinel", locator: "Letters 20 & 31", note: "Animated cast-iron hound accompanying Old Nick; his furious barking leads Bax and Doris down to the cellar rescue.", refs: [7, 10] },
            { id: "hound/quorn", place: "Quorn", label: "Cellar ambush", locator: "Letter 31, pp. 226–230", note: "House ogre cornering Cathy and Madame Orizia in the cavernous basement until Bax and Doris banish him.", refs: [10] },
          ] },
        { name: "The limousine trunk & Nicholas", stops: ["George Dunn", "Nicholas", "Luggage Trunk", "Madame Orizia"], refs: [6, 10, 12, 14],
          note: "Separate from Old Nick (“grown in the same trough,” L36), Nicholas rides in limousine AQ1313’s rear trunk; George frees him in Letter 31 and helps seal him back in on siege night.",
          visits: [
            { id: "trunk/george", place: "George Dunn", label: "Opens & re-seals trunk", locator: "Letters 31 & 41", note: "Breaks open the rear trunk in Letter 31 and returns with stake and sledge on siege night to force Nicholas inside.", refs: [10, 14] },
            { id: "trunk/nicholas", place: "Nicholas", label: "Phone call from inside", locator: "Letter 41, pp. 282–283", note: "Vampire calling Bax on Doris’s cell phone from inside the locked trunk while Bax fights Lupine on the Strip.", refs: [14] },
            { id: "trunk/chest", place: "Luggage Trunk", label: "Strapped to AQ1313", locator: "Letter 14, pp. 108–109", note: "Massive four-man luggage trunk bolted behind the 6-door, 3-axle antique limousine inside Black House’s garage.", refs: [6] },
            { id: "trunk/orizia", place: "Madame Orizia", label: "Confinement & bill", locator: "Letters 41–43", note: "Medium who joins Zwart, George, and Doris sealing the trunk on siege night and sends containment advice with her bill.", refs: [14] },
          ] },
        { name: "Rival sorcerers of Faerie", stops: ["Goldwurm", "Ambrosius", "Emlyn", "Ieuan", "Lupine"], refs: [4, 5, 13, 14],
          note: "Emlyn’s master Ambrosius—Zwart Black’s friendly rival—was murdered by Goldwurm of Goldwurm’s Spire (Letters 9 & 38). Meanwhile Ieuan and werewolf sorceress Lupine threaten Bax across Black House and the Strip.",
          visits: [
            { id: "rivals/goldwurm", place: "Goldwurm", label: "Criminal warlock", locator: "Letters 9 & 38", note: "Distinct sorcerer in Goldwurm’s Spire (glimpsed through the painted-shut attic dormer) who murdered Ambrosius.", refs: [5, 13] },
            { id: "rivals/ambrosius", place: "Ambrosius", label: "Murdered master", locator: "Letters 9 & 38", note: "Faerie sorcerer and friendly rival of Zwart Black who trained Emlyn before Goldwurm killed him.", refs: [5, 13] },
            { id: "rivals/emlyn", place: "Emlyn", label: "Rings & pantry stair", locator: "Letters 2 & 9", note: "Escapes out an upstairs window (L2), then reconciles with Bax to teach the Triannulus and expose Ieuan (L9).", refs: [1, 5] },
            { id: "rivals/ieuan", place: "Ieuan", label: "Night attacker & double", locator: "Letters 7 & 9", note: "Violent twin who beats Bax until Ted’s ghost arrives (L7) and impersonates Emlyn in the attic (L9).", refs: [4, 5] },
            { id: "rivals/lupine", place: "Lupine", label: "Skotos Strip duel", locator: "Letters 18, 22 & 41", note: "Werewolf sorceress hunting Emlyn until Bax strips her wolfskin and summons three Rivermen on siege night.", refs: [7, 14] },
          ] },
        { name: "The Griffins & the ghost’s warning", stops: ["Doris Griffin", "Ted Griffin", "Bax Dunn"], refs: [3, 4, 10, 14],
          note: "Doris gives Bax her late husband Ted’s ring (Letter 5); Ted’s ghost saves Bax from Ieuan (Letter 7) and warns Doris with a TAG handkerchief so she returns on siege night (Letter 42).",
          visits: [
            { id: "griffins/doris", place: "Doris Griffin", label: "Agent & siege ally", locator: "Letters 2, 5, 31 & 42", note: "Guides Bax to Martha, helps banish Quorn from the cellar, writes a farewell (L40), then returns to lock the trunk.", refs: [1, 10, 14] },
            { id: "griffins/ted", place: "Ted Griffin", label: "Ghost & TAG cloth", locator: "Letters 7 & 42", note: "Late husband whose ring Bax wears; his ghost drives off Ieuan (L7) and warns Doris at her apartment (L42).", refs: [4, 14] },
            { id: "griffins/bax", place: "Bax Dunn", label: "Protected heir", locator: "Letters 5, 7 & 42", note: "Receives Ted’s band from Doris, survives Ieuan’s midnight beating through Ted’s intervention, and reads Doris’s retrograde apology.", refs: [3, 4, 14] },
          ] },
        { name: "The cellmate & the foxwoman", stops: ["Sheldon Hawes", "Bax Dunn", "Winker Inari"], refs: [1, 3, 7, 9, 10, 13],
          note: "From prison, Sheldon “Shell” Hawes relays Iron Mike’s story of Skotos (p. 197) and pistol advice; at Black House, Winker Inari guides Bax through both upstairs portals and gifts the Fox Sword.",
          visits: [
            { id: "allies/shell", place: "Sheldon Hawes", label: "Prison counselor", locator: "Letters 1, 6, 13, 24 & 39", note: "Receives Letter 1, recommends attorney Ramsey, passes on Iron Mike’s recollection of Skotos, and sends dueling advice.", refs: [1, 9, 13] },
            { id: "allies/bax", place: "Bax Dunn", label: "Between prison & Faerie", locator: "Letters 1, 5, 20 & 38", note: "Bridges prison correspondence with Shell and magical crossings beside Winker through Black House’s upstairs portals.", refs: [1, 3, 7, 13] },
            { id: "allies/winker", place: "Winker Inari", label: "Foxwoman & Fox Sword", locator: "Letters 5, 20, 31 & 38", note: "Freed from the attic cage (L5), leads Bax through window (L20) and fireplace screen (L38), and gifts the 12th-c. ken.", refs: [3, 7, 10, 13] },
          ] },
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
  if (sheet.id === "sorcerers-house") {
    for (const stale of ["sh-01.json", "levels.json"]) {
      const p = path.join(dir, stale);
      if (fs.existsSync(p)) fs.rmSync(p);
    }
  }
  written++;
  console.log(sheet.id, bytes, "of", limit);
}
if (want && !written) throw Error("No sheet is called " + want);
