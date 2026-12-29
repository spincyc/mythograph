// "One Carries the Other": one black hill cut open from night to day, and in it Damien Vryce and Gerald Tarrant, again
// and again, one of them hauling the other. Names, notes, tours and citations come from sources/coldfire through the
// cutaway builder. What is drawn stands in the files beside this one, bond-hill, bond-foot, bond-middle and bond-top.
//
// The youth on the ridge has an outline and no face, and is never called Tarrant. Nothing is drawn behind the shut door.
// In the canyon it looks as if Tarrant had sold Damien, as it does in the book, and no word here says otherwise. After
// the mountain there is no blue anywhere. Keep it so.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup, sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./bond-scene");

const SHEET = "coldfire-bond";

function buildBond(out) {
  const group = loadSourceGroup("coldfire"), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const at = (p, name, offset = [9, 4], more) => ({ at: p, offset, tier: "settlement", major: false, minZoom: 1.7, ...(name && { name }), ...more }), told = (key, source, p, size = 20, wrap) => ({ text: say(key), source, at: p, size, ...(wrap && { wrap }) });
  const damien = (p, height, wide) => ({ entity: "damien-vryce", look: ["Thick-set", "leather"], at: p, height, wide }), hunter = (p, height, wide) => ({ entity: "gerald-tarrant", look: ["midnight-blue silk tunic", "slender"], at: p, height, wide });
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [248, 126], block: { kind: "open", width: 440, small: 13, size: 32 }, allEstimated: false,
    buildings: [[742, 336, 104, 60], [766, 220, 72, 118], [1000, 392, 212, 210], [1150, 200, 170, 90], [1004, 730, 380, 216], [372, 664, 122, 34], [590, 454, 130, 116], [92, 430, 200, 330], [262, 450, 250, 260], [476, 440, 290, 140], [500, 580, 226, 130], [740, 420, 266, 240], [150, 690, 830, 266]],
    places: {
      briand: at([42, 452], "Briand"), "rakhland-shore": at([112, 500], "the rakhland shore"), "achron-river": at([186, 728], "the Achron"), "rakhland-plains": at([92, 452], "the plains"), "dark-ones-warren": at([420, 708], "the caverns"), "cave-of-recovery": at([566, 708], "the cave near the surface"), "eastern-range": at([604, 408], "the eastern mountains"), "tarrants-crater": at([544, 388], "Tarrant’s crater", [10, -26]), "lema-escape-tunnel": at([752, 582], "the escape tunnel", [-9, 14]),
      "pass-to-the-terata-valley": at([628, 372], "the pass to the valley"), "cave-above-the-pass": at([668, 316], "the cave above the pass", [16, 4]), "det-black-lands-canyon": at([818, 645], "the river of the Black Lands"), "prison-under-the-palace": at([856, 372], "the prison"), "crystal-roof": at([887, 248], "the roof of the palace", [-16, 4]), freeshore: at([920, 316]),
      "gods-mercy": at([921, 278], "God’s Mercy", [0, -22]), "damiens-lodgings-in-jaggonath": at([990, 700], "the lodging house"), "chasm-in-tarrants-hell": at([868, 808], "the chasm"), "tarrants-hell": at([640, 943]), "black-ridge-pass": at([1190, 300]), "mount-shaitan": at([1094, 152], "Shaitan"), "shaitans-valley": at([1130, 220], "Shaitan’s valley", [-9, 14]), "black-ridge": at([1000, 246], "the Black Ridge"), "keep-workroom": at([1034, 614], "the Hunter’s workroom"), "keep-library": at([1164, 586], "the library of the keep"), "black-ridge-inns": at([1228, 262], "the inns"),
      "patriarchs-chambers": at([1352, 943], "the Patriarch’s rooms", [-9, 4]), "det-temple-of-pleasure": at([1168, 676], "the Temple of Pleasure"), "det-jaggonath-cathedral": at([1158, 806], "the cathedral"), lasta: at([1300, 668], "Lasta"),
    },
    // The numeral is the volume, and the three lines under the title say which one it is.
    // The crater is drawn over the tunnel, far from the tunnel's mark, so its words rest on Ciani here; wording.tells names the event.
    captions: [
      told("river", "cf-bsr-tarrant-saves-damien", [128, 776]), told("fire", "cf-bsr-tarrant-freed", [336, 720]), told("earth", "cf-bsr-tarrant-digs-damien-out", [672, 440], 19), told("crater", "ciani-faraday", [318, 344], 20, 14),
      told("cave", "wtnf-a-cave-before-sunrise", [522, 226], 20, 18), told("sold", "wtnf-tarrant-among-the-captors", [872, 682]), told("roof", "wtnf-the-bonds-on-the-roof", [1008, 66], 20, 20),
      told("hell", "cs-the-scar", [812, 916], 22), told("heart", "cs-the-failing-heart", [1076, 298]), told("door", "cs-the-door-shuts", [1126, 644]), told("altar", "cs-only-in-your-name", [1196, 712]), told("dawn", "cf-cos-black-ridge-dawn", [1192, 62], 20, 14),
    ],
    figures: [
      damien([156, 700], 90, 80), hunter([222, 706], 130, 50), damien([312, 690], 110, 60), hunter([410, 692], 50, 110), damien([578, 692], 80, 60), hunter([640, 692], 40, 100), damien([632, 566], 60, 60), hunter([690, 566], 90, 60), hunter([545, 566], 100, 40),
      damien([452, 390], 56, 40), damien([670, 219], 80, 70), hunter([626, 330], 100, 40), damien([762, 222], 96, 70), hunter([808, 222], 40, 100), damien([890, 630], 66, 40), hunter([950, 618], 84, 34),
      damien([430, 940], 200, 130), hunter([486, 860], 110, 110), damien([1008, 218], 86, 50), hunter([1024, 226], 40, 90), damien([1118, 540], 80, 40), damien([1190, 248], 116, 44), damien([1112, 930], 60, 36), damien([1240, 930], 70, 36),
      { entity: "karril", look: ["Demon of human pleasure"], at: [252, 934], height: 165, wide: 70 }, { entity: "hesseth", look: ["tufted ears", "sharp teeth and claws"], at: [322, 590], height: 70, wide: 50 }, { entity: "ciani-faraday", look: ["frees him from the fire"], at: [470, 686], height: 100, wide: 44 },
      { entity: "katassah", look: ["thick silken mane", "dark bands and stripes"], at: [888, 227], height: 84, wide: 50 }, { entity: "patriarch-jaxom", look: ["stark white hair", "ivory silk"], at: [1316, 930], height: 90, wide: 50 }, { entity: "black-ridge-stranger", look: ["thick black hair"], at: [1268, 248], height: 110, wide: 44 },
    ],
    tours: {
      "foot/boy": "briand", "foot/dreams": "rakhland-shore", "foot/river": "achron-river", "foot/oath": "rakhland-plains", "foot/fire": "dark-ones-warren", "foot/blood": "cave-of-recovery", "foot/soul": "eastern-range", "foot/earth": "lema-escape-tunnel", "foot/sun": "eastern-range", "foot/prayer": "tarrants-crater", "foot/snow": "rakhland-plains",
      "middle/wall": "pass-to-the-terata-valley", "middle/cave": "cave-above-the-pass", "middle/hunting": "pass-to-the-terata-valley", "middle/sold": "det-black-lands-canyon", "middle/knife": "prison-under-the-palace", "middle/roof": "crystal-roof", "middle/stair": "prison-under-the-palace", "middle/why": "freeshore",
      "top/fed": "gods-mercy", "top/doubt": "damiens-lodgings-in-jaggonath", "top/month": "chasm-in-tarrants-hell", "top/hell": "tarrants-hell", "top/drop": "black-ridge-pass", "top/weeps": "mount-shaitan", "top/sunlight": "shaitans-valley", "top/heart": "black-ridge", "top/door": "keep-workroom", "top/dawn": "black-ridge-inns",
      "price/asked": "patriarchs-chambers", "price/temple": "det-temple-of-pleasure", "price/dismissed": "patriarchs-chambers", "price/altar": "det-jaggonath-cathedral", "price/reverend": "lasta", "price/power": "black-ridge",
    },
    ways: [
      ["briand", "rakhland-shore", [[80, 470]]], ["rakhland-shore", "achron-river", [[112, 600], [130, 700]]], ["achron-river", "rakhland-plains", [[120, 690], [104, 560]]], ["rakhland-plains", "dark-ones-warren", [[120, 600], [190, 750], [270, 730]]], ["dark-ones-warren", "cave-of-recovery", [[400, 702]]],
      ["cave-of-recovery", "eastern-range", [[506, 600], [482, 560], [486, 450], [540, 420]]], ["eastern-range", "lema-escape-tunnel", [[700, 440], [756, 500]]], ["eastern-range", "tarrants-crater", [[568, 390]]], ["tarrants-crater", "rakhland-plains", [[520, 440], [500, 600], [500, 706], [270, 730], [190, 750], [110, 600]]],
      ["pass-to-the-terata-valley", "cave-above-the-pass", [[640, 350]]], ["pass-to-the-terata-valley", "det-black-lands-canyon", [[700, 430], [752, 520], [752, 640]]], ["det-black-lands-canyon", "prison-under-the-palace", [[994, 640], [996, 480], [900, 420]]], ["prison-under-the-palace", "crystal-roof", [[872, 340]]], ["prison-under-the-palace", "freeshore", [[890, 350]]],
      ["gods-mercy", "damiens-lodgings-in-jaggonath", [[960, 360], [994, 460], [992, 600]]], ["damiens-lodgings-in-jaggonath", "chasm-in-tarrants-hell", [[960, 760]]], ["chasm-in-tarrants-hell", "tarrants-hell", [[760, 890]]], ["tarrants-hell", "black-ridge-pass", [[520, 930], [500, 730], [560, 710], [740, 690], [990, 680], [1220, 600], [1230, 420]]], ["black-ridge-pass", "mount-shaitan", [[1150, 200]]], ["mount-shaitan", "shaitans-valley", [[1120, 140]]], ["shaitans-valley", "black-ridge", [[1070, 250]]], ["black-ridge", "keep-workroom", [[980, 400], [990, 580]]], ["keep-workroom", "black-ridge-inns", [[1160, 600], [1240, 500], [1290, 330]]],
      ["patriarchs-chambers", "det-temple-of-pleasure", [[1384, 800], [1300, 730]]], ["patriarchs-chambers", "det-jaggonath-cathedral", [[1200, 944]]], ["det-jaggonath-cathedral", "lasta", [[1180, 700]]], ["lasta", "black-ridge", [[1240, 560], [1230, 400], [1100, 300]]],
    ],
    tints: { "bond-foot": "#3f6fb0", "bond-middle": "#3d97a0", "bond-top": "#c4552f", "bond-price": "#b98a2e" },
  });
  // The kit sets the two lines under the title too small for a laptop.
  for (const [line, down, size] of [["The Coldfire Trilogy", 5, 18], ["C. S. Friedman", 11, 16]]) { const t = built.places.titles[line]; Object.assign(t, { at: [t.at[0], t.at[1] + down], size }); }
  // The key to the numerals: a volume's own title, so it needs no page to stand on.
  ["black-sun-rising", "when-true-night-falls", "crown-of-shadows"].forEach((work, i) => {
    const line = say(["first", "second", "third"][i]);
    if (!line.endsWith(group.byId.volumes.get(work).title)) throw new Error(`${SHEET}: "${line}" is not the title of ${work}`);
    built.places.titles[line] = { at: [248, 200 + 21 * i], size: 16, kind: "warning" };
  });
  if (group.sheets[SHEET]?.tier) built.map.tier = group.sheets[SHEET].tier;
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildBond };

if (require.main === module) {
  const { report, ...size } = buildBond(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
