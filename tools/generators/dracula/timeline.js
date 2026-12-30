// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline for Bram Stoker's Dracula.
// Covers all 204 canonical events from sources/dracula/chronology.json in Mythograph's shared
// engraved archival style (Chronicle / Blueprint / Ink), with zero painted-poster structures:
//   - Tier 0 (minZoom: 1, lod: 0): 31 curated resting milestones balanced across all 5 eras & 4 threads,
//     with all 8 canonical duration spans, a scale break before the Closing Note, and 5 non-crossing resting links.
//   - Tier 1 (minZoom: 1.6, lod: 1): ~72 chapter/arc beats (including all remaining legacy tour anchors).
//   - Tier 2 (minZoom: 2.8, lod: 2): all remaining canonical events (204 total), with density rug ticks.
//   - Multi-axis projections: Date x threads, Date x reading (epistolary montage), By theater, By character.
//   - Place-linked (verbatim place_ids[] + 152 within_id placeParents) for side-by-side map sync.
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

const SHEET = "dracula-timeline";

// 31 curated resting Tier-0 milestones (minZoom: 1, lod: 0) balanced across all 5 eras & 4 tracks.
const TIER0_IDS = new Set([
  // Era 1 — Castle & Suitors (7)
  "ev-munich-depart",
  "ev-borgo-caleche",
  "ev-three-sisters",
  "ev-three-proposals",
  "ev-seward-renfield",
  "ev-boxes-arrive-castle",
  "ev-shovel-escape",
  // Era 2 — Sea Voyage & Whitby (7)
  "ev-demeter-sails",
  "ev-tall-man-aboard",
  "ev-demeter-wreck",
  "ev-lucy-cliff",
  "ev-boxes-rail-london",
  "ev-renfield-carfax",
  "ev-harker-wedding",
  // Era 3 — Hillingham & Vault (8)
  "ev-transfusion-1",
  "ev-wolf-mrs-westenra",
  "ev-transfusion-4",
  "ev-lucy-dies",
  "ev-piccadilly-sighting",
  "ev-exeter-verify",
  "ev-lucy-staked",
  "ev-manifold-reunion",
  // Era 4 — Boxes & Pincer Chase (8)
  "ev-carfax-29",
  "ev-fire-and-blood",
  "ev-sweep-49",
  "ev-czarina-escape",
  "ev-orient-varna",
  "ev-galatz-bypass",
  "ev-ring-in-snow",
  "ev-borgo-sunset",
  // Era 5 — Seven Years Later (1)
  "ev-closing-note",
]);

// Defining headline anchors styled larger at rest.
const MAJOR_IDS = new Set([
  "ev-borgo-caleche",
  "ev-shovel-escape",
  "ev-demeter-sails",
  "ev-demeter-wreck",
  "ev-lucy-cliff",
  "ev-harker-wedding",
  "ev-lucy-dies",
  "ev-lucy-staked",
  "ev-manifold-reunion",
  "ev-carfax-29",
  "ev-fire-and-blood",
  "ev-sweep-49",
  "ev-czarina-escape",
  "ev-galatz-bypass",
  "ev-borgo-sunset",
  "ev-closing-note",
]);

// Legacy tour stops promoted to Tier 1 when not in Tier 0 so every tour anchor reveals by 1.6x.
const LEGACY_TIER1_IDS = new Set([
  "ev-mate-overboard",
  "ev-captain-at-wheel",
  "ev-transfusion-2",
  "ev-transfusion-3",
  "ev-lucy-walks",
  "ev-szgany-dawn",
]);

// Five high-value resting causal/echo links bridging the May-to-November arc without crowding at 1x.
const RESTING_LINK_IDS = new Set([
  "clnk-demeter-whitby",  // ev-demeter-sails -> ev-demeter-wreck
  "clnk-lucy-stake",      // ev-lucy-dies -> ev-lucy-staked
  "clnk-sweep-escape",    // ev-sweep-49 -> ev-czarina-escape
  "clnk-trance-galatz",   // ev-orient-varna -> ev-galatz-bypass
  "clnk-shovel-scar",     // ev-shovel-escape -> ev-borgo-sunset
]);

// Archival museum track tints harmonized across Chronicle, Blueprint, and Ink.
const TRACK_TINT = {
  "harker-east": "#8c3b2e",
  "whitby-london-women": "#2c688a",
  "seward-vanhelsing": "#2a7556",
  "dracula-cargo": "#6b4c7a",
};

const THEATER_TINT = {
  transylvania: "#8c3b2e",
  whitby: "#2c688a",
  london: "#2a7556",
  "black-sea": "#9c6a22",
};

const ERA_KIND = { epilogue: "era", era: "era" };
const LOCAL_TRACK_KIND = { ...TRACK_KIND, strand: "thread" };
const LOCAL_SPAN_KIND = {
  ...SPAN_KIND,
  captivity: "exile",
  voyage: "voyage",
  sojourn: "location",
  watch: "quest",
  pursuit: "quest",
  illness: "lifespan",
};
const LOCAL_LINK_KIND = {
  ...LINK_KIND,
  cause: "causal",
  sequence: "causal",
  deception: "causal",
  telepathy: "foreshadow",
  frame: "foreshadow",
  causal: "causal",
};

const TIER1_QUOTA_BY_ERA = {
  "era-transylvania": 14,
  "era-whitby": 16,
  "era-siege": 21,
  "era-pursuit": 21,
  "era-note": 1,
};

const WHITBY_IDS = new Set([
  "whitby", "robin-hoods-bay", "mulgrave-woods", "whitby-seat", "whitby-crescent",
  "whitby-st-marys", "whitby-tate-hill", "whitby-piers", "whitby-harbour-basin",
  "whitby-church-steps", "whitby-west-cliff", "whitby-bridge", "whitby-mina-lucy-room",
]);
const BLACK_SEA_IDS = new Set([
  "varna", "galatz", "galatz-hotel", "burgen-strasse-16", "churchyard-of-st-peter",
  "czarina-catherine", "demeter", "demeter-deck", "demeter-captains-cabin",
  "bay-of-biscay", "gibraltar", "dardanelles", "bosphorus", "black-sea", "danube",
  "sereth-bistritza", "steam-launch", "fundu", "strasba",
]);
const TRANSYLVANIA_IDS = new Set([
  "castle-dracula", "borgo-pass", "borgo-by-road", "bistritz", "klausenburgh",
  "hotel-royale", "golden-krone-hotel", "golden-krone-harker-room", "mittel-land",
  "black-caleche", "munich", "vienna", "buda-pesth", "buda-pesth-hospital",
  "buda-pesth-sickroom", "transylvania", "veresti", "moldavia", "holy-circle",
  "sunset-hollow", "borgo-prund",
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
    if (WHITBY_IDS.has(pid) || pl?.theater_id === "whitby-harbour") { theater = "whitby"; break; }
    if (BLACK_SEA_IDS.has(pid)) { theater = "black-sea"; break; }
    if (TRANSYLVANIA_IDS.has(pid) || pl?.theater_id === "castle-dracula-rock" || pl?.theater_id === "moldavia-to-borgo") {
      theater = "transylvania"; break;
    }
    if (pl?.theater_id === "purfleet-houses") { theater = "london"; break; }
  }
  if (!theater) {
    if (ev.id.includes("galatz") || ev.id.includes("varna")) theater = "black-sea";
    else if (ev.era_id === "era-note") theater = "transylvania";
    else theater = "london";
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
    const quota = Math.max(0, (TIER1_QUOTA_BY_ERA[eraId] ?? 16) - already);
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

  // Ensure era bounds cleanly encompass flashback events (ev-british-museum-research at t=120 in era-transylvania)
  // and join contiguous 1893 months without spurious // breaks, reserving // strictly for the 7-year Closing Note gap.
  const eraBounds = eras.map((era, idx) => {
    const own = rawEvents.filter((e) => e.era_id === era.id);
    const t0 = own.length ? Math.min(era.t0, ...own.map((e) => e.t)) : era.t0;
    const rawT1 = own.length ? Math.max(era.t1, ...own.map((e) => e.t)) : era.t1;
    const next = eras[idx + 1];
    const t1 = next && era.id !== "era-pursuit" ? Math.max(rawT1, next.t0) : rawT1;
    return { ...era, t0, t1 };
  });

  const events = rawEvents.map((e) => {
    const lod = lodOf(e.id);
    const minZoom = lod === 0 ? undefined : lod === 1 ? 1.6 : 2.8;
    const { place_ids, theater } = resolvePlaceContext(all, e);
    return clean({
      id: e.id,
      name: e.id === "ev-exeter-verify" ? say("ev-exeter-verify") : e.name,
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
      return clean({
        from: l.from_id,
        to: l.to_id,
        kind: LOCAL_LINK_KIND[l.kind] || l.kind,
        label: l.label,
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
    { id: "transylvania", label: say("th-transylvania"), color: THEATER_TINT.transylvania },
    { id: "whitby", label: say("th-whitby"), color: THEATER_TINT.whitby },
    { id: "london", label: say("th-london"), color: THEATER_TINT.london },
    { id: "black-sea", label: say("th-black-sea"), color: THEATER_TINT["black-sea"] },
  ];

  const geography = clean({
    chart: "timeline",
    archetype: "chronicle",
    calendar: sheet.calendar_title || ch.calendar_label || sheet.subtitle,
    note: sheet.note,
    keyLabels: sheet.key_labels,
    eras: eraBounds.map((e) => clean({ id: e.id, label: e.label, dates: e.dates, t0: e.t0, t1: e.t1, kind: ERA_KIND[e.kind] || e.kind })),
    scale: {
      unit: "day",
      segments: eraBounds.map((e) => clean({
        id: e.id,
        t0: e.t0,
        t1: e.t1,
        breakAfter: e.id === "era-pursuit" || undefined,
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
      label: s.label,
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
