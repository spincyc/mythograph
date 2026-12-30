// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline for Pirate Freedom.
// Covers all 132 canonical events from sources/pirate-freedom/chronology.json across both
// centuries (near-future Cuba/Miami frame and late 17th-century Caribbean/Pacific voyages)
// in Mythograph's shared engraved archival style (Chronicle / Blueprint / Ink):
//   - Tier 0 (minZoom: 1, lod: 0): 33 curated resting milestones spanning all 5 eras & 4 tracks,
//     preserving all oracle/comparison anchors (pf-nj-cuba, pf-monastery, pf-gate-slip,
//     pf-ignacio-guards, pf-preface, pf-priest-miami, pf-ignacio-plan), all 4 duration spans,
//     open return loops, scale breaks, and 3 disjoint, zero-crossing resting links.
//   - Tier 1 (minZoom: 1.6, lod: 1): ~45 chapter/arc beats balanced across eras.
//   - Tier 2 (minZoom: 2.8, lod: 2): all remaining canonical scene events (132 total) + density rug.
//   - Multi-axis projections: Time x tracks, Story x reading, By theater, By character.
//   - Place-linked (verbatim place_ids[] + geography.placeParents) for side-by-side map sync.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const timelineLayout = require("../../../atlas/render/timeline-layout");
const { weigh, writeJSON } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { PALETTE, TRACK_KIND, SPAN_KIND, LINK_KIND, EVENT_SIGN, CERTAINTY, presentAt, list, clean } = require("../../kit/timeline");
const { misplaced } = require("../../kit/sheets/timeline");
const { GROUP, loadSourceGroup, loadPirateFreedomSheet, buildSourceIndex, scopeFilter, sheetTours, resolveSheetDir, writeStage } = require("./common");

const SHEET = "pirate-freedom-timeline";

// 33 curated resting Tier-0 milestones (minZoom: 1, lod: 0) balanced across all 5 eras & 4 tracks.
// Retains every canon-oracle, comparison, loop, and major story anchor.
const TIER0_IDS = new Set([
  // Era 1 — Boyhood in Cuba (4)
  "pf-nj-cuba",               // oracle
  "pf-lessons",               // Brother Ignacio & Father Patrizio
  "pf-monastery",             // oracle / loop target
  "pf-abbot-gate",            // Brother Ignacio weeps at the gate
  // Era 2 — From Havana to Hispaniola (8)
  "pf-gate-slip",             // comparison bootstrap/6
  "pf-stolen-chicken",        // Brother Ignacio tour stop
  "pf-veracruz-burt",         // Burt on the dark pier
  "pf-spain-estrellita",      // Coruña
  "pf-burt-captures",         // Santa Charita taken
  "pf-new-ark",               // logbook reveals the century
  "pf-marooned",              // marooned on Hispaniola
  "pf-gear-for-valentin",     // musket left in the cave (tl-lnk-07 source)
  // Era 3 — Captain of his own ships (7)
  "pf-tortuga-magdelena",     // stealing the Magdelena
  "pf-novia-disguise",        // boy in the cabin is Novia
  "pf-fat-virgin-azuka",      // Azuka freed
  "pf-michet-murder",         // killing Michet
  "pf-novia-reveal",          // gold & Novia's real name
  "pf-valentin-dead",         // Valentin & Francine in the cave
  "pf-cow-island-fire",       // Castillo Blanco burns
  // Era 4 — With Burt's fleet, and the road to Veracruz (7)
  "pf-portobello",            // Portobello fort taken
  "pf-maracaibo",             // sack of Maracaibo
  "pf-callao-fight",          // San Felipo battle off Callao
  "pf-rio-hato",              // ambush for the gold
  "pf-burt-dies",             // Burt gives maps and dies
  "pf-veracruz-wedding",      // wedding in Veracruz
  "pf-ignacio-guards",        // oracle / loop target (veracruz)
  // Era 5 — Priest and writer (7)
  "pf-gulf-return",           // sloop, storm, radio
  "pf-seminary",              // becomes a priest
  "pf-preface",               // readingOrder 1
  "pf-scully-study",          // Bishop Scully
  "pf-capt-cos-web",          // Capt. Cos on the Internet
  "pf-priest-miami",          // last pages on plane to Miami
  "pf-ignacio-plan",          // open return plan (last event)
]);

const MAJOR_IDS = new Set([
  "pf-nj-cuba",
  "pf-abbot-gate",
  "pf-gate-slip",
  "pf-burt-captures",
  "pf-new-ark",
  "pf-marooned",
  "pf-tortuga-magdelena",
  "pf-michet-murder",
  "pf-novia-reveal",
  "pf-cow-island-fire",
  "pf-portobello",
  "pf-callao-fight",
  "pf-burt-dies",
  "pf-veracruz-wedding",
  "pf-ignacio-guards",
  "pf-gulf-return",
  "pf-preface",
  "pf-priest-miami",
  "pf-ignacio-plan",
]);

// Three disjoint, zero-crossing resting links (one per link kind, one wire per gutter, single overhead tier).
// Remaining links (including the second return arc and echo threads) stay available on zoom (>= 1.8) and hover.
const RESTING_LINK_IDS = new Set([
  "tl-lnk-02", // pf-monastery -> pf-gate-slip (time-jump, g0 -> g1)
  "tl-lnk-07", // pf-gear-for-valentin -> pf-valentin-dead (causal, g2 -> g3)
  "tl-lnk-15", // pf-ignacio-plan -> pf-ignacio-guards (inferred time-loop, g5 -> g4)
]);

// Keep Ships, raids & Pacific across the top band through Eras 2–5 so Era 5 reads top-to-bottom
// chronologically (rescue -> seminary -> writing days) without a 460px gutter plunge.
const TRACK_ORDER = [
  "voyages-fleet",
  "households-masks",
  "modern-life",
  "modern-frame",
];

// Archival museum track tints (Chronicle / Blueprint / Ink harmonized).
const TRACK_TINT = {
  "modern-frame": "#6b4c7a",
  "voyages-fleet": "#2c688a",
  "households-masks": "#8c3b2e",
  "modern-life": "#2a7556",
};

const THEATER_TINT = {
  "caribbean-main": "#2c688a",
  "pacific-approaches": "#8c3b2e",
  "atlantic-spain": "#9c6a22",
  "modern-north-america": "#2a7556",
};

// Target Tier-1 (minZoom: 1.6, lod: 1) chapter-beat quotas per era (~45 total).
const TIER1_QUOTA = {
  "boyhood-cuba": 1,
  "brig-to-marooned": 13,
  "magdelena-galley": 15,
  "main-to-veracruz": 12,
  "parishes-miami": 4,
};

function resolveTargetDir(outBase) {
  return resolveSheetDir(SHEET, outBase);
}

// Resolve every event's verbatim place_ids and primary geographic theater.
function resolvePlaceContext(group, ev) {
  const sc = ev.scene_id ? group.byId.scenes.get(ev.scene_id) : null;
  const verbatim = list(ev.place_ids).length
    ? list(ev.place_ids)
    : [...new Set([...(sc?.place_id ? [sc.place_id] : []), ...(ev.place_id ? [ev.place_id] : []), ...list(sc?.place_ids)])];
  const searchChain = [...verbatim];
  const seen = new Set(searchChain);
  for (const pid of verbatim) {
    let cur = group.byId.places.get(pid)?.within_id;
    for (let depth = 0; cur && depth < 8; depth++) {
      if (!seen.has(cur)) {
        seen.add(cur);
        searchChain.push(cur);
      }
      cur = group.byId.places.get(cur)?.within_id;
    }
  }
  let theater = null;
  for (const pid of searchChain) {
    const th = group.byId.places.get(pid)?.theater_id;
    if (th) { theater = th; break; }
  }
  if (!theater) {
    theater = ev.era_id === "parishes-miami" ? "modern-north-america" : "caribbean-main";
  }
  return { place_ids: verbatim.length ? verbatim : undefined, theater };
}

function selectTier1Ids(events, links) {
  const linkDeg = new Map();
  for (const l of links) {
    linkDeg.set(l.from_id, (linkDeg.get(l.from_id) || 0) + 1);
    linkDeg.set(l.to_id, (linkDeg.get(l.to_id) || 0) + 1);
  }
  const byEra = new Map();
  for (const ev of events) {
    if (TIER0_IDS.has(ev.id)) continue;
    const era = ev.era_id || "brig-to-marooned";
    if (!byEra.has(era)) byEra.set(era, []);
    byEra.get(era).push(ev);
  }
  const tier1 = new Set();
  for (const [era, pool] of byEra.entries()) {
    const quota = TIER1_QUOTA[era] ?? 10;
    if (pool.length <= quota) {
      for (const ev of pool) tier1.add(ev.id);
      continue;
    }
    const sorted = [...pool].sort((a, b) => a.t - b.t || (a.reading_order ?? 0) - (b.reading_order ?? 0));
    const score = (e) => (e.major ? 10 : 0) + Math.min(8, linkDeg.get(e.id) || 0) * 2;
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
            label: s.label || ev.date || ev.name,
            locator: s.locator || ev.locator,
            note: s.note,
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

function buildTimeline(outBase, options) {
  const dir = resolveTargetDir(outBase);
  const all = loadSourceGroup(GROUP);
  const { sheet } = loadPirateFreedomSheet(SHEET);
  const { say } = sheetWords(all, SHEET);
  const ch = all.chronology;
  const scope = sheet.scope || {};
  const src = buildSourceIndex(all);

  const eras = scopeFilter(ch.eras, scope.era_ids);
  const tracks = [...scopeFilter(ch.tracks, scope.track_ids)].sort(
    (a, b) => (TRACK_ORDER.indexOf(a.id) + 1 || 99) - (TRACK_ORDER.indexOf(b.id) + 1 || 99),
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
    const { place_ids, theater } = resolvePlaceContext(all, e);
    return clean({
      id: e.id,
      name: e.name,
      t: e.t,
      era: e.era_id,
      track: e.track_id,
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
      theater,
      place_ids,
      locator: e.locator,
      note: e.note,
      refs: src.refs(list(e.refs)),
    });
  });

  const shownIds = new Set(events.map((e) => e.id));
  const links = rawLinks
    .filter((l) => shownIds.has(l.from_id) && shownIds.has(l.to_id))
    .map((l) => {
      const resting = RESTING_LINK_IDS.has(l.id) && TIER0_IDS.has(l.from_id) && TIER0_IDS.has(l.to_id);
      const maxLod = Math.max(lodOf(l.from_id), lodOf(l.to_id));
      const minZoom = resting ? undefined : maxLod <= 1 ? 1.8 : 2.8;
      return clean({
        from: l.from_id,
        to: l.to_id,
        kind: LINK_KIND[l.kind] || l.kind,
        label: l.label,
        minZoom,
        certainty: CERTAINTY[l.certainty],
        books: booksOf(l),
        locator: l.locator,
        note: l.note,
        refs: src.refs(list(l.refs)),
      });
    });

  const seamCited = scopeFilter(ch.calendar_seams || [], scope.calendar_seam_ids).flatMap((s) => list(s.refs));
  const frameCited = scopeFilter(ch.frame_interruptions || [], scope.frame_interruption_ids).flatMap((f) => list(f.refs));
  const spanCited = spans.flatMap((s) => list(s.refs));
  const chCited = [...new Set([...list(ch.refs), ...seamCited, ...frameCited, ...spanCited])];

  const theaterDefs = all.geography.theaters.map((th, i) => ({
    id: th.id,
    label: th.name,
    color: THEATER_TINT[th.id] || PALETTE[i % PALETTE.length],
  }));

  const cycle = ch.loops && clean({
    closedLoop: ch.loops.closed || undefined,
    causalRoots: list(ch.loops.root_event_ids).filter((id) => shownIds.has(id)),
    loops: list(ch.loops.loops)
      .map((lp) => clean({
        id: lp.id,
        label: lp.label,
        kind: lp.kind,
        closed: lp.closed,
        eventIds: list(lp.event_ids).filter((id) => shownIds.has(id)),
        note: lp.note,
      }))
      .filter((lp) => list(lp.eventIds).length > 1),
  });

  const geography = clean({
    chart: "timeline",
    archetype: "cycle",
    calendar: sheet.calendar_title || ch.calendar_label || sheet.subtitle,
    note: sheet.note,
    keyLabels: sheet.key_labels,
    eras: eras.map((e) => clean({ id: e.id, label: e.label, dates: e.dates, t0: e.t0, t1: e.t1, kind: e.kind })),
    scale: {
      segments: eras.map((e) => clean({
        id: e.id,
        t0: e.t0,
        t1: e.t1,
        breakAfter: (e.id === "boyhood-cuba" || e.id === "main-to-veracruz") || undefined,
      })),
    },
    tracks: tracks.map((t, i) => clean({
      id: t.id,
      label: t.label,
      sublabel: t.sublabel,
      kind: TRACK_KIND[t.kind] || t.kind,
      tint: TRACK_TINT[t.id] || PALETTE[i % PALETTE.length],
    })),
    spans: spans.map((s) => clean({
      id: s.id,
      label: s.label,
      track: s.track_id,
      t0: s.t0,
      // Frame the 17th-century pirate voyages span cleanly inside Eras 2–4 so it does not poke 1 unit
      // past the Era 4/5 century scale break.
      t1: s.id === "sp-voyages" ? Math.min(s.t1, 400) : s.t1,
      kind: SPAN_KIND[s.kind] || s.kind,
      certainty: CERTAINTY[s.certainty],
      books: booksOf(s),
      actors: actorsAt(s),
      note: s.note,
    })),
    cycle,
    events,
    links,
    chronology: ch.calendar_basis && clean({
      basis: ch.calendar_basis,
      uncertainty: ch.uncertainty_note,
      travel: ch.travel_note,
      refs: src.refs(chCited),
    }),
    dynamic: clean({
      defaultProjection: sheet.default_projection || "calendar-worlds",
      projections: sheet.projections,
      projectionLabels: {
        "calendar-worlds": say("proj-calendar-worlds"),
        "reading-2d": say("proj-reading-2d"),
        theaters: say("proj-theaters"),
        characters: say("proj-characters"),
      },
      timeUnit: sheet.time_unit,
      theaters: theaterDefs,
      actors: actors.map((a, i) => clean({
        id: a.id,
        label: a.label,
        color: TRACK_TINT[a.track_id] || PALETTE[i % PALETTE.length],
        kind: a.kind,
        trackId: a.track_id,
      })),
      presets: list(sheet.presets).map((p) => clean({
        id: p.id,
        label: p.label,
        note: p.note,
        projection: p.projection,
        trackIds: p.track_ids,
        domain: p.domain,
        loopId: p.loop_id,
        fitAxes: p.fit_axes,
      })),
    }),
  });

  // Verify engraved resting layout and zero misplaced resting labels/spans.
  const geom = timelineLayout.prepare({ ...geography, standard: 3 });
  const wrong = misplaced(geom);
  if (wrong.length) throw new Error(`${SHEET}: layout check failed\n  ${wrong.join("\n  ")}`);

  const books = buildBooks(all, sheet, geography);
  geography.sources = src.list;
  tagSheet(all, SHEET, { geography, places: {}, books: Object.values(books) });

  // Export canonical within_id parent pointers cleanly in geography.placeParents so crosslink.js
  // climbs rooms/ships to port markers without mutating each event's verbatim place_ids array.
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
    tier: sheet.tier || "timeline",
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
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
  if (!options?.draft) writeStage(dir, "live");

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

module.exports = { buildTimeline };
if (require.main === module) {
  const arg = process.argv[2] === "--out" ? process.argv[3] : process.argv[2];
  console.log(JSON.stringify(buildTimeline(arg, { draft: Boolean(arg) })));
}
