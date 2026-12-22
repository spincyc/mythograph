// Sheet 3: pirate-freedom-timeline (Two Centuries & an Open Return) — Pure Visual Renderer.
// Loads all 37 events, 3 tracks, 4 spans, 15 links, open cycle loops, chronology notes, actors,
// presets, and 8 companion tours strictly from sources/pirate-freedom/ via tools/kit/source.js.
// Holds only palettes, axis scale segments, tick positions, event label offsets, and region boxes.
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const {
  DATA,
  loadPirateFreedomSheet,
  scopeFilter,
  writeJSON,
  writeStage,
} = require("./common");

const TRACK_TINT = {
  "modern-frame": "#9c3543",
  "voyages-fleet": "#286d8a",
  "households-masks": "#2b7a57",
};

const SEGMENT_LAYOUT = {
  "boyhood-cuba": { weight: 1.15, mode: "linear", breakAfter: true, tickT: 12 },
  "brig-to-marooned": { weight: 1.80, mode: "linear", tickT: 112 },
  "magdelena-galley": { weight: 2.90, mode: "linear", tickT: 212 },
  "main-to-veracruz": { weight: 2.25, mode: "linear", breakAfter: true, tickT: 312 },
  "parishes-miami": { weight: 1.90, mode: "linear", tickT: 412 },
};

const EVENT_OFFSET = {
  "pf-monastery": [0, -22],
  "pf-abbot-gate": [0, 22],
  "pf-portobello": [0, -24],
  "pf-maracaibo": [0, 26],
  "pf-callao-fight": [0, -24],
  "pf-rio-hato": [0, 26],
  "pf-preface": [0, -24],
  "pf-scully-study": [0, 26],
  "pf-priest-miami": [-8, -24],
  "pf-ignacio-plan": [-12, 26],
};

const ACTOR_COLOR = {
  chris: "#9c3543",
  ignacio: "#b57d18",
  burt: "#286d8a",
  novia: "#2b7a57",
  azuka: "#3f7c73",
  rombeau: "#4e6d8a",
  valentin: "#6b5b47",
  lesage: "#7c4d6b",
  hoodahs: "#875a2b",
};

const REGION_BOX = {
  "tl-reg-boyhood": [140, 80, 230, 820],
  "tl-reg-main": [320, 80, 800, 820],
  "tl-reg-parishes": [1090, 80, 290, 820],
};

function buildTimeline() {
  const dir = path.join(DATA, "pirate-freedom-timeline");
  const { group, sheet, buildSourceIndex } = loadPirateFreedomSheet("pirate-freedom-timeline");
  const ch = group.chronology;
  const src = buildSourceIndex(sheet.sources);

  const scopedTracks = scopeFilter(ch.tracks, sheet.scope.track_ids);
  const tracks = scopedTracks.map((tr) => ({
    id: tr.id,
    label: tr.label,
    sublabel: tr.sublabel,
    kind: tr.kind,
    tint: TRACK_TINT[tr.id],
  }));

  const scopedEras = scopeFilter(ch.eras, sheet.scope.era_ids);
  const scale = {
    unit: "era",
    xLeft: 164,
    xRight: 1368,
    breakGap: 18,
    segments: scopedEras.map((era) => {
      const lay = SEGMENT_LAYOUT[era.id];
      return {
        id: era.id,
        t0: era.t0,
        t1: era.t1,
        weight: lay.weight,
        mode: lay.mode,
        ...(lay.breakAfter ? { breakAfter: true } : {}),
      };
    }),
  };

  const axis = {
    ticks: scopedEras.map((era) => ({
      t: SEGMENT_LAYOUT[era.id].tickT,
      segment: era.id,
      label: era.tick_label,
      major: true,
    })),
  };

  const scopedEvents = scopeFilter(ch.events, sheet.scope.event_ids);
  const events = scopedEvents.map((e) => ({
    id: e.id,
    name: e.name,
    track: e.track,
    t: e.t,
    ...(EVENT_OFFSET[e.id] ? { offset: EVENT_OFFSET[e.id] } : {}),
    readingOrder: e.reading_order,
    date: e.calendar_date,
    axisLabel: e.axis_label,
    ...(e.major ? { major: true } : {}),
    kind: e.kind,
    ...(e.explicit_certainty ? { certainty: e.certainty } : {}),
    books: e.books,
    actors: e.actors,
    locator: e.locator,
    refs: src.refs(e.refs),
    note: e.note,
  }));

  const scopedSpans = scopeFilter(ch.spans, sheet.scope.span_ids);
  const spans = scopedSpans.map((sp) => ({
    id: sp.id,
    label: sp.label,
    track: sp.track,
    t0: sp.t0,
    t1: sp.t1,
    kind: sp.kind,
    books: sp.books,
    actors: sp.actors,
    note: sp.note,
  }));

  const links = ch.links.map((lk) => ({
    from: lk.from,
    to: lk.to,
    kind: lk.kind,
    label: lk.label,
    certainty: lk.certainty,
    books: lk.books,
    locator: lk.locator,
    refs: src.refs(lk.refs),
    note: lk.note,
  }));

  const geography = {
    chart: "timeline",
    archetype: "cycle",
    brief: sheet.brief,
    cartouche: [290, 36],
    calendar: ch.calendar_label,
    note: sheet.note,
    sources: src.list,
    scale,
    axis,
    cycle: {
      closedLoop: ch.cycle_meta.closed_loop,
      topChannelHeight: 94,
      bottomChannelHeight: 94,
      causalRoots: ch.cycle_meta.causal_roots,
      loops: ch.cycle_meta.loops.map((lp) => ({
        id: lp.id,
        label: lp.label,
        kind: lp.kind,
        closed: lp.closed,
        eventIds: lp.event_ids,
        linkIds: lp.link_indices,
        note: lp.note,
      })),
    },
    tracks,
    spans,
    events,
    links,
    chronology: {
      basis: ch.calendar_basis,
      uncertainty: ch.uncertainty_note,
      travel: ch.travel_note,
      refs: src.refs(ch.refs),
    },
    dynamic: {
      defaultProjection: ch.dynamic_meta.default_projection,
      projections: ch.dynamic_meta.projections,
      timeUnit: ch.dynamic_meta.time_unit,
      actors: ch.actors.map((a) => ({
        id: a.id,
        label: a.label,
        color: ACTOR_COLOR[a.id],
        kind: a.kind,
      })),
      presets: ch.presets.map((p) => ({
        id: p.id,
        label: p.label,
        note: p.note,
        ...(p.loop_id ? { loopId: p.loop_id } : {}),
        ...(p.actor ? { actor: p.actor } : {}),
        ...(p.track_ids ? { trackIds: p.track_ids } : {}),
        ...(p.projection ? { projection: p.projection } : {}),
        ...(p.domain ? { domain: p.domain } : {}),
        fitAxes: p.fit_axes,
      })),
    },
  };

  const bookSrc = buildSourceIndex([], { autoAdd: true });
  const routes = ch.tours.map((tour) => {
    const visits = tour.visits.map((v) => ({
      id: v.id,
      place: v.place,
      label: v.label,
      locator: v.locator,
      note: v.note,
      refs: bookSrc.refs(v.refs),
    }));
    return {
      name: tour.name,
      time: tour.time,
      note: tour.note,
      stops: visits.map((v) => v.place),
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      visits,
    };
  });

  const book = {
    title: sheet.title,
    series: sheet.title,
    limits: sheet.limits,
    sources: bookSrc.list,
    routes,
  };

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(sheet.region_labels.map((r) => [r.label, REGION_BOX[r.id]])),
  };

  const map = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["vol-01-pirate-freedom.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "vol-01-pirate-freedom.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildTimeline };
