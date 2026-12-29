// The House on the Edge of the Pit: the ninth day. The house lies in the dark, and all the light in it comes through one hole; through
// the same hole comes an arm, and goes through four rooms to the heel of a boot. The other days come up with their stops in the tours.
// Names, notes, tours and citations come from sources/war-worlds through the cutaway builder. The rooms are in sheen-house.js and
// their light in sheen-light.js, the pit is in sheen-pit.js, the earth on the house in sheen-earth.js, what belongs to a single stop
// in sheen-days.js; machines and people are the cast. cull.js leaves out what nobody can see.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { getGroup, resolveSheetDir, writeStage } = require("./common");
const H = require("./sheen-house");
const Q = require("./sheen-pit");
const E = require("./sheen-earth");
const D = require("./sheen-days");
const { cull } = require("./cull");

const SHEET = "war-worlds-sheen", PALE = "#cfc3ae";

// Five feet as they measure where the rooms are cut, and thin lines from a word to its thing.
const RULE = { x: 1126, y: 902, foot: 48 };
const measure = () => K.group(P.facet([[RULE.x, RULE.y - 1], [RULE.x + 5 * RULE.foot, RULE.y - 1], [RULE.x + 5 * RULE.foot, RULE.y + 1], [RULE.x, RULE.y + 1]], PALE, false), K.shape(P.joined(K.times(6, (i) => { const x = RULE.x + i * RULE.foot, h = i % 5 ? 4 : 8; return [[x - 0.9, RULE.y - h], [x + 0.9, RULE.y - h], [x + 0.9, RULE.y + 1], [x - 0.9, RULE.y + 1]]; })), "facet", PALE), figure([[0, -10], [-3, -8.6], [-3.6, -5], [-3, -1.4], [0, 0]], RULE.x), figure([[0, -10], [3, -8.6], [3.6, -5], [3, -1.4], [0, 0]], RULE.x), figure([[3.4, -10], [-2.8, -10], [-3.4, -5.6], [0.6, -6.2], [3.6, -4], [3, -0.8], [0, 0], [-3.4, -1]], RULE.x + 5 * RULE.foot));
// The two figures at its ends, drawn and not written: they are a measure and no words of the book.
const figure = (line, x) => P.pen(line.map(([a, b]) => [x + a * 1.5, RULE.y + 24 + b * 1.4]), 1.7, { tint: PALE, curved: false });
const pointer = (points, tint = PALE) => P.pen(points, 1.1, { tint, curved: false });

// The stops, by the days in the house. A picture belongs to the stops that it is true for.
const DAYS = "sh-fifteen-days/", NINTH = "sh-ninth-day/";
const STOP = { fall: DAYS + "cyl5-sheen", slit: DAYS + "sheen-watch", man: DAYS + "sheen-first-man", dig: DAYS + "sheen-tunnel", guns: DAYS + "sheen-gunfire", death: DAYS + "curate-death", coal: DAYS + "coal-cellar", red: DAYS + "sheen-stillness", out: DAYS + "sheen-escape", blow: NINTH + "curate-death", drag: NINTH + "curate-dragged", latch: NINTH + "coal-cellar" };
const ALL = Object.keys(STOP), idsOf = (keys) => keys.map((n) => STOP[n]), exceptOf = (keys) => ALL.filter((n) => !keys.includes(n)).map((n) => STOP[n]);
const at = (keys, ...parts) => K.belongs(idsOf(keys), ...parts), but = (keys, ...parts) => K.belongs(exceptOf(keys), ...parts);
// From the back to the front. When a tour is chosen the plate steps back, and what is true at the stop keeps its colour. The scenes of
// single stops lie under the finished picture: under its sky, its cylinder or its rooms.
function scene() {
  return cull(K.group(
    at(["fall", "man", "guns"], D.nightSky(), D.nightPit()), at(["man", "guns"], D.farTower()), at(["man"], D.fire(), D.firstMan()), at(["guns"], D.guns()), at(["out"], D.blue(), D.free()),
    but(["fall", "man", "guns", "out"], Q.sky()), but(["fall", "man", "guns"], Q.far(), Q.walls()), but(["fall", "slit", "man", "guns"], Q.weed()), but(["fall", "man", "guns"], Q.ground()), at(["out"], D.crows()), but(["fall", "slit", "man", "guns"], Q.heap(), Q.bars()), but(["fall", "slit", "man", "guns", "out"], Q.melter(), Q.vapour()), but(["fall", "man", "guns", "out"], Q.tower(), Q.cylinder(), Q.masters()),
    but([], E.earth(), E.crust(), E.garden()),
    // The rooms on all the other days.
    but(["coal", "latch"], E.night()), at(["fall"], D.hole("#8fe08a")), at(["slit"], D.hole("#fdf0cf")), at(["man"], D.hole("#4d8f6c")), at(["guns"], D.hole("#6f8794")), at(["dig", "death", "blow", "drag"], D.hole("#fffdec")), at(["red"], D.hole("#b02436")), at(["out"], D.hole("#cfe7ec")), at(["drag"], D.before()),
    but(["coal", "latch"], D.rooms()), at(["fall", "man", "guns"], D.night(D.HOUSE, 2)), at(["fall", "guns"], D.night(D.HOUSE)), at(["fall"], D.wash(D.BEAM, "#5dff8c"), D.wash(D.CORE, "#8dffa8")), at(["man"], D.wash(D.CORE, "#8dffa8")), at(["guns"], D.wash(D.CORE, "#cfe2ee")), at(["red"], D.night(D.HOUSE), D.wash(D.HOUSE, "#d0203c", 2)), at(["out"], D.night(D.HOUSE)), at(["red", "out"], D.shut()), at(["drag"], D.swept()),
    at(["fall"], D.stunned()), at(["slit"], D.watching("day")), at(["man", "guns"], D.watching("dusk")), at(["dig"], D.digging()), at(["death", "blow"], D.blow()), at(["drag"], D.dragged()), at(["red"], D.pumping()),
    // The ninth day, when the arm comes: it is what the plate shows at rest.
    at(["coal", "latch"], E.night(), E.blaze()), at(["slit", "dig", "coal", "latch", "drag"], Q.crabOut()), at(["coal", "latch"], Q.crabIn()), but(["fall", "slit", "man"], E.weedOnHeap()),
    at(["coal", "latch"], H.draw()), at(["dig", "coal", "latch", "out"], E.fringe()), but([], E.cuts()), but(["fall", "slit", "man"], E.dig()), measure(),
    at(["coal", "latch"], pointer([[1178, 832], [1184, 786]])), at(["dig", "coal", "latch"], pointer([[900, 396], [900, 518]])),
  ), { stops: Object.values(STOP), rest: 3, tour: 11, faces: FACES });
}
// Where something small must stay: the face in the coal, the face behind the glass, the man in the air.
const FACES = [[1262, 610, 80, 70], [540, 560, 70, 60], [310, 430, 70, 70]];

function buildSheen(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const caption = (key, source, x, y, size = 15.6, more) => ({ text: say(key), source, at: [x, y], size, ...more }), room = (key, source, x, y) => caption(key, source, x, y, 19.6);
  // The rooms are named by the large words in them. The marks of the places come out with the tours, and near by.
  const near = (at, more) => ({ at, tier: "settlement", minZoom: 16, ...more });
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [1204, 274], block: { kind: "open", width: 420, small: 15.2 }, allEstimated: false, horizon: 958,
    // What was built, and may be straight: the house, its garden wall, the fallen gable, the bars, the cylinder and the machines.
    buildings: [[415, 366, 985, 460], [1185, 0, 45, 160], [410, 0, 420, 420], [30, 640, 260, 110], [0, 820, 330, 140], [90, 300, 170, 300], [240, 560, 200, 400]],
    places: {
      "sheen-mortlake-road": near([60, 556]), "sheen-first-villa": near([190, 852]), "sheen-crater-floor": near([252, 828]), "sheen-pit-rim": near([284, 594]),
      "sheen-peep-hole": near([546, 688]), "sheen-wash-up-kitchen": near([640, 788]), "sheen-scullery-pump": near([1000, 762]), "sheen-rear-pantry": near([984, 620]), "sheen-coal-cellar": near([1376, 806]),
      "sheen-rubble-slope": near([634, 140]), "sheen-walled-garden": near([1336, 120]),
    },
    captions: [
      room("kitchen", "sheen-wash-up-kitchen", 494, 846), room("scullery", "sheen-scullery-pump", 1016, 846), room("coal-cellar", "sheen-coal-cellar", 1300, 846), caption("pantry", "sheen-rear-pantry", 983, 536, 16),
      caption("hole", "sheen-peep-hole", 500, 566, 17, { wrap: 10 }),
      caption("boot", "ev-coal-cellar", 1172, 850, 17, { wrap: 17, of: idsOf(["coal", "latch"]) }),
      caption("track", "ev-curate-death", 690, 850, 17, { wrap: 26, of: idsOf(["death", "coal", "drag", "latch"]) }),
      caption("dig", "ev-sheen-tunnel", 905, 830, 15.8, { wrap: 9, of: exceptOf(["fall", "slit", "man", "guns"]) }),
      caption("chopper", "itm-meat-chopper", 900, 388, 15.6, { of: idsOf(["dig", "death", "blow", "drag", "coal", "latch"]) }),
      caption("pump", "sheen-scullery-pump", 1062, 556, 15.8, { wrap: 10, of: exceptOf(["fall", "man", "guns"]) }),
      caption("cylinder", "sys-cylinder", 112, 810, 16, { wrap: 20, of: exceptOf(["fall", "man", "guns", "out"]) }),
      caption("deserted-tripod", "sheen-pit-rim", 300, 420, 16, { wrap: 12, of: exceptOf(["fall", "man", "guns", "out"]) }),
      caption("handling-machine", "sys-handling-machine", 238, 640, 16, { of: exceptOf(["fall", "man", "guns", "out"]) }),
      caption("bars", "itm-aluminium-bars", 226, 774, 15.4, { of: exceptOf(["fall", "slit", "man", "guns", "out"]) }),
      caption("garden", "sheen-walled-garden", 1306, 184, 15.6, { of: idsOf(["out", "coal", "latch"]) }),
      caption("weed", "sys-red-weed", 664, 336, 15.6, { wrap: 24, of: exceptOf(["fall", "slit", "man", "guns"]) }),
    ],
    figures: [{ entity: "narrator", look: ["slender man"], at: [1290, 794], height: 200, wide: 200 }],
    tours: {
      "sh-fifteen-days/cyl5-sheen": "sheen-wash-up-kitchen", "sh-fifteen-days/sheen-watch": "sheen-peep-hole", "sh-fifteen-days/sheen-first-man": "sheen-crater-floor", "sh-fifteen-days/sheen-tunnel": "sheen-scullery-pump", "sh-fifteen-days/sheen-gunfire": "sheen-pit-rim",
      "sh-fifteen-days/curate-death": "sheen-wash-up-kitchen", "sh-fifteen-days/coal-cellar": "sheen-coal-cellar", "sh-fifteen-days/sheen-stillness": "sheen-scullery-pump", "sh-fifteen-days/sheen-escape": "sheen-rubble-slope",
      "sh-ninth-day/curate-death": "sheen-wash-up-kitchen", "sh-ninth-day/curate-dragged": "sheen-peep-hole", "sh-ninth-day/coal-cellar": "sheen-coal-cellar",
    },
    // Inside the kitchen from the wash-up table to the peep-hole (clear of the pit and caption),
    // and smoothly through the pit/rooms so stops 3, 5, 6 and 8 frame their figures and far tower cleanly.
    ways: [
      ["sheen-wash-up-kitchen", "sheen-peep-hole", [[604, 738]]],
      ["sheen-peep-hole", "sheen-crater-floor", [[430, 580], [280, 330], [190, 480]]],
      ["sheen-crater-floor", "sheen-scullery-pump", [[430, 660], [590, 640], [760, 760]]],
      ["sheen-scullery-pump", "sheen-pit-rim", [[760, 760], [590, 640], [380, 440], [280, 330]]],
      ["sheen-pit-rim", "sheen-wash-up-kitchen", [[280, 330], [430, 620], [590, 640]]],
      ["sheen-wash-up-kitchen", "sheen-coal-cellar", [[830, 700], [980, 740], [1250, 620]]],
      ["sheen-coal-cellar", "sheen-scullery-pump", [[1190, 505], [1120, 640]]],
      ["sheen-peep-hole", "sheen-coal-cellar", [[620, 780], [830, 700], [980, 740], [1250, 620]]],
      ["sheen-scullery-pump", "sheen-rubble-slope", [[820, 720], [560, 640], [392, 420], [500, 240]]],
    ],
  });
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

const generate = (out) => buildSheen(out);

if (require.main === module) { const r = generate(process.argv[2]); console.log(JSON.stringify(r, null, 1).slice(0, 3000)); }
module.exports = { generate, buildSheen, scene, SHEET };
