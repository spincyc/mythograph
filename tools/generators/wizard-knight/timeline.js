// The Boy in the Water: the timeline of The Wizard Knight, as one painted river.
//
// On the far bank stands Able at seven ages, as the world sees him. In the water under him stands the
// boy he says he is, and only at the last dawn does the water show what stands above it. Where years
// are lost the bank breaks off. One arch of light goes up to Skai where he falls and comes down where
// he returns. On the near bank stand five small scenes and the letter.
//
// Every word comes from sources/wizard-knight through tools/kit/source.js, and the people come from
// cast.js. This file holds shapes and positions only. timeline-river.js paints the sky, the water and
// the banks, timeline-land.js what stands on the far one, timeline-ages.js the seven Ables and the boy,
// and timeline-quiet.js the small scenes.
"use strict";

const K = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const { timelineSheet, writeTimeline } = require("../../kit/sheets/timeline");
const { loadWKGroup, loadWKSheet, resolveSheetDir, writeStage } = require("./common");
const R = require("./timeline-river");
const A = require("./timeline-ages");
const L = require("./timeline-land");
const Q = require("./timeline-quiet");

const SHEET = "wizard-knight-timeline";
const { group, belongs } = K;
const { AT } = A, FAR = R.GROUND + 3, NEAR = Q.FLOOR + 3;

// ── Where things are ──
const SHIP = 384, FIRE = 441, RUIN = 1108, CASTLE = [754, 142];
const NEARBY = { bluestone: 108, spring: 706, children: 868, trifle: 1014, drinks: 1160 }, LETTER = 1310;
// The line follows the far bank, goes down to the small scenes between two Ables, and up over the bridge.
const COURSE = [[18, FAR], [AT.cabin, FAR], [128, 500], [150, 700], [136, 840], [NEARBY.bluestone, NEAR], [180, 850], [172, 660], [170, 500], [230, FAR], [AT.night, FAR], [336, FAR], [SHIP, FAR], [FIRE, FAR], [452, 380], [464, 262], [560, 180], [630, 124], CASTLE, [810, 200], [868, 236], [884, 330], [866, 460], [840, 560], [780, 700], [740, 820], [NEARBY.spring, NEAR], [770, 780], [880, 700], [900, 760], [NEARBY.children, NEAR], [900, 740], [930, 540], [AT.sword, FAR], [RUIN, FAR], [1080, 560], [1060, 780], [NEARBY.trifle, NEAR], [1070, 800], [1110, 560], [AT.fire, FAR], [1236, 540], [1200, 780], [NEARBY.drinks, NEAR], [1200, 820], [1270, 640], [1280, 500], [AT.dawn, FAR], [1386, 520], [1386, 760], [LETTER + 40, NEAR]];
// Where words stand in the water.
const WORDS = [[480, 640, 900, 764], [126, 494, 266, 540], [340, 494, 510, 552], [600, 494, 780, 552], [1050, 494, 1158, 570], [1226, 494, 1290, 560], [10, 648, 150, 690], [300, 790, 500, 860], [20, 730, 200, 880], [620, 744, 1400, 880]];
const GREAT = { cabin: "wk-k-cabin", night: "wk-k-disiri-manhood", fall: "wk-k-grengarm-skai", back: "wk-w-able-returns", sword: "w-escan-at-swords-point", fire: "w-oath-broken-openly", dawn: "w-helm-in-the-river" };
const SMALL = { bluestone: "wk-k-bluestone", spring: "w-spring-mimir", children: "w-able-remembers-disiri-as-a-child", trifle: "w-able-breaks-his-oath-by-a-trifle", drinks: "w-disiri-drinks-his-blood" };
const NAMES = { "era-embassy": "The road north", "era-greenflood": "The last fire",
  "wk-k-cabin": "Able cuts a branch",
  "wk-w-able-returns": "A knight in green and gold",
  "wk-k-one-year": "A year has passed",
  "wk-k-three-years": "Three years have passed",
};
const TALL = 19, SMALLER = 16, LOW = 902;
const low = (id, wrap) => ({ [SMALL[id]]: { on: [NEARBY[id], NEAR], y: LOW, wrap, size: SMALLER } });
const EVENTS = {
  [GREAT.cabin]: { on: [AT.cabin, FAR], y: 312, up: true, wrap: 10, size: TALL },
  [GREAT.night]: { on: [AT.night, FAR], x: 264, y: 206, up: true, wrap: 18, size: TALL },
  "wk-k-three-years": { on: [SHIP, FAR], x: SHIP + 2, y: 512, wrap: 12, size: SMALLER },
  "wk-k-one-year": { on: [FIRE, FAR], x: FIRE + 28, y: 512, wrap: 10, size: SMALLER },
  [GREAT.fall]: { on: [464, 262], x: 392, y: 226, wrap: 11, size: TALL },
  "wk-w-20yr-skai": { on: CASTLE, x: 838, y: 106, wrap: 14, size: SMALLER },
  [GREAT.back]: { on: [868, 236], x: 890, y: 172, wrap: 14, size: TALL },
  [GREAT.sword]: { on: [AT.sword, FAR], x: 1012, y: 264, up: true, wrap: 16, size: TALL },
  "w-kingsdoom-has-fallen": { on: [RUIN, FAR], x: RUIN - 4, y: 512, wrap: 15, size: SMALLER },
  [GREAT.fire]: { on: [AT.fire, FAR], x: 1206, y: 314, up: true, wrap: 16, size: TALL },
  [GREAT.dawn]: { on: [AT.dawn, FAR], y: 246, up: true, wrap: 14, size: TALL },
  ...low("bluestone", 22), ...low("spring", 25), ...low("children", 20), ...low("trifle", 15), ...low("drinks", 18),
  "wk-letter": { on: [LETTER + 40, NEAR], x: LETTER, y: LOW, wrap: 15, size: SMALLER },
};
const HEADS = 19, ERAS = Object.fromEntries([["era-crossing", 136], ["era-dilation", 440], ["era-embassy", 722], ["era-utgard", 972], ["era-greenflood", 1240]].map(([id, x]) => [id, { at: [x, 40], size: HEADS }]));

function scene(tours) {
  const called = (event) => tours.filter((t) => t.stops.some((s) => s.event_id === event)).map((t) => t.name);
  const show = (event, ...parts) => { const names = called(event); return names.length ? belongs(names, ...parts) : group(...parts); };
  return () => {
    const men = Object.fromEntries([...A.ages(), A.last()].map((a) => [a.name, show(GREAT[a.name], a.below, a.above)]));
    return R.lean(group(R.sky(), R.water(WORDS), show("wk-k-three-years", L.sail(SHIP)), show("wk-k-one-year", L.fireMountain(FIRE)), L.lost(136, 174, 2), L.lost(352, 490, 3), L.lost(1080, 1136, 4), L.bridge(), L.skai(), L.autumn(132), L.cave(186, 342), L.snow(722, 934), L.dungeon(948, 1074), show("w-kingsdoom-has-fallen", L.ruin(RUIN)), L.field(1136, 1404),
      show(GREAT.fall, L.dragon(628, 408)), Object.values(men), R.near(), Object.entries(NEARBY).map(([id, x]) => show(SMALL[id], Q.quiet(id, x))), show("wk-letter", Q.letter(LETTER))), { crisp: 10, reach: 0.3 });
  };
}

function titles(sheet) {
  const say = sheet.wording.captions, out = {}, put = (text, x, y, size, n) => { out[text] = { at: [x, y], size, kind: "plain", wrap: n }; };
  sheet.name.split(/ (?=in )/).forEach((t, i) => { out[t] = { at: [668, 690 + i * 48], size: 44, kind: "polity" }; });
  put(sheet.title, 400, 822, 22, 20); put(sheet.author, 400, 848, 17, 15);
  put(say.boy, 82, 664, 17, 14); put(say.winter, 158, 518, 17, 9); put(say["first-night"], 230, 518, 17, 9);
  put(say.skai, 690, 518, 18, 20); put(say.letter, 1318, 866, 17, 9);
  return out;
}

function buildTimeline(outBase, options) {
  const dir = resolveSheetDir(SHEET, outBase), source = loadWKGroup(), { sheet } = loadWKSheet(SHEET);
  const built = timelineSheet(source, sheet, {
    companion: sheet.companion, major: Object.values(GREAT), names: NAMES, form: "chronicle",
    picture: { scene: scene(sheet.tours), path: COURSE, events: EVENTS, eras: ERAS, titles: titles(sheet) },
  });
  const spec = writeTimeline(dir, built, options);
  if (!options?.draft) writeStage(dir, "live");
  return { ...weigh(spec), ...(options?.draft && { leftOut: built.report.shown }) };
}

module.exports = { buildTimeline };
if (require.main === module) console.log(JSON.stringify(buildTimeline(process.argv[2], { draft: Boolean(process.argv[2]) })));
