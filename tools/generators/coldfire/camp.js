// Canonical standard-3 museum-print architectural & perimeter cutaway of the first
// colony landing camp on Erna (coldfire-camp — "A Ring of Lamps").
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink
// styles with strictly reference-only base architecture (horizon: 960, sOf = 0, tOf = 0,
// zero cast.js figures, zero baked story captions), two canonical toggleable
// geography.overlays[] (defaultOn: false), and both Nightborn reading tours & passages
// routed strictly through the drawn gates and open interior camp walkways.
// All literary places, tours, notes, systems, and citations load strictly from sources/coldfire/.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup } = require("../../kit/source");
const { lean, tidy, weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { drawCampScene } = require("./camp-compound");

const SHEET = "coldfire-camp";

function buildCamp(out) {
  const group = loadSourceGroup("coldfire");
  const sheet = group.sheets[SHEET];
  const dir = resolveSheetDir(SHEET, out);

  // Filter retired story-caption wording.tells in-memory on a shallow tagGroup copy
  // so tagSheet / tellNames bind strictly to the reference titles standing on the plate
  // without modifying sources/coldfire/.
  const tagGroup = {
    ...group,
    sheets: {
      ...group.sheets,
      [SHEET]: {
        ...sheet,
        wording: { ...sheet.wording, tells: {} },
      },
    },
  };

  const nameOf = (pid) => group.byId.places.get(pid).name;
  const place = (at, more = {}) => ({ at, offset: [10, 4], tier: "settlement", major: false, minZoom: 1.75, ...more });
  const titled = (at, more = {}) => ({ at, offset: [10, 4], tier: "settlement", major: false, minZoom: 16, kind: "illustrated", ...more });
  const detail = (at, more = {}) => ({ at, offset: [10, 4], tier: "detail", minZoom: 1.75, ...more });

  // Clean museum-print architectural & perimeter cutaway scene (sOf = 0, tOf = 0)
  const scene = tidy(lean(drawCampScene(), { off: 0.22, under: 42 }));

  const built = cutawaySheet(tagGroup, SHEET, {
    scene,
    horizon: 960,
    cartouche: [700, 78],
    block: { kind: "open", width: 324, small: 16, size: 25.5 },
    allEstimated: false,
    buildings: [
      [80, 240, 286, 186],   // Landing module & stepped rocky escarpment
      [286, 468, 864, 370],  // Palisade compound & interior structures
      [528, 18, 344, 120],   // Top-center museum title plaque
    ],
    places: {
      "colony-camp": titled([704, 666]),
      palisade: detail([434, 804], { minZoom: 16 }),
      "southern-gate": titled([1116, 666]),
      "southern-field": titled([922, 716]),
      "north-field": detail([516, 718], { minZoom: 16 }),
      "northern-gate": detail([308, 666], { minZoom: 16 }),
      "mess-tent": titled([704, 722]),
      "waste-tent": place([502, 594], { offset: [0, 14] }),
      "last-row-of-tents": place([622, 598], { offset: [0, 14] }),
      "leos-pods": titled([938, 642]),
      "clinic-pod": detail([804, 642], { minZoom: 16 }),
      "quarantine-pod": titled([408, 664]),
      "southwest-forest": titled([1268, 770]),
      "northern-woods": detail([124, 556], { minZoom: 16 }),
      "ians-clearing": titled([166, 800]),
      "landing-module": titled([220, 314]),
      "land-round-the-camp": titled([712, 884]),
    },
    titles: {
      // Exterior regional & landmark reference titles (all >= 16.0u, tOf = 0)
      [nameOf("landing-module")]: { at: [346, 304], size: 17.5, kind: "plain" },
      [nameOf("northern-woods")]: { at: [124, 448], size: 17.0, kind: "region", wrap: 12 },
      [nameOf("colony-camp")]: { at: [712, 412], size: 21.5, kind: "tier" },
      [nameOf("northern-gate")]: { at: [222, 662], size: 16.5, kind: "plain", wrap: 12 },
      [nameOf("southern-gate")]: { at: [1204, 644], size: 16.5, kind: "plain", wrap: 12 },
      [nameOf("palisade")]: { at: [434, 836], size: 16.5, kind: "plain" },
      [nameOf("ians-clearing")]: { at: [166, 868], size: 16.5, kind: "plain" },
      [nameOf("southwest-forest")]: { at: [1268, 862], size: 16.5, kind: "plain", wrap: 16 },
      [nameOf("land-round-the-camp")]: { at: [712, 884], size: 17.0, kind: "region" },

      // Focal camp interior architectural reference titles (strictly clear of domes, roofs & routes!)
      [nameOf("quarantine-pod")]: { at: [406, 704], size: 16.0, kind: "plain", wrap: 12 },
      [nameOf("north-field")]: { at: [516, 762], size: 16.0, kind: "plain" },
      [nameOf("mess-tent")]: { at: [704, 774], size: 16.0, kind: "plain" },
      [nameOf("clinic-pod")]: { at: [804, 560], size: 16.0, kind: "plain" },
      [nameOf("leos-pods")]: { at: [938, 558], size: 16.0, kind: "plain" },
      [nameOf("southern-field")]: { at: [922, 762], size: 16.0, kind: "plain" },
    },
    omit: {},
    captions: [],
    figures: [],
    tours: {
      "deaths/cry": "southern-field",
      "deaths/heart": "southwest-forest",
      "deaths/bones": "waste-tent",
      "deaths/serpents": "quarantine-pod",
      "deaths/son": "leos-pods",
      "deaths/beast": "mess-tent",
      "deaths/cold": "leos-pods",
      "deaths/blood": "last-row-of-tents",
      "answer/lands": "colony-camp",
      "answer/dark": "southern-field",
      "answer/named": "leos-pods",
      "answer/signs": "southern-gate",
      "answer/circle": "ians-clearing",
      "answer/ship": "landing-module",
      "answer/sees": "land-round-the-camp",
      "answer/ward": "southern-gate",
      "answer/gate": "southern-field",
      "answer/walks": "southern-gate",
      "answer/hold": "colony-camp",
    },
    // Every way routes cleanly through drawn gates and along the unobstructed Main Avenue (y = 666)
    // or open camp walkways — ZERO palisade wall crossings, ZERO building/dome tangles!
    ways: [
      // Tour 1: "One thing taken each time"
      ["southern-field", "southwest-forest", [[984, 686], [1054, 668], [1116, 666], [1178, 692], [1226, 736]]],
      ["southwest-forest", "waste-tent", [[1214, 748], [1168, 704], [1116, 666], [1024, 666], [856, 666], [688, 666], [556, 662], [516, 628]]],
      ["waste-tent", "quarantine-pod", [[472, 624], [448, 646]]],
      ["quarantine-pod", "leos-pods", [[466, 666], [610, 666], [768, 666], [886, 662]]],
      ["leos-pods", "mess-tent", [[882, 666], [798, 668], [756, 696]]],
      ["leos-pods", "last-row-of-tents", [[878, 662], [750, 658], [704, 626], [666, 608]]],

      // Tour 2: "What they try"
      ["colony-camp", "southern-field", [[790, 668], [862, 692]]],
      ["southern-field", "leos-pods", [[928, 678]]],
      ["leos-pods", "southern-gate", [[1028, 666]]],
      ["southern-gate", "ians-clearing", [[1158, 732], [1096, 822], [948, 864], [580, 864], [308, 842]]],
      ["ians-clearing", "landing-module", [[234, 734], [268, 616], [278, 492], [286, 396]]],
      ["landing-module", "land-round-the-camp", [[298, 396], [286, 524], [266, 666], [286, 774], [380, 856], [546, 882]]],
      ["land-round-the-camp", "southern-gate", [[892, 880], [1068, 826], [1152, 742]]],
      ["southern-gate", "southern-field", [[1040, 676], [980, 696]]],
      ["southern-gate", "colony-camp", [[1008, 666], [856, 666]]],
    ],
    tints: { "camp-deaths": "#7c4896", "camp-answer": "#b8641e" },
  });

  // Set centered museum title plaque typography cleanly >= 16.0u with generous top/bottom padding.
  // "A Ring of Lamps" (25.5u) is the largest title on the plate, so phone resting view centers on
  // x = 700 ([465..935]) framing the full plaque, full "THE COLONISTS' CAMP", camp interior & plain!
  Object.assign(built.places.titles[sheet.name], { at: [700, 56], size: 25.5, kind: "tier" });
  Object.assign(built.places.titles[sheet.title], { at: [700, 96], size: 16.5, kind: "plain" });
  Object.assign(built.places.titles[sheet.author], { at: [700, 118], size: 16.0, kind: "plain" });

  // Attach two canonical, text-evidenced toggleable overlays (defaultOn: false) grounded strictly in sources/coldfire/.
  const wardsSys = group.byId.systems_and_motifs.get("angies-wards-and-symbols");
  const faeSys = group.byId.systems_and_motifs.get("fae-in-the-first-months");
  const ringPts = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2;
    return [Math.round(712 + Math.cos(a) * 410), Math.round(656 + Math.sin(a) * 172)];
  });
  const glowRing = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return [Math.round(712 + Math.cos(a) * 392), Math.round(656 + Math.sin(a) * 154)];
  });

  built.geography.horizon = 960;
  built.geography.overlays = [
    {
      id: "camp-wards",
      label: wardsSys.name,
      note: wardsSys.note,
      defaultOn: false,
      kind: "barrier",
      color: "#b06a20",
      polygons: [
        {
          points: glowRing,
          opacity: 0.13,
          smooth: true,
        },
      ],
      lines: [
        {
          points: ringPts,
          closed: true,
          smooth: true,
          width: 2.2,
          dash: [6, 3],
          opacity: 0.86,
        },
      ],
      markers: [
        { at: [336, 622], r: 5.0, kind: "square" },
        { at: [704, 538], r: 5.0, kind: "square" },
        { at: [1072, 626], r: 5.6, kind: "star" },
        { at: [704, 808], r: 5.0, kind: "square" },
      ],
    },
    {
      id: "fae-currents",
      label: faeSys.name,
      note: faeSys.note,
      defaultOn: false,
      kind: "current",
      color: "#2b6782",
      polygons: [
        {
          points: [
            [364, 646], [472, 548], [696, 534], [954, 558], [1064, 648],
            [992, 756], [712, 782], [456, 752],
          ],
          opacity: 0.11,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[64, 714], [250, 702], [420, 676], [620, 662], [850, 662], [1068, 666], [1268, 692]],
          width: 2.2,
          smooth: true,
        },
        {
          points: [[96, 812], [166, 800], [356, 846], [596, 868], [860, 864], [1124, 824], [1312, 784]],
          width: 2.0,
          smooth: true,
        },
        {
          points: [[160, 466], [350, 488], [566, 514], [790, 524], [1040, 532], [1288, 520]],
          width: 1.9,
          smooth: true,
        },
      ],
      markers: [
        { at: [166, 800], r: 5.0, kind: "ring" },
        { at: [704, 666], r: 5.2, kind: "ring" },
        { at: [1116, 666], r: 5.0, kind: "ring" },
      ],
    },
  ];

  // Enforce strict reference-only architectural invariants (sOf = 0, tOf = 0, horizon = 960)
  if (built.geography.structures.some((s) => s.of) || built.geography.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(built.places.titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep tOf = 0`);
  }

  if (group.sheets[SHEET]?.tier) built.map.tier = group.sheets[SHEET].tier;
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildCamp };

if (require.main === module) {
  const { report, ...size } = buildCamp(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
