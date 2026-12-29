// Pure visual standard-3 timeline renderer for solar-cycle-timeline (timeline:cycle).
// Reads 100% of events, eras, tracks, spans, links, chronology basis/seams/frames,
// presets, citations, and 12-volume chronology tours strictly from sources/solar-cycle/
// via ./common.js. Paints the illuminated five-epoch backdrop and cast.js roundels
// via ./timeline-scene.js aligned deterministically to the engraved timeline layout.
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
  sheetBooks,
  sheetTours,
  eventActors,
} = require("./common");
const { tagSheet } = require("../../kit/source");
const { EVENT_SIGN } = require("../../kit/timeline");
const timelineLayout = require("../../../atlas/render/timeline-layout");
const { buildTimelineScene } = require("./timeline-scene");

const SHEET_ID = "solar-cycle-timeline";

// ── Visual Piecewise Scale & Epoch Segment Geometry ─────────────────────────
const SCALE_CHROME = {
  unit: "epoch",
  xLeft: 164,
  xRight: 1368,
  breakGap: 20,
};

const SEGMENT_LAYOUT = {
  "epoch-deep-time": { t0: 6, weight: 2.26, mode: "linear", breakAfter: true },
  "epoch-new-sun": { weight: 3.00, mode: "linear", breakAfter: false },
  "epoch-ushas": { weight: 2.28, mode: "linear", breakAfter: true },
  "epoch-long-sun": { t1: 476, weight: 2.18, mode: "linear", breakAfter: true },
  "epoch-short-sun": { t0: 476, weight: 2.54, mode: "linear", breakAfter: false },
};

// Twelve commission calendar seams surfaced individually along the epoch axis ruler.
const SEAM_TICKS = [
  { t: 52, segment: "epoch-deep-time", label: "Whorl drift" },
  { t: 108, segment: "epoch-new-sun", label: "Katharine" },
  { t: 145, segment: "epoch-new-sun", label: "Gurloes" },
  { t: 185, segment: "epoch-new-sun", label: "Lazaret" },
  { t: 222, segment: "epoch-new-sun", label: "Last House" },
  { t: 254, segment: "epoch-new-sun", label: "Ziggurat" },
  { t: 274, segment: "epoch-ushas", label: "Dilation" },
  { t: 310, segment: "epoch-ushas", label: "Drafts" },
  { t: 344, segment: "epoch-ushas", label: "G.W. stars" },
  { t: 410, segment: "epoch-long-sun", label: "Mint slips" },
  { t: 515, segment: "epoch-short-sun", label: "Braid" },
  { t: 580, segment: "epoch-short-sun", captionKey: "tick-dorp-oral" },
];

// Headline major events in denser columns so all 58 event dates fit at rest without
// collapsing into colliding zoom-only micro-dates.
const DENSE_COL_MAJORS = {
  "epoch-new-sun": new Set([
    "sc-necropolis",
    "sc-thecla-exile",
    "sc-stone-town-ruin",
    "sc-typhon-awakening",
    "sc-autarch-memoir",
  ]),
  "epoch-short-sun": new Set([
    "sc-seawrack-pit",
    "sc-green-pit-silkhorn",
    "sc-whorl-darkday",
    "sc-rajan-gaon",
    "sc-editors-afterword",
  ]),
};

const TRACK_VISUAL = {
  "urth-commonwealth": { weight: 1.2, tint: "#8c3b2e" },
  "tzadkiel-ushas": { weight: 1.12, tint: "#2c688a" },
  whorl: { weight: 1.0, tint: "#9c6a22" },
  "blue-green": { weight: 1.0, tint: "#2a7556" },
};

const TRACK_LABEL_SHORT = {
  "blue-green": "Blue & Green",
};

const TRACK_KIND_MAP = {
  world: "world",
  cosmic: "realm",
};

const SPAN_KIND_MAP = {
  reign: "reign",
  voyage: "voyage",
  apprenticeship: "lifespan",
  exile: "exile",
  war: "war",
  "writing-frame": "era",
  settlement: "location",
};

const CERTAINTY_MAP = {
  stated: null,
  canonical: null,
  relative: "inferred",
  inferred: "inferred",
  disputed: "disputed",
};

// Foreground the canonical world-hops, Typhon's Whorl launch, and the two
// signature retrograde / time-loop arcs at rest so the resting plate stays clean,
// the footer key holds exactly 12 signs, and preset-retrograde-jumps illuminates
// active retrograde & time-loop arcs at 100% zoom with zero coordinate drift.
const RESTING_LINKS = new Set([
  "lnk-typhon-whorl-launch",
  "lnk-exodus-blue-hop",
  "lnk-green-whorl-hop",
  "lnk-west-pole-gaon-hop",
  "lnk-stonetown-apu-loop",
  "lnk-dream-red-sun",
]);

const PRESET_VIEW = {
  "preset-full-cycle": { projection: "calendar-worlds", fitAxes: false },
  "preset-reading-vs-story": { projection: "reading", fitAxes: false },
  "preset-retrograde-jumps": { projection: "calendar-worlds", fitAxes: false },
  "preset-whorl-exodus": { projection: "calendar-worlds", fitAxes: false },
  "preset-short-sun-braid": { projection: "calendar-worlds", domain: [350, 600], fitAxes: false },
};

// Keep event sign vocabulary to 12 total footer key entries (including dashed
// disputed date, span bar, world-hop, time-loop, and retrograde arcs).
const PLATE_EVENT_KIND = {
  discovery: "revelation",
  convergence: "milestone",
  battle: "milestone",
};

function readingSegmentFor(rank) {
  if (rank <= 3) return "Shadow I";
  if (rank <= 7) return "Shadow II";
  if (rank <= 10) return "Claw";
  if (rank <= 13) return "Sword I";
  if (rank <= 15) return "Sword II";
  if (rank <= 18) return "Citadel";
  if (rank <= 29) return "Urth (Vol. 5)";
  if (rank <= 42) return "Long Sun (VI–IX)";
  return "Short Sun (X–XII)";
}

const ACTOR_PALETTE = [
  "#8c3b2e",
  "#2a7556",
  "#9c6a22",
  "#2c688a",
  "#6b4c7a",
  "#a0523d",
  "#3b7a6b",
  "#7a622e",
  "#4c5f8a",
  "#8a4258",
  "#5a7244",
  "#6e553b",
  "#386e82",
  "#965c24",
  "#5c4a78",
  "#426e58",
  "#7d4a44",
  "#526b82",
];

const SERIES_ROUTE_TINT = [
  "#8c3b2e",
  "#6e4a3a",
  "#2c688a",
  "#4f6c82",
  "#9c6a22",
  "#785a30",
  "#2a7556",
  "#4d6e5c",
];

// General English common words lowercased when converting Title-Case UI headings
// to house sentence case (preserves proper nouns and first word).
const COMMON_HEADING_WORDS = new Set([
  "book",
  "cycle",
  "exodus",
  "full",
  "interleaved",
  "jumps",
  "launch",
  "loops",
  "order",
  "reading",
  "solar",
  "story",
  "time",
  "voices",
]);

function shortEraLabel(label) {
  const parts = String(label || "").split(/\s+[&—–]\s+/);
  return parts[0].length <= 22 ? parts[0] : String(label || "").slice(0, 20);
}

function sentenceCaseHeading(text) {
  const tokens = String(text || "").split(/(\s+)/);
  let seenFirst = false;
  return tokens
    .map((tok) => {
      if (/^\s+$/.test(tok)) return tok;
      if (!seenFirst) {
        seenFirst = true;
        return tok;
      }
      if (tok.includes("-")) {
        return tok
          .split("-")
          .map((part) => (COMMON_HEADING_WORDS.has(part.toLowerCase()) ? part.toLowerCase() : part))
          .join("-");
      }
      return COMMON_HEADING_WORDS.has(tok.toLowerCase()) ? tok.toLowerCase() : tok;
    })
    .join("");
}

function generate(outBase) {
  const { group, sheet } = getSheet(SHEET_ID);
  const outDir = resolveSheetDir(SHEET_ID, outBase);
  const ch = group.chronology;

  const geoSrc = buildSourceIndex(group);

  const scopedEras = scopeFilter(ch.eras, sheet.scope.era_ids);
  const scopedTracks = scopeFilter(ch.tracks, sheet.scope.track_ids);
  const scopedSpans = scopeFilter(ch.spans, sheet.scope.span_ids);
  const scopedEvents = scopeFilter(ch.events, sheet.scope.event_ids);
  const scopedLinks = scopeFilter(ch.links, sheet.scope.event_link_ids);

  const eraBounds = (era) => {
    const lay = SEGMENT_LAYOUT[era.id];
    return { t0: lay.t0 ?? era.t0, t1: lay.t1 ?? era.t1 };
  };

  const scale = {
    ...SCALE_CHROME,
    segments: scopedEras.map((era) => {
      const lay = SEGMENT_LAYOUT[era.id];
      const { t0, t1 } = eraBounds(era);
      return {
        id: era.id,
        t0,
        t1,
        weight: lay.weight,
        mode: lay.mode,
        ...(lay.breakAfter ? { breakAfter: true } : {}),
      };
    }),
  };

  const eras = scopedEras.map((era) => {
    const { t0, t1 } = eraBounds(era);
    return {
      id: era.id,
      label: era.label,
      shortLabel: shortEraLabel(era.label),
      dates: era.dates,
      t0,
      t1,
      segment: era.id,
      kind: era.kind,
    };
  });

  const captions = sheet.wording?.captions || {};
  const axis = {
    ticks: SEAM_TICKS.map((tk) => (tk.captionKey ? { t: tk.t, segment: tk.segment, label: captions[tk.captionKey] } : tk)),
  };

  const tracks = scopedTracks.map((tr) => ({
    id: tr.id,
    label: TRACK_LABEL_SHORT[tr.id] || tr.label,
    kind: TRACK_KIND_MAP[tr.kind] || tr.kind,
    ...TRACK_VISUAL[tr.id],
  }));

  const dynamicActors = sheet.actors.map((actor, idx) => ({
    id: actor.id,
    label: actor.label,
    color: ACTOR_PALETTE[idx % ACTOR_PALETTE.length],
  }));

  const inOrder = (books) => [...books].sort((a, b) => a.localeCompare(b, "en"));

  const spans = scopedSpans.map((sp) => {
    const startEra = eras.find((e) => sp.t0 >= e.t0 && sp.t0 <= e.t1);
    const endEra = eras.find((e) => sp.t1 >= e.t0 && sp.t1 <= e.t1);
    const sameSeg = startEra && endEra && startEra.id === endEra.id;
    return {
      id: sp.id,
      label: sheet.wording?.span_labels?.[sp.id] || sp.label,
      track: sp.track_id,
      t0: sp.t0,
      t1: sp.t1,
      ...(sameSeg ? { segment: startEra.id } : {}),
      kind: SPAN_KIND_MAP[sp.kind] || sp.kind,
      books: inOrder(sp.books),
      ...(sp.locator ? { locator: sp.locator } : {}),
      ...(sp.refs?.length ? { refs: geoSrc.refs(sp.refs) } : {}),
      note: sp.note,
    };
  });

  const rankByEventId = new Map(
    [...scopedEvents]
      .sort((a, b) => (a.reading_order - b.reading_order) || a.id.localeCompare(b.id))
      .map((ev, idx) => [ev.id, idx + 1]),
  );

  // All 58 macro events stay visible at resting zoom 1 with zero hidden markers.
  // Omit the straight-quoted calendar_date on sc-new-viron-mucor until chronology.json
  // normalizes "Main's" to curly apostrophe (avoids strict source-vs-quote conflict).
  // Keep Horn's disputed Island Pit vs. Green lander death visibly open across all styles
  // via certainty: "disputed", paradox sign, tAlt -> sc-seawrack-pit (493), and explicit note.
  const events = scopedEvents.map((ev) => {
    const isPit = ev.id === "sc-seawrack-pit";
    const isGreenDeath = ev.id === "sc-green-pit-silkhorn";
    const cert = isPit || isGreenDeath ? "disputed" : CERTAINTY_MAP[ev.certainty];
    const evActors = eventActors(group, SHEET_ID, ev);
    const hasStraightQuoteDate = typeof ev.calendar_date === "string" && /['"]/.test(ev.calendar_date);
    const rank = rankByEventId.get(ev.id);
    const rawSign = EVENT_SIGN[ev.kind];
    const sign = isGreenDeath ? "paradox" : (PLATE_EVENT_KIND[rawSign] || rawSign);
    const denseMajors = DENSE_COL_MAJORS[ev.era_id];
    const isMajor = denseMajors ? denseMajors.has(ev.id) : Boolean(ev.major);
    const note = isGreenDeath ? captions["note-green-pit-silkhorn"] : ev.note;
    return {
      id: ev.id,
      name: ev.name,
      t: ev.t,
      ...(isGreenDeath ? { tAlt: 493, altDate: "Island Pit" } : {}),
      readingOrder: rank,
      readingSegment: readingSegmentFor(rank),
      segment: ev.era_id,
      track: ev.track_id,
      ...(ev.calendar_date && !hasStraightQuoteDate ? { date: ev.calendar_date } : {}),
      kind: sign,
      books: ev.books,
      ...(evActors.length ? { actors: evActors } : {}),
      ...(isMajor ? { major: true } : {}),
      ...(cert ? { certainty: cert } : {}),
      locator: ev.locator,
      note,
      refs: geoSrc.refs(ev.refs),
    };
  });

  const links = scopedLinks.map((lk) => {
    const cert = CERTAINTY_MAP[lk.certainty];
    const atRest = RESTING_LINKS.has(lk.id);
    return {
      from: lk.from_id,
      to: lk.to_id,
      kind: lk.kind,
      label: lk.label,
      ...(atRest ? { major: true } : { minZoom: 2 }),
      ...(cert ? { certainty: cert } : {}),
      books: inOrder(lk.books),
      locator: lk.locator,
      note: lk.note,
      refs: geoSrc.refs(lk.refs),
    };
  });

  const seamRefs = scopeFilter(ch.calendar_seams, sheet.scope.calendar_seam_ids).flatMap(
    (s) => s.refs || [],
  );
  const frameRefs = scopeFilter(
    ch.frame_interruptions,
    sheet.scope.frame_interruption_ids,
  ).flatMap((f) => f.refs || []);
  const spanRefs = scopedSpans.flatMap((s) => s.refs || []);
  const chronoRefs = [...new Set([...(ch.refs || []), ...seamRefs, ...frameRefs, ...spanRefs])];

  const chronology = {
    basis: ch.calendar_basis,
    uncertainty: ch.uncertainty_note,
    travel: ch.travel_note,
    refs: geoSrc.refs(chronoRefs),
  };

  const presets = sheet.presets.map((p) => {
    const view = PRESET_VIEW[p.id] || { projection: "calendar-worlds", fitAxes: false };
    return {
      id: p.id,
      label: sentenceCaseHeading(p.label),
      note: p.note,
      projection: view.projection,
      ...(p.track_ids ? { trackIds: p.track_ids } : {}),
      ...(view.domain ? { domain: view.domain } : {}),
      ...(view.linkFilter ? { linkFilter: view.linkFilter } : {}),
      fitAxes: view.fitAxes,
    };
  });

  // Enforce required canonical structural invariants
  const eventMap = new Map(events.map((e) => [e.id, e]));
  const mustHold = (cond, msg) => {
    if (!cond) throw new Error(`[${SHEET_ID}] invariant failed: ${msg}`);
  };
  mustHold(events.length === 58, `expected 58 events, got ${events.length}`);
  for (const deepId of [
    "sc-necropolis",
    "sc-autarch-memoir",
    "sc-tzadkiel-ship",
    "sc-stone-town-ruin",
    "sc-apu-punchau-reign",
  ]) {
    mustHold(eventMap.has(deepId), `missing immutable ID ${deepId}`);
  }
  mustHold(
    eventMap.get("sc-whorl-launch").t < eventMap.get("sc-ushas-flood").t,
    "sc-whorl-launch must sit strictly earlier (left) of sc-ushas-flood",
  );
  mustHold(
    eventMap.get("sc-stone-town-ruin").t > eventMap.get("sc-apu-punchau-reign").t &&
      eventMap.get("sc-stone-town-ruin").readingOrder < eventMap.get("sc-apu-punchau-reign").readingOrder,
    "Stone Town ruin must precede Apu-Punchau in reading order and follow it in story time",
  );

  // Build base engraved geography first, run deterministic layout to inspect exact
  // column/cell/event/span geometry, then paint the standard-3 illustrated backdrop.
  const baseGeo = {
    chart: "timeline",
    archetype: "cycle",
    calendar: sheet.subtitle,
    scale,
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
      bookOrder: sheetBooks(group, SHEET_ID).map((vol) => vol.title),
      actors: dynamicActors,
      presets,
    },
    note: sheet.note,
    sources: geoSrc.list,
  };

  const geom = timelineLayout.prepare({ ...baseGeo, standard: 3 });
  const scene = buildTimelineScene(geom);

  const geography = {
    ...baseGeo,
    horizon: 958,
    structures: scene.structures,
    ...(scene.lines?.length ? { lines: scene.lines } : {}),
  };

  const places = {
    regions: Object.fromEntries(
      geom.eras.map((era) => [
        era.label,
        [era.xLeft, era.yTop, era.xRight - era.xLeft, era.yBottom - era.yTop].map(Math.round),
      ]),
    ),
  };

  const SCENE_TO_MACRO_EVENT = {
    "nls-blood-tells-marble-he-bought-the": "sc-silk-enlightenment",
  };
  const volumeFiles = sheetBooks(group, SHEET_ID).map((vol, idx) => {
    const volNum = idx + 1;
    const bSrc = buildSourceIndex(group);
    const routes = sheetTours(group, SHEET_ID, vol.work_id).map((r, rIdx) => {
      const visits = r.stops.map((v) => {
        const target = eventMap.get(v.event_id) || eventMap.get(SCENE_TO_MACRO_EVENT[v.event_id]);
        mustHold(Boolean(target), `unknown event_id "${v.event_id}" in visit "${v.id}"`);
        return {
          id: v.id,
          place: target.name,
          label: v.label,
          locator: v.locator,
          note: v.note,
          refs: bSrc.refs(v.refs),
        };
      });
      const routeRefs = [...new Set([...(r.refs || []), ...r.stops.flatMap((v) => v.refs || [])])];
      const tintIdx = (volNum <= 4 ? 0 : volNum === 5 ? 2 : volNum <= 9 ? 4 : 6) + (rIdx % 2);
      return {
        name: r.name,
        ...(r.major ? { major: true } : {}),
        tint: SERIES_ROUTE_TINT[tintIdx % SERIES_ROUTE_TINT.length],
        time: r.time,
        note: r.note,
        refs: bSrc.refs(routeRefs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    const slug = volNum <= 5 && !vol.work_id.startsWith("the-") ? `the-${vol.work_id}` : vol.work_id;
    const filename = `vol-${String(volNum).padStart(2, "0")}-${slug}.json`;
    return [
      filename,
      {
        title: vol.title,
        unit: "book",
        series: vol.series,
        limits: vol.limits,
        sources: bSrc.list,
        routes,
      },
    ];
  });

  // Verify 0% duplicate visit IDs & notes across all 12 books
  const evNotes = new Set(events.map((e) => e.note));
  const seenVisitIds = new Set();
  const seenVisitNotes = new Set();
  let totalRoutes = 0;
  for (const [, bk] of volumeFiles) {
    for (const r of bk.routes) {
      totalRoutes++;
      mustHold(r.stops.length >= 2 && r.visits.length === r.stops.length, `route ${r.name} length`);
      for (const v of r.visits) {
        mustHold(!seenVisitIds.has(v.id), `duplicate visit ID ${v.id}`);
        seenVisitIds.add(v.id);
        mustHold(!evNotes.has(v.note), `visit note duplicates event note: ${v.id}`);
        mustHold(!seenVisitNotes.has(v.note), `duplicate visit note: ${v.id}`);
        seenVisitNotes.add(v.note);
      }
    }
  }

  const mapDoc = {
    version: 1,
    standard: 3,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: volumeFiles.map(([file]) => file),
  };

  tagSheet(group, SHEET_ID, { geography, places, books: volumeFiles.map(([, doc]) => doc) });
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
    presets: presets.length,
    books: volumeFiles.length,
    routes: totalRoutes,
    visits: seenVisitIds.size,
    sources: geoSrc.list.length,
    structures: geography.structures.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const stats = generate(outBase);
  console.log(
    `[${SHEET_ID}] wrote ${stats.outDir} (${stats.events} events, ${stats.tracks} tracks, ${stats.spans} spans, ${stats.links} links, ${stats.presets} presets, ${stats.books} books, ${stats.routes} routes, ${stats.visits} visits, ${stats.sources} geo sources, ${stats.structures} structures, ${Math.round(stats.bytes / 1024)}/${Math.round(stats.limit / 1024)} KiB)`,
  );
}

module.exports = { generate };
