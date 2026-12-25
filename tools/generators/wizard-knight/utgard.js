// "Small People in the House of the Giants": Utgard cut open while its king lies dying.
// Names, notes, tours and citations come from sources/wizard-knight through the cutaway builder.
// What is drawn stands in the files beside this one: the walls in utgard-castle, the fight in
// utgard-yard, the rooms in utgard-rooms, gate, forge and icy wall in utgard-outside, and the
// place behind the pale door in utgard-door.
//
// Everybody stands at one scale: a man is 50 units high, a giant 120 to 150 and the king more than
// 200. Only the great hall is deep, and whoever stands farther in is smaller there. Nobody saw who
// stabbed the king, so whoever it is has an outline and nothing else. Keep it so.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup, sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { ROOMS } = require("./utgard-castle");
const { scene } = require("./utgard-scene");

const SHEET = "wizard-knight-utgard";

function buildUtgard(out) {
  const group = loadSourceGroup("wizard-knight"), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  // The large names of the picture stand by themselves, and the place under each keeps its marker.
  const titles = {}, NAME = 17.4, SAYS = 15.4;
  const great = (id, p, set, name, size = NAME) => { titles[name] = [...set, 0, size, "plain"]; return { [id]: { at: p, tier: "settlement", kind: "illustrated", minZoom: 16, name } }; };
  const near = (id, p, offset, name) => ({ [id]: { at: p, offset, tier: "settlement", major: false, minZoom: 1.7, ...(name ? { name } : {}) } });
  const told = (key, source, p, wrap) => ({ text: say(key), source, at: p, size: SAYS, ...(wrap ? { wrap } : {}) });
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [250, 92], block: { kind: "open", width: 420 }, allEstimated: false,
    buildings: [...Object.values(ROOMS), [130, 30, 910, 880], [6, 640, 290, 270], [1010, 60, 390, 850], [190, 430, 300, 532], [440, 600, 562, 310]],
    places: {
      utgard: { at: [716, 86], offset: [9, 4], tier: "settlement", major: false, minZoom: 12 },
      ...great("gate-of-utgard", [337, 573], [337, 536], "the Great Gate", 20), ...great("bailey-of-utgard", [674, 636], [772, 635], "the bailey"),
      ...great("banquet-hall-of-utgard", [798, 530], [800, 376], "the banquet hall", 21), ...great("kings-bedchamber-of-utgard", [738, 146], [619, 145], "the king’s bedchamber"),
      ...great("room-given-to-toug-and-mani", [299, 262], [388, 205], "the turret room"), ...great("thiazis-apartment", [820, 163], [908, 163], "Thiazi’s apartment"),
      ...great("sally-port-of-utgard", [1168, 752], [1094, 743], "the sally port"), ...great("isle-of-glas", [1236, 556], [1294, 493], "the Isle of Glas"),
      ...near("town-of-utgard", [24, 668], [9, 4], "the town"), ...near("keep-of-utgard", [764, 303], [8, 4], "the keep"),
      ...near("meeting-room-of-utgard", [300, 366], [-13, 4]), ...near("logis-house", [24, 776], [13, 4]), ...near("bridge-of-utgard", [268, 942], [9, 4], "the bridge"), ...near("marketplace-of-utgard", [128, 668], [9, 4], "the marketplace"),
      goldenlawn: { at: [1214, 405], tier: "settlement", kind: "illustrated", minZoom: 16 }, ...near("parkas-shore", [1144, 500], [-9, 4]),
      "room-of-lost-love": { at: [1014, 300], offset: [9, 4], tier: "settlement", major: false, minZoom: 12 },
    },
    omit: {
      "stables-of-utgard": "They lie behind the keep, and nothing of these tours happens in them.", "beels-lodging-at-utgard": "It is one lit window above the hall.", "throne-room-of-utgard": "Its scene belongs to the keep here, so that the hall is the one great room.", "room-of-tougs-sister": "It is one lit window high in the keep.",
      "kings-entertaining-room": "The council there is not among the scenes of this sheet.", "ables-chamber-at-utgard": "Able’s nights there belong to another sheet.", "dungeon-under-utgard": "Able only looks at it, and nobody of these tours is held there.",
    },
    titles: {
      Utgard: [716, 73, 0, 32, "tier"], ...titles,
      "the Room of Lost Loves": { at: [1140, 160], size: 20, kind: "tier", along: [[1026, 200], [1072, 192], [1112, 171], [1168, 157], [1220, 133], [1290, 124]] },
    },
    captions: [
      told("gifts", "w-gifts-for-gilling", [800, 424]), told("shoulder", "wk-w-utgard-combat", [546, 652], 15), told("killer", "w-able-speaks-to-garvaon", [546, 780], 21), told("org", "w-gilling-falls", [505, 730], 14),
      told("bed", "w-under-the-kings-bed", [619, 326]), told("iron-door", "w-schildstarr-at-the-iron-door", [1276, 753]), told("turret", "w-toug-climbs-out", [234, 406], 12),
      told("picture", "w-the-giant-in-the-picture", [234, 262], 13), told("pale-door", "w-goldenlawn-in-the-room", [902, 327]), told("garden", "w-goldenlawn-in-the-room", [1298, 390]),
      told("glas", "wk-w-lost-love", [1186, 624]), told("forge", "wk-w-jotunhome-logi", [112, 632]),
    ],
    figures: [
      { entity: "king_gilling", look: ["crown of iron spikes", "big and fat"], at: [672, 892], height: 236, wide: 150 },
      { entity: "idnn", look: ["small", "long dark hair"], at: [708, 752], height: 42, wide: 24 },
      { entity: "garvaon", look: ["tree on his shield", "pointed steel cap"], at: [852, 894], height: 72, wide: 40 },
      { entity: "svon", look: ["swan", "yellow hair"], at: [880, 894], height: 72, wide: 40 },
      { entity: "org", look: ["a face that is mostly mouth", "whatever is behind him"], at: [494, 884], height: 84, wide: 70 },
      { entity: "schildstarr", look: ["skin like snow", "scarred face", "broken nose"], at: [1150, 894], height: 130, wide: 66 },
      { entity: "logi", look: ["three arms", "wide as he is high"], at: [166, 902], height: 150, wide: 110 },
      { entity: "etela", look: ["small and thin", "ragged"], at: [224, 903], height: 46, wide: 20 },
      { entity: "vil", look: ["empty eye sockets"], at: [67, 904], height: 60, wide: 34 },
      { entity: "thrym", look: ["spear longer than a lance"], at: [322, 930], height: 130, wide: 60 },
      { entity: "lynnet", look: ["tall and gaunt", "black hair"], at: [1128, 374], height: 56, wide: 30 },
      { entity: "leifr", look: ["white mustache"], at: [1186, 374], height: 54, wide: 24 },
      { entity: "lis", look: ["gay, gray lady"], at: [1166, 375], height: 46, wide: 20 },
      { entity: "parka", look: ["old lady", "too many teeth"], at: [1206, 507], height: 42, wide: 34 },
    ],
    tours: {
      "wounds/gifts": "banquet-hall-of-utgard", "wounds/dark": "bailey-of-utgard", "wounds/who": "banquet-hall-of-utgard", "wounds/bed": "kings-bedchamber-of-utgard", "wounds/voice": "gate-of-utgard", "wounds/mud": "bailey-of-utgard", "wounds/silent": "thiazis-apartment", "wounds/crown": "town-of-utgard", "wounds/garvaon": "bailey-of-utgard", "wounds/love": "kings-bedchamber-of-utgard",
      "toug/bridge": "bridge-of-utgard", "toug/table": "keep-of-utgard", "toug/picture": "room-given-to-toug-and-mani", "toug/wall": "meeting-room-of-utgard", "toug/oaths": "keep-of-utgard", "toug/door": "sally-port-of-utgard", "toug/bed": "kings-bedchamber-of-utgard", "toug/girl": "gate-of-utgard", "toug/forge": "logis-house", "toug/logi": "town-of-utgard", "toug/market": "marketplace-of-utgard", "toug/enough": "thiazis-apartment",
      "door/boon": "thiazis-apartment", "door/home": "goldenlawn", "door/parka": "parkas-shore", "door/mother": "isle-of-glas",
      "names/gate": "gate-of-utgard", "names/idun": "banquet-hall-of-utgard", "names/gilling": "bailey-of-utgard", "names/logi": "town-of-utgard",
    },
    ways: [
      ["banquet-hall-of-utgard", "bailey-of-utgard", [[812, 560], [812, 602], [794, 613], [700, 615]]], ["banquet-hall-of-utgard", "kings-bedchamber-of-utgard", [[738, 502], [712, 440], [708, 354], [718, 338], [758, 334], [760, 170]]],
      ["kings-bedchamber-of-utgard", "gate-of-utgard", [[700, 106], [482, 104], [338, 146], [292, 156], [284, 340], [278, 450], [262, 510], [262, 560]]], ["gate-of-utgard", "bailey-of-utgard", [[440, 610], [480, 624], [640, 624]]],
      ["bailey-of-utgard", "thiazis-apartment", [[700, 652], [816, 652], [858, 630], [1012, 624], [1018, 362], [1000, 339], [806, 339], [798, 200]]], ["thiazis-apartment", "town-of-utgard", [[790, 196], [784, 334], [482, 339], [470, 354], [300, 356], [292, 446], [212, 500], [204, 648], [100, 664]]],
      ["bridge-of-utgard", "keep-of-utgard", [[337, 880], [430, 640], [472, 600], [474, 352], [486, 339], [750, 337]]], ["keep-of-utgard", "room-given-to-toug-and-mani", [[762, 150], [752, 118], [486, 118], [336, 150], [290, 160]]],
      ["room-given-to-toug-and-mani", "meeting-room-of-utgard", [[290, 290]]], ["meeting-room-of-utgard", "keep-of-utgard", [[330, 353], [462, 352], [473, 334], [474, 124], [490, 109], [768, 108], [790, 140], [790, 286]]],
      ["keep-of-utgard", "sally-port-of-utgard", [[798, 334], [1000, 335], [1022, 362], [1026, 700], [1044, 723], [1150, 722]]], ["sally-port-of-utgard", "kings-bedchamber-of-utgard", [[1130, 714], [1032, 712], [1014, 690], [1010, 366], [996, 343], [768, 343], [754, 320], [752, 170]]],
      ["gate-of-utgard", "logis-house", [[214, 620], [204, 656], [60, 690]]], ["logis-house", "town-of-utgard", [[14, 720]]], ["town-of-utgard", "marketplace-of-utgard", [[76, 674]]], ["marketplace-of-utgard", "thiazis-apartment", [[204, 648], [212, 500], [292, 446], [300, 356], [470, 354], [482, 339], [784, 334], [790, 196]]],
      ["thiazis-apartment", "goldenlawn", [[834, 182], [900, 185], [992, 236], [1040, 330]]], ["goldenlawn", "parkas-shore", [[1126, 392], [1122, 430], [1146, 470]]], ["parkas-shore", "isle-of-glas", [[1180, 530]]],
      ["town-of-utgard", "bailey-of-utgard", [[204, 648], [240, 616], [440, 610], [480, 624], [640, 624]]], ["bailey-of-utgard", "kings-bedchamber-of-utgard", [[700, 615], [794, 613], [812, 602], [806, 560], [738, 502], [712, 440], [708, 354], [718, 338], [758, 334], [760, 170]]],
      ["gate-of-utgard", "banquet-hall-of-utgard", [[440, 610], [480, 624], [640, 624], [794, 613], [812, 602], [812, 560]]],
    ],
    tints: { "wk-utgard-wounds": "#b3282d", "wk-utgard-toug": "#bd8a26", "wk-utgard-door": "#2f7f6f", "wk-utgard-names": "#6a5aa8" },
  });
  // The kit sets the book and its author smaller than anything else on this sheet.
  Object.assign(built.places.titles["The Wizard Knight"], { at: [250, 120], size: 17 });
  Object.assign(built.places.titles["Gene Wolfe"], { at: [250, 140], size: 15.4 });
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildUtgard };

if (require.main === module) {
  const { report, ...size } = buildUtgard(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
