// The White Ship: the Castillo Blanco cut open, from the wheel to the keel.
// Names, notes, tours and citations come from sources/pirate-freedom through the cutaway
// builder. The hull, the people and the rooms are drawn in the three files beside this one.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { GROUP, loadSourceGroup, resolveSheetDir, writeStage } = require("./common");
const { L } = require("./white-ship-hull");
const { scene } = require("./white-ship-rooms");

const SHEET = "pirate-freedom-castillo-blanco";

function buildWhiteShip(out) {
  const group = loadSourceGroup(GROUP), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out), tour = Object.fromEntries(group.sheets[SHEET].tours.map((t) => [t.id, t.name]));
  // Positions are the ship's own, as in the drawing. She is let down on the plate by L.down.
  const at = (x, y) => [x, y + L.down], box = (x, y, w, h) => [x, y + L.down, w, h], way = (...points) => points.map((p) => at(...p));
  const below = (thing, slide, gap = 12) => ({ thing, side: "below", gap, slide, offset: [12, 5], tier: "settlement", major: true });
  const built = cutawaySheet(group, SHEET, {
    scene: scene({ deaths: tour["pf-ws-deaths"], wall: tour["pf-ws-wall"] }), cartouche: [790, 128], block: { kind: "open", width: 400, size: 38, small: 12 },
    buildings: [box(70, 320, 1180, 450)],
    places: {
      "castillo-quarterdeck": { name: "Quarterdeck", thing: box(88, 352, 464, 36), side: "above", gap: 13, slide: -0.5, offset: [-12, 5], tier: "settlement", major: true },
      "castillo-back-cabin": { name: "Back cabin", ...below(box(126, 412, 208, 122), -0.79) },
      "castillo-secret-room": below(box(336, 412, 78, 122), -1),
      "guzmans-cabin": below(box(418, 412, 122, 122), 0.46),
      "castillo-sail-locker": { name: "Sail locker", ...below(box(236, 590, 372, 50), 0.96, 20), offset: [-12, 5] },
      "castillo-hold": { name: "Hold", ...below(box(738, 614, 104, 76), 0.6, 20), offset: [-12, 5] },
      "castillo-guarded-door": { at: at(988, 625), offset: [12, 5], tier: "settlement", major: true },
      "castillo-galley": { name: "Galley", at: at(972, 538), offset: [12, 5], tier: "settlement", major: true },
      "castillo-forecastle": { name: "Forecastle", at: at(1078, 538), tier: "settlement" },
      "castillo-keel-space": below(box(494, 697, 206, 51), -0.62, 32),
    },
    omit: { "castillo-blanco": "the ship itself" },
    captions: [
      { text: say("before"), source: "castillo-secret-room", at: at(322, 402), size: 14 },
      { text: say("wheel"), source: "pf-cow-island-fire", at: at(338, 322), size: 15.4 },
      { text: say("back-cabin"), source: "pf-novia-reveal", at: at(270, 569.5), size: 15.4 },
      { text: say("cabinet"), source: "estrellita/castillo", at: at(509, 569.5), size: 15.4 },
      { text: say("locker"), source: "pf-ben-strangled", at: at(478, 684), size: 15.4 },
      { text: say("galley"), source: "pf-second-body", at: at(1010, 559), size: 14.4 },
      { text: say("door"), source: "pf-crew-wants-off", at: at(1048, 647), size: 14.4 },
      { text: say("sweeps"), source: "pf-white-ship", at: at(798, 412), size: 15.4 },
      { text: say("fire"), source: "pf-cow-island-fire", at: at(1122, 386), size: 14.4 },
      { text: say("hold"), source: "pf-don-jose-strangled", at: at(852, 736), size: 15.4 },
      { text: say("keel"), source: "pf-jaime-explained", at: at(600, 806), size: 15.4 },
    ],
    figures: [
      { entity: "novia", look: ["small, slender", "black hair"], at: at(180, 534), height: 118 },
      { entity: "chris", look: ["tall", "black hair"], at: at(291, 534), height: 121, wide: 90 },
      { entity: "estrellita", look: ["round and pretty"], at: at(362, 532), height: 63 },
      { entity: "ben", look: ["husky", "finger marks on his throat"], at: at(508, 640), height: 30, wide: 150 },
      { entity: "jose", look: ["ties him up in the hold"], at: at(794, 690), height: 78, wide: 112 },
      { entity: "jaime", look: ["tall, handsome and very strong"], at: at(598, 744), height: 50, wide: 200 },
    ],
    tours: {
      "jaime/pilar": "guzmans-cabin", "jaime/stranger": "castillo-quarterdeck", "jaime/ben": "castillo-sail-locker", "jaime/second": "castillo-galley",
      "jaime/jose": "castillo-hold", "jaime/pete": "castillo-guarded-door", "jaime/fire": "castillo-quarterdeck", "jaime/answer": "castillo-keel-space",
      "wall/ship": "castillo-quarterdeck", "wall/woman": "guzmans-cabin", "wall/gold": "castillo-secret-room", "wall/name": "castillo-back-cabin", "wall/maid": "guzmans-cabin", "wall/jaime": "castillo-secret-room",
    },
    // The ways run as a man would go: out of the low door, along the deck, down the hatch.
    // The last one goes round outside of her and under the keel.
    ways: [
      ["guzmans-cabin", "castillo-quarterdeck", way([522, 508], [566, 470], [560, 382], [430, 374], [270, 366])],
      ["castillo-quarterdeck", "castillo-sail-locker", way([420, 338], [600, 366], [718, 470], [706, 580], [650, 640])],
      ["castillo-sail-locker", "castillo-galley", way([690, 650], [775, 600], [880, 560])],
      ["castillo-galley", "castillo-hold", way([908, 580], [890, 640], [880, 700])],
      ["castillo-hold", "castillo-guarded-door", way([900, 700], [922, 650])],
      ["castillo-guarded-door", "castillo-quarterdeck", way([918, 530], [800, 404], [630, 302], [440, 288], [250, 294])],
      ["castillo-quarterdeck", "castillo-keel-space", way([180, 368], [66, 380], [40, 600], [130, 760], [400, 786])],
      ["guzmans-cabin", "castillo-secret-room", way([494, 518], [420, 527], [350, 518])],
      ["castillo-secret-room", "castillo-back-cabin", way([318, 522], [166, 522])],
      ["castillo-back-cabin", "guzmans-cabin", way([146, 590], [400, 603], [650, 603], [664, 556], [600, 530], [532, 531])],
    ],
    tints: { "pf-ws-deaths": "#d9c27a", "pf-ws-wall": "#8fb8c9" },
  });
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildWhiteShip };
