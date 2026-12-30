// Canonical standard-3 museum-print optical & structural survey plate for wizard-knight-helm
// ("Through the Old Helm", tier: "structure", chart: "elevation").
// Renders cleanly across Mythograph's shared Folio (Parchment), Blueprint (Relief), and monochrome
// Ink styles with horizon: 960, strictly reference-only base geometry (sOf = 0, tOf = 0, ZERO
// cast.js portraits/scratches, ZERO dark iron ground, ZERO baked warning story captions), 1-to-1
// keyed four-register optical sight-bays, bottom custody plinth (cust-helm), 2 canonical toggleable
// geography.overlays[] (defaultOn: false), and clean open-gutter routing for both tours from
// sources/wizard-knight/.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { outBase, sheetWords, tagSheet, tellNames } = require("../../kit/source");
const {
  loadWKGroup,
  loadWKSheet,
  buildSourceIndex,
  sheetTours,
  resolveSheetDir,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { BAYS, BOXES, drawHelmScene } = require("./helm-scene");

const SHEET = "wizard-knight-helm";

// High-contrast archival tour tints legible in Folio, Blueprint, and Ink.
const TINT = ["#b86814", "#246696"];

// Tour 1 ("What he sees"): stops seated cleanly in the open optical-axis corridor ABOVE each bay
// (y = 186 for Row 1, y = 510 for Row 2) so NO route line or stop badge EVER touches card text!
// Tour 2 ("When the helm is off"): stops seated cleanly in the LOWER corridors (y = 462, y = 786, y = 804).
const STOPS = {
  // Tour 1 (major): What he sees (13 stops cleanly seated in open upper corridors clear of headers!)
  "seen/uri": [BAYS.uri.cx, 194],
  "seen/org": [BAYS.org.cx, 194],
  "seen/gylf": [BAYS.gylf.cx, 194],
  "seen/uns": [BAYS.uns.cx, 194],
  "seen/escan": [BAYS.escan.cx, 194],
  "seen/svon": [BAYS.svon.cx, 194],
  "seen/morcaine": [BAYS.morcaine.cx, 514],
  "seen/lothur": [BAYS.lothur.cx, 514],
  "seen/gaynor": [BAYS.gaynor.cx, 514],
  "seen/ironmouth": [BAYS.ironmouth.cx, 514],
  "seen/disiri": [BAYS.disiri.cx, 514],
  "seen/valfather": [BAYS.valfather.cx, 514],
  "seen/ben": [BAYS.gerda.cx, 514],

  // Tour 2: When the helm is off (7 stops seated along bottom custody & lower bay corridors!)
  "off/gift": [BOXES.custStages[0].x + BOXES.custStages[0].w / 2, 804],
  "off/baki": [BAYS.uri.cx, 464],
  "off/glad": [BAYS.disiri.cx - 42, 786],
  "off/king": [BAYS.arnthor.cx, 464],
  "off/lothur": [BAYS.lothur.cx, 786],
  "off/scarecrow": [BAYS.disiri.cx + 42, 786],
  "off/river": [BOXES.custStages[3].x + BOXES.custStages[3].w / 2, 804],
};

// Explicit open-gutter passage routing so NO selected tour EVER slices through a bay card or label!
const TOUR_WAYS = {
  // Tour 1 — straight across y = 194, smooth elbow down x = 1185 -> flat corridor y = 474 -> Row 2 at y = 514!
  "seen/uri>seen/org": [[215, 194]],
  "seen/org>seen/gylf": [[409, 194]],
  "seen/gylf>seen/uns": [[603, 194]],
  "seen/uns>seen/escan": [[797, 194]],
  "seen/escan>seen/svon": [[991, 194]],
  "seen/svon>seen/morcaine": [[1185, 206], [1185, 472], [1120, 476], [700, 476], [240, 476], [122, 482]],
  "seen/morcaine>seen/lothur": [[215, 514]],
  "seen/lothur>seen/gaynor": [[409, 514]],
  "seen/gaynor>seen/ironmouth": [[603, 514]],
  "seen/ironmouth>seen/disiri": [[797, 514]],
  "seen/disiri>seen/valfather": [[991, 514]],
  "seen/valfather>seen/ben": [[1185, 514]],

  // Tour 2 — strictly along open alleys (x = 215, x = 991, x = 1185, y = 468, y = 794)!
  "off/gift>off/baki": [[215, 794], [215, 474]],
  "off/baki>off/glad": [[215, 468], [797, 468], [797, 786]],
  "off/glad>off/king": [[991, 786], [991, 468], [1185, 468]],
  "off/king>off/lothur": [[1185, 478], [409, 478], [409, 786]],
  "off/lothur>off/scarecrow": [[603, 794]],
  "off/scarecrow>off/river": [[1088, 794]],
};

// Archival sight-register phrases pulled strictly from sources/wizard-knight/structures.json (helm-* items)
// for each bay's upper optical lens ("Through the Old Helm") and lower pedestal ("To every eye").
const BAY_TEXT = {
  uri: { seen: "Fire and filth", eye: "Uri and Baki", entity: "uri" },
  org: { seen: "A swarm of vermin", eye: "Org", entity: "org" },
  gylf: { seen: "A dog of gold", eye: "Gylf", entity: "gylf" },
  uns: { seen: "Sturdy and straight", eye: "Uns", entity: "uns" },
  escan: { seen: "Knowing and afraid", eye: "Lord Escan", entity: "escan" },
  svon: { seen: "The great golden knight", eye: "Sir Svon", entity: "svon" },
  arnthor: { seen: "Forbids the helm", eye: "King Arnthor", entity: "arnthor" },
  morcaine: { seen: "A serpent below the skirt", eye: "Morcaine", entity: "morcaine" },
  lothur: { seen: "An empty fire", eye: "Lothur", entity: "lothur" },
  gaynor: { seen: "A child", eye: "Queen Gaynor", entity: "gaynor" },
  ironmouth: { seen: "A bold knight", eye: "Ironmouth", entity: "ironmouth" },
  disiri: { seen: "A puppet of mud and leaves", eye: "Queen Disiri", entity: "disiri" },
  valfather: { seen: "A bright shadow", eye: "The Valfather", entity: "valfather" },
  gerda: { seen: "Ben in Berthold’s place", eye: "Bold Berthold", entity: "bold_berthold" },
};

function buildTitles(source, sheet) {
  const titles = {};
  const ids = {};
  const put = (text, at, size, kind = "plain", extra = {}) => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate resting title "${text}"`);
    titles[text] = { at: at.map(K.round), size, kind, ...extra };
  };

  // Top Header: Title Plaque, Old Helm Elevation Label, and 1-to-1 Optical Key Labels (ALL >= 15.6u!)
  const T = BOXES.title;
  put(sheet.name, [T.x + T.w / 2, T.y + 34], 24.5, "tier");
  put(sheet.subtitle, [T.x + T.w / 2, T.y + 72], 15.6, "plain");
  put(`${sheet.title} · ${sheet.author}`, [T.x + T.w / 2, T.y + 94], 15.6, "plain");

  const H = BOXES.helmDiagram;
  put(source.byId.items.get("relic-helm").name, [H.x + H.w / 2, H.y + 101], 17.6, "tier");
  ids[source.byId.items.get("relic-helm").name] = "relic-helm";

  // 1-to-1 Key labels strictly from sources/wizard-knight/, paired beside their 4 optical register emblems
  put("Better than they look", [1002, 62], 15.8, "plain");
  put("Aelf · Vermin · Serpent", [1004, 104], 15.8, "plain");
  put("Overcyns · Grief", [1242, 62], 15.8, "plain");
  put("Forbids it · Cannot explain", [1252, 104], 15.8, "plain");

  // Register headers cleanly above Row 1 routing lane (y = 165 -> 29u clear of y = 194 stops!)
  put("In the light · What he sees", [228, 165], 17.4, "tier");
  put("To every eye", [1262, 165], 17.4, "tier");

  // All 14 Dual-Lens Sight-Bays (zero kind: "warning" captions!)
  for (const [key, b] of Object.entries(BAYS)) {
    const info = BAY_TEXT[key];
    put(info.seen, [b.cx, b.lensY + b.lensH / 2 + 5], 15.6, "plain", { wrap: 15 });
    put(info.eye, [b.cx, b.pedY + b.pedH / 2 + 5], 16.4, "plain", { wrap: 14 });
    if (info.entity) ids[info.eye] = info.entity;
  }

  // Bottom Custody Plinth (grounded strictly in cust-helm & sources/wizard-knight/!)
  put("Borda gave it · Cast in the river", [700, 840], 17.6, "tier");
  const stages = [
    ["Borda gave it · Among the gifts", "borda"],
    ["Thortower · Redhall", "able_art"],
    ["In the ruined inn · Uns", "uns"],
    ["Into the river · The Greenflood", null],
  ];
  BOXES.custStages.forEach((st, i) => {
    const [label, eid] = stages[i];
    put(label, [st.x + st.w / 2, st.y + st.h / 2 + 5], 15.8, "plain");
    if (eid) ids[label] = eid;
  });

  return { titles, ids };
}

// Two canonical toggleable overlays grounded strictly in sources/wizard-knight/ (defaultOn: false).
function buildOverlays(source, sheet) {
  const seenTour = sheet.tours.find((t) => t.id === "wk-helm-seen");
  const offTour = sheet.tours.find((t) => t.id === "wk-helm-off");
  const bayPoly = (b) => [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];

  return [
    {
      id: "better-than-they-look",
      label: "Better than they look",
      note: seenTour.note,
      defaultOn: false,
      kind: "zone",
      color: "#287a58",
      polygons: [
        { points: bayPoly(BAYS.gylf), opacity: 0.14, hatch: "diag" },
        { points: bayPoly(BAYS.uns), opacity: 0.14, hatch: "diag" },
        { points: bayPoly(BAYS.svon), opacity: 0.14, hatch: "diag" },
        { points: bayPoly(BAYS.ironmouth), opacity: 0.14, hatch: "diag" },
      ],
      markers: [
        { at: [BAYS.gylf.cx, BAYS.gylf.slitY], r: 5.0, kind: "diamond" },
        { at: [BAYS.uns.cx, BAYS.uns.slitY], r: 5.0, kind: "diamond" },
        { at: [BAYS.svon.cx, BAYS.svon.slitY], r: 5.0, kind: "diamond" },
        { at: [BAYS.ironmouth.cx, BAYS.ironmouth.slitY], r: 5.0, kind: "diamond" },
      ],
    },
    {
      id: "helm-custody-and-refusals",
      label: offTour.name,
      note: offTour.note,
      defaultOn: false,
      kind: "route",
      color: "#a84426",
      lines: [
        // Custody transfer ribbon across bottom plinth
        {
          points: BOXES.custStages.map((st) => [st.x + st.w / 2, st.y + st.h / 2]),
          width: 2.6,
        },
        // Moments the helm is fled, forbidden, or ordered off (Baki -> Arnthor -> Lothur -> Disiri)
        {
          points: [
            [BAYS.uri.cx, BAYS.uri.slitY],
            [BAYS.arnthor.cx, BAYS.arnthor.slitY],
            [BAYS.lothur.cx, BAYS.lothur.slitY],
            [BAYS.disiri.cx, BAYS.disiri.slitY],
          ],
          width: 2.1,
          dash: [6, 3.5],
          smooth: true,
        },
      ],
      markers: [
        { at: [BAYS.uri.cx, BAYS.uri.slitY], r: 4.8, kind: "cross" },
        { at: [BAYS.arnthor.cx, BAYS.arnthor.slitY], r: 5.0, kind: "cross" },
        { at: [BAYS.lothur.cx, BAYS.lothur.slitY], r: 5.0, kind: "cross" },
        { at: [BAYS.disiri.cx, BAYS.disiri.slitY], r: 4.8, kind: "ring" },
      ],
    },
  ];
}

const between = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 + 6)];

function buildHelm(out) {
  const dir = resolveSheetDir(SHEET, out);
  const source = loadWKGroup();
  const { sheet } = loadWKSheet(SHEET);
  const { byId } = source;

  const src = buildSourceIndex(source);
  const about = buildSourceIndex(source, sheet.sources);
  const settlements = {};
  const passages = new Map();

  const routes = sheetTours(source, SHEET).map((tour, i) => {
    const visits = tour.stops.map((stop) => {
      const it = stop.item_id ? byId.items.get(stop.item_id) : byId.events.get(stop.event_id);
      if (!STOPS[stop.id]) throw new Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at: STOPS[stop.id].map(K.round), minZoom: 16, kind: "illustrated" };
      return {
        id: stop.id,
        place: stop.place,
        label: stop.heading || it.title || it.name,
        locator: it.locator,
        note: stop.note || it.note,
        refs: src.refs(it.refs),
      };
    });
    visits.slice(1).forEach((v, n) => {
      const prev = visits[n];
      const from = prev.place;
      const to = v.place;
      const wayKey = `${prev.id}>${v.id}`;
      const via = TOUR_WAYS[wayKey] || [between(settlements[from].at, settlements[to].at)];
      if (!passages.has(`${to}>${from}`)) {
        passages.set(`${from}>${to}`, { from, to, via, mode: "land" });
      }
    });
    return {
      name: tour.name,
      tint: TINT[i],
      ...(tour.major ? { major: true } : {}),
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const art = tidy(lean(drawHelmScene(), { off: 0.22, under: 42 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference helm plate must keep sOf = 0`);
  }
  const { titles, ids } = buildTitles(source, sheet);
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference helm plate must keep tOf = 0`);
  }

  const geography = {
    chart: "elevation",
    horizon: 960,
    brief: sheet.brief,
    note: sheet.note,
    sources: about.list,
    overlays: buildOverlays(source, sheet),
    structures: art.structures,
    lines: art.lines,
  };

  const volume = sheet.books[0];
  const book = {
    title: volume.title,
    series: volume.series,
    limits: volume.limits,
    sources: src.list,
    routes,
  };

  const places = { settlements, titles, ids };
  const tagGroup = {
    ...source,
    sheets: {
      ...source.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books: [book] });
  Object.assign(places.ids, ids);
  tellNames(tagGroup, SHEET, places, [book]);

  const errs = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages: [...passages.values()],
    books: [book],
  });
  if (errs.length) throw new Error(`${SHEET} faults:\n  - ${errs.join("\n  - ")}`);

  const buildings = [[30, 204, 1340, 236], [30, 528, 1340, 236], [30, 814, 1340, 112]];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw new Error(`${SHEET} misdrawn:\n  - ${bad.join("\n  - ")}`);

  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    tier: sheet.tier || "structure",
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    ...(sheet.companion ? { companion: sheet.companion } : {}),
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  for (const [file, data] of [
    ["map.json", mapDoc],
    ["geography.json", geography],
    ["places.json", places],
    ["passages.json", [...passages.values()]],
    ["book-01.json", book],
  ]) {
    writeCompactJSON(path.join(dir, file), data);
  }
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildHelm };

if (require.main === module) {
  const { bytes, limit } = buildHelm(outBase());
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`);
}
