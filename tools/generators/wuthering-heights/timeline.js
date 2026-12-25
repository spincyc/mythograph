// Pure visual timeline renderer for wuthering-heights-timeline (timeline:warp).
// Reads 100% of events, eras, tracks, spans, links, calendar seams, frame
// interruptions, tours, custody/epistemic records, and citations strictly from
// sources/wuthering-heights/ via ./common.js. Holds ONLY visual piecewise warp
// geometry, track coordinates/tints, link routing hints, zoom tiers, palette,
// and region framing boxes.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeJSON,
  writeStage,
  sheetTours,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");

const SHEET_ID = "wuthering-heights-timeline";
const { say } = sheetWords(getGroup(), SHEET_ID);

// ── Visual Dual-Axis Warp Geometry ──────────────────────────────────────────
// Reading axis (X): three narrative-frame segments corresponding to Ch. 1–3
// (frame + Testament diary), Ch. 4–30 (Nelly’s chronicle + embedded accounts),
// and Ch. 31–34 (return, intestacy, headstones).
const READING_SCALE = {
  unit: "chapter",
  xLeft: 164,
  xRight: 1368,
  breakGap: 12,
  segments: [
    { id: "read-opening", t0: 0.5, t1: 3.5, weight: 1.28, mode: "linear", breakAfter: true },
    { id: "read-history", t0: 3.5, t1: 35.5, weight: 6.72, mode: "linear", breakAfter: true },
    { id: "read-closing", t0: 35.5, t1: 38.5, weight: 1.66, mode: "linear" },
  ],
};

// Story axis (Y in warp / X in story swimlane): piecewise segments widen the
// dense late-1777, 1778, 1783, spring-1784, and 1800–1802 clusters with ONE
// single // break across the quiet 1784–1797 interval (no duplicated break).
const STORY_SEGMENTS = [
  { id: "st-youth", t0: 1757, t1: 1777.65, weight: 1.78, mode: "linear" },
  { id: "st-1777", t0: 1777.65, t1: 1778.08, weight: 1.45, mode: "linear" },
  { id: "st-1778-80", t0: 1778.08, t1: 1781.0, weight: 1.45, mode: "linear" },
  { id: "st-exile", t0: 1781.0, t1: 1783.0, weight: 0.28, mode: "linear" },
  { id: "st-1783", t0: 1783.0, t1: 1784.0, weight: 1.28, mode: "linear" },
  { id: "st-1784-spring", t0: 1784.0, t1: 1784.3, weight: 2.25, mode: "linear" },
  { id: "st-1784-late", t0: 1784.3, t1: 1785.0, weight: 0.72, mode: "linear", breakAfter: true },
  { id: "st-1797-1800", t0: 1797.0, t1: 1801.0, weight: 1.42, mode: "linear" },
  { id: "st-1801", t0: 1801.0, t1: 1801.82, weight: 1.85, mode: "linear" },
  { id: "st-frame", t0: 1801.82, t1: 1803.1, weight: 1.65, mode: "linear" },
];

const STORY_TICKS = [
  { t: 1757, segment: "st-youth", label: "c. 1757", major: false },
  { t: 1765, segment: "st-youth", label: "1765", major: false },
  { t: 1771, segment: "st-youth", label: "1771", major: false },
  { t: 1777.8, segment: "st-1777", label: "1777 · printed", major: true },
  { t: 1778.45, segment: "st-1778-80", label: "1778 · printed", major: true },
  { t: 1780.0, segment: "st-1778-80", label: "1780", major: false },
  { t: 1783.0, segment: "st-1783", label: "1783", major: false },
  { t: 1784.0, segment: "st-1784-spring", label: "1784", major: true },
  { t: 1797.0, segment: "st-1797-1800", label: "1797", major: false },
  { t: 1800.0, segment: "st-1797-1800", label: "1800", major: false },
  { t: 1801.0, segment: "st-1801", label: "1801 · printed", major: true },
  { t: 1802.0, segment: "st-frame", label: "1802 · printed", major: true },
];

// Five track definitions with mid-tone tints tuned for ≥3.3:1 contrast on both
// parchment (#f6ead0) and relief (#0d1f33) backgrounds.
const TRACK_VISUAL = {
  "lockwood-frame": {
    yTop: 118,
    yBottom: 260,
    weight: 1.0,
    kind: "personal",
    tint: "#4c7fa3",
    sublabel: say("ch-1-3-31-34"),
  },
  "nelly-history": {
    yTop: 268,
    yBottom: 410,
    weight: 1.0,
    kind: "faction",
    tint: "#9e6940",
    sublabel: say("oral-history-ch-4-30"),
  },
  "embedded-letters": {
    yTop: 418,
    yBottom: 560,
    weight: 1.0,
    kind: "realm",
    tint: "#a57828",
    sublabel: say("diary-letter-biased-reports"),
  },
  "earnshaw-heights": {
    yTop: 568,
    yBottom: 710,
    weight: 1.0,
    kind: "world",
    tint: "#707f91",
    sublabel: say("heights-deeds-lineage"),
  },
  "linton-grange": {
    yTop: 718,
    yBottom: 860,
    weight: 1.0,
    kind: "world",
    tint: "#448c64",
    sublabel: say("grange-park-entailment"),
  },
};

const SPAN_KIND_MAP = {
  absence: "exile",
  service: "location",
  childhood: "lifespan",
  frame: "era",
  future: "reign",
};

const EVENT_KIND_MAP = {
  frame: "milestone",
  supernatural: "revelation",
  document: "discovery",
  birth: "birth",
  arrival: "convergence",
  death: "death",
  "turning-point": "divergence",
  conflict: "divergence",
  betrayal: "divergence",
  marriage: "convergence",
  crisis: "divergence",
  mission: "milestone",
  climax: "convergence",
  escape: "divergence",
  transfer: "milestone",
  meeting: "milestone",
};

// Explicit glyph overrides so pure deaths and major turning points wear
// unambiguous marks (mixed-role Isabella/Linton keep turning-point/report icons).
const EVENT_KIND_OVERRIDES = {
  "ev-23": "death",       // Hindley dies; mortgage closes
  "ev-30": "divergence",  // Ambush & forced marriage
};

// Visual curve hints so cross-arcs stay clear of unrelated event dots & labels
const LINK_CURVE = {
  "cl-01": 42,   // diary precedes dream: clear retrograde arc left of dashed rewind
  "cl-02": -225, // ghost echoes 1784 death: high arch well clear of Mar 20, 1784 label
  "cl-03": -38,  // after Earnshaw burial: arches cleanly over 1777
  "cl-04": 52,   // exile fuels return: sweeps clear right so ev-14 sits left & lower than ev-15 (0 preset crossings)
  "cl-05": 24,   // letter predicts flight: bows cleanly under spring 1784
  "cl-06": 76,   // first estate, then second: swings clear right of Linton delivered
  "cl-07": 24,   // entail passes to son: gentle right bow
  "cl-08": -26,  // grave pact precedes end: arches above curve
  "cl-09": 40,   // mocked name redeemed: sweeps gracefully below Ch. 31–34
};

const KEY_LABELS = {
  forward: "Forward narration",
  flashback: "Flashback / rewind",
  retrograde: "Diary looks back",
  divergence: "Turning point",
  discovery: "Document / omen",
  death: "Death",
};

const LINK_KIND_MAP = {
  triggers: "retrograde",
  echo: "foreshadow",
  records: "retrograde",
  causes: "causal",
  foreshadow: "foreshadow",
  parallel: "causal",
  callback: "foreshadow",
};

const CERTAINTY_MAP = {
  canonical: "canonical",
  inferred: "inferred",
  disputed: "disputed",
};

const ERA_REGIONS = {
  "era-earnshaw-youth": [164, 118, 220, 742],
  "era-fracture": [384, 118, 250, 742],
  "era-climax": [634, 118, 300, 742],
  "era-second-gen": [934, 118, 220, 742],
  "era-frame-reckoning": [1154, 118, 214, 742],
};

const ROUTE_TINTS = ["#3d5f78", "#7b5336", "#4b5563", "#a57828"];

function findSegment(segments, t) {
  for (const s of segments) {
    if (t >= s.t0 && t <= s.t1) return s.id;
  }
  return t < segments[0].t0 ? segments[0].id : segments[segments.length - 1].id;
}

function shortEventLabel(name) {
  const s = String(name || "").trim();
  return s.length <= 22 ? s : s.replace(/\s*\([^)]*\)/g, "").slice(0, 22).trim();
}

function buildReadingEraBands(readingScale) {
  const meta = [
    {
      id: "read-opening",
      label: say("ch-1-3-frame-testament"),
      dates: say("events-1-3-1801-1777"),
      t0: 0.5,
      t1: 3.5,
      xLeft: 164,
      xRight: 308,
    },
    {
      id: "read-history",
      label: say("ch-4-30-nellys-history"),
      dates: say("events-4-35-1757-1801"),
      t0: 3.5,
      t1: 35.5,
      xLeft: 330,
      xRight: 1188,
    },
    {
      id: "read-closing",
      label: "Ch. 31–34 · Reckoning",
      dates: say("events-36-38-1802"),
      t0: 35.5,
      t1: 38.5,
      xLeft: 1200,
      xRight: 1368,
    },
  ];
  return meta.map((m) => ({ ...m, segment: m.id, kind: "era" }));
}

function buildAnnotations() {
  return [
    {
      at: [340, 386],
      width: 248,
      kind: "era",
      title: say("1784-1797-quiet-interval"),
      text: say("quiet-interval"),
    },
    {
      at: [792, 606],
      width: 332,
      kind: "note",
      title: say("recorded-spans-1780-1803"),
      text: say("recorded-spans"),
    },
    {
      at: [792, 680],
      width: 332,
      kind: "note",
      title: say("narrators-marks"),
      text: say("narrators"),
    },
    {
      at: [792, 770],
      width: 332,
      kind: "note",
      title: say("cross-arcs-printed-years"),
      text: say("arcs"),
    },
  ];
}

function generate(outBase) {
  const { group, sheet } = getSheet(SHEET_ID);
  const outDir = resolveSheetDir(SHEET_ID, outBase);
  const ch = group.chronology;
  const st = group.structures;

  const geoSrc = buildSourceIndex(group);

  const scopedEras = scopeFilter(ch.eras, sheet.scope.era_ids);
  const scopedTracks = scopeFilter(ch.tracks, sheet.scope.track_ids);
  const scopedSpans = scopeFilter(ch.spans, sheet.scope.span_ids);
  const scopedEvents = scopeFilter(ch.events, sheet.scope.event_ids);
  const scopedLinks = ch.links;
  const scopedSeams = ch.calendar_seams;
  const scopedFrames = ch.frame_interruptions;


  const storyScale = {
    unit: "year",
    breakGap: 14,
    yTop: 118,
    yBottom: 860,
    segments: STORY_SEGMENTS,
  };

  const scale = {
    unit: "year",
    xLeft: 164,
    xRight: 1368,
    breakGap: 14,
    segments: STORY_SEGMENTS,
  };

  const tracks = scopedTracks.map((tr) => {
    const vis = TRACK_VISUAL[tr.id];
    const cleanLabel = String(tr.label || "").replace(/&\s+([A-Z][a-z]+)/g, (_, w) => `& ${w.toLowerCase()}`);
    return {
      id: tr.id,
      label: cleanLabel,
      sublabel: vis.sublabel,
      yTop: vis.yTop,
      yBottom: vis.yBottom,
      kind: vis.kind,
      tint: vis.tint,
    };
  });

  const eras = buildReadingEraBands(READING_SCALE);

  const spans = scopedSpans.map((sp) => {
    const s0 = findSegment(STORY_SEGMENTS, sp.t0);
    const s1 = findSegment(STORY_SEGMENTS, sp.t1);
    return {
      id: sp.id,
      label: sp.label,
      track: sp.track_id,
      t0: sp.t0,
      t1: sp.t1,
      ...(s0 === s1 ? { segment: s0 } : {}),
      kind: SPAN_KIND_MAP[sp.kind] || "era",
      books: [group.manifest.title],
      note: sp.note,
    };
  });

  const events = scopedEvents.map((ev) => {
    const seg = findSegment(STORY_SEGMENTS, ev.t);
    const orderSeg = findSegment(READING_SCALE.segments, ev.reading_order);
    const isPrinted = /\(printed/i.test(ev.calendar_date || "");
    const displayDate = sheet.wording.event_dates[ev.id] || ev.calendar_date || "";
    return {
      id: ev.id,
      name: ev.name,
      shortName: shortEventLabel(ev.name),
      t: ev.t,
      segment: seg,
      order: ev.reading_order,
      orderSegment: orderSeg,
      readingOrder: ev.reading_order,
      date: displayDate,
      era: seg,
      track: ev.track_id,
      kind: EVENT_KIND_OVERRIDES[ev.id] || EVENT_KIND_MAP[ev.kind] || "milestone",
      certainty: isPrinted ? "canonical" : CERTAINTY_MAP[ev.certainty] || "inferred",
      books: [group.manifest.title],
      ...(ev.major ? { major: true } : {}),
      locator: ev.locator,
      note: ev.note,
      refs: geoSrc.refs(ev.refs),
    };
  });

  const links = scopedLinks.map((lk) => ({
    from: lk.from_id,
    to: lk.to_id,
    kind: LINK_KIND_MAP[lk.kind] || "causal",
    certainty: CERTAINTY_MAP[lk.certainty] || "canonical",
    label: lk.label,
    ...(LINK_CURVE[lk.id] !== undefined ? { curve: LINK_CURVE[lk.id] } : {}),
    books: [],
    locator: lk.locator,
    note: lk.note,
    refs: geoSrc.refs(lk.refs),
  }));

  const annotations = buildAnnotations();

  const seamRefs = scopedSeams.flatMap((s) => s.refs || []);
  const frameRefs = scopedFrames.flatMap((f) => f.refs || []);
  const spanRefs = scopedSpans.flatMap((s) => s.refs || []);
  const chronoRefs = [...new Set([...(ch.refs || []), ...seamRefs, ...frameRefs, ...spanRefs])];

  const chronology = {
    basis: ch.calendar_basis,
    uncertainty: say("uncertainty"),
    travel: say("travel"),
    refs: geoSrc.refs(chronoRefs),
  };

  const presets = [
    {
      id: "preset-story-order",
      label: "Story order",
      note: say("unwinds-the-nested-frame-across"),
      projection: "story",
      fitAxes: false,
    },
    {
      id: "preset-reading-order",
      label: "Reading order",
      note: say("flattens-ch-1-34-left"),
      projection: "reading",
      fitAxes: false,
    },
    {
      id: "preset-inheritance-arc",
      label: say("inheritance-arc"),
      note: say("isolates-heights-deeds-grange-entailment"),
      projection: "story",
      trackIds: ["earnshaw-heights", "linton-grange", "embedded-letters"],
      domain: [1783, 1803.2],
      fitAxes: false,
    },
    {
      id: "preset-calendar-seams",
      label: say("calendar-seams"),
      note: say("focuses-on-printed-1777-1778"),
      projection: "curve-2d",
      fitAxes: false,
    },
  ];

  const geography = {
    chart: "timeline",
    archetype: "warp",
    cartouche: [700, 36],
    calendar: sheet.subtitle,
    keyLabels: KEY_LABELS,
    scale,
    warp: {
      mode: "narrative",
      readingScale: READING_SCALE,
      storyScale,
      storyLabel: "Story chronology ↑",
      storyTicks: STORY_TICKS,
    },
    axis: {
      label: say("order-of-narration"),
      ticks: [
        { t: 2, segment: "read-opening", label: "Ch. 1–3", major: false },
        { t: 4, segment: "read-history", label: "Ch. 4", major: false },
        { t: 11, segment: "read-history", label: "Ch. 7", major: false },
        { t: 14, segment: "read-history", label: "Ch. 9", major: true },
        { t: 19, segment: "read-history", label: "Ch. 12", major: false },
        { t: 23, segment: "read-history", label: "Ch. 16", major: true },
        { t: 27, segment: "read-history", label: "Ch. 18", major: false },
        { t: 31, segment: "read-history", label: "Ch. 25–26", major: false },
        { t: 35, segment: "read-history", label: "Ch. 30", major: true },
        { t: 36, segment: "read-closing", label: "Ch. 31", major: false },
        { t: 38, segment: "read-closing", label: "Ch. 32–34", major: true },
      ],
    },
    eras,
    tracks,
    spans,
    events,
    links,
    annotations,
    chronology,
    dynamic: {
      defaultProjection: "curve-2d",
      projections: ["curve-2d", "story", "reading"],
      timeUnit: say("two-clocks"),
      playheadLabel: "Chapter sequence",
      bookOrder: eras.map((e) => e.label),
      presets,
    },
    note: sheet.note,
    sources: geoSrc.list,
  };

  const places = {
    regions: Object.fromEntries(scopedEras.map((era) => [era.label, ERA_REGIONS[era.id]])),
  };

  // Build book-01.json from ALL 4 curated timeline tours strictly via source records
  const bSrc = buildSourceIndex(group);
  const routes = sheetTours(group, SHEET_ID).map((tour, idx) => {
    const visits = tour.stops.map((stop) => ({
      id: stop.id,
      place: stop.place,
      label: stop.label,
      locator: stop.locator,
      note: stop.note,
      refs: bSrc.refs(stop.refs),
    }));
    return {
      name: tour.name,
      major: Boolean(tour.major),
      tint: ROUTE_TINTS[idx % ROUTE_TINTS.length],
      time: tour.time,
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  // Enforce zero duplicate notes across visits and against event notes
  const evNotes = new Set(events.map((e) => e.note));
  const seenIds = new Set();
  const seenNotes = new Set();
  for (const r of routes) {
    for (const v of r.visits) {
      if (seenIds.has(v.id)) throw new Error(`Duplicate visit id: ${v.id}`);
      seenIds.add(v.id);
      if (evNotes.has(v.note)) throw new Error(`Visit duplicates event note: ${v.id}`);
      if (seenNotes.has(v.note)) throw new Error(`Duplicate visit note: ${v.id}`);
      seenNotes.add(v.note);
    }
  }

  const book01 = {
    title: group.manifest.title,
    unit: "book",
    series: say("series"),
    limits: say("limits"),
    sources: bSrc.list,
    routes,
  };

  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: "wuthering-heights",
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places, books: [book01] });
  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  writeJSON(path.join(outDir, "book-01.json"), book01);
  writeStage(outDir, "live");

  return {
    ...weigh(path.join(outDir, "map.json")),
    outDir,
    events: events.length,
    tracks: tracks.length,
    spans: spans.length,
    links: links.length,
    presets: presets.length,
    routes: routes.length,
    visits: seenIds.size,
    sources: geoSrc.list.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const stats = generate(outBase);
  console.log(
    `[${SHEET_ID}] wrote ${stats.outDir} (${stats.events} events, ${stats.tracks} tracks, ${stats.spans} spans, ${stats.links} links, ${stats.presets} presets, ${stats.routes} routes, ${stats.visits} visits, ${stats.sources} geo sources)`,
  );
}

module.exports = { generate };
