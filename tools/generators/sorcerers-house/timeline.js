// Sheet 4: sorcerers-house-timeline (Pure Visual Chronicle Timeline Renderer)
// Loads all 40 events, 4 tracks, 4 eras, 6 spans, 15 links, 13 actors, 4 presets,
// 11 chronology tours, calendar basis, and citations strictly from sources/sorcerers-house/
// via tools/kit/source.js. Holds ONLY projection scale segments, colors, offsets, and link channels.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const { loadSheetSource, buildSourceIndex, scopeFilter, sheetTours, eventActors, tagSheet } = require("../../kit/source");
const { GROUP_ID, writeJSON, writeStage, resolveSheetDir } = require("./common");

const SHEET_ID = "sorcerers-house-timeline";

const TRACK_TINT = {
  "bax-house":       "#9c3543",
  "letters-archive": "#286d8a",
  "town-mystery":    "#2b7a57",
  "faerie-portals":  "#7c4d6b",
};

const SCALE = {
  unit: "era",
  xLeft: 174,
  xRight: 1368,
  breakGap: 18,
  segments: [
    { id: "backstory",         t0: 0,   t1: 100, weight: 2.15, mode: "linear", breakAfter: true },
    { id: "early-letters",     t0: 100, t1: 200, weight: 2.95, mode: "linear" },
    { id: "climax-letters",    t0: 200, t1: 300, weight: 3.30, mode: "linear", breakAfter: true },
    { id: "aftermath-archive", t0: 300, t1: 400, weight: 1.60, mode: "linear" },
  ],
};

const AXIS_SEGMENT = {
  "ax-1": "backstory",
  "ax-2": "backstory",
  "ax-3": "early-letters",
  "ax-4": "early-letters",
  "ax-5": "climax-letters",
  "ax-6": "climax-letters",
  "ax-7": "aftermath-archive",
};

const ERA_SEGMENT = {
  "era-backstory": "backstory",
  "era-early":     "early-letters",
  "era-climax":    "climax-letters",
  "era-aftermath": "aftermath-archive",
};

const EVENT_OFFSET = {
  "sh-murray-twins":           [14, -24],
  "sh-martha-elopes":          [16, 24],
  "sh-orphanage-twins":        [0, 22],
  "sh-ambrosius-murder":       [0, -24],
  "sh-nicholas-house-vacated": [0, -24],
  "sh-skotos-strip-assembled": [0, -24],
  "sh-skotos-funeral":         [-8, 22],
  "sh-bax-prison":             [-14, 24],
  "sh-iron-mike-greek":        [-26, -24],
  "sh-riverman-arrival":       [10, 22],
  "sh-squat-deed":             [8, -24],
  "sh-triannulus-fish":        [0, 22],
  "sh-lakeshore-winkle":       [-10, 22],
  "sh-shell-sept":             [0, -24],
  "sh-ieuan-beating":          [0, -24],
  "sh-emlyn-parley":           [0, -24],
  "sh-helical-coins":          [0, 24],
  "sh-star-paxton":            [0, -24],
  "sh-cathy-hardaway":         [6, 22],
  "sh-garage-limousine":       [8, 24],
  "sh-millie-tapes":           [0, 22],
  "sh-evict-nick":             [-6, -24],
  "sh-strip-lupine":           [-10, -24],
  "sh-forest-portal":          [6, 24],
  "sh-will-arrest":            [-8, -24],
  "sh-warped-lakeshore":       [8, -24],
  "sh-return-splits":          [0, -24],
  "sh-garden-zwart":           [6, -24],
  "sh-cellar-nicholas":        [0, -24],
  "sh-geas-motherhood":        [6, 24],
  "sh-millie-photo":           [-14, -24],
  "sh-duel-prep":              [0, 22],
  "sh-george-challenge":       [0, 22],
  "sh-manjushri-spire":        [-14, -24],
  "sh-riverman-battle":        [-14, 24],
  "sh-nicholas-capture":       [-4, -24],
  "sh-letter44-home":          [14, -24],
  "sh-bax-dead":               [4, -24],
  "sh-george-vanished":        [-10, -24],
  "sh-compiler-note":          [-22, -24],
};

const LINK_LAYOUT = {
  "lnk-murray-geas":         { channel: "bottom", curve: -28 },
  "lnk-martha-rivermen":     { channel: "bottom" },
  "lnk-ambrosius-opal":      { channel: "bottom" },
  "lnk-nicholas-trunk":      { channel: "top" },
  "lnk-funeral-iron-mike":   { channel: "inline" },
  "lnk-ted-ring-beating":    { channel: "inline" },
  "lnk-winkle-midnight":     { channel: "top" },
  "lnk-spire-corroborated":  { channel: "bottom" },
  "lnk-strip-july-drift":    { channel: "bottom" },
  "lnk-lakeshore-splits":    { channel: "inline" },
  "lnk-fox-sword-manjushri": { channel: "top", curve: -52 },
  "lnk-l33-l34-retrograde":  { channel: "inline" },
  "lnk-nick-unmasked":       { channel: "top" },
  "lnk-l41-l42-simultaneous": { channel: "inline" },
  "lnk-l44-empty-locker":    { channel: "bottom" },
};

const ACTOR_COLOR = {
  bax:      "#9c3543",
  zwart:    "#7c4d6b",
  martha:   "#2b7a57",
  thelma:   "#5c7a64",
  george:   "#4e6d8a",
  millie:   "#286d8a",
  winkle:   "#b57d18",
  doris:    "#875a2b",
  shell:    "#5c6b57",
  orizia:   "#7a4f66",
  lupine:   "#6b4b3e",
  nicholas: "#5b5368",
  compiler: "#646464",
};

const PRESET_FIT = {
  "sh-reading-order":  false,
  "sh-house-portals":  true,
  "sh-counter-voices": true,
  "sh-climax-window":  true,
};

const TOUR_TINT = {
  "tl-tour-01": "#7d3832",
  "tl-tour-02": "#9c3543",
  "tl-tour-03": "#7c4d6b",
  "tl-tour-04": "#2b7a57",
  "tl-tour-05": "#4e6d8a",
  "tl-tour-06": "#2e7e8f",
  "tl-tour-07": "#b57d18",
  "tl-tour-08": "#6b4b3e",
  "tl-tour-09": "#875a2b",
  "tl-tour-10": "#7a4f66",
  "tl-tour-11": "#286d8a",
};

const REGION_BOX = {
  "tl-reg-1": [150, 72, 270, 828],
  "tl-reg-2": [420, 72, 360, 828],
  "tl-reg-3": [780, 72, 390, 828],
  "tl-reg-4": [1170, 72, 210, 828],
};

function buildTimeline(outBase) {
  const { group, sheet } = loadSheetSource(GROUP_ID, SHEET_ID);
  const chron = group.chronology;
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const st = buildSourceIndex(group, sheet.sources);

  const tracks = scopeFilter(chron.tracks, sheet.scope.track_ids).map((tr) => ({
    id: tr.id,
    label: tr.label,
    sublabel: tr.sublabel,
    kind: tr.kind,
    tint: TRACK_TINT[tr.id],
  }));

  const axis = {
    ticks: sheet.axis_marks.map((ax) => ({
      t: ax.t,
      segment: AXIS_SEGMENT[ax.id],
      label: ax.label,
      major: Boolean(ax.major),
    })),
  };

  const eras = scopeFilter(chron.eras, sheet.scope.era_ids).map((e) => ({
    id: e.id,
    label: e.label,
    shortLabel: sheet.wording.era_labels[e.id],
    dates: e.dates,
    t0: e.t0,
    t1: e.t1,
    segment: ERA_SEGMENT[e.id],
    kind: e.kind,
  }));

  const events = scopeFilter(chron.events, sheet.scope.event_ids).map((e) => ({
    id: e.id,
    name: e.name,
    track: e.track_id,
    t: e.t,
    ...(EVENT_OFFSET[e.id] ? { offset: EVENT_OFFSET[e.id] } : {}),
    readingOrder: e.reading_order,
    date: e.calendar_date,
    axisLabel: sheet.wording.event_axis_labels[e.id],
    ...(e.major ? { major: true } : {}),
    kind: e.kind,
    ...(e.certainty !== "canonical" ? { certainty: e.certainty } : {}),
    books: e.books,
    actors: eventActors(group, SHEET_ID, e),
    locator: e.locator,
    refs: st.refs(e.refs),
    note: e.note,
  }));

  const spans = scopeFilter(chron.spans, sheet.scope.span_ids).map((sp) => ({
    id: sp.id,
    label: sp.label,
    track: sp.track_id,
    t0: sp.t0,
    t1: sp.t1,
    kind: sp.kind,
    books: sp.books,
    actors: eventActors(group, SHEET_ID, sp),
    note: sp.note,
  }));

  const links = chron.links.map((lk) => {
    const lay = LINK_LAYOUT[lk.id] || { channel: "inline" };
    return {
      from: lk.from_id,
      to: lk.to_id,
      kind: lk.kind,
      channel: lay.channel,
      ...(lay.curve !== undefined ? { curve: lay.curve } : {}),
      label: lk.label,
      certainty: lk.certainty,
      books: lk.books,
      locator: lk.locator,
      refs: st.refs(lk.refs),
      note: lk.note,
    };
  });

  const geography = {
    chart: "timeline",
    archetype: "chronicle",
    brief: sheet.brief,
    cartouche: [700, 36],
    calendar: chron.calendar_label,
    note: sheet.note,
    sources: st.list,
    scale: SCALE,
    axis,
    eras,
    tracks,
    spans,
    events,
    links,
    chronology: {
      basis: chron.calendar_basis,
      uncertainty: chron.uncertainty_note,
      travel: chron.travel_note,
      refs: st.refs(chron.refs),
    },
    dynamic: {
      defaultProjection: sheet.default_projection,
      projections: sheet.projections,
      timeUnit: sheet.time_unit,
      actors: sheet.actors.map((a) => ({
        id: a.id,
        label: a.label,
        color: ACTOR_COLOR[a.id],
        kind: a.kind,
      })),
      presets: sheet.presets.map((p) => ({
        id: p.id,
        label: p.label,
        note: p.note,
        ...(p.projection ? { projection: p.projection } : {}),
        ...(p.track_ids ? { trackIds: p.track_ids } : {}),
        ...(p.domain ? { domain: p.domain } : {}),
        fitAxes: Boolean(PRESET_FIT[p.id]),
      })),
    },
  };

  const evById = new Map(events.map((e) => [e.id, e]));
  const letterItemSet = new Set(group.structures.items.map((i) => i.id));
  const bookSt = buildSourceIndex(group);

  const routes = sheetTours(group, SHEET_ID).map((tour) => {
    const visits = tour.stops.map((v) => {
      const ev = evById.get(v.event_id);
      if (!ev) throw new Error(`Unknown timeline event id: ${v.event_id}`);
      for (const lk of v.links || []) {
        const m = String(lk.hash || "").match(/^#sorcerers-house-letters\?item=(.+)$/);
        if (!m || !letterItemSet.has(m[1])) {
          throw new Error(`Invalid cross-sheet link in timeline route: ${lk.hash}`);
        }
      }
      return {
        id: v.id,
        place: ev.name,
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: bookSt.refs(v.refs),
        ...(v.links && v.links.length ? { links: v.links } : {}),
      };
    });
    return {
      name: tour.name,
      ...(tour.major ? { major: true } : {}),
      ...(TOUR_TINT[tour.id] ? { tint: TOUR_TINT[tour.id] } : {}),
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
    limits: sheet.books[0].limits,
    sources: bookSt.list,
    routes,
  };

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(sheet.region_labels.map((reg) => [reg.label, REGION_BOX[reg.id]])),
  };

  const map = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: sheet.companion,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

if (require.main === module) {
  const result = buildTimeline(process.argv[2]);
  if (result && typeof result === "object") {
    console.log(JSON.stringify(result));
  }
}

module.exports = { buildTimeline };
