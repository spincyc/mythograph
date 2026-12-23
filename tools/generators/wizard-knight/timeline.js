// Pure visual renderer for Sheet 4: wizard-knight-timeline (timeline:chronicle).
// Loads all eras, tracks, spans, 61 events, 12 links, actors, presets,
// chronology notes, 13 lifelines (161 visits), and all 113 Track B citations
// strictly from sources/wizard-knight/.
// Holds ONLY piecewise horizontal scale geometry, track bands/tints, actor
// colors, zoom thresholds, link curves/vias, and camera region boxes.
"use strict";

const path = require("path");
const {
  loadWKSheet,
  briefPath,
  writeJSON,
  writeStage,
  resolveSheetDir,
  sheetBooks,
  sheetTours,
  eventActors,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const SHEET_ID = "wizard-knight-timeline";

const SCALE = {
  unit: "year",
  xLeft: 160,
  xRight: 1368,
  breakGap: 20,
  segments: [
    { id: "seg1", t0: 0, t1: 100, weight: 1.05, mode: "linear", breakAfter: true },
    { id: "seg2", t0: 110, t1: 210, weight: 1.08, mode: "linear", breakAfter: true },
    { id: "seg3", t0: 220, t1: 310, weight: 0.92, mode: "linear", breakAfter: true },
    { id: "seg4", t0: 320, t1: 430, weight: 1.15, mode: "linear", breakAfter: true },
    { id: "seg5", t0: 440, t1: 550, weight: 1.05, mode: "linear" },
  ],
};

const ERA_TO_SEGMENT = {
  "era-crossing": "seg1",
  "era-dilation": "seg2",
  "era-embassy": "seg3",
  "era-utgard": "seg4",
  "era-greenflood": "seg5",
};

const TRACK_STYLE = {
  skai: { yTop: 175, yBottom: 300, weight: 0.9, tint: "#b88a3a" },
  mythgarthr: { yTop: 308, yBottom: 572, weight: 2.05, tint: "#447052" },
  lower: { yTop: 580, yBottom: 762, weight: 1.3, tint: "#46658f" },
  frame: { yTop: 770, yBottom: 885, weight: 0.85, tint: "#8b4f45" },
};

const ACTOR_COLOR = {
  able: "#2e6b4e",
  disiri: "#46658f",
  "old-toug": "#7a5b32",
  toug: "#8e4d3a",
  gylf: "#b88a3a",
  pouk: "#5f6e78",
  setr: "#5e4a7e",
  baki: "#a44535",
  marder: "#445e4b",
  idnn: "#7d4f73",
  svon: "#3d6b80",
  arnthor: "#8c5f20",
  morcaine: "#6d3b5c",
  escan: "#4c5b82",
  valfather: "#a07a2c",
};

const EVENT_MIN_ZOOM = new Set([
  "wk-k-berthold",
  "wk-k-disira-frost",
  "wk-k-pouk-trader",
  "wk-k-setr-sun",
  "wk-k-nytir-green",
  "wk-k-war-way",
  "wk-k-archery-cliff",
  "wk-k-pass-raid",
  "wk-w-utgard-split",
  "wk-w-utgard-combat",
  "wk-w-jotunhome-logi",
  "wk-w-tougs-boon",
  "wk-w-trial-arms",
  "wk-w-dragon-soldiers",
]);

const LINK_GEOM = {
  "tl-lnk-01-wk-k-crossing-to-wk-k-bluestone": { curve: -34 },
  "tl-lnk-02-wk-k-leap-aelfrice-to-wk-k-three-years": { curve: -28 },
  "tl-lnk-03-wk-k-muspel-to-wk-k-one-year": { curve: -22 },
  "tl-lnk-04-wk-k-grengarm-skai-to-wk-w-20yr-skai": { curve: -24 },
  "tl-lnk-05-wk-w-20yr-skai-to-wk-w-able-returns": { curve: -26 },
  "tl-lnk-06-wk-w-20yr-skai-to-wk-k-bluestone": { via: [[839, 160], [520, 160], [214, 160]] },
  "tl-lnk-07-wk-k-glas-stair-to-wk-w-lost-love": { via: [[415, 742], [750, 742], [1064, 742]] },
  "tl-lnk-08-wk-k-accolade-to-wk-w-toug-miracle": { via: [[314, 756], [640, 756], [938, 756]] },
  "tl-lnk-09-wk-w-dungeon-sword-to-wk-w-sword-swap": { curve: 24 },
  "tl-lnk-10-wk-w-sword-swap-to-wk-w-river-battle": { curve: -24 },
  "tl-lnk-11-wk-w-down-niflheim-to-wk-w-redhall-gate": { curve: -26 },
  "tl-lnk-12-wk-w-river-battle-to-wk-k-crossing": { via: [[1347, 814], [760, 814], [248, 814], [248, 868]] },
};

const REGION_BOX = [
  [150, 68, 250, 860],
  [396, 68, 252, 860],
  [644, 68, 224, 860],
  [864, 68, 272, 860],
  [1132, 68, 248, 860],
];

const TOUR_TINT = {
  "tl-tour-the-knight-the-knight-complete-chronology": "#447052",
  "tl-tour-the-knight-sir-able-of-the-high-heart": "#2e6b4e",
  "tl-tour-the-knight-gylf": "#b88a3a",
  "tl-tour-the-knight-pouk-badeye": "#5f6e78",
  "tl-tour-the-knight-queen-disiri": "#46658f",
  "tl-tour-the-knight-lord-beel": "#7e4650",
  "tl-tour-the-wizard-the-wizard-complete-chronology": "#447052",
  "tl-tour-the-wizard-sir-able-of-the-high-heart": "#2e6b4e",
  "tl-tour-the-wizard-sir-toug": "#8e4d3a",
  "tl-tour-the-wizard-prince-svon": "#3d6b80",
  "tl-tour-the-wizard-king-arnthor": "#8c5f20",
  "tl-tour-the-wizard-queen-disiri": "#46658f",
  "tl-tour-the-wizard-arts-letter-hidden-frame": "#7a5b32",
};

function renderVolumeBook(group, buildSourceIndex, volume) {
  const bSrc = buildSourceIndex();
  const volTours = sheetTours(group, SHEET_ID, volume.work_id);

  // Preserve exact source indexing order: individual lifelines (indices 1..N-1)
  // populate visit refs first, then complete-chronology (index 0), then route refs.
  const builtVisitsByTour = new Map();
  const buildVisits = (tr) =>
    tr.stops.map((v) => ({
      id: v.id,
      place: v.place,
      label: v.label,
      locator: v.locator,
      note: v.note,
      refs: bSrc.refs(v.refs),
      ...(v.links ? { links: v.links } : {}),
    }));

  for (const tr of volTours.slice(1)) {
    builtVisitsByTour.set(tr.id, buildVisits(tr));
  }
  if (volTours.length) {
    builtVisitsByTour.set(volTours[0].id, buildVisits(volTours[0]));
  }

  const routes = volTours.map((tr) => {
    const visits = builtVisitsByTour.get(tr.id);
    return {
      name: tr.name,
      ...(tr.major ? { major: true } : {}),
      tint: TOUR_TINT[tr.id],
      time: tr.time,
      note: tr.note,
      refs: bSrc.refs(tr.refs),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  return {
    title: volume.title,
    unit: "book",
    series: group.manifest.title,
    limits: volume.limits,
    sources: bSrc.list,
    routes,
  };
}

function buildTimeline(outBase) {
  const { group, sheet, buildSourceIndex } = loadWKSheet(SHEET_ID);
  const outDir = resolveSheetDir(SHEET_ID, outBase);
  const geoSrc = buildSourceIndex(sheet.sources);
  const ch = group.chronology;

  const tracks = sheet.scope.track_ids.map((tid) => {
    const tr = group.byId.tracks.get(tid);
    return {
      id: tr.id,
      label: tr.label,
      sublabel: tr.sublabel,
      kind: tr.kind,
      ...TRACK_STYLE[tid],
    };
  });

  const eras = sheet.scope.era_ids.map((eid) => {
    const er = group.byId.eras.get(eid);
    return {
      id: er.id,
      label: er.label,
      shortLabel: sheet.wording.era_labels[er.id],
      dates: er.dates,
      t0: er.t0,
      t1: er.t1,
      segment: ERA_TO_SEGMENT[eid],
      kind: er.kind,
    };
  });

  const axis = {
    label: sheet.axis_title,
    ticks: sheet.axis_marks.map((tk) => ({
      t: tk.t,
      segment: ERA_TO_SEGMENT[tk.era_id],
      label: tk.label,
      ...(tk.major ? { major: true } : {}),
    })),
  };

  const spans = sheet.scope.span_ids.map((sid) => {
    const sp = group.byId.spans.get(sid);
    return {
      id: sp.id,
      label: sp.label,
      track: sp.track_id,
      t0: sp.t0,
      t1: sp.t1,
      segment: ERA_TO_SEGMENT[sp.era_id],
      kind: sp.kind,
      books: sp.books,
      note: sp.note,
    };
  });

  const events = sheet.scope.event_ids.map((eid) => {
    const ev = group.byId.events.get(eid);
    return {
      id: ev.id,
      name: ev.name,
      t: ev.t,
      readingOrder: ev.reading_order,
      segment: ERA_TO_SEGMENT[ev.era_id],
      track: ev.track_id,
      date: ev.calendar_date,
      kind: ev.kind,
      actors: eventActors(group, SHEET_ID, ev),
      books: ev.books,
      ...(ev.major ? { major: true } : {}),
      ...(EVENT_MIN_ZOOM.has(eid) ? { minZoom: 1.5 } : {}),
      ...(ev.certainty && ev.certainty !== "canonical" ? { certainty: ev.certainty } : {}),
      locator: ev.locator,
      note: ev.note,
      refs: geoSrc.refs(ev.refs),
    };
  });

  const links = ch.links.map((lk) => {
    const geom = LINK_GEOM[lk.id] || {};
    return {
      from: lk.from_id,
      to: lk.to_id,
      kind: lk.kind,
      label: lk.label,
      ...(geom.curve !== undefined ? { curve: geom.curve } : {}),
      ...(geom.via ? { via: geom.via } : {}),
      ...(lk.certainty && lk.certainty !== "canonical" ? { certainty: lk.certainty } : {}),
      books: lk.books,
      locator: lk.locator,
      note: lk.note,
      refs: geoSrc.refs(lk.refs),
    };
  });

  const chronology = {
    basis: ch.calendar_basis,
    uncertainty: ch.uncertainty_note,
    refs: geoSrc.refs(ch.refs),
  };

  const dynamicActors = sheet.actors.map((a) => ({
    id: a.id,
    label: a.label,
    color: ACTOR_COLOR[a.id],
    kind: a.kind,
  }));

  const presets = sheet.presets.map((p) => ({
    id: p.id,
    label: p.label,
    note: p.note,
    ...(p.projection ? { projection: p.projection } : {}),
    ...(p.track_ids ? { trackIds: p.track_ids } : {}),
    ...(p.domain ? { domain: p.domain } : {}),
    fitAxes: p.fit_axes,
  }));

  const geography = {
    chart: "timeline",
    archetype: "chronicle",
    brief: briefPath(group.manifest, sheet),
    cartouche: [700, 44],
    calendar: sheet.calendar_title,
    scale: SCALE,
    axis,
    eras,
    tracks,
    spans,
    events,
    links,
    chronology,
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "reading"],
      timeUnit: sheet.time_unit,
      actors: dynamicActors,
      presets,
    },
    note: sheet.note,
    sources: geoSrc.list,
  };

  const regions = {};
  sheet.region_labels.forEach(({ label }, idx) => {
    regions[label] = REGION_BOX[idx];
  });
  const places = { regions };

  const [book01, book02] = sheetBooks(group, SHEET_ID).map((volume) => renderVolumeBook(group, buildSourceIndex, volume));

  // Editorial invariants check
  const evNotes = new Set(events.map((e) => e.note));
  const seenVisitIds = new Set();
  const seenVisitNotes = new Set();
  for (const bk of [book01, book02]) {
    for (const r of bk.routes) {
      for (const v of r.visits) {
        if (seenVisitIds.has(v.id)) throw new Error(`Duplicate visit ID: ${v.id}`);
        seenVisitIds.add(v.id);
        if (evNotes.has(v.note)) throw new Error(`Duplicate visit note matches event note: ${v.id}`);
        if (seenVisitNotes.has(v.note)) throw new Error(`Duplicate visit note across visits: ${v.id}`);
        seenVisitNotes.add(v.note);
        if (v.note.includes("!")) throw new Error(`Exclamation mark in visit note: ${v.id}`);
        const words = v.note.trim().split(/\s+/).length;
        if (words >= 45) throw new Error(`Visit note >= 45 words (${words}): ${v.id}`);
      }
    }
  }

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: ["vol-01-the-knight.json", "vol-02-the-wizard.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places });
  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  writeJSON(path.join(outDir, "vol-01-the-knight.json"), book01);
  writeJSON(path.join(outDir, "vol-02-the-wizard.json"), book02);
  writeStage(outDir, "live");

  return {
    outDir,
    events: events.length,
    links: links.length,
    spans: spans.length,
    sources: geoSrc.list.length,
    visits: seenVisitIds.size,
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const stats = buildTimeline(outBase);
  console.log(
    `[wizard-knight-timeline] wrote ${stats.outDir} (${stats.events} events, ${stats.spans} spans, ${stats.links} links, ${stats.sources} sources, ${stats.visits} visits)`,
  );
}

module.exports = { buildTimeline };
