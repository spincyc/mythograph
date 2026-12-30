// Canonical standard-3 museum-print architectural cross-section of Wuthering Heights
// ("The House on the Hill Top", wuthering-heights-house, tier: "atlas").
// Strictly reference-only base cutaway (horizon: 960, sOf = 0, tOf = 0, zero cast.js
// figures, zero baked story captions), two canonical toggleable geography.overlays[]
// (defaultOn: false), and four reading tours routed strictly through drawn doorways,
// stairs, attic ladders, skylights, and the oak-bed fir-tree escape.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, weigh, faults } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { sheetWords, tagSheet } = require("../../kit/source");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  sheetTours,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { buildHouseScene } = require("./house-art");

const SHEET = "wuthering-heights-house";

const TINT = {
  "One hearth, four masters": "#a83824",
  "The Earnshaw children": "#a6701c",
  "Strangers for one night": "#2b6488",
  "The oak bed": "#2d7452",
};

// Exact room & threshold stop anchors placed cleanly clear of all room titles.
const STOPS = {
  // Tour 1: One hearth, four masters (all 5 stops inside The House, x=374..826, y=630..818)
  "tour-main-room/ev-06": [522, 764],
  "tour-main-room/ev-40": [726, 706],
  "tour-main-room/ev-23": [726, 774],
  "tour-main-room/ev-30": [424, 772],
  "tour-main-room/ev-38": [788, 766],

  // Tour 2: The Earnshaw children (West Garret -> East Garret -> Stairs -> Back-Kitchen -> East Chimney)
  "tour-stairs-up/ev-07": [586, 366],
  "tour-stairs-up/ev-09": [846, 364],
  "tour-stairs-up/ev-44": [896, 610],
  "tour-stairs-up/ev-12": [1062, 762],
  "tour-stairs-up/ev-47": [1110, 212],

  // Tour 3: Strangers for one night (Master's Bedroom -> Zillah's Room -> Oak Bed Chamber)
  "tour-strangers/ev-18": [736, 560],
  "tour-strangers/ev-30": [1142, 540],
  "tour-strangers/ev-35": [376, 566],

  // Tour 4: The oak bed (Oak Bed window inside -> Down the fir-tree outside -> Oak Bed interior)
  "tour-oak-bed/ev-35": [306, 536],
  "tour-oak-bed/ev-50": [188, 766],
  "tour-oak-bed/ev-37": [346, 578],
};

// Architecturally routed passages between consecutive tour stops: EVERY leg passes through
// drawn doors, stairs, attic ladders, skylights, or the open oak-bed window & fir tree!
const VIA = {
  // Tour 1 (inside The House — open floor corridor, never crossing walls or labels)
  "tour-main-room/ev-06>tour-main-room/ev-40": [[640, 730]],
  "tour-main-room/ev-40>tour-main-room/ev-23": [[728, 742]],
  "tour-main-room/ev-23>tour-main-room/ev-30": [[584, 804]],
  "tour-main-room/ev-30>tour-main-room/ev-38": [[604, 782]],

  // Tour 2 (over the roof from skylight to skylight, down the enclosed stairs, through stair door, up ladder into East Garret)
  "tour-stairs-up/ev-07>tour-stairs-up/ev-09": [[596, 264], [724, 206], [852, 264]],
  "tour-stairs-up/ev-09>tour-stairs-up/ev-44": [[852, 412], [876, 488], [892, 564]],
  "tour-stairs-up/ev-44>tour-stairs-up/ev-12": [[870, 694], [858, 786], [968, 786]],
  "tour-stairs-up/ev-12>tour-stairs-up/ev-47": [[1002, 762], [1002, 594], [1002, 386], [854, 264], [1014, 232]],

  // Tour 3 (strictly through first-floor doorways across the stair landing)
  "tour-strangers/ev-18>tour-strangers/ev-30": [[826, 578], [898, 578], [968, 578]],
  "tour-strangers/ev-30>tour-strangers/ev-35": [[968, 594], [898, 594], [826, 594], [654, 594], [500, 594]],

  // Tour 4 (out the oak-bed west window, down the stunted fir trunk, and back to the open lattice)
  "tour-oak-bed/ev-35>tour-oak-bed/ev-50": [[268, 536], [222, 558], [198, 658]],
  "tour-oak-bed/ev-50>tour-oak-bed/ev-37": [[212, 672], [234, 568], [272, 548]],
};

// Pure reference-only resting room titles (ALL >= 16.2u, ZERO story-event captions, ZERO `of`).
const KEPT_TELL_KEYS = new Set(["stairs-name", "parlour-name"]);

function buildTitles(sheet, byId, say) {
  const out = {};
  const put = (text, x, y, size, kind = "plain", more = {}) => {
    if (out[text]) throw Error(`${SHEET}: duplicate title "${text}"`);
    out[text] = { at: [K.round(x), K.round(y)], size, ...(kind && { kind }), ...more };
  };
  const name = (id, x, y, size, kind = "plain", more = {}) => put(byId.places.get(id).name, x, y, size, kind, more);

  // Archival title plaque (upper-left open sky, x=34..486, y=26..134)
  put(sheet.name, 260, 60, 27, "tier");
  put(`${sheet.title} · ${sheet.author}`, 260, 91, 16.4);
  put(sheet.subtitle, 260, 117, 16.2);

  // Attic storey (unobstructed above attic collar beam y=294!)
  name("wh-twin-garrets", 724, 268, 17.6);

  // First-floor rooms (seated cleanly in upper room headroom above furniture & doors)
  name("wh-oak-bed-closet", 390, 456, 16.4, "plain", { wrap: 16 });
  put(say("parlour-name"), 568, 458, 16.6, "plain", { wrap: 12 });
  name("wh-best-room", 740, 458, 16.6, "plain", { wrap: 14 });
  name("wh-zillahs-chamber", 1068, 458, 16.8);

  // Exterior west trees & garden (open sky above firs)
  name("wh-flowerbed-firs", 136, 408, 16.6, "plain", { wrap: 14 });

  // Ground-floor & yard architectural room nameplates on continuous cut-stone plinth (y=834..912)
  name("wh-yard", 142, 868, 16.6, "plain", { wrap: 14 });
  name("wh-1500-lintel", 316, 868, 16.4, "plain", { wrap: 13 });
  name("wh-the-house", 600, 878, 19.6, "polity");
  put(say("stairs-name"), 897, 878, 17.2);
  name("wh-back-kitchen", 1078, 878, 17.0);
  name("wh-barn-porch", 1296, 878, 17.2);

  return out;
}

// Two canonical toggleable overlays (defaultOn: false) grounded strictly in sources/wuthering-heights/.
function buildOverlays(byId, say) {
  const conf = byId.systems_and_motifs.get("sys-confinement-and-boundaries");
  const zillah = byId.places.get("wh-zillahs-chamber");
  const winMotif = byId.systems_and_motifs.get("motif-weather-windows");

  return [
    {
      id: "house-locked-thresholds",
      label: conf.name,
      note: zillah.note,
      defaultOn: false,
      kind: "barrier",
      color: "#9c3224",
      lines: [
        // Chained outer yard gate & barred carved front door
        { points: [[94, 774], [94, 818]], width: 2.4, opacity: 0.88 },
        { points: [[270, 724], [270, 818]], width: 2.4, opacity: 0.88 },
        // Locked Oak Bed Chamber door & Zillah's Room locked door + fast garret trap
        { points: [[500, 532], [500, 614]], width: 2.4, opacity: 0.88 },
        { points: [[968, 532], [968, 614]], width: 2.4, opacity: 0.88 },
        { points: [[986, 418], [1018, 418]], width: 2.4, opacity: 0.88 },
      ],
      markers: [
        { at: [94, 796], r: 4.6, kind: "barrier" },
        { at: [270, 770], r: 4.6, kind: "barrier" },
        { at: [500, 574], r: 4.6, kind: "barrier" },
        { at: [968, 574], r: 4.6, kind: "barrier" },
        { at: [1002, 418], r: 4.6, kind: "barrier" },
      ],
    },
    {
      id: "house-circulation-windows",
      label: `${winMotif.name} · ${say("stairs-name")}`,
      note: winMotif.textual_mechanics,
      defaultOn: false,
      kind: "route",
      color: "#24667e",
      lines: [
        // Stairwell vertical spine linking House, Upper Lobby & Two Garrets
        { points: [[842, 808], [898, 712], [950, 614], [898, 514], [848, 412]], width: 2.2, smooth: true, opacity: 0.86 },
        // Kitchen ladder vertical shaft through Zillah's Room to East Garret
        { points: [[1002, 814], [1002, 614], [1002, 412]], width: 2.2, dash: [5, 3], opacity: 0.86 },
        // Roof crawl between West and East skylights
        { points: [[596, 264], [724, 206], [852, 264]], width: 2.0, dash: [5, 3], smooth: true, opacity: 0.84 },
        // Oak-bed window & stunted fir vertical escape path
        { points: [[308, 536], [268, 536], [218, 560], [192, 768]], width: 2.2, smooth: true, opacity: 0.88 },
      ],
      markers: [
        { at: [270, 536], r: 4.5, kind: "ring" },
        { at: [726, 706], r: 4.5, kind: "ring" },
        { at: [1178, 534], r: 4.5, kind: "ring" },
        { at: [596, 264], r: 4.2, kind: "diamond" },
        { at: [852, 264], r: 4.2, kind: "diamond" },
      ],
    },
  ];
}

function generate(out) {
  const dir = resolveSheetDir(SHEET, out);
  const source = getGroup();
  const { sheet } = getSheet(SHEET);
  const { say } = sheetWords(source, SHEET);
  const { byId } = source;

  const about = buildSourceIndex(source, sheet.sources);
  const src = buildSourceIndex(source);
  const settlements = {};
  const passages = new Map();

  const routes = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      const event = byId.events.get(stop.event_id);
      const at = STOPS[stop.id];
      if (!at) throw Error(`${SHEET}: ${stop.id} has no anchor`);
      if (settlements[stop.place]) throw Error(`${SHEET}: duplicate stop "${stop.place}"`);
      settlements[stop.place] = { at, minZoom: 16, kind: "illustrated" };
      return {
        id: stop.id,
        place: stop.place,
        label: stop.place,
        locator: stop.locator || event.locator,
        note: stop.note || event.note,
        refs: src.refs(stop.refs || event.refs),
      };
    });
    visits.slice(1).forEach((v, n) => {
      const fromId = tour.stops[n].id;
      const toId = tour.stops[n + 1].id;
      const from = visits[n].place;
      const to = v.place;
      const via = VIA[`${fromId}>${toId}`];
      if (!via) throw Error(`${SHEET}: missing VIA for ${fromId}>${toId}`);
      passages.set(`${from}>${to}`, { from, to, via, mode: "land" });
    });
    return {
      name: tour.name,
      tint: TINT[tour.name],
      major: Boolean(tour.major),
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const art = tidy(lean(buildHouseScene(), { off: 0.25, under: 48 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw Error(`${SHEET}: base cutaway must keep sOf = 0`);
  }

  const titles = buildTitles(sheet, byId, say);
  if (Object.values(titles).some((t) => t.of)) {
    throw Error(`${SHEET}: base cutaway must keep tOf = 0`);
  }

  const regions = {
    [byId.regions.get("reg-heights-house").name]: [240, 120, 970, 796],
  };
  const places = { settlements, titles, regions };
  const overlays = buildOverlays(byId, say);

  const volume = sheet.books?.[0] || {};
  const geography = {
    chart: "elevation",
    horizon: 960,
    brief: sheet.brief,
    note: sheet.note,
    sources: about.list,
    overlays,
    structures: art.structures,
    lines: art.lines,
  };
  const books = [{
    title: volume.title || sheet.title,
    ...(volume.limits && { limits: volume.limits }),
    sources: src.list,
    routes,
  }];
  const legs = [...passages.values()];

  const wrong = faults({
    id: sheet.sheet_id,
    name: sheet.name,
    note: sheet.note,
    sources: about.list,
    geography,
    places,
    passages: legs,
    books,
  });
  if (wrong.length) throw Error(wrong.join("\n"));

  const buildings = [[254, 120, 940, 704], [1220, 610, 152, 212], [28, 22, 464, 116], [24, 830, 1352, 86]];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw Error(bad.join("\n"));

  const map = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.kind && { kind: sheet.kind }),
    tier: sheet.tier || "atlas",
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  // Filter retired story-caption tells in-memory without modifying sources/.
  const activeTells = Object.fromEntries(
    Object.entries(sheet.wording?.tells || {}).filter(([k]) => KEPT_TELL_KEYS.has(k)),
  );
  const tagGroup = {
    ...source,
    sheets: {
      ...source.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: activeTells } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books });

  for (const [file, data] of [
    ["map.json", map],
    ["geography.json", geography],
    ["places.json", places],
    ["passages.json", legs],
    ["book-01.json", books[0]],
  ]) {
    writeCompactJSON(path.join(dir, file), data);
  }
  writeStage(dir, "live");
  return dir;
}

module.exports = { generate, scene: () => tidy(lean(buildHouseScene(), { off: 0.25, under: 48 })) };
if (require.main === module) {
  const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json"));
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`);
}
