// The Voice in the Empty City: sunrise on Primrose Hill, and all London without smoke behind it.
// Names, notes, tours and citations come from sources/war-worlds through the cutaway builder. What one sees from the hill, in its true
// direction, is in dead-london-view.js (from the real streets in dead-london-ground.js), the buildings that have names are in
// dead-london-marks.js, the hill with its pit in dead-london-hill.js, and what only a tour tells in dead-london-acts.js.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const K = require("../../kit/shapes");
const { getGroup, resolveSheetDir, writeStage } = require("./common");
const V = require("./dead-london-view");
const M = require("./dead-london-marks");
const H = require("./dead-london-hill");
const A = require("./dead-london-acts");

const SHEET = "war-worlds-dead-london";

// From the back to the front. When a tour is chosen the plate steps back, and what it tells of keeps its colour.
function scene(voice, hill) {
  const both = (...parts) => K.belongs([voice, hill], ...parts), told = (...parts) => K.belongs(voice, ...parts), only = (...parts) => K.belongs(hill, ...parts);
  return K.group(
    // The day before is over: the fire, the cry and the news on the wire lie under the morning, and only a tour lifts them out.
    only(A.wire()), told(A.fire(), A.cry()),
    V.sky(), V.hills(), both(V.palace()), V.floor(), V.river(), V.farTown(), both(M.paul(), M.westminster(), M.kensington()), told(A.putney()), V.hyde(), M.spires(0, 385), V.houses(2.71), M.spires(385, 500), both(M.langham()), only(A.office()), told(A.arch(), A.omnibus(), A.hut()), V.houses(1.55, 2.71),
    told(V.canal(true)), V.park([[A.CRYING[0], A.CRYING[1], 76], [A.SILENT[0], A.SILENT[1], 70], [1056, 514, 74]], [[880, 500, 120, 15], [746, 519, 62, 9], [1058, 512, 70, 16], [652, 545, 50, 10], [742, 577, 60, 12]]), V.houses(0, 1.55), told(V.canal(false)), A.lower(), both(M.ruins()),
    told(A.walk(), A.wreck()), both(A.silent(), A.crying()),
    both(H.earth(), A.shadows(), H.flyer(), H.engines(), H.row(), A.dogs()), told(A.climb()), both(A.seats(), H.hero(), A.shreds(), H.birds(), A.near(), A.him()), A.pointers(),
  );
}

function buildDeadLondon(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out), tour = Object.fromEntries(group.sheets[SHEET].tours.map((t) => [t.id, t.name]));
  const caption = (key, source, x, y, size = 15.6, more) => ({ text: say(key), source, at: [x, y], size, ...more });
  const near = (at, more) => ({ at, tier: "settlement", minZoom: 1.7, ...more });
  const built = cutawaySheet(group, SHEET, {
    scene: scene(tour["dl-the-voice"], tour["dl-sunrise"]), cartouche: [930, 96], block: { kind: "open", width: 560, size: 38, small: 14 }, allEstimated: false, horizon: 958,
    // What was built, and may be straight: the city, the machines and what lies in the pit.
    buildings: [[0, 190, 1400, 510], [60, 90, 500, 760], [530, 560, 700, 280]],
    places: Object.fromEntries(Object.entries(A.PLACES).map(([id, at]) => [id, near(at, A.SIDE[id])])),
    titles: { "Primrose Hill": [350, 924, 0, 26, "plain"], "Regent’s Park": [742, 583, 0, 21, "plain"] },
    captions: [
      caption("palace", "crystal-palace", 652, 253), caption("hole", "st-pauls", 82, 190, 15.6, { wrap: 10 }), caption("westminster", "westminster", 566, 279),
      caption("first-hearing", "south-kensington", 962, 262), caption("bridge", "putney-bridge", 1252, 262),
      caption("cry-1", "ev-dead-london", 882, 506, 27), caption("one-that-cried", "ev-howling-giant", 742, 524, 16.4), caption("silent", "regents-park", 652, 549, 16.4), caption("cut", "ev-cry-stops", 1062, 508, 16.4, { wrap: 13 }),
      caption("flying", "sys-flying-machine", 718, 672, 16.4), caption("dead", "martians", 700, 752, 17), caption("him", "narrator", 1088, 929, 19),
    ],
    figures: [{ entity: "narrator", look: ["his hair is grey"], at: [A.HIM[0], A.HIM[1]], height: 120, wide: 70 }],
    tours: A.TOURS, ways: A.WAYS,
  });
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

const generate = (out) => buildDeadLondon(out);

if (require.main === module) { const r = generate(process.argv[2]); console.log(JSON.stringify(r, null, 1).slice(0, 5000)); }
module.exports = { generate, buildDeadLondon, scene, SHEET };
