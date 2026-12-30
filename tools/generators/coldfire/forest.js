// Canonical standard-3 archival museum-print architectural & botanical cutaway for
// coldfire-forest ("Under the Roof of the Forest").
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with horizon: 960, strictly reference-only resting art (sOf = 0, tOf = 0, zero cartoon figures,
// zero baked story captions), two canonical toggleable geography.overlays[] (defaultOn: false),
// directed non-tangling backtracking route lanes, and all 3 volumes of canonical places, reading
// tours, passages, notes, and citations loaded strictly from sources/coldfire/.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./forest-scene");
const { KEEP_X } = require("./forest-keep");

const SHEET = "coldfire-forest";

// Compact a book's sources array to ONLY the citations actually referenced by its routes,
// remapping route and visit refs indices deterministically so zero uncited sources remain.
function compactBookSources(book) {
  const used = [...new Set(
    (book.routes || []).flatMap((r) => [
      ...(r.refs || []),
      ...(r.visits || []).flatMap((v) => v.refs || []),
    ]),
  )].sort((a, b) => a - b);
  const remap = new Map(used.map((oldIdx, newIdx) => [oldIdx, newIdx]));
  book.sources = used.map((i) => book.sources[i]);
  for (const r of book.routes || []) {
    if (Array.isArray(r.refs)) r.refs = r.refs.map((i) => remap.get(i));
    for (const v of r.visits || []) {
      if (Array.isArray(v.refs)) v.refs = v.refs.map((i) => remap.get(i));
    }
  }
}

// Two canonical, text-evidenced toggleable overlays grounded strictly in sources/coldfire/
// (every label & note comes verbatim from sources/coldfire/ and defaults off at rest).
function buildOverlays(group) {
  const forestPlace = group.byId.places.get("forbidden-forest");
  const tunnelPlace = group.byId.places.get("tunnel-under-tarrants-keep");
  const earthFae = group.byId.systems_and_motifs.get("motif-fae-earth");
  const coldfire = group.byId.systems_and_motifs.get("coldfire");

  return [
    {
      id: "forest-fae-currents",
      label: `${earthFae.name} · ${coldfire.name}`,
      note: forestPlace.note,
      defaultOn: false,
      kind: "current",
      color: "#2b6782",
      polygons: [
        // Interwoven canopy roof light-exclusion belt across the Forbidden Forest
        {
          points: [[20, 256], [162, 254], [162, 368], [20, 368]],
          opacity: 0.14,
          hatch: "diag",
        },
        {
          points: [[310, 250], [590, 256], [590, 368], [310, 368]],
          opacity: 0.14,
          hatch: "diag",
        },
        {
          points: [[882, 252], [1380, 266], [1380, 366], [882, 366]],
          opacity: 0.14,
          hatch: "diag",
        },
      ],
      lines: [
        // Subterranean Earth-fae & Coldfire root-veins coursing beneath the western forest toward Hunter's Mountain
        {
          points: [[48, 718], [138, 742], [244, 756], [362, 746], [472, 728], [552, 706]],
          width: 2.3,
          smooth: true,
        },
        {
          points: [[124, 704], [198, 774], [296, 790], [412, 774], [520, 744]],
          width: 1.9,
          dash: [6, 3],
          smooth: true,
        },
        // Eastern root-vein currents flowing inward from the Forbidden Forest beneath Hunter's Keep
        {
          points: [[1342, 722], [1234, 754], [1124, 766], [1024, 748], [948, 724]],
          width: 2.3,
          smooth: true,
        },
        {
          points: [[1268, 706], [1174, 796], [1062, 804], [954, 778]],
          width: 1.9,
          dash: [6, 3],
          smooth: true,
        },
        // Rising fae whorl around the mountain & keep flanks
        {
          points: [[524, 650], [548, 520], [596, 384], [648, 256]],
          width: 1.8,
          smooth: true,
        },
        {
          points: [[956, 650], [928, 520], [880, 384], [824, 256]],
          width: 1.8,
          smooth: true,
        },
      ],
      markers: [
        { at: [346, 750], r: 4.5, kind: "current" },
        { at: [1188, 756], r: 4.5, kind: "current" },
        { at: [KEEP_X, 156], r: 5.0, kind: "barrier" },
      ],
    },
    {
      id: "keep-secret-tunnels",
      label: "The tunnel to Shaitan’s valley",
      note: tunnelPlace.note,
      defaultOn: false,
      kind: "route",
      color: "#7b4c24",
      lines: [
        // Vertical keep spine from Observatory through Audience/Halls down spiral stair into Workroom & Library
        {
          points: [[KEEP_X, 156], [KEEP_X, 384], [753, 458], [753, 580], [753, 736]],
          width: 2.2,
          dash: [6, 3],
        },
        // Subterranean link from Library through Workroom & enclosed stairwell down to Stone Slab vault
        {
          points: [[834, 736], [753, 736], [678, 736], [582, 744], [540, 804], [474, 866]],
          width: 2.3,
          smooth: true,
        },
        // Escape tunnel running west from Chamber of the Stone Slab to Shaitan's Valley
        {
          points: [[474, 866], [412, 888], [306, 894], [184, 896], [42, 898]],
          width: 2.6,
          smooth: true,
        },
      ],
      markers: [
        { at: [KEEP_X, 156], r: 4.4, kind: "square" },
        { at: [678, 736], r: 4.4, kind: "junction" },
        { at: [834, 736], r: 4.4, kind: "junction" },
        { at: [947, 742], r: 4.2, kind: "junction" },
        { at: [474, 866], r: 4.8, kind: "square" },
        { at: [184, 896], r: 4.6, kind: "junction" },
      ],
    },
  ];
}

function buildForest(out) {
  const group = loadSourceGroup("coldfire");
  const dir = resolveSheetDir(SHEET, out);

  // Places boldly titled at rest suppress duplicate 1x pin labels (minZoom: 16, kind: "illustrated");
  // interior keep rooms and margin stops reveal cleanly on zoom (minZoom: 1.7) and on tour focus.
  const pin = (p, name, offset = [10, 4], more = {}) => ({
    at: p,
    offset,
    tier: "settlement",
    major: false,
    minZoom: 1.7,
    ...(name && { name }),
    ...more,
  });
  const titledPin = (p, name, offset = [10, 4], more = {}) =>
    pin(p, name, offset, { minZoom: 16, kind: "illustrated", ...more });
  const detailPin = (p, name, offset = [10, 4], more = {}) => ({
    at: p,
    offset,
    tier: "detail",
    minZoom: 16,
    kind: "landmark",
    ...(name && { name }),
    ...more,
  });

  // Resting architectural & topographic reference titles (ALL >= 16.5u, zero warning/story captions).
  const title = (x, y, size = 16.8, kind = "plain", more = {}) => ({ at: [x, y], size, kind, ...more });

  const built = cutawaySheet(group, SHEET, {
    horizon: 960,
    scene: scene(),
    cartouche: [230, 95],
    block: { kind: "open", width: 350, small: 16.5, size: 22 },
    allEstimated: false,
    // Declare architectural cutaway extents so misdrawn() recognizes walls, chambers & ground cleanly.
    buildings: [
      [12, 180, 1376, 510],
      [480, 540, 570, 260],
      [390, 795, 220, 145],
      [12, 854, 420, 72],
    ],
    places: {
      // Monotonic left-to-right ground-floor progression across Bays 1 -> 2 -> 3 -> 4 -> Keep entry!
      "forest-borderlands": pin([88, 666], "The border", [0, -24]),
      "stream-bed": titledPin([188, 682], "The stream bed"),
      "moonlit-clearing": titledPin([306, 668], "The clearing"),
      "deep-forest": titledPin([438, 668], "The heart of the Forest"),
      // Enters cleanly THROUGH the pointed western doorway arch directly into "The halls" interior!
      "hunters-mountain": titledPin([604, 622], "The Hunter’s mountain"),
      "hunters-keep": titledPin([884, 544], "The Hunter’s keep"),
      "keep-observatory": titledPin([KEEP_X, 154], "The observatory"),
      "keep-halls": pin([654, 588], "The halls", [10, 4]),
      "keep-chapel": pin([835, 594], "The chapel", [10, 4]),
      "keep-audience-chamber": pin([656, 474], "The audience chamber", [10, 4]),
      "keep-guest-room": pin([835, 478], "The guest room", [10, 4]),
      "keep-library": titledPin([834, 736], "The library"),
      "keep-workroom": titledPin([678, 736], "The workroom"),
      "keep-lower-chamber": detailPin([474, 866], "The stone slab"),
      "keep-pit": detailPin([947, 742], "The pit"),
      "tunnel-under-tarrants-keep": detailPin([184, 896], "The tunnel to Shaitan’s valley"),
      "keep-ruins": titledPin([1016, 626], "The ruins of the keep"),
      "trail-of-the-church-army": titledPin([1162, 676], "The trail of the army"),
      "forbidden-forest": titledPin([1294, 664], "The Forbidden Forest"),
      "forest-burning": titledPin([1276, 224], "The burning Forest"),
    },
    titles: {
      "The Forbidden Forest": title(238, 182, 20.0, "tier"),
      // Centered directly above the Observatory & Keep axis (KEEP_X = 736)!
      "The Hunter’s keep": title(KEEP_X, 52, 20.5, "tier"),
      "The observatory": title(902, 134, 16.8, "plain"),
      "The burning Forest": title(1254, 92, 17.6, "tier"),
      // Stream bed in Bay 2 (x=132..248), Clearing in Bay 3 (x=248..368) -> generous clean air on both sides!
      "The stream bed": title(188, 608, 16.6, "plain", { wrap: 11 }),
      "The clearing": title(306, 448, 16.5, "plain"),
      "The heart of the Forest": title(444, 468, 16.6, "plain", { wrap: 13 }),
      "The Hunter’s mountain": title(468, 578, 16.6, "plain", { wrap: 13 }),
      "The ruins of the keep": title(1020, 504, 16.6, "plain", { wrap: 13 }),
      // Directly beside the ground army trail trough between trunks x=1094 and x=1236
      "The trail of the army": title(1164, 622, 16.6, "plain", { wrap: 13 }),
      // All subterranean labels over style-native Prussian-blue Blueprint bedrock (uniform crisp white!)
      "The workroom": title(644, 814, 16.6, "plain"),
      "The library": title(834, 814, 16.6, "plain"),
      "The pit": title(1018, 738, 16.6, "plain"),
      "The stone slab": title(444, 794, 16.6, "plain"),
      "The tunnel to Shaitan’s valley": title(214, 834, 16.6, "plain", { wrap: 18 }),
    },
    omit: {},
    captions: [],
    figures: [],
    tours: {
      "young/enters": "forest-borderlands",
      "young/ring": "stream-bed",
      "young/wolf": "moonlit-clearing",
      "young/storm": "deep-forest",
      "young/vines": "stream-bed",
      "young/goes": "deep-forest",
      "young/stays": "hunters-mountain",
      "keep/white": "hunters-mountain",
      "keep/prophet": "keep-chapel",
      "keep/neocount": "keep-halls",
      "keep/bargain": "keep-audience-chamber",
      "keep/heals": "keep-guest-room",
      "keep/tower": "keep-observatory",
      "keep/slab": "keep-workroom",
      "keep/narilka": "forbidden-forest",
      "rots/reports": "keep-observatory",
      "rots/table": "keep-workroom",
      "rots/remade": "hunters-keep",
      "rots/changed": "trail-of-the-church-army",
      "rots/token": "forbidden-forest",
      "rots/army": "trail-of-the-church-army",
      "rots/pack": "forbidden-forest",
      "rots/wall": "hunters-keep",
      "rots/library": "keep-library",
      "rots/blast": "keep-ruins",
      "rots/burns": "forest-burning",
    },
    ways: [
      ["forest-borderlands", "stream-bed", [[138, 676]]],
      ["stream-bed", "moonlit-clearing", [[248, 676]]],
      ["moonlit-clearing", "deep-forest", [[372, 670]]],
      ["deep-forest", "stream-bed", [[312, 678]]],
      ["deep-forest", "hunters-mountain", [[496, 654], [540, 634], [574, 624]]],
      ["hunters-mountain", "keep-chapel", [[678, 616], [753, 612]]],
      ["keep-chapel", "keep-halls", [[753, 596]]],
      ["keep-halls", "keep-audience-chamber", [[753, 558], [753, 492]]],
      ["keep-audience-chamber", "keep-guest-room", [[753, 476]]],
      ["keep-guest-room", "keep-observatory", [[753, 434], [753, 290], [KEEP_X, 212]]],
      ["keep-observatory", "keep-workroom", [[KEEP_X, 240], [753, 456], [753, 690], [728, 736]]],
      ["keep-workroom", "forbidden-forest", [[753, 672], [932, 646], [1124, 676]]],
      ["keep-workroom", "hunters-keep", [[753, 668], [860, 610]]],
      ["hunters-keep", "trail-of-the-church-army", [[964, 618], [1044, 666]]],
      ["trail-of-the-church-army", "forbidden-forest", [[1196, 672]]],
      ["forbidden-forest", "hunters-keep", [[1154, 672], [1018, 648], [946, 594]]],
      ["hunters-keep", "keep-library", [[856, 618], [753, 668], [790, 736]]],
      ["keep-library", "keep-ruins", [[882, 688], [954, 644]]],
      ["keep-ruins", "forest-burning", [[1116, 536], [1202, 384], [1248, 286]]],
    ],
    tints: {
      "wood-young": "#6e52a8",
      "wood-keep": "#b86e20",
      "wood-rots": "#5d7a36",
    },
  });

  // Replace the intercut Tarrant/Faith perspective jumps in "The Forest finds a master"
  // with canonical narrative `break` passages grounded strictly in sources/coldfire/
  // -> ONE single clean ground-hugging left-to-right walking line (ZERO opposing arrows,
  // ZERO crossings, ZERO mid-air hairpins!), climbing cleanly through the Keep portal into The halls!
  const breakVines = group.byId.events.get("dom-vines-seize-faith").name;
  const breakFaith = group.byId.events.get("cf-dominion-faith").name;
  built.passages = built.passages.flatMap((p) => {
    if (p.from === "The heart of the Forest" && p.to === "The stream bed") {
      return [
        { from: "The heart of the Forest", to: "The stream bed", directed: true, break: breakVines },
        { from: "The stream bed", to: "The heart of the Forest", directed: true, break: breakFaith },
      ];
    }
    if (p.from === "The border" && p.to === "The stream bed") return [{ ...p, directed: true }];
    if (p.from === "The stream bed" && p.to === "The clearing") return [{ ...p, directed: true }];
    if (p.from === "The clearing" && p.to === "The heart of the Forest") return [{ ...p, directed: true }];
    if (p.from === "The heart of the Forest" && p.to === "The Hunter’s mountain") return [{ ...p, directed: true }];
    return [p];
  });

  // Fit museum-print plaque title lines cleanly inside the upper-left 8-corner archival cartouche
  // with every resting text >= 16.5u so Folio (0.94x), Blueprint (0.90x), and Ink read effortlessly.
  Object.assign(built.places.titles["Under the Roof of the Forest"], {
    at: [230, 70],
    size: 22.0,
    kind: "tier",
    wrap: 18,
  });
  Object.assign(built.places.titles["The Coldfire Trilogy"], { at: [230, 118], size: 16.8, kind: "plain" });
  Object.assign(built.places.titles["C. S. Friedman"], { at: [230, 138], size: 16.5, kind: "plain" });

  // Attach canonical toggleable overlays (defaultOn: false) and clean per-book sources.
  built.geography.overlays = buildOverlays(group);
  for (const book of Object.values(built.books)) compactBookSources(book);

  // Verify strict reference-only invariants (sOf = 0, tOf = 0, horizon = 960).
  if (built.geography.horizon !== 960) throw new Error(`${SHEET}: horizon must be 960`);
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

module.exports = { buildForest };

if (require.main === module) {
  const { report, ...size } = buildForest(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
