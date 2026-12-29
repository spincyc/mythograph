// Coordinate skeleton, dual-axis strata, reading-order course, and loop geometry
// for solar-new-sun-loops (Severian's Time Loops & Retrograde Returns).
//
// Horizontal axis (left -> right): New Sun reading order from Shadow Ch. 1 to Urth Ch. 51.
// Vertical axis (bottom -> top): Urth's deep ages rising from Primeval Stone Town and
// Typhon's Empire through Severian's Commonwealth and Briah/Yesod to Ushas's flooded shore.
//
// Zero literary prose lives here — every event name is a valid source shortening,
// and every caption/note/locator loads strictly from sources/solar-cycle/.
"use strict";

const K = require("../../kit/shapes");
const { smooth, dist } = K;

// ── Dual-axis frame bounds (inside 1400x960 canvas, clear of neatline) ──
const GRID = {
  left: 68,
  right: 1368,
  top: 42,
  bottom: 904,
  // Horizontal book columns (reading order left -> right; every dot inside its own column)
  books: [
    { key: "bk-shadow", x0: 68, x1: 376 },
    { key: "bk-claw", x0: 376, x1: 550 },
    { key: "bk-sword", x0: 550, x1: 614 },
    { key: "bk-citadel", x0: 614, x1: 810 },
    { key: "bk-urth", x0: 810, x1: 1368, labelX: 992 },
  ],
  // Vertical story-age stratum headers (rising bottom -> top, clear of x = 68 axis & FIRST_INSET!)
  ages: [
    { key: "age-ushas", y0: 42, y1: 244, labelX: 152, labelY: 231 },
    { key: "age-yesod", y0: 244, y1: 358, labelX: 152, labelY: 286 },
    { key: "age-commonwealth", y0: 358, y1: 668, labelX: 186, labelY: 468 },
    { key: "age-typhon", y0: 668, y1: 796, labelX: 162, labelY: 742 },
    { key: "age-primeval", y0: 796, y1: 904, labelX: 172, labelY: 856 },
  ],
};

// Framed speculative inset panel (earlier clawless First Severian / Triskele cycle,
// visually boxed off from Primeval Stone Town & Typhon's Empire strata)
const FIRST_INSET = { x0: 294, y0: 710, x1: 512, y1: 890 };

// Off-path causal spur for Ymar founding the Autarchy (strictly AFTER Mount Typhon,
// branching upward toward the Commonwealth stratum rather than on Severian's lived road)
const YMAR_AT = [1080, 694];

// ── Severian's continuous reading-order lived course ──
// Stays 100% inside COMMONWEALTH (y = 608 -> 404) from Shadow through Citadel,
// climbs across y = 358 into BRIAH & YESOD ONLY when boarding Tzadkiel's Starship,
// plunges past Dis into Typhon's Empire (Conciliator -> Mount Typhon, directly!),
// climbs Brook Madregot to Cenotaph/Flood/Sunken Nessus, plunges to Primeval Stone Town,
// and vaults up the Corridors of Time to Ushas's coastal bower.
const COURSE_PTS = [
  // Shadow Ch. 1 -> Ch. 33 (inside Commonwealth band y = 358..668, cleanly above y = 668 horizon!)
  [126, 586],
  [182, 570],
  [236, 554],
  [290, 538],
  [346, 524],
  // Claw Ch. 3 -> Ch. 31
  [404, 510],
  [462, 494],
  [520, 478],
  // Sword Ch. 28-38
  [584, 462],
  // Citadel Ch. 30 -> Ch. 38 (ALL strictly inside Commonwealth y >= 404 > 358!)
  [642, 446],
  [694, 430],
  [742, 416],
  [786, 404],
  // Climb across Commonwealth/Briah horizon (y = 358) into Urth I: Briah & Yesod
  [810, 362],
  [834, 326],
  [896, 304],
  [960, 290],
  // Loop 1: Retrograde plunge past Dis down into Typhon's Empire
  [986, 344],
  [992, 464],
  [984, 610],
  [976, 714],
  [966, 754],
  // Urth II: Conciliator Walks Gyoll directly to Claw Forged on Mount Typhon (NOT via Ymar!)
  [1006, 757],
  [1046, 760],
  // Loop 2: Brook Madregot seven-pace ascent up to Valeria's Cenotaph
  [1076, 748],
  [1108, 704],
  [1110, 588],
  [1104, 472],
  [1098, 344],
  [1096, 224],
  // Urth III: Cenotaph -> Flood -> Drowned Mausoleum -> Sunken Nessus
  [1140, 178],
  [1190, 136],
  [1244, 102],
  // Loop 3: Flood dive plunging all the way down to Primeval Stone Town
  [1222, 168],
  [1232, 340],
  [1228, 566],
  [1220, 740],
  [1212, 852],
  // Urth IV: Apu-Punchau's corpse & eidolon
  [1290, 846],
  // Loop 4: Corridors of Time ascent up to Settled Ushas's bower
  [1328, 784],
  [1346, 620],
  [1354, 412],
  [1354, 220],
  [1344, 114],
];

const LIFE = smooth(COURSE_PTS, 5);
const onLife = (wish) =>
  LIFE.reduce((best, p, i) => (dist(p, wish) < best.d ? { d: dist(p, wish), i } : best), { d: Infinity });

const SEG_INDICES = {
  dis: onLife([960, 290]).i,
  gyoll: onLife([966, 754]).i,
  typhon: onLife([1046, 760]).i,
  cenotaph: onLife([1096, 224]).i,
  sunken: onLife([1244, 102]).i,
  apu: onLife([1212, 852]).i,
  corpse: onLife([1290, 846]).i,
};

// ── Major events (17.8u -> 16.7u rendered; secondary 16.0u -> 15.04u rendered) ──
const GREAT = [
  "sc-necropolis",
  "sc-botanic-dorcas",
  "sc-stone-town-ruin",
  "sc-baldanders-castle",
  "ca-deductions-on-the-first-severian",
  "sc-tzadkiel-ship",
  "sc-dis-tender-jump",
  "sc-conciliator-gyoll",
  "sc-conciliator-typhon",
  "uns-brook-madregot-and-the-banished-part",
  "sc-ushas-flood",
  "sc-sunken-nessus",
  "sc-apu-punchau-reign",
  "sc-ushas-bower",
];

const SMALL = 16.0;
const LARGE = 17.8;

// ── All 27 scoped events: exact station on LIFE + OWN-x-anchored clear label pocket ──
// Every Commonwealth label stays within ±8u of its own dot's x-coordinate and strictly
// inside COMMONWEALTH (y = 358..668) with zero neighbor swapping!
const EVENTS = {
  // Shadow (x: 126..346 — ALL cleanly inside COMMONWEALTH above y = 668!)
  "sc-necropolis": { on: [126, 586], x: 126, y: 602, wrap: 13, size: LARGE },
  "sc-triskele-valeria": { on: [182, 570], x: 176, y: 552, wrap: 13, up: true, size: SMALL },
  "st-ch04-triskele-returns": { on: [236, 554], x: 236, y: 572, wrap: 15, size: SMALL },
  "sc-botanic-dorcas": { on: [290, 538], x: 284, y: 518, wrap: 15, up: true, size: LARGE },
  "st-ch33-aquastor-malrubius-triskele": { on: [346, 524], x: 356, y: 542, wrap: 13, size: SMALL },
  // Claw (x: 404..520)
  "cc-ch03-chained-green-man": { on: [404, 510], x: 404, y: 480, wrap: 12, up: true, size: SMALL },
  "sc-stone-town-ruin": { on: [462, 494], x: 454, y: 514, wrap: 11, size: LARGE },
  "cc-ch31-extended-time-serpent-apu-punchau": { on: [520, 478], x: 518, y: 454, wrap: 16, up: true, size: SMALL },
  // Sword (x: 584)
  "sc-baldanders-castle": { on: [584, 462], x: 588, y: 480, wrap: 13, size: LARGE },
  // Citadel (x: 642..786 — ALL 100% inside COMMONWEALTH below y = 358!)
  "ca-the-green-man-departs-down": { on: [642, 446], x: 628, y: 420, wrap: 12, up: true, size: SMALL },
  "ca-reclaiming-vodaluss-coin-in-the": { on: [694, 430], x: 682, y: 448, wrap: 13, size: SMALL },
  "ca-deductions-on-the-first-severian": { on: [742, 416], x: 744, y: 396, wrap: 15, up: true, size: LARGE },
  "sc-autarch-memoir": { on: [786, 404], x: 800, y: 420, wrap: 11, size: SMALL },
  // Urth I: Briah & Yesod (x: 834..960 — enters starry Briah ONLY here!)
  "sc-tzadkiel-ship": { on: [834, 326], x: 828, y: 308, wrap: 12, up: true, size: LARGE },
  "sc-yesod-trial": { on: [896, 304], x: 878, y: 318, wrap: 10, size: SMALL },
  "sc-dis-tender-jump": { on: [960, 290], x: 960, y: 274, wrap: 16, up: true, size: LARGE },
  // Urth II: Typhon's Empire (x: 966..1046; Ymar branches OFF-PATH upward AFTER Mount Typhon!)
  "sc-conciliator-gyoll": { on: [966, 754], x: 886, y: 758, wrap: 13, size: LARGE },
  "sc-conciliator-typhon": { on: [1046, 760], x: 1044, y: 774, wrap: 16, size: LARGE },
  "sc-ymar-commonwealth": { on: [1076, 748], x: 1054, y: 650, wrap: 13, up: true, size: SMALL },
  // Urth III: Brook Madregot, Cenotaph, Flood, Drowned Mausoleum, Sunken Nessus
  // (All upper-right labels strictly on uniform bright pale cream dawn sky!)
  "uns-brook-madregot-and-the-banished-part": { on: [1104, 472], x: 1164, y: 462, wrap: 11, size: LARGE },
  "sc-madregot-return": { on: [1096, 224], x: 1028, y: 194, wrap: 13, size: SMALL },
  "sc-ushas-flood": { on: [1140, 178], x: 1082, y: 160, wrap: 13, up: true, size: LARGE },
  "uns-necropolis-gate-mausoleum-threshold-and-ascent": { on: [1190, 136], x: 1172, y: 118, wrap: 12, up: true, size: SMALL },
  "sc-sunken-nessus": { on: [1244, 102], x: 1272, y: 78, wrap: 15, up: true, size: LARGE },
  // Urth IV: Primeval Stone Town & Ushas Coastal Bower
  "sc-apu-punchau-reign": { on: [1212, 852], x: 1122, y: 810, wrap: 14, size: LARGE },
  "uns-apu-punchaus-corpse-and-the-nature": { on: [1290, 846], x: 1326, y: 866, wrap: 12, size: SMALL },
  "sc-ushas-bower": { on: [1344, 114], x: 1296, y: 126, wrap: 10, size: LARGE },
};

// ── Sweeping loop arc curves (every curve routed strictly clear of all words & medallions!) ──
const ARCS = {
  // 1. Tender plunge past Dis (Yesod -> Typhon's Empire)
  disRetro: [[960, 290], [986, 344], [992, 464], [984, 610], [966, 754]],
  // 2. Claw bootstrap (Mount Typhon -> Botanic Gardens, curving cleanly below Typhon medallion & st-ch33!)
  clawBoot: [[1046, 760], [992, 738], [914, 728], [818, 704], [690, 672], [536, 646], [392, 628], [304, 608], [296, 574], [290, 538]],
  // 3. Brook Madregot forward leap (Mount Typhon -> Severian's Cenotaph)
  madregot: [[1046, 760], [1076, 748], [1108, 704], [1110, 588], [1104, 472], [1098, 344], [1096, 224]],
  // 4. Juturna's bootstrap pledge (New Sun Flood -> Boyhood Necropolis, arching cleanly above & left of COMMONWEALTH)
  juturna: [[1140, 178], [998, 166], [834, 178], [620, 214], [372, 294], [190, 368], [86, 434], [78, 522], [126, 586]],
  // 5. Flood dive to Primeval Stone Town (Sunken Nessus -> Apu-Punchau, curving cleanly left of Corridors Return to Ushas)
  sunkenRetro: [[1244, 102], [1222, 168], [1232, 340], [1228, 566], [1220, 740], [1212, 852]],
  // 6. Stone Town Séance loop (exits right of Stone Town Ruin Séance above label, drops through open channel to Primeval Stone Town)
  seanceLoop: [[462, 494], [506, 502], [520, 560], [566, 668], [668, 768], [842, 834], [1052, 850], [1212, 852]],
  // 7. Corridors of Time leap (Apu-Punchau -> Settled Ushas)
  corridorsUp: [[1212, 852], [1290, 846], [1334, 780], [1348, 610], [1354, 398], [1354, 220], [1344, 114]],
  // Separate upward causal spur for Ymar founding the Autarchy (strictly post-Typhon, NOT Severian's lived road!)
  ymarSpur: [[1046, 760], [1072, 728], YMAR_AT],
  ymar: [[966, 754], [1036, 738], YMAR_AT],
  coffer: [[786, 404], [810, 362], [834, 326]],
};

// Speculative dashed / dotted arcs (100% clear of ALL labels and the New Sun!)
const OPEN_ARCS = {
  // Left dashed link from framed First Severian inset cleanly left of Necropolis Rescue into Boyhood Necropolis
  firstSeverianLeft: [[294, 734], [170, 704], [72, 658], [68, 614], [126, 586]],
  // Main dashed sweep from framed First Severian inset cleanly BELOW lower labels & between Coin/Memoir to Citadel Ch. 38
  firstSeverian: [[512, 718], [562, 652], [634, 594], [708, 538], [748, 494], [748, 454], [742, 416]],
  // Second body / Sleeper open question rising cleanly right of caption & aiming smoothly toward Ushas's coastal bower
  sleeperGhost: [[1298, 782], [1316, 672], [1318, 514], [1316, 360], [1322, 248], [1342, 198], [1346, 134]],
  // Green Man's future Corridors beams (keyed in legend; 100% clear of New Sun and every label!)
  greenManIn: [[596, 56], [484, 152], [398, 272], [358, 396], [358, 482], [376, 506], [404, 510]],
  greenManOut: [[642, 446], [680, 422], [684, 372], [674, 298], [672, 214], [700, 128], [748, 56]],
};

// Lead links resting on the plate (each painted by scene + crisp 16u label on UNIFORM ground!)
const LEADS = {
  "lnk-dis-conciliator-retro": {
    via: ARCS.disRetro.slice(1, -1),
    painted: true,
    at: [956, 534],
    angle: 88,
    size: 16.0,
  },
  "lnk-claw-bootstrap": {
    via: ARCS.clawBoot.slice(1, -1),
    painted: true,
    at: [638, 644],
    angle: 10,
    size: 16.0,
  },
  "lnk-madregot-forward": {
    via: ARCS.madregot.slice(1, -1),
    painted: true,
    at: [1136, 576],
    angle: -89,
    size: 16.0,
  },
  "lnk-juturna-bootstrap": {
    via: ARCS.juturna.slice(1, -1),
    painted: true,
    at: [796, 168],
    angle: -5,
    size: 16.0,
  },
  "lnk-sunken-apu-retro": {
    via: ARCS.sunkenRetro.slice(1, -1),
    painted: true,
    at: [1206, 534],
    angle: 88,
    size: 16.0,
  },
  "lnk-stonetown-apu-loop": {
    via: ARCS.seanceLoop.slice(1, -1),
    painted: true,
    at: [764, 782],
    angle: 20,
    size: 16.0,
  },
  "lnk-apu-ushas-jump": {
    via: ARCS.corridorsUp.slice(1, -1),
    painted: true,
    at: [1334, 496],
    angle: -89,
    size: 16.0,
  },
};

const ROUND = {
  "lnk-ymar-autarchy": { via: ARCS.ymar.slice(1, -1) },
  "lnk-memoir-coffer": { via: ARCS.coffer.slice(1, -1) },
};

// Four calendar seams marked with gold double-slash notches + closely anchored captions!
const SEAMS = [
  { key: "seam-katharine", at: [154, 578], labelAt: [244, 642], wrap: 15, leader: [[158, 585], [204, 628]] },
  { key: "seam-coffer", at: [810, 362], labelAt: [876, 392], leader: [[818, 366], [838, 382]] },
  { key: "seam-dilation", at: [926, 297], labelAt: [884, 218], leader: [[922, 290], [898, 236]] },
  { key: "seam-stars", at: [1252, 849], labelAt: [1234, 886], wrap: 14, leader: [[1250, 855], [1240, 872]] },
];

// Tour trail highlight colors (distinct across all 4 curated New Sun loop tours)
const TRAIL = {
  "loops-claw-conciliator": "#d97824",
  "loops-madregot-mausoleum": "#2b86a8",
  "loops-stone-town": "#b84528",
  "loops-first-severian": "#7e4694",
};

module.exports = {
  GRID,
  FIRST_INSET,
  YMAR_AT,
  COURSE_PTS,
  LIFE,
  SEG_INDICES,
  onLife,
  GREAT,
  SMALL,
  LARGE,
  EVENTS,
  ARCS,
  OPEN_ARCS,
  LEADS,
  ROUND,
  SEAMS,
  TRAIL,
};
