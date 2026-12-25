// "What Was Given to the Fire": the timeline of The Coldfire Trilogy as a night plain with a line of fires going away over it.
// The first stands higher than the sheet and the last ones burn on the horizon. Whoever gives up others lights a ragged
// fire with long shadows. Whoever gives himself has one still, white flame, and there are few.
//
// Every word comes from sources/coldfire through tools/kit/source.js, and the people come from cast.js. This file holds
// places only. timeline-night.js paints the plain and the flames, timeline-first.js the two fires of the landing,
// timeline-west.js those of the first volume and Dominion, timeline-last.js the rest up to the horizon.
//
// Open in the books and so in the picture: Merentha has no year, only its place on the road. The fire that Tarrant refuses
// is laid and not lit. The last one is an outline, and nobody stands beside it.
"use strict";

const K = require("../../kit/shapes");
const { weigh, lean } = require("../../kit/write");
const { timelineSheet, writeTimeline } = require("../../kit/sheets/timeline");
const { loadColdfireGroup, loadColdfireSheet, resolveSheetDir, writeStage } = require("./common");
const N = require("./timeline-night");
const A = require("./timeline-first");
const B = require("./timeline-west");
const L = require("./timeline-last");

const SHEET = "coldfire-timeline";
const { group, belongs } = K, BSR = "Black Sun Rising", WTNF = "When True Night Falls";

const E = { ship: "cf-casca-sacrifice", gate: "cf-leo-sacrifice", slab: "cf-merentha-sacrifice", wolf: "cf-dominion-amoril", shop: "cf-bsr-senzei-sacrifice", flask: "cf-senzei", girl: "cf-wtnf-prince-bound", refused: "wtnf-one-thing-of-lasting-value", mountain: "cf-mount-shaitan", river: "cf-cos-lethe-seal", name: "cf-cos-black-ridge-dawn" };
const WHITE = [E.gate, E.girl, E.mountain, E.river];
const NAMES = { [E.gate]: "Leo Case gives himself", [E.slab]: "The Neocount gives his family", [E.wolf]: "Amoril becomes a man again", [E.flask]: "Senzei drinks the Fire" };
const LARGE = 20, MIDDLE = 18.4, FAR = 18.2;
// Where words stand on lit ground: the middle, half the width and half the height, and the volume that brings the words.
const NIGHTBORN = "Nightborn: Coldfire Rising", DUSK = [[134, 138, 128, 120], [222, 906, 92, 38, NIGHTBORN], [678, 918, 108, 24, NIGHTBORN], [1006, 918, 154, 24]];
const EVENTS = {
  [E.ship]: { on: [318, 900], x: 222, y: 884, wrap: 19, size: LARGE },
  [E.gate]: { on: [A.LEO[0], 888], x: A.LEO[0] + 6, y: 908, wrap: 28, size: LARGE },
  [E.slab]: { on: [B.SLAB[0] + 4, 856], x: B.SLAB[0] - 4, y: 908, wrap: 40, size: LARGE },
  [E.wolf]: { on: [B.WOLF[0], 802], x: B.WOLF[0] - 4, y: 820, wrap: 15, size: MIDDLE },
  [E.shop]: { on: [B.SHOP[0], 668], x: B.SHOP[0] + 8, y: 688, wrap: 17, size: MIDDLE },
  [E.flask]: { on: [B.FLASK[0], 626], x: B.FLASK[0] + 6, y: 645, wrap: 14, size: MIDDLE },
  [E.girl]: { on: [L.GIRL[0], 600], x: L.GIRL[0] - 5, y: 616, wrap: 18, size: MIDDLE },
  [E.refused]: { on: [L.LAID[0], 570], x: L.LAID[0] - 7, y: 590, wrap: 15, size: MIDDLE },
  [E.mountain]: { on: [650, 230], x: 586, y: 350, wrap: 24, size: FAR },
  [E.river]: { on: [L.RIVER[0], 408], x: L.RIVER[0] - 4, y: 426, wrap: 28, size: FAR },
  [E.name]: { on: [1276, 412], x: 1276, y: 442, wrap: 24, size: FAR },
};

function scene(sheet) {
  const called = (event) => sheet.tours.filter((t) => t.stops.some((s) => s.event_id === event)).map((t) => t.name);
  const of = (key, ...parts) => belongs(called(E[key]), lean(group(...parts)));
  // The first volume already tells that the ship was lost to a sacrifice, so its fire is there for everybody. The second
  // tells who knelt before it.
  const from = (volume, ...parts) => belongs([volume, ...called(E.ship)], lean(group(...parts)));
  // Light on the ground comes with the volume of its fire. A tour lights only as much of it as leaves the names free.
  const ground = (key, volume, part, ...lit) => group(belongs(volume, lean(group(part))), of(key, ...lit));
  return () => group(lean(N.sky()), N.deepen(-4, N.LEVEL), N.stars(),
    from(BSR, A.glare()), of("mountain", L.crater(), L.clouds()), of("river", L.day()), of("name", L.embers()), lean(N.plain()), N.deepen(N.LEVEL, N.H + 4), ground("ship", BSR, A.redGround(), N.above(A.redGround(), 874)), ground("gate", NIGHTBORN, A.leoGround(), N.above(A.leoGround(), 901)), ground("slab", BSR, B.slabGround(), N.above(B.slabGround(), 901)), of("shop", B.shopGround()), of("flask", B.flaskGround()), of("girl", L.girlGround()), lean(group(N.road(), N.grass(), N.embers())),
    of("mountain", L.shaitan(), L.mountainFlame(), L.hunter()), of("river", L.river(), L.people(), L.patriarch()), of("name", L.deck(), L.asked()),
    from(BSR, A.smoke(), A.column(), A.hull()),
    of("refused", L.laid()), of("girl", L.girlLight(), L.room(), L.girlFlame(), L.girl()), of("flask", B.flask()), of("shop", B.shopLight(), B.jets(), B.shop(), B.burner()),
    of("wolf", B.moonlight(), B.wolf()),
    from(BSR, A.trees()), ground("ship", WTNF, A.clearing(), A.ringLight()), from(WTNF, A.circle()), of("gate", A.leoLight(), A.gate(), A.leoFlame(), A.plaque()), of("slab", B.slabLight(), B.slabFire(), B.slab(), B.children(), B.pair()),
    from(WTNF, A.altar(), A.casca()), of("gate", A.leo()), from(BSR, A.ash()), DUSK.map(([x, y, w, h, volume]) => (volume ? belongs(volume, N.dusk(x, y, w, h)) : N.dusk(x, y, w, h))));
}

function titles(sheet) {
  const x = 134, out = {};
  sheet.name.split(/ (?=Given|the Fire)/).forEach((t, i) => { out[t] = { at: [x, 74 + i * 46], size: 38, kind: "polity" }; });
  // How long the dark bend of the road is. From the Neocount to the shop it is nearly a thousand years, with the wolf between.
  out[sheet.wording.captions.gap] = { at: [1268, 905], size: 17, kind: "plain", wrap: 24 };
  out[sheet.title] = { at: [x, 204], size: 19, kind: "plain" };
  out[sheet.author] = { at: [x, 230], size: 17, kind: "plain" };
  return out;
}

function buildTimeline(outBase, options) {
  const dir = resolveSheetDir(SHEET, outBase), all = loadColdfireGroup(), { sheet } = loadColdfireSheet(SHEET);
  // Marks stand on this line. It rises over the stone at Merentha, so that no mark lies on the children, and climbs the
  // mountain to his feet, so that its stop shows him, all of the flame and the words below, on a phone too.
  const built = timelineSheet(all, sheet, {
    companion: sheet.companion, major: [E.ship, ...WHITE], names: { ...NAMES, [E.refused]: sheet.wording.captions.refused, [E.girl]: sheet.wording.captions.girl }, form: "chronicle",
    picture: { scene: scene(sheet), path: N.COURSE.map((p) => (p[0] === 1000 ? [1000, 856] : p[0] === 690 ? [650, 230] : p)), events: EVENTS, titles: titles(sheet),
      // From the Neocount to the mountain the line runs in the gap between "Tarrant turned down a life" and the words of the mountain,
      // and its own words stand to the left of that gap.
      links: { "lk-bsr-others-then-himself": { via: [[840, 800], [680, 680], [690, 430]] } } },
  });
  const spec = writeTimeline(dir, built, options);
  if (!options?.draft) writeStage(dir, "live");
  return { ...weigh(spec), ...(options?.draft && { shown: built.report.shown }) };
}

module.exports = { buildTimeline };
if (require.main === module) console.log(JSON.stringify(buildTimeline(process.argv[2], { draft: Boolean(process.argv[2]) })));
