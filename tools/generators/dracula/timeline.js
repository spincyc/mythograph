// There and Back: the year of Dracula as one ring of country round one moon.
//
// The way starts at the castle in May and goes with the clock: down the mountain, over the night sea,
// through England, and home over fog and snow to a red evening behind the same castle. Every day of
// it has the same length. Fifty boxes go out in the hold of the Demeter. In London forty-nine of them
// turn pale, and the black one goes home. On the sea nine lights burn along the way, one for each man
// of the crew, and they go out one after the other.
//
// Every word comes from sources/dracula through tools/kit/source.js, and the people come from cast.js.
// timeline-way.js holds the line and the days, timeline-scene.js the order in which things are painted,
// and this file the names and where they stand.
"use strict";

const { weigh, merge, lean } = require("../../kit/write");
const { timelineSheet, writeTimeline } = require("../../kit/sheets/timeline");
const { group, belongs } = require("../../kit/shapes");
const P = require("../../kit/paths");
const { getGroup, getSheet, resolveSheetDir, writeStage } = require("./common");
const Y = require("./timeline-way");
const { scene } = require("./timeline-scene");

const SHEET = "dracula-timeline";
const LARGE = 20, SIZE = 16.5;
const day = (t, x, y, wrap, more = {}) => ({ on: Y.on(t), x, y, wrap, size: SIZE, ...more });
const EVENTS = {
  "ev-munich-depart": day(121.6, 1358, 146, 8),
  "ev-borgo-caleche": day(124.9, 1344, 246, 11),
  "ev-three-sisters": day(135, 1178, 278, 16),
  "ev-three-proposals": day(144, 1284, 346, 30),
  "ev-boxes-arrive-castle": day(168, 1284, 540, 16),
  "ev-shovel-escape": day(181, 1204, 632, 20, { size: LARGE }),
  "ev-demeter-sails": day(187, 1212, 860, 14),
  "ev-tall-man-aboard": day(198, 936, 902, 14),
  "ev-mate-overboard": day(215.97, 622, 904, 14),
  "ev-captain-at-wheel": day(216.8, 520, 904, 14),
  "ev-demeter-wreck": day(219, 430, 904, 12),
  "ev-lucy-cliff": day(223.06, 322, 904, 18),
  "ev-boxes-rail-london": day(229, 218, 904, 13),
  "ev-harker-wedding": day(236, 142, 890, 10),
  "ev-transfusion-1": day(250, 120, 632, 9),
  "ev-transfusion-2": day(253, 178, 632, 9),
  "ev-transfusion-3": day(256, 248, 632, 12),
  "ev-wolf-mrs-westenra": day(260, 324, 632, 11),
  "ev-transfusion-4": day(261, 388, 632, 9),
  "ev-lucy-dies": day(263, 374, 504, 12),
  "ev-piccadilly-sighting": day(265, 482, 585, 11),
  "ev-lucy-walks": day(271.9, 524, 364, 18),
  "ev-lucy-staked": day(272.5, 502, 496, 14),
  "ev-manifold-reunion": day(273, 402, 336, 14),
  "ev-fire-and-blood": day(276, 336, 321, 9),
  "ev-carfax-29": day(274, 98, 470, 30),
  "ev-sweep-49": day(276.4, 100, 328, 24, { size: LARGE }),
  "ev-czarina-escape": day(277, 292, 254, 12),
  "ev-orient-varna": day(285, 398, 234, 14),
  "ev-galatz-bypass": day(301, 706, 200, 14),
  "ev-szgany-dawn": day(308.95, 812, 216, 16),
  "ev-ring-in-snow": day(308.9, 886, 370, 24),
  "ev-borgo-sunset": day(310, 866, 118, 12, { size: LARGE }),
  "ev-closing-note": { on: [908, 338], x: 864, y: 308, wrap: 20, size: SIZE },
};
// A thin line leads from a day to its scene where the two stand apart.
const STEMS = {
  "ev-lucy-walks": [[368, 442], [442, 430], [452, 404], [472, 390]], "ev-lucy-staked": [[355, 441], [452, 496]],
  "ev-manifold-reunion": [[344, 440], [360, 430], [360, 366], [361, 355]],
  "ev-carfax-29": [[323, 436], [298, 450], [276, 471], [172, 480]], "ev-sweep-49": [[277, 414], [262, 370], [238, 362], [182, 361], [160, 344]],
  "ev-czarina-escape": [[273, 401], [261, 352], [261, 312], [274, 289]],
  "ev-borgo-sunset": [[887, 281], [887, 230], [872, 166]],
  "ev-lucy-cliff": [[402, 877], [396, 745], [340, 702], [298, 700]],
};
// Names with words left out.
const NAMES = {
  "ev-munich-depart": "Leaves Munich", "ev-three-sisters": "Three sisters", "ev-shovel-escape": "Shovel blow", "ev-tall-man-aboard": "A stranger aboard", "ev-carfax-29": "Carfax holds 29 boxes", "ev-sweep-49": "49 boxes cleansed", "ev-czarina-escape": "The last box sails", "ev-galatz-bypass": "Ship bypasses Varna",
  "ev-transfusion-1": "Arthur", "ev-transfusion-2": "Seward", "ev-transfusion-3": "Van Helsing", "ev-transfusion-4": "Quincey", "ev-wolf-mrs-westenra": "The wolf", "ev-lucy-dies": "Lucy dies", "ev-lucy-staked": "Lucy staked", "ev-manifold-reunion": "Six unite", "ev-fire-and-blood": "Mina attacked", "ev-closing-note": "Seven years later",
};
// The way goes on for a few steps, to the summer seven years later.
const COURSE = [...Y.COURSE, [926, 290], [926, 306], [908, 338]];

function titles(sheet) {
  const say = sheet.wording.captions, out = {}, put = (text, x, y, size, wrap, more = {}) => { out[text] = { at: [x, y], size, kind: "plain", wrap, ...more }; };
  out[sheet.name] = { at: [424, 90], size: 50, kind: "polity" };
  put(sheet.title, 384, 128, 25, 20); put(sheet.author, 474, 128, 19, 20);
  put(say.out, 1318, 836, 18, 12); put(say.nine, 1068, 912, 18, 14); put(say.blood, 266, 494, 18, 40); put(say.one, 584, 166, 18, 20);
  put(say.piccadilly, 211, 224, 17, 20); put(say["mile-end"], 129, 226, 17, 20); put(say.bermondsey, 55, 226, 17, 20);
  for (const [m, x, y] of [["may", 1300, 184], ["june", 1346, 453], ["july", 1330, 792], ["august", 672, 865], ["september", 104, 690], ["october", 352, 470], ["november", 742, 318]]) out[say[m]] = { at: [x, y], size: 17.4, kind: "tier", wrap: 12 };
  return out;
}

// The mark of a day: a white stone on the way, larger where the name is.
const days = (marks, show) => group(Object.entries(STEMS).map(([id, way]) => show(id, P.pen(way, 1.3, { tint: "#dbe5ee", press: [1, 1] }))), marks.map(({ id, at: [x, y], major }) => show(id, P.facet(P.circle(x, y, major ? 5.6 : 4.4, 10), "#0b111a"), P.facet(P.circle(x, y, major ? 3.8 : 2.8, 10), "#ffffff"))));

// A chart has its own few words for the kinds of eras and of tracks.
const plain = (source) => { const ch = source.chronology; return { ...source, chronology: { ...ch, eras: ch.eras.map((e) => ({ ...e, kind: e.kind === "epilogue" ? "era" : e.kind })), tracks: ch.tracks.map((t) => ({ ...t, kind: "thread" })) } }; };

function generate(outBase, { draft = Boolean(outBase) } = {}) {
  const dir = resolveSheetDir(SHEET, outBase), source = plain(getGroup()), { sheet } = getSheet(SHEET);
  const called = (ids) => [...new Set([ids].flat().flatMap((id) => sheet.tours.filter((t) => t.stops.some((s) => s.event_id === id)).map((t) => t.name)))];
  const show = (ids, ...parts) => { const names = called(ids); return names.length ? belongs(names, ...parts) : group(...parts); };
  const built = timelineSheet(source, sheet, {
    form: "cycle", names: NAMES, major: ["ev-shovel-escape", "ev-sweep-49", "ev-borgo-sunset"],
    tints: { "dr-year-boxes": "#e2b26c", "dr-year-demeter": "#ffc562", "dr-year-lucy": "#e9b7cf", "dr-year-harkers": "#8fd0c4" },
    picture: { scene: (marks) => lean(merge(group(scene(show), days(marks, show)), { crisp: 10, reach: 0.3 }), { off: 0.22 }), path: COURSE, events: EVENTS, titles: titles(sheet) },
  });
  const spec = writeTimeline(dir, built, { draft });
  if (!outBase) writeStage(dir, "live");
  return weigh(spec);
}

module.exports = { generate, SHEET };

if (require.main === module) console.log(JSON.stringify(generate(process.argv[2])));
