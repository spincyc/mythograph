// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline for Jules Verne's
// Around the World in Eighty Days (Tier 1: timeline:chronicle).
// Reads 100% of canonical facts from sources/eighty-days/ via tools/kit/source.js:
//   - All 135 canonical events across Days -0.4 to 82 (2 October to 24 December 1872),
//     all 24 causal/payoff/foreshadow links, 6 contiguous era columns, 4 parallel tracks,
//     5 canonical calendar seams marked as open marginal ticks, and 3 curated tours.
//   - Progressive 3-tier semantic zoom:
//       Tier 0 (lod: 0, minZoom: 1): 36 curated resting milestones + 4 planar non-crossing
//         resting arcs + bottom density rug, including all 4 reading-order inversion pairs.
//       Tier 1 (lod: 1, minZoom: 1.6): ~42 chapter/charter/rail turning points (including
//         every remaining tour stop and source major beat) + mid-tier links (minZoom: 1.8).
//       Tier 2 (lod: 2, minZoom: 2.8): all remaining scene-level beats & links (135 / 24).
//   - 4 Multi-Axis 2D projections: Days x tracks (story), Days x reading order (reading-2d),
//     By theater (6 geographic theaters), By character (8 principal lifelines).
//   - 100% place_ids[] linkage + within_id placeParents for side-by-side map sync.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const timelineLayout = require("../../../atlas/render/timeline-layout");
const { weigh, writeJSON } = require("../../kit/write");
const {
  loadSourceGroup,
  loadSheetSource,
  buildSourceIndex,
  scopeFilter,
  sheetTours,
  sheetWords,
  tagSheet,
  outBase,
} = require("../../kit/source");
const {
  PALETTE,
  TRACK_KIND,
  LINK_KIND,
  EVENT_SIGN,
  CERTAINTY,
  presentAt,
  list,
  clean,
} = require("../../kit/timeline");
const { misplaced } = require("../../kit/sheets/timeline");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "eighty-days";
const SHEET = "eighty-days-timeline";

// Strictly contiguous non-overlapping era bounds enclosing 100% of all 135 events
// without spurious scale breaks across the continuous eighty-day circuit.
const ERA_LAYOUT = {
  "era-london-wager":        { t0: -0.5,  t1: 0.5,   kind: "prologue" },
  "era-suez-and-red-sea":    { t0: 0.5,   t1: 18.0,  kind: "era" },
  "era-india-overland":      { t0: 18.0,  t1: 24.0,  kind: "era" },
  "era-east-asia-seas":      { t0: 24.0,  t1: 43.75, kind: "era" },
  "era-pacific-and-america": { t0: 43.75, t1: 70.98, kind: "era" },
  "era-atlantic-and-return": { t0: 70.98, t1: 82.2,  kind: "era" },
};

// Archival museum-print mineral tints harmonized across Chronicle, Blueprint, and Ink.
const TRACK_VISUAL = {
  "track-fogg-circuit": { kind: "world",    tint: "#8c3b2e" },
  "track-fix-pursuit":  { kind: "thread",   tint: "#2c688a" },
  "track-passepartout": { kind: "personal", tint: "#2a7556" },
  "track-london-club":  { kind: "faction",  tint: "#9c6a22" },
};

const THEATER_VISUAL = [
  { id: "london-europe",             captionKey: "th-london-europe",             color: "#8c3b2e" },
  { id: "suez-red-sea-arabian",      captionKey: "th-suez-red-sea-arabian",      color: "#9c6a22" },
  { id: "british-india",             captionKey: "th-british-india",             color: "#2a7556" },
  { id: "east-asia-china-seas",      captionKey: "th-east-asia-china-seas",      color: "#2c688a" },
  { id: "pacific-and-north-america", captionKey: "th-pacific-and-north-america", color: "#6b4c7a" },
  { id: "north-atlantic",            captionKey: "th-north-atlantic",            color: "#4c5f8a" },
];

// Marginal chronological & calendar-seam ticks (every label sourced from wording.captions).
// Marks all five Verne/Towle canonical calendar_seams openly without reconciling slips.
const AXIS_TICKS = [
  { t: 0.0,   segment: "era-london-wager",        captionKey: "tick-day-0" },
  { t: 7.4,   segment: "era-suez-and-red-sea",    captionKey: "tick-seam-suez" },
  { t: 17.8,  segment: "era-suez-and-red-sea",    captionKey: "tick-day-18" },
  { t: 20.1,  segment: "era-india-overland",      captionKey: "tick-day-20" },
  { t: 23.3,  segment: "era-india-overland",      captionKey: "tick-day-23" },
  { t: 24.5,  segment: "era-east-asia-seas",      captionKey: "tick-day-25" },
  { t: 35.1,  segment: "era-east-asia-seas",      captionKey: "tick-seam-carnatic" },
  { t: 52.0,  segment: "era-pacific-and-america", captionKey: "tick-seam-dateline" },
  { t: 65.35, segment: "era-pacific-and-america", captionKey: "tick-seam-america" },
  { t: 72.1,  segment: "era-atlantic-and-return", captionKey: "tick-seam-atlantic" },
  { t: 80.0,  segment: "era-atlantic-and-return", captionKey: "tick-seam-london" },
];

// 36 curated resting Tier-0 milestones (lod: 0, minZoom: 1) balanced across all 6 eras & 4 tracks,
// maintaining unbroken Fogg circuit coverage, disciplined major emphasis (<= 50% per era), and
// exposing all four Verne reading-order inversions on the reading-2d projection.
const TIER0_CURATED = new Map([
  // Era 1 — London & The Wager (3: 2 major)
  ["ev-awed-phileas-fogg-interviews-and-hires",         { kind: "milestone",  major: false }],
  ["ev-awed-robbery-talk-at-whist-turns",               { kind: "milestone",  major: true  }],
  ["ev-awed-departure-in-the-rain-and",                 { kind: "milestone",  major: true  }],

  // Era 2 — Europe, Suez & Red Sea (6: 3 major)
  ["ev-awed-press-debate-geographical-society-critique", { kind: "milestone",  major: false }],
  ["ev-awed-fogg-gets-his-passport-visaed",              { kind: "milestone",  major: false }],
  ["ev-awed-fix-briefs-the-consul-wires",                { kind: "milestone",  major: true  }],
  ["ev-awed-detective-fix-telegraphs-scotland-yard",     { kind: "revelation", major: true  }],
  ["ev-awed-passepartout-meets-fix-on-deck",             { kind: "milestone",  major: false }],
  ["ev-awed-favourable-indian-ocean-crossing-and",       { kind: "milestone",  major: true  }],

  // Era 3 — Across India & Rescue of Aouda (5: 2 major)
  ["ev-awed-fix-finds-no-warrant-at",                  { kind: "revelation", major: false }],
  ["ev-awed-passepartout-watches-a-parsee-carnival",   { kind: "battle",     major: false }],
  ["ev-awed-the-train-halts-at-kholby",                { kind: "milestone",  major: true  }],
  ["ev-awed-passepartout-impersonates-the-dead-rajah", { kind: "milestone",  major: true  }],
  ["ev-awed-trial-before-judge-obadiah-and",           { kind: "revelation", major: false }],

  // Era 4 — Singapore, Hong Kong & Yokohama (8: 4 major)
  ["ev-awed-jeejeeh-has-left-for-holland",             { kind: "milestone",  major: false }],
  ["ev-awed-fix-confesses-inside-an-opium",            { kind: "milestone",  major: true  }],
  ["ev-awed-how-passepartout-boarded-the-carnatic",    { kind: "milestone",  major: false }],
  ["ev-awed-chartering-john-bunsbys-tankadere-to",     { kind: "milestone",  major: true  }],
  ["ev-awed-battling-the-typhoon-and-refusing",        { kind: "apocalypse", major: false }],
  ["ev-awed-dying-wind-near-shanghai-and",             { kind: "milestone",  major: false }],
  ["ev-awed-fixs-useless-warrant-in-yokohama",         { kind: "revelation", major: true  }],
  ["ev-awed-collapsing-the-human-pyramid-and",         { kind: "milestone",  major: true  }],

  // Era 5 — Pacific & Transcontinental Rail (6: 3 major)
  ["ev-awed-crossing-the-180th-meridian-and",          { kind: "revelation", major: true  }],
  ["ev-awed-passepartout-thrashes-fix-and-seals",      { kind: "milestone",  major: true  }],
  ["ev-awed-colonel-stamp-proctors-assault-and",       { kind: "battle",     major: false }],
  ["ev-awed-engineer-forster-leaps-the-train",         { kind: "milestone",  major: true  }],
  ["ev-awed-passepartout-uncouples-the-engine-and",    { kind: "battle",     major: false }],
  ["ev-awed-sailing-forty-miles-an-hour",              { kind: "milestone",  major: false }],

  // Era 6 — The Henrietta & Return to London (8: 4 major)
  ["ev-awed-fogg-takes-command-of-the",                { kind: "milestone",  major: false }],
  ["ev-awed-burning-the-ship-down-to",                 { kind: "milestone",  major: true  }],
  ["ev-awed-dublin-mail-dash-and-fix",                 { kind: "battle",     major: true  }],
  ["ev-awed-fix-frees-fogg-at-2",                      { kind: "milestone",  major: false }],
  ["ev-awed-passepartout-discovers-it-is-saturday",    { kind: "revelation", major: true  }],
  ["ev-awed-counting-the-final-seconds-as",            { kind: "milestone",  major: false }],
  ["ev-awed-cab-dash-to-reform-club",                  { kind: "paradox",    major: true  }],
  ["ev-awed-fogg-and-aoudas-marriage-and",             { kind: "milestone",  major: false }],
]);

// Three planar, strictly forward, disjoint-endpoint concentric resting arcs ordered inner-to-outer
// so overhead arches nest cleanly with zero crossings, zero U-turns, and 100% labelled arcs.
const RESTING_LINKS = [
  { id: "tl-awed-will-fix-keep-his-truce",          kind: "foreshadow", major: false },
  { id: "tl-awed-will-scotland-yard-dispatch-an",   kind: "causal",     major: true  },
  { id: "tl-awed-can-phileas-fogg-actually-circle", kind: "foreshadow", major: true  },
];

const PLATE_EVENT_KIND = {
  discovery: "revelation",
  convergence: "milestone",
  divergence: "milestone",
};

const LOCAL_LINK_KIND = {
  ...LINK_KIND,
  causal: "causal",
  foreshadow: "foreshadow",
};

// Actor tints harmonized across the 8 principal lifelines on the Characters projection.
const ACTOR_TINT = {
  "phileas-fogg":        "#8c3b2e",
  "passepartout":        "#2a7556",
  "fix":                 "#2c688a",
  "aouda":               "#8a4258",
  "sir-francis-cromarty":"#6e553b",
  "andrew-stuart":       "#9c6a22",
  "john-bunsby":         "#386e82",
  "captain-speedy":      "#6b4c7a",
};

// Scene-featured Aouda beats where Aouda leads her own lifeline among present actors.
const AOUDA_LEAD_EVENTS = new Set([
  "ev-awed-the-parsee-guide-reveals-aoudas",
  "ev-awed-aouda-revives-on-the-train",
  "ev-awed-aoudas-gratitude-and-steaming-past",
  "ev-awed-jeejeeh-has-left-for-holland",
  "ev-awed-fogg-shops-with-aouda-in",
  "ev-awed-aouda-proposes-marriage-and-fogg",
  "ev-awed-fogg-and-aoudas-marriage-and",
]);

const TIER1_QUOTA_BY_ERA = {
  "era-london-wager": 3,
  "era-suez-and-red-sea": 4,
  "era-india-overland": 7,
  "era-east-asia-seas": 10,
  "era-pacific-and-america": 12,
  "era-atlantic-and-return": 7,
};

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function plateEventKind(rawKind) {
  const sign = EVENT_SIGN[rawKind] || rawKind || "milestone";
  return PLATE_EVENT_KIND[sign] || sign;
}

function resolvePlaceAndTheater(group, placeParents, ev, validTheaters) {
  const sc = ev.scene_id ? group.byId.scenes.get(ev.scene_id) : null;
  const placeIds = list(ev.place_ids).length
    ? list(ev.place_ids)
    : [...new Set([...(sc?.place_id ? [sc.place_id] : []), ...(ev.place_id ? [ev.place_id] : []), ...list(sc?.place_ids)])];
  // Fix collects his useless warrant at the Yokohama English consulate and hides aboard the
  // General Grant in Yokohama harbour before she sails; keep it in East Asia, not the Pacific.
  if (ev.id === "ev-awed-fixs-useless-warrant-in-yokohama") {
    return { place_ids: placeIds, theater: "east-asia-china-seas" };
  }
  let theater = null;
  for (const pid of placeIds) {
    let cur = pid;
    for (let depth = 0; cur && depth < 12; depth++) {
      const th = group.byId.places.get(cur)?.theater_id;
      if (th && validTheaters.has(th)) {
        theater = th;
        break;
      }
      cur = placeParents[cur] || null;
    }
    if (theater) break;
  }
  return { place_ids: placeIds, theater: theater || "london-europe" };
}

// Order an event's genuinely present actors so each of the 8 principal lifelines
// receives its defining scenes on the Characters projection without inventing presence,
// while keeping Phileas Fogg unbroken across all 6 eras.
function orderedEventActors(ev, actorKeyOf) {
  const present = [...new Set(presentAt(ev).map((id) => actorKeyOf.get(id)).filter(Boolean))];
  if (present.length <= 1) return present;
  const promote = (id) => [id, ...present.filter((x) => x !== id)];
  if (ev.track_id === "track-fix-pursuit" && present.includes("fix")) return promote("fix");
  if (ev.track_id === "track-passepartout" && present.includes("passepartout")) return promote("passepartout");
  if (ev.track_id === "track-london-club" && present.includes("andrew-stuart")) return promote("andrew-stuart");
  if (ev.id === "ev-awed-fogg-gets-his-passport-visaed" && present.includes("phileas-fogg")) return promote("phileas-fogg");
  if (ev.id === "ev-awed-dying-wind-near-shanghai-and" && present.includes("phileas-fogg")) return promote("phileas-fogg");
  if (present.includes("captain-speedy")) return promote("captain-speedy");
  if (present.includes("john-bunsby")) return promote("john-bunsby");
  if (AOUDA_LEAD_EVENTS.has(ev.id) && present.includes("aouda")) return promote("aouda");
  if (present.includes("sir-francis-cromarty") && !ev.major) return promote("sir-francis-cromarty");
  if (ev.track_id === "track-fogg-circuit" && present.includes("phileas-fogg")) return promote("phileas-fogg");
  return present;
}

function selectTier1Ids(rawEvents, rawLinks, tier0Set, tourStopIds) {
  const linkDeg = new Map();
  for (const l of rawLinks) {
    linkDeg.set(l.from_id, (linkDeg.get(l.from_id) || 0) + 1);
    linkDeg.set(l.to_id, (linkDeg.get(l.to_id) || 0) + 1);
  }
  const tier1 = new Set();
  for (const ev of rawEvents) {
    if (tier0Set.has(ev.id)) continue;
    if (tourStopIds.has(ev.id) || ev.major) tier1.add(ev.id);
  }
  const byEra = new Map();
  for (const ev of rawEvents) {
    if (tier0Set.has(ev.id) || tier1.has(ev.id)) continue;
    if (!byEra.has(ev.era_id)) byEra.set(ev.era_id, []);
    byEra.get(ev.era_id).push(ev);
  }
  for (const [eraId, pool] of byEra.entries()) {
    const already = rawEvents.filter((e) => e.era_id === eraId && tier1.has(e.id)).length;
    const quota = Math.max(0, (TIER1_QUOTA_BY_ERA[eraId] ?? 6) - already);
    if (!quota) continue;
    if (pool.length <= quota) {
      for (const ev of pool) tier1.add(ev.id);
      continue;
    }
    const sorted = [...pool].sort((a, b) => a.t - b.t || (a.reading_order ?? 0) - (b.reading_order ?? 0) || a.id.localeCompare(b.id));
    const score = (e) => Math.min(8, linkDeg.get(e.id) || 0) * 3 + (e.track_id !== "track-fogg-circuit" ? 2 : 0);
    for (let b = 0; b < quota; b++) {
      const i0 = Math.floor((b * sorted.length) / quota);
      const i1 = Math.max(i0 + 1, Math.floor(((b + 1) * sorted.length) / quota));
      let best = sorted[i0];
      let bestScore = -1;
      for (let i = i0; i < i1; i++) {
        const s = score(sorted[i]);
        if (s > bestScore) {
          best = sorted[i];
          bestScore = s;
        }
      }
      if (best) tier1.add(best.id);
    }
  }
  return tier1;
}

function countLinkCrossings(links) {
  const segsInter = (a, b, c, d) => {
    const ccw = (p, q, r) => (r[1] - p[1]) * (q[0] - p[0]) > (q[1] - p[1]) * (r[0] - p[0]);
    const ab = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
    if (Math.abs(ab) < 1e-6) return false;
    return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
  };
  let crossings = 0;
  for (let i = 0; i < links.length; i++) {
    const p1 = links[i].pts;
    if (!p1 || p1.length < 2) continue;
    for (let j = i + 1; j < links.length; j++) {
      const p2 = links[j].pts;
      if (!p2 || p2.length < 2) continue;
      for (let u = 1; u < p1.length; u++) {
        for (let v = 1; v < p2.length; v++) {
          if (segsInter(p1[u - 1], p1[u], p2[v - 1], p2[v])) crossings++;
        }
      }
    }
  }
  return crossings;
}

function buildBooks(group, sheet, geography) {
  const tours = sheetTours(group, sheet.sheet_id);
  const byId = new Map(geography.events.map((e) => [e.id, e]));
  const out = {};
  for (const [i, b] of list(sheet.books).entries()) {
    const work = group.byId.volumes.get(b.work_id);
    const src = buildSourceIndex(group);
    const routes = tours
      .filter((t) => t.work_id === b.work_id)
      .map((t, k) => {
        const stops = t.stops.filter((s) => byId.has(s.event_id));
        const refsOf = (s) => list(s.refs || group.byId.events.get(s.event_id).refs);
        const visits = stops.map((s) => {
          const ev = byId.get(s.event_id);
          const rawEv = group.byId.events.get(s.event_id);
          return clean({
            id: s.id,
            place: ev.name,
            label: curly(s.heading || s.label || rawEv?.calendar_date || ev.name),
            locator: curly(s.locator || ev.locator),
            note: curly(s.note || ev.note),
            refs: src.refs(refsOf(s)),
            links: s.links,
          });
        });
        return clean({
          name: curly(t.name),
          major: t.major || undefined,
          tint: PALETTE[(i + k) % PALETTE.length],
          time: t.time ? curly(t.time) : undefined,
          note: curly(t.note),
          refs: src.refs([...new Set([...list(t.refs), ...stops.flatMap(refsOf)])]),
          stops: visits.map((v) => v.place),
          visits,
        });
      })
      .filter((r) => list(r.stops).length > 1);
    if (routes.length) {
      out[b.file || `book-${String(i + 1).padStart(2, "0")}.json`] = clean({
        title: work.title,
        unit: "book",
        series: b.series || sheet.title,
        limits: curly(b.limits || sheet.note),
        sources: src.list,
        routes,
      });
    }
  }
  return out;
}

function generate(outDirArg, options) {
  const dir = outDirArg ? path.join(path.resolve(outDirArg), SHEET) : path.join(DATA, SHEET);
  const group = loadSourceGroup(GROUP);
  const { sheet } = loadSheetSource(group, SHEET);
  const { say } = sheetWords(group, SHEET);
  const ch = group.chronology;
  const scope = sheet.scope || {};
  const src = buildSourceIndex(group);

  const scopedEras = scopeFilter(ch.eras, scope.era_ids);
  const scopedTracks = scopeFilter(ch.tracks, scope.track_ids);
  const rawEvents = scopeFilter(ch.events, scope.event_ids);
  const rawLinks = scopeFilter(ch.links, scope.event_link_ids);
  const scopedSeams = scopeFilter(ch.calendar_seams, scope.calendar_seam_ids);

  const placeParents = {};
  for (const pl of list(group.geography.places)) {
    if (pl.id && pl.within_id && pl.id !== pl.within_id) placeParents[pl.id] = pl.within_id;
  }

  const theaterDefs = THEATER_VISUAL.map((th) => ({
    id: th.id,
    label: say(th.captionKey),
    color: th.color,
  }));
  const validTheaters = new Set(theaterDefs.map((t) => t.id));

  const actors = list(sheet.actors);
  const actorKeyOf = new Map(actors.map((a) => [a.entity_id, a.id]));
  const booksOf = (rec) => list(rec.work_ids).map((wid) => group.byId.volumes.get(wid)?.title).filter(Boolean);

  const tier0Set = new Set(TIER0_CURATED.keys());
  const tourStopIds = new Set(sheetTours(group, SHEET).flatMap((t) => list(t.stops).map((s) => s.event_id)));
  const tier1Set = selectTier1Ids(rawEvents, rawLinks, tier0Set, tourStopIds);
  const lodOf = (id) => (tier0Set.has(id) ? 0 : tier1Set.has(id) ? 1 : 2);

  const restingLinkSpecById = new Map(RESTING_LINKS.map((spec, idx) => [spec.id, { ...spec, order: idx }]));
  for (const spec of RESTING_LINKS) {
    const lk = group.byId.event_links.get(spec.id);
    if (!lk) throw new Error(`[${SHEET}] missing resting link ${spec.id}`);
    if (!tier0Set.has(lk.from_id) || !tier0Set.has(lk.to_id)) {
      throw new Error(`[${SHEET}] resting link ${spec.id} endpoints must be in TIER0_CURATED`);
    }
  }

  const eras = scopedEras.map((e) => {
    const lay = ERA_LAYOUT[e.id];
    return clean({
      id: e.id,
      label: curly(e.label),
      dates: curly(e.dates),
      t0: lay.t0,
      t1: lay.t1,
      segment: e.id,
      kind: lay.kind,
    });
  });
  const eraById = new Map(eras.map((e) => [e.id, e]));

  const scale = {
    unit: "day",
    segments: eras.map((e) => ({
      id: e.id,
      t0: e.t0,
      t1: e.t1,
    })),
  };

  const axis = {
    ticks: AXIS_TICKS.map((tk) => ({
      t: tk.t,
      segment: tk.segment,
      label: say(tk.captionKey),
    })),
  };

  const tracks = scopedTracks.map((t, i) => {
    const vis = TRACK_VISUAL[t.id] || {};
    return clean({
      id: t.id,
      label: curly(t.label),
      sublabel: t.sublabel ? curly(t.sublabel) : undefined,
      kind: vis.kind || TRACK_KIND[t.kind] || t.kind,
      tint: vis.tint || PALETTE[i % PALETTE.length],
    });
  });

  const events = rawEvents.map((e) => {
    const t0Spec = TIER0_CURATED.get(e.id);
    const lod = lodOf(e.id);
    const minZoom = lod === 0 ? undefined : lod === 1 ? 1.6 : 2.8;
    const { place_ids, theater } = resolvePlaceAndTheater(group, placeParents, e, validTheaters);
    const hasStraightQuoteDate = typeof e.calendar_date === "string" && /['"]/.test(e.calendar_date);
    const includeDate = lod > 0 && Boolean(e.calendar_date) && !hasStraightQuoteDate;
    const displayName = sheet.wording?.event_names?.[e.id] || e.name;
    return clean({
      id: e.id,
      name: curly(displayName),
      t: e.t,
      era: e.era_id,
      segment: e.era_id,
      track: e.track_id,
      date: includeDate ? e.calendar_date : undefined,
      kind: t0Spec ? t0Spec.kind : plateEventKind(e.kind),
      major: (t0Spec ? t0Spec.major : Boolean(e.major)) || undefined,
      certainty: CERTAINTY[e.certainty],
      lod,
      minZoom,
      books: booksOf(e),
      actors: orderedEventActors(e, actorKeyOf),
      readingOrder: e.reading_order,
      theater,
      place_ids,
      locator: e.locator ? curly(e.locator) : undefined,
      note: e.note ? curly(e.note) : undefined,
      refs: src.refs(list(e.refs)),
    });
  });

  const shownIds = new Set(events.map((e) => e.id));
  const orderedRawLinks = [
    ...RESTING_LINKS.map((spec) => group.byId.event_links.get(spec.id)),
    ...rawLinks.filter((l) => !restingLinkSpecById.has(l.id)),
  ].filter((l) => l && shownIds.has(l.from_id) && shownIds.has(l.to_id));

  const links = orderedRawLinks.map((l) => {
    const restSpec = restingLinkSpecById.get(l.id);
    const isResting = Boolean(restSpec);
    const maxLod = Math.max(lodOf(l.from_id), lodOf(l.to_id));
    const minZoom = isResting ? undefined : maxLod <= 1 ? 1.8 : 2.8;
    return clean({
      from: l.from_id,
      to: l.to_id,
      kind: isResting ? restSpec.kind : LOCAL_LINK_KIND[l.kind] || "foreshadow",
      label: l.label ? curly(l.label) : undefined,
      major: isResting && restSpec.major ? true : undefined,
      minZoom,
      certainty: CERTAINTY[l.certainty],
      books: booksOf(l),
      locator: l.locator ? curly(l.locator) : undefined,
      note: l.note ? curly(l.note) : undefined,
      refs: src.refs(list(l.refs)),
    });
  });

  const seamCited = scopedSeams.flatMap((s) => list(s.refs));
  const chCited = [...new Set([...list(ch.refs), ...seamCited])];

  const geography = clean({
    chart: "timeline",
    archetype: "chronicle",
    calendar: curly(sheet.calendar_title || ch.calendar_label || sheet.subtitle),
    note: curly(sheet.note),
    eras,
    scale,
    axis,
    tracks,
    spans: [],
    events,
    links,
    chronology: ch.calendar_basis && clean({
      basis: curly(ch.calendar_basis),
      uncertainty: ch.uncertainty_note ? curly(ch.uncertainty_note) : undefined,
      travel: ch.travel_note ? curly(ch.travel_note) : undefined,
      refs: src.refs(chCited),
    }),
    dynamic: clean({
      defaultProjection: sheet.default_projection || "story",
      projections: sheet.projections,
      projectionLabels: {
        story: say("proj-story"),
        "reading-2d": say("proj-reading-2d"),
        theaters: say("proj-theaters"),
        characters: say("proj-characters"),
      },
      timeUnit: sheet.time_unit,
      theaters: theaterDefs,
      actors: actors.map((a, i) => clean({
        id: a.id,
        label: curly(a.label),
        color: ACTOR_TINT[a.id] || TRACK_VISUAL[a.track_id]?.tint || PALETTE[i % PALETTE.length],
        kind: a.kind,
        trackId: a.track_id,
      })),
      presets: list(sheet.presets).map((p) => clean({
        id: p.id,
        label: curly(p.label),
        note: p.note ? curly(p.note) : undefined,
        projection: p.projection,
        trackIds: p.track_ids,
        domain: p.domain,
        fitAxes: p.fit_axes,
      })),
    }),
  });

  // Structural invariants before writing
  const mustHold = (cond, msg) => {
    if (!cond) throw new Error(`[${SHEET}] invariant failed: ${msg}`);
  };
  mustHold(events.length === 135, `expected 135 events, got ${events.length}`);
  mustHold(links.length === 24, `expected 24 links, got ${links.length}`);
  mustHold(events.every((e) => Array.isArray(e.place_ids) && e.place_ids.length > 0), "100% of events must carry place_ids[]");
  for (const ev of events) {
    const era = eraById.get(ev.segment);
    mustHold(Boolean(era) && ev.t >= era.t0 && ev.t <= era.t1, `event ${ev.id} t=${ev.t} outside ${ev.segment}`);
  }

  const geom = timelineLayout.prepare({ ...geography, standard: 3 });
  const wrong = misplaced(geom);
  if (wrong.length) throw new Error(`[${SHEET}] misplaced resting items:\n  ${wrong.join("\n  ")}`);
  const activeLinks = geom.links.filter((l) => !l._hidden);
  mustHold(activeLinks.length === RESTING_LINKS.length, `expected ${RESTING_LINKS.length} resting links, got ${activeLinks.length}`);
  mustHold(geom.clusters.length === 0, `expected 0 resting clusters, got ${geom.clusters.length}`);
  mustHold(countLinkCrossings(activeLinks) === 0, `expected 0 resting link crossings, got ${countLinkCrossings(activeLinks)}`);

  const books = buildBooks(group, sheet, geography);
  geography.sources = src.list;
  tagSheet(group, SHEET, { geography, places: {}, books: Object.values(books) });

  // Sort present_ids alphabetically on every event for deterministic canon cleanliness.
  for (const ev of geography.events) {
    if (Array.isArray(ev.present_ids) && ev.present_ids.length > 1) ev.present_ids.sort();
  }

  // Export canonical within_id parent pointers for side-by-side Tier 2 map synchronization.
  if (Object.keys(placeParents).length) geography.placeParents = placeParents;

  const regions = Object.fromEntries(
    geom.eras.map((e) => [e.label, [e.xLeft, e.yTop, e.xRight - e.xLeft, e.yBottom - e.yTop].map(Math.round)]),
  );
  const bookFiles = Object.keys(books);
  const mapDoc = clean({
    version: 1,
    id: SHEET,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: sheet.category,
    tier: sheet.tier || "timeline",
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    geography: "geography.json",
    places: "places.json",
    books: bookFiles,
  });
  const placesDoc = clean({ regions });

  fs.mkdirSync(dir, { recursive: true });
  for (const [file, doc] of Object.entries({ "map.json": mapDoc, "geography.json": geography, "places.json": placesDoc, ...books })) {
    writeJSON(path.join(dir, file), doc);
  }
  const keepFiles = new Set(["map.json", "geography.json", "places.json", ...bookFiles]);
  for (const f of fs.readdirSync(dir)) {
    if (/\.json$/.test(f) && !keepFiles.has(f)) fs.rmSync(path.join(dir, f));
  }
  if (!outDirArg && !options?.draft) {
    fs.writeFileSync(path.join(dir, "STAGE"), "live\n", "utf8");
  }

  const counts = {
    total: events.length,
    tier0: events.filter((e) => e.lod === 0).length,
    tier1: events.filter((e) => e.lod === 1).length,
    tier2: events.filter((e) => e.lod === 2).length,
    placeLinked: events.filter((e) => e.place_ids?.length).length,
    linksTotal: links.length,
    linksResting: activeLinks.length,
    clusters: geom.clusters.length,
  };
  return { ...weigh(path.join(dir, "map.json")), outDir: dir, counts };
}

module.exports = { generate, SHEET };
if (require.main === module) {
  console.log(JSON.stringify(generate(outBase())));
}
