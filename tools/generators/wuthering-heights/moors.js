// Canonical standard-3 museum-print topographic & geological cross-section of the
// Yorkshire Moors ("Four Miles of Moor", wuthering-heights-moors, tier: "atlas").
// Strictly reference-only base plate (horizon: 960, sOf = 0, tOf = 0, zero cast.js
// figures, zero baked event captions), true proportional horizontal distance scale
// (200u = 1 mile: 2 mi park : 2 mi moor : 1.5 mi crags), two canonical toggleable
// geography.overlays[] (defaultOn: false), cleanly untangled solo character journeys
// with canonical narrative breaks & directional road-verge routing, and three reading tours.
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
  sheetBooks,
  sheetTours,
  writeCompactJSON,
  writeStage,
  curly,
} = require("./common");
const { ROAD_SPINE, buildMoorsScene } = require("./moors-art");

const SHEET = "wuthering-heights-moors";

// Coordinated archival route colors for solo travellers & reading tours.
const TINT = {
  Heathcliff: "#9e2b25",
  Catherine: "#235c8a",
  Cathy: "#257054",
  Hareton: "#a8641c",
  Nelly: "#6c3f84",
  Lockwood: "#8f3b5c",
  "Four times across the moor": "#266380",
  "The corner by the low wall": "#7a4d2c",
  "The way to the golden rocks": "#9c5e1c",
};

// Place coordinates along the true-scale 200u/mile cross-section.
const SPOTS = {
  "thrushcross-grange": { at: [152, 636], idx: 0 },
  "thrushcross-park": { at: [352, 624], idx: 2 },
  "gimmerton-beck": { at: [594, 642], idx: 5 },
  "gimmerton-kirk": { at: [656, 560], idx: 7 },
  "three-headstones": { at: [716, 566], idx: 8 },
  "gimmerton-village": { at: [626, 434], idx: 10 },
  "blackhorse-marsh": { at: [884, 654], idx: 10 },
  "sand-pillar-guidepost": { at: [788, 482], idx: 10 },
  "limed-stones-road": { at: [854, 418], idx: 12 },
  "the-nab": { at: [908, 344], idx: 14 },
  "wuthering-heights": { at: [952, 286], idx: 16 },
  "penistone-crags": { at: [1192, 240], idx: 20 },
  liverpool: { at: [42, 433], idx: null },
  "london-and-south": { at: [42, 687], idx: null },
};

// Tour stop anchors sitting cleanly beside landmarks along the drawn road/tracks.
const TOUR_STOPS = {
  "tour-crossings/ev-08": { at: [252, 630], idx: 1 },
  "tour-crossings/ev-22": { at: [874, 652], idx: 10 },
  "tour-crossings/ev-35": { at: [864, 408], idx: 12 },
  "tour-crossings/ev-38": { at: [712, 566], idx: 8 },
  "tour-kirkyard/ev-48": { at: [552, 612], idx: 4 },
  "tour-kirkyard/ev-46": { at: [702, 565], idx: 8 },
  "tour-kirkyard/ev-32": { at: [670, 562], idx: 7 },
  "tour-kirkyard/ev-38": { at: [728, 566], idx: 8 },
  "tour-crags-road/ev-25": { at: [1192, 240], idx: 20 },
  "tour-crags-road/ev-27": { at: [932, 314], idx: 15 },
  "tour-crags-road/ev-29": { at: [818, 456], idx: 11 },
  "tour-crags-road/ev-45": { at: [908, 344], idx: 14 },
};

// Rooms project to their house on this moorland elevation.
const HOUSE = (id) => (id.startsWith("wh-") ? "wuthering-heights" : id.startsWith("grange-") ? "thrushcross-grange" : id);

// Canonical character visit arcs (Heathcliff's 8 stops span 1771-1802 with zero back-and-forth stacking!).
const VISITS = {
  heathcliff: [
    "liverpool-foundling",
    "grange-window-spy",
    "three-year-vanish",
    "grange-return",
    "gimmerton-lawyer",
    "grave-opening",
    "lattice-death",
    "burial-corner",
  ],
  "catherine-earnshaw": ["garret-rebel", "crags-wild", "grange-five-weeks", "kitchen-confession", "kirk-wedding", "sickroom-death", "corner-grave"],
  "cathy-linton": ["birth-grange", "crags-trespass", "lintel-taunt", "guidepost-ambush", "prison-garret", "edgar-vigil", "widow-garden", "grange-return"],
  "hareton-earnshaw": ["birth", "moor-meetings", "name-over-door", "grange-future"],
  "nelly-dean": ["foster-childhood", "grange-post", "isabella-check", "fireside-tale", "heights-return"],
  "mr-lockwood": ["grange-lease", "storm-box-bed", "snow-road", "illness-listening", "jan-notice", "london-break", "sept-return", "headstones-close"],
};

// Offset polyline gently along either road verge (+ = south/lower verge, - = north/upper verge)
// so active journey ribbons NEVER obscure the white moor road, lime-daubed stones, bridge, or guide-post!
function spineRoute(idxA, idxB, ptA, ptB, side = 0) {
  if (idxA === null || idxB === null) return [];
  const step = idxA <= idxB ? 1 : -1;
  const raw = [];
  for (let i = idxA; i !== idxB; i += step) raw.push(ROAD_SPINE[i]);
  raw.push(ROAD_SPINE[idxB]);
  const shifted = side && raw.length >= 2 ? K.offset(raw, side * (step > 0 ? 1 : -1)) : raw;
  const pts = shifted
    .filter((p) => K.dist(p, ptA) > 12 && K.dist(p, ptB) > 12)
    .map(([x, y]) => [K.round(x), K.round(y)]);
  if (!pts.length) {
    return [[Math.round((ptA[0] + ptB[0]) / 2), Math.round((ptA[1] + ptB[1]) / 2 + (side || -10))]];
  }
  return pts;
}

// Pure reference-only resting titles (ALL >= 16.2u, ZERO story-event captions, ZERO `of`).
const KEPT_TELL_KEYS = new Set([
  "crags", "beyond", "heights", "north", "east", "south",
  "park", "liverpool", "london", "Wuthering Heights",
]);

function buildTitles(sheet, byId, say) {
  const out = {};
  const put = (text, x, y, size, kind = "plain", more = {}) => {
    if (out[text]) throw Error(`${SHEET}: duplicate title "${text}"`);
    out[text] = { at: [K.round(x), K.round(y)], size, ...(kind && { kind }), ...more };
  };
  const name = (id, x, y, size, kind = "plain", more = {}) => put(byId.places.get(id).name, x, y, size, kind, more);

  // Title plaque (upper-left open sky, x=34..548, y=28..138)
  put(sheet.name, 291, 61, 27, "tier");
  put(`${sheet.title} · ${sheet.author}`, 291, 92, 16.4);
  put(sheet.subtitle, 291, 118, 16.2);

  // Elevated landmarks across the true-scale 200u/mile Pennine cross-section (every title clear of ridges & roofs!)
  name("penistone-crags", 1252, 92, 21, "polity");
  put(say("crags"), 1252, 118, 16.4);

  name("wuthering-heights", 964, 152, 21, "polity");
  put(say("heights"), 964, 178, 16.4);

  // Natural heather brow below Wuthering Heights (0.23 mi below door) — every label cleanly off ridge lines!
  name("the-nab", 848, 314, 17.4);
  name("limed-stones-road", 756, 362, 16.6, "plain", { wrap: 17 });
  name("gimmerton-village", 626, 392, 17.4);

  // Guide-post & carved cardinal letters cleanly clear of every road kerb, white stone & village branch!
  name("sand-pillar-guidepost", 764, 430, 17.2);
  put(say("east"), 726, 456, 16.2);
  put(say("south"), 722, 510, 16.2);
  put(say("north"), 846, 494, 16.2);

  // Gimmerton Kirk & Three Headstones (single clean title — redundant duplicate caption removed!)
  name("gimmerton-kirk", 650, 484, 17.2);
  name("three-headstones", 728, 614, 16.6, "plain", { wrap: 14 });

  // Surface bog & valley stream (both cleanly ON light moorland ground above subsurface strata!)
  name("blackhorse-marsh", 888, 706, 17.0);
  name("gimmerton-beck", 594, 700, 16.6, "plain", { wrap: 14 });

  // Thrushcross Valley & 2-mile Park (cleanly inside pale fell band above ridge line!)
  name("thrushcross-park", 376, 516, 17.8);
  name("thrushcross-grange", 164, 536, 20.0, "polity");

  // Framed off-moor signpost cartouche labels (both seated strictly above geological subsurface strata!)
  put(say("liverpool"), 56, 439, 16.2, "plain", { align: "left" });
  put(say("london"), 56, 693, 16.2, "plain", { align: "left" });

  // True proportional bottom distance datum bar labels (2 mi : 2 mi : 1.5 mi = 400u : 400u : 300u!)
  put(say("park"), 352, 892, 16.4);
  put(`Two miles · ${say("stones")}`, 752, 892, 16.4);
  put(say("beyond"), 1102, 892, 16.4);

  return out;
}

// Two canonical toggleable overlays (defaultOn: false) grounded strictly in sources/wuthering-heights/.
function buildOverlays(byId) {
  const limed = byId.places.get("limed-stones-road");
  const park = byId.places.get("thrushcross-park");
  const kirkyard = byId.places.get("gimmerton-kirkyard");
  const kirk = byId.places.get("gimmerton-kirk");

  return [
    {
      id: "moor-wayfinding-marsh",
      label: limed.name,
      note: limed.note,
      defaultOn: false,
      kind: "route",
      color: "#8c541a",
      polygons: [
        {
          points: [
            [812, 644], [868, 634], [932, 638], [966, 654],
            [954, 676], [892, 680], [830, 672], [806, 656],
          ],
          opacity: 0.16,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: ROAD_SPINE.slice(10, 17),
          width: 2.5,
          smooth: true,
          opacity: 0.88,
        },
        {
          points: ROAD_SPINE.slice(16),
          width: 2.0,
          dash: [6, 3],
          smooth: true,
          opacity: 0.82,
        },
      ],
      markers: [
        { at: [788, 482], r: 4.5, kind: "post" },
        { at: [854, 418], r: 4.5, kind: "beacon" },
        { at: [908, 344], r: 4.2, kind: "peak" },
        { at: [884, 654], r: 4.5, kind: "hazard" },
      ],
    },
    {
      id: "park-wall-kirk-axis",
      label: `${park.name} · ${kirkyard.name}`,
      note: kirk.spatial_clues,
      defaultOn: false,
      kind: "barrier",
      color: "#295e75",
      lines: [
        // Thrushcross Park 2-mile stone estate boundary & Grange-land extent
        {
          points: [[152, 636], [352, 624], [552, 612], [556, 676]],
          width: 2.3,
          opacity: 0.86,
        },
        // Sightline from Thrushcross Grange valley windows up to Gimmerton Kirk & Three Headstones
        {
          points: [[152, 612], [412, 580], [656, 560], [716, 566]],
          width: 2.0,
          dash: [5, 3],
          smooth: true,
          opacity: 0.84,
        },
      ],
      markers: [
        { at: [552, 612], r: 4.5, kind: "barrier" },
        { at: [656, 560], r: 4.5, kind: "ring" },
        { at: [716, 566], r: 4.5, kind: "diamond" },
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
  const nameOf = (id) => byId.places.get(id).name;

  // Canonical verbatim source breaks for Heathcliff's multi-year narrative jumps (zero stacked back-and-forth!)
  const heathcliffNote = byId.itineraries.get("wuthering-heights/heathcliff").note;
  const THREE_YEAR_BREAK = heathcliffNote.slice(heathcliffNote.indexOf("He is gone"));
  const SEVENTEEN_YEARS_BREAK = "Seventeen years later";
  const SPRING_1802_BREAK = "In the spring of 1802";

  // 1. Solo character journeys led by Heathcliff (routes[0]) with directional road-verge routing & canonical breaks
  const [volume] = sheetBooks(source, SHEET);
  const journeys = volume.routes.map((r) => {
    const own = byId.itineraries.get(`wuthering-heights/${r.key}`).visits;
    const legs = VISITS[r.key].map(
      (id) => own.find((v) => v.id.endsWith(`/${id}`)) || (() => { throw Error(`${SHEET}: ${r.key} missing ${id}`); })(),
    );
    const visits = legs.map((v) => {
      const id = HOUSE(v.place_id);
      settlements[nameOf(id)] = { at: SPOTS[id].at, minZoom: 16, kind: "illustrated" };
      return { id: v.id, place: nameOf(id), label: curly(v.label), locator: curly(v.locator), note: curly(v.note), refs: src.refs(v.refs) };
    });
    legs.slice(1).forEach((v, n) => {
      const [a, b] = [HOUSE(legs[n].place_id), HOUSE(v.place_id)];
      const fromName = nameOf(a), toName = nameOf(b);

      // Heathcliff's narrative breaks across 1771-1802 keep his selected route crystal-clear and untangled!
      if (r.key === "heathcliff") {
        const pair = `${a}>${b}`;
        if (pair === "wuthering-heights>thrushcross-grange") {
          passages.set(`hc:${pair}`, { from: fromName, to: toName, directed: true, names: [r.name], break: THREE_YEAR_BREAK });
          return;
        }
        if (pair === "gimmerton-village>three-headstones") {
          passages.set(`hc:${pair}`, { from: fromName, to: toName, directed: true, names: [r.name], break: SEVENTEEN_YEARS_BREAK });
          return;
        }
        if (pair === "three-headstones>wuthering-heights") {
          passages.set(`hc:${pair}`, { from: fromName, to: toName, directed: true, names: [r.name], break: SPRING_1802_BREAK });
          return;
        }
        if (pair === "thrushcross-grange>gimmerton-village") {
          // Clean valley road curve staying beside the park wall & west of Gimmerton Kirk text up to Gimmerton hamlet!
          passages.set(`hc:${pair}`, {
            from: fromName,
            to: toName,
            directed: true,
            names: [r.name],
            mode: "land",
            via: [[252, 620], [420, 610], [546, 600], [574, 548], [584, 480], [608, 444]],
          });
          return;
        }
      }

      const far = [a, b].includes("liverpool") ? "conn-wh-liverpool" : [a, b].includes("london-and-south") && "conn-grange-london";
      if (far) {
        const key = `${fromName}>${toName}`;
        if (!passages.has(key) && !passages.has(`${toName}>${fromName}`)) {
          passages.set(key, { from: fromName, to: toName, break: byId.connections.get(far).break });
        }
        return;
      }

      // Separate uphill (+14u south verge) and downhill (-19u north verge above lime stones) directed legs so
      // opposite passes NEVER stack atop each other or cover the white road, lime stones, or letters!
      const key = `dir:${fromName}>${toName}`;
      if (passages.has(key)) return;
      const uphill = SPOTS[a].idx <= SPOTS[b].idx;
      passages.set(key, {
        from: fromName,
        to: toName,
        directed: true,
        via: spineRoute(SPOTS[a].idx, SPOTS[b].idx, SPOTS[a].at, SPOTS[b].at, uphill ? 14 : -19),
        mode: "land",
      });
    });
    return {
      name: r.name,
      tint: TINT[r.name],
      ...(r.major && { major: true }),
      ...(r.time && { time: r.time }),
      ...(r.aliases?.length && { aliases: r.aliases }),
      note: r.note,
      refs: src.refs(r.refs),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  // 2. Three reading tours routed cleanly along the drawn moor road verges (with canonical breaks)
  const tours = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      const anchor = TOUR_STOPS[stop.id];
      if (!anchor) throw Error(`${SHEET}: ${stop.id} has no anchor`);
      settlements[stop.place] = { at: anchor.at, minZoom: 16, kind: "illustrated" };
      const event = byId.events.get(stop.event_id);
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
      const from = visits[n].place;
      const to = v.place;
      const a = TOUR_STOPS[tour.stops[n].id];
      const b = TOUR_STOPS[tour.stops[n + 1].id];
      const toId = tour.stops[n + 1].event_id;
      const brk = sheet.wording?.breaks?.[toId];
      const uphill = a.idx <= b.idx;
      passages.set(`${from}>${to}`, {
        from,
        to,
        directed: true,
        ...(brk ? { break: brk } : { via: spineRoute(a.idx, b.idx, a.at, b.at, uphill ? 11 : -12), mode: "land" }),
      });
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

  const art = tidy(lean(buildMoorsScene(), { off: 0.25, under: 48 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw Error(`${SHEET}: base cutaway must keep sOf = 0`);
  }

  const titles = buildTitles(sheet, byId, say);
  if (Object.values(titles).some((t) => t.of)) {
    throw Error(`${SHEET}: base cutaway must keep tOf = 0`);
  }

  const regions = {
    [byId.regions.get("reg-thrushcross-valley").name]: [32, 520, 524, 240],
    [byId.regions.get("reg-gimmerton-slope").name]: [560, 380, 340, 360],
    [byId.regions.get("reg-crags-moor").name]: [740, 88, 636, 444],
    [byId.regions.get("reg-distant-roads").name]: [24, 404, 280, 356],
  };
  const places = { settlements, titles, regions };
  const overlays = buildOverlays(byId);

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
    title: volume.title,
    unit: volume.unit,
    series: volume.series,
    limits: volume.limits,
    sources: src.list,
    routes: [...journeys, ...tours],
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

  const buildings = [[30, 24, 522, 118], [30, 840, 1340, 84], [90, 560, 130, 80], [910, 198, 110, 92], [630, 496, 56, 68]];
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

  // Filter retired story-caption tells in-memory on shallow copy without mutating sources/.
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

module.exports = { generate, scene: () => tidy(lean(buildMoorsScene(), { off: 0.25, under: 48 })) };
if (require.main === module) {
  const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json"));
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`);
}
