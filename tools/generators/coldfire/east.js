// "What the Water Shows": the east of When True Night Falls along one line of still water. Above it stands what a guest
// sees by day, and below it what is there. The largest of all is the Matria of Mercia, and the one below her is a rakh.
// Names, notes, tours and citations come from sources/coldfire through the cutaway builder.
//
// The mirror is ours. In the book the tidal fae or the Prince's power keeps up each mask, and Jenseny, Tarrant or a broken
// statue shows what is under it. Hesseth is a rakh and hides it too, but she lies to nobody in the picture: those who walk
// have the same shape on both sides, and so has the church of Esperanova, which Damien finds clean. No page says where the
// tank is, so it hangs in the water only. Nobody is seen to bleed or burn.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup, sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./east-scene");

const SHEET = "coldfire-east";

function buildEast(out) {
  const group = loadSourceGroup("coldfire"), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const at = (p, name, offset = [9, 4], more) => ({ at: p, offset, tier: "settlement", major: false, minZoom: 1.7, ...(name && { name }), ...more }), told = (key, source, p, more) => ({ text: say(key), source, at: p, size: 19, ...more });
  const name = (x, y, size = 18) => [x, y, 0, size, "region"];
  const places = {
    "det-inland-sea-gate": at([48, 440], "the gates of the inland sea"), "inland-sea": at([24, 520], "the inland sea"), mercia: at([428, 470], undefined, [-9, 4]), penitencia: at([470, 560], undefined, [-9, 4]), "regents-manor": at([636, 424], "the Regent’s Manor"), "mercia-cathedral": at([550, 396], "the cathedral of Mercia"), "matrias-sanctuary": at([396, 392], "the Matria’s Sanctuary", [-9, 4]), "guardian-mountain": at([524, 206]),
    protectorates: at([648, 262], undefined, [-9, 4]), "kierstaad-protectorate": at([656, 296], "the Kierstaad Protectorate"), "kierstaad-keep": at([714, 388], undefined, [0, -10]), "jensenys-hiding-place": at([786, 392]), "iseldas-house": at([640, 326], undefined, [-9, 4]), "massacred-village": at([790, 540], "the dead village"), "pass-to-the-terata-valley": at([850, 296], "the pass to the valley"), "valley-of-the-terata": at([896, 300], "the valley of the Terata"), "terata-island": at([956, 472], "the island of the Terata"), "camp-south-of-the-lake": at([944, 424], "the camp south of the lake"),
    "valley-of-the-southern-cities": at([966, 312], "the valley of the southern cities"), esperanova: at([1000, 584]), "matrias-house-in-esperanova": at([1034, 440], "the house of Esperanova’s Matria"), "sea-of-dreams": at([1066, 500], "the Sea of Dreams"), hellsport: at([1100, 440], undefined, [-9, 4]), "road-south-to-the-wasting": at([1108, 392], "the way south from Hellsport"),
    "the-wasting": at([1096, 624], undefined, [-9, 4]), "granite-island-of-the-wasting": at([1250, 400], "the granite island"), "chasm-where-hesseth-fell": at([1265, 632], "the chasm", [18, 4]), "second-granite-island": at([1276, 430], "the haven"), "det-black-lands-canyon": at([1282, 520], "the river of the Black Lands"), "black-lands": at([1280, 380]), "citadel-undying-prince": at([1312, 140], "the crystal palace"), "vat-chamber": at([1290, 560], "the chamber underground"), "crystal-roof": at([1354, 100], "the roof of the palace"), freeshore: at([1280, 300]), "grave-of-jenseny": at([802, 440], "the grave", [-18, 4]),
  }, tours = {
    "way/harbor": "mercia", "way/fireworks": "mercia-cathedral", "way/maps": "regents-manor", "way/flight": "mercia", "way/village": "massacred-village", "way/pass": "pass-to-the-terata-valley", "way/valley": "valley-of-the-terata", "way/island": "terata-island", "way/ridge": "valley-of-the-southern-cities", "way/wharf": "esperanova", "way/sirens": "sea-of-dreams", "way/hellsport": "hellsport", "way/lava": "the-wasting", "way/chasm": "chasm-where-hesseth-fell", "way/river": "det-black-lands-canyon", "way/towers": "citadel-undying-prince",
    "masks/bait": "penitencia", "masks/keep": "kierstaad-keep", "masks/glass": "kierstaad-protectorate", "masks/dance": "terata-island", "masks/faith": "esperanova", "masks/matria": "matrias-house-in-esperanova", "masks/bones": "the-wasting", "masks/roots": "granite-island-of-the-wasting", "masks/tank": "vat-chamber",
    "back/bound": "citadel-undying-prince", "back/home": "freeshore", "back/vengeance": "protectorates", "back/grave": "grave-of-jenseny", "back/stake": "mercia-cathedral", "back/futures": "regents-manor",
  };
  // Every way goes down to the shore and along it, so that a tour is one thread between the two halves of the picture.
  const ways = [...new Map(Object.keys(tours).slice(1).map((id, i) => [Object.keys(tours)[i], id]).filter(([a, b]) => a.split("/")[0] === b.split("/")[0]).map(([a, b]) => [tours[a], tours[b]]).map(([a, b]) => [[a, b].sort().join(), [a, b, [a, b].map((id) => [places[id].at[0], 484])]])).values()];
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [262, 60], block: { kind: "open", width: 480, small: 13, size: 33 }, allEstimated: true,
    buildings: [[0, 80, 1400, 800]],
    places, tours, ways,
    titles: { Mercia: name(520, 184, 22), "The Protectorates": name(716, 208), "The valley of the Terata": name(896, 226), Esperanova: name(1006, 288), "The Sea of Dreams": name(1068, 222), "The Wasting": name(1186, 194), "The crystal palace": name(1240, 96) },
    captions: [
      told("matria", "matria-mercia", [262, 452]), told("bait", "wtnf-sara-is-chained-as-bait", [556, 676]), told("keep", "wtnf-the-thing-in-her-fathers-place", [712, 606]), told("village", "wtnf-the-village-without-a-sound", [812, 584], { wrap: 10 }), told("island", "cf-wtnf-terata", [896, 676], { wrap: 12 }),
      told("church", "wtnf-the-church-is-clean", [1000, 622], { wrap: 10 }), told("bones", "wtnf-what-the-first-trees-hide", [1164, 722], { wrap: 12 }), told("chasm", "cf-hesseth", [1262, 739], { wrap: 9 }), told("tank", "wtnf-his-first-body", [1337, 604], { wrap: 12 }), told("stake", "wtnf-mercia-burns-its-matria", [612, 356], { wrap: 9 }), told("grave", "wtnf-the-grave-on-the-green-shore", [812, 338], { wrap: 10 }),
    ],
    figures: [],
    tints: { "east-way": "#e6a552", "east-masks": "#5f9aa0", "east-back": "#c8503c" },
  });
  const titles = built.places.titles, set = (key, more) => { if (!titles[key]) throw new Error(`${SHEET}: no line says "${key}"`); titles[key] = Array.isArray(titles[key]) ? { at: titles[key].slice(0, 2), size: titles[key][3], kind: titles[key][4], ...more } : { ...titles[key], ...more }; };
  // Two lines for the long names, and the lines of the title stand on either side of the sun, large enough for a laptop.
  for (const [key, wrap] of [["The valley of the Terata", 13], ["The Sea of Dreams", 9], ["The crystal palace", 11]]) set(key, { wrap });
  set("What the Water Shows", { at: [262, 48] }); set("The Coldfire Trilogy", { at: [108, 88], size: 18 }); set("C. S. Friedman", { at: [416, 88], size: 18 }); set("Positions are estimated", { at: [700, 934], size: 16 });
  if (group.sheets[SHEET]?.tier) built.map.tier = group.sheets[SHEET].tier;
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildEast };

if (require.main === module) {
  const { report, ...size } = buildEast(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
