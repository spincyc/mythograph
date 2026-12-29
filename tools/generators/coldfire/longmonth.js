// "One Longmonth from Today": two darknesses and a thin road between them. On the left the pit of Tarrant's Hell, on the
// right Shaitan, and over its crater the only place on the sheet where all colours are. Names, notes, tours and citations
// come from sources/coldfire through the cutaway builder. What is drawn stands in longmonth-ground, -hell, -road and -slope.
//
// The women on the plain lie in heaps, dressed and unhurt, their hands at the path; one stands. The woman who walks on
// air may be Almea or her shadow, and nothing here decides it. The mother of the Iezu is pictures and never a body. The
// books give no count of days for the month, and neither does the sheet. Tarrant wears one blue coat to
// the end, and his sheath is empty from the crater on.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup, sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./longmonth-scene");

const SHEET = "coldfire-longmonth";

function buildLongmonth(out) {
  const group = loadSourceGroup("coldfire"), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const at = (p, name, offset = [9, 4], more) => ({ at: p, offset, tier: "settlement", major: false, minZoom: 1.7, ...(name && { name }), ...more }), told = (key, source, p, more) => ({ text: say(key), source, at: p, size: 20, ...more });
  const who = (entity, look) => (p, height, wide) => ({ entity, look, at: p, height, wide });
  const damien = who("damien-vryce", ["Thick-set", "leather"]), hunter = who("gerald-tarrant", ["midnight-blue silk tunic", "slender"]), karril = who("karril", ["Demon of human pleasure"]), shade = who("almea-shadow", LOOK.shade);
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [1206, 846], block: { kind: "open", width: 330, small: 13, size: 33 }, allEstimated: false,
    buildings: [[0, 0, 446, 356], [10, 340, 420, 612], [420, 812, 180, 140], [456, 706, 156, 106], [500, 588, 124, 110], [692, 790, 200, 142], [752, 556, 134, 116], [996, 600, 168, 122], [1256, 596, 144, 154], [670, 230, 280, 546], [600, 620, 120, 180], [860, 400, 260, 360], [846, 620, 160, 300], [1040, 0, 360, 470]],
    places: {
      "damiens-lodgings-in-jaggonath": at([452, 670], "the lodging house", [-9, 12]), "det-temple-of-pleasure": at([482, 646], "the Temple of Pleasure", [-9, -1]), "tarrants-hell": at([150, 192]), "plain-of-the-women": at([330, 262], "the plain of the women"), "chasm-in-tarrants-hell": at([232, 362], "the chasm"), "bottom-of-the-chasm": at([112, 866], "the bottom of the chasm", [19, 4]), "voices-in-the-chasm": at([354, 858], "the dark that speaks", [-9, 14]), "candle-in-the-chasm": at([568, 930], "one candle"),
      "cellar-of-the-temple-of-pleasure": at([590, 796], "the temple cellar"), "det-senzeis-house": at([500, 616], "Senzei’s house", [-9, 0]), "damiens-second-lodging": at([606, 602], "the boarding house", [9, 2]), jaggonath: at([462, 728], "Jaggonath", [-9, 5]), seth: at([676, 734], "Seth"), "serpent-straits": at([666, 758], "the Serpent Straits"), "landing-between-hade-and-asmody": at([708, 712], "the landing"), "black-ridge-pass": at([716, 448], "Black Ridge Pass", [-9, 4]), "black-ridge": at([878, 560], "the Black Ridge"),
      "cave-below-black-ridge-pass": at([824, 800], "the cave below the pass", [9, 14]), "shaitans-valley": at([898, 777], "Shaitan’s valley", [-9, 4]), "canyon-in-shaitans-valley": at([956, 820], "the canyon"), "lava-stream-on-shaitan": at([1130, 722], "the stream of lava"), "mount-shaitan": at([1004, 380], "Shaitan"), "crater-of-shaitan": at([1249, 494], "the crater", [1, -15]), "lip-of-shaitans-crater": at([1372, 476], "the lip of the crater", [-9, 14]), "lava-dome-on-shaitan": at([1300, 740], "the cooled lava dome"),
    },
    omit: { "world-of-the-iezu": "Karril sees the same streets of Jaggonath in another way, so it has no ground of its own here" },
    captions: [
      told("women", "cs-the-hunters-women", [276, 142]), told("month", "chasm-in-tarrants-hell", [188, 928]), told("scar", "candle-in-the-chasm", [514, 832]), told("horses", "cs-two-dead-horses", [600, 424], { wrap: 16 }), told("drop", "cave-below-black-ridge-pass", [764, 784]),
      told("dawn", "cs-the-hidden-dawn", [797, 520], { wrap: 13 }), told("arago", "cs-the-hidden-dawn", [805, 249], { wrap: 12 }), told("air", "cs-walking-on-air", [956, 852]), told("family", "cs-the-family-gathers", [1000, 266]), told("rim", "cf-mount-shaitan", [1120, 500], { wrap: 10 }), told("mother", "mother-iezu", [1334, 366]),
    ],
    figures: [
      hunter([206, 812], 200, 180), damien([306, 936], 120, 70), karril([72, 934], 112, 46), damien([236, 341], 66, 30), hunter([512, 938], 30, 90), damien([506, 938], 60, 50), karril([456, 938], 82, 36),
      hunter([536, 648], 36, 34), damien([581, 648], 38, 34), hunter([492, 802], 56, 40), damien([552, 802], 74, 40), hunter([806, 453], 90, 54), hunter([780, 664], 66, 36), damien([826, 664], 66, 36), karril([872, 541], 60, 32), hunter([746, 919], 74, 60), damien([838, 919], 74, 50),
      hunter([872, 762], 103, 40), damien([902, 762], 103, 50), shade([974, 757], 120, 72), shade([1024, 710], 58, 26), karril([1056, 710], 64, 44), damien([1090, 710], 66, 40), karril([1018, 557], 70, 34), damien([1042, 557], 72, 38),
      hunter([1130, 431], 160, 110), who("calesta", LOOK.glass)([1070, 432], 118, 52), damien([1324, 446], 52, 44), hunter([1352, 452], 28, 78), karril([1286, 730], 80, 36), hunter([1322, 728], 56, 44), damien([1364, 730], 66, 40),
    ],
    tours: {
      "hell/locked": "damiens-lodgings-in-jaggonath", "hell/guide": "det-temple-of-pleasure", "hell/stairs": "damiens-lodgings-in-jaggonath", "hell/burning": "tarrants-hell", "hell/women": "plain-of-the-women", "hell/dare": "chasm-in-tarrants-hell", "hell/crimes": "bottom-of-the-chasm", "hell/month": "voices-in-the-chasm", "hell/scar": "candle-in-the-chasm",
      "road/wakes": "cellar-of-the-temple-of-pleasure", "road/word": "det-temple-of-pleasure", "road/book": "det-senzeis-house", "road/plan": "damiens-second-lodging", "road/north": "jaggonath", "road/boat": "seth", "road/aground": "landing-between-hade-and-asmody", "road/horses": "black-ridge-pass", "road/dawn": "black-ridge",
      "mountain/drop": "cave-below-black-ridge-pass", "mountain/almea": "shaitans-valley", "mountain/air": "canyon-in-shaitans-valley", "mountain/eyes": "lava-stream-on-shaitan", "mountain/family": "mount-shaitan", "mountain/rim": "crater-of-shaitan", "mountain/weeps": "lip-of-shaitans-crater", "mountain/mother": "crater-of-shaitan", "mountain/alive": "lip-of-shaitans-crater", "mountain/sunlight": "lava-dome-on-shaitan",
    },
    ways: [
      ["damiens-lodgings-in-jaggonath", "det-temple-of-pleasure", [[478, 690]]], ["damiens-lodgings-in-jaggonath", "tarrants-hell", [[448, 560], [426, 300], [380, 196], [270, 188]]], ["tarrants-hell", "plain-of-the-women", [[214, 212], [262, 240]]], ["plain-of-the-women", "chasm-in-tarrants-hell", [[260, 300], [246, 340]]], ["chasm-in-tarrants-hell", "bottom-of-the-chasm", [[226, 440], [150, 520], [90, 600], [92, 780]]], ["bottom-of-the-chasm", "voices-in-the-chasm", [[220, 906], [330, 890]]], ["voices-in-the-chasm", "candle-in-the-chasm", [[400, 936], [500, 946]]],
      ["cellar-of-the-temple-of-pleasure", "det-temple-of-pleasure", [[600, 740], [560, 706], [500, 700]]], ["det-temple-of-pleasure", "det-senzeis-house", [[506, 610], [556, 560]]], ["det-senzeis-house", "damiens-second-lodging", [[530, 582], [557, 556], [582, 576]]], ["damiens-second-lodging", "jaggonath", [[628, 650], [622, 698], [540, 707], [492, 702]]], ["jaggonath", "seth", [[492, 702], [540, 707], [616, 712]]], ["seth", "landing-between-hade-and-asmody", [[664, 712]]], ["landing-between-hade-and-asmody", "black-ridge-pass", [[722, 688], [718, 640], [708, 592], [708, 540], [694, 490]]], ["black-ridge-pass", "black-ridge", [[742, 460], [872, 460], [880, 500]]],
      ["cave-below-black-ridge-pass", "shaitans-valley", [[850, 776]]], ["shaitans-valley", "canyon-in-shaitans-valley", [[920, 764], [944, 780]]], ["canyon-in-shaitans-valley", "lava-stream-on-shaitan", [[992, 754], [1012, 726]]], ["lava-stream-on-shaitan", "mount-shaitan", [[1010, 640], [1006, 562], [1030, 520]]], ["mount-shaitan", "crater-of-shaitan", [[1050, 452], [1076, 432], [1160, 430], [1210, 462]]], ["crater-of-shaitan", "lip-of-shaitans-crater", [[1290, 456], [1320, 462]]], ["lip-of-shaitans-crater", "lava-dome-on-shaitan", [[1386, 560], [1330, 640]]],
    ],
    tints: { "month-hell": "#8fae4e", "month-road": "#6f9ad6", "month-mountain": "#e0702f" },
  });
  // The title stands in two lines, and the kit sets those under it too small for a laptop.
  Object.assign(built.places.titles["One Longmonth from Today"], { at: [1206, 828], size: 34, wrap: 13 });
  for (const [line, down, size] of [["The Coldfire Trilogy", 34, 18], ["C. S. Friedman", 39, 16]]) { const t = built.places.titles[line]; Object.assign(t, { at: [t.at[0], t.at[1] + down], size }); }
  if (group.sheets[SHEET]?.tier) built.map.tier = group.sheets[SHEET].tier;
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}
const LOOK = { shade: ["red-gold hair"], glass: ["glossy black like obsidian"] };

module.exports = { buildLongmonth };

if (require.main === module) {
  const { report, ...size } = buildLongmonth(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
