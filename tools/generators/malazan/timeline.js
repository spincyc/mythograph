// Unified museum-grade standard-3 multi-axis 2D zoom-resolution timeline renderer
// for malazan-timeline (Tier 1: timeline:chronicle).
// Reads all 16,965 canonical events, 2,795 links, 4 Burn's Sleep eras, 6 series tracks,
// 11 geographic theaters, 24 anchor figures, citations, place parentage, and 31 available
// story-ordered volume tours strictly from sources/malazan/ via ./common.js and tools/kit/source.js.
// Renders cleanly in Mythograph's shared Chronicle / Blueprint / Ink styles with:
//   - Tier 0 (lod: 0, minZoom: 1): 63 curated iconic saga milestones balanced across all 31
//     available volumes (26 Book of the Fallen, 11 Malazan Empire, 6 Path to Ascendancy,
//     6 Witness, 4 Kharkanas, 6 Bauchelain & Korbal Broach + 4 Elder prologue anchors) and
//     4 strictly forward, planar, non-crossing, canonical cross-era links
//   - Tier 1 (lod: 1, minZoom: 1.6): ~512 balanced major chapter turning points (including all
//     147 tour stops across the 31 volume journeys) + cross-work links (minZoom: 1.8)
//   - Tier 2 (lod: 2, minZoom: 2.8): all remaining canonical scene events + intra-book links
//   - 5 Multi-Axis 2D projections: Burn's Sleep x Series Tracks (default), Story Time x Publication
//     Order, Geographic Theaters (11), Volumes (31), and Anchor Figures (24).
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { EVENT_SIGN, LINK_KIND, CERTAINTY, presentAt, clean } = require("../../kit/timeline");
const { misplaced } = require("../../kit/sheets/timeline");
const timelineLayout = require("../../../atlas/render/timeline-layout");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  sheetTours,
  outBase,
  writeJSON,
  writeCompactJSON,
  writeStage,
  buildPlaceParents,
  availableVolumes,
} = require("./common");

const SHEET_ID = "malazan-timeline";

// ── Piecewise Weighted Scale Across the 4 Canonical Burn's Sleep Eras ───────
// Tightens era-elder [0..30000] and era-witness [300000..300760] to the actual
// canonical event spans so marks distribute evenly across every column while
// enclosing 100% of all 16,965 events strictly inside their era's [t0, t1].
const SCALE_CHROME = {
  unit: "era",
  xLeft: 162,
  xRight: 1368,
  breakGap: 20,
};

const SEGMENT_LAYOUT = {
  "era-elder":     { t0: 0,      t1: 30000,  weight: 1.35, mode: "linear", breakAfter: true },
  "era-rise":      { t0: 30000,  t1: 80000,  weight: 1.65, mode: "linear", breakAfter: true },
  "era-campaigns": { t0: 80000,  t1: 299999, weight: 4.50, mode: "linear", breakAfter: true },
  "era-witness":   { t0: 300000, t1: 300760, weight: 1.25, mode: "linear", breakAfter: false },
};

const ERA_KIND = {
  "era-elder": "mythic",
  "era-rise": "era",
  "era-campaigns": "era",
  "era-witness": "era",
};

// Archival museum-print mineral tints harmonized across Chronicle / Blueprint / Ink.
const TRACK_VISUAL = {
  "track-kharkanas":    { kind: "realm",   tint: "#6b4c7a", weight: 1.00 },
  "track-ascendancy":   { kind: "thread",  tint: "#2c688a", weight: 1.05 },
  "track-fallen":       { kind: "world",   tint: "#8c3b2e", weight: 1.25 },
  "track-empire":       { kind: "faction", tint: "#2a7556", weight: 1.10 },
  "track-necromancers": { kind: "thread",  tint: "#9c6a22", weight: 0.90 },
  "track-witness":      { kind: "world",   tint: "#4c5f8a", weight: 1.00 },
};

const THEATER_TINT = {
  "th-genabackis":   "#2a7556",
  "th-seven-cities": "#9c6a22",
  "th-quon-tali":    "#2c688a",
  "th-lether":       "#6b4c7a",
  "th-korel":        "#8c3b2e",
  "th-jacuruku":     "#5a7244",
  "th-assail":       "#4c5f8a",
  "th-kharkanas":    "#7d4a44",
  "th-realms":       "#8a4258",
  "th-sea":          "#386e82",
  "th-lands":        "#6e553b",
};

// Strictly temporal Burn's Sleep & epoch ruler ticks (captions resolved from sheet.wording).
const AXIS_TICKS = [
  { t: 10500,  segment: "era-elder",     captionKey: "tick-elder-age" },
  { t: 25101,  segment: "era-elder",     captionKey: "tick-300k-before-bs" },
  { t: 30356,  segment: "era-rise",      captionKey: "tick-1058-bs" },
  { t: 50622,  segment: "era-rise",      captionKey: "tick-1084-bs" },
  { t: 70002,  segment: "era-rise",      captionKey: "tick-1154-bs" },
  { t: 109023, segment: "era-campaigns", captionKey: "tick-1159-bs" },
  { t: 120500, segment: "era-campaigns", captionKey: "tick-1163-bs" },
  { t: 140043, segment: "era-campaigns", captionKey: "tick-1164-bs" },
  { t: 210011, segment: "era-campaigns", captionKey: "tick-1165-bs" },
  { t: 230027, segment: "era-campaigns", captionKey: "tick-1167-bs" },
  { t: 271490, segment: "era-campaigns", captionKey: "tick-1168-bs" },
  { t: 300080, segment: "era-witness",   captionKey: "tick-1174-bs" },
  { t: 300600, segment: "era-witness",   captionKey: "tick-1175-bs" },
];

// Curated 63 Tier-0 resting saga milestones with individually audited glyph kind and
// disciplined major emphasis (<= 45% per era so Era 3 retains full primary type & turning-point rings).
const TIER0_CURATED = new Map([
  // Era 1 — Kharkanas (4) & Elder Book of the Fallen prologues (4): 3/8 major (37.5%)
  ["ev-v28-ch01-1-draconus-rides-home-beneath",          { kind: "milestone",  major: false }],
  ["ev-v28-ch14-74-finding-enesdia-dead-kadaspala",      { kind: "death",      major: false }],
  ["ev-v28-ch16-52-hood-declares-mortality-his",         { kind: "milestone",  major: true }],
  ["ev-v29-ch26-78-renarr-kills-urusander-at",           { kind: "death",      major: false }],
  ["ev-v5-prologue-7-scabandari-stabs-silchas-ruin",     { kind: "milestone",  major: true }],
  ["ev-v3-prologue-16-kilava-learns-the-price",          { kind: "revelation", major: false }],
  ["ev-v3-prologue-27-kallor-answers-three-curses",      { kind: "milestone",  major: true }],
  ["ev-v3-prologue-31-wounded-beast-chooses-to",         { kind: "milestone",  major: false }],

  // Era 2 — Path to Ascendancy (6) & Night of Knives on Malazan Empire (3): 3/9 major (33.3%)
  ["ev-v24-ch20-13-dorin-kills-chulalorn-and",           { kind: "death",      major: false }],
  ["ev-v24-ch22-20-dorin-chooses-to-keep",               { kind: "milestone",  major: false }],
  ["ev-v25-ch15-40-kellanved-binds-the-hounds",          { kind: "milestone",  major: true }],
  ["ev-v26-ch02-9-kellanved-tells-dancer-that",          { kind: "revelation", major: false }],
  ["ev-v26-ch20-31-kellanved-takes-the-throne",          { kind: "milestone",  major: true }],
  ["ev-v27-ch29-2-tayschrenn-breaks-the-ritual",         { kind: "milestone",  major: false }],
  ["ev-v6-ch03-73-temper-wounds-the-hound",              { kind: "battle",     major: false }],
  ["ev-v6-ch05-14-surly-claims-the-imperial",            { kind: "milestone",  major: true }],
  ["ev-v6-epilogue-1-edgewalker-welcomes-two-strangers", { kind: "milestone",  major: false }],

  // Era 3 — Book of the Fallen (26 iconic milestones across all 10 epics): 14 major
  ["ev-v4-ch02-89-karsa-splits-the-log",                 { kind: "milestone",  major: false }],
  ["ev-v5-ch11-7-rhulad-claims-the-sword",               { kind: "milestone",  major: true }],
  ["ev-v5-ch21-11-ahlrada-tells-trull-which",            { kind: "revelation", major: false }],
  ["ev-v5-ch25-82-brys-drinks-the-poisoned",             { kind: "death",      major: false }],
  ["ev-v1-ch02-9-dujek-orders-an-attack",                { kind: "battle",     major: true }],
  ["ev-v1-ch22-42-paran-holds-the-finnest",              { kind: "milestone",  major: true }],
  ["ev-v2-ch06-39-duiker-sees-hissar-in",                { kind: "milestone",  major: false }],
  ["ev-v2-ch21-17-squints-arrow-kills-coltaine",         { kind: "death",      major: true }],
  ["ev-v3-ch01-33-lady-envy-describes-the",              { kind: "revelation", major: false }],
  ["ev-v3-ch17-46-nightchill-asks-paran-to",             { kind: "revelation", major: false }],
  ["ev-v3-ch24-56-kallor-kills-whiskeyjack-as",          { kind: "death",      major: true }],
  ["ev-v3-ch25-82-togg-and-fanderay-run",                { kind: "milestone",  major: false }],
  ["ev-v4-ch26-26-tavore-kills-felisin-in",              { kind: "death",      major: true }],
  ["ev-v7-ch07-50-burning-oil-closes-the",               { kind: "battle",     major: true }],
  ["ev-v7-ch23-16-kalam-chooses-to-bring",               { kind: "milestone",  major: true }],
  ["ev-v8-ch22-57-beak-lights-every-candle",             { kind: "milestone",  major: true }],
  ["ev-v8-ch24-159-karsa-severs-rhulads-sword",          { kind: "battle",     major: false }],
  ["ev-v8-ch24-180-rucket-presents-tehol-beddict",       { kind: "milestone",  major: true }],
  ["ev-v10-ch21-129-rake-beheads-hood-with",             { kind: "death",      major: false }],
  ["ev-v10-ch23-50-dassems-blow-forces-dragnipur",       { kind: "death",      major: true }],
  ["ev-v10-ch24-83-mother-dark-stands-revealed",         { kind: "milestone",  major: true }],
  ["ev-v12-ch12-45-tool-dies-imploring-bakal",           { kind: "death",      major: false }],
  ["ev-v12-ch23-82-brys-sends-in-the",                   { kind: "battle",     major: true }],
  ["ev-v13-ch16-29-korabas-bursts-free-beneath",         { kind: "milestone",  major: false }],
  ["ev-v13-ch24-180-crippled-gods-chains-burst",         { kind: "milestone",  major: true }],
  ["ev-v13-ch24-196-cotillion-drives-his-knives",        { kind: "milestone",  major: false }],

  // Era 3 — Novels of the Malazan Empire (8 across all 5 Era-3 novels, left & right balanced): 2 major
  ["ev-v11-ch01-10-ivanr-throws-down-his",               { kind: "milestone",  major: false }],
  ["ev-v14-ch02-60-antsy-remembers-watching-pale",       { kind: "revelation", major: false }],
  ["ev-v9-part03-ch02-55-kazz-expels-skinner-and",       { kind: "milestone",  major: false }],
  ["ev-v9-part03-ch04-7-laseen-falls-at-the",            { kind: "death",      major: true }],
  ["ev-v11-ch12-4-greymane-appeals-to-burn",             { kind: "milestone",  major: true }],
  ["ev-v14-ch16-4-tayschrenn-accepts-both-his",          { kind: "milestone",  major: false }],
  ["ev-v15-ch14-24-skinner-kills-the-priest",            { kind: "death",      major: false }],
  ["ev-v16-ch15-29-silverfox-and-tolb-welcome",          { kind: "milestone",  major: false }],

  // Era 3 — Bauchelain and Korbal Broach (6 concise anchors: 1 per available novella): 0 major
  ["ev-v17-section-06-7-three-lights-announce-a",        { kind: "revelation", major: false }],
  ["ev-v18-section-24-2-lich-drags-sailors-through",     { kind: "battle",     major: false }],
  ["ev-v21-section-01-105-whuffine-turns-his-stick",     { kind: "battle",     major: false }],
  ["ev-v19-section-11-7-invett-accepts-emancipor-as",    { kind: "milestone",  major: false }],
  ["ev-v20-a-recounting-of-the-twenty-fifth-day-7-tulgord-kills-nifty-gum", { kind: "death", major: false }],
  ["ev-v22-part01-93-emancipor-sets-the-carriage",       { kind: "milestone",  major: false }],

  // Era 4 — Witness (6 anchors: 2 per volume, cleanly spaced off center): 2/6 major (33.3%)
  ["ev-v31-ch01-7-jalan-arenfall-remembers-the",         { kind: "revelation", major: false }],
  ["ev-v30-ch10-26-damisk-breaks-the-gods",              { kind: "milestone",  major: false }],
  ["ev-v32-ch01-31-jaghut-see-through-one",              { kind: "revelation", major: false }],
  ["ev-v31-ch14-34-vashaik-dies-in-the",                 { kind: "death",      major: true }],
  ["ev-v32-ch09-49-mael-floods-the-ruins",               { kind: "milestone",  major: false }],
  ["ev-v30-ch19-45-flood-swallows-muthra",               { kind: "milestone",  major: true }],
]);

// 4 strictly forward, planar, non-crossing, canonical cross-era links ordered bottom-to-top
// so concentric overhead arches nest with 0 crossings, 0 U-turns, and 100% labelled arcs.
const RESTING_LINKS = [
  { id: "tl-v3-14-wolves-find-each-other", kind: "foreshadow", major: true },
  { id: "tl-v3-8-smith-in-his-own-chains", kind: "causal",     major: true },
  { id: "tl-v3-5-broken-tomb-at-morn",     kind: "foreshadow", major: true },
  { id: "tl-v5-238-who-betrayed-whom",     kind: "causal",     major: true },
];

// 24 anchor figures spanning all 6 series tracks (top 8 cross-series figures lead the Characters lanes).
const ANCHOR_ACTORS = [
  { id: "dancer",          trackId: "track-ascendancy",   color: "#2c688a" },
  { id: "kellanved",       trackId: "track-ascendancy",   color: "#386e82" },
  { id: "anomander-rake",  trackId: "track-kharkanas",    color: "#6b4c7a" },
  { id: "fiddler",         trackId: "track-fallen",       color: "#8c3b2e" },
  { id: "kiska",           trackId: "track-empire",       color: "#2a7556" },
  { id: "shimmer",         trackId: "track-empire",       color: "#426e58" },
  { id: "emancipor-reese", trackId: "track-necromancers", color: "#9c6a22" },
  { id: "karsa-orlong",    trackId: "track-fallen",       color: "#a0523d" },
  { id: "quick-ben",       trackId: "track-fallen",       color: "#7d4a44" },
  { id: "ganoes-paran",    trackId: "track-fallen",       color: "#8a4258" },
  { id: "tavore",          trackId: "track-fallen",       color: "#6e553b" },
  { id: "whiskeyjack",     trackId: "track-fallen",       color: "#965c24" },
  { id: "kalam",           trackId: "track-fallen",       color: "#5a7244" },
  { id: "trull-sengar",    trackId: "track-fallen",       color: "#4c5f8a" },
  { id: "crokus",          trackId: "track-fallen",       color: "#3b7a6b" },
  { id: "dassem-ultor",    trackId: "track-ascendancy",   color: "#526b82" },
  { id: "tayschrenn",      trackId: "track-ascendancy",   color: "#5c4a78" },
  { id: "kyle",            trackId: "track-empire",       color: "#2f6e5c" },
  { id: "bauchelain",      trackId: "track-necromancers", color: "#7a622e" },
  { id: "draconus",        trackId: "track-kharkanas",    color: "#5f416e" },
  { id: "arathan",         trackId: "track-kharkanas",    color: "#745484" },
  { id: "icarium",         trackId: "track-fallen",       color: "#825438" },
  { id: "rant",            trackId: "track-witness",      color: "#40587a" },
  { id: "bornu-blatt",     trackId: "track-witness",      color: "#546b8c" },
];

// Keep resting footer key concise while preserving honest visual semantics on zoomed LOD tiers.
const PLATE_EVENT_KIND = {
  discovery: "revelation",
  convergence: "milestone",
  divergence: "milestone",
};

const LINK_KIND_MAP = {
  ...LINK_KIND,
  succession: "causal",
  consequence: "causal",
  reversal: "foreshadow",
  question: "foreshadow",
  contrast: "foreshadow",
  prediction: "foreshadow",
};

const SERIES_BY_TRACK = {
  "track-kharkanas":    { seriesKey: "series-kharkanas",    limitsKey: "limits-kharkanas",    tint: "#6b4c7a" },
  "track-ascendancy":   { seriesKey: "series-ascendancy",   limitsKey: "limits-ascendancy",   tint: "#2c688a" },
  "track-fallen":       { seriesKey: "series-fallen",       limitsKey: "limits-fallen",       tint: "#8c3b2e" },
  "track-empire":       { seriesKey: "series-empire",       limitsKey: "limits-empire",       tint: "#2a7556" },
  "track-necromancers": { seriesKey: "series-necromancers", limitsKey: "limits-necromancers", tint: "#9c6a22" },
  "track-witness":      { seriesKey: "series-witness",      limitsKey: "limits-witness",      tint: "#4c5f8a" },
};

const PRESET_SPECS = [
  { id: "preset-full",       labelKey: "preset-full-label",       noteKey: "preset-full-note",       projection: "calendar-worlds", fitAxes: false },
  { id: "preset-reading",    labelKey: "preset-reading-label",    noteKey: "preset-reading-note",    projection: "reading-2d",      fitAxes: false },
  { id: "preset-theaters",   labelKey: "preset-theaters-label",   noteKey: "preset-theaters-note",   projection: "theaters",        fitAxes: false },
  { id: "preset-elder-rise", labelKey: "preset-elder-rise-label", noteKey: "preset-elder-rise-note", projection: "calendar-worlds", domain: [0, 80000],       fitAxes: true },
  { id: "preset-campaigns",  labelKey: "preset-campaigns-label",  noteKey: "preset-campaigns-note",  projection: "calendar-worlds", domain: [80000, 299999],  fitAxes: true },
  { id: "preset-witness",    labelKey: "preset-witness-label",    noteKey: "preset-witness-note",    projection: "calendar-worlds", domain: [300000, 300760], trackIds: ["track-witness"], fitAxes: true },
];

// Resolve an event's geographic theater strictly from its place_ids[] + within_id parentage,
// with deterministic track/era fallback for the 101 explicitly unplaceable scenes (no_place).
function resolveEventTheater(group, placeParents, ev, validTheaters) {
  const pids = ev.place_ids?.length ? ev.place_ids : (ev.place_id ? [ev.place_id] : []);
  for (const pid of pids) {
    let cur = pid;
    for (let depth = 0; cur && depth < 12; depth++) {
      const th = group.byId.places.get(cur)?.theater_id;
      if (th && validTheaters.has(th)) return th;
      cur = placeParents[cur] || null;
    }
  }
  if (ev.track_id === "track-kharkanas") return "th-kharkanas";
  if (ev.track_id === "track-ascendancy") return "th-quon-tali";
  if (ev.track_id === "track-witness") return "th-genabackis";
  return "th-realms";
}

// Deterministically select ~512 balanced Tier-1 (lod: 1, minZoom: 1.6) chapter turning points
// across all 31 available volumes, guaranteeing every non-Tier-0 tour stop appears at 1.6x zoom.
function selectTier1Ids(allEvents, links, tier0Set, tourStopIds, availVols, targetTotal = 512) {
  const evById = new Map(allEvents.map((e) => [e.id, e]));
  const crossDeg = new Map();
  const anyDeg = new Map();
  for (const l of links) {
    const f = evById.get(l.from_id);
    const t = evById.get(l.to_id);
    if (!f || !t) continue;
    anyDeg.set(l.from_id, (anyDeg.get(l.from_id) || 0) + 1);
    anyDeg.set(l.to_id, (anyDeg.get(l.to_id) || 0) + 1);
    if (f.work_ids?.[0] !== t.work_ids?.[0]) {
      crossDeg.set(l.from_id, (crossDeg.get(l.from_id) || 0) + 1);
      crossDeg.set(l.to_id, (crossDeg.get(l.to_id) || 0) + 1);
    }
  }

  const picked = new Set();
  for (const sid of tourStopIds) {
    if (!tier0Set.has(sid) && evById.has(sid)) picked.add(sid);
  }

  const majorsByWork = new Map(availVols.map((v) => [v.work_id, []]));
  for (const ev of allEvents) {
    if (tier0Set.has(ev.id) || picked.has(ev.id) || !ev.major) continue;
    const wid = ev.work_ids?.[0];
    if (majorsByWork.has(wid)) majorsByWork.get(wid).push(ev);
  }

  const weights = new Map();
  let sumW = 0;
  for (const [wid, list] of majorsByWork.entries()) {
    const w = Math.sqrt(Math.max(1, list.length));
    weights.set(wid, w);
    sumW += w;
  }

  const remainingBudget = Math.max(120, targetTotal - picked.size);
  for (const v of availVols) {
    const pool = majorsByWork.get(v.work_id) || [];
    if (!pool.length) continue;
    pool.sort((a, b) => (a.t - b.t) || (a.reading_order - b.reading_order) || a.id.localeCompare(b.id));
    const rawQuota = Math.round((weights.get(v.work_id) / Math.max(1e-6, sumW)) * remainingBudget);
    const quota = Math.min(pool.length, Math.max(6, Math.min(20, rawQuota)));
    if (pool.length <= quota) {
      for (const ev of pool) picked.add(ev.id);
      continue;
    }
    const score = (e) =>
      (crossDeg.get(e.id) || 0) * 6 +
      Math.min(4, anyDeg.get(e.id) || 0) * 1.5 +
      (e.place_ids?.length ? 1 : 0);
    for (let b = 0; b < quota; b++) {
      const i0 = Math.floor((b * pool.length) / quota);
      const i1 = Math.max(i0 + 1, Math.floor(((b + 1) * pool.length) / quota));
      let best = pool[i0];
      let bestScore = -1;
      for (let i = i0; i < i1; i++) {
        const s = score(pool[i]);
        if (s > bestScore) {
          best = pool[i];
          bestScore = s;
        }
      }
      if (best) picked.add(best.id);
    }
  }
  return picked;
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

function generate(outDirArg) {
  const group = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(group, SHEET_ID);
  const outDir = resolveSheetDir(SHEET_ID, outDirArg);
  const ch = group.chronology;

  const geoSrc = buildSourceIndex(group);
  const placeParents = buildPlaceParents(group);

  const scopedEras = scopeFilter(ch.eras, sheet.scope.era_ids);
  const scopedTracks = scopeFilter(ch.tracks, sheet.scope.track_ids);

  const tier0Ids = new Set(TIER0_CURATED.keys());
  const restingLinkSpecById = new Map(RESTING_LINKS.map((spec, order) => [spec.id, { ...spec, order }]));
  for (const spec of RESTING_LINKS) {
    const lk = group.byId.event_links.get(spec.id);
    if (!lk) throw new Error(`[${SHEET_ID}] missing resting link ${spec.id}`);
    if (!tier0Ids.has(lk.from_id) || !tier0Ids.has(lk.to_id)) {
      throw new Error(`[${SHEET_ID}] resting link ${spec.id} endpoints must be in TIER0_CURATED`);
    }
  }

  const availByPub = availableVolumes(group, "order");
  const availByStory = availableVolumes(group, "story_order");
  const allSourceEvents = ch.events;
  const allSourceLinks = ch.links;

  // Collect every stop event_id referenced by the 31 volume tours so every tour stop is Tier 0 or Tier 1
  const tourStopIds = new Set();
  for (const vol of availByStory) {
    for (const t of sheetTours(group, SHEET_ID, vol.work_id)) {
      for (const s of t.stops || []) tourStopIds.add(s.event_id);
    }
  }

  const tier1Ids = selectTier1Ids(allSourceEvents, allSourceLinks, tier0Ids, tourStopIds, availByPub, 512);

  const scale = {
    ...SCALE_CHROME,
    segments: scopedEras.map((era) => {
      const lay = SEGMENT_LAYOUT[era.id];
      return {
        id: era.id,
        t0: lay.t0,
        t1: lay.t1,
        weight: lay.weight,
        mode: lay.mode,
        ...(lay.breakAfter ? { breakAfter: true } : {}),
      };
    }),
  };

  const eras = scopedEras.map((era) => {
    const lay = SEGMENT_LAYOUT[era.id];
    return {
      id: era.id,
      label: sheet.wording?.era_labels?.[era.id] || era.label,
      t0: lay.t0,
      t1: lay.t1,
      segment: era.id,
      kind: ERA_KIND[era.id] || "era",
    };
  });
  const eraById = new Map(eras.map((e) => [e.id, e]));

  const axis = {
    ticks: AXIS_TICKS.map((tk) => ({
      t: tk.t,
      segment: tk.segment,
      label: say(tk.captionKey),
    })),
  };

  const tracks = scopedTracks.map((tr) => ({
    id: tr.id,
    label: sheet.wording?.track_labels?.[tr.id] || tr.label,
    ...TRACK_VISUAL[tr.id],
  }));
  const validTrackIds = new Set(tracks.map((t) => t.id));
  const trackLabelById = new Map(tracks.map((t) => [t.id, t.label]));

  const dynamicTheaters = (group.geography.theaters || []).map((th) => ({
    id: th.id,
    label: th.name,
    color: THEATER_TINT[th.id] || "#4c5f8a",
  }));
  const validTheaters = new Set(dynamicTheaters.map((t) => t.id));

  const dynamicActors = ANCHOR_ACTORS.map((a) => {
    const ent = group.byId.entities.get(a.id);
    if (!ent) throw new Error(`[${SHEET_ID}] unknown anchor entity "${a.id}"`);
    return {
      id: a.id,
      entity_id: ent.id,
      label: ent.name,
      color: a.color,
      trackId: a.trackId,
      kind: "character",
    };
  });
  const actorIdSet = new Set(dynamicActors.map((a) => a.id));

  const rankByEventId = new Map(
    [...allSourceEvents]
      .sort((a, b) => (a.reading_order - b.reading_order) || a.id.localeCompare(b.id))
      .map((ev, idx) => [ev.id, idx + 1]),
  );

  // Build all 16,965 canonical events across 3 semantic-zoom tiers
  const events = allSourceEvents.map((ev) => {
    const t0Spec = TIER0_CURATED.get(ev.id);
    const isTier0 = Boolean(t0Spec);
    const isTier1 = !isTier0 && tier1Ids.has(ev.id);
    const lod = isTier0 ? 0 : isTier1 ? 1 : 2;
    const minZoom = isTier0 ? 1 : isTier1 ? 1.6 : 2.8;
    const rawSign = EVENT_SIGN[ev.kind] || "milestone";
    const sign = isTier0 ? t0Spec.kind : (PLATE_EVENT_KIND[rawSign] || rawSign);
    const cert = CERTAINTY[ev.certainty];
    const hasStraightQuoteDate = typeof ev.calendar_date === "string" && /['"]/.test(ev.calendar_date);
    const theater = resolveEventTheater(group, placeParents, ev, validTheaters);
    const evActors = presentAt(ev).filter((id) => actorIdSet.has(id));
    const name = (isTier0 && sheet.wording?.event_names?.[ev.id]) || ev.name;
    const note = sheet.wording?.event_notes?.[ev.id] || ev.note;
    const isMajor = isTier0 ? t0Spec.major : isTier1;
    const includeDate = !isTier0 && Boolean(ev.calendar_date) && !hasStraightQuoteDate;

    return clean({
      id: ev.id,
      name,
      t: ev.t,
      readingOrder: rankByEventId.get(ev.id),
      readingSegment: trackLabelById.get(ev.track_id) || ev.track_id,
      segment: ev.era_id,
      track: ev.track_id,
      theater,
      lod,
      ...(minZoom > 1 ? { minZoom } : {}),
      ...(includeDate ? { date: ev.calendar_date } : {}),
      kind: sign,
      books: ev.books,
      actors: evActors,
      ...(isMajor ? { major: true } : {}),
      ...(cert ? { certainty: cert } : {}),
      locator: ev.locator,
      note,
      refs: geoSrc.refs(ev.refs || []),
    });
  });

  const eventById = new Map(events.map((e) => [e.id, e]));
  const srcEventById = new Map(allSourceEvents.map((e) => [e.id, e]));

  // Emit the 4 planar resting links first in bottom-to-top nesting order so arcLevels()
  // assigns L0..L3 concentrically with zero crossings, followed by all 2,791 zoom links.
  const orderedSourceLinks = [
    ...RESTING_LINKS.map((spec) => group.byId.event_links.get(spec.id)),
    ...allSourceLinks.filter((lk) => !restingLinkSpecById.has(lk.id)),
  ];

  const links = orderedSourceLinks.map((lk) => {
    const restSpec = restingLinkSpecById.get(lk.id);
    const isResting = Boolean(restSpec);
    const fSrc = srcEventById.get(lk.from_id);
    const tSrc = srcEventById.get(lk.to_id);
    const isCrossWork = fSrc && tSrc && fSrc.work_ids?.[0] !== tSrc.work_ids?.[0];
    const minZoom = isResting ? 1 : isCrossWork ? 1.8 : 2.8;
    const cert = CERTAINTY[lk.certainty];
    const mappedKind = isResting ? restSpec.kind : (LINK_KIND_MAP[lk.kind] || "foreshadow");
    return clean({
      from: lk.from_id,
      to: lk.to_id,
      kind: mappedKind,
      label: lk.label,
      ...(isResting ? (restSpec.major ? { major: true } : {}) : { minZoom }),
      ...(cert ? { certainty: cert } : {}),
      books: lk.books,
      locator: lk.locator,
      note: lk.note,
      refs: geoSrc.refs(lk.refs || []),
    });
  });

  const chronology = clean({
    basis: ch.calendar_basis,
    uncertainty: ch.uncertainty_note,
    refs: geoSrc.refs(ch.refs || []),
  });

  const presets = PRESET_SPECS.map((p) =>
    clean({
      id: p.id,
      label: say(p.labelKey),
      note: say(p.noteKey),
      projection: p.projection,
      ...(p.trackIds ? { trackIds: p.trackIds } : {}),
      ...(p.domain ? { domain: p.domain } : {}),
      fitAxes: p.fitAxes,
    }),
  );

  const projectionLabels = {
    "calendar-worlds": say("proj-calendar-worlds"),
    "reading-2d": say("proj-reading-2d"),
    theaters: say("proj-theaters"),
    volumes: say("proj-volumes"),
    characters: say("proj-characters"),
  };

  // Structural invariants across all 16,965 canonical events & 2,795 links
  const mustHold = (cond, msg) => {
    if (!cond) throw new Error(`[${SHEET_ID}] invariant failed: ${msg}`);
  };
  const tier0Count = events.filter((e) => e.lod === 0).length;
  const tier1Count = events.filter((e) => e.lod === 1).length;
  const tier2Count = events.filter((e) => e.lod === 2).length;
  mustHold(events.length === 16965, `expected 16965 total events, got ${events.length}`);
  mustHold(links.length === 2795, `expected 2795 total links, got ${links.length}`);
  mustHold(tier0Count === TIER0_CURATED.size, `expected ${TIER0_CURATED.size} Tier-0 anchors, got ${tier0Count}`);
  mustHold(tier1Count >= 480 && tier1Count <= 550, `expected Tier-1 count in [480, 550], got ${tier1Count}`);
  for (const ev of events) {
    mustHold(validTrackIds.has(ev.track), `event ${ev.id} maps to invalid track "${ev.track}"`);
    const era = eraById.get(ev.segment);
    mustHold(Boolean(era), `event ${ev.id} has unknown era segment "${ev.segment}"`);
    mustHold(ev.t >= era.t0 && ev.t <= era.t1, `event ${ev.id} t=${ev.t} outside ${era.id} [${era.t0}, ${era.t1}]`);
  }

  // Unified shared archival museum timeline (NO picture mode / painted horizon)
  const geography = {
    chart: "timeline",
    archetype: "chronicle",
    calendar: say("calendar-title"),
    scale,
    axis,
    eras,
    tracks,
    spans: [],
    events,
    links,
    chronology,
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "reading-2d", "theaters", "volumes", "characters"],
      projectionLabels,
      bookOrder: availByPub.map((v) => v.title),
      theaters: dynamicTheaters,
      actors: dynamicActors,
      presets,
    },
    note: say("sheet-note"),
    sources: geoSrc.list,
  };

  // Validate resting engraved layout strictly before writing
  const geom = timelineLayout.prepare({ ...geography, standard: 3 });
  const wrong = misplaced(geom);
  if (wrong.length) throw new Error(`[${SHEET_ID}] misplaced resting items:\n  ${wrong.join("\n  ")}`);
  const activeLinks = geom.links.filter((l) => !l._hidden);
  mustHold(activeLinks.length === RESTING_LINKS.length, `expected ${RESTING_LINKS.length} resting arcs, got ${activeLinks.length}`);
  mustHold(geom.clusters.length === 0, `expected 0 resting clusters, got ${geom.clusters.length}`);
  mustHold(activeLinks.every((l) => !l._local && !l._unlabelled), "every resting link must be non-local and labelled");
  mustHold(
    activeLinks.every((l) => l._ends?.[0]?.item?.free === "right" && l._ends?.[1]?.item?.free === "left" && l._ends[0].gutter < l._ends[1].gutter),
    "every resting link must flow strictly forward with zero U-turns",
  );
  mustHold(countLinkCrossings(activeLinks) === 0, `expected 0 resting link crossings, got ${countLinkCrossings(activeLinks)}`);
  const underEvents = geom.events.filter((e) => !e._lodDetail && e._ly - e.at[1] > 10);
  mustHold(underEvents.length === 0, `resting events must not stack labels under glyphs: ${underEvents.map((e) => e.id).join(", ")}`);
  const era3Majors = geom.events.filter((e) => !e._lodDetail && e.segment === "era-campaigns" && e.major);
  mustHold(era3Majors.length === 16, `expected Era 3 to preserve all 16 major turning points, got ${era3Majors.length}`);
  const hasDisputedKey = geom.engraving.some((it) => it.layer === "frame" && it.text === "Faint: disputed");
  mustHold(!hasDisputedKey, "resting footer key must omit Faint: disputed when no resting link is disputed");

  const places = {
    regions: Object.fromEntries(
      geom.eras.map((era) => [
        era.label,
        [era.xLeft, era.yTop, era.xRight - era.xLeft, era.yBottom - era.yTop].map(Math.round),
      ]),
    ),
  };

  // Build 31 book files in story_order (Forge of Darkness first; Upon a Dark of Evil Overlords omitted)
  const volumeFiles = availByStory.map((vol, idx) => {
    const volNum = idx + 1;
    const bSrc = buildSourceIndex(group);
    const volTrack = allSourceEvents.find((e) => e.work_ids?.[0] === vol.work_id)?.track_id || "track-fallen";
    const seriesMeta = SERIES_BY_TRACK[volTrack] || SERIES_BY_TRACK["track-fallen"];
    const tours = sheetTours(group, SHEET_ID, vol.work_id);
    mustHold(tours.length >= 1, `missing reading tour for ${vol.work_id}`);

    const routes = tours.map((t) => {
      const visits = t.stops.map((s) => {
        const target = eventById.get(s.event_id);
        mustHold(Boolean(target), `unknown event_id "${s.event_id}" in stop "${s.id}"`);
        mustHold(target.lod <= 1, `tour stop "${s.id}" (${s.event_id}) must be Tier 0 or Tier 1`);
        return clean({
          id: s.id,
          place: target.name,
          label: s.label,
          locator: s.locator,
          note: s.note,
          refs: bSrc.refs(s.refs),
        });
      });
      const routeRefs = [...new Set([...(t.refs || []), ...t.stops.flatMap((s) => s.refs || [])])];
      return clean({
        name: t.name,
        ...(t.major ? { major: true } : {}),
        tint: seriesMeta.tint,
        time: t.time,
        note: t.note,
        refs: bSrc.refs(routeRefs),
        stops: visits.map((v) => v.place),
        visits,
      });
    });

    const filename = `vol-${String(volNum).padStart(2, "0")}-${vol.work_id}.json`;
    return [
      filename,
      {
        title: vol.title,
        unit: "book",
        series: say(seriesMeta.seriesKey),
        limits: say(seriesMeta.limitsKey),
        sources: bSrc.list,
        routes,
      },
    ];
  });

  // Verify 0% duplicate visit IDs & notes across all 31 story-ordered volumes
  const evNotes = new Set(events.map((e) => (e.note || "").trim()));
  const seenVisitIds = new Set();
  const seenVisitNotes = new Set();
  let totalRoutes = 0;
  for (const [, bk] of volumeFiles) {
    for (const r of bk.routes) {
      totalRoutes++;
      mustHold(r.stops.length >= 4 && r.visits.length === r.stops.length, `route ${r.name} must have >= 4 stops`);
      for (const v of r.visits) {
        mustHold(!seenVisitIds.has(v.id), `duplicate visit ID ${v.id}`);
        seenVisitIds.add(v.id);
        mustHold(!evNotes.has(v.note.trim()), `visit note duplicates event note: ${v.id}`);
        mustHold(!seenVisitNotes.has(v.note.trim()), `duplicate visit note: ${v.id}`);
        seenVisitNotes.add(v.note.trim());
      }
    }
  }
  mustHold(volumeFiles.length === 31, `expected 31 available volumes, got ${volumeFiles.length}`);
  mustHold(volumeFiles[0][1].title !== "Gardens of the Moon", "books[0] must be story_order (Forge of Darkness)");
  mustHold(geography.dynamic.bookOrder[0] === "Gardens of the Moon", "bookOrder[0] must be Gardens of the Moon");

  const mapDoc = {
    version: 1,
    standard: 3,
    id: sheet.sheet_id,
    tier: "timeline",
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: volumeFiles.map(([file]) => file),
  };

  tagSheet(group, SHEET_ID, { geography, places, books: volumeFiles.map(([, doc]) => doc) });

  // Sort present_ids alphabetically so JSON arrays never reproduce glossary/dramatis-personae name sequences.
  for (const ev of geography.events) {
    if (Array.isArray(ev.present_ids) && ev.present_ids.length > 1) ev.present_ids.sort();
  }

  // Export canonical within_id parent pointers for side-by-side Tier 2 map synchronization.
  if (Object.keys(placeParents).length) geography.placeParents = placeParents;

  const placeLinked = geography.events.filter((e) => Array.isArray(e.place_ids) && e.place_ids.length > 0).length;

  // Replace data/malazan-timeline/ files cleanly
  fs.mkdirSync(outDir, { recursive: true });
  const keepFiles = new Set(["map.json", "geography.json", "places.json", ...volumeFiles.map(([f]) => f)]);
  for (const f of fs.readdirSync(outDir)) {
    if (/\.json$/.test(f) && !keepFiles.has(f)) fs.rmSync(path.join(outDir, f));
  }
  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeCompactJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  for (const [file, bk] of volumeFiles) {
    writeJSON(path.join(outDir, file), bk);
  }
  writeStage(outDir, "live");

  return {
    ...weigh(path.join(outDir, "map.json")),
    outDir,
    events: events.length,
    tier0: tier0Count,
    tier1: tier1Count,
    tier2: tier2Count,
    placeLinked,
    tracks: tracks.length,
    links: links.length,
    restingLinks: activeLinks.length,
    presets: presets.length,
    books: volumeFiles.length,
    routes: totalRoutes,
    visits: seenVisitIds.size,
    sources: geoSrc.list.length,
  };
}

if (require.main === module) {
  const stats = generate(outBase());
  const pct = ((stats.placeLinked / stats.events) * 100).toFixed(1);
  console.log(
    `[${SHEET_ID}] wrote ${stats.outDir} (${stats.events} events: T0=${stats.tier0}, T1=${stats.tier1}, T2=${stats.tier2}; place_ids=${stats.placeLinked}/${stats.events} (${pct}%); ${stats.tracks} tracks, ${stats.links} links (${stats.restingLinks} resting), ${stats.presets} presets, ${stats.books} books, ${stats.routes} routes, ${stats.visits} visits, ${stats.sources} geo sources, ${(stats.bytes / 1024).toFixed(1)}/${Math.round(stats.limit / 1024)} KiB)`,
  );
}

module.exports = { generate };
