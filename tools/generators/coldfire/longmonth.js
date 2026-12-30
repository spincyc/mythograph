// Canonical standard-3 museum-print geological & architectural cutaway from Tarrant's
// Hell across Jaggonath, the Serpent Straits, and the Black Ridge to Mount Shaitan
// (coldfire-longmonth — "One Longmonth from Today").
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink
// styles with strictly reference-only base architecture & geology (horizon: 960, sOf = 0,
// tOf = 0, zero cast.js figures, zero baked story captions), two canonical toggleable
// geography.overlays[] (defaultOn: false), and all three Crown of Shadows tours & passages
// (using a clean narrative break passage between Jaggonath and Tarrant's Hell so no route
// line cuts across the sky or inset realm divider!).
// All literary places, tours, notes, systems, and citations load strictly from sources/coldfire/.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup } = require("../../kit/source");
const { lean, tidy, weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { drawLongmonthScene } = require("./longmonth-scene");

const SHEET = "coldfire-longmonth";

function buildLongmonth(out) {
  const group = loadSourceGroup("coldfire");
  const sheet = group.sheets[SHEET];
  const dir = resolveSheetDir(SHEET, out);

  // Filter any wording.tells on a shallow copy so tagSheet / tellNames bind strictly
  // to reference titles on the modernized plate without mutating sources/coldfire/.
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
  const place = (at, more = {}) => ({ at, offset: [10, 4], tier: "settlement", major: false, minZoom: 1.9, ...more });
  const titled = (at, more = {}) => ({ at, offset: [10, 4], tier: "settlement", major: false, minZoom: 16, kind: "illustrated", ...more });
  const detail = (at, more = {}) => ({ at, offset: [10, 4], tier: "detail", minZoom: 16, ...more });

  // Clean museum-print geological & architectural cutaway scene (sOf = 0, tOf = 0)
  const scene = tidy(lean(drawLongmonthScene(), { off: 0.22, under: 42 }));

  const built = cutawaySheet(tagGroup, SHEET, {
    scene,
    horizon: 960,
    cartouche: [580, 91],
    block: { kind: "open", width: 308, small: 16, size: 24 },
    allEstimated: false,
    buildings: [
      [14, 174, 396, 772],   // Tarrant's Hell framed realm cutaway
      [420, 18, 320, 146],   // Museum title plaque
      [414, 540, 212, 404],  // Jaggonath buildings, enclosed shafts, temple cellar & candle vault
      [614, 660, 110, 160],  // Seth harbor & Serpent Straits basin
      [710, 236, 196, 536],  // Black Ridge massif, pass & subterranean shelter cave
      [988, 356, 398, 588],  // Mount Shaitan section, caldera & tucked lava dome
    ],
    places: {
      // Zone 1: Tarrant's Hell
      "tarrants-hell": titled([126, 210]),
      "plain-of-the-women": titled([298, 294]),
      "chasm-in-tarrants-hell": titled([214, 394]),
      "bottom-of-the-chasm": place([136, 818], { offset: [0, -14] }),
      "voices-in-the-chasm": place([296, 750], { offset: [-14, 0] }),
      "candle-in-the-chasm": titled([484, 876]),

      // Zone 2: Jaggonath, Seth & Serpent Straits
      // Townhouse zoom-tier pins placed cleanly in open sky above gables so labels never touch roofs/windows!
      "damiens-lodgings-in-jaggonath": place([448, 616], { offset: [0, -12], minZoom: 2.0 }),
      "det-temple-of-pleasure": titled([499, 616]),
      "cellar-of-the-temple-of-pleasure": titled([522, 760]),
      "det-senzeis-house": place([548, 606], { offset: [0, -12], minZoom: 2.0 }),
      "damiens-second-lodging": place([592, 624], { offset: [0, -12], minZoom: 2.0 }),
      jaggonath: titled([516, 686]),
      seth: titled([626, 694]),
      "serpent-straits": detail([672, 748]),
      "landing-between-hade-and-asmody": place([718, 678], { name: "The landing", offset: [-10, -12], minZoom: 2.0 }),

      // Zone 3: Black Ridge & Shaitan's Valley
      "black-ridge-pass": titled([810, 424]),
      "black-ridge": titled([868, 524]),
      "cave-below-black-ridge-pass": titled([806, 716]),
      "shaitans-valley": titled([950, 720]),
      "canyon-in-shaitans-valley": place([950, 736], { offset: [0, -20] }),

      // Zone 4: Mount Shaitan
      "lava-stream-on-shaitan": titled([1048, 646]),
      "mount-shaitan": titled([1094, 520]),
      "crater-of-shaitan": titled([1232, 408]),
      "lip-of-shaitans-crater": place([1316, 376], { offset: [-8, -22] }),
      "lava-dome-on-shaitan": titled([1308, 674]),
    },
    titles: {
      [nameOf("tarrants-hell")]: { at: [244, 134], size: 21.5, kind: "tier" },
      [nameOf("plain-of-the-women")]: { at: [300, 218], size: 16.5, kind: "plain" },
      [nameOf("chasm-in-tarrants-hell")]: { at: [212, 566], size: 16.8, kind: "plain", wrap: 16 },
      [nameOf("candle-in-the-chasm")]: { at: [498, 922], size: 16.0, kind: "plain" },
      [nameOf("jaggonath")]: { at: [516, 496], size: 21.0, kind: "tier" },
      [nameOf("det-temple-of-pleasure")]: { at: [500, 552], size: 16.5, kind: "plain", wrap: 16 },
      [nameOf("cellar-of-the-temple-of-pleasure")]: { at: [534, 814], size: 16.2, kind: "plain" },
      [nameOf("seth")]: { at: [628, 640], size: 16.4, kind: "plain" },
      [nameOf("serpent-straits")]: { at: [672, 844], size: 16.5, kind: "sea", wrap: 12 },
      [nameOf("black-ridge")]: { at: [810, 224], size: 21.0, kind: "tier" },
      [nameOf("black-ridge-pass")]: { at: [810, 322], size: 16.5, kind: "plain", wrap: 11 },
      [nameOf("cave-below-black-ridge-pass")]: { at: [806, 796], size: 16.5, kind: "plain", wrap: 14 },
      [nameOf("shaitans-valley")]: { at: [950, 646], size: 17.0, kind: "region", wrap: 10 },
      [nameOf("mount-shaitan")]: { at: [1232, 178], size: 22.5, kind: "tier" },
      [nameOf("crater-of-shaitan")]: { at: [1232, 316], size: 17.2, kind: "plain" },
      [nameOf("lava-stream-on-shaitan")]: { at: [1006, 548], size: 16.5, kind: "plain", wrap: 12 },
      [nameOf("lava-dome-on-shaitan")]: { at: [1308, 740], size: 16.0, kind: "plain", wrap: 11 },
    },
    omit: {
      "world-of-the-iezu": "Karril sees the same streets of Jaggonath in another way, so it has no ground of its own here",
    },
    captions: [],
    figures: [],
    tours: {
      "hell/locked": "damiens-lodgings-in-jaggonath",
      "hell/guide": "det-temple-of-pleasure",
      "hell/stairs": "damiens-lodgings-in-jaggonath",
      "hell/burning": "tarrants-hell",
      "hell/women": "plain-of-the-women",
      "hell/dare": "chasm-in-tarrants-hell",
      "hell/crimes": "bottom-of-the-chasm",
      "hell/month": "voices-in-the-chasm",
      "hell/scar": "candle-in-the-chasm",
      "road/wakes": "cellar-of-the-temple-of-pleasure",
      "road/word": "det-temple-of-pleasure",
      "road/book": "det-senzeis-house",
      "road/plan": "damiens-second-lodging",
      "road/north": "jaggonath",
      "road/boat": "seth",
      "road/aground": "landing-between-hade-and-asmody",
      "road/horses": "black-ridge-pass",
      "road/dawn": "black-ridge",
      "mountain/drop": "cave-below-black-ridge-pass",
      "mountain/almea": "shaitans-valley",
      "mountain/air": "canyon-in-shaitans-valley",
      "mountain/eyes": "lava-stream-on-shaitan",
      "mountain/family": "mount-shaitan",
      "mountain/rim": "crater-of-shaitan",
      "mountain/weeps": "lip-of-shaitans-crater",
      "mountain/mother": "crater-of-shaitan",
      "mountain/alive": "lip-of-shaitans-crater",
      "mountain/sunlight": "lava-dome-on-shaitan",
    },
    ways: [
      ["damiens-lodgings-in-jaggonath", "det-temple-of-pleasure", [[474, 614]]],
      // Placeholder validated by cutawaySheet; replaced immediately below with a canonical narrative `break`
      // passage so the cross-panel leap into Tarrant's Hell NEVER shoots a line across sky or divider!
      ["damiens-lodgings-in-jaggonath", "tarrants-hell", [[448, 688]]],
      ["tarrants-hell", "plain-of-the-women", [[218, 250], [268, 274]]],
      ["plain-of-the-women", "chasm-in-tarrants-hell", [[254, 326], [228, 362]]],
      ["chasm-in-tarrants-hell", "bottom-of-the-chasm", [[204, 480], [148, 560], [116, 686]]],
      ["bottom-of-the-chasm", "voices-in-the-chasm", [[218, 824], [272, 792]]],
      ["voices-in-the-chasm", "candle-in-the-chasm", [[326, 826], [358, 868], [418, 870]]],
      ["cellar-of-the-temple-of-pleasure", "det-temple-of-pleasure", [[499, 704]]],
      ["det-temple-of-pleasure", "det-senzeis-house", [[526, 622]]],
      ["det-senzeis-house", "damiens-second-lodging", [[570, 622]]],
      ["damiens-second-lodging", "jaggonath", [[576, 686]]],
      ["jaggonath", "seth", [[574, 688]]],
      ["seth", "landing-between-hade-and-asmody", [[672, 698]]],
      ["landing-between-hade-and-asmody", "black-ridge-pass", [[730, 616], [742, 520], [762, 444], [786, 426]]],
      ["black-ridge-pass", "black-ridge", [[844, 434], [868, 476]]],
      ["cave-below-black-ridge-pass", "shaitans-valley", [[878, 728]]],
      ["shaitans-valley", "canyon-in-shaitans-valley", [[950, 728]]],
      ["canyon-in-shaitans-valley", "lava-stream-on-shaitan", [[996, 734], [1024, 686]]],
      ["lava-stream-on-shaitan", "mount-shaitan", [[1076, 580]]],
      ["mount-shaitan", "crater-of-shaitan", [[1122, 456], [1152, 390], [1196, 404]]],
      ["crater-of-shaitan", "lip-of-shaitans-crater", [[1278, 394]]],
      ["lip-of-shaitans-crater", "lava-dome-on-shaitan", [[1334, 488], [1338, 586]]],
    ],
    tints: { "month-hell": "#4f7a38", "month-road": "#2f6496", "month-mountain": "#b84424" },
  });

  // Replace the cross-panel leap from Damien's lodgings in Jaggonath into Tarrant's Hell
  // with a clean canonical narrative break passage (grounded verbatim in hell/stairs.label),
  // so no dashed line shoots out of a roof across the sky, panel divider, or plain label!
  const hellFrom = nameOf("damiens-lodgings-in-jaggonath");
  const hellTo = nameOf("tarrants-hell");
  const breakLabel = sheet.tours[0].stops.find((s) => s.id === "hell/stairs").label;
  built.passages = built.passages.map((p) =>
    p.from === hellFrom && p.to === hellTo
      ? { from: hellFrom, to: hellTo, directed: true, break: breakLabel }
      : p,
  );

  // Set museum title plaque typography with comfortable top/bottom padding inside y = 22..160.
  // "One Longmonth from Today" (24.0u) is the largest title on the plate, so phone resting view
  // centers cleanly on the plaque + Jaggonath + Serpent Straits + Black Ridge!
  Object.assign(built.places.titles[sheet.name], { at: [580, 68], size: 24.0, kind: "tier", wrap: 15 });
  Object.assign(built.places.titles[sheet.title], { at: [580, 120], size: 16.5, kind: "plain" });
  Object.assign(built.places.titles[sheet.author], { at: [580, 143], size: 16.0, kind: "plain" });

  // Attach two canonical, text-evidenced toggleable overlays (defaultOn: false) grounded strictly in sources/coldfire/.
  const valleySys = group.byId.systems_and_motifs.get("valley-of-shaitan-rules");
  const shaitanPlace = group.byId.places.get("mount-shaitan");
  const hellSys = group.byId.systems_and_motifs.get("rules-of-tarrants-hell");
  const hellPlace = group.byId.places.get("tarrants-hell");

  built.geography.horizon = 960;
  built.geography.overlays = [
    {
      id: "shaitan-fae-wellspring",
      label: valleySys.name,
      note: shaitanPlace.note,
      defaultOn: false,
      kind: "current",
      color: "#b04824",
      polygons: [
        {
          points: [
            [894, 728], [886, 550], [952, 472], [1090, 346], [1232, 250], [1356, 350],
            [1382, 650], [1318, 718], [1132, 718], [978, 738], [950, 888], [924, 738],
          ],
          opacity: 0.13,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[1232, 916], [1232, 740], [1232, 560], [1232, 408], [1232, 260]],
          width: 2.4,
          smooth: true,
        },
        {
          points: [[1232, 408], [1142, 434], [1062, 502], [972, 592], [898, 632], [882, 480], [866, 310]],
          width: 2.1,
          smooth: true,
        },
        {
          points: [[1218, 650], [1140, 622], [1066, 614], [1014, 718]],
          width: 1.9,
          dash: [6, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [1232, 408], r: 5.4, kind: "diamond" },
        { at: [1066, 614], r: 4.5, kind: "diamond" },
        { at: [950, 738], r: 4.5, kind: "ring" },
        { at: [876, 456], r: 4.8, kind: "cross" },
      ],
    },
    {
      id: "subterranean-passages",
      label: hellSys.name,
      note: hellPlace.note,
      defaultOn: false,
      kind: "zone",
      color: "#2b6782",
      polygons: [
        {
          points: [
            [184, 350], [246, 350], [260, 488], [374, 586], [376, 856],
            [522, 840], [526, 904], [54, 898], [44, 672], [114, 518],
          ],
          opacity: 0.12,
          hatch: "horiz",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[448, 688], [448, 764], [448, 840], [478, 876], [354, 870], [212, 844], [212, 692], [214, 394]],
          width: 2.2,
          dash: [7, 3.5],
          smooth: true,
        },
        {
          points: [[478, 876], [499, 810], [522, 760], [499, 688], [499, 626]],
          width: 2.0,
          dash: [5, 3],
          smooth: true,
        },
        {
          points: [[875, 570], [864, 624], [854, 670], [806, 716]],
          width: 2.1,
          dash: [5, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [214, 394], r: 4.8, kind: "ring" },
        { at: [212, 692], r: 5.0, kind: "ring" },
        { at: [478, 876], r: 4.8, kind: "ring" },
        { at: [522, 760], r: 4.8, kind: "square" },
        { at: [806, 716], r: 4.8, kind: "square" },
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

module.exports = { buildLongmonth };

if (require.main === module) {
  const { report, ...size } = buildLongmonth(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
