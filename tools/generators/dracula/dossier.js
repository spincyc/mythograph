// The House Next Door: Carfax and the asylum at Purfleet, in the night of 1 October.
// Names, notes, tours and citations come from sources/dracula through the cutaway builder. Night, lawn
// and rats are in dossier-night.js, the asylum in dossier-asylum.js, Carfax in dossier-carfax.js, and
// what only the tours show in dossier-tours.js.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { getGroup, resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./dossier-scene");
const { go } = require("./dossier-tours");

const SHEET = "dracula-dossier";
function generate(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  // Three names stand large on the picture. The others come nearer in, where a reader looks for them.
  const titles = {}, great = (id, at, set, name) => { titles[name] = [...set, 0, 19.6, "plain"]; return { [id]: { at, name, tier: "settlement", kind: "illustrated", minZoom: 16 } }; }, near = (id, at, name, offset) => ({ [id]: { at, ...(name && { name }), ...(offset && { offset }), tier: "settlement", kind: "illustrated", minZoom: 3 } }), far = (id, at, name) => ({ [id]: { at, name, tier: "settlement", kind: "illustrated", minZoom: 16 } }), says = (key, source, at, more) => ({ text: say(key), source, at, size: 17, ...more });
  const built = cutawaySheet(group, SHEET, {
    // The name of the sheet stands over the lit house, because a phone opens where the name is.
    scene: scene(), cartouche: [1008, 96], block: { kind: "open", width: 440, size: 34, small: 15.2 },
    allEstimated: false,
    buildings: [[0, 490, 440, 250], [440, 430, 430, 200], [38, 226, 392, 262], [430, 128, 136, 358], [846, 286, 358, 552], [1204, 420, 196, 418]],
    places: {
      ...great("carfax", [86, 434], [250, 262], "Carfax"),
      ...great("sewards-asylum", [1290, 640], [1030, 329], "Seward’s Asylum"),
      ...near("carfax-chapel", [286, 402], "The chapel", [-136, -98]),
      ...near("carfax-hall", [494, 448], "The hall"),
      ...near("carfax-keep", [498, 230], "The old part"),
      ...near("carfax-pond", [96, 530], "The dark pond"),
      ...near("purfleet-wall", [470, 580], "The wall"),
      ...near("asylum-lawn", [640, 828], "The lawn"),
      ...near("asylum-renfield-room", [1046, 668], "Renfield’s room", [-100, 159]),
      ...near("asylum-window", [868, 640], "Renfield’s window", [-22, -16]),
      ...near("asylum-harkers-room", [1020, 394], "The Harkers’ room", [-74, 197]),
      ...near("asylum-study", [1316, 628], "Dr. Seward’s study", [-12, -110]),
      ...far("asylum-hearth", [1282, 621], "The study fire"),
      ...far("asylum-safe", [1238, 637], "The safe"),
      ...far("asylum-papers", [1350, 632], "The typed papers"),
    },
    titles,
    captions: [
      says("chapel", "ev-carfax-29", [288, 336], { wrap: 24 }),
      says("face", "conn-purfleet-hall-chapel", [498, 344], { wrap: 14 }),
      says("wall", "purfleet-wall", [306, 604], { along: [[146, 645], [266, 615], [376, 588], [486, 561]] }),
      says("offer", "asylum-lawn", [424, 845], { size: 22, along: [[200, 836], [340, 841], [500, 848], [640, 854]] }),
      says("flame", "ev-renfield-lets-him-in", [1060, 886], { size: 19, wrap: 44 }),
      says("renfield", "ev-renfield-lets-him-in", [962, 632], { wrap: 16 }),
      says("mina", "ev-mist-in-room", [952, 428], { wrap: 16 }),
      says("study", "asylum-papers", [1340, 766], { wrap: 13, size: 16.4 }),
      says("safe", "doc-fire-ch21", [1251, 734], { wrap: 16, size: 16.4 }),
      says("yew", "asylum-lawn", [664, 640], { wrap: 18 }),
    ],
    figures: [
      { entity: "count-dracula", look: ["black dress"], at: [792, 842], height: 150, wide: 110 },
      { entity: "renfield", look: ["fly-box"], at: [910, 804], height: 146, wide: 64 },
      { entity: "arthur-holmwood", look: ["silver dog-whistle"], at: [112, 485], height: 80, wide: 30 },
      { entity: "van-helsing", look: ["black medical bag"], at: [136, 485], height: 74, wide: 28 },
    ],
    // The house itself is a stop where the papers lie, and Carfax where the men stand.
    tours: {
      "dr-house-one-night/ev-bat-shot": "asylum-study", "dr-house-one-night/ev-renfield-pleads": "asylum-renfield-room", "dr-house-one-night/ev-carfax-29": "carfax-chapel", "dr-house-one-night/thing-terriers": "carfax", "dr-house-one-night/ev-renfield-lets-him-in": "asylum-window", "dr-house-one-night/ev-mist-in-room": "asylum-harkers-room",
      "dr-house-renfield/ev-seward-renfield": "asylum-renfield-room", "dr-house-renfield/ev-renfield-carfax": "carfax", "dr-house-renfield/ev-renfield-pleads": "asylum-renfield-room", "dr-house-renfield/ev-renfield-lets-him-in": "asylum-window", "dr-house-renfield/ev-fire-and-blood": "asylum-renfield-room",
      "dr-house-papers/doc-seward-cylinders": "asylum-study", "dr-house-papers/ev-manifold-reunion": "asylum-papers", "dr-house-papers/doc-mina-manifold": "asylum-study", "dr-house-papers/ev-fire-and-blood": "asylum-hearth", "dr-house-papers/doc-fire-ch21": "asylum-safe", "dr-house-papers/ev-closing-note": "asylum-papers",
      "dr-house-boxes/ev-boxes-rail-london": "carfax", "dr-house-boxes/ev-carfax-29": "carfax-chapel", "dr-house-boxes/thing-breast-lamps": "carfax", "dr-house-boxes/ev-sweep-49": "carfax-chapel",
    },
    ways: [
      ["asylum-study", "asylum-renfield-room", go("down", "cell")],
      ["asylum-renfield-room", "carfax-chapel", go("lawn", "over", "chapel")],
      ["carfax-chapel", "carfax", go("door")],
      ["carfax", "asylum-window", go("-door", "-chapel", "-over", "-lawn")],
      ["asylum-window", "asylum-harkers-room", go([880, 790], "in", "up")],
      ["asylum-window", "asylum-renfield-room", go([890, 780], [976, 800])],
      ["asylum-renfield-room", "carfax", go("escape", "round")],
      ["asylum-study", "asylum-papers", [[1334, 618]]],
      ["asylum-study", "asylum-hearth", [[1300, 616]]],
      ["asylum-hearth", "asylum-safe", [[1258, 624]]],
      ["asylum-safe", "asylum-papers", [[1290, 610]]],
    ],
    tints: { "dr-house-one-night": "#ffd98a", "dr-house-renfield": "#f0b48c", "dr-house-papers": "#9cc4f0", "dr-house-boxes": "#e8c98a" },
  });
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { generate, SHEET };

if (require.main === module) console.log(JSON.stringify(generate(process.argv[2]), null, 1).slice(0, 3000));
