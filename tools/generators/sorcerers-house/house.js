// The Black House: nine rooms on the first day, and what grows out of them.
// Names, notes, tours and citations come from sources/sorcerers-house through the cutaway
// builder. What is drawn stands in the files beside this one: walls and ground in
// house-walls, rooms and people in house-rooms, the three openings in house-beyond.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { GROUP_ID, getSourceGroup, getSheetSource, resolveSheetDir, writeStage } = require("./common");
const W = require("./house-walls");
const R = require("./house-rooms");

const SHEET = GROUP_ID;

// The great rooms first, from the back of the plate to the front, and the first day last. of
// ties parts to tours. What grows is the paper: when a reader follows the growth, the walls of
// the later rooms and the stair that broke through the roof keep their light, and all else steps back.
const scene = (of) => K.group(W.night(), of(["grows"], R.furtherRooms()), W.ground(), W.wood(),
  of(["cellar"], R.cellar(), R.cellarThings()), of(["grows", "cellar"], W.walls.cellar()), R.bedroom(), R.bedroomThings(of), of(["grows"], W.walls.bed()), R.attic(), of(["opens"], R.atticWindow()), R.atticThings(of), of(["grows"], W.walls.attic()), R.ieuan(of), of(["grows"], W.walls.ieuan()), of(["cellar"], R.candlelit()), of(["grows", "cellar"], W.walls.candle()),
  R.garage(of), R.mailbox(), W.firstDay(), R.nineRooms(of), of(["grows"], W.breach(), W.stair()));
const TOURS = { grows: "house-grows", opens: "house-openings", tenants: "house-tenants", cellar: "house-cellar" };

function buildHouse(out) {
  const group = getSourceGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const tours = getSheetSource(SHEET).sheet.tours, called = Object.fromEntries(Object.entries(TOURS).map(([k, id]) => [k, tours.find((t) => t.id === id).name]));
  const of = (keys, ...parts) => K.belongs(keys.length > 1 ? keys.map((k) => called[k]) : called[keys[0]], ...parts);
  // The names of the great rooms are set large on the picture, so the stop under each has no
  // name of its own. The other rooms and things are named to a reader who comes nearer.
  const NAME = 20.4, SAYS = 18;
  const titles = {}, room = (at, offset, more) => ({ at, offset, tier: "settlement", major: true, minZoom: 1.7, ...more }), close = (at, offset, more) => ({ at, offset, tier: "detail", ...more }), stop = (at, offset, more) => room(at, offset, { major: false, ...more });
  const great = (id, at, set, name) => { titles[name || group.byId.places.get(id).name] = [...set, 0, NAME, "plain"]; return { [id]: { at, tier: "settlement", kind: "illustrated", minZoom: 16, ...(name ? { name } : {}) } }; };
  const says = (key, source, at, wrap) => ({ text: say(key), source, at, wrap, size: SAYS });
  const built = cutawaySheet(group, SHEET, {
    scene: scene(of), cartouche: [214, 112], block: { kind: "open", width: 356, size: 38, small: 15.4 }, companion: GROUP_ID,
    buildings: [[26, 536, 182, 104], [222, 341, 494, 299], [404, 30, 980, 670], [84, 664, 1016, 266]],
    places: {
      "mm-black-house": room([306, 390], [-11, 2]),
      "bh-front-porch": room([252, 542], [-9, -9], { name: "Front porch" }),
      ...great("bh-living-room", [354, 612], [366, 637]),
      ...great("bh-dining-room", [461, 612], [478, 637]),
      ...great("bh-kitchen", [574, 612], [592, 637]),
      "bh-side-door-stairs": room([648, 631], [10, 4], { name: "Side door" }),
      "bh-butlers-pantry": room([541, 650], [12, 4]),
      "bh-closed-window-room": room([274, 528.6], [11, 4], { name: "Closed window" }),
      "bh-nicks-room": room([396, 528.6], [11, 4]),
      ...great("bh-helical-stair", [612, 382], [563, 360]),
      ...great("bh-attic", [1010, 110], [930, 106]),
      ...great("bh-ieuans-bedroom", [703, 467], [760, 473]),
      ...great("bh-master-bedroom", [740, 552], [790, 586]),
      ...great("bh-goldwurms-spire", [1304, 228], [1262, 164]),
      ...great("bh-primeval-forest", [1184, 398], [1262, 348]),
      ...great("bh-manjushri-shrine", [1076, 530], [1058, 500], "Shrine"),
      ...great("bh-subterranean-cavern", [494, 741], [540, 746]),
      ...great("bh-laundry-room", [114, 836], [156, 842], "Laundry"),
      ...great("bh-candlelit-room", [906, 730], [1000, 838]),
      ...great("bh-garage", [48, 582], [118, 558]),
      "bh-limousine": close([126, 594], [0, -8]),
      "bh-mailbox-driveway": close([214, 600], [0, -8], { name: "Mailbox" }),
      ...great("bh-fairy-ring", [1112, 742], [1162, 748], "Mushrooms"),
      "bh-back-lawn": close([1112, 712], [-8, 4]),
      ...great("bh-wooded-slope", [1206, 828], [1240, 834], "Wood"),
      ...great("bh-river", [1296, 926], [1330, 930]),
      "bh-det-front-stairs": close([322, 566], [-6, -10]),
      ...great("bh-det-wire-cage", [538, 306], [642, 250]),
      "bh-det-attic-coins": close([1014, 248], [0, -8]),
      "bh-det-triannulus": close([357, 563], [8, 3], { name: "Triannulus" }),
      "bh-det-dwarf-staple": stop([700, 392], [8, -6]),
      "bh-det-dragon-screen": stop([1104, 494], [0, -8]),
      "bh-det-locked-trunk": stop([198, 584], [0, -8]),
      "bh-det-fox-sword-pillow": stop([1000, 742], [0, -10]),
      ...great("bh-det-impossible-lab", [650, 122], [572, 112]),
      "bh-det-musashi-ridge": stop([1036, 560], [8, 4]),
      "bh-det-crimson-sunrise": close([1052, 566], [0, 16]),
    },
    titles,
    omit: { "bh-ground-floor": "a storey, and its rooms have their own names", "bh-second-floor": "a storey, and its rooms have their own names" },
    captions: [
      says("nine-rooms", "sp-house-growth", [128, 480]),
      says("forty", "sp-house-growth", [645, 38]),
      says("attic", "sh-attic-treetops", [866, 160]),
      says("spire", "sh-spire-kate", [1098, 182]),
      says("screen", "sh-dragon-screen", [1093, 440], 18),
      says("cellar", "sh-cellar-search", [560, 800]),
      says("trunk", "sh-garage-limousine", [146, 661]),
    ],
    figures: [
      { entity: "bax_dunn", look: ["yellowish-brown hair"], at: [376, 620], height: 40, wide: 24 },
      { entity: "nick", look: ["crutch", "forked stick"], at: [409, 521], height: 44, wide: 26 },
      { entity: "ieuan_black", look: ["a boy"], at: [322, 521], height: 40, wide: 30 },
      { entity: "nicholas_butler", look: ["very tall and thin", "rusty black"], at: [178, 624], height: 28, wide: 26 },
      { entity: "quorn", look: ["enormous mouth", "steel collar"], at: [738, 440], height: 40, wide: 34 },
      { entity: "kate_finn", look: ["badly bruised"], at: [1212, 299], height: 44, wide: 22 },
      { entity: "winkle_winker", look: ["silk robe", "white powder", "two long hairpins"], at: [1147, 656], height: 48, wide: 24 },
      { entity: "orizia_pogach", look: ["stout", "shawl"], at: [1212, 636], height: 44, wide: 70 },
      { entity: "musashi", look: ["two swords"], at: [1022, 565], height: 28, wide: 16 },
      { entity: "doris_griffin", look: ["chestnut-brown hair"], at: [536, 924], height: 60, wide: 30 },
    ],
    tours: {
      "grows/enters-house": "bh-side-door-stairs", "grows/attic-treetops": "bh-attic", "grows/winding-stair": "bh-helical-stair", "grows/furnished-rooms": "bh-master-bedroom", "grows/cellar-search": "bh-subterranean-cavern", "grows/spire-kate": "bh-attic", "grows/sentinel-stories": "mm-black-house",
      "opens/attic-treetops": "bh-attic", "opens/attic-spire": "bh-goldwurms-spire", "opens/forest-portal": "bh-master-bedroom", "opens/winker-name": "bh-primeval-forest", "opens/dragon-screen": "bh-det-dragon-screen", "opens/musashi": "bh-det-musashi-ridge", "opens/manjushri-spire": "bh-manjushri-shrine", "opens/spire-kate": "bh-attic",
      "tenants/candle-boy": "bh-closed-window-room", "tenants/attic-fox": "bh-det-wire-cage", "tenants/night-visitor": "bh-living-room", "tenants/garage-limousine": "bh-garage", "tenants/chained-dwarf": "bh-det-dwarf-staple", "tenants/evict-nick": "bh-nicks-room", "tenants/cellar-nicholas": "bh-det-locked-trunk",
      "cellar/cellar-search": "bh-subterranean-cavern", "cellar/quorn-out": "bh-candlelit-room", "cellar/fox-sword": "bh-det-fox-sword-pillow", "cellar/cellar-nicholas": "bh-det-locked-trunk",
    },
    // The ways go as somebody would, by the closet or by the stair; the last ones go round outside.
    ways: [
      ["bh-side-door-stairs", "bh-attic", [[648, 600], [606, 530], [486, 474], [486, 334], [536, 290], [560, 277], [650, 284], [700, 262], [716, 200], [724, 132], [790, 110], [880, 76], [970, 80]]],
      ["bh-attic", "bh-helical-stair", [[984, 134], [744, 134], [722, 180], [700, 290], [660, 318], [648, 352]]],
      ["bh-helical-stair", "bh-master-bedroom", [[560, 424], [541, 500], [556, 606], [640, 612], [700, 590], [716, 560]]],
      ["bh-master-bedroom", "bh-subterranean-cavern", [[721, 560], [716, 600], [716, 640], [690, 690], [600, 704], [510, 708]]],
      ["bh-subterranean-cavern", "bh-attic", [[510, 768], [700, 752], [868, 652], [868, 452], [806, 390], [850, 318], [960, 262], [989, 190], [990, 146]]],
      ["bh-attic", "mm-black-house", [[960, 70], [884, 14], [720, 12], [560, 14], [500, 60], [490, 130], [440, 230], [340, 340]]],
      ["bh-attic", "bh-goldwurms-spire", [[1040, 76], [1200, 84], [1345, 140], [1346, 200], [1322, 218]]],
      ["bh-goldwurms-spire", "bh-master-bedroom", [[1302, 262], [1150, 292], [1024, 330], [1010, 468], [880, 530], [800, 556]]],
      ["bh-master-bedroom", "bh-primeval-forest", [[850, 500], [930, 470], [1024, 469], [1120, 470], [1164, 446]]],
      ["bh-primeval-forest", "bh-det-dragon-screen", [[1164, 446], [1130, 474]]],
      ["bh-det-dragon-screen", "bh-det-musashi-ridge", [[1096, 540], [1066, 574]]],
      ["bh-det-musashi-ridge", "bh-manjushri-shrine", [[1058, 548]]],
      ["bh-manjushri-shrine", "bh-attic", [[1110, 500], [1160, 466], [1160, 360], [1100, 300], [1040, 270], [989, 230], [989, 146]]],
      ["bh-closed-window-room", "bh-det-wire-cage", [[278, 508], [340, 502], [466, 488], [474, 400], [512, 326]]],
      ["bh-det-wire-cage", "bh-living-room", [[560, 276], [640, 278], [652, 340], [632, 398], [552, 430], [541, 560], [500, 612], [390, 614]]],
      ["bh-living-room", "bh-garage", [[300, 612], [226, 606], [150, 576], [80, 572]]],
      ["bh-garage", "bh-det-dwarf-staple", [[36, 560], [40, 512], [236, 509], [400, 470], [530, 446], [650, 438]]],
      ["bh-det-dwarf-staple", "bh-nicks-room", [[676, 424], [560, 478], [440, 506], [384, 508]]],
      ["bh-nicks-room", "bh-det-locked-trunk", [[362, 552], [310, 566], [240, 590]]],
      ["bh-subterranean-cavern", "bh-candlelit-room", [[510, 768], [680, 768], [706, 830], [760, 880], [860, 800]]],
      ["bh-candlelit-room", "bh-det-fox-sword-pillow", [[950, 728]]],
      ["bh-det-fox-sword-pillow", "bh-det-locked-trunk", [[880, 738], [720, 692], [300, 690], [286, 650], [236, 610]]],
    ],
    tints: {},
  });
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildHouse };

if (require.main === module) {
  const { report, ...size } = buildHouse(process.argv[2]);
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
