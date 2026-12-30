// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline for Emily Brontë's Wuthering Heights.
// Covers all 98 canonical events from sources/wuthering-heights/chronology.json in Mythograph's shared
// engraved archival style (Chronicle / Blueprint / Ink), with zero painted-poster structures:
//   - Tier 0 (minZoom: 1, lod: 0): 30 curated resting milestones spanning 1757–1802 across all 5 eras & 5 tracks,
//     with all 5 canonical duration spans and 2 cleanly separated resting causal links.
//   - Tier 1 (minZoom: 1.6, lod: 1): ~35 chapter/arc beats (including all remaining legacy tour anchors).
//   - Tier 2 (minZoom: 2.8, lod: 2): all remaining canonical scene events (98 total), with density rug ticks.
//   - Multi-axis projections: Years x tracks, Years x reading (exposing Brontë's nested frame!), By character.
//   - 100% place-linked (98/98 verbatim place_ids[] + 50 within_id placeParents) for side-by-side map sync.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const timelineLayout = require("../../../atlas/render/timeline-layout");
const { weigh, writeJSON } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { PALETTE, TRACK_KIND, SPAN_KIND, LINK_KIND, EVENT_SIGN, CERTAINTY, presentAt, list, clean } = require("../../kit/timeline");
const { misplaced } = require("../../kit/sheets/timeline");
const {
  getGroup, getSheet, buildSourceIndex, scopeFilter, sheetTours, resolveSheetDir, writeStage, curly,
} = require("./common");

const SHEET = "wuthering-heights-timeline";

// 31 curated resting Tier-0 milestones (minZoom: 1, lod: 0) populating both pure estate tracks
// (At the Heights, At the Grange) across all 5 eras, with ev-44 anchoring the 1780 evening referent.
const TIER0_IDS = new Set([
  // Era 1 — The Child from Liverpool (4)
  "ev-01",
  "ev-02",
  "ev-04",
  "ev-05",
  // Era 2 — Savages, and a Young Lady (7)
  "ev-06",
  "ev-07",
  "ev-08",
  "ev-09",
  "ev-10",
  "ev-44",
  "ev-12",
  // Era 3 — He Comes Back (7)
  "ev-14",
  "ev-15",
  "ev-17",
  "ev-18",
  "ev-20",
  "ev-21",
  "ev-23",
  // Era 4 — The Children's Turn (7)
  "ev-41",
  "ev-25",
  "ev-27",
  "ev-wh-moonlit-discovery-michael",
  "ev-30",
  "ev-31",
  "ev-33",
  // Era 5 — The Winter of the Telling (6)
  "ev-34",
  "ev-35",
  "ev-wh-lockwood-summons-nelly",
  "ev-36",
  "ev-37",
  "ev-38",
]);

// Defining headline anchors styled larger at rest.
const MAJOR_IDS = new Set([
  "ev-04",
  "ev-06",
  "ev-07",
  "ev-08",
  "ev-12",
  "ev-15",
  "ev-20",
  "ev-21",
  "ev-23",
  "ev-30",
  "ev-31",
  "ev-35",
  "ev-37",
  "ev-38",
]);

// Remaining legacy tour stops & key beats guaranteed in Tier 1 (minZoom: 1.6).
const LEGACY_TIER1_IDS = new Set([
  "ev-47",
  "ev-48",
  "ev-46",
  "ev-40",
  "ev-22",
  "ev-24",
  "ev-28",
  "ev-51",
  "ev-45",
  "ev-32",
  "ev-50",
]);

// Two cleanly separated resting causal links with strictly disjoint endpoints (at most 1 crossing in Era 4/5 gutter).
// Extra causal/echo links (cl-02, cl-07, cl-09, etc.) reveal cleanly on zoom (minZoom: 1.8) and selection.
const RESTING_LINK_IDS = new Set([
  "cl-01", // ev-07 -> ev-35: the diary, then the dream
  "cl-04", // ev-12 -> ev-15: three years
]);

// Unify the Y-axis onto a single coherent spatial taxonomy — the two houses ("At the Heights" and
// "At the Grange") continuous across all five eras — while "Years × reading" exposes Lockwood's
// nested winter frame and Nelly's narration without mixing houses and witnesses on one axis.
const TRACK_ORDER = [
  "earnshaw-heights",
  "linton-grange",
];

// Physical-estate assignment for events tagged on narration/frame/letter tracks in chronology.json.
const GRANGE_SIDE_EVENT_IDS = new Set([
  "ev-15",
  "ev-43",
  "ev-wh-fanny-rescued-elopement-night",
  "ev-20",
  "ev-wh-kenneth-reports-hindley-dead",
  "ev-wh-lawyer-reveals-mortgage",
  "ev-wh-moonlit-discovery-michael",
  "ev-wh-snow-march-home",
  "ev-wh-lockwood-summons-nelly",
  "ev-wh-lockwood-illness-resumes",
]);

const SPAN_ESTATE_TRACK = {
  "span-heathcliff-exile": "earnshaw-heights",
  "span-planned-reunion": "earnshaw-heights",
  "span-nelly-grange": "linton-grange",
  "span-cathy-shelter": "linton-grange",
  "span-lockwood-lease": "linton-grange",
};

function estateTrackFor(ev) {
  if (ev.track_id === "earnshaw-heights" || ev.track_id === "linton-grange") return ev.track_id;
  return GRANGE_SIDE_EVENT_IDS.has(ev.id) ? "linton-grange" : "earnshaw-heights";
}

const TRACK_TINT = {
  "lockwood-frame": "#2c688a",
  "nelly-history": "#2a7556",
  "embedded-letters": "#9c6a22",
  "earnshaw-heights": "#8c3b2e",
  "linton-grange": "#6b4c7a",
};

const LOCAL_TRACK_KIND = {
  ...TRACK_KIND,
  frame: "thread",
  narration: "thread",
  document: "thread",
  estate: "world",
};

const LOCAL_SPAN_KIND = {
  ...SPAN_KIND,
  absence: "exile",
  service: "lifespan",
  childhood: "lifespan",
  frame: "era",
  future: "era",
};

const LOCAL_LINK_KIND = {
  ...LINK_KIND,
  triggers: "causal",
  records: "causal",
  causes: "causal",
  causal: "causal",
  parallel: "convergence",
};

const TIER1_QUOTA_BY_ERA = {
  "era-earnshaw-youth": 3,
  "era-fracture": 6,
  "era-climax": 9,
  "era-second-gen": 10,
  "era-frame-reckoning": 8,
};

function resolvePlaceIds(group, ev) {
  const sc = ev.scene_id ? group.byId.scenes.get(ev.scene_id) : null;
  const verbatim = list(ev.place_ids).length
    ? list(ev.place_ids)
    : [...new Set([...(sc?.place_id ? [sc.place_id] : []), ...(ev.place_id ? [ev.place_id] : []), ...list(sc?.place_ids)])];
  return verbatim.length ? verbatim : undefined;
}

function selectTier1Ids(events, links) {
  const linkDeg = new Map();
  for (const l of links) {
    linkDeg.set(l.from_id, (linkDeg.get(l.from_id) || 0) + 1);
    linkDeg.set(l.to_id, (linkDeg.get(l.to_id) || 0) + 1);
  }
  const tier1 = new Set();
  for (const id of LEGACY_TIER1_IDS) {
    if (!TIER0_IDS.has(id)) tier1.add(id);
  }
  const byEra = new Map();
  for (const ev of events) {
    if (TIER0_IDS.has(ev.id) || tier1.has(ev.id)) continue;
    if (!byEra.has(ev.era_id)) byEra.set(ev.era_id, []);
    byEra.get(ev.era_id).push(ev);
  }
  for (const [eraId, pool] of byEra.entries()) {
    const already = events.filter((e) => e.era_id === eraId && tier1.has(e.id)).length;
    const quota = Math.max(0, (TIER1_QUOTA_BY_ERA[eraId] ?? 7) - already);
    if (!quota) continue;
    if (pool.length <= quota) {
      for (const ev of pool) tier1.add(ev.id);
      continue;
    }
    const sorted = [...pool].sort((a, b) => a.t - b.t || (a.reading_order ?? 0) - (b.reading_order ?? 0));
    const score = (e) => (e.major ? 10 : 0) + Math.min(8, linkDeg.get(e.id) || 0) * 1.5;
    for (let b = 0; b < quota; b++) {
      const i0 = Math.floor((b * sorted.length) / quota);
      const i1 = Math.max(i0 + 1, Math.floor(((b + 1) * sorted.length) / quota));
      let best = sorted[i0], bestScore = -1;
      for (let i = i0; i < i1; i++) {
        const s = score(sorted[i]);
        if (s > bestScore) { best = sorted[i]; bestScore = s; }
      }
      if (best) tier1.add(best.id);
    }
  }
  return tier1;
}

function plateEventKind(rawKind) {
  const sign = EVENT_SIGN[rawKind] || rawKind || "milestone";
  if (sign === "discovery" || sign === "convergence" || sign === "divergence") return "revelation";
  return sign;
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
          return clean({
            id: s.id,
            place: ev.name,
            label: s.heading || s.label || ev.date || ev.name,
            locator: s.locator || ev.locator,
            note: s.note || ev.note,
            refs: src.refs(refsOf(s)),
            links: s.links,
          });
        });
        return clean({
          name: t.name,
          major: t.major || undefined,
          tint: PALETTE[(i + k) % PALETTE.length],
          time: t.time,
          note: t.note,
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
        limits: b.limits || sheet.note,
        sources: src.list,
        routes,
      });
    }
  }
  return out;
}

function generate(outBase, options) {
  const dir = resolveSheetDir(SHEET, outBase);
  const all = getGroup();
  const { sheet } = getSheet(SHEET);
  const { say } = sheetWords(all, SHEET);
  const ch = all.chronology;
  const scope = sheet.scope || {};
  const src = buildSourceIndex(all);

  const eras = scopeFilter(ch.eras, scope.era_ids);
  const tracks = scopeFilter(ch.tracks, TRACK_ORDER).sort(
    (a, b) => TRACK_ORDER.indexOf(a.id) - TRACK_ORDER.indexOf(b.id),
  );
  const spans = scopeFilter(ch.spans, scope.span_ids);
  const rawEvents = scopeFilter(ch.events, scope.event_ids);
  const rawLinks = scopeFilter(ch.links, scope.event_link_ids);

  const actors = list(sheet.actors);
  const actorKeyOf = new Map(actors.map((a) => [a.entity_id, a.id]));
  const actorsAt = (rec) => [...new Set(presentAt(rec).map((id) => actorKeyOf.get(id)).filter(Boolean))];
  const booksOf = (rec) => list(rec.work_ids).map((wid) => all.byId.volumes.get(wid)?.title).filter(Boolean);

  const tier1Ids = selectTier1Ids(rawEvents, rawLinks);
  const lodOf = (id) => (TIER0_IDS.has(id) ? 0 : tier1Ids.has(id) ? 1 : 2);

  const events = rawEvents.map((e) => {
    const lod = lodOf(e.id);
    const minZoom = lod === 0 ? undefined : lod === 1 ? 1.6 : 2.8;
    const place_ids = resolvePlaceIds(all, e);
    return clean({
      id: e.id,
      name: curly(e.id === "ev-wh-moonlit-discovery-michael" ? say("ev-nelly-catches-cathy") : e.name),
      t: e.t,
      era: e.era_id,
      track: estateTrackFor(e),
      date: e.calendar_date,
      tAlt: e.t_alt,
      altDate: e.alt_date,
      kind: plateEventKind(e.kind),
      major: (lod === 0 ? MAJOR_IDS.has(e.id) : Boolean(e.major)) || undefined,
      certainty: CERTAINTY[e.certainty],
      lod,
      minZoom,
      books: booksOf(e),
      actors: actorsAt(e),
      readingOrder: e.reading_order,
      place_ids,
      locator: e.locator ? curly(e.locator) : undefined,
      note: e.note ? curly(e.note) : undefined,
      refs: src.refs(list(e.refs)),
    });
  });

  const shownIds = new Set(events.map((e) => e.id));
  const rawForeshadowPairs = new Set(
    rawLinks.filter((l) => l.kind === "foreshadow").map((l) => `${l.from_id}|${l.to_id}`),
  );
  const links = rawLinks
    .filter((l) => shownIds.has(l.from_id) && shownIds.has(l.to_id))
    .map((l) => {
      const resting = RESTING_LINK_IDS.has(l.id) && TIER0_IDS.has(l.from_id) && TIER0_IDS.has(l.to_id);
      const maxLod = Math.max(lodOf(l.from_id), lodOf(l.to_id));
      const minZoom = resting ? undefined : maxLod <= 1 ? 1.8 : 2.8;
      let kind = LOCAL_LINK_KIND[l.kind] || l.kind;
      if (l.kind !== "foreshadow" && kind === "foreshadow" && rawForeshadowPairs.has(`${l.from_id}|${l.to_id}`)) {
        kind = "convergence";
      }
      return clean({
        from: l.from_id,
        to: l.to_id,
        kind,
        label: l.label ? curly(l.label) : undefined,
        major: resting || undefined,
        minZoom,
        certainty: CERTAINTY[l.certainty],
        books: booksOf(l),
        locator: l.locator ? curly(l.locator) : undefined,
        note: l.note ? curly(l.note) : undefined,
        refs: src.refs(list(l.refs)),
      });
    });

  const spanCited = spans.flatMap((s) => list(s.refs));
  const chCited = [...new Set([...list(ch.refs), ...spanCited])];

  // Give the closing winter/reunion era a slight right margin beyond New Year's Day 1803 so the closing span clears the frame cleanly.
  const eraBounds = eras.map((e) => (e.id === "era-frame-reckoning" ? { ...e, t1: Math.max(e.t1, 1803.45) } : e));

  const geography = clean({
    chart: "timeline",
    archetype: "chronicle",
    calendar: sheet.calendar_title || ch.calendar_label || sheet.subtitle,
    note: curly(ch.calendar_basis || sheet.note),
    keyLabels: sheet.key_labels,
    eras: eraBounds.map((e) => clean({ id: e.id, label: e.label, dates: e.dates, t0: e.t0, t1: e.t1, kind: e.kind })),
    scale: {
      unit: "year",
      segments: eraBounds.map((e) => clean({ id: e.id, t0: e.t0, t1: e.t1 })),
    },
    tracks: tracks.map((t, i) => clean({
      id: t.id,
      label: t.label,
      sublabel: t.sublabel,
      kind: LOCAL_TRACK_KIND[t.kind] || t.kind,
      tint: TRACK_TINT[t.id] || PALETTE[i % PALETTE.length],
    })),
    spans: spans.map((s) => clean({
      id: s.id,
      label: curly(s.id === "span-planned-reunion" ? say("span-planned-reunion") : s.label),
      track: SPAN_ESTATE_TRACK[s.id] || s.track_id,
      t0: s.t0,
      t1: s.t1,
      kind: LOCAL_SPAN_KIND[s.kind] || s.kind,
      certainty: CERTAINTY[s.certainty],
      books: booksOf(s),
      actors: actorsAt(s),
      note: s.note ? curly(s.note) : undefined,
    })),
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
        characters: say("proj-characters"),
      },
      timeUnit: sheet.time_unit,
      actors: actors.map((a, i) => clean({
        id: a.id,
        label: a.label,
        color: TRACK_TINT[a.track_id] || PALETTE[i % PALETTE.length],
        kind: a.kind,
        trackId: a.track_id === "earnshaw-heights" ? "earnshaw-heights" : "linton-grange",
      })),
      presets: list(sheet.presets).map((p) => clean({
        id: p.id,
        label: p.label,
        note: p.note,
        projection: p.projection,
        trackIds: p.track_ids,
        domain: p.domain,
        fitAxes: p.fit_axes,
      })),
    }),
  });

  const geom = timelineLayout.prepare({ ...geography, standard: 3 });
  const wrong = misplaced(geom);
  if (wrong.length) throw new Error(`${SHEET}: layout check failed\n  ${wrong.join("\n  ")}`);

  const books = buildBooks(all, sheet, geography);
  geography.sources = src.list;
  tagSheet(all, SHEET, { geography, places: {}, books: Object.values(books) });

  // Export canonical within_id parent pointers cleanly for side-by-side map cross-highlighting.
  const placeParents = {};
  for (const pl of all.geography.places || []) {
    if (pl.id && pl.within_id && pl.id !== pl.within_id) placeParents[pl.id] = pl.within_id;
  }
  if (Object.keys(placeParents).length) geography.placeParents = placeParents;

  const regions = Object.fromEntries(
    geom.eras.map((e) => [e.label, [e.xLeft, e.yTop, e.xRight - e.xLeft, e.yBottom - e.yTop].map(Math.round)]),
  );
  const bookFiles = Object.keys(books);
  const mapDoc = clean({
    version: 1,
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    kind: sheet.kind,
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
  if (!outBase && !options?.draft) writeStage(dir, "live");

  const counts = {
    total: events.length,
    tier0: events.filter((e) => e.lod === 0).length,
    tier1: events.filter((e) => e.lod === 1).length,
    tier2: events.filter((e) => e.lod === 2).length,
    placeLinked: events.filter((e) => e.place_ids?.length).length,
    linksTotal: links.length,
    linksResting: links.filter((l) => !l.minZoom).length,
    clusters: geom.clusters?.length || 0,
  };
  return { ...weigh(path.join(dir, "map.json")), counts };
}

module.exports = { generate, SHEET };
if (require.main === module) {
  const arg = process.argv[2] === "--out" ? process.argv[3] : process.argv[2];
  console.log(JSON.stringify(generate(arg)));
}
