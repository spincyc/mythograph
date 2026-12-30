// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline for The Coldfire Trilogy & Prequels.
// Covers all 5 volumes (Nightborn: Coldfire Rising, Dominion, Black Sun Rising, When True Night Falls,
// Crown of Shadows) and all 582 canonical events from sources/coldfire/chronology.json in Mythograph's
// shared engraved archival style (Chronicle / Blueprint / Ink), with zero painted-poster structures:
//   - Tier 0 (minZoom: 1, lod: 0): 40 curated resting milestones spanning all 5 eras & 4 tracks,
//     retaining all 11 legacy tour/link anchor IDs, 10 duration spans, piecewise scale breaks, and
//     non-crossing resting causal/echo links.
//   - Tier 1 (minZoom: 1.6, lod: 1): ~150 major chapter/arc beats evenly balanced across all 5 volumes.
//   - Tier 2 (minZoom: 2.8, lod: 2): all remaining canonical scene events (582 total), with density rug ticks.
//   - Multi-axis projections: Time × realms, Story × reading (publication order), By continent, By volume, By character.
//   - Place-linked (place_ids[] from scene_id + ancestor within_id chain) for side-by-side map sync.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const timelineLayout = require("../../../atlas/render/timeline-layout");
const { weigh, writeJSON } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { PALETTE, TRACK_KIND, SPAN_KIND, LINK_KIND, EVENT_SIGN, CERTAINTY, presentAt, list, clean } = require("../../kit/timeline");
const { misplaced } = require("../../kit/sheets/timeline");
const { loadColdfireGroup, loadColdfireSheet, buildSourceIndex, scopeFilter, sheetTours, resolveSheetDir, writeStage } = require("./common");

const SHEET = "coldfire-timeline";

// 40 curated resting Tier-0 milestones (minZoom: 1, lod: 0) balanced across all 5 eras & 4 tracks.
// Retains ALL 11 legacy event IDs so all 5 reading tours and cross-sheet deep links remain 100% intact.
const TIER0_IDS = new Set([
  // Era 1 — The first colony (6)
  "cf-landing",
  "cf-true-night",
  "cf-casca-sacrifice",            // legacy
  "cf-angie-ward",
  "cf-leo-sacrifice",              // legacy
  "cf-proto-rakh",
  // Era 2 — Twelve centuries of Erna (8)
  "cf-pravida-41",
  "cf-schism",
  "cf-merentha-sacrifice",         // legacy
  "cf-karril-contact",
  "cf-dominion-amoril",            // legacy
  "cf-forest-crusade",
  "cf-lema-built",
  "cf-merentha-massacre",
  // Era 3 — Black Sun Rising (9)
  "cf-bsr-jaggonath",
  "cf-bsr-senzei-sacrifice",       // legacy
  "cf-bsr-black-sun",
  "cf-bsr-forest-keep",
  "cf-bsr-canopy",
  "cf-bsr-achron-camp",
  "cf-senzei",                     // legacy
  "cf-bsr-lema-fall",
  "cf-bsr-faraday-sail",
  // Era 4 — When True Night Falls (8)
  "wtnf-dream-of-the-dismissal",
  "cf-wtnf-mercia",
  "wtnf-karril-refuses-to-help",
  "cf-wtnf-terata",
  "cf-wtnf-esperanova",
  "cf-wtnf-prince-bound",          // legacy
  "wtnf-one-thing-of-lasting-value", // legacy
  "cf-wtnf-toshida-compact",
  // Era 5 — Crown of Shadows (9)
  "cf-cos-faraday-return",
  "cs-blue-blood-on-the-table",
  "cf-cos-tarrant-hell",
  "cf-cos-flight-north",
  "cf-mount-shaitan",              // legacy
  "cf-cos-keep-fall",
  "cf-cos-lethe-seal",             // legacy
  "cf-cos-merentha-wedding",
  "cf-cos-black-ridge-dawn",       // legacy
]);

// Defining headline anchors styled as major resting milestones (all 11 legacy anchors + 5 climax pivots).
const MAJOR_IDS = new Set([
  "cf-casca-sacrifice",
  "cf-leo-sacrifice",
  "cf-merentha-sacrifice",
  "cf-dominion-amoril",
  "cf-forest-crusade",
  "cf-merentha-massacre",
  "cf-bsr-senzei-sacrifice",
  "cf-bsr-forest-keep",
  "cf-senzei",
  "cf-bsr-lema-fall",
  "cf-bsr-faraday-sail",
  "cf-wtnf-prince-bound",
  "wtnf-one-thing-of-lasting-value",
  "cf-cos-tarrant-hell",
  "cf-mount-shaitan",
  "cf-cos-keep-fall",
  "cf-cos-lethe-seal",
  "cf-cos-black-ridge-dawn",
]);

// Four resting cross-era causal/echo links bridging the twelve-century arc cleanly
// with zero crossings and zero intra-column multi-gutter detours (tl-lnk-05 reveals on zoom >= 1.8).
const RESTING_LINK_IDS = new Set([
  "tl-lnk-01", // cf-casca-sacrifice -> cf-mount-shaitan
  "tl-lnk-02", // cf-leo-sacrifice -> cf-cos-lethe-seal
  "tl-lnk-07", // cf-dominion-amoril -> cs-blue-blood-on-the-table
  "tl-lnk-08", // cf-wtnf-toshida-compact -> cf-cos-tarrant-hell
]);

// Align proper-noun casing on resting milestones with the paired atlas map ("The Hunter's Keep", "Fae").
const normalizeEventName = (name) =>
  String(name)
    .replace(/\bHunter’s keep\b/g, "Hunter’s Keep")
    .replace(/\band the fae is\b/g, "and the Fae is");

// Visual track placement overrides keeping geographical & continuation band headings clean across all 5 eras:
//   - cf-proto-rakh (Pravida joins the explorers) starts the rakh-east-south line in Era 1 so continuation heading
//     RAKH, EAST & SOUTH repeats cleanly at Column 4 (When True Night Falls).
//   - span-iezu-aftermath ("Calesta’s war in the west") sits inside church-west (western realm) rather than an
//     orphan event-free rakh-east-south sliver in Column 5 (Crown of Shadows).
const EVENT_TRACK_OVERRIDE = {
  "cf-proto-rakh": "rakh-east-south",
};
const SPAN_TRACK_OVERRIDE = {
  "span-iezu-aftermath": "church-west",
};

// Readable canonical X-axis ruler ticks grounded strictly in dated events from sources/coldfire/chronology.json.
const AXIS_TICKS = [
  { t: 1.4, segment: "era-landing", label: "Day 1", major: true },
  { t: 13, segment: "era-landing", label: "Day 13", major: true },
  { t: 22.3, segment: "era-landing", label: "Year Two", major: true },
  { t: 119, segment: "era-centuries", label: "41 A.S.", major: true },
  { t: 152, segment: "era-centuries", label: "~347", major: true },
  { t: 175.5, segment: "era-centuries", label: "613", major: true },
  { t: 208, segment: "era-centuries", label: "846", major: true },
  { t: 228, segment: "era-centuries", label: "1183", major: true },
  { t: 248, segment: "era-centuries", label: "1246", major: true },
  { t: 262, segment: "era-bsr", label: "Autumn 1246", major: true },
  { t: 312.56, segment: "era-bsr", label: "Winter", major: true },
  { t: 324.05, segment: "era-bsr", label: "1247", major: true },
  { t: 336, segment: "era-wtnf", label: "Spring 1247", major: true },
  { t: 395.88, segment: "era-wtnf", label: "Some weeks after", major: true },
  { t: 408, segment: "era-cos", label: "~1248", major: true },
  { t: 424.83, segment: "era-cos", label: "Spring", major: true },
  { t: 490.01, segment: "era-cos", label: "Dry season", major: true },
];

// Archival museum track tints (Chronicle / Blueprint / Ink harmonized).
const TRACK_TINT = {
  "colony-fae": "#2c688a",
  "church-west": "#8c3b2e",
  "tarrant-forest": "#6b4c7a",
  "rakh-east-south": "#2a7556",
};

const THEATER_TINT = {
  "colony-plateau": "#2c688a",
  "western-continent": "#8c3b2e",
  "novatlantic-ocean": "#386e82",
  "eastern-continent": "#9c6a22",
  "southern-continent": "#2a7556",
  "orbit-and-abyss": "#6b4c7a",
};

// Target Tier-1 (minZoom: 1.6, lod: 1) chapter-beat quotas per volume for balanced zoom discovery.
const TIER1_QUOTA = {
  "dominion": 12,                  // all remaining Dominion events
  "nightborn-coldfire-rising": 24,
  "black-sun-rising": 36,
  "when-true-night-falls": 38,
  "crown-of-shadows": 40,
};

function resolveTargetDir(outBase) {
  if (!outBase) return resolveSheetDir(SHEET);
  const abs = path.resolve(outBase);
  return path.basename(abs) === SHEET ? abs : path.join(abs, SHEET);
}

// Resolve every event's verbatim place_ids (matching sources/coldfire/chronology.json) and primary geographic theater.
function resolvePlaceContext(group, ev) {
  const sc = ev.scene_id ? group.byId.scenes.get(ev.scene_id) : null;
  const verbatim = list(ev.place_ids).length
    ? list(ev.place_ids)
    : [...new Set([...(sc?.place_id ? [sc.place_id] : []), ...(ev.place_id ? [ev.place_id] : []), ...list(sc?.place_ids)])];
  // Walk verified within_id parentage ONLY to infer the geographic theater (keep ev.place_ids verbatim;
  // crosslink.js resolves ancestors at runtime from geography.placeParents).
  const searchChain = [...verbatim];
  const seen = new Set(searchChain);
  for (const pid of verbatim) {
    let cur = group.byId.places.get(pid)?.within_id;
    for (let depth = 0; cur && depth < 6; depth++) {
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
    if (ev.era_id === "era-landing") theater = "colony-plateau";
    else if (ev.era_id === "era-wtnf") theater = "eastern-continent";
    else if (ev.id === "cf-east-colony") theater = "eastern-continent";
    else if (ev.id === "cf-third-exp") theater = "southern-continent";
    else theater = "western-continent";
  }
  return { place_ids: verbatim.length ? verbatim : undefined, theater };
}

// Deterministically stratify remaining events into Tier 1 (chapter/arc beats, minZoom: 1.6) and Tier 2 (full scenes, minZoom: 2.8),
// spacing same-track Tier-1 beats across each era so zoomed clusters never stack tightly on one timestamp.
function selectTier1Ids(events, links, eras) {
  const linkDeg = new Map();
  for (const l of links) {
    linkDeg.set(l.from_id, (linkDeg.get(l.from_id) || 0) + 1);
    linkDeg.set(l.to_id, (linkDeg.get(l.to_id) || 0) + 1);
  }
  const eraSpan = new Map((eras || []).map((e) => [e.id, Math.max(1, (e.t1 ?? 1) - (e.t0 ?? 0))]));
  const byVol = new Map();
  for (const ev of events) {
    if (TIER0_IDS.has(ev.id)) continue;
    const vol = list(ev.work_ids)[0] || "black-sun-rising";
    if (!byVol.has(vol)) byVol.set(vol, []);
    byVol.get(vol).push(ev);
  }
  const tier1 = new Set();
  const trackTs = new Map();
  for (const [vol, pool] of byVol.entries()) {
    const quota = TIER1_QUOTA[vol] ?? 24;
    if (pool.length <= quota) {
      for (const ev of pool) tier1.add(ev.id);
      continue;
    }
    // Divide the volume's chronological pool into evenly spaced chronological buckets, picking the strongest
    // well-spaced beat per bucket.
    const sorted = [...pool].sort((a, b) => a.t - b.t || (a.reading_order ?? 0) - (b.reading_order ?? 0));
    const score = (e) => {
      const tr = EVENT_TRACK_OVERRIDE[e.id] || e.track_id;
      const key = `${e.era_id}|${tr}`;
      const prev = trackTs.get(key);
      const minGap = (eraSpan.get(e.era_id) || 50) * 0.055;
      const crowd = prev !== undefined && Math.abs(e.t - prev) < minGap ? 14 : 0;
      return (e.major ? 10 : 0) + Math.min(8, linkDeg.get(e.id) || 0) * 1.5 + (e.id.startsWith("cf-") ? 4 : 0) - crowd;
    };
    for (let b = 0; b < quota; b++) {
      const i0 = Math.floor((b * sorted.length) / quota);
      const i1 = Math.max(i0 + 1, Math.floor(((b + 1) * sorted.length) / quota));
      let best = sorted[i0], bestScore = -Infinity;
      for (let i = i0; i < i1; i++) {
        const s = score(sorted[i]);
        if (s > bestScore) { best = sorted[i]; bestScore = s; }
      }
      if (best) {
        tier1.add(best.id);
        const tr = EVENT_TRACK_OVERRIDE[best.id] || best.track_id;
        trackTs.set(`${best.era_id}|${tr}`, best.t);
      }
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
      out[b.file || `vol-${String(i + 1).padStart(2, "0")}.json`] = clean({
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
  const all = loadColdfireGroup();
  const { sheet } = loadColdfireSheet(SHEET);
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

  const tier1Ids = selectTier1Ids(rawEvents, rawLinks, eras);
  const lodOf = (id) => (TIER0_IDS.has(id) ? 0 : tier1Ids.has(id) ? 1 : 2);

  // Build resting + 2-tier semantic-zoom events with full place_ids & theater linkage.
  const events = rawEvents.map((e) => {
    const lod = lodOf(e.id);
    const minZoom = lod === 0 ? undefined : lod === 1 ? 1.6 : 2.8;
    const { place_ids, theater } = resolvePlaceContext(all, e);
    return clean({
      id: e.id,
      name: normalizeEventName(e.name),
      t: e.t,
      era: e.era_id,
      track: EVENT_TRACK_OVERRIDE[e.id] || e.track_id,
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
      const mappedKind = l.kind === "synchrony" ? "convergence" : (LINK_KIND[l.kind] || l.kind);
      return clean({
        from: l.from_id,
        to: l.to_id,
        kind: mappedKind,
        label: l.label,
        // Keep dotted foreshadow/echo arcs at crisp hairline width so parallel margin rails never fuse in Ink.
        major: (resting && mappedKind === "causal") || undefined,
        minZoom,
        certainty: CERTAINTY[l.certainty],
        books: booksOf(l),
        locator: l.locator,
        note: l.note,
        refs: src.refs(list(l.refs)),
      });
    });

  const spanCited = spans.flatMap((s) => list(s.refs));
  const chCited = [...new Set([...list(ch.refs), ...spanCited])];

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
    axis: { ticks: AXIS_TICKS },
    eras: eras.map((e) => clean({ id: e.id, label: e.label, dates: e.dates, t0: e.t0, t1: e.t1, kind: e.kind })),
    scale: {
      unit: "year",
      segments: eras.map((e) => clean({
        id: e.id,
        t0: e.t0,
        t1: e.t1,
        breakAfter: (e.id === "era-landing" || e.id === "era-centuries") || undefined,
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
      track: SPAN_TRACK_OVERRIDE[s.id] || s.track_id,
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
  // climbs sub-places (e.g. chambers -> cathedral -> Jaggonath) to continental stops without
  // mutating each event's verbatim place_ids array.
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
  console.log(JSON.stringify(buildTimeline(arg)));
}
