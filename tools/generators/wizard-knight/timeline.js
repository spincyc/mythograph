// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline for The Wizard Knight.
// Covers both volumes (The Knight, The Wizard) and all 429 canonical events from
// sources/wizard-knight/chronology.json in Mythograph's shared engraved archival style
// (Chronicle / Blueprint / Ink), with zero painted-poster structures:
//   - Tier 0 (minZoom: 1, lod: 0): 38 curated resting milestones spanning all 5 eras & 4 realm tracks,
//     retaining all 17 legacy tour/oracle/comparison anchor IDs (including wk-k-cabin and wk-letter),
//     all 7 duration spans, piecewise scale breaks, and clean resting dilation/retrograde links.
//   - Tier 1 (minZoom: 1.6, lod: 1): ~120 chapter/arc beats evenly balanced across The Knight & The Wizard.
//   - Tier 2 (minZoom: 2.8, lod: 2): all remaining canonical scene events (429 total) + density rug.
//   - Multi-axis projections: Time x realms, Story x reading, By theater, By volume, By character.
//   - Place-linked (verbatim place_ids[] + geography.placeParents) for side-by-side map sync.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const timelineLayout = require("../../../atlas/render/timeline-layout");
const { weigh, writeJSON } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { PALETTE, TRACK_KIND, SPAN_KIND, LINK_KIND, EVENT_SIGN, CERTAINTY, presentAt, list, clean } = require("../../kit/timeline");
const { misplaced } = require("../../kit/sheets/timeline");
const { loadWKGroup, loadWKSheet, buildSourceIndex, scopeFilter, sheetTours, resolveSheetDir, writeStage } = require("./common");

const SHEET = "wizard-knight-timeline";

// 38 curated resting Tier-0 milestones (minZoom: 1, lod: 0) balanced across all 5 eras & 4 tracks.
// Retains ALL 17 legacy event IDs so all 4 tours, canon oracles, and comparison deep links stay intact.
const TIER0_IDS = new Set([
  // Era 1 — The boy and the sea (8)
  "wk-k-cabin",                        // legacy / oracle / tour
  "wk-k-crossing",                     // America -> Aelfrice
  "wk-k-bluestone",                    // legacy / tour / retrograde target
  "wk-k-hut",                          // Bold Berthold
  "wk-k-disiri-manhood",               // legacy / tour
  "wk-k-accolade",                     // Disiri knights Able in Aelfrice
  "wk-k-gylf-trade",                   // Bodachan give Gylf
  "wk-k-leap-aelfrice",                // leap into sea with Kelpies
  // Era 2 — Glas, Muspel and Sheerwall (7)
  "wk-k-isle-of-glas",                 // Tower of Glas
  "wk-k-setr-sun",                     // Garsecg revealed as Setr
  "wk-k-three-years",                  // legacy / tour (3 years lost)
  "wk-k-muspel",                       // down into Muspel
  "wk-k-one-year",                     // legacy / tour (1 year lost)
  "wk-k-marder-fealty",                // Sheerwall trial
  "wk-k-org-fight",                    // Org and Gylf
  // Era 3 — The road north, and Skai (8)
  "wk-k-beel-mice",                    // Mountain Men on the cliffs
  "wk-k-idnn-given",                   // Idnn to giant king
  "wk-k-pass-raid",                    // Angrborn raid
  "wk-k-toug-found",                   // Toug found in Aelfrice
  "wk-k-battle-of-the-grotto",         // phantom knights beat Grengarm
  "wk-k-grengarm-skai",                // legacy / tour (carried to Skai)
  "wk-w-20yr-skai",                    // legacy (20 years in Skai)
  "w-spring-mimir",                    // legacy / tour / retrograde source
  // Era 4 — The pass and Utgard (6)
  "wk-w-able-returns",                 // legacy / tour (green and gold)
  "wk-w-leort-woddet",                 // unhorsed in the pass
  "w-who-stabbed-the-king",            // Utgard murder
  "wk-w-lost-love",                    // room of lost love / Mag
  "w-powers-he-swore-away",            // Valfather oath explained
  "wk-w-sea-dragons",                  // Aelfrice shore / Kulili
  // Era 5 — The south, and the last fire (9)
  "w-what-the-helm-shows",             // old helm reveals Uri
  "w-able-remembers-disiri-as-a-child", // legacy / tour
  "w-escan-at-swords-point",           // legacy / tour
  "wk-w-down-niflheim",                // most low god in Niflheim
  "w-kingsdoom-has-fallen",            // legacy / tour (summer skip)
  "w-able-breaks-his-oath-by-a-trifle", // legacy / tour
  "w-oath-broken-openly",              // legacy / tour
  "w-disiri-drinks-his-blood",         // legacy / tour
  "w-helm-in-the-river",               // legacy / tour
  "wk-letter",                         // legacy / comparison / oracle / tour
]);

// Headline anchors styled as major resting milestones.
const MAJOR_IDS = new Set([
  "wk-k-cabin",
  "wk-k-bluestone",
  "wk-k-disiri-manhood",
  "wk-k-three-years",
  "wk-k-one-year",
  "wk-k-grengarm-skai",
  "wk-w-20yr-skai",
  "w-spring-mimir",
  "wk-w-able-returns",
  "w-who-stabbed-the-king",
  "wk-w-lost-love",
  "w-escan-at-swords-point",
  "wk-w-down-niflheim",
  "w-kingsdoom-has-fallen",
  "w-oath-broken-openly",
  "w-disiri-drinks-his-blood",
  "w-helm-in-the-river",
  "wk-letter",
]);

// Six high-value resting time-dilation / retrograde / callback links bridging the seven-world arc cleanly at 1x.
const RESTING_LINK_IDS = new Set([
  "tl-lnk-02-wk-k-leap-aelfrice-to-wk-k-three-years",
  "tl-lnk-03-wk-k-muspel-to-wk-k-one-year",
  "tl-lnk-05-wk-w-20yr-skai-to-wk-w-able-returns",
  "tl-lnk-06-wk-w-20yr-skai-to-wk-k-bluestone",
  "tl-lnk-11-wk-w-down-niflheim-to-wk-w-redhall-gate",
  "lk-w-child-in-aelfrice",
]);

// Archival museum track tints (Chronicle / Blueprint / Ink harmonized).
const TRACK_TINT = {
  skai: "#9c6a22",
  mythgarthr: "#2a7556",
  lower: "#8c3b2e",
  frame: "#2c688a",
};

const THEATER_TINT = {
  "seven-worlds": "#2c688a",
  mythgarthr: "#2a7556",
};

// Target Tier-1 (minZoom: 1.6, lod: 1) chapter-beat quotas per volume for balanced zoom discovery.
const TIER1_QUOTA = {
  "the-knight": 60,
  "the-wizard": 60,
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
    theater = ev.track_id === "mythgarthr" ? "mythgarthr" : "seven-worlds";
  }
  return { place_ids: verbatim.length ? verbatim : undefined, theater };
}

// Deterministically stratify remaining events into Tier 1 (chapter/arc beats, minZoom: 1.6) and Tier 2 (full scenes, minZoom: 2.8).
function selectTier1Ids(events, links) {
  const linkDeg = new Map();
  for (const l of links) {
    linkDeg.set(l.from_id, (linkDeg.get(l.from_id) || 0) + 1);
    linkDeg.set(l.to_id, (linkDeg.get(l.to_id) || 0) + 1);
  }
  const byVol = new Map();
  for (const ev of events) {
    if (TIER0_IDS.has(ev.id)) continue;
    const vol = list(ev.work_ids)[0] || "the-knight";
    if (!byVol.has(vol)) byVol.set(vol, []);
    byVol.get(vol).push(ev);
  }
  const tier1 = new Set();
  for (const [vol, pool] of byVol.entries()) {
    const quota = TIER1_QUOTA[vol] ?? 50;
    if (pool.length <= quota) {
      for (const ev of pool) tier1.add(ev.id);
      continue;
    }
    const sorted = [...pool].sort((a, b) => a.t - b.t || (a.reading_order ?? 0) - (b.reading_order ?? 0));
    const score = (e) => (e.major ? 10 : 0) + Math.min(8, linkDeg.get(e.id) || 0) * 1.5 + (e.track_id !== "mythgarthr" ? 3 : 0);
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

// Keep event sign vocabulary compact so the resting key stays clean (<= 8 signs).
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
  const all = loadWKGroup();
  const { sheet } = loadWKSheet(SHEET);
  const { say } = sheetWords(all, SHEET);
  const ch = all.chronology;
  const scope = sheet.scope || {};
  const src = buildSourceIndex(all);

  const eras = scopeFilter(ch.eras, scope.era_ids);
  const tracks = scopeFilter(ch.tracks, scope.track_ids);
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
        major: resting || undefined,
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

  const geography = clean({
    chart: "timeline",
    archetype: "chronicle",
    calendar: sheet.calendar_title || ch.calendar_label || sheet.subtitle,
    note: sheet.note,
    keyLabels: sheet.key_labels,
    eras: eras.map((e) => clean({ id: e.id, label: e.label, dates: e.dates, t0: e.t0, t1: e.t1, kind: e.kind })),
    scale: {
      segments: eras.map((e) => clean({
        id: e.id,
        t0: e.t0,
        t1: e.t1,
        breakAfter: (e.id === "era-crossing" || e.id === "era-embassy") || undefined,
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
      t1: s.t1,
      kind: SPAN_KIND[s.kind] || s.kind,
      certainty: CERTAINTY[s.certainty],
      books: booksOf(s),
      actors: actorsAt(s),
      note: s.note,
    })),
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
        volumes: say("proj-volumes"),
        characters: say("proj-characters"),
      },
      timeUnit: sheet.time_unit,
      bookOrder: list(sheet.book_order).map((wid) => all.byId.volumes.get(wid).title),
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
  // climbs sub-places (e.g. rooms -> castles -> Mythgarthr/Seven Worlds) without mutating verbatim place_ids.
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
