// Canonical standard-3 museum-print structural elevation of the Mullioned Stone Window
// & Narrative Thresholds ("Let Me In", wuthering-heights-window, tier: "structure").
// Strictly reference-only base plate (horizon: 960, sOf = 0, tOf = 0, zero cast.js
// cartoon hands/faces/children, zero baked story captions), two canonical toggleable
// geography.overlays[] (defaultOn: false), and three reading tours routed strictly
// along the vertical stone mullions and horizontal transoms between framed window bays.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, weigh, faults } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { tagSheet } = require("../../kit/source");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  sheetTours,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { MULLION_L, MULLION_R, buildWindowScene } = require("./window-art");

const SHEET = "wuthering-heights-window";

const TINT = {
  "Heathcliff outside": "#246082",
  "Two Catherines at the window": "#a83824",
  "One lattice, three nights": "#a6701c",
};

// Stop anchors placed cleanly on each architectural window bay's sill/threshold margin
// (never covering bay header titles or the central broken diamond pane!).
const STOPS = {
  // Tour 1: Heathcliff outside
  "tour-heathcliff-outside/ev-08": [132, 232], // Drawing-Room exterior left sill
  "tour-heathcliff-outside/ev-15": [168, 422], // Library porch / court wall
  "tour-heathcliff-outside/ev-39": [384, 232], // Drawing-Room open casement right
  "tour-heathcliff-outside/ev-40": [1018, 232], // The House iron-barred casement
  "tour-heathcliff-outside/ev-35": [846, 268], // Oak Bed upper lattice right
  "tour-heathcliff-outside/ev-37": [846, 656], // Oak Bed lower open sill right

  // Tour 2: Two Catherines at the window
  "tour-catherines-glass/ev-17": [384, 592], // Catherine's Room at the Grange
  "tour-catherines-glass/ev-41": [384, 772], // Nursery Window
  "tour-catherines-glass/ev-28": [258, 232], // Drawing-Room sill center
  "tour-catherines-glass/ev-50": [1018, 412], // Firs & Garden exterior escape
  "tour-catherines-glass/ev-42": [1018, 592], // Back-Kitchen leaded pane
  "tour-catherines-glass/ev-38": [1018, 772], // Open lattice & reading table

  // Tour 3: One lattice, three nights (vertical sequence down the central Oak-Bed light)
  "tour-same-lattice/ev-50": [556, 214], // Upper west lattice beside fir bough
  "tour-same-lattice/ev-35": [556, 394], // Middle lattice beside shattered center pane
  "tour-same-lattice/ev-37": [556, 656], // Lower oak sill beside open swinging casement
};

// Architecturally routed passages strictly along vertical stone mullions (474, 926)
// and the wide bottom stone sill channel (y=816) with tight corner-guard waypoints so
// Catmull-Rom splines NEVER cross any bay header, crown title, or fractured glass pane!
const VIA = {
  // Tour 1: Heathcliff outside
  "tour-heathcliff-outside/ev-08>tour-heathcliff-outside/ev-15": [[66, 246], [66, 266], [66, 408], [84, 424], [148, 424]],
  "tour-heathcliff-outside/ev-15>tour-heathcliff-outside/ev-39": [[186, 424], [438, 424], [446, 404], [446, 266], [430, 244]],
  "tour-heathcliff-outside/ev-39>tour-heathcliff-outside/ev-40": [
    [456, 244], [MULLION_L, 262], [MULLION_L, 796], [492, 816],
    [908, 816], [MULLION_R, 796], [MULLION_R, 262], [956, 242],
  ],
  "tour-heathcliff-outside/ev-40>tour-heathcliff-outside/ev-35": [[954, 252], [MULLION_R, 264], [872, 268]],
  "tour-heathcliff-outside/ev-35>tour-heathcliff-outside/ev-37": [[860, 294], [860, 416], [860, 626]],

  // Tour 2: Two Catherines at the window
  "tour-catherines-glass/ev-17>tour-catherines-glass/ev-41": [[456, 604], [MULLION_L, 622], [MULLION_L, 756], [456, 772]],
  "tour-catherines-glass/ev-41>tour-catherines-glass/ev-28": [[456, 758], [MULLION_L, 738], [MULLION_L, 276], [446, 262], [282, 262]],
  "tour-catherines-glass/ev-28>tour-catherines-glass/ev-50": [
    [280, 262], [454, 262], [MULLION_L, 282], [MULLION_L, 796],
    [492, 816], [908, 816], [MULLION_R, 796], [MULLION_R, 442], [956, 424],
  ],
  "tour-catherines-glass/ev-50>tour-catherines-glass/ev-42": [[956, 426], [MULLION_R, 442], [MULLION_R, 578], [956, 592]],
  "tour-catherines-glass/ev-42>tour-catherines-glass/ev-38": [[956, 606], [MULLION_R, 622], [MULLION_R, 758], [956, 772]],

  // Tour 3: One lattice, three nights (down the inner oak jamb channel x=544)
  "tour-same-lattice/ev-50>tour-same-lattice/ev-35": [[544, 256], [544, 360]],
  "tour-same-lattice/ev-35>tour-same-lattice/ev-37": [[544, 444], [544, 622]],
};

// Pure reference-only architectural room & structural headers (ALL >= 16.2u, ZERO story captions, ZERO `of`).
function buildTitles(sheet, byId) {
  const out = {};
  const put = (text, x, y, size, kind = "plain", more = {}) => {
    if (out[text]) throw Error(`${SHEET}: duplicate title "${text}"`);
    out[text] = { at: [K.round(x), K.round(y)], size, ...(kind && { kind }), ...more };
  };
  const place = (id, x, y, size, kind = "plain", more = {}) => put(byId.places.get(id).name, x, y, size, kind, more);

  // Three crown lintel titles
  place("thrushcross-grange", 258, 65, 19.4, "polity");
  place("wh-oak-bed-closet", 700, 65, 18.6, "polity");
  place("wuthering-heights", 1142, 65, 19.4, "polity");

  // Left Light bay architectural room headers (Thrushcross Grange)
  place("grange-drawing-room", 258, 117, 17.2);
  place("grange-library", 258, 297, 17.2);
  place("grange-recovery-chamber", 258, 477, 16.4);
  place("grange-nursery", 258, 657, 17.0);

  // Center Light oak sill volume label (redundant "WINDOWS" sub-header removed for 3-column header parallelism!)
  put(byId.custody_chains.get("cust-testament-diary").item_name, 700, 764, 16.8);

  // Right Light bay architectural room headers (Wuthering Heights)
  place("wh-the-house", 1142, 117, 17.4);
  place("wh-flowerbed-firs", 1142, 297, 16.8);
  place("wh-back-kitchen", 1142, 477, 17.2);
  place("wh-yard", 1142, 657, 16.8);

  // Centered Archival Museum Title Plaque (y=844..936)
  put(sheet.name, 700, 876, 28.0, "tier");
  put(`${sheet.title} · ${sheet.author}`, 700, 905, 16.4);
  put(sheet.subtitle, 700, 926, 16.2);

  return out;
}

// Two canonical toggleable overlays (defaultOn: false) grounded strictly in sources/wuthering-heights/.
function buildOverlays(byId) {
  const conf = byId.systems_and_motifs.get("sys-confinement-and-boundaries");
  const winMotif = byId.systems_and_motifs.get("motif-weather-windows");
  const diary = byId.custody_chains.get("cust-testament-diary");
  const library = byId.places.get("grange-library");
  const narr = byId.relationships.get("rel-lockwood-nelly-narration");

  return [
    {
      id: "window-boundary-breaches",
      label: conf.name,
      note: winMotif.textual_mechanics,
      defaultOn: false,
      kind: "barrier",
      color: "#9c3224",
      lines: [
        // Barred casement threshold at Wuthering Heights House (Ch. 17) & broken Oak Bed lattice (Ch. 3)
        { points: [[990, 142], [1294, 142], [1294, 240], [990, 240], [990, 142]], width: 2.2, opacity: 0.86 },
        { points: [[524, 270], [876, 270]], width: 2.1, dash: [6, 3], opacity: 0.86 },
        { points: [[524, 518], [876, 518]], width: 2.1, dash: [6, 3], opacity: 0.86 },
      ],
      markers: [
        { at: [700, 394], r: 5.5, kind: "cross" },
        { at: [1142, 191], r: 5.2, kind: "cross" },
        { at: [258, 190], r: 4.8, kind: "barrier" },
        { at: [1142, 366], r: 4.8, kind: "ring" },
      ],
    },
    {
      id: "window-narrative-frames",
      label: `${diary.item_name} · ${library.name}`,
      note: narr.note,
      defaultOn: false,
      kind: "route",
      color: "#24647e",
      lines: [
        // Nested framing link: Oak Bed Testament (Lockwood Ch. 3) -> Grange Library (Nelly Ch. 4–30) -> Open Heights Window (Ch. 32)
        {
          points: [[700, 738], [MULLION_L, 738], [MULLION_L, 356], [398, 356]],
          width: 2.3,
          opacity: 0.88,
        },
        {
          points: [[398, 356], [MULLION_L, 356], [MULLION_L, 804], [MULLION_R, 804], [MULLION_R, 718], [1018, 718]],
          width: 2.2,
          dash: [6, 3],
          opacity: 0.86,
        },
      ],
      markers: [
        { at: [700, 738], r: 4.8, kind: "square" },
        { at: [398, 356], r: 4.8, kind: "diamond" },
        { at: [1018, 718], r: 4.8, kind: "ring" },
      ],
    },
  ];
}

function generate(out) {
  const dir = resolveSheetDir(SHEET, out);
  const source = getGroup();
  const { sheet } = getSheet(SHEET);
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

  const art = tidy(lean(buildWindowScene(), { off: 0.25, under: 48 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw Error(`${SHEET}: base cutaway must keep sOf = 0`);
  }

  const titles = buildTitles(sheet, byId);
  if (Object.values(titles).some((t) => t.of)) {
    throw Error(`${SHEET}: base cutaway must keep tOf = 0`);
  }

  const regions = {
    [byId.places.get("thrushcross-grange").name]: [46, 36, 424, 772],
    [byId.places.get("wh-oak-bed-closet").name]: [478, 36, 444, 772],
    [byId.places.get("wuthering-heights").name]: [930, 36, 424, 772],
  };
  const places = { settlements, titles, regions };
  const overlays = buildOverlays(byId);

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

  const buildings = [[18, 22, 1364, 816], [420, 840, 560, 100]];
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
    tier: sheet.tier || "structure",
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
  const tagGroup = {
    ...source,
    sheets: {
      ...source.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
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

module.exports = { generate, scene: () => tidy(lean(buildWindowScene(), { off: 0.25, under: 48 })) };
if (require.main === module) {
  const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json"));
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`);
}
