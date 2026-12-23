// Pure visual timeline chronicle renderer for Sheet 4: coldfire-timeline.
// Holds ONLY piecewise segment geometry, track bands, palettes, event offsets,
// link arc curves, epoch region boxes, route tints, and plate chrome.
// All events, eras, tracks, spans, actors, causal links, chronology basis/seams,
// presets, citations, and 5-volume tours load exclusively from sources/coldfire/ via tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  loadColdfireSheet,
  buildSourceIndex,
  scopeFilter,
  validateCrossLinks,
  resolveSheetDir,
  writeJSON,
  writeStage,
  sheetBooks,
  sheetTours,
  eventActors,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const SHEET_ID = "coldfire-timeline";

// ── Visual Scale, Tracks, Palettes, Offsets & Curves ─────────────────────────
const SCALE = {
  unit: "year",
  xLeft: 162,
  xRight: 1368,
  breakGap: 20,
  segments: [
    { id: "seg1", t0: 0, t1: 24, weight: 1.82, mode: "linear", breakAfter: true },
    { id: "seg2", t0: 110, t1: 250, weight: 3.38, mode: "linear", breakAfter: true },
    { id: "seg3", t0: 260, t1: 330, weight: 1.58, mode: "linear" },
    { id: "seg4", t0: 330, t1: 400, weight: 1.42, mode: "linear" },
    { id: "seg5", t0: 400, t1: 500, weight: 1.95, mode: "linear" },
  ],
};

const TRACK_VISUAL = {
  "colony-fae": { yTop: 184, yBottom: 356, weight: 1.04, tint: "#3b648c" },
  "church-west": { yTop: 364, yBottom: 534, weight: 1.04, tint: "#965c24" },
  "tarrant-forest": { yTop: 542, yBottom: 724, weight: 1.12, tint: "#80303b" },
  "rakh-east-south": { yTop: 732, yBottom: 898, weight: 1.0, tint: "#2c7254" },
};

const ERA_VISUAL = {
  "era-landing": { segment: "seg1", shortLabel: "Landing" },
  "era-centuries": { segment: "seg2", shortLabel: "Centuries" },
  "era-bsr": { segment: "seg3", shortLabel: "BSR" },
  "era-wtnf": { segment: "seg4", shortLabel: "WTNF" },
  "era-cos": { segment: "seg5", shortLabel: "CoS" },
};

const SPAN_SEGMENT = {
  "span-phase1": "seg1",
  "span-phase2-centuries": "seg2",
  "span-forest-truce": "seg2",
  "span-tarrant-compact": "seg2",
  "span-rakh-canopy": "seg2",
};

const ACTOR_COLOR = {
  leo: "#3b648c",
  casca: "#68527a",
  angie: "#4e7c6d",
  pravida: "#2c7254",
  tarrant: "#80303b",
  faith: "#6c7a52",
  damien: "#965c24",
  patriarch: "#7c652e",
  ciani: "#5d728a",
  senzei: "#8a5a3a",
  hesseth: "#346e4b",
  jenseny: "#3b7688",
  andrys: "#91414e",
  narilka: "#7b4c6f",
  calesta: "#524670",
  amoril: "#666674",
  riven: "#5e465c",
};

const EVENT_OFFSET = {
  "cf-halos": [0, -24],
  "cf-fae-named": [0, 26],
  "cf-casca-sacrifice": [0, -24],
  "cf-leo-sacrifice": [0, 26],
  "cf-wtnf-toshida-compact": [0, 28],
};

const LINK_CURVE = {
  "tl-lnk-01": -34,
  "tl-lnk-02": -66,
  "tl-lnk-03": 34,
  "tl-lnk-04": 24,
  "tl-lnk-05": -28,
  "tl-lnk-06": -46,
  "tl-lnk-07": 50,
  "tl-lnk-08": -20,
  "tl-lnk-09": -18,
  "tl-lnk-10": 24,
};

const PRESET_FIT_AXES = {
  "cf-publication-order": false,
  "cf-fae-patterns": true,
  "cf-tarrant-centuries": true,
  "cf-trilogy-years": true,
  "cf-rakh-far-realms": true,
};

const EPOCH_REGION_BOXES = [
  [150, 68, 240, 860],
  [386, 68, 405, 860],
  [786, 68, 198, 860],
  [976, 68, 178, 860],
  [1146, 68, 234, 860],
];

const TOUR_TINT = {
  "nb-leo": "#3b648c",
  "nb-ca": "#4e7c6d",
  "nb-pat": "#68527a",
  "dom-gt": "#80303b",
  "dom-af": "#6c7a52",
  "bsr-all": "#965c24",
  "bsr-dv": "#7c652e",
  "bsr-gt": "#80303b",
  "bsr-rk": "#2c7254",
  "wtnf-all": "#965c24",
  "wtnf-dv": "#7c652e",
  "wtnf-gt": "#80303b",
  "wtnf-es": "#2c7254",
  "cos-all": "#965c24",
  "cos-dv": "#7c652e",
  "cos-gt": "#80303b",
  "cos-hn": "#7b4661",
  "cos-ps": "#3b648c",
};

function buildTimeline(outBase) {
  const { group, sheet, buildSourceIndex: makeIndex } = loadColdfireSheet(SHEET_ID);
  const outDir = resolveSheetDir(SHEET_ID, outBase);
  const geoSrc = makeIndex(sheet.sources);
  const ch = group.chronology;

  const tracks = scopeFilter(ch.tracks, sheet.scope.track_ids).map((tr) => ({
    id: tr.id,
    label: tr.label,
    sublabel: tr.sublabel,
    kind: tr.kind,
    ...TRACK_VISUAL[tr.id],
  }));

  const eras = scopeFilter(ch.eras, sheet.scope.era_ids).map((e) => ({
    id: e.id,
    label: e.label,
    shortLabel: ERA_VISUAL[e.id].shortLabel,
    dates: e.dates,
    t0: e.t0,
    t1: e.t1,
    segment: ERA_VISUAL[e.id].segment,
    kind: e.kind,
  }));

  const axis = {
    label: sheet.axis_title,
    ticks: sheet.axis_marks.map((m) => ({
      t: m.t,
      segment: ERA_VISUAL[m.era_id].segment,
      label: m.label,
      ...(m.major ? { major: true } : {}),
    })),
  };

  const spans = scopeFilter(ch.spans, sheet.scope.span_ids).map((sp) => ({
    id: sp.id,
    label: sp.label,
    track: sp.track_id,
    t0: sp.t0,
    t1: sp.t1,
    ...(SPAN_SEGMENT[sp.id] ? { segment: SPAN_SEGMENT[sp.id] } : {}),
    kind: sp.kind,
    books: sp.books,
    note: sp.note,
  }));

  const dynamicActors = sheet.actors.map((a) => ({
    id: a.id,
    label: a.label,
    color: ACTOR_COLOR[a.id],
    kind: a.kind,
    trackId: a.track_id,
  }));

  const events = scopeFilter(ch.events, sheet.scope.event_ids).map((e) => {
    const offset = EVENT_OFFSET[e.id];
    return {
      id: e.id,
      name: e.name,
      t: e.t,
      segment: ERA_VISUAL[e.era_id].segment,
      track: e.track_id,
      date: e.calendar_date,
      axisLabel: sheet.wording.event_axis_labels[e.id] || e.calendar_date,
      kind: e.kind,
      books: e.books,
      actors: eventActors(group, SHEET_ID, e),
      readingOrder: e.reading_order,
      readingSegment: sheet.wording.reading_segments[e.id] || sheet.wording.reading_segments[group.byId.scenes.get(e.scene_id).work_id],
      ...(e.major ? { major: true } : {}),
      ...(e.certainty && e.certainty !== "canonical" ? { certainty: e.certainty } : {}),
      ...(offset ? { offset } : {}),
      locator: e.locator,
      note: e.note,
      refs: geoSrc.refs(e.refs),
    };
  });

  const links = ch.links.map((lk) => ({
    from: lk.from_id,
    to: lk.to_id,
    kind: lk.kind,
    label: lk.label,
    ...(LINK_CURVE[lk.id] !== undefined ? { curve: LINK_CURVE[lk.id] } : {}),
    ...(lk.certainty && lk.certainty !== "canonical" ? { certainty: lk.certainty } : {}),
    books: lk.books,
    locator: lk.locator,
    note: lk.note,
    refs: geoSrc.refs(lk.refs),
  }));

  // Enforce timeline & citation completeness invariants
  const eventMap = new Map(events.map((e) => [e.id, e]));
  for (const e of events) {
    if (/\b(?:305|418|673|719)\b/.test(e.date)) {
      throw new Error(`Disallowed date in ${e.id}: ${e.date}`);
    }
  }
  const mustHold = (cond, msg) => {
    if (!cond) throw new Error(`Timeline invariant failed: ${msg}`);
  };
  mustHold(eventMap.get("cf-halos").t < eventMap.get("cf-landing").t, "cf-halos.t < cf-landing.t");
  mustHold(eventMap.get("cf-casca-sacrifice").t === 13, "cf-casca-sacrifice.t === 13");
  mustHold(eventMap.get("cf-merentha-sacrifice").t < eventMap.get("cf-merentha-massacre").t, "merentha sacrifice < massacre");
  mustHold(eventMap.get("cf-mount-shaitan").t < eventMap.get("cf-riven-born").t, "mount-shaitan < riven-born");
  mustHold(
    geoSrc.list.length === Object.keys(group.citations.sources).length,
    `Expected ${Object.keys(group.citations.sources).length} primary units, got ${geoSrc.list.length}`,
  );

  const chronology = {
    basis: ch.calendar_basis,
    uncertainty: ch.uncertainty_note,
    refs: geoSrc.refs(ch.refs),
  };

  const presets = sheet.presets.map((p) => ({
    id: p.id,
    label: p.label,
    note: p.note,
    ...(p.projection ? { projection: p.projection } : {}),
    ...(p.track_ids ? { trackIds: p.track_ids } : {}),
    ...(p.domain ? { domain: p.domain } : {}),
    fitAxes: PRESET_FIT_AXES[p.id],
  }));

  const geography = {
    chart: "timeline",
    archetype: "chronicle",
    cartouche: [700, 44],
    calendar: ch.calendar_label,
    keyLabels: sheet.key_labels,
    scale: SCALE,
    axis,
    eras,
    tracks,
    spans,
    events,
    links,
    chronology,
    dynamic: {
      defaultProjection: sheet.default_projection,
      projections: sheet.projections,
      timeUnit: sheet.time_unit,
      bookOrder: sheet.book_order.map((id) => group.byId.volumes.get(id).title),
      actors: dynamicActors,
      presets,
    },
    note: sheet.note,
    sources: geoSrc.list,
  };

  const places = {
    regions: Object.fromEntries(sheet.region_labels.map((r, idx) => [r.label, EPOCH_REGION_BOXES[idx]])),
  };

  // Build 5 per-volume companion books from sources/coldfire/chronology.json tours
  const volumeFiles = sheetBooks(group, SHEET_ID).map((vol) => {
    const bSrc = buildSourceIndex(group);
    const tours = sheetTours(group, SHEET_ID, vol.work_id);
    const routes = tours.map((t) => {
      const visits = t.stops.map((v) => {
        const target = eventMap.get(v.event_id);
        if (!target) throw new Error(`Unknown event_id "${v.event_id}" in tour "${t.name}"`);
        const links = validateCrossLinks(group, v.links);
        return {
          id: v.id,
          place: target.name,
          label: v.label,
          locator: v.locator,
          note: v.note,
          refs: bSrc.refs(v.refs),
          ...(links ? { links } : {}),
        };
      });
      const slug = t.stops[0].id.split("/")[0];
      const tint = TOUR_TINT[slug];
      return {
        name: t.name,
        ...(t.major ? { major: true } : {}),
        ...(tint ? { tint } : {}),
        time: t.time,
        note: t.note,
        refs: [...new Set(visits.flatMap((v) => v.refs))],
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return [
      vol.file,
      {
        title: vol.title,
        unit: "book",
        series: sheet.title,
        limits: vol.limits,
        sources: bSrc.list,
        routes,
      },
    ];
  });

  // Verify visit uniqueness & prose bounds across all 5 books
  const evNotes = new Set(events.map((e) => e.note));
  const seenVisitIds = new Set();
  const seenVisitNotes = new Set();
  const countWords = (s) => String(s || "").trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  let totalRoutes = 0;
  for (const [, bk] of volumeFiles) {
    for (const r of bk.routes) {
      totalRoutes++;
      mustHold(r.stops.length >= 2 && r.visits.length === r.stops.length, `route ${r.name} stop/visit length`);
      for (const v of r.visits) {
        if (seenVisitIds.has(v.id)) throw new Error(`Duplicate visit ID: ${v.id}`);
        seenVisitIds.add(v.id);
        if (evNotes.has(v.note)) throw new Error(`Visit note duplicates event note: ${v.id}`);
        if (seenVisitNotes.has(v.note)) throw new Error(`Duplicate visit note across routes: ${v.id}`);
        seenVisitNotes.add(v.note);
        if (countWords(v.note) > 45) throw new Error(`Visit note > 45 words: ${v.id}`);
        if (countWords(v.label) > 7) throw new Error(`Visit label > 7 words: ${v.id}`);
      }
    }
  }

  fs.rmSync(path.join(outDir, "book-01.json"), { force: true });

  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: volumeFiles.map(([file]) => file),
  };

  tagSheet(group, SHEET_ID, { geography, places });
  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  for (const [file, bk] of volumeFiles) {
    writeJSON(path.join(outDir, file), bk);
  }
  writeStage(outDir, "live");

  return {
    ...weigh(path.join(outDir, "map.json")),
    outDir,
    events: events.length,
    tracks: tracks.length,
    spans: spans.length,
    links: links.length,
    presets: geography.dynamic.presets.length,
    books: volumeFiles.length,
    routes: totalRoutes,
    visits: seenVisitIds.size,
    sources: geoSrc.list.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const stats = buildTimeline(outBase);
  console.log(
    `[coldfire-timeline] wrote ${stats.outDir} (${stats.events} events, ${stats.tracks} tracks, ${stats.spans} spans, ${stats.links} links, ${stats.presets} presets, ${stats.books} books, ${stats.routes} routes, ${stats.visits} visits, ${stats.sources} sources)`,
  );
}

module.exports = { buildTimeline };
