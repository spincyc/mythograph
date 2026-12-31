// Standard-3 museum-grade 2D multi-axis zoom-resolution timeline renderer for Robert Louis Stevenson's
// Treasure Island (Tier 1: timeline:chronicle — Six Parts, From the Benbow to Bristol).
// Reads 100% of canonical facts, events, links, eras, tracks, calendar seams, theaters, places,
// actors, citations, and reading tours strictly from sources/treasure-island/ via tools/kit/source.js.
// Renders cleanly across Mythograph's shared archival styles (Chronicle · Blueprint · Ink) with:
//   - Tier 0 (lod: 0, minZoom: 1): 25 curated structural milestones across all 6 parts and 4 tracks,
//     3 canonical calendar seam ticks on the axis ruler, 3 strictly forward non-crossing overhead arcs
//     plus the Long Nine synchronization bracket joining Jim ashore to the swamped jolly-boat,
//     and a fine density rug encoding all 135 events.
//   - Tier 1 (lod: 1, minZoom: 1.6): ~44 chapter turning points (including all remaining tour stops
//     and major beats) plus mid-tier causal/echo links (minZoom: 1.8).
//   - Tier 2 (lod: 2, minZoom: 2.8): all 135 canonical scene events and all 30 links.
//   - 4 Multi-Axis 2D projections: Parts x tracks (story), Story x reading (reading-2d, exposing
//     Dr. Livesey's Chapters XVI-XVIII rewind), By theater (theaters), and By character (characters).
//   - 100% place-attested scene linkage (134/135 place_ids[]; 1 explicit no_place writing frame)
//     plus all 82 within_id placeParents pointers for side-by-side Tier 2 map sync.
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
const { shortened } = require("../../review/joins");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "treasure-island";
const SHEET = "treasure-island-timeline";

// Curated 25 Tier-0 resting milestones (lod: 0, minZoom: 1) balanced across all 6 parts & 4 tracks
// (4 · 4 · 6 · 5 · 5 · 1). Every stop of tl-voyage and tl-sea-adventure, the Long Nine blast
// synchronization endpoints, and Dr. Livesey's Chapter XVI rewind anchor appear at rest;
// 15 defining structural pivots take major emphasis (13.5u) for strong framed-print legibility.
const TIER0_SPECS = new Map([
  // Part I: The Old Buccaneer (4: 3 Jim, 1 Buccaneers; 3 major)
  ["ti-scarred-seaman-lodges-at-the-admiral",           { kind: "milestone",  major: true  }],
  ["ti-the-blind-man-passes-the-black",                 { kind: "death",      major: true  }],
  ["ti-galloping-riders-scatter-the-pirates-and",       { kind: "death",      major: false }],
  ["ti-unsealing-the-island-map-and-plannin",           { kind: "revelation", major: true  }],

  // Part II: The Sea Cook (4: 3 Jim, 1 Buccaneers; 2 major)
  ["ti-jim-delivers-trelawneys-note-to-long",           { kind: "milestone",  major: false }],
  ["ti-captain-smollett-confronts-trelawney",           { kind: "milestone",  major: true  }],
  ["ti-silver-boasts-of-flints-past-and",               { kind: "revelation", major: true  }],
  ["ti-cabin-council-of-war-counts-seven-ag",           { kind: "milestone",  major: false }],

  // Parts III-IV: Shore & Stockade (6: 3 Jim above 3 Loyalists; 3 major)
  ["ti-jim-sneaks-into-a-gig-and",                      { kind: "milestone",  major: false }],
  ["ti-ben-gunn-tells-flints-past-and-strik",           { kind: "milestone",  major: true  }],
  ["ti-cannon-and-musketry-erupt-jim-spots",            { kind: "milestone",  major: false }],
  ["ti-learning-jim-went-ashore-scouting-th",           { kind: "revelation", major: false }],
  ["ti-cannon-shot-swamps-the-stern-five",              { kind: "battle",     major: true  }],
  ["ti-cutlass-sortie-kills-three-and-drives",          { kind: "battle",     major: true  }],

  // Part V: My Sea Adventure (5: 5 Jim; 3 major)
  ["ti-narrator-arms-himself-and-slips-out",            { kind: "milestone",  major: false }],
  ["ti-overhearing-cabin-quarrel-and-severi",           { kind: "milestone",  major: true  }],
  ["ti-schooner-charges-down-coracle-as-nar",           { kind: "milestone",  major: false }],
  ["ti-shrouds-standoff-thrown-dirk-and-hands",         { kind: "death",      major: true  }],
  ["ti-sneaking-into-stockade-and-captured-by",         { kind: "milestone",  major: true  }],

  // Part VI: Captain Silver & Return (5: 2 Buccaneers, 3 Jim; 3 major)
  ["ti-flints-chart-wins-silver-re-election",           { kind: "revelation", major: true  }],
  ["ti-parole-talk-jim-refuses-escape-and",             { kind: "revelation", major: false }],
  ["ti-mutiny-at-the-empty-pit-broken-by-lo",           { kind: "battle",     major: true  }],
  ["ti-reunion-in-ben-gunns-cave-amid-flint",           { kind: "milestone",  major: true  }],
  ["ti-return-to-bristol-and-after-lives-of",           { kind: "milestone",  major: false }],

  // Retrospective Framing (1: 1 Frame; 1 major)
  ["ti-narrator-opens-the-written-treasure",            { kind: "milestone",  major: true  }],
]);

// Events reserved for Tier 2 (2.8x+) so 1.8x-2.3x focus arcs on adjacent Tier-0 landmarks
// stay completely clear of background labels (every chapter remains represented at 1x-1.6x).
const TIER2_ONLY_IDS = new Set([
  "ti-warping-the-becalmed-hispaniola-into",
  "ti-cabin-council-grants-shore-leave-to",
  "ti-alan-screams-in-the-marsh-and",
  "ti-silver-whistles-comrades-and-the-narrator",
  "ti-wild-stooped-figure-intercepts-jim-a",
  "ti-port-in-spanish-america-and-silvers",
]);

// 4 planar resting links (2 strictly forward non-crossing overhead arches spanning Part I->II
// and Part III->VI, plus the Part I->II causal link and the Era-3 Long Nine synchronization bracket
// linking Jim's shore track directly to Dr. Livesey's swamped jolly-boat).
const RESTING_LINKS = [
  { id: "tl-ti-the-long-nines-blast-synchronizes", kind: "convergence", major: true  },
  { id: "tl-ti-will-squire-trelawney-succeed-in",  kind: "causal",      major: false },
  { id: "tl-ti-who-is-the-blind-beggar",           kind: "foreshadow",  major: true  },
  { id: "tl-ti-what-has-ben-gunn-really",          kind: "causal",      major: true  },
];

// Archival museum-print mineral tints harmonized across Chronicle / Blueprint / Ink.
// Map source track-mutineers onto sheet-scoped id track-buccaneers ("Flint’s buccaneers & mutineers")
// so Chapter V's Admiral Benbow raiders (Pew's buccaneers) are never misattributed to Silver or the later mutiny.
const SHEET_TRACK_ID = (srcId) => (srcId === "track-mutineers" ? "track-buccaneers" : srcId);

const TRACK_TINT = {
  "track-jim":        "#2c688a",
  "track-loyalists":  "#2a7556",
  "track-mutineers":  "#8c3b2e",
  "track-buccaneers": "#8c3b2e",
  "track-frame":      "#6b4c7a",
};

const THEATER_TINT = {
  "west-country-england":      "#2a7556",
  "atlantic-and-spanish-main": "#2c688a",
  "treasure-island":           "#8c3b2e",
};

const ERA_KIND = {
  narrative: "era",
  frame: "era",
};

const LOCAL_TRACK_KIND = {
  ...TRACK_KIND,
  character: "personal",
  faction: "faction",
  frame: "thread",
};

const PLATE_EVENT_KIND = {
  discovery: "revelation",
  convergence: "milestone",
  divergence: "milestone",
};

// Preferred lead actor for the 8-lane Characters projection so narrator Jim Hawkins
// does not absorb every ensemble beat while keeping 100% factual presence in actors[].
const FEATURED_ACTOR = {
  "ti-unsealing-the-island-map-and-plannin":           "squire-trelawney",
  "ti-jim-delivers-trelawneys-note-to-long":           "long-john-silver",
  "ti-captain-smollett-confronts-trelawney":           "captain-smollett",
  "ti-silver-boasts-of-flints-past-and":               "long-john-silver",
  "ti-cabin-council-of-war-counts-seven-ag":           "dr-livesey",
  "ti-ben-gunn-tells-flints-past-and-strik":           "ben-gunn",
  "ti-learning-jim-went-ashore-scouting-th":           "dr-livesey",
  "ti-sinking-surplus-arms-rallying-abraham-gray":     "abraham-gray",
  "ti-cannon-shot-swamps-the-stern-five":              "squire-trelawney",
  "ti-cutlass-sortie-kills-three-and-drives":          "captain-smollett",
  "ti-shrouds-standoff-thrown-dirk-and-hands":         "israel-hands",
  "ti-flints-chart-wins-silver-re-election":           "long-john-silver",
  "ti-parole-talk-jim-refuses-escape-and":             "dr-livesey",
  "ti-mutiny-at-the-empty-pit-broken-by-lo":           "abraham-gray",
  "ti-reunion-in-ben-gunns-cave-amid-flint":           "ben-gunn",
  "ti-return-to-bristol-and-after-lives-of":           "squire-trelawney",
};

const TIER1_QUOTA_BY_ERA = {
  "era-old-buccaneer":  8,
  "era-sea-cook":       7,
  "era-shore-stockade": 12,
  "era-sea-adventure":  8,
  "era-captain-silver": 9,
  "era-frame":          0,
};

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function resolveSheetDir(sheetId, outBase) {
  return outBase ? path.join(path.resolve(outBase), sheetId) : path.join(DATA, sheetId);
}

function writeStage(dir, stage = "live") {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
}

function resolvePlaceContext(group, ev, validTheaters) {
  const sc = ev.scene_id ? group.byId.scenes.get(ev.scene_id) : null;
  const verbatim = list(ev.place_ids).length
    ? list(ev.place_ids)
    : [...new Set([
        ...(sc?.place_id ? [sc.place_id] : []),
        ...(ev.place_id ? [ev.place_id] : []),
        ...list(sc?.place_ids),
      ])];
  let theater = null;
  for (const pid of verbatim) {
    let cur = pid;
    for (let depth = 0; cur && depth < 12; depth++) {
      const pl = group.byId.places.get(cur);
      if (pl?.theater_id && validTheaters.has(pl.theater_id)) {
        theater = pl.theater_id;
        break;
      }
      cur = pl?.within_id || null;
    }
    if (theater) break;
  }
  if (!theater) {
    // Explicit no_place writing frame belongs narratively to England's framing theater.
    theater = ev.era_id === "era-frame" ? "west-country-england" : "treasure-island";
  }
  return { place_ids: verbatim.length ? verbatim : undefined, theater };
}

function orderEventActors(ev, presentActors) {
  if (presentActors.length <= 1) return presentActors;
  const explicit = FEATURED_ACTOR[ev.id];
  if (explicit && presentActors.includes(explicit)) {
    return [explicit, ...presentActors.filter((id) => id !== explicit)];
  }
  if (ev.track_id === "track-mutineers") {
    for (const pref of ["long-john-silver", "israel-hands"]) {
      if (presentActors.includes(pref)) {
        return [pref, ...presentActors.filter((id) => id !== pref)];
      }
    }
  }
  if (ev.track_id === "track-loyalists") {
    for (const pref of ["dr-livesey", "captain-smollett", "squire-trelawney", "abraham-gray", "ben-gunn"]) {
      if (presentActors.includes(pref)) {
        return [pref, ...presentActors.filter((id) => id !== pref)];
      }
    }
  }
  for (const pref of ["ben-gunn", "israel-hands"]) {
    if (presentActors.includes(pref)) {
      return [pref, ...presentActors.filter((id) => id !== pref)];
    }
  }
  return presentActors;
}

function selectTier1Ids(events, links, tourStopIds) {
  const linkDeg = new Map();
  for (const l of links) {
    linkDeg.set(l.from_id, (linkDeg.get(l.from_id) || 0) + 1);
    linkDeg.set(l.to_id, (linkDeg.get(l.to_id) || 0) + 1);
  }
  const tier1 = new Set();
  for (const sid of tourStopIds) {
    if (!TIER0_SPECS.has(sid)) tier1.add(sid);
  }
  // Ensure every chapter has at least one Tier-0 or Tier-1 anchor.
  const byChapter = new Map();
  for (const ev of events) {
    const chKey = ev.locator || ev.id;
    if (!byChapter.has(chKey)) byChapter.set(chKey, []);
    byChapter.get(chKey).push(ev);
  }
  for (const listEv of byChapter.values()) {
    if (listEv.some((e) => TIER0_SPECS.has(e.id) || tier1.has(e.id))) continue;
    const eligible = listEv.filter((e) => !TIER2_ONLY_IDS.has(e.id));
    const poolCh = eligible.length ? eligible : listEv;
    const best = [...poolCh].sort(
      (a, b) =>
        (Number(Boolean(b.major)) - Number(Boolean(a.major))) ||
        ((linkDeg.get(b.id) || 0) - (linkDeg.get(a.id) || 0)) ||
        (a.t - b.t),
    )[0];
    if (best) tier1.add(best.id);
  }
  // Fill remaining era quotas deterministically across time buckets.
  const byEra = new Map();
  for (const ev of events) {
    if (TIER0_SPECS.has(ev.id) || TIER2_ONLY_IDS.has(ev.id) || tier1.has(ev.id)) continue;
    if (!byEra.has(ev.era_id)) byEra.set(ev.era_id, []);
    byEra.get(ev.era_id).push(ev);
  }
  for (const [eraId, pool] of byEra.entries()) {
    const already = events.filter((e) => e.era_id === eraId && tier1.has(e.id)).length;
    const quota = Math.max(0, (TIER1_QUOTA_BY_ERA[eraId] ?? 8) - already);
    if (!quota) continue;
    const sorted = [...pool].sort((a, b) => (a.t - b.t) || ((a.reading_order ?? 0) - (b.reading_order ?? 0)));
    if (sorted.length <= quota) {
      for (const ev of sorted) tier1.add(ev.id);
      continue;
    }
    const score = (e) => (e.major ? 10 : 0) + Math.min(8, linkDeg.get(e.id) || 0) * 1.5;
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
          return clean({
            id: s.id,
            place: ev.name,
            label: curly(s.heading || s.label || ev.name),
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

function generate(outBase, options) {
  const dir = resolveSheetDir(SHEET, outBase);
  const all = loadSourceGroup(GROUP);
  const { sheet } = loadSheetSource(all, SHEET);
  const { say } = sheetWords(all, SHEET);
  const ch = all.chronology;
  const scope = sheet.scope || {};
  const src = buildSourceIndex(all);

  const rawEras = scopeFilter(ch.eras, scope.era_ids);
  const rawTracks = scopeFilter(ch.tracks, scope.track_ids);
  const rawEvents = scopeFilter(ch.events, scope.event_ids);
  const rawLinks = scopeFilter(ch.links, scope.event_link_ids);
  const rawSeams = scopeFilter(ch.calendar_seams, scope.calendar_seam_ids);

  // Verify every curated resting link exists and connects Tier-0 endpoints.
  const restingLinkSpec = new Map(RESTING_LINKS.map((spec, idx) => [spec.id, { ...spec, idx }]));
  for (const spec of RESTING_LINKS) {
    const lk = all.byId.event_links.get(spec.id);
    if (!lk) throw new Error(`[${SHEET}] unknown resting link "${spec.id}"`);
    if (!TIER0_SPECS.has(lk.from_id) || !TIER0_SPECS.has(lk.to_id)) {
      throw new Error(`[${SHEET}] resting link "${spec.id}" endpoints must be in TIER0_SPECS`);
    }
  }

  // Collect all tour stop event IDs so every stop is visible by 1.6x zoom.
  const tourStopIds = new Set();
  for (const t of sheetTours(all, SHEET)) {
    for (const s of t.stops || []) tourStopIds.add(s.event_id);
  }
  const tier1Ids = selectTier1Ids(rawEvents, rawLinks, tourStopIds);
  const lodOf = (id) => (TIER0_SPECS.has(id) ? 0 : tier1Ids.has(id) ? 1 : 2);

  // Join contiguous island-day boundaries while preserving explicit // scale breaks
  // after Part II (ocean passage -> dense 6 island days) and Part VI (return -> retrospective frame).
  const BREAK_AFTER = new Set(["era-sea-cook", "era-captain-silver"]);
  const eras = rawEras.map((era, idx) => {
    const next = rawEras[idx + 1];
    const t1 = next && !BREAK_AFTER.has(era.id) ? Math.max(era.t1, next.t0) : era.t1;
    return {
      id: era.id,
      label: curly(sheet.wording?.era_labels?.[era.id] || era.label),
      dates: curly(era.dates),
      t0: era.t0,
      t1,
      kind: ERA_KIND[era.kind] || "era",
      breakAfter: BREAK_AFTER.has(era.id),
    };
  });
  const eraById = new Map(eras.map((e) => [e.id, e]));

  const tracks = rawTracks.map((t, i) => {
    const sheetTrackId = SHEET_TRACK_ID(t.id);
    const label = t.id === "track-mutineers"
      ? say("track-buccaneers")
      : curly(sheet.wording?.track_labels?.[t.id] || t.label);
    return clean({
      id: sheetTrackId,
      label,
      sublabel: t.sublabel ? curly(t.sublabel) : undefined,
      kind: LOCAL_TRACK_KIND[t.kind] || t.kind,
      tint: TRACK_TINT[sheetTrackId] || PALETTE[i % PALETTE.length],
    });
  });

  const formatLocator = (loc) => {
    if (!loc) return undefined;
    const cap = sheet.wording?.captions?.[`loc-${loc}`];
    return curly(cap || loc);
  };

  const theaterDefs = [
    { id: "west-country-england",      label: say("th-west-country"), color: THEATER_TINT["west-country-england"] },
    { id: "atlantic-and-spanish-main", label: say("th-atlantic"),     color: THEATER_TINT["atlantic-and-spanish-main"] },
    { id: "treasure-island",           label: say("th-island"),       color: THEATER_TINT["treasure-island"] },
  ];
  const validTheaters = new Set(theaterDefs.map((th) => th.id));

  const actors = list(sheet.actors);
  const actorKeyOf = new Map(actors.map((a) => [a.entity_id, a.id]));
  const booksOf = (rec) => list(rec.work_ids).map((wid) => all.byId.volumes.get(wid)?.title).filter(Boolean);

  // Build all 135 canonical events across 3 semantic-zoom tiers.
  const events = rawEvents.map((e) => {
    const lod = lodOf(e.id);
    const t0Spec = TIER0_SPECS.get(e.id);
    const minZoom = lod === 0 ? undefined : lod === 1 ? 1.6 : 2.8;
    const { place_ids, theater } = resolvePlaceContext(all, e, validTheaters);
    const rawSign = EVENT_SIGN[e.kind] || "milestone";
    const kind = t0Spec ? t0Spec.kind : (PLATE_EVENT_KIND[rawSign] || rawSign);
    const displayName = curly(sheet.wording?.event_names?.[e.id] || e.name);
    if (displayName !== e.name && !shortened(displayName, e.name)) {
      throw new Error(`[${SHEET}] wording.event_names["${e.id}"] ("${displayName}") is not a valid shortening of "${e.name}"`);
    }
    const presentActors = [...new Set(presentAt(e).map((id) => actorKeyOf.get(id)).filter(Boolean))];
    const evActors = orderEventActors(e, presentActors);
    return clean({
      id: e.id,
      name: displayName,
      t: e.t,
      era: e.era_id,
      segment: e.era_id,
      track: SHEET_TRACK_ID(e.track_id),
      kind,
      major: (lod === 0 ? t0Spec.major : Boolean(e.major)) || undefined,
      certainty: CERTAINTY[e.certainty],
      lod,
      minZoom,
      books: booksOf(e),
      actors: evActors,
      readingOrder: e.reading_order,
      theater,
      place_ids,
      locator: formatLocator(e.locator),
      note: e.note ? curly(e.note) : undefined,
      refs: src.refs(list(e.refs)),
    });
  });

  // Emit resting links first in deterministic nesting order, followed by zoom-tier links.
  const shownIds = new Set(events.map((e) => e.id));
  const orderedLinks = [
    ...RESTING_LINKS.map((spec) => all.byId.event_links.get(spec.id)),
    ...rawLinks.filter((l) => !restingLinkSpec.has(l.id)),
  ].filter((l) => l && shownIds.has(l.from_id) && shownIds.has(l.to_id));

  const links = orderedLinks.map((l) => {
    const rest = restingLinkSpec.get(l.id);
    const isResting = Boolean(rest);
    const maxLod = Math.max(lodOf(l.from_id), lodOf(l.to_id));
    const minZoom = isResting ? undefined : maxLod <= 1 ? 1.8 : 2.8;
    const mappedKind = isResting ? rest.kind : (LINK_KIND[l.kind] || l.kind);
    return clean({
      from: l.from_id,
      to: l.to_id,
      kind: mappedKind,
      label: curly(sheet.wording?.link_labels?.[l.id] || l.label),
      major: (isResting && rest.major) || undefined,
      minZoom,
      certainty: CERTAINTY[l.certainty],
      books: booksOf(l),
      locator: l.locator ? curly(l.locator) : undefined,
      note: l.note ? curly(l.note) : undefined,
      refs: src.refs(list(l.refs)),
    });
  });

  const axis = list(sheet.axis_marks).length
    ? clean({
        label: sheet.axis_title ? curly(sheet.axis_title) : undefined,
        ticks: sheet.axis_marks
          .filter((m) => eraById.has(m.era_id))
          .map((m) => clean({
            t: m.t,
            segment: m.era_id,
            label: curly(m.label),
            major: m.major || undefined,
          })),
      })
    : undefined;

  const seamRefs = rawSeams.flatMap((s) => list(s.refs));
  const chCited = [...new Set([...list(ch.refs), ...seamRefs])];

  const geography = clean({
    chart: "timeline",
    archetype: "chronicle",
    calendar: curly(sheet.calendar_title || ch.calendar_label || sheet.subtitle),
    note: curly(sheet.note),
    keyLabels: sheet.key_labels,
    eras: eras.map((e) => clean({ id: e.id, label: e.label, dates: e.dates, t0: e.t0, t1: e.t1, kind: e.kind })),
    scale: {
      unit: "sequence",
      segments: eras.map((e) => clean({
        id: e.id,
        t0: e.t0,
        t1: e.t1,
        breakAfter: e.breakAfter || undefined,
      })),
    },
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
        label: a.label,
        color: TRACK_TINT[a.track_id] || PALETTE[i % PALETTE.length],
        kind: a.kind,
        trackId: SHEET_TRACK_ID(a.track_id),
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

  // Strict structural & engraved layout validation before writing.
  const geom = timelineLayout.prepare({ ...geography, standard: 3 });
  const wrong = misplaced(geom);
  if (wrong.length) throw new Error(`[${SHEET}] layout check failed:\n  ${wrong.join("\n  ")}`);
  const activeLinks = geom.links.filter((l) => !l._hidden);
  const crossings = countLinkCrossings(activeLinks);
  if (crossings > 0) throw new Error(`[${SHEET}] expected 0 resting link crossings, got ${crossings}`);
  if ((geom.clusters?.length || 0) > 0) {
    throw new Error(`[${SHEET}] expected 0 resting clusters, got ${geom.clusters.length}`);
  }

  const books = buildBooks(all, sheet, geography);
  geography.sources = src.list;
  tagSheet(all, SHEET, { geography, places: {}, books: Object.values(books) });

  // Sort present_ids alphabetically across every event.
  for (const ev of geography.events) {
    if (Array.isArray(ev.present_ids) && ev.present_ids.length > 1) ev.present_ids.sort();
  }

  // Export canonical within_id parent pointers for side-by-side Tier 2 map cross-highlighting.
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
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: sheet.author,
    category: sheet.category,
    tier: "timeline",
    lead: sheet.lead || undefined,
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
  for (const [file, doc] of Object.entries({
    "map.json": mapDoc,
    "geography.json": geography,
    "places.json": placesDoc,
    ...books,
  })) {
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
    placeLinked: geography.events.filter((e) => e.place_ids?.length).length,
    placeParents: Object.keys(placeParents).length,
    linksTotal: links.length,
    linksResting: activeLinks.length,
    crossings,
    clusters: geom.clusters?.length || 0,
    ticksRendered: geom.engraving.filter((it) => it.layer === "axis" && it.text).map((it) => it.text),
  };
  return { ...weigh(path.join(dir, "map.json")), outDir: dir, counts };
}

module.exports = { generate, SHEET };
if (require.main === module) {
  const arg = process.argv[2] === "--out" ? process.argv[3] : process.argv[2];
  console.log(JSON.stringify(generate(arg), null, 2));
}
