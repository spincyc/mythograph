// "A Ring of Lamps": the first camp on Erna, a small ring of light on a great dark plain, and over it, as large as the sky,
// the things that rise out of its own people like smoke. Names, notes, tours and citations come from sources/coldfire
// through the cutaway builder. What is drawn stands in camp-night, -ring, -people, -smoke and -outside.
//
// We look from the west to the east, so the southern gate is on the right and the north with its graves on the left. The
// picture holds many nights at once: the ship burned some days before Leo Case went to the gate. The book leaves open what
// came to Tia Reyes and to Faren Whitehawk, so there is a cry with nobody in it, and a red thread. It leaves open whether
// it will help that Leo goes to the gate, so he stands there and has not begun. There is no number of settlers.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup, sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./camp-scene");

const SHEET = "coldfire-camp";

function buildCamp(out) {
  const group = loadSourceGroup("coldfire"), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const at = (p, name, offset = [9, 4], more) => ({ at: p, offset, tier: "settlement", major: false, minZoom: 1.7, ...(name && { name }), ...more }), told = (key, source, p, more) => ({ text: say(key), source, at: p, size: 21, ...more });
  const who = (entity, look) => (p, height, wide) => ({ entity, look, at: p, height, wide }), leo = who("leon-case", ["Dark-skinned"]), lise = who("annalise-perez", ["Pale skin and yellow hair", "dark jacket"]);
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [1204, 100], block: { kind: "open", width: 330, small: 13, size: 40 }, allEstimated: false,
    buildings: [[0, 540, 1400, 420], [220, 40, 960, 560]],
    places: {
      "colony-camp": at([745, 700], "the camp", [-9, 4]), palisade: at([566, 832], "the palisade", [0, 22]), "southern-gate": at([1120, 740], "the southern gate", [30, -4]), "southern-field": at([1116, 802], "the southern field"), "north-field": at([524, 760], "the north field", [0, -10], { minZoom: 3.2 }), "northern-gate": at([386, 740], "the northern gate", [-30, 4]),
      "mess-tent": at([700, 724], "the mess tent"), "waste-tent": at([510, 690], "the waste tent"), "last-row-of-tents": at([596, 698], "the last row of tents", [0, 15]), "leos-pods": at([936, 718], "Leo’s offices", [-9, 10]), "clinic-pod": at([796, 730], "the clinic"), "quarantine-pod": at([384, 774], "the quarantine pod", [-9, 14]),
      "southwest-forest": at([1284, 932], "the southwestern tree line", [-9, 5]), "northern-woods": at([90, 640], "the northern woods"), "ians-clearing": at([112, 884], "Ian’s clearing", [9, 5]), "landing-module": at([198, 540], "the landing module", [44, -6]), "land-round-the-camp": at([700, 900], "the land around the camp"),
    },
    omit: {},
    captions: [
      told("cry", "tia-reyes", [1306, 764], { wrap: 14 }), told("heart", "body-of-tia", [1114, 912]), told("bones", "violet-serpents", [306, 306]), told("blood", "farens-killer", [598, 526], { size: 19, wrap: 8 }), told("beast", "beast-in-the-mess-tent", [482, 106], { size: 23, wrap: 16 }),
      told("cold", "sally-chang", [950, 556], { size: 19, wrap: 8 }), told("son", "faux-julian", [1256, 336], { size: 23, wrap: 14 }), told("ship", "nb-module-burns", [124, 376], { size: 20, wrap: 17 }), told("offering", "nb-ian-at-the-altar", [172, 776], { size: 20 }), told("gate", "cf-leo-sacrifice", [1052, 850], { size: 21 }),
    ],
    figures: [
      leo([1054, 812], 104, 40), leo([976, 738], 72, 44), lise([1026, 738], 78, 30), lise([973, 809], 70, 30), who("tia-reyes", ["Dark honey skin"])([1222, 906], 100, 40), who("jeff-hodges", ["Ashen skin"])([424, 757], 50, 44),
      who("beast-in-the-mess-tent", ["the head of a rat", "black spider legs"])([712, 590], 520, 400),
    ],
    // Three stops of the second tour happen at the southern gate, one after the other. The middle one stands on the field
    // before it, where the tarp lies and the people gather.
    tours: {
      "deaths/cry": "southern-field", "deaths/heart": "southwest-forest", "deaths/bones": "waste-tent", "deaths/serpents": "quarantine-pod", "deaths/son": "leos-pods", "deaths/beast": "mess-tent", "deaths/cold": "leos-pods", "deaths/blood": "last-row-of-tents",
      "answer/lands": "colony-camp", "answer/dark": "southern-field", "answer/named": "leos-pods", "answer/signs": "southern-gate", "answer/circle": "ians-clearing", "answer/ship": "landing-module", "answer/sees": "land-round-the-camp", "answer/ward": "southern-gate", "answer/gate": "southern-field", "answer/walks": "southern-gate", "answer/hold": "colony-camp",
    },
    ways: [
      ["southern-field", "southwest-forest", [[1130, 872], [1226, 910]]], ["southwest-forest", "waste-tent", [[1226, 916], [1010, 850], [780, 770], [600, 730]]], ["waste-tent", "quarantine-pod", [[480, 720]]], ["quarantine-pod", "leos-pods", [[520, 716], [700, 706], [850, 716]]], ["leos-pods", "mess-tent", [[860, 734], [760, 750]]], ["leos-pods", "last-row-of-tents", [[850, 700], [690, 696]]],
      ["colony-camp", "southern-field", [[860, 760], [960, 820]]], ["southern-field", "leos-pods", [[980, 790]]], ["leos-pods", "southern-gate", [[1020, 752]]], ["southern-gate", "ians-clearing", [[1120, 800], [1000, 870], [700, 900], [400, 906]]], ["ians-clearing", "landing-module", [[250, 820], [330, 680], [290, 580]]], ["landing-module", "land-round-the-camp", [[300, 600], [350, 780], [500, 870]]],
      ["land-round-the-camp", "southern-gate", [[850, 896], [1000, 870], [1136, 800]]], ["southern-gate", "southern-field", [[1124, 772]]], ["southern-gate", "colony-camp", [[1060, 760], [900, 740]]],
    ],
    tints: { "camp-deaths": "#b7a4f0", "camp-answer": "#f0bd62" },
  });
  // The title stands at the outer side, where a phone opens, and the kit sets the lines under it too small for a laptop.
  Object.assign(built.places.titles["A Ring of Lamps"], { at: [1204, 86], size: 42, wrap: 9 });
  for (const [line, y, size] of [["The Coldfire Trilogy", 148, 19], ["C. S. Friedman", 173, 17]]) Object.assign(built.places.titles[line], { at: [1204, y], size });
  if (group.sheets[SHEET]?.tier) built.map.tier = group.sheets[SHEET].tier;
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildCamp };

if (require.main === module) {
  const { report, ...size } = buildCamp(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
