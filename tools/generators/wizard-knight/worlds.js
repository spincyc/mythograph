// "One World Is Another's Sky": the seven worlds as a well cut open, and the ways between them.
// Names, notes, tours and citations come from sources/wizard-knight through the cutaway builder.
// What is drawn stands in the files beside this one: the well in worlds-well, Skai and
// Mythgarthr in worlds-heights, the three worlds below in worlds-depths, the rock with its
// passages in worlds-rock, and Able's way in worlds-way.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup, sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./worlds-scene");
const { LEGS, arc } = require("./worlds-way");
const { rim, back } = require("./worlds-well");

const SHEET = "wizard-knight-worlds";
const round = (pts) => pts.map((p) => p.map((v) => Math.round(v * 10) / 10));

function buildWorlds(out) {
  const group = loadSourceGroup("wizard-knight"), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const at = (p, offset, more) => ({ at: p, offset, tier: "settlement", major: false, ...more }), big = (p, offset, more) => at(p, offset, { major: true, ...more }), close = (p, offset, more) => ({ at: p, offset, tier: "detail", ...more });
  // The names that carry the picture are set large, as titles. Their own markers show on a tour.
  const named = (p, more) => at(p, [9, 4], { minZoom: 12, ...more }), closer = (p, offset, more) => at(p, offset, { minZoom: 1.7, ...more });
  const along = (f, x0, x1, n = 9) => Array.from({ length: n }, (_, i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); return [x, Math.round(f(x) * 10) / 10]; });
  const name = (size, line) => ({ at: line[line.length >> 1], size, kind: "tier", along: line }), called = (x, y, size = 17.4) => [x, y, 0, size, "plain"], told = (key, source, p, more) => ({ text: say(key), source, at: p, size: 15.4, ...more }), person = (key, source, p, more) => told(key, source, p, { size: 17.4, ...more });
  const legs = (...l) => round(l.flat()), land = arc("aelf", 384, -4, 61).filter(([x]) => x > 864 && x < 1058), wall = [[1246, 738], [1279, 692], [1305, 644], [1327, 594], [1345, 543], [1360, 492], [1371, 441], [1378, 396]];
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [176, 868], block: { kind: "open", width: 322, small: 15.4 }, allEstimated: false,
    buildings: [[1140, 380, 110, 290], [550, 300, 40, 290], [1252, 258, 70, 190]],
    places: {
      "elysion-zenith": named([700, 24], { name: "Elysion" }), "kleos-threshold": named([640, 66]), skai: named([876, 164]), aelfrice: named([860, 474]),
      "muspel-fire-floor": named([950, 808]), "niflheim-ice-throne": named([836, 918]),
      "old-night-void": named([1106, 912]), "america-cabin": named([116, 700]),
      "valfathers-castle": named([440, 92]), "dream-meadow": named([206, 296]), "bluestone-island": named([186, 366]), "parkas-cave": named([206, 505]),
      "isle-of-glas": closer([640, 324], [10, 6], { major: true }), "isle-of-glas-roof": closer([546, 297], [-9, 4]), "tower-of-glas": named([602, 470]),
      "aelfrice-forest": closer([930, 540], [9, 4]), "aelfrice-sea": closer([344, 592], [8, -8]), "aelfrice-shore": closer([896, 590], [9, 12]), "kulilis-abyss": closer([350, 734], [8, -6]),
      "sulfurous-crevice": closer([1066, 646], [6, 16]), "michaels-pool": closer([872, 303], [0, 18]), "mountain-of-fire": named([1254, 262]), "mountain-of-fire-rim": close([1284, 256], [0, -8]),
      "bold-bertholds-hut": closer([754, 299], [9, 4]), "garvaons-pavilion": closer([926, 290], [9, 4]),
      thortower: named([1191, 389]), "thortower-level-12": closer([1172, 484], [-10, 4], { name: "the twelfth level" }), "grotto-of-the-griffin": named([1028, 300]), "well-of-the-grotto": close([950, 318], [-9, 6]),
      "spring-mimir": close([204, 160], [0, -9], { minZoom: 12 }), "detail-fire-opal-stair": closer([500, 566], [-10, -4]), "glas-inside-stairs": close([572, 356], [9, 4]), "detail-valley-water-gate": closer([565, 303], [9, 4]), "garsecgs-cave": close([250, 702], [9, 4]), "disiris-garden": close([1050, 584], [0, 14]),
    },
    titles: {
      Skai: name(24, along((x) => rim("skai", x) + 1, 620, 780)), Mythgarthr: name(30, along((x) => back("myth", x) - 48, 310, 580)), Aelfrice: name(40, along((x) => 474 - 26 * Math.sqrt(1 - ((x - 710) / 300) ** 2), 602, 834)), Muspel: name(28, along((x) => back("muspel", x) - 79, 600, 800)), Niflheim: name(19, [[570, 931], [645, 931], [720, 931]]),
      Elysion: [700, 38, 0, 19, "tier"], Kleos: [700, 63, 0, 19, "tier"],
      "Valfather’s Castle": called(278, 84), "the spring Mimir": { ...name(17.4, along((x) => rim("skai", x) + 2, 264, 400)), kind: "plain" }, Dream: called(236, 292), "Bluestone Island": called(182, 416), "Parka’s Cave": called(176, 534), "the cabin in America": called(97, 746), "Tower of Glas": called(656, 492),
      "Grotto of the Griffin": called(957, 232), "Mountain of Fire": called(1188, 226), Thortower: called(1186, 279), "Old Night": called(1106, 922),
    },
    captions: [
      told("kleos", "kleos-threshold", [700, 89]), told("alvit", "wk-k-alvit-catches", [1062, 88]),
      told("glas-top", "wk-k-garden-on-glas", [398, 264]), told("setr", "wk-k-setr-sun", [730, 180]), person("michael", "wk-k-michael-pool", [832, 234]), person("grengarm", "wk-k-battle-of-the-grotto", [1096, 272]), told("fire", "wk-k-pouk-pushed", [1184, 248]),
      told("sky", "aelfrice", [716, 386]), told("glas-foot", "wk-k-isle-of-glas", [700, 524]), told("stairs", "w-stairs-down-to-aelfrice", [1084, 450], { wrap: 20 }), told("escan", "w-escan-left-by-the-sea", land[land.length >> 1], { along: round(land) }),
      person("kulili", "wk-k-kulili-voice", [304, 692]), person("niflheim", "wk-w-down-niflheim", [782, 834], { wrap: 9 }), told("time", "time-between-the-worlds", wall[4], { size: 20, along: wall }),
    ],
    figures: [
      { entity: "valfather", look: ["bearded", "horned helmet", "spear"], at: [556, 154], height: 96, wide: 40 },
      { entity: "alvit", look: ["white horse"], at: [902, 134], height: 100, wide: 100 },
      { entity: "michael", look: ["armor", "four glowing white wings"], at: [838, 303], height: 54, wide: 60 },
      { entity: "parka", look: ["old lady", "too many teeth"], at: [158, 508], height: 44, wide: 44 },
      { entity: "setr_garsecg", look: ["old man", "wild white hair", "tangled beard"], at: [600, 303], height: 42, wide: 24 },
      { entity: "grengarm", look: ["scales look black", "second smaller pair on the neck"], at: [1077, 342], height: 70, wide: 70 },
      { entity: "escan", look: ["fat", "bald"], at: [1093, 642], height: 50, wide: 24 },
      { entity: "able_art", look: ["very big, strong man"], at: [1140, 643], height: 55, wide: 30 },
    ],
    tours: {
      "down-and-up/crossing": "america-cabin", "down-and-up/kneels": "aelfrice-forest", "down-and-up/sea": "aelfrice-sea", "down-and-up/stair": "detail-fire-opal-stair", "down-and-up/garden": "isle-of-glas-roof", "down-and-up/pool": "detail-valley-water-gate", "down-and-up/kulili": "kulilis-abyss", "down-and-up/fire": "muspel-fire-floor", "down-and-up/michael": "michaels-pool", "down-and-up/grotto": "grotto-of-the-griffin", "down-and-up/skai": "valfathers-castle",
      "most-low/stairs": "thortower-level-12", "most-low/crevice": "sulfurous-crevice", "most-low/god": "niflheim-ice-throne", "most-low/shore": "aelfrice-shore", "most-low/home": "thortower",
      "gods/berthold": "bold-bertholds-hut", "gods/garsecg": "isle-of-glas-roof", "gods/made": "kulilis-abyss", "gods/kneels": "michaels-pool", "gods/elk": "kleos-threshold", "gods/mani": "garvaons-pavilion",
      "setr/baki": "tower-of-glas", "setr/cliff": "aelfrice-shore", "setr/ships": "aelfrice-sea", "setr/kulili": "kulilis-abyss", "setr/neck": "aelfrice-shore", "setr/alvit": "valfathers-castle",
    },
    ways: [
      ["america-cabin", "aelfrice-forest", legs(LEGS.slope.slice(1), LEGS.cliff.slice(1), LEGS.coast.slice(1), LEGS.wood.slice(1, -2))],
      ["aelfrice-forest", "aelfrice-sea", legs(LEGS.ship, LEGS.west, LEGS.sea.slice(1, -1))],
      ["aelfrice-sea", "detail-fire-opal-stair", legs(LEGS.shore.slice(1, -1))],
      ["detail-fire-opal-stair", "isle-of-glas-roof", legs(LEGS.tower.slice(1))],
      ["isle-of-glas-roof", "detail-valley-water-gate", [[556, 296]]],
      ["detail-valley-water-gate", "kulilis-abyss", legs(LEGS.deep.slice(0, -1))],
      ["kulilis-abyss", "muspel-fire-floor", legs(LEGS.swim, LEGS.voyage.slice(1), LEGS.pipe.slice(1, -1))],
      ["muspel-fire-floor", "michaels-pool", legs(LEGS.climb.slice(1), LEGS.road)],
      ["michaels-pool", "grotto-of-the-griffin", legs(LEGS.grotto.slice(1, -1))],
      ["grotto-of-the-griffin", "valfathers-castle", legs(LEGS.griffin.slice(1), LEGS.ride.slice(0, -1))],
      ["thortower-level-12", "sulfurous-crevice", legs(LEGS.stairs.slice(1, -1))],
      ["sulfurous-crevice", "niflheim-ice-throne", legs(LEGS.crevice.slice(0, -1))],
      ["niflheim-ice-throne", "aelfrice-shore", legs(LEGS.back.slice(1), LEGS.beach.slice(1, -1))],
      ["aelfrice-shore", "thortower", legs(LEGS.beach.slice().reverse().slice(1), LEGS.up)],
      ["bold-bertholds-hut", "isle-of-glas-roof", [[690, 284], [640, 280], [590, 288]]],
      ["isle-of-glas-roof", "kulilis-abyss", legs(LEGS.deep.slice(0, -1))],
      ["kulilis-abyss", "michaels-pool", [[420, 640], [560, 540], [740, 420], [840, 340]]],
      ["michaels-pool", "kleos-threshold", [[884, 220], [820, 130], [700, 72]]],
      ["kleos-threshold", "garvaons-pavilion", [[720, 110], [880, 170]]],
      ["tower-of-glas", "aelfrice-shore", [[700, 500], [820, 570]]],
      ["aelfrice-shore", "aelfrice-sea", [[780, 584], [600, 610], [440, 606]]],
      ["aelfrice-sea", "kulilis-abyss", [[352, 660]]],
      ["kulilis-abyss", "aelfrice-shore", [[420, 650], [560, 604], [740, 580]]],
      ["aelfrice-shore", "valfathers-castle", [[840, 440], [700, 300], [560, 180]]],
    ],
    tints: { "wk-worlds-down-and-up": "#23a455", "wk-worlds-most-low": "#23a455" },
  });
  for (const line of [built.data.title, built.data.author]) built.places.titles[line].size = 15.4;
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildWorlds };

if (require.main === module) {
  const { report, ...size } = buildWorlds(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
