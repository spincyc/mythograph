// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline for The Sorcerer's House.
// Covers all 137 canonical events across all 4 eras (Backstory, Early, Climax, Aftermath) and
// 4 tracks (Bax & Black House, Other Writers, Town Mystery, Faerie Portals) from
// sources/sorcerers-house/chronology.json in Mythograph's shared engraved archival style
// (Chronicle / Blueprint / Ink), with zero speculative riddle framing:
//   - Tier 0 (minZoom: 1, lod: 0): 32 curated resting milestones balanced across all 4 eras & 4 tracks,
//     preserving all backstory/revelation anchors, all 6 spans, scale breaks, and 2 disjoint resting links.
//   - Tier 1 (minZoom: 1.6, lod: 1): ~45 chapter/letter beats balanced across eras.
//   - Tier 2 (minZoom: 2.8, lod: 2): all remaining canonical scene events (137 total) + density rug.
//   - Multi-axis projections: Story x tracks, Story x letter order, By setting, By character.
//   - Place-linked (verbatim place_ids[] + geography.placeParents) for side-by-side map sync.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const timelineLayout = require("../../../atlas/render/timeline-layout");
const { weigh, writeJSON } = require("../../kit/write");
const { sheetWords, sheetTours, tagSheet } = require("../../kit/source");
const { PALETTE, TRACK_KIND, SPAN_KIND, LINK_KIND, EVENT_SIGN, CERTAINTY, presentAt, list, clean } = require("../../kit/timeline");
const { misplaced } = require("../../kit/sheets/timeline");
const { getSourceGroup, getSheetSource, buildSourceIndex, scopeFilter, resolveSheetDir, writeStage } = require("./common");

const SHEET = "sorcerers-house-timeline";

// 32 curated resting Tier-0 milestones (minZoom: 1, lod: 0) balanced across all 4 eras & 4 tracks
// so Bax & the Black House and The Other Writers stay horizontally aligned across Eras 2–4.
const TIER0_IDS = new Set([
  // Era 1 — Before the letters (8)
  "sh-murray-photograph",      // legacy / tour
  "sh-martha-elopes",          // legacy / tour
  "sh-orphanage-twins",        // legacy / tour
  "sh-ambrosius-murder",       // legacy / tour
  "sh-nicholas-house-vacated", // legacy / tour (preserves "made him take")
  "sh-skotos-strip-assembled", // legacy / tour
  "sh-cellmates",              // legacy / tour
  "sh-skotos-funeral",         // legacy / tour
  // Era 2 — The empty house and its heir (10)
  "sh-riverman-arrival",       // legacy / tour
  "sh-enters-house",           // Bax moves into the empty house (balances bax-house band height)
  "sh-squat-deed",             // legacy / tour
  "sh-attic-fox",              // A fox in a cage in the attic (frames Winkle -> Winker shift cleanly)
  "sh-fox-freed",              // Bax frees Winkle (lnk-winkle-midnight source)
  "sh-attic-spire",            // legacy / tour
  "sh-star-paxton",            // Star Paxton killed
  "sh-hardaway-tells",         // legacy / tour
  "sh-millie-tapes",           // Millie warns Bax
  "sh-winkle-speaks",          // Bax tells George that the fox speaks (frames Winkle -> Winker on resting plate)
  "sh-evict-nick",             // Bax turns Nick out (balances bax-house band height)
  // Era 3 — The house full of people (9)
  "sh-hires-nick",             // legacy / tour
  "sh-winker-name",            // Winker gives her name (lnk-winkle-midnight target)
  "sh-will-read",              // Bax inherits everything
  "sh-return-splits",          // Bax shoots a wolf on the lake road
  "sh-l24-writes",             // legacy / tour (Shell & the Greek)
  "sh-naber-twins",            // legacy / tour
  "sh-geas-motherhood",        // legacy / tour
  "sh-george-challenge",       // George challenges Bax
  "sh-zwart-unmasked",         // legacy / tour (lnk-told-bridegroom target)
  // Era 4 — After the fight (5)
  "sh-george-trial",           // George's trial
  "sh-letter44-home",          // Letter 44 (signed George)
  "sh-bax-dead",               // Bax is legally dead (anchors sp-seven-years)
  "sh-george-vanished",        // George vanishes
  "sh-compiler-note",          // Compiler arranges the letters
]);

const MAJOR_IDS = new Set([
  "sh-murray-photograph",
  "sh-martha-elopes",
  "sh-orphanage-twins",
  "sh-skotos-funeral",
  "sh-riverman-arrival",
  "sh-squat-deed",
  "sh-fox-freed",
  "sh-hardaway-tells",
  "sh-winker-name",
  "sh-will-read",
  "sh-naber-twins",
  "sh-geas-motherhood",
  "sh-zwart-unmasked",
  "sh-letter44-home",
  "sh-compiler-note",
]);

// Two cleanly nested, zero-crossing resting arcs with zero shared gutters (g0 -> g3 and g1 -> g2):
// the central backstory-to-climax reveal and the Winkle -> Winker identity reveal ("The fox is the girl").
// Remaining echoes stay available on zoom (>= 1.8) and hover without crowding the Era 2/3 gutter.
const RESTING_LINK_IDS = new Set([
  "lnk-winkle-midnight", // sh-fox-freed -> sh-winker-name (g1 -> g2)
  "lnk-told-bridegroom", // sh-martha-elopes -> sh-zwart-unmasked (g0 -> g3)
]);

// Archival museum track tints (Chronicle / Blueprint / Ink harmonized).
const TRACK_TINT = {
  "bax-house": "#2c688a",
  "letters-archive": "#9c6a22",
  "town-mystery": "#8c3b2e",
  "faerie-portals": "#2a7556",
};

const THEATER_TINT = {
  "black-house": "#2c688a",
  "medicine-man-valley": "#8c3b2e",
  "far-away": "#6b4c7a",
};

// Target Tier-1 (minZoom: 1.6, lod: 1) chapter/letter-beat quotas per era (~45 total).
const TIER1_QUOTA = {
  "era-backstory": 3,
  "era-early": 16,
  "era-climax": 23,
  "era-aftermath": 3,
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
    if (ev.track_id === "bax-house") theater = "black-house";
    else if (ev.track_id === "letters-archive" || ev.era_id === "era-aftermath") theater = "far-away";
    else theater = "medicine-man-valley";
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
    const era = ev.era_id || "era-early";
    if (!byEra.has(era)) byEra.set(era, []);
    byEra.get(era).push(ev);
  }
  const tier1 = new Set();
  for (const [era, pool] of byEra.entries()) {
    const quota = TIER1_QUOTA[era] ?? 12;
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
  if (sign === "discovery" || sign === "convergence" || sign === "divergence" || sign === "birth") return "revelation";
  return sign;
}

function plateLinkKind(rawKind) {
  if (rawKind === "split-testimony") return "foreshadow";
  if (rawKind === "paradox") return "time-loop";
  return LINK_KIND[rawKind] || rawKind;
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
  const all = getSourceGroup();
  const { sheet } = getSheetSource(SHEET);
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
        kind: plateLinkKind(l.kind),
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
        breakAfter: (e.id === "era-backstory" || e.id === "era-climax") || undefined,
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

  // Verify engraved resting layout and zero misplaced resting labels/spans.
  const geom = timelineLayout.prepare({ ...geography, standard: 3 });
  const wrong = misplaced(geom);
  if (wrong.length) throw new Error(`${SHEET}: layout check failed\n  ${wrong.join("\n  ")}`);

  const books = buildBooks(all, sheet, geography);
  geography.sources = src.list;
  tagSheet(all, SHEET, { geography, places: {}, books: Object.values(books) });

  // Export canonical within_id parent pointers cleanly in geography.placeParents so crosslink.js
  // climbs rooms in the Black House to Medicine Man valley markers without mutating verbatim place_ids.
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
