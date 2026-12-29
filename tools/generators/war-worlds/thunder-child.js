// One in the River, Two at Sea: the Thames at Shepperton on Sunday, the sea off the Blackwater on Wednesday, under one light
// that turns from noon to evening and along one line of water.
// Names, notes, tours and citations come from sources/war-worlds through the cutaway builder. The machines, the ship and the
// people are the cast of the set (cast.js); what stands still is in thunder-child-air.js, what happens in thunder-child-acts.js.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const K = require("../../kit/shapes");
const { getGroup, resolveSheetDir, writeStage } = require("./common");
const A = require("./thunder-child-air");
const B = require("./thunder-child-acts");

const SHEET = "war-worlds-thunder-child";
const T1 = "tc-two-waters/", T2 = "tc-how-one-falls/";
const S1 = T1 + "shepperton-kill", S2 = T1 + "shepperton-boil", S3 = T1 + "steamer", S4 = T1 + "thunder-child", S5 = T1 + "thunder-child-wreck", S6 = T1 + "flying-shape";
const F1 = T2 + "shepperton-kill", F2 = T2 + "st-georges-hill", F3 = T2 + "thunder-child", F4 = T2 + "thunder-child-wreck";

// From the back to the front. Per-stop ownership (never tour names) lights only the active scene and keeps the dynamic tour road drawn.
function scene() {
  const water = A.surface(), ground = A.ground(), bank = B.farBank(), reel = B.headless(), second = B.second(), ram = B.ram(), fire = B.burning(ram), first = B.wreck(), steam = B.boiling(), deck = B.steamer(), near = B.nearRiver(), hood = reel.dry.on(reel.dry.marks.hood), shell = B.burst([hood[0] + 4, hood[1] - 26]), grey = B.four();
  const at = (stops, ...parts) => K.belongs(stops, ...parts);
  return K.group(
    // Under the sky at rest: deep evening twilight and the flying shape lift out only at Stop 6.
    at([S6], B.twilight(), B.flying()),
    A.sky(), A.clouds(), A.sun(), B.coast(), at([S4, S5, F3, F4], B.third(), B.thirdSteam()), water.sea, bank.far, at([F2], B.hill()), at([S2], grey.all, grey.mist), at([S1, F1], B.guns()), at([S1, F1], bank.church), bank.hedge, at([S1, S2, F1], bank.front), bank.bank, water.river, at([S2], steam.up, grey.last), A.haze(), at([S4, S5, F3, F4], fire.smoke), at([S4, F3], first.back),
    A.under(), ground.floor, ground.cut,
    at([S1, F1], shell.back, reel.wet, reel.dry, shell.front, B.splash(446, 696, 84, 40, 3), B.splash(334, 698, 52, 16, 4)), at([S2], steam.low),
    at([S5, F4], second.wet, second.dry), at([S4, F3], first.wet, first.dry, first.front),
    at([S4, S5, F3, F4], fire.back, ram.low, ram.top, B.hit(), fire.front), A.shafts(), at([S4, S5, F3, F4], B.bowWave(ram)),
    A.edge(), B.measure(), at([S2], near.back, B.narrator(), near.front),
    at([S3, S5, S6], B.wash(), deck.deck, deck.crowd, B.three(), deck.captain, deck.box),
  );
}

function buildThunderChild(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const caption = (key, source, x, y, size = 15.4, more) => ({ text: say(key), source, at: [x, y], size, ...more });
  const hidden = { tier: "settlement", kind: "illustrated", minZoom: 16 };
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [880, 78], block: { kind: "open", width: 470, size: 28, small: 12 }, horizon: 958, allEstimated: false,
    // What was built, and may be straight: the village, the ship, the steamer and the three machines.
    buildings: [[195, 440, 355, 245], [930, 175, 310, 640], [940, 730, 460, 230], [55, 200, 460, 545], [530, 430, 410, 510], [1120, 380, 280, 440]],
    // The marks come with the tours. At rest the plain coast and river names stand on the picture itself.
    places: {
      weybridge: { at: [128, 792], ...hidden }, "shepperton-lock": { at: [420, 764], ...hidden }, shepperton: { at: [240, 444], ...hidden },
      "shepperton-church": { at: [496, 444], ...hidden }, "st-georges-hill": { at: [140, 552], ...hidden },
      "blackwater-estuary": { at: [715, 762], ...hidden }, "off-blackwater": { at: [1300, 640], ...hidden }, "paddle-steamer-deck": { at: [1183, 862], ...hidden },
    },
    titles: { "Shepperton Church": [530, 434, 0, 18, "plain"], Weybridge: [70, 802, 0, 18, "plain"], Foulness: [850, 624, 0, 15, "plain"] },
    captions: [
      caption("river", "ev-shepperton-kill", 108, 846, 20, { wrap: 14 }), caption("sea", "ev-steamer", 872, 836, 18.5, { wrap: 14 }),
      caption("height", "sys-tripod", 100, 197), caption("person", "sys-tripod", 66, 756, 15.4, { wrap: 14 }),
      caption("narrator", "shepperton-lock", 414, 822, 16.5, { wrap: 14, of: [S2] }), caption("guns", "sys-hidden-guns", 164, 660, 15.4, { of: [S1, F1] }), caption("no-head", "ev-shepperton-kill", 488, 378, 15.4, { of: [S1, F1] }),
      caption("ram", "sys-thunder-child", 1086, 748, 17, { wrap: 31, of: [S4, S5, F3, F4] }), caption("first", "sys-tripod", 1330, 368, 15.4, { of: [S4, F3] }), caption("second", "sys-tripod", 750, 434, 15.4, { of: [S5, F4] }), caption("third", "third-martian-at-sea", 900, 504, 15.4, { of: [S4, S5, F3, F4] }),
      caption("brother", "narrator-brother", 886, 912, 16.5, { wrap: 12, of: [S3, S5, S6] }),
    ],
    figures: [
      { entity: "narrator", look: ["loses his hat", "bursts his collar"], at: [298, 958], height: 196, wide: 216 },
      { entity: "narrator-brother", look: ["split lip", "mark of a whip"], at: [1040, 950], height: 142 },
      { entity: "miss-elphinstone", look: ["dark, slender"], at: [1086, 944], height: 142 },
      { entity: "mrs-elphinstone", look: ["short woman dressed in white"], at: [1128, 948], height: 126 },
    ],
    tours: {
      "tc-two-waters/shepperton-kill": "shepperton", "tc-two-waters/shepperton-boil": "shepperton-lock", "tc-two-waters/steamer": "paddle-steamer-deck", "tc-two-waters/thunder-child": "off-blackwater", "tc-two-waters/thunder-child-wreck": "blackwater-estuary", "tc-two-waters/flying-shape": "paddle-steamer-deck",
      "tc-how-one-falls/shepperton-kill": "shepperton", "tc-how-one-falls/st-georges-hill": "st-georges-hill", "tc-how-one-falls/thunder-child": "off-blackwater", "tc-how-one-falls/thunder-child-wreck": "blackwater-estuary",
    },
    // Cleanly separated river and sea legs; the Sunday-to-Wednesday jumps become breaks below.
    ways: [
      ["shepperton", "shepperton-lock", [[330, 580], [395, 685]]],
      ["shepperton-lock", "paddle-steamer-deck", [[700, 810]]],
      ["paddle-steamer-deck", "off-blackwater", [[1252, 780], [1288, 706]]],
      ["off-blackwater", "blackwater-estuary", [[1235, 682], [1085, 696], [910, 728], [810, 756]]],
      ["blackwater-estuary", "paddle-steamer-deck", [[815, 700], [955, 615], [1018, 485], [1055, 348], [1165, 338], [1234, 412], [1228, 595], [1220, 745]]],
      ["shepperton", "st-georges-hill", [[186, 496]]],
      ["st-georges-hill", "off-blackwater", [[700, 610]]],
    ],
  });
  const breaks = group.sheets[SHEET].wording.breaks, place = (pid) => group.byId.places.get(pid).name;
  const split = new Map([[`${place("shepperton-lock")}>${place("paddle-steamer-deck")}`, breaks["ev-steamer"]], [`${place("st-georges-hill")}>${place("off-blackwater")}`, breaks["ev-thunder-child"]]]);
  const modes = new Map([[`${place("paddle-steamer-deck")}>${place("off-blackwater")}`, "sea"], [`${place("off-blackwater")}>${place("blackwater-estuary")}`, "sea"], [`${place("blackwater-estuary")}>${place("paddle-steamer-deck")}`, "air"]]);
  built.passages = built.passages.map((p) => {
    const key = `${p.from}>${p.to}`;
    if (split.has(key)) return { from: p.from, to: p.to, directed: true, break: split.get(key) };
    if (modes.has(key)) return { ...p, directed: true, mode: modes.get(key) };
    return p;
  });
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

const generate = (out) => buildThunderChild(out);

if (require.main === module) { const r = generate(process.argv[2]); console.log(JSON.stringify(r, null, 1).slice(0, 3000)); }
module.exports = { generate, buildThunderChild, scene, SHEET };
