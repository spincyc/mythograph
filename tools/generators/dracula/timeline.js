// Pure visual timeline renderer for dracula-timeline (timeline:braid).
// Reads 100% of events, eras, tracks, spans, links, calendar seams,
// frame interruptions, citations, and 5 timeline tours strictly from
// sources/dracula/ via ./common.js. Holds ONLY visual piecewise scale
// geometry, track order/tints/sublabels, link routing, zoom tiers,
// preset view parameters, actor/route palettes, and region camera boxes.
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
  curly,
  sheetTours,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");

const SHEET_ID = "dracula-timeline";
const { say } = sheetWords(getGroup(), SHEET_ID);

// ── Visual Piecewise Scale Geometry (1400 x 960 plate) ──────────────────────
const SCALE_CHROME = {
  unit: "day",
  xLeft: 168,
  xRight: 1368,
  breakGap: 18,
};

// Piecewise expansion gives dense early May, August Whitby, September
// transfusions, and early October London raids comfortable room while
// compressing the quiet June/July/Varna spans and inserting an explicit //
// serrated break before Jonathan's seven-years-later Closing Note.
const SCALE_SEGMENTS = [
  { id: "castle-early", t0: 120, t1: 129, weight: 0.85, mode: "linear" },
  { id: "castle-mid", t0: 129, t1: 146, weight: 1.14, mode: "linear" },
  { id: "castle-june", t0: 146, t1: 182, weight: 0.72, mode: "linear" },
  { id: "whitby-july", t0: 182, t1: 221.4, weight: 0.90, mode: "linear" },
  { id: "whitby-cliff", t0: 221.4, t1: 223.6, weight: 0.62, mode: "linear" },
  { id: "whitby-aug2", t0: 223.6, t1: 243.5, weight: 0.86, mode: "linear" },
  { id: "siege-blood", t0: 243.5, t1: 262, weight: 1.62, mode: "linear" },
  { id: "siege-late", t0: 262, t1: 275.5, weight: 0.74, mode: "linear" },
  { id: "oct-escape", t0: 275.5, t1: 277.8, weight: 0.62, mode: "linear" },
  { id: "oct-varna", t0: 277.8, t1: 299.5, weight: 0.77, mode: "linear" },
  { id: "pincer-chase", t0: 299.5, t1: 312, weight: 2.08, mode: "linear", breakAfter: true },
  { id: "epilogue-note", t0: 320, t1: 330, weight: 0.72, mode: "linear" },
];

// Uniform baseline: every displayed tick uses major: true so labels share one crisp line.
const AXIS_TICKS = [
  { t: 121, segment: "castle-early", label: "1 May", major: true },
  { t: 135, segment: "castle-mid", label: say("15-may"), major: true },
  { t: 152, segment: "castle-june", label: say("1-june"), major: true },
  { t: 182, segment: "castle-june", label: "1 July", major: true },
  { t: 213, segment: "whitby-july", label: "1 Aug", major: true },
  { t: 227, segment: "whitby-aug2", label: say("15-aug"), major: true },
  { t: 244, segment: "siege-blood", label: "1 Sept", major: true },
  { t: 258, segment: "siege-blood", label: say("15-sept"), major: true },
  { t: 274, segment: "siege-late", label: "1 Oct", major: true },
  { t: 288, segment: "oct-varna", label: "15 Oct", major: true },
  { t: 305, segment: "pincer-chase", label: "1 Nov", major: true },
  { t: 327, segment: "epilogue-note", label: "+7 yrs", major: true },
];

const TRACK_ORDER = [
  "harker-east",
  "whitby-london-women",
  "seward-vanhelsing",
  "dracula-cargo",
];

// Luminous jewel palette calibrated for crisp legibility on both
// parchment (#f6ead0) and dark relief (#0d1f33) grounds (incl. inline tags).
const TRACK_VISUAL = {
  "harker-east": {
    displayLabel: "Jonathan & Launch",
    sublabel: say("castle-steam-launch"),
    ribbonLabel: "Jonathan",
    kind: "realm",
    weight: 1.18,
    tint: "#4b8cd6",
  },
  "whitby-london-women": {
    displayLabel: "Mina, Lucy & Carriage",
    sublabel: say("whitby-veresti-dash"),
    ribbonLabel: say("mina-lucy"),
    kind: "thread",
    weight: 1.18,
    tint: "#d46c9b",
  },
  "seward-vanhelsing": {
    displayLabel: say("van-helsing-crew"),
    sublabel: say("seward-arthur-quincey"),
    ribbonLabel: say("doctors-peers"),
    kind: "thread",
    weight: 1.15,
    tint: "#35a292",
  },
  "dracula-cargo": {
    displayLabel: "Dracula & Earth Boxes",
    sublabel: say("50-transylvanian-boxes"),
    ribbonLabel: "Dracula",
    kind: "realm",
    weight: 1.18,
    tint: "#de5a50",
  },
};

const SPAN_KIND_MAP = {
  captivity: "exile",
  voyage: "voyage",
  sojourn: "location",
  watch: "era",
  pursuit: "war",
};

const EVENT_KIND_MAP = {
  travel: "milestone",
  "turning-point": "convergence",
  revelation: "revelation",
  crisis: "battle",
  deception: "divergence",
  bond: "convergence",
  record: "discovery",
  logistics: "milestone",
  clash: "battle",
  voyage: "milestone",
  arrival: "milestone",
  death: "death",
  attack: "battle",
  clue: "discovery",
  seam: "apocalypse",
  medical: "milestone",
  climax: "death",
  action: "battle",
  epilogue: "apocalypse",
};

const EVENT_KIND_OVERRIDE = {
  "ev-demeter-wreck": "battle",
  "ev-wolf-mrs-westenra": "death",
  "ev-fire-and-blood": "death",
  "ev-manifold-reunion": "convergence",
  "ev-three-prongs": "convergence",
  "ev-closing-note": "apocalypse",
};

// Keep all four blood transfusions at equal dot weight so #1 matches #2–#4.
const EVENT_MAJOR_OVERRIDE = {
  "ev-transfusion-1": false,
};

const EVENT_DISPLAY_NAME = {
  "ev-borgo-caleche": "Bistritz & Borgo",
  "ev-exeter-verify": say("diary-confirmed"),
  "ev-seward-renfield": say("seward-records-renfield"),
  "ev-boxes-arrive-castle": "50 empty boxes for earth",
  "ev-transfusion-1": "Blood #1: Arthur",
  "ev-transfusion-2": "#2: Seward",
  "ev-transfusion-3": "#3: Van Helsing",
  "ev-transfusion-4": "#4: Quincey",
  "ev-wolf-mrs-westenra": "Bersicker attack; Mrs. Westenra dies",
  "ev-lucy-dies": "Lucy dies (Hawkins: 18 Sept)",
  "ev-fire-and-blood": "Mina blood-bond; Renfield & fire",
  "ev-borgo-sunset": "Borgo sunset: Dracula & Quincey die",
  "ev-closing-note": "7 yrs later: safe copies only",
};

const EVENT_DISPLAY_DATE = {
  "ev-borgo-caleche": say("3-5-may"),
  "ev-closing-note": say("7-yrs-1890"),
};

// Keep every link on solid causal or dotted foreshadow styles so zero
// un-legendized mid-arc diamond badges appear on the plate.
const LINK_KIND_MAP = {
  cause: "causal",
  sequence: "causal",
  synchrony: "foreshadow",
  deception: "foreshadow",
  payoff: "causal",
  telepathy: "foreshadow",
  frame: "foreshadow",
};

const CERTAINTY_MAP = {
  canonical: "canonical",
  stated: "canonical",
  inferred: "inferred",
  relative: "inferred",
  disputed: "disputed",
};

// Curated arc curvature keeps all 12 links clear of event labels, stems, and span pills.
const LINK_VISUAL = {
  "clnk-shovel-scar": { curve: -185 },
  "clnk-demeter-whitby": { curve: 32 },
  "clnk-boxes-renfield": { curve: 72 },
  "clnk-postdated-mina": { curve: -145 },
  "clnk-trans1-4": { curve: -58 },
  "clnk-lucy-stake": { curve: 68 },
  "clnk-exeter-manifold": { curve: -36 },
  "clnk-fire-safe": { curve: 305 },
  "clnk-sweep-escape": { curve: -132 },
  "clnk-trance-galatz": { curve: -95 },
  "clnk-galatz-pincer": { curve: 0 },
  "clnk-seam-frame": { curve: -172 },
};

// Show all 38/38 scoped events labeled cleanly at resting overview (z1).
const EVENT_MIN_ZOOM = new Set();

// Visual column framing removes the double-border 1–5 July gap and aligns
// the five era panels seamlessly with the piecewise ruler segments.
const ERA_VISUAL = {
  "era-transylvania": { t0: 120, t1: 182, dates: say("1-may-30-june-1893") },
  "era-whitby": { t0: 182, t1: 243.5, dates: say("1-july-31-aug-1893") },
  "era-siege": { t0: 243.5, t1: 273.5, dates: say("1-30-sept-1893") },
  "era-pursuit": { t0: 273.5, t1: 312, dates: say("1-oct-6-nov-1893") },
  "era-note": { t0: 320, t1: 330, dates: say("closing-note-1890"), shortLabel: "Closing Note" },
};

const EVENT_OFFSET = {
  "ev-munich-depart": [26, -24],
  "ev-borgo-caleche": [0, 24],
  "ev-shave-mirror": [4, -24],
  "ev-three-proposals": [0, -24],
  "ev-boxes-arrive-castle": [-10, -24],
  "ev-shovel-escape": [0, -24],
  "ev-demeter-sails": [26, 24],
  "ev-demeter-wreck": [-4, -24],
  "ev-swales-dead": [6, 24],
  "ev-lucy-cliff": [8, -24],
  "ev-boxes-rail-london": [-14, -24],
  "ev-harker-wedding": [0, 24],
  "ev-transfusion-1": [-4, -24],
  "ev-wolf-mrs-westenra": [-4, 24],
  "ev-lucy-dies": [-6, -24],
  "ev-exeter-verify": [0, 24],
  "ev-lucy-staked": [12, -26],
  "ev-manifold-reunion": [0, -24],
  "ev-carfax-29": [-6, -24],
  "ev-fire-and-blood": [-14, 24],
  "ev-sweep-49": [16, 24],
  "ev-czarina-escape": [18, 24],
  "ev-orient-varna": [0, 24],
  "ev-galatz-bypass": [-12, 24],
  "ev-three-prongs": [-10, -24],
  "ev-borgo-sunset": [0, 38],
  "ev-closing-note": [-6, -24],
};

// Pure visual camera presets mapped strictly to source tours and tracks.
const PRESET_DEFS = [
  {
    id: "preset-all-tracks",
    tourId: null,
    label: say("all-four-tracks"),
    projection: "story",
    fitAxes: false,
  },
  {
    id: "preset-castle-east",
    tourId: "tour-tl-east",
    projection: "story",
    trackIds: ["harker-east", "dracula-cargo"],
    domain: [120, 182],
    fitAxes: true,
  },
  {
    id: "preset-demeter-whitby",
    tourId: "tour-tl-whitby",
    projection: "story",
    trackIds: ["dracula-cargo", "whitby-london-women", "seward-vanhelsing"],
    domain: [185, 243.5],
    fitAxes: true,
  },
  {
    id: "preset-transfusions",
    tourId: "tour-tl-lucy",
    projection: "story",
    trackIds: ["seward-vanhelsing", "whitby-london-women", "dracula-cargo"],
    domain: [244, 273.5],
    fitAxes: true,
  },
  {
    id: "preset-pincer-chase",
    tourId: "tour-tl-pincer",
    projection: "story",
    trackIds: ["harker-east", "whitby-london-women", "seward-vanhelsing", "dracula-cargo"],
    domain: [273.5, 312],
    fitAxes: true,
  },
];

const ERA_REGION_BOXES = [
  [160, 66, 252, 860],
  [412, 66, 212, 860],
  [624, 66, 232, 860],
  [856, 66, 396, 860],
  [1252, 66, 124, 860],
];

const ROUTE_TINTS = ["#3e7bbd", "#b45680", "#288778", "#b57a2a", "#c4453f"];

const BANNED_WORDS = /\b(dossier|ledger|epistemic|audit|nexus|tapestry|apparatus|provenance)\b/i;

function findSegmentForT(t) {
  for (let i = 0; i < SCALE_SEGMENTS.length; i++) {
    const seg = SCALE_SEGMENTS[i];
    const isLast = i === SCALE_SEGMENTS.length - 1;
    if (t >= seg.t0 && (isLast ? t <= seg.t1 : t < seg.t1)) return seg.id;
  }
  return SCALE_SEGMENTS[SCALE_SEGMENTS.length - 1].id;
}

function shortEraLabel(label) {
  const s = curly(label);
  return s.length <= 22 ? s : s.slice(0, 20);
}

const COMMON_HEADING_WORDS = new Set(["earth", "boxes"]);

function sentenceCaseHeading(text) {
  const tokens = curly(String(text || "").trim()).split(/(\s+)/);
  let seenFirst = false;
  return tokens
    .map((tok) => {
      if (/^\s+$/.test(tok)) return tok;
      if (!seenFirst) {
        seenFirst = true;
        return tok;
      }
      return COMMON_HEADING_WORDS.has(tok.toLowerCase()) ? tok.toLowerCase() : tok;
    })
    .join("");
}

function displayEventName(ev) {
  if (ev && EVENT_DISPLAY_NAME[ev.id]) return curly(EVENT_DISPLAY_NAME[ev.id]);
  return curly(String((ev && ev.name) || ""));
}

function sentenceCaseLabel(text) {
  const s = curly(String(text || "").trim());
  return s ? s[0].toUpperCase() + s.slice(1) : s;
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
  const scopedLinks = ch.links || [];

  const trackById = new Map(scopedTracks.map((t) => [t.id, t]));
  const orderedTracks = TRACK_ORDER.map((id) => trackById.get(id)).filter(Boolean);

  const regions = orderedTracks.map((tr) => {
    const vis = TRACK_VISUAL[tr.id];
    return {
      id: tr.id,
      label: sentenceCaseHeading(vis.displayLabel || tr.label),
      sublabel: vis.sublabel,
      kind: vis.kind,
      weight: vis.weight,
      tint: vis.tint,
    };
  });

  const eras = scopedEras.map((era) => {
    const evis = ERA_VISUAL[era.id] || {};
    return {
      id: era.id,
      label: curly(era.label),
      shortLabel: evis.shortLabel || shortEraLabel(era.label),
      dates: curly(evis.dates || era.dates),
      t0: evis.t0 ?? era.t0,
      t1: evis.t1 ?? era.t1,
      kind: era.kind === "epilogue" ? "epoch" : "era",
    };
  });

  const volumeTitle = group.manifest.volumes[0].title;

  const spanById = new Map(scopedSpans.map((sp) => [sp.id, sp]));
  const spans = scopedSpans.map((sp) => {
    const s0 = findSegmentForT(sp.t0);
    const s1 = findSegmentForT(sp.t1);
    const tVis = TRACK_VISUAL[sp.track_id];
    return {
      id: sp.id,
      label: curly(sp.label),
      track: sp.track_id,
      t0: sp.t0,
      t1: sp.t1,
      ...(s0 === s1 ? { segment: s0 } : {}),
      kind: SPAN_KIND_MAP[sp.kind] || "era",
      tint: tVis ? tVis.tint : undefined,
      books: sp.books,
      note: curly(sp.note),
    };
  });

  // Braided ribbons derive 100% of labels & prose strictly from source spans.
  // Align ribbon tails exactly on terminal events: pursuing threads converge on Borgo sunset (6 Nov)
  // while Jonathan's ribbon continues across // to the Closing Note (+7 yrs).
  const ribbonDefs = [
    { id: "rb-harker", spanId: "span-castle-prison", color: "#4b8cd6", t0: 120.1, t1: 327, region: "harker-east" },
    { id: "rb-women", spanId: "span-whitby-holiday", color: "#d46c9b", t0: 141, t1: 310, region: "whitby-london-women" },
    { id: "rb-doctors", spanId: "span-varna-wait", color: "#35a292", t0: 141, t1: 310, region: "seward-vanhelsing" },
    { id: "rb-dracula", spanId: "span-demeter-sail", color: "#de5a50", t0: 162, t1: 310, region: "dracula-cargo" },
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

  const ribbonByTrack = {
    "harker-east": "rb-harker",
    "whitby-london-women": "rb-women",
    "seward-vanhelsing": "rb-doctors",
    "dracula-cargo": "rb-dracula",
  };

  const SESSION_OMIT = new Set();
  const SESSION_MULTI = {
    // Jonathan strikes Dracula inside the vault (30 June) on Track 1 ONLY; clnk-shovel-scar links forward.
    "ev-shovel-escape": { region: "harker-east", members: ["rb-harker"] },
    // All four threads converge at Borgo Pass sunset (6 Nov); Jonathan continues alone to +7 yrs.
    "ev-borgo-sunset": { region: "harker-east", members: ["rb-harker", "rb-women", "rb-doctors", "rb-dracula"] },
  };

  const events = scopedEvents.map((ev) => {
    const seg = findSegmentForT(ev.t);
    const cert = CERTAINTY_MAP[ev.certainty];
    const offset = EVENT_OFFSET[ev.id];
    const multi = SESSION_MULTI[ev.id];
    const evTrack = multi ? multi.region : ev.track_id;
    const memberRibbon = ribbonByTrack[evTrack] || "rb-harker";
    const isMajor = Object.hasOwn(EVENT_MAJOR_OVERRIDE, ev.id) ? EVENT_MAJOR_OVERRIDE[ev.id] : !!ev.major;
    return {
      id: ev.id,
      name: displayEventName(ev),
      t: ev.t,
      readingOrder: ev.reading_order,
      segment: seg,
      era: ev.era_id,
      track: evTrack,
      date: curly(EVENT_DISPLAY_DATE[ev.id] || ev.calendar_date),
      kind: EVENT_KIND_OVERRIDE[ev.id] || EVENT_KIND_MAP[ev.kind] || "milestone",
      books: ev.books,
      actors: multi ? multi.members : [memberRibbon],
      ...(isMajor ? { major: true } : {}),
      ...(EVENT_MIN_ZOOM.has(ev.id) ? { minZoom: 2.0 } : {}),
      ...(cert === "inferred" || cert === "disputed" ? { certainty: cert } : {}),
      ...(offset ? { offset } : {}),
      locator: curly(ev.locator),
      note: curly(ev.note),
      refs: geoSrc.refs(ev.refs),
    };
  });

  const eventMap = new Map(events.map((e) => [e.id, e]));

  // Single-lane sessions keep every ribbon gliding gracefully; key story crossings braid explicitly.
  const sessions = events
    .filter((ev) => !SESSION_OMIT.has(ev.id))
    .map((ev) => {
      const multi = SESSION_MULTI[ev.id];
      return {
        id: `sess-${ev.id}`,
        name: ev.name,
        t0: Number(Math.max(120, ev.t - 0.1).toFixed(2)),
        t1: Number(Math.min(330, ev.t + 0.1).toFixed(2)),
        segment: ev.segment,
        region: multi ? multi.region : ev.track,
        members: multi ? multi.members : ev.actors,
        eventId: ev.id,
        books: ev.books,
      };
    });

  const links = scopedLinks.map((lk) => {
    const vis = LINK_VISUAL[lk.id] || {};
    const fromEv = eventMap.get(lk.from_id);
    const toEv = eventMap.get(lk.to_id);
    const linkLabel = sentenceCaseLabel(lk.label);
    return {
      from: lk.from_id,
      to: lk.to_id,
      kind: LINK_KIND_MAP[lk.kind] || "causal",
      certainty: CERTAINTY_MAP[lk.certainty] || "canonical",
      label: linkLabel,
      shortLabel: linkLabel,
      ...(vis.curve !== undefined ? { curve: vis.curve } : {}),
      ...(vis.via !== undefined ? { via: vis.via } : {}),
      books: lk.books,
      locator: curly(lk.locator || `${fromEv.locator} ↔ ${toEv.locator}`),
      note: curly(lk.note),
      refs: geoSrc.refs(lk.refs),
    };
  });

  const seamRefs = (ch.calendar_seams || []).flatMap((s) => s.refs || []);
  const frameRefs = (ch.frame_interruptions || []).flatMap((f) => f.refs || []);
  const spanRefs = scopedSpans.flatMap((s) => s.refs || []);
  const chronoRefs = [...new Set([...(ch.refs || []), ...seamRefs, ...frameRefs, ...spanRefs])];

  const chronology = {
    basis: curly(ch.calendar_basis),
    uncertainty: say("uncertainty"),
    travel: say("travel"),
    refs: geoSrc.refs(chronoRefs),
  };

  const actors = ribbons.map((rb) => ({
    id: rb.id,
    label: rb.label,
    color: rb.color,
  }));

  const tours = sheetTours(group, SHEET_ID);
  const tourById = new Map(tours.map((t) => [t.id, t]));
  const presets = PRESET_DEFS.map((pd) => {
    const tour = pd.tourId ? tourById.get(pd.tourId) : null;
    return {
      id: pd.id,
      label: curly(tour ? tour.name : pd.label),
      note: curly(tour ? tour.note : ch.travel_note),
      projection: pd.projection,
      ...(pd.trackIds ? { trackIds: pd.trackIds } : {}),
      ...(pd.domain ? { domain: pd.domain } : {}),
      fitAxes: pd.fitAxes,
    };
  });

  const geography = {
    chart: "timeline",
    archetype: "braid",
    cartouche: [700, 36],
    calendar: curly(`${sheet.title} · ${sheet.subtitle}`),
    keyLabels: {
      apocalypse: "Date clash",
      convergence: "Split / Merge",
      discovery: "Discovery / Record",
      death: "Death / Staking",
    },
    scale: {
      ...SCALE_CHROME,
      segments: SCALE_SEGMENTS,
    },
    axis: { label: say("1893-calendar-1890-date-slip"), ticks: AXIS_TICKS },
    eras,
    regions,
    ribbons,
    sessions,
    spans,
    events,
    links,
    chronology,
    dynamic: {
      defaultProjection: "story",
      projections: ["story", "reading"],
      timeUnit: "Calendar day",
      playheadLabel: "Day of year",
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

  const bSrc = buildSourceIndex(group);
  const routes = tours.map((tour, idx) => {
    const visits = tour.stops.map((stop) => ({
      id: stop.id,
      place: displayEventName(group.byId.events.get(stop.event_id)),
      label: curly(stop.label),
      locator: curly(stop.locator),
      note: curly(stop.note),
      refs: bSrc.refs(stop.refs),
    }));
    const routeRefs = [...new Set(tour.stops.flatMap((stop) => group.byId.events.get(stop.event_id).refs))];
    return {
      name: curly(tour.name),
      ...(tour.major ? { major: true } : {}),
      tint: ROUTE_TINTS[idx % ROUTE_TINTS.length],
      time: curly(tour.time),
      note: curly(tour.note),
      refs: bSrc.refs(routeRefs),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  // Invariants: 38 events, 4 tracks, 7 spans, 12 links, 5 tours, 0% duplicate notes.
  const mustHold = (cond, msg) => {
    if (!cond) throw new Error(`[${SHEET_ID}] invariant failed: ${msg}`);
  };
  mustHold(events.length === 38, `expected 38 events, got ${events.length}`);
  mustHold(regions.length === 4, `expected 4 tracks, got ${regions.length}`);
  mustHold(spans.length === 7, `expected 7 spans, got ${spans.length}`);
  mustHold(links.length === 12, `expected 12 links, got ${links.length}`);
  mustHold(routes.length === 5, `expected 5 tours, got ${routes.length}`);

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
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: [bookFile],
  };

  tagSheet(group, SHEET_ID, { geography, places, books: [bookDoc] });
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
