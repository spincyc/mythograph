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

// From the back to the front. When a tour is chosen the plate steps back, and those it tells of keep their colour.
function scene(days, falls) {
  const water = A.surface(), ground = A.ground(), bank = B.farBank(), reel = B.headless(), second = B.second(), ram = B.ram(), fire = B.burning(ram), first = B.wreck(), steam = B.boiling(), deck = B.steamer(), hood = reel.dry.on(reel.dry.marks.hood), shell = B.burst([hood[0] + 4, hood[1] - 26]), grey = B.four();
  const both = (...parts) => K.belongs([days, falls], ...parts), seen = (...parts) => K.belongs(days, ...parts), told = (...parts) => K.belongs(falls, ...parts);
  return K.group(
    // Under the sky at rest: only its own stop lifts it out.
    K.belongs("tc-two-waters/flying-shape", B.flying()),
    A.sky(), A.clouds(), A.sun(), B.coast(), both(B.third()), water.sea, bank.far, told(B.hill()), seen(grey.all, grey.mist), both(B.guns()), bank.near, water.river, seen(steam.up, grey.last), both(fire.smoke), first.back,
    A.under(), ground.floor, ground.cut,
    both(shell.back, reel.wet, reel.dry, shell.front, B.splash(446, 696, 84, 40, 3), B.splash(334, 698, 52, 16, 4)), seen(steam.low),
    both(second.wet, second.dry, first.wet, first.dry, first.front),
    both(fire.back, ram.low, ram.top, B.hit(), fire.front), A.shafts(), both(B.bowWave(ram)),
    A.edge(), B.measure(), seen(B.narrator(), B.nearRiver()),
    seen(B.wash(), deck.deck, deck.crowd, B.three(), deck.captain, deck.box),
  );
}

function buildThunderChild(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out), tour = Object.fromEntries(group.sheets[SHEET].tours.map((t) => [t.id, t.name]));
  const caption = (key, source, x, y, size = 15.4, more) => ({ text: say(key), source, at: [x, y], size, ...more });
  const hidden = { tier: "settlement", kind: "illustrated", minZoom: 16 };
  const built = cutawaySheet(group, SHEET, {
    scene: scene(tour["tc-two-waters"], tour["tc-how-one-falls"]), cartouche: [880, 78], block: { kind: "open", width: 470, size: 28, small: 12 }, horizon: 958, allEstimated: false,
    // What was built, and may be straight: the village, the ship, the steamer and the three machines.
    buildings: [[225, 440, 370, 245], [930, 175, 310, 640], [940, 730, 460, 230], [55, 200, 460, 545], [440, 430, 450, 510], [1120, 380, 280, 440]],
    // The marks come with the tours. At rest the two great names stand on the picture itself.
    places: {
      weybridge: { at: [128, 792], ...hidden }, "shepperton-lock": { at: [420, 764], ...hidden }, shepperton: { at: [412, 334], ...hidden },
      "shepperton-church": { at: [523, 440], ...hidden }, "st-georges-hill": { at: [140, 552], ...hidden },
      "blackwater-estuary": { at: [1258, 768], ...hidden }, "off-blackwater": { at: [1300, 640], ...hidden }, "paddle-steamer-deck": { at: [890, 776], ...hidden }, foulness: { at: [848, 634], ...hidden },
    },
    titles: { "Shepperton Church": [606, 436, 0, 18, "plain"], Weybridge: [70, 806, 0, 18, "plain"] },
    captions: [
      caption("river", "ev-shepperton-boil", 106, 868, 20, { wrap: 14 }), caption("sea", "ev-thunder-child", 884, 836, 18.5, { wrap: 14 }),
      caption("height", "sys-tripod", 100, 197), caption("person", "sys-tripod", 58, 760, 15.4, { wrap: 14 }),
      caption("narrator", "shepperton-lock", 418, 812, 16.5, { wrap: 14 }), caption("guns", "sys-hidden-guns", 164, 662, 15.4), caption("no-head", "ev-shepperton-kill", 548, 386),
      caption("ram", "sys-thunder-child", 1086, 736, 17, { wrap: 31 }), caption("first", "hms-thunder-child-crew", 1322, 372), caption("second", "hms-thunder-child-crew", 740, 416), caption("third", "third-martian-at-sea", 906, 508),
      caption("brother", "narrator-brother", 886, 912, 16.5, { wrap: 12 }),
    ],
    figures: [
      { entity: "narrator", look: ["his hat is gone", "his collar has burst"], at: [300, 958], height: 196, wide: 216 },
      { entity: "narrator-brother", look: ["split lip", "mark of a whip"], at: [1040, 950], height: 142 },
      { entity: "miss-elphinstone", look: ["dark, slender"], at: [1086, 944], height: 142 },
      { entity: "mrs-elphinstone", look: ["short woman dressed in white"], at: [1128, 948], height: 126 },
    ],
    tours: {
      "tc-two-waters/shepperton-kill": "shepperton", "tc-two-waters/shepperton-boil": "shepperton-lock", "tc-two-waters/steamer": "blackwater-estuary", "tc-two-waters/thunder-child": "off-blackwater", "tc-two-waters/thunder-child-wreck": "paddle-steamer-deck", "tc-two-waters/flying-shape": "blackwater-estuary",
      "tc-how-one-falls/shepperton-kill": "shepperton", "tc-how-one-falls/st-georges-hill": "st-georges-hill", "tc-how-one-falls/thunder-child": "off-blackwater", "tc-how-one-falls/thunder-child-wreck": "paddle-steamer-deck",
    },
    // Down to the river and along under the water to the sea.
    ways: [
      ["shepperton", "shepperton-lock", [[430, 236], [424, 560], [398, 850]]],
      ["shepperton-lock", "blackwater-estuary", [[560, 744], [760, 726], [960, 786], [1240, 800]]],
      ["blackwater-estuary", "off-blackwater", [[1000, 700], [1010, 560], [1200, 520]]],
      ["off-blackwater", "paddle-steamer-deck", [[1110, 560], [640, 500]]],
      ["paddle-steamer-deck", "blackwater-estuary", [[880, 290], [1080, 300], [1300, 620]]],
      ["shepperton", "st-georges-hill", [[430, 500], [260, 520], [190, 540]]],
      ["st-georges-hill", "off-blackwater", [[190, 690], [420, 750], [700, 738], [1100, 770]]],
    ],
  });
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

const generate = (out) => buildThunderChild(out);

if (require.main === module) { const r = generate(process.argv[2]); console.log(JSON.stringify(r, null, 1).slice(0, 3000)); }
module.exports = { generate, buildThunderChild, scene, SHEET };
