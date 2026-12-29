// The Castle Cut Open: Castle Dracula from the look-out to the vault, seen from the south.
// Names, notes, tours and citations come from sources/dracula through the cutaway builder. The
// night and the walls are in castle-setting.js, the rooms in castle-rooms.js, and what lies under
// them in castle-below.js. The people are the cast of all the sheets of this book, in cast.js.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { GROUP, getGroup, resolveSheetDir, writeStage } = require("./common");
const { L } = require("./castle-setting");
const { scene } = require("./castle-scene");

const SHEET = "dracula-castle";
const boxOf = (n) => { const r = L[n]; return [r.x, r.y, r.w, r.h]; };

// The ways of the house, piece by piece. Every tour walks along these, so that a line on the sheet is
// a way that a man could go: up from the hall, along the guest's floor, up to the look-out, along the
// ledge, in at the Count's window, down the one stair and out on the chapel floor.
const WAY = {
  hall: [[596, 588], [574, 579], [598, 548], [636, 512], [661, 470], [661, 402]], // up into the dining-room, as he is led
  west: [[600, 400], [500, 401], [440, 401], [402, 398], [391, 376], [391, 316]],
  east: [[676, 399], [720, 399], [772, 398]],
  up: [[784, 384], [788, 300], [812, 262], [862, 258], [866, 236]],
  ledge: [[868, 244], [884, 264], [960, 266], [1080, 267], [1124, 286], [1146, 344]],
  window: [[1112, 396], [1062, 400], [1010, 404]],
  stair: [[950, 404], [922, 420], [901, 470], [900, 620], [900, 740], [900, 826], [894, 852]],
  floor: [[868, 860], [790, 863], [706, 863]],
  wing: [[546, 588], [498, 573], [440, 571], [320, 571]],
  chapel: [[668, 852], [663, 780], [660, 730], [620, 708], [540, 706]],
  vault: [[722, 872], [728, 890]],
  yard: [[630, 606], [700, 606]],
  gate: [[752, 590], [756, 574]],
};
const go = (...legs) => legs.flatMap((l) => (typeof l === "string" ? (l[0] === "-" ? [...WAY[l.slice(1)]].reverse() : WAY[l]) : [l]));

function generate(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  // The names stand large on the picture, so the stop beside each has none of its own.
  const titles = {}, great = (id, at, set, name, wrap) => { titles[name] = { at: set, size: 19.6, kind: "plain", ...(wrap && { wrap }) }; return { [id]: { at, name, tier: "settlement", kind: "illustrated", minZoom: 16 } }; }, says = (key, source, at, more) => ({ text: say(key), source, at, size: 17, ...more });
  const built = cutawaySheet(group, SHEET, {
    // The name of the sheet stands over the bare wall, because a phone opens where the name is.
    scene: scene(), cartouche: [1158, 96], block: { kind: "open", width: 440, size: 36, small: 15.2 },
    buildings: [[178, 60, 1090, 830]],
    places: {
      ...great("castle-south-window", [866, 214], [610, 110], "Look-out"),
      ...great("castle-counts-room", [1000, 404], [1000, 435], "Count’s own room", 8),
      ...great("castle-south-wall", [1168, 410], [966, 247], "South wall"),
      ...great("castle-octagon", [590, 401], [592, 424], "Eight-sided room"),
      ...great("castle-supper-room", [708, 401], [716, 424], "Dining-room"),
      ...great("castle-library", [836, 401], [838, 424], "Library"),
      ...great("castle-bedroom", [391, 300], [470, 277], "Jonathan’s bedroom"),
      ...great("castle-ladies-wing", [246, 572], [262, 598], "Ladies’ wing"),
      ...great("castle-great-door", [600, 603], [588, 627], "Great door"),
      ...great("castle-courtyard", [748, 603], [752, 627], "Courtyard"),
      ...great("castle-gateway", [757, 566], [780, 488], "Great gateway"),
      ...great("castle-winding-stair", [900, 572], [1008, 592], "Winding stair"),
      ...great("castle-chapel", [512, 706], [554, 692], "Ruined chapel"),
      ...great("castle-vaults", [728, 900], [772, 912], "Vaults"),
      ...great("castle-lordly-tomb", [766, 862], [814, 884], "Tomb with one word"),
      ...great("castle-precipice", [1246, 690], [1300, 694], "Precipice"),
    },
    titles,
    omit: { "castle-dracula": "the whole sheet is the castle" },
    captions: [
      says("lookout", "castle-south-window", [588, 134]),
      says("glass", "ev-shave-mirror", [486, 252]),
      says("door", "ev-castle-door", [588, 647]),
      says("lizard", "ev-lizard", [1306, 492], { wrap: 14 }),
      says("gold", "thing-gold-heap", [997, 487], { wrap: 13 }),
      says("ladies", "ev-three-sisters", [364, 620]),
      says("gate", "ev-mother-gate", [770, 459]),
      says("stair", "castle-winding-stair", [1008, 625], { wrap: 15 }),
      says("boxes", "ev-down-to-chapel", [550, 767]),
      says("other-way", "castle-chapel", [404, 787], { wrap: 14 }),
      says("vault", "ev-down-to-chapel", [846, 935]),
      says("drop", "castle-precipice", [1248, 806], { along: [[1244, 716], [1248, 806], [1252, 900]] }),
    ],
    figures: [
      { entity: "jonathan-harker", look: ["Shorthand pocket notebook"], at: [818, 250], height: 54, wide: 70 },
      { entity: "count-dracula", look: ["black dress"], at: [1142, 566], height: 144, wide: 104 },
      { entity: "three-sisters", look: ["white teeth"], at: [310, 562], height: 88, wide: 120 },
      { entity: "mother-at-the-gate", look: ["Dishevelled hair"], at: [779, 574], height: 56 },
    ],
    tours: {
      "dr-castle-eight-weeks/ev-castle-door": "castle-great-door", "dr-castle-eight-weeks/ev-library-atlas": "castle-library", "dr-castle-eight-weeks/ev-shave-mirror": "castle-bedroom", "dr-castle-eight-weeks/ev-south-view": "castle-south-window",
      "dr-castle-eight-weeks/ev-lizard": "castle-south-wall", "dr-castle-eight-weeks/ev-three-sisters": "castle-ladies-wing", "dr-castle-eight-weeks/ev-postdated-letters": "castle-bedroom", "dr-castle-eight-weeks/ev-boxes-arrive-castle": "castle-courtyard",
      "dr-castle-eight-weeks/ev-mother-gate": "castle-gateway", "dr-castle-eight-weeks/ev-down-to-chapel": "castle-chapel", "dr-castle-eight-weeks/ev-wolves-at-door": "castle-great-door", "dr-castle-eight-weeks/ev-shovel-escape": "castle-vaults",
      "dr-castle-way-down/ev-south-view": "castle-south-window", "dr-castle-way-down/ev-lizard": "castle-south-wall", "dr-castle-way-down/thing-gold-heap": "castle-counts-room", "dr-castle-way-down/ev-down-to-chapel": "castle-winding-stair", "dr-castle-way-down/ev-shovel-escape": "castle-vaults", "dr-castle-way-down/thing-shovel": "castle-chapel",
      "dr-castle-women/ev-three-sisters": "castle-ladies-wing", "dr-castle-women/ev-mother-gate": "castle-gateway", "dr-castle-women/ev-chapel-tombs": "castle-lordly-tomb",
      "dr-castle-things/thing-silver-lamp": "castle-great-door", "dr-castle-things/thing-rosary": "castle-bedroom", "dr-castle-things/thing-shaving-glass": "castle-courtyard", "dr-castle-things/thing-gold-heap": "castle-counts-room", "dr-castle-things/box-castle-load": "castle-chapel", "dr-castle-things/thing-shovel": "castle-vaults",
    },
    ways: [
      ["castle-great-door", "castle-library", go("hall", "east", [800, 404])],
      ["castle-great-door", "castle-bedroom", go("hall", "west")],
      ["castle-library", "castle-bedroom", go([800, 404], "-east", [530, 400], "west")],
      ["castle-bedroom", "castle-south-window", go("-west", [530, 400], "east", "up")],
      ["castle-south-window", "castle-south-wall", go("ledge")],
      ["castle-south-wall", "castle-ladies-wing", go("-ledge", "-up", "-east", "-hall", "wing")],
      ["castle-ladies-wing", "castle-bedroom", go("-wing", "hall", "west")],
      ["castle-ladies-wing", "castle-gateway", go("-wing", [580, 600], "yard", "gate")],
      ["castle-bedroom", "castle-courtyard", go("-west", "-hall", "yard")],
      ["castle-courtyard", "castle-gateway", go("gate")],
      ["castle-gateway", "castle-chapel", go("-gate", "-yard", "hall", "east", "up", "ledge", "window", "stair", "floor", "chapel")],
      // Van Helsing comes in November, when every door is open, and has no need of the ledge.
      ["castle-gateway", "castle-lordly-tomb", go("-gate", "-yard", "hall", "east", [846, 400], [896, 404], [919, 424], [901, 470], [900, 620], [900, 740], [900, 826], [894, 852], [868, 860], [790, 863])],
      ["castle-chapel", "castle-great-door", go("-chapel", "-floor", "-stair", "-window", "-ledge", "-up", "-east", "-hall")],
      ["castle-great-door", "castle-vaults", go("hall", "east", "up", "ledge", "window", "stair", "floor", "vault")],
      ["castle-south-wall", "castle-counts-room", go("window")],
      ["castle-counts-room", "castle-winding-stair", [[950, 404], [922, 420], [901, 470]]],
      ["castle-counts-room", "castle-chapel", go("stair", "floor", "chapel")],
      ["castle-winding-stair", "castle-vaults", go([900, 636], [900, 740], [900, 826], [894, 852], "floor", "vault")],
      ["castle-vaults", "castle-chapel", go("-vault", "chapel")],
      ["castle-courtyard", "castle-counts-room", go("-yard", "hall", "east", "up", "ledge", "window")],
    ],
    tints: { "dr-castle-eight-weeks": "#e8c37a", "dr-castle-way-down": "#9fd0e6", "dr-castle-women": "#d9a7c0", "dr-castle-things": "#c6d08a" },
  });
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { generate, SHEET };

if (require.main === module) console.log(JSON.stringify(generate(process.argv[2]), null, 1).slice(0, 3000));
