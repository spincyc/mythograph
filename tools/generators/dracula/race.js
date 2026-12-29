// The Race for the Sunset: the way to the castle in May and in November, and the evening of 6 November
// under it. Names, notes, tours and citations come from sources/dracula through the cutaway builder.
// The picture is put together in race-scene.js; what only the tours show is in race-tours.js.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { getGroup, resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./race-scene");
const { WAYS } = require("./race-places");
const { BISTRITZA, SERETH } = require("./race-land");

const SHEET = "dracula";
const xy = (points) => points.map(([x, y]) => [x, y]), back = (points) => [...points].reverse();
// The road and the water between two places, without the places themselves.
const LEG = {
  coach: WAYS.coach.slice(1, 2), prund: [[190, 442], [208, 420]], pass: [[310, 398], [380, 388], [470, 376], [560, 366], [700, 340], [850, 334], [930, 312]],
  byRoad: WAYS.byRoad.slice(1, 4), ring: [[904, 384], [886, 412]], gate: WAYS.byRoad.slice(5, 13),
  down: [[872, 470], [820, 468], [720, 470], [600, 476], [490, 514], [420, 566]],
  rail: WAYS.rail.slice(1, -1), carriage: WAYS.carriage.slice(1, 7),
  sereth: back(xy(SERETH).slice(11, 14)), rapids: [[1212, 756]], strasba: [[1128, 716], [1084, 722], [1044, 706]], hollow: [[980, 702], [900, 722], [850, 716]],
};
// No edge of a mountain plane stands quite upright: that looks like a cut through the paper. The corner
// moves in every plane that shares it, so no gap opens. The castle keeps its walls.
function unstack(structures) {
  const planes = structures.filter((t) => { const xs = t.points.map((p) => p[0]); return t.kind === "facet" && t.tint !== "#07080c" && t.points.length >= 14 && Math.max(...xs) - Math.min(...xs) >= 110; }), moved = new Map();
  for (const t of planes) t.points.forEach(([ax, ay], i, all) => {
    const [bx, by] = all[(i + 1) % all.length], h = Math.abs(by - ay), dx = bx - ax;
    // A seam between two parts of one shape runs there and back, and nobody sees it.
    if (all.some(([x, y], j) => x === bx && y === by && all[(j + 1) % all.length][0] === ax && all[(j + 1) % all.length][1] === ay)) return;
    if (h < 20 || Math.abs(dx) > h * 0.08 || moved.has(`${ax} ${ay}`) || moved.has(`${bx} ${by}`)) return;
    moved.set(by > ay ? `${bx} ${by}` : `${ax} ${ay}`, (by > ay ? 1 : -1) * (dx < 0 ? -1 : 1) * h * 0.1);
  });
  for (const t of structures) if (t.kind === "facet") t.points = t.points.map(([x, y]) => (moved.has(`${x} ${y}`) ? [Math.round((x + moved.get(`${x} ${y}`)) * 10) / 10, y] : [x, y]));
}
function generate(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out), titles = {}, places = {};
  const great = (id, at, set, name) => { titles[name] = [...set, 0, 19.6, "plain"]; places[id] = { at, name, tier: "settlement", kind: "illustrated", minZoom: 16 }; }, near = (id, at, name, offset) => { places[id] = { at, ...(name && { name }), ...(offset && { offset }), tier: "settlement", kind: "illustrated", minZoom: 3 }; }, says = (key, source, at, more) => ({ text: say(key), source, at, size: 17, ...more });
  great("castle-dracula", [848, 214], [918, 86], "Castle Dracula");
  great("klausenburgh", [58, 424], [72, 350], "Klausenburgh");
  great("bistritz", [140, 464], [100, 494], "Bistritz");
  great("borgo-prund", [226, 412], [226, 356], "Borgo Prund");
  great("borgo-pass", [1012, 292], [1014, 195], "Borgo Pass");
  great("veresti", [1362, 452], [1334, 418], "Veresti");
  great("fundu", [1276, 770], [1336, 746], "Fundu");
  great("strasba", [1098, 676], [1208, 634], "Strasba");
  great("galatz", [1300, 906], [1346, 860], "Galatz");
  near("borgo-by-road", [1000, 398], "By-road");
  near("holy-circle", [946, 482], "The ring in the snow");
  near("sereth-bistritza", [1236, 726], "Bistritza");
  // The hollow is the ground from the one party of riders to the other, not a spot.
  places["sunset-hollow"] = { thing: [300, 590, 620, 154], side: "above", gap: 14, slide: -0.71, name: "The hollow", tier: "settlement", kind: "illustrated", minZoom: 3 };
  const built = cutawaySheet(group, SHEET, {
    // The name of the sheet stands on the rock, because a phone opens where the name is.
    scene: scene(), cartouche: [614, 912], block: { kind: "open", width: 470, size: 32, small: 15.2 },
    allEstimated: false,
    // The castle and the towns; and the rock of the mountains, whose cut planes are no edge of the ground.
    buildings: [[840, 130, 570, 220], [480, 220, 400, 260], [-170, 320, 590, 570], [880, 360, 220, 350], [280, 760, 740, 220], [560, 20, 290, 250], [20, 330, 260, 140], [980, 640, 60, 40], [1280, 430, 90, 40], [1270, 740, 90, 60], [1270, 850, 130, 90], [1180, 780, 140, 80], [140, 400, 120, 50]],
    places, titles,
    captions: [
      says("west", "first-ride/prund", [440, 366], { size: 19 }), says("crucifix", "ev-crucifix-bistritz", [84, 524], { wrap: 20 }),
      says("castle-doubt", "first-ride/castle", [918, 120], { wrap: 17 }),
      says("caleche", "ev-borgo-caleche", [1014, 245], { wrap: 19 }),
      says("veresti", "the-carriage/veresti", [1248, 476], {}),
      says("east", "the-launch/fundu", [1238, 566], { size: 19, wrap: 24 }),
      says("dawn", "the-riders/dawn", [1208, 662], { wrap: 22 }), says("boat", "the-box/landing", [1080, 757]),
      says("launch", "the-launch/fundu", [1332, 811], { wrap: 13 }), says("riders", "the-riders/galatz", [1094, 902], {}),
      says("south", "the-riders/hollow", [274, 720], { wrap: 20 }), says("north", "the-launch/hollow", [772, 486], { wrap: 20 }),
      says("race", "ev-borgo-sunset", [568, 498]), says("rock", "the-carriage/hollow", [462, 864]), says("wolves", "ev-borgo-sunset", [270, 780]),
    ],
    figures: [],
    tours: {
      "dr-map-last-week/ev-three-prongs": "galatz", "dr-map-last-week/ev-veresti-carriage": "veresti", "dr-map-last-week/ev-fundu-flag": "fundu", "dr-map-last-week/ev-pass-sunrise": "borgo-pass", "dr-map-last-week/ev-rapids": "sereth-bistritza", "dr-map-last-week/ev-ring-in-snow": "holy-circle", "dr-map-last-week/ev-szgany-dawn": "strasba", "dr-map-last-week/ev-chapel-tombs": "castle-dracula", "dr-map-last-week/ev-borgo-sunset": "sunset-hollow",
      "dr-map-first-ride/ev-crucifix-bistritz": "bistritz", "dr-map-first-ride/ev-borgo-caleche": "borgo-pass", "dr-map-first-ride/ev-blue-flames": "borgo-by-road", "dr-map-first-ride/ev-castle-door": "castle-dracula",
    },
    ways: [
      ["galatz", "veresti", [...LEG.rail, [1386, 420], [1376, 366]]], ["borgo-pass", "borgo-by-road", LEG.byRoad], ["borgo-by-road", "castle-dracula", LEG.gate],
      ["veresti", "fundu", back(LEG.rail).slice(0, 7)], ["fundu", "borgo-pass", back(xy(BISTRITZA).slice(2, 20))], ["borgo-pass", "sereth-bistritza", xy(BISTRITZA).slice(1, 18)],
      ["sereth-bistritza", "holy-circle", [...LEG.strasba, ...WAYS.north.slice(0, 1), [1060, 420], [1012, 310], [944, 392]]], ["holy-circle", "strasba", [[930, 520], [980, 640]]], ["strasba", "castle-dracula", [[980, 640], [900, 480], ...LEG.gate, [842, 130]]], ["castle-dracula", "sunset-hollow", [...back(LEG.gate), [872, 470], [850, 560], [700, 600]]],
      ["bistritz", "borgo-pass", [...LEG.prund, [226, 412], ...LEG.pass]],
    ],
    passages: {
      "conn-klausenburgh-bistritz": LEG.coach, "conn-bistritz-prund": LEG.prund, "conn-prund-borgo": LEG.pass, "conn-borgo-byroad": LEG.byRoad, "conn-byroad-castle": LEG.gate, "conn-byroad-ring": LEG.ring, "conn-ring-castle": LEG.gate.slice(1), "conn-ring-hollow": LEG.down,
      "conn-galatz-veresti": LEG.rail, "conn-veresti-borgo": LEG.carriage, "conn-galatz-fundu": LEG.sereth, "conn-fundu-sereth": LEG.rapids, "conn-sereth-strasba": LEG.strasba, "conn-strasba-hollow": LEG.hollow, "conn-rapids-hollow": [[1126, 714], [1098, 684], [1092, 640], ...WAYS.north.slice(0, 4), [880, 620]], "conn-fundu-strasba": [[1206, 790], [1150, 770], [1080, 756], [1034, 734]],
    },
    tints: { "dr-map-last-week": "#ffd98a", "dr-map-first-ride": "#ffe2a8" },
  });
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  // The builder keeps the name of a sheet off the marks in the corners. This one stands in the middle,
  // and can go down to where the rock is dark and even.
  for (const [text, y] of [["The Race for the Sunset", 895], ["Dracula", 916], ["Bram Stoker", 935]]) Object.assign(built.places.titles[text], { at: [built.places.titles[text].at[0], y] }, y > 900 && { size: 16 });
  // The hollow is wide ground, and no hair line need lead from it to its marker.
  const hair = built.geography.structures.findLastIndex((t) => t.kind === "pen" && !t.tint && t.points.every(([x, y]) => x > 382 && x < 398 && y > 568 && y < 596));
  if (hair < 0) throw new Error(`${SHEET}: the line from the hollow to its marker was not found`);
  built.geography.structures.splice(hair, 1);
  unstack(built.geography.structures);
  // A tour and a route that go the same way share one passage.
  const pair = (p) => [p.from, p.to].sort().join(">");
  built.passages = built.passages.filter((p, i, all) => all.findIndex((q) => pair(q) === pair(p)) === i);
  // The riders come round the front of the wagon along the hoof prints from the south.
  built.passages.push({ from: "Strasba", to: "The hollow", names: ["The riders"], via: WAYS.south, mode: "land" });
  // The sources say how each leg was travelled; the atlas knows only land and water.
  for (const p of built.passages) if (p.mode) p.mode = p.mode === "river" ? "river" : "land";
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { generate, SHEET };

if (require.main === module) console.log(JSON.stringify(generate(process.argv[2]), null, 1).slice(0, 3000));
