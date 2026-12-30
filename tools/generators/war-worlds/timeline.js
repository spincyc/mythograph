// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline for H. G. Wells's The War of the Worlds.
// Covers all 86 canonical events from sources/war-worlds/chronology.json in Mythograph's shared
// engraved archival style (Chronicle / Blueprint / Ink), with zero painted-poster structures:
//   - Tier 0 (minZoom: 1, lod: 0): 28 curated resting milestones spanning all 5 time columns & 4 tracks,
//     with all 8 canonical duration spans, // scale breaks after the Astronomical Prelude and before Six Years Later,
//     and 2 cleanly separated non-crossing resting links with disjoint endpoints.
//   - Tier 1 (minZoom: 1.6, lod: 1): ~30 chapter/arc beats (including all remaining legacy tour anchors).
//   - Tier 2 (minZoom: 2.8, lod: 2): all remaining canonical scene events (86 total), with density rug ticks.
//   - Multi-axis projections: Days x threads, Days x reading (exposing Book I Ch. 14-17 flashback!), By theater, By character.
//   - Place-linked (verbatim place_ids[] + 88 within_id placeParents) for side-by-side map sync.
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

const SHEET = "war-worlds-timeline";

// 28 curated resting Tier-0 milestones (minZoom: 1, lod: 0) balanced across all 4 eras & 4 tracks.
const TIER0_IDS = new Set([
  // Era 1 — Astronomical Prelude (3)
  "ev-1894-flashes",
  "ev-first-flare",
  "ev-ottershaw-vigil",
  // Era 2 — Three Days in Surrey (9)
  "ev-cyl1-impact",
  "ev-heat-ray-deputation",
  "ev-cyl2-impact",
  "ev-leatherhead-drive",
  "ev-cyl3-tripods",
  "ev-london-sunday",
  "ev-shepperton-kill",
  "ev-walton-curate",
  "ev-halliford-smoke",
  // Era 3 — The Flight, and the House at Sheen (9)
  "ev-london-alarm",
  "ev-barnet-crossing",
  "ev-cyl6-wimbledon",
  "ev-cyl5-sheen",
  "ev-cyl7-primrose",
  "ev-thunder-child",
  "ev-sheen-gunfire",
  "ev-curate-death",
  "ev-sheen-stillness",
  // Era 4 — Dead London and Home Again (7)
  "ev-sheen-escape",
  "ev-putney-hill",
  "ev-fulham-walk",
  "ev-cry-stops",
  "ev-primrose-hill",
  "ev-reunion",
  "ev-epilogue",
]);

// Defining headline anchors styled larger at rest.
const MAJOR_IDS = new Set([
  "ev-ottershaw-vigil",
  "ev-cyl1-impact",
  "ev-heat-ray-deputation",
  "ev-cyl3-tripods",
  "ev-shepperton-kill",
  "ev-halliford-smoke",
  "ev-london-alarm",
  "ev-cyl5-sheen",
  "ev-thunder-child",
  "ev-curate-death",
  "ev-sheen-escape",
  "ev-cry-stops",
  "ev-primrose-hill",
  "ev-reunion",
  "ev-epilogue",
]);

// Remaining legacy tour stops promoted to Tier 1 (minZoom: 1.6).
const LEGACY_TIER1_IDS = new Set([
  "ev-cyl4-bushey",
  "ev-sheen-first-man",
  "ev-coal-cellar",
  "ev-steamer",
  "ev-flying-shape",
  "ev-late-moon",
  "ev-cylinder-opens",
  "ev-shepperton-boil",
  "ev-thunder-child-wreck",
  "ev-city-sunrise",
]);

// Two cleanly separated, non-crossing resting links with strictly disjoint endpoints that never slice
// across 'Ten cylinders, one a night' or 'Red weed overgrowth & rot'.
// Extra causal/echo links (lnk-1894-cyl1, lnk-smoke-alarm, lnk-cyl7-primrose, lnk-primrose-epilogue) reveal at minZoom 1.8.
const RESTING_LINK_IDS = new Set([
  "lnk-shepperton-blackwater", // ev-shepperton-kill -> ev-thunder-child (dotted echo, gutter 2)
  "lnk-cry-sunrise",           // ev-cry-stops -> ev-primrose-hill (solid causal, gutter 3, zero span crossings)
]);

const EPILOGUE_EVENT_IDS = new Set([
  "ev-ww-red-weed-retrospective",
  "ev-epilogue",
]);

const TRACK_TINT = {
  "martian-advance": "#8c3b2e",
  "narrator-surrey": "#2c688a",
  "brother-exodus": "#2a7556",
  "sheen-captivity": "#6b4c7a",
};

const THEATER_TINT = {
  surrey: "#2c688a",
  "sheen-ruined-house": "#6b4c7a",
  london: "#8c3b2e",
  essex: "#2a7556",
};

const ERA_KIND = {
  prelude: "prologue",
  invasion: "era",
  siege: "era",
  aftermath: "era",
};

const LOCAL_TRACK_KIND = {
  ...TRACK_KIND,
  global: "world",
  personal: "personal",
  parallel: "thread",
  interior: "realm",
};

const LOCAL_SPAN_KIND = {
  ...SPAN_KIND,
  campaign: "war",
  journey: "voyage",
  captivity: "exile",
  ecology: "era",
  aftermath: "era",
  gap: "era",
};

const LOCAL_LINK_KIND = {
  ...LINK_KIND,
  cause: "causal",
};

const TIER1_QUOTA_BY_ERA = {
  "astronomical-prelude": 2,
  "surrey-outbreak": 11,
  "sheen-and-exodus": 9,
  "dead-london-aftermath": 8,
};

const LONDON_IDS = new Set([
  "london", "waterloo-station", "fleet-street", "victoria", "trafalgar-square", "westminster",
  "regents-park", "primrose-hill", "albert-terrace", "st-edmunds-terrace", "st-johns-wood",
  "st-johns-wood-road", "house-st-johns-wood-hosts", "harrow-road-shelter", "chalk-farm",
  "wimbledon", "wimbledon-common", "putney-hill", "putney-common", "putney-bridge",
  "putney-coal-cellar", "inn-putney-hill", "roehampton", "mortlake", "fulham", "walham-green",
  "south-kensington", "exhibition-road", "hyde-park", "marble-arch", "baker-street-top",
  "park-road", "canal-bridge", "st-martins-le-grand", "ealing",
]);
const ESSEX_IDS = new Set([
  "edgware", "high-barnet", "chipping-barnet", "east-barnet", "chipping-ongar",
  "chelmsford", "tillingham", "blackwater-estuary", "off-blackwater", "foulness", "ostend",
]);
const SHEEN_IDS = new Set([
  "east-sheen", "white-house-sheen", "sheen-first-villa", "sheen-wash-up-kitchen",
  "sheen-peep-hole", "sheen-crater-floor", "sheen-scullery-pump", "sheen-coal-cellar",
  "sheen-rear-pantry", "sheen-rubble-slope", "sheen-walled-garden", "sheen-pit-rim",
  "sheen-mortlake-road",
]);

function resolvePlaceContext(group, ev) {
  const sc = ev.scene_id ? group.byId.scenes.get(ev.scene_id) : null;
  const verbatim = list(ev.place_ids).length
    ? list(ev.place_ids)
    : [...new Set([...(sc?.place_id ? [sc.place_id] : []), ...(ev.place_id ? [ev.place_id] : []), ...list(sc?.place_ids)])];
  const chain = [...verbatim];
  const seen = new Set(chain);
  for (const pid of verbatim) {
    let cur = group.byId.places.get(pid)?.within_id;
    for (let depth = 0; cur && depth < 8; depth++) {
      if (!seen.has(cur)) {
        seen.add(cur);
        chain.push(cur);
      }
      cur = group.byId.places.get(cur)?.within_id;
    }
  }
  let theater = null;
  for (const pid of chain) {
    const pl = group.byId.places.get(pid);
    if (SHEEN_IDS.has(pid) || pl?.theater_id === "sheen-ruined-house") { theater = "sheen-ruined-house"; break; }
    if (ESSEX_IDS.has(pid)) { theater = "essex"; break; }
    if (LONDON_IDS.has(pid)) { theater = "london"; break; }
  }
  if (!theater) {
    if (ev.track_id === "sheen-captivity") theater = "sheen-ruined-house";
    else if (ev.track_id === "brother-exodus") theater = "essex";
    else theater = "surrey";
  }
  return { place_ids: verbatim.length ? verbatim : undefined, theater };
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
    const quota = Math.max(0, (TIER1_QUOTA_BY_ERA[eraId] ?? 8) - already);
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
    const plateEra = EPILOGUE_EVENT_IDS.has(e.id)
      ? "six-years-later"
      : e.era_id === "dead-london-aftermath"
        ? "dead-london-days"
        : e.era_id;
    return clean({
      id: e.id,
      name: curly(e.name),
      t: e.t,
      era: plateEra,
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
      locator: e.locator ? curly(e.locator) : undefined,
      note: e.note ? curly(e.note) : undefined,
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
      const rawLabel = l.id === "lnk-henderson-suppressed-wire" ? say("lnk-henderson-wire") : l.label;
      return clean({
        from: l.from_id,
        to: l.to_id,
        kind: LOCAL_LINK_KIND[l.kind] || l.kind,
        label: rawLabel ? curly(rawLabel) : undefined,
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

  const theaterDefs = [
    { id: "surrey", label: say("th-surrey-thames"), color: THEATER_TINT.surrey },
    { id: "sheen-ruined-house", label: say("th-sheen-house"), color: THEATER_TINT["sheen-ruined-house"] },
    { id: "london", label: say("th-london-primrose"), color: THEATER_TINT.london },
    { id: "essex", label: say("th-essex-coast"), color: THEATER_TINT.essex },
  ];

  // Split the closing aftermath era into Days 19-29 and a dedicated Six years later column
  // separated by an explicit // scale break matching dracula-timeline's Seven Years Later column.
  const plateEras = [];
  for (const e of eras) {
    if (e.id === "dead-london-aftermath") {
      plateEras.push({
        id: "dead-london-days",
        label: say("era-dead-london-label"),
        dates: say("era-dead-london-dates"),
        t0: e.t0,
        t1: 29.3,
        kind: ERA_KIND[e.kind] || e.kind,
        breakAfter: true,
      });
      plateEras.push({
        id: "six-years-later",
        label: say("era-epilogue-label"),
        dates: say("era-epilogue-dates"),
        t0: 29.45,
        t1: 30.1,
        kind: "era",
      });
    } else {
      plateEras.push({
        id: e.id,
        label: e.label,
        dates: e.dates,
        t0: e.t0,
        t1: e.t1,
        kind: ERA_KIND[e.kind] || e.kind,
        breakAfter: e.id === "astronomical-prelude" || undefined,
      });
    }
  }

  const geography = clean({
    chart: "timeline",
    archetype: "chronicle",
    calendar: sheet.calendar_title || ch.calendar_label || sheet.subtitle,
    note: sheet.note,
    keyLabels: sheet.key_labels,
    eras: plateEras.map((e) => clean({ id: e.id, label: e.label, dates: e.dates, t0: e.t0, t1: e.t1, kind: e.kind })),
    scale: {
      unit: "day",
      segments: plateEras.map((e) => clean({
        id: e.id,
        t0: e.t0,
        t1: e.t1,
        breakAfter: e.breakAfter || undefined,
      })),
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
      label: curly(s.id === "span-recovery-week" ? say("span-recovery-week") : s.label),
      track: s.track_id,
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
