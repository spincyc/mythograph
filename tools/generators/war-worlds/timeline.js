// Pure visual timeline renderer for war-worlds-timeline (timeline:braid).
// Reads 100% of events, eras, tracks, spans, links, calendar seams,
// frame interruptions, presets, citations, and 4 timeline tours strictly
// from sources/war-worlds/ via ./common.js. Holds ONLY visual piecewise
// scale geometry, track order/tints/sublabels, link routing, zoom tiers,
// preset view parameters, actor/route palettes, and region camera boxes.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeJSON,
  writeStage,
  curly,
} = require("./common");

const SHEET_ID = "war-worlds-timeline";

// ── Visual Piecewise Scale Geometry (1400 x 960 plate) ──────────────────────
const SCALE_CHROME = {
  unit: "day",
  xLeft: 168,
  xRight: 1368,
  breakGap: 18,
};

// Sub-segments allocate generous horizontal breathing room to dense Days 1-6,
// smoothly space Days 7-18 in Sheen and Days 19-27 aftermath, and draw explicit
// // scale breaks isolating the 1894 prelude and +6-year Epilogue columns.
const SCALE_SEGMENTS = [
  { id: "prelude-epi", t0: -10.8, t1: -9.2, weight: 0.76, mode: "linear" },
  { id: "prelude-1894", t0: -9.2, t1: -7.8, weight: 0.76, mode: "linear", breakAfter: true },
  { id: "prelude-watch", t0: -7.8, t1: 0.5, weight: 1.54, mode: "linear" },
  { id: "surrey-day12", t0: 0.5, t1: 2.15, weight: 2.65, mode: "linear" },
  { id: "surrey-day23", t0: 2.15, t1: 4.0, weight: 1.75, mode: "linear" },
  { id: "exodus-days", t0: 4.0, t1: 7.2, weight: 2.95, mode: "linear" },
  { id: "sheen-days", t0: 7.2, t1: 19.0, weight: 1.95, mode: "linear" },
  { id: "aftermath-climax", t0: 19.0, t1: 21.8, weight: 1.72, mode: "linear" },
  { id: "aftermath-recovery", t0: 21.8, t1: 27.2, weight: 1.12, mode: "linear", breakAfter: true },
  { id: "epilogue-frame", t0: 27.2, t1: 30.4, weight: 1.08, mode: "linear" },
];

// Uniform major ticks aligned to exact era-boundary hairlines (Day 1=0.5, Day 4=4.0, Day 19=19.0).
const AXIS_TICKS = [
  { t: -8.5, segment: "prelude-1894", label: "1894", major: true },
  { t: -6.0, segment: "prelude-watch", label: "Day −10", major: true },
  { t: 0.5, segment: "surrey-day12", label: "Day 1", major: true },
  { t: 2.0, segment: "surrey-day12", label: "Day 2", major: true },
  { t: 3.3, segment: "surrey-day23", label: "Day 3", major: true },
  { t: 4.0, segment: "exodus-days", label: "Day 4", major: true },
  { t: 5.0, segment: "exodus-days", label: "Day 5", major: true },
  { t: 6.65, segment: "exodus-days", label: "Day 6", major: true },
  { t: 13.0, segment: "sheen-days", label: "Day 13", major: true },
  { t: 19.0, segment: "aftermath-climax", label: "Day 19", major: true },
  { t: 21.2, segment: "aftermath-climax", label: "Day 21", major: true },
  { t: 25.5, segment: "aftermath-recovery", label: "Day 25", major: true },
  { t: 29.6, segment: "epilogue-frame", label: "+6 yrs", major: true },
];

// Visual lane order places sheen-captivity immediately beneath narrator-surrey
// so the narrator ribbon visibly braids down into Sheen and back out on Day 19.
const TRACK_ORDER = [
  "martian-advance",
  "narrator-surrey",
  "sheen-captivity",
  "brother-exodus",
];

// Mid-bright cartographic pigments keep strong legibility in both parchment and dark relief.
const TRACK_VISUAL = {
  "martian-advance": { sublabel: "Cylinders #1–#7", ribbonLabel: "Martians", kind: "realm", weight: 1.15, tint: "#cf5b43" },
  "narrator-surrey": { sublabel: "Woking · Thames", ribbonLabel: "Narrator", kind: "realm", weight: 1.60, tint: "#4690a3" },
  "sheen-captivity": { sublabel: "Days 5–19 siege", ribbonLabel: "Sheen", kind: "thread", weight: 0.92, tint: "#c15f6d" },
  "brother-exodus": { sublabel: "London · Foulness", ribbonLabel: "Brother", kind: "thread", weight: 0.85, tint: "#d48236" },
};

const SPAN_KIND_MAP = {
  campaign: "era",
  journey: "voyage",
  captivity: "exile",
  ecology: "era",
  aftermath: "location",
};

const EVENT_KIND_MAP = {
  frame: "milestone",
  astronomy: "discovery",
  observation: "discovery",
  context: "milestone",
  landing: "apocalypse",
  gathering: "milestone",
  emergence: "revelation",
  battle: "death",
  dialogue: "milestone",
  journey: "milestone",
  encounter: "milestone",
  weapon: "death",
  panic: "divergence",
  rescue: "divergence",
  signal: "milestone",
  climax: "death",
  suspense: "milestone",
  escape: "divergence",
  resolution: "revelation",
  epilogue: "discovery",
};

// Per-event visual glyph overrides keeping every rendered glyph inside the 4-item legend
// plus un-ringed minor milestone dots (all 7 cylinders share apocalypse star; zero unkeyed rings).
const EVENT_KIND_OVERRIDE = {
  "ev-cyl3-tripods": "apocalypse",
  "ev-chobham-stampede": "divergence",
  "ev-putney-hill": "discovery",
};

const KEY_LABELS = {
  apocalypse: "Cylinder impact",
  divergence: "Panic / Escape",
  discovery: "Sighting / Reveal",
  death: "Death / Collapse",
};

// Synchrony and echo links use dotted foreshadow arcs (zero un-legendized mid-arc badges).
const LINK_KIND_MAP = {
  cause: "causal",
  synchrony: "foreshadow",
  echo: "foreshadow",
  foreshadow: "foreshadow",
};

const CERTAINTY_MAP = {
  canonical: "canonical",
  stated: "canonical",
  inferred: "inferred",
  relative: "inferred",
  disputed: "disputed",
};

// Curated visual curves and rounded-elbow waypoints keep arcs clear of event labels, italic dates, and span pills.
const LINK_VISUAL = {
  "lnk-1894-cyl1": { via: [[262.5, 254], [442.8, 254]] },
  "lnk-vigil-cyl2": { via: [[335.4, 162], [589.7, 162]] },
  "lnk-ray-chobham": { curve: -24 },
  "lnk-leatherhead-reunion": { curve: 54 },
  "lnk-shepperton-curate": { curve: 26 },
  "lnk-london-sync": { via: [[745, 818], [745, 640], [700, 560]] },
  // Exits straight downward from ev-halliford-smoke (739.7, 229.9) while its label sits above-right,
  // skirts cleanly left and beneath ev-cyl4-bushey's label box, drops through the clear x=783 corridor
  // (outside Walton/Sheen/Barnet boxes), and enters ev-london-alarm (762.1, 843) from above.
  "lnk-smoke-alarm": { via: [[739.7, 250], [686, 250], [686, 306], [783, 306], [783, 756], [762.1, 756]] },
  "lnk-cyl5-watch": { via: [[807.5, 667], [876, 667], [876, 710.2]] },
  "lnk-cyl7-primrose": { via: [[865.9, 230], [1169.4, 230]] },
  "lnk-thunder-sync": { via: [[932, 843], [932, 728], [947.2, 728]] },
  "lnk-curate-stillness": { curve: -18 },
  "lnk-primrose-epilogue": { curve: 36 },
};

// Keep Sheen events strictly single-member so the engine never draws unexplained
// multi-member outer concentric session rings on Track 3.
const SHEEN_JOINT_EVENTS = new Set();

// Map preset IDs from structures.json to visual timeline camera/filter views.
const PRESET_VIEW = {
  "preset-all-routes": {
    projection: "story",
    fitAxes: false,
  },
  "preset-narrator-arc": {
    projection: "story",
    trackIds: ["narrator-surrey", "sheen-captivity"],
    fitAxes: false,
  },
  "preset-brother-exodus": {
    projection: "story",
    trackIds: ["brother-exodus", "martian-advance"],
    domain: [3.0, 7.2],
    fitAxes: true,
  },
  "preset-sheen-interior": {
    projection: "story",
    trackIds: ["sheen-captivity", "martian-advance"],
    domain: [4.8, 19.6],
    fitAxes: true,
  },
};

const ERA_REGION_BOXES = [
  [160, 66, 220, 860],
  [376, 66, 368, 860],
  [740, 66, 384, 860],
  [1120, 66, 256, 860],
];

const ROUTE_TINTS = ["#cf5b43", "#4690a3", "#d48236", "#c15f6d"];

function findSegmentForT(t) {
  for (let i = 0; i < SCALE_SEGMENTS.length; i++) {
    const seg = SCALE_SEGMENTS[i];
    const isLast = i === SCALE_SEGMENTS.length - 1;
    if (t >= seg.t0 && (isLast ? t <= seg.t1 : t < seg.t1)) return seg.id;
  }
  return SCALE_SEGMENTS[SCALE_SEGMENTS.length - 1].id;
}

const COMMON_HEADING_WORDS = new Set(["great", "panic"]);

// Pure typographic sentence-case normalizer for link and tour-stop headings.
function sentenceCaseHeading(text, preserveFirst = true) {
  const tokens = String(text || "").split(/(\s+)/);
  let seenFirst = false;
  return tokens
    .map((tok) => {
      if (/^\s+$/.test(tok)) return tok;
      if (!seenFirst) {
        seenFirst = true;
        if (preserveFirst) return tok;
      }
      return COMMON_HEADING_WORDS.has(tok.toLowerCase()) ? tok.toLowerCase() : tok;
    })
    .join("");
}

function shortEraLabel(label) {
  const s = curly(label);
  return s.length <= 22 ? s : s.slice(0, 20);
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
  const scopedLinks = ch.links || [];

  const trackById = new Map(scopedTracks.map((t) => [t.id, t]));
  const orderedTracks = TRACK_ORDER.map((id) => trackById.get(id)).filter(Boolean);

  const regions = orderedTracks.map((tr) => {
    const vis = TRACK_VISUAL[tr.id];
    return {
      id: tr.id,
      label: curly(tr.label),
      sublabel: vis.sublabel,
      kind: vis.kind,
      weight: vis.weight,
      tint: vis.tint,
    };
  });

  // Six non-broken era columns keep both // scale breaks strictly between headers
  // and align vertical era hairlines exactly with Day 1 (0.5), Day 4 (4.0), and Day 19 (19.0).
  const eraById = new Map(scopedEras.map((e) => [e.id, e]));
  const preludeEra = eraById.get("astronomical-prelude");
  const surreyEra = eraById.get("surrey-outbreak");
  const exodusEra = eraById.get("sheen-and-exodus");
  const aftermathEra = eraById.get("dead-london-aftermath");
  const eras = [
    {
      id: "prelude-1894",
      label: "1894 Prelude",
      shortLabel: "1894",
      dates: "Frame & 1894",
      t0: -10.8,
      t1: -7.8,
      kind: "prologue",
    },
    {
      id: preludeEra.id,
      label: curly(preludeEra.label),
      shortLabel: shortEraLabel(preludeEra.label),
      dates: "Days −10 to −1",
      t0: -7.8,
      t1: 0.5,
      segment: "prelude-watch",
      kind: "era",
    },
    {
      id: surreyEra.id,
      label: curly(surreyEra.label),
      shortLabel: shortEraLabel(surreyEra.label),
      dates: "Days 1–3",
      t0: 0.5,
      t1: 4.0,
      kind: "era",
    },
    {
      id: exodusEra.id,
      label: curly(exodusEra.label),
      shortLabel: shortEraLabel(exodusEra.label),
      dates: "Days 4–18",
      t0: 4.0,
      t1: 19.0,
      kind: "era",
    },
    {
      id: aftermathEra.id,
      label: curly(aftermathEra.label),
      shortLabel: shortEraLabel(aftermathEra.label),
      dates: "Days 19–28",
      t0: 19.0,
      t1: 27.2,
      kind: "epoch",
    },
    {
      id: "epilogue-frame",
      label: "Epilogue",
      shortLabel: "Epilogue",
      dates: "+6 years",
      t0: 27.2,
      t1: 30.4,
      segment: "epilogue-frame",
      kind: "epoch",
    },
  ];

  const volumeTitle = group.manifest.volumes[0].title;
  const mapBooks = (books) =>
    (books || []).map((b) => (typeof b === "number" ? volumeTitle : b)).filter(Boolean);

  const spanById = new Map(scopedSpans.map((sp) => [sp.id, sp]));
  const spans = scopedSpans.map((sp) => {
    const s0 = findSegmentForT(sp.t0);
    const s1 = findSegmentForT(sp.t1);
    return {
      id: sp.id,
      label: curly(sp.label),
      track: sp.track,
      t0: sp.t0,
      t1: sp.t1,
      ...(s0 === s1 ? { segment: s0 } : {}),
      kind: SPAN_KIND_MAP[sp.kind] || "era",
      books: mapBooks(sp.books),
      note: curly(sp.note),
    };
  });

  // Braided ribbons derive labels & prose strictly from source spans; lead-in origin caps
  // sit cleanly >=16px left of each track's opening event marker (zero half-clipped C-rings).
  const ribbonDefs = [
    { id: "rb-martians", spanId: "span-red-weed-surge", color: "#cf5b43", t0: -10.75, t1: 29.6, region: "martian-advance" },
    { id: "rb-narrator", spanId: "span-surrey-flight", color: "#4690a3", t0: -7.5, t1: 25.5, region: "narrator-surrey" },
    { id: "rb-sheen", spanId: "span-sheen-fifteen", color: "#c15f6d", t0: 4.90, t1: 19.1, region: "sheen-captivity" },
    { id: "rb-brother", spanId: "span-brother-exodus", color: "#d48236", t0: 3.10, t1: 6.65, region: "brother-exodus" },
  ];
  const ribbons = ribbonDefs.map((rd) => {
    const sp = spanById.get(rd.spanId);
    const vis = TRACK_VISUAL[rd.region];
    return {
      id: rd.id,
      label: vis.ribbonLabel,
      color: rd.color,
      region: rd.region,
      tStart: rd.t0,
      tEnd: rd.t1,
      note: curly(sp.note),
    };
  });

  // All 36 events remain labeled at zoom 1 (zero silent anonymous pips).
  const events = scopedEvents.map((ev) => {
    const seg = findSegmentForT(ev.t);
    const cert = CERTAINTY_MAP[ev.certainty];
    const actors = SHEEN_JOINT_EVENTS.has(ev.id)
      ? ["rb-narrator", "rb-sheen"]
      : ev.track === "martian-advance"
        ? ["rb-martians"]
        : ev.track === "sheen-captivity"
          ? ["rb-sheen"]
          : ev.track === "brother-exodus"
            ? ["rb-brother"]
            : ["rb-narrator"];
    return {
      id: ev.id,
      name: curly(ev.name),
      t: ev.t,
      readingOrder: ev.reading_order,
      segment: seg,
      era: ev.era,
      track: ev.track,
      date: curly(ev.calendar_date),
      kind: EVENT_KIND_OVERRIDE[ev.id] || EVENT_KIND_MAP[ev.kind] || "milestone",
      books: mapBooks(ev.books),
      actors,
      ...(ev.major ? { major: true } : {}),
      ...(cert === "inferred" || cert === "disputed" ? { certainty: cert } : {}),
      locator: curly(ev.locator),
      note: curly(ev.note),
      refs: geoSrc.refs(ev.refs),
    };
  });

  const eventMap = new Map(events.map((e) => [e.id, e]));

  // Every event (including ev-epigraph) snaps to an exact-time session centerline so all 36 markers
  // attach cleanly to their track ribbons with zero detached dots.
  const sessions = events.map((ev) => ({
    id: `sess-${ev.id}`,
    name: ev.name,
    t0: ev.t,
    t1: ev.t,
    segment: ev.segment,
    region: ev.track,
    members: ev.actors,
    eventId: ev.id,
    books: ev.books,
  }));

  const links = scopedLinks.map((lk) => {
    const vis = LINK_VISUAL[lk.id] || {};
    const fromEv = eventMap.get(lk.from);
    const toEv = eventMap.get(lk.to);
    const linkLabel = sentenceCaseHeading(curly(lk.label), false);
    return {
      from: lk.from,
      to: lk.to,
      kind: LINK_KIND_MAP[lk.kind] || "causal",
      certainty: CERTAINTY_MAP[lk.certainty] || "canonical",
      label: linkLabel,
      shortLabel: linkLabel,
      ...(vis.curve !== undefined ? { curve: vis.curve } : {}),
      ...(vis.via !== undefined ? { via: vis.via } : {}),
      books: mapBooks(lk.books),
      locator: curly(lk.locator || `${fromEv.locator} ↔ ${toEv.locator}`),
      note: curly(lk.note),
      refs: geoSrc.refs(lk.refs),
    };
  });

  const seamRefs = (ch.calendar_seams || []).flatMap((s) => s.refs || []);
  const frameRefs = (ch.frame_interruptions || []).flatMap((f) => f.refs || []);
  const spanRefs = scopedSpans.flatMap((s) => s.refs || []);
  const chronoRefs = [...new Set([...(ch.refs || []), ...seamRefs, ...frameRefs, ...spanRefs])];

  const jumpbackSeam = (ch.calendar_seams || []).find((s) => s.id === "seam-ch14-17-jumpback");

  const chronology = {
    basis: curly(ch.calendar_basis),
    uncertainty: `${curly(ch.uncertainty_note)} Key seams: unstated year and month, Ch. 14–17 jump-back, six-year frame.`,
    travel: jumpbackSeam
      ? curly(jumpbackSeam.description)
      : curly(ch.travel_note),
    refs: geoSrc.refs(chronoRefs),
  };

  const actors = ribbons.map((rb) => ({
    id: rb.id,
    label: rb.label,
    color: rb.color,
  }));

  const presets = (st.presets || []).map((p) => {
    const view = PRESET_VIEW[p.id] || { projection: "story", fitAxes: false };
    return {
      id: p.id,
      label: curly(p.label),
      note: curly(p.note),
      projection: view.projection,
      ...(view.trackIds ? { trackIds: view.trackIds } : {}),
      ...(view.domain ? { domain: view.domain } : {}),
      fitAxes: view.fitAxes,
    };
  });

  const geography = {
    chart: "timeline",
    archetype: "braid",
    cartouche: [700, 36],
    calendar: curly(sheet.subtitle),
    scale: {
      ...SCALE_CHROME,
      segments: SCALE_SEGMENTS,
    },
    axis: { ticks: AXIS_TICKS },
    eras,
    regions,
    ribbons,
    sessions,
    spans,
    events,
    links,
    keyLabels: KEY_LABELS,
    chronology,
    dynamic: {
      defaultProjection: "story",
      projections: ["story", "reading"],
      timeUnit: "Invasion day",
      playheadLabel: "Timeline day",
      bookOrder: [volumeTitle],
      actors,
      presets,
    },
    note: curly(sheet.note),
    sources: geoSrc.list,
  };

  const places = {
    regions: Object.fromEntries(
      scopedEras.map((era, idx) => [curly(era.label), ERA_REGION_BOXES[idx]]),
    ),
  };

  // Build book-01.json strictly from chronology.json tours[] (zero hardcoded prose)
  const bSrc = buildSourceIndex(group);
  const rawEventById = new Map(scopedEvents.map((e) => [e.id, e]));
  const routes = (ch.tours || []).map((tour, idx) => {
    const visits = tour.stops.map((stop, sIdx) => {
      const target = eventMap.get(stop.event_id);
      const rawEv = rawEventById.get(stop.event_id);
      if (!target || !rawEv) {
        throw new Error(`[${SHEET_ID}] unknown event_id "${stop.event_id}" in tour "${tour.id}"`);
      }
      return {
        id: `${tour.id}/${stop.event_id}-${sIdx + 1}`,
        place: target.name,
        label: sentenceCaseHeading(curly(stop.label), true),
        locator: target.locator,
        note: curly(stop.note),
        refs: bSrc.refs(rawEv.refs || []),
      };
    });
    const firstEv = rawEventById.get(tour.stops[0].event_id);
    const lastEv = rawEventById.get(tour.stops[tour.stops.length - 1].event_id);
    const routeRefs = [
      ...new Set(tour.stops.flatMap((s) => (rawEventById.get(s.event_id) || {}).refs || [])),
    ];
    return {
      name: curly(tour.name),
      ...(tour.kind === "overview" ? { major: true } : {}),
      tint: ROUTE_TINTS[idx % ROUTE_TINTS.length],
      time: curly(`${firstEv.calendar_date} – ${lastEv.calendar_date}`),
      note: curly(tour.note),
      refs: bSrc.refs(routeRefs),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  // Invariants: 36 events, 4 tracks, 6 spans, 12 links, 4 tours, 0% duplicate notes
  const mustHold = (cond, msg) => {
    if (!cond) throw new Error(`[${SHEET_ID}] invariant failed: ${msg}`);
  };
  mustHold(events.length === 36, `expected 36 events, got ${events.length}`);
  mustHold(regions.length === 4, `expected 4 tracks, got ${regions.length}`);
  mustHold(spans.length === 6, `expected 6 spans, got ${spans.length}`);
  mustHold(links.length === 12, `expected 12 links, got ${links.length}`);
  mustHold(routes.length === 4, `expected 4 tours, got ${routes.length}`);

  const evNotes = new Set(events.map((e) => e.note));
  const seenVisitIds = new Set();
  const seenVisitNotes = new Set();
  for (const r of routes) {
    mustHold(r.stops.length >= 2 && r.visits.length === r.stops.length, `route ${r.name} length`);
    for (const v of r.visits) {
      mustHold(!seenVisitIds.has(v.id), `duplicate visit ID ${v.id}`);
      seenVisitIds.add(v.id);
      mustHold(!evNotes.has(v.note), `visit note duplicates event note: ${v.id}`);
      mustHold(!seenVisitNotes.has(v.note), `duplicate visit note: ${v.id}`);
      seenVisitNotes.add(v.note);
    }
  }

  const bookFile = "book-01.json";
  const bookDoc = {
    title: curly(sheet.title),
    unit: "book",
    series: curly(volumeTitle),
    limits: curly(ch.calendar_basis),
    sources: bSrc.list,
    routes,
  };

  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    companion: "war-worlds",
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: [bookFile],
  };

  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  writeJSON(path.join(outDir, bookFile), bookDoc);
  writeStage(outDir, "live");

  return {
    ...weigh(path.join(outDir, "map.json")),
    outDir,
    events: events.length,
    tracks: regions.length,
    spans: spans.length,
    links: links.length,
    presets: presets.length,
    routes: routes.length,
    visits: seenVisitIds.size,
    seams: (ch.calendar_seams || []).length,
    frames: (ch.frame_interruptions || []).length,
    sources: geoSrc.list.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const stats = generate(outBase);
  console.log(
    `[${SHEET_ID}] wrote ${stats.outDir} (${stats.events} events, ${stats.tracks} tracks, ${stats.spans} spans, ${stats.links} links, ${stats.presets} presets, ${stats.routes} routes, ${stats.visits} visits, ${stats.seams} seams, ${stats.frames} frames, ${stats.sources} geo sources)`,
  );
}

module.exports = { generate };
