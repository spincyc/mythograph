// The Night on the Cliff: Whitby harbour from the West Cliff, at one in the morning on 11 August.
// Names, notes, tours and citations come from sources/dracula through the cutaway builder. Sky, cliff
// and water are in whitby-setting.js, what is built there in whitby-town.js, what only the tours show
// in whitby-tours.js, and the people of this night in cast-night.js.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { getGroup, resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./whitby-scene");
const { go, RUN } = require("./whitby-tours");

const SHEET = "dracula-whitby";
function generate(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  // Four names stand large on the picture. The others come nearer in, where a reader looks for them.
  const titles = {}, great = (id, at, set, name) => { titles[name] = [...set, 0, 19.6, "plain"]; return { [id]: { at, name, tier: "settlement", kind: "illustrated", minZoom: 16 } }; }, near = (id, at, name, offset) => ({ [id]: { at, ...(name && { name }), ...(offset && { offset }), tier: "settlement", kind: "illustrated", minZoom: 3 } }), says = (key, source, at, more) => ({ text: say(key), source, at, size: 17, ...more });
  const built = cutawaySheet(group, SHEET, {
    // The name of the sheet stands over the seat and Mina, because a phone opens where the name is.
    scene: scene(), cartouche: [270, 100], block: { kind: "open", width: 440, size: 32, small: 15.2 },
    allEstimated: false,
    buildings: [[540, 200, 260, 110], [900, 130, 240, 160], [600, 370, 800, 280], [376, 612, 290, 46], [590, 730, 810, 232], [0, 440, 280, 350], [1220, 590, 150, 150]],
    places: {
      ...great("whitby-seat", [474, 332], [268, 257], "The seat"),
      ...great("whitby-st-marys", [700, 314], [716, 341], "St. Mary’s Church"),
      ...great("whitby-abbey-ruin", [1020, 296], [1020, 318], "Whitby Abbey"),
      ...great("whitby-bridge", [1284, 672], [1150, 676], "The bridge"),
      ...near("whitby-church-steps", [874, 440], "Church steps"),
      ...near("whitby-tate-hill", [640, 604], "Tate Hill Pier"),
      ...near("whitby-west-cliff", [206, 922], "West Cliff", [6, 22]),
      ...near("whitby-crescent", [90, 934], "The Crescent"),
      ...near("whitby-piers", [182, 512], "The two piers"),
      ...near("whitby-reef", [206, 474], "The reef"),
      ...near("whitby", [1368, 720]),
    },
    titles,
    captions: [
      says("band", "ev-lucy-cliff", [540, 134], { along: [[400, 212], [470, 167], [530, 129], [660, 47]], of: ["dr-whitby-run/ev-lucy-cliff", "dr-whitby-summer/ev-lucy-cliff"] }),
      says("lucy", "ev-lucy-cliff", [262, 290], { wrap: 20, of: ["dr-whitby-run/ev-lucy-cliff", "dr-whitby-run/ev-lucy-found", "dr-whitby-summer/ev-lucy-cliff", "dr-whitby-summer/ev-red-eyes"] }),
      says("mina", "ev-mina-wakes", [104, 900], { wrap: 18, of: ["dr-whitby-run/ev-mina-wakes", "dr-whitby-run/ev-lucy-cliff", "dr-whitby-summer/ev-lucy-cliff"] }),
      says("water", "whitby-west-cliff", [800, 746], { size: 19, of: [RUN, "dr-whitby-summer/ev-lucy-cliff"] }),
      says("foot", "whitby-bridge", [900, 838], { size: 19, along: [[690, 884], [850, 850], [1000, 813], [1130, 768]], of: RUN }),
      says("bridge", "whitby-bridge", [1150, 701], { of: [RUN, "dr-whitby-summer/ev-mina-whitby"] }),
      says("steps", "whitby-church-steps", [912, 392]),
      says("wreck", "ev-demeter-wreck", [754, 674], { of: ["dr-whitby-ship/ev-demeter-wreck", "dr-whitby-ship/thing-wheel-beads"] }),
    ],
    figures: [
      { entity: "mina-harker", look: ["Portable typewriter"], at: [330, 940], height: 345, wide: 140 },
      { entity: "lucy-westenra", look: ["White lawn frock"], at: [482, 305], height: 34, wide: 80 },
      { entity: "count-dracula", look: ["black dress"], at: [482, 305], height: 104, wide: 62 },
    ],
    tours: {
      "dr-whitby-run/ev-mina-wakes": "whitby-crescent", "dr-whitby-run/ev-lucy-cliff": "whitby-seat", "dr-whitby-run/ev-mina-runs": "whitby-bridge", "dr-whitby-run/ev-lucy-found": "whitby-seat", "dr-whitby-run/thing-shawl-pin": "whitby-st-marys", "dr-whitby-run/ev-mud-shoes": "whitby-church-steps",
      "dr-whitby-ship/ev-demeter-wreck": "whitby-piers", "dr-whitby-ship/thing-wheel-beads": "whitby-tate-hill", "dr-whitby-ship/ev-swales-dead": "whitby-church-steps", "dr-whitby-ship/ev-boxes-rail-london": "whitby",
      "dr-whitby-summer/ev-mina-whitby": "whitby-crescent", "dr-whitby-summer/ev-lying-stones": "whitby-st-marys", "dr-whitby-summer/thing-canon-stone": "whitby-seat", "dr-whitby-summer/ev-two-bands": "whitby-st-marys", "dr-whitby-summer/ev-swales-dead": "whitby-seat",
      "dr-whitby-summer/ev-lucy-cliff": "whitby-west-cliff", "dr-whitby-summer/ev-bat-crescent": "whitby-crescent", "dr-whitby-summer/ev-red-eyes": "whitby-seat", "dr-whitby-summer/ev-lucy-dream": "whitby-piers",
    },
    ways: [
      ["whitby-crescent", "whitby-west-cliff", [[150, 928]]],
      // The second stop of her run is what she sees from there, not where she stands.
      ["whitby-bridge", "whitby-seat", go("town", "stairs", "up", "graves", "seat")],
      ["whitby-seat", "whitby-st-marys", go("-seat")],
      ["whitby-st-marys", "whitby-church-steps", go("-graves", "-up")],
      ["whitby-piers", "whitby-tate-hill", go("-mole", [420, 576], [540, 600])],
      ["whitby-tate-hill", "whitby-church-steps", go("strand", "stairs")],
      ["whitby-church-steps", "whitby", go("-stairs", "-town", "-bridge", [1340, 738])],
      ["whitby-crescent", "whitby-st-marys", go("terrace", "quay", "bridge", "town", "stairs", "up", "graves")],
      ["whitby-seat", "whitby-west-cliff", go("-seat", "-graves", "-up", "-stairs", "-town", "-bridge", "-quay")],
      ["whitby-crescent", "whitby-seat", go("terrace", "quay", "bridge", "town", "stairs", "up", "graves", "seat")],
      // In her dream she does not walk. Her soul goes straight out over the cliff.
      ["whitby-seat", "whitby-piers", [[440, 330], [320, 380], [220, 440]]],
    ],
    tints: { "dr-whitby-run": "#e8c37a", "dr-whitby-ship": "#9fd0e6", "dr-whitby-summer": "#d9a7c0" },
  });
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { generate, SHEET };

if (require.main === module) console.log(JSON.stringify(generate(process.argv[2]), null, 1).slice(0, 3000));
