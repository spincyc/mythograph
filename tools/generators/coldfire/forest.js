// "Under the Roof of the Forest": one black lid of leaves over the whole sheet, a castle that has pierced it, and the
// cold fire in the roots. On the left the year 613, in the middle the Hunter's house, on the right what his servant makes
// of both. Names, notes, tours and citations come from sources/coldfire through the cutaway builder. What is drawn stands
// in forest-wood, -keep, -beasts, -young, -guests and -rot.
//
// The books leave open how most rooms lie to one another, when the roof closed, and whether the Hunter rules the Forest or
// the Forest him, and so does the sheet. Nobody sees what happens behind the library door in the last book. The wolf that
// becomes a man is told by a cloak and a shadow. By 613 the roof is dense already and has two gaps.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup, sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./forest-scene");

const SHEET = "coldfire-forest";

function buildForest(out) {
  const group = loadSourceGroup("coldfire"), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  // The ring of a chosen stop reaches 16 from its point on a phone, so a name beside a stop stands 18 away.
  const at = (p, name, offset = [9, 4], more) => ({ at: p, offset, tier: "settlement", major: false, minZoom: 1.7, ...(name && { name }), ...more }), told = (key, source, p, more) => ({ text: say(key), source, at: p, size: 20, ...more });
  const who = (entity, look) => (p, height, wide) => ({ entity, look, at: p, height, wide });
  const hunter = who("gerald-tarrant", ["midnight-blue silk tunic"]), amoril = who("amoril", ["Thin and lanky", "all in white"]), faith = who("faith", ["steel scales over leather"]), damien = who("damien-vryce", ["Thick-set", "leather"]), senzei = who("senzei-reese", ["dark clothes"]), narilka = who("narilka-lessing", ["thick black hair"]), andrys = who("andrys-tarrant", ["Golden-brown hair"]);
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [474, 316], block: { kind: "open", width: 330, small: 13, size: 33 }, allEstimated: false,
    // Trunks, boughs and roots are no ground, though the builder would take their sides for a cut through it.
    buildings: [[0, 150, 1400, 560], [0, 680, 520, 270], [980, 680, 420, 270], [540, 0, 460, 660], [520, 640, 460, 150], [330, 790, 500, 160], [0, 860, 360, 90]],
    places: {
      "forest-borderlands": at([24, 700], "the border"), "moonlit-clearing": at([104, 700], "the clearing"), "stream-bed": at([214, 716], "the stream bed"), "deep-forest": at([396, 704], "the heart of the Forest", [9, 6], { minZoom: 3.2 }),
      "hunters-mountain": at([524, 662], "the Hunter’s mountain", [-9, 30], { minZoom: 3.2 }), "hunters-keep": at([868, 588], "the Hunter’s keep", [18, 4]), "keep-observatory": at([X + 60, 118], "the observatory", [11, -14]), "keep-halls": at([659, 628], "the halls", [9, 4], { minZoom: 3.2 }), "keep-chapel": at([806, 640], "the chapel", [-9, 14], { minZoom: 3.2 }),
      "keep-audience-chamber": at([728, 521], "the audience chamber", [-18, 5]), "keep-guest-room": at([842, 521], "the guest room", [-18, 5]), "keep-library": at([902, 746], "the library", [9, 4]), "keep-workroom": at([628, 826], "the workroom", [9, 4]), "keep-lower-chamber": at([420, 904], "the stone slab", [9, 5]), "keep-pit": at([984, 740], "the pit"), "tunnel-under-tarrants-keep": at([150, 924], "the tunnel to Shaitan’s valley", [9, 5]),
      "keep-ruins": at([1000, 660], "the ruins of the keep", [9, 24]), "trail-of-the-church-army": at([1074, 709], "the trail of the army", [-18, 5]), "forbidden-forest": at([1284, 692], "the Forbidden Forest", [-18, 8]), "forest-burning": at([1246, 214], "the burning Forest", [-9, 0]),
    },
    omit: {},
    captions: [
      told("wolf", "cf-dominion-amoril", [90, 736], { wrap: 9 }), told("vines", "dom-vines-seize-faith", [340, 736], { wrap: 9 }), told("storm", "dom-forest-storms-into-tarrant", [470, 744], { wrap: 10 }),
      told("white", "cf-bsr-hunter-is-the-prophet", [677, 663], { size: 19 }), told("bargain", "keep-audience-chamber", [706, 392]), told("tower", "cf-bsr-telescope", [880, 134]),
      told("slab", "cf-bsr-amoril-wakes-the-hunter", [684, 802], { wrap: 11 }), told("table", "cs-blue-blood-on-the-table", [572, 802], { wrap: 12 }), told("library", "keep-library", [822, 802], { wrap: 18 }), told("token", "cs-the-token-fails", [1290, 740], { wrap: 14 }),
    ],
    figures: [
      hunter([126, 678], 102, 44), faith([172, 702], 90, 60), faith([338, 682], 104, 60), hunter([467, 688], 100, 100), amoril([684, 626], 70, 40), senzei([606, 626], 64, 36), damien([634, 626], 70, 40),
      damien([652, 512], 76, 36), hunter([694, 512], 88, 44), amoril([656, 771], 66, 36), amoril([562, 771], 70, 46), damien([796, 770], 66, 36), amoril([902, 555], 82, 50), narilka([930, 555], 70, 36), andrys([1036, 670], 108, 60), amoril([1246, 682], 104, 50), narilka([1318, 682], 98, 50),
    ],
    tours: {
      "young/enters": "forest-borderlands", "young/ring": "stream-bed", "young/wolf": "moonlit-clearing", "young/storm": "deep-forest", "young/vines": "stream-bed", "young/goes": "deep-forest", "young/stays": "hunters-mountain",
      "keep/white": "hunters-mountain", "keep/prophet": "keep-chapel", "keep/neocount": "keep-halls", "keep/bargain": "keep-audience-chamber", "keep/heals": "keep-guest-room", "keep/tower": "keep-observatory", "keep/slab": "keep-workroom", "keep/narilka": "forbidden-forest",
      "rots/reports": "keep-observatory", "rots/table": "keep-workroom", "rots/remade": "hunters-keep", "rots/changed": "trail-of-the-church-army", "rots/token": "forbidden-forest", "rots/army": "trail-of-the-church-army", "rots/pack": "forbidden-forest", "rots/wall": "hunters-keep", "rots/library": "keep-library", "rots/blast": "keep-ruins", "rots/burns": "forest-burning",
    },
    ways: [
      ["forest-borderlands", "stream-bed", [[60, 706], [150, 712]]], ["stream-bed", "moonlit-clearing", [[160, 710]]], ["moonlit-clearing", "deep-forest", [[150, 706], [250, 718], [330, 712]]], ["deep-forest", "stream-bed", [[330, 712], [270, 718]]], ["deep-forest", "hunters-mountain", [[440, 708], [500, 690]]],
      ["hunters-mountain", "keep-chapel", [[548, 634], [640, 632], [720, 640]]], ["keep-chapel", "keep-halls", [[730, 646]]], ["keep-halls", "keep-audience-chamber", [[720, 634], [718, 530]]], ["keep-audience-chamber", "keep-guest-room", [[800, 526]]], ["keep-guest-room", "keep-observatory", [[856, 440], [812, 300], [776, 200]]], ["keep-observatory", "keep-workroom", [[812, 260], [856, 440], [850, 620], [742, 660]]], ["keep-workroom", "forbidden-forest", [[900, 790], [1080, 720]]],
      ["keep-workroom", "hunters-keep", [[742, 660], [850, 640]]], ["hunters-keep", "trail-of-the-church-army", [[990, 600], [1004, 680]]], ["trail-of-the-church-army", "forbidden-forest", [[1130, 704], [1200, 706]]], ["forbidden-forest", "hunters-keep", [[1130, 704], [1004, 680], [990, 600]]], ["hunters-keep", "keep-library", [[852, 640], [846, 676], [880, 712]]], ["keep-library", "keep-ruins", [[910, 690], [950, 654]]], ["keep-ruins", "forest-burning", [[1100, 560], [1230, 420], [1330, 300]]],
    ],
    tints: { "wood-young": "#8f78e6", "wood-keep": "#e0a04a", "wood-rots": "#a9ab5c" },
  });
  // The title stands on the lid in two lines, and the kit sets those under it too small for a laptop.
  Object.assign(built.places.titles["Under the Roof of the Forest"], { at: [474, 300], size: 34, wrap: 15 });
  for (const [line, y, size] of [["The Coldfire Trilogy", 344, 18], ["C. S. Friedman", 366, 16]]) Object.assign(built.places.titles[line], { at: [474, y], size });
  if (group.sheets[SHEET]?.tier) built.map.tier = group.sheets[SHEET].tier;
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}
const X = 706;

module.exports = { buildForest };

if (require.main === module) {
  const { report, ...size } = buildForest(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
