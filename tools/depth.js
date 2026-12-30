// Compare current sheets with the fixed population at 0d0aa65. Never
// recalibrate against today's versions of the same IDs.
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { compile, defaultSpec, discoverMaps } = require("../engine/spec");
const { weakDomain, weakLinks } = require("./citation-domains");
const { isPrintCitation } = require("./cite-check");

const original = "0d0aa65ca81de29a97ad4d29796865ac3e98d89f";
const referenceFile = path.resolve(__dirname, "../research/depth-reference.json");
const manifestFile = path.resolve(__dirname, "../research/depth-audit.json");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const length = a => a?.length || 0;
const distinct = a => [...new Set(a)];
const summaryKeys = ["routes", "stops", "events", "spec", "relief", "sources"];
// The compiler checks types and references. Require the content layers of
// each analytical form as well, even when a schema permits an empty array.
const layers = {
  mandala: "dial.phases tracks nodes bridges chords callouts panels legend.encodings",
  cosmology: "astrolabe.rings astrolabe.nodes spine.steps matrix.rows matrix.columns legend",
  "faction-board": "edgeTypes hub.facets zones edges ledgers",
  epistemic: "containers entities transfers tiers key.boundaries",
  "cast-hierarchy": "groups tiers vectors splitPanel.columns matrixPanel.rows",
  flow: "stages strands counterThreads artifacts metricSeries.biomes ledger.phases",
  "phase-space": "xAxis.bands yAxis.bands quadrants contours frontiers entities vectors legend strip.milestones",
  ledger: "accounts entries anchors notes",
  testimony: "propositions carriers witnesses actions attributions",
  matrix: "groups columns rows cells.phase cells.swatch ribbons.tracks motifs.lanes substrip.items",
  concordance: "motifs excerpts anchors",
  forks: "stages states gates transitions anchors",
  itinerary: "stations travelers panels samples",
  score: "sections staves cues anchors",
};
const core = new Set("nodes astrolabe.nodes edges entities vectors stages entries actions columns rows motifs states stations cues".split(" "));

const normSpace = s => String(s || "").trim().replace(/\s+/g, " ");
const PRINT_LOCATOR_SPLIT = /,?\s+(?=(?:ch(?:ap(?:ter)?)?s?\.?\s*\d+|pp?\.?\s*\d+|letters?\s*\d+|book\s+[ivxlcdm\d]+|part\s+[ivxlcdm\d]+|act\s+[ivxlcdm\d]+|scene\s+\d+|canto\s+[ivxlcdm\d]+|prologue|epilogue|compiler[’']?s?\s+note|appendix)\b)/i;

function splitPrintCitation(raw) {
  const s = normSpace(raw);
  if (!isPrintCitation(s)) return null;
  const m = PRINT_LOCATOR_SPLIT.exec(s);
  if (m && m.index > 0) {
    return {
      edition: s.slice(0, m.index).replace(/[,;:\s]+$/, ""),
      locator: s.slice(m.index).replace(/^[,;:\s]+/, ""),
    };
  }
  return { edition: s, locator: "" };
}

// Track B sheets (zero web URLs, citing printed editions) earn credit for
// distinct (edition, locator) print citations across geography.sources,
// books[*].sources, and cited item locators — never forcing web URL padding.
function trackBSources(w) {
  const g = w.geography || {};
  const geoSources = (g.sources || []).map(normSpace).filter(Boolean);
  const bookSources = (w.books || []).flatMap(b => b.sources || []).map(normSpace).filter(Boolean);
  const allSources = [...geoSources, ...bookSources];
  if (!allSources.length || allSources.some(s => /https?:\/\//i.test(s))) return null;
  if (!allSources.some(isPrintCitation)) return null;

  const pairs = new Set();
  const editionHasLocator = new Set();
  const bareEditions = new Set();
  const addPair = (edition, locator) => {
    const ed = edition.toLowerCase();
    const loc = normSpace(locator).toLowerCase();
    if (loc) {
      editionHasLocator.add(ed);
      pairs.add(ed + " || " + loc);
    } else {
      bareEditions.add(ed);
    }
  };

  for (const s of allSources) {
    const parsed = splitPrintCitation(s);
    if (parsed) addPair(parsed.edition, parsed.locator);
  }

  const addItemRefs = (refs, locator, srcList, fallbackList) => {
    if (!Array.isArray(refs) || typeof locator !== "string" || !locator.trim()) return;
    for (const r of refs) {
      const raw = srcList?.[r] ?? fallbackList?.[r];
      const parsed = raw ? splitPrintCitation(raw) : null;
      if (parsed) addPair(parsed.edition, locator);
    }
  };

  for (const list of [g.nodes, g.edges, g.events, g.links]) {
    for (const item of list || []) addItemRefs(item?.refs, item?.locator, g.sources);
  }
  if (Array.isArray(g.spec)) {
    for (const m of g.spec) addItemRefs(m?.refs, m?.locator, g.sources);
  } else if (g.spec && typeof g.spec === "object") {
    const walk = node => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      addItemRefs(node.refs, node.locator, g.sources);
      for (const v of Object.values(node)) if (v && typeof v === "object") walk(v);
    };
    walk(g.spec);
  }
  const bp = boilerplateVisits(w);
  const skipBoilerplate = bp.total >= 10 && bp.share >= 0.40 ? bp.flagged : null;
  for (const b of w.books || []) {
    for (const rt of b.routes || []) {
      for (const v of rt.visits || []) {
        if (skipBoilerplate?.has(v)) continue;
        const refs = Array.isArray(v.refs) && v.refs.length ? v.refs : rt.refs;
        addItemRefs(refs, v.locator, b.sources, g.sources);
      }
    }
  }
  for (const ed of bareEditions) {
    if (!editionHasLocator.has(ed)) pairs.add(ed + " || ");
  }
  return pairs.size;
}

function unionLinkCount(unions) {
  let n = 0;
  for (const u of unions || []) {
    const p = length(u.partners), c = length(u.children);
    if (p >= 2) n += 1;
    n += c;
  }
  return n;
}

function genealogyComponents(g) {
  const nodes = g.nodes || [];
  if (!nodes.length) return 0;
  const adj = new Map(nodes.map(n => [n.id, new Set()]));
  const link = (a, b) => {
    if (a && b && a !== b && adj.has(a) && adj.has(b)) {
      adj.get(a).add(b);
      adj.get(b).add(a);
    }
  };
  for (const e of g.edges || []) link(e.from, e.to);
  for (const u of g.unions || []) {
    const members = [...(u.partners || []), ...(u.children || [])].filter(id => adj.has(id));
    for (let i = 1; i < members.length; i++) link(members[0], members[i]);
  }
  const byCapsule = new Map();
  for (const n of nodes) {
    if (!n.capsule) continue;
    const list = byCapsule.get(n.capsule) || [];
    list.push(n.id);
    byCapsule.set(n.capsule, list);
  }
  for (const members of byCapsule.values()) {
    for (let i = 1; i < members.length; i++) link(members[0], members[i]);
  }
  const seen = new Set();
  let components = 0;
  for (const n of nodes) {
    if (seen.has(n.id)) continue;
    components++;
    const stack = [n.id];
    seen.add(n.id);
    while (stack.length) {
      for (const next of adj.get(stack.pop())) {
        if (!seen.has(next)) { seen.add(next); stack.push(next); }
      }
    }
  }
  return components;
}

function family(archetype) {
  if (archetype === "diagram:board") return archetype;
  return archetype.startsWith("diagram:") ? "diagram:*" : archetype.split(":")[0];
}
function measure(w, dirBytes) {
  const g = w.geography, land = w.land || {};
  const routes = (w.books || []).flatMap(b => b.routes || []);
  const urls = distinct([...(g.sources || []), ...(w.books || []).flatMap(b => b.sources || [])]);
  const board = g.archetype === "board" ? g.spec : [];
  const coasts = (land.coast || []).map(polygon => distinct(polygon.map(p => JSON.stringify(p))).length);
  const terrain = ["rivers", "hills", "ridges"].flatMap(k => land[k] || []);
  const chart = g.chart || "land";
  const archetype = g.archetype ? chart + ":" + g.archetype : chart;
  const printSources = trackBSources(w);
  const metrics = {
    routes: routes.length, stops: routes.reduce((n, r) => n + r.stops.length, 0),
    passages: length(w.passages), sources: printSources ?? length(g.sources), relief: terrain.length, survey: !!g.survey,
    events: length(g.events), tracks: length(g.tracks),
    links: length(g.links), structures: length(g.structures), spec: Object.keys(g.spec || {}).length, dirBytes,
  };
  if (chart === "land") metrics.coastVertices = coasts;
  if (g.archetype === "braid") metrics.strands = length(g.ribbons);
  if (g.brief) metrics.brief = true;
  if (g.chart === "genealogy") {
    const kinds = new Set((g.edges || []).map(e => e.kind).filter(Boolean));
    for (const u of g.unions || []) {
      if (length(u.partners) >= 2) kinds.add("marriage");
      if (length(u.children) > 0) kinds.add("parent");
    }
    Object.assign(metrics, {
      nodes: length(g.nodes), unions: length(g.unions), unionLinks: unionLinkCount(g.unions),
      houses: length(g.houses), edges: length(g.edges),
      edgeKinds: kinds.size,
      annotations: length(g.annotations),
      capsules: distinct((g.nodes || []).map(n => n.capsule).filter(Boolean)).length,
      forms: (g.nodes || []).reduce((n, x) => n + length(x.forms), 0),
      genealogyOrphans: genealogyOrphans(g).length,
      genealogyComponents: genealogyComponents(g),
    });
  }
  if (family(archetype) === "diagram:*") {
    if (!Object.hasOwn(layers, g.archetype)) throw Error("No depth rules for " + archetype);
    const names = layers[g.archetype].split(" ");
    if (g.archetype === "concordance") names.push(...(g.spec.rows ? ["rows"] : ["units", "cells"]));
    metrics.layers = Object.fromEntries(names.map(key => [key, length(key.split(".").reduce((p, k) => p?.[k], g.spec))]));
  }
  if (board.length) metrics.claims = board.filter(m => m.id && m.note && m.locator).length;
  return { sheet: w.id, chart, archetype, metrics, weak: distinct(urls.flatMap(weakLinks)).sort() };
}

function pct(values, p) {
  if (!values.length) return 0;
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
}
function medians(rows, keys = summaryKeys) {
  return Object.fromEntries(keys.map(k => [k, pct(rows.map(r => r.metrics[k]), 0.5)]));
}
function thresholds(rows) {
  return Object.fromEntries(Object.entries(Object.groupBy(rows, r => r.chart)).map(([name, items]) => {
    const bytes = items.map(r => r.metrics.dirBytes);
    return [name, { count: items.length, p10: pct(bytes, 0.1), p25: pct(bytes, 0.25), p50: pct(bytes, 0.5) }];
  }));
}
function floors(chart, m) {
  switch (family(chart)) {
    case "land": return m.survey ? { routes: 8, stops: 60, passages: 30 }
      : { routes: 8, stops: 40, passages: 18, relief: 6, coastVertices: 5 };
    case "timeline": return { events: 28, [chart === "timeline:braid" ? "strands" : "tracks"]: 3, links: 4, routesOrStops: [5, 40] };
    case "genealogy": return m?.brief ? { nodes: 12, edges: 8, edgeKinds: 2 } : { nodes: 10, edges: 6, edgeKinds: 2 };
    case "elevation": return m?.brief ? { routes: 4, stops: 16, passages: 8 } : { structures: 350, routes: 6, stops: 30, passages: 15 };
    case "stars": return { routes: 10, stops: 45, passages: 15 };
    case "diagram:board": return { spec: 50 };
    case "diagram:*": return { layers: Object.fromEntries(Object.keys(m.layers).map(k => [k, core.has(k) ? 4 : 1])) };
    default: throw Error("No usual counts for " + chart);
  }
}
function evaluate(metrics, required) {
  const failed = [], ratios = [];
  let missing = 0;
  function minimum(k, actual, floor) {
    if (!Number.isFinite(actual)) throw Error("Missing metric " + k);
    ratios.push(Math.min(1, actual / floor));
    missing += Math.max(0, floor - actual);
    if (actual < floor) failed.push(k + ": " + actual + " < " + floor);
  }
  for (const [k, floor] of Object.entries(required)) {
    if (k === "routesOrStops") {
      const [routes, stops] = floor;
      ratios.push(Math.min(1, Math.max(metrics.routes / routes, metrics.stops / stops)));
      missing += Math.max(0, Math.min(routes - metrics.routes, stops - metrics.stops));
      if (metrics.routes < routes && metrics.stops < stops)
        failed.push("routes: " + metrics.routes + " < " + routes + " and stops: " + metrics.stops + " < " + stops);
    } else if (k === "edges") {
      // Credit clean union partner-to-child links alongside raw edges when evaluating genealogy connectivity.
      const extra = Number.isFinite(metrics.unionLinks) ? metrics.unionLinks
        : required.unions === undefined && Number.isFinite(metrics.unions) ? metrics.unions : 0;
      minimum(k, metrics.edges + extra, floor);
    } else if (k === "coastVertices") {
      // An inland sheet has no coast to test. Extra polygons cannot offset a box.
      if (metrics.coastVertices.length) minimum(k, Math.min(...metrics.coastVertices), floor);
    } else if (k === "layers") {
      for (const [name, limit] of Object.entries(floor)) minimum("layers." + name, metrics.layers[name], limit);
    } else minimum(k, metrics[k], floor);
  }
  return { failed, missing, depthScore: ratios.reduce((a, b) => a + b, 0) / ratios.length };
}

// Keep the requested raw counts and normalized score reproducible. A second
// check catches cases where repeats alone would turn a shortfall into a pass.
function integrity(w, metrics, required) {
  const failures = [];
  function verify(key, count) {
    if (metrics[key] >= required[key] && count < required[key])
      failures.push("distinct " + key + ": " + count + " < " + required[key]);
  }
  const g = w.geography;
  if (required.routes || required.routesOrStops) {
    // The same places can carry two readings. Keep both only when the
    // evidence differs. A two-stop scene counts only with separate cited
    // visits, as in the returns to the lumber room in The Trial.
    const paths = [...new Map(w.books.flatMap(book => book.routes).filter(r =>
      (r.stops.length > 2 && new Set(r.stops).size > 1) ||
      (r.visits?.length === 2 && r.visits[0].locator !== r.visits[1].locator)).map(r => [
      JSON.stringify([r.stops, r.visits?.map(v => v.locator)]), r])).values()];
    const stops = paths.reduce((n, r) => n + r.stops.length, 0);
    const or = required.routesOrStops;
    if (or && (metrics.routes >= or[0] || metrics.stops >= or[1]) && paths.length < or[0] && stops < or[1])
      failures.push("distinct journeys: " + paths.length + " < " + or[0] + " and stops: " + stops + " < " + or[1]);
    if (!or) {
      verify("routes", paths.length);
      verify("stops", stops);
    }
  }
  const unique = rows => distinct((rows || []).map(row => JSON.stringify(row))).length;
  if (required.passages) verify("passages", unique(w.passages));
  if (required.relief) verify("relief", ["ridges", "rivers", "hills"].reduce((n, k) => n + unique(w.land?.[k]), 0));
  if (required.structures) verify("structures", unique(g.structures));
  if (required.events) verify("events", unique(g.events.map(e => [e.name, e.locator, e.track])));
  if (required.spec) {
    verify("spec", unique(g.spec));
    if (metrics.spec >= required.spec && (!metrics.claims || distinct(g.spec.map(m => m.mark)).length < 2))
      failures.push("board: missing sourced claims or visual layers");
  }
  return failures;
}

// Only individually documented readings can receive a reduced narrative
// floor. A short excerpt, an episode or a small directory is never evidence
// of the length of the complete work. No exemptions have been granted.
function polygonStats(points) {
  if (!Array.isArray(points) || !points.length) return { area: 0, vertices: 0 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of points) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  const last = points[points.length - 1];
  const closed = points.length > 1 && points[0][0] === last[0] && points[0][1] === last[1];
  return { area: (x1 - x0) * (y1 - y0), vertices: closed ? points.length - 1 : points.length };
}

function ringPoints(points) {
  if (!Array.isArray(points) || points.length < 3) return [];
  const last = points[points.length - 1];
  const closed = points[0][0] === last[0] && points[0][1] === last[1];
  return closed ? points.slice(0, -1) : points;
}

function polygonArea(points) {
  const r = ringPoints(points);
  if (r.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

function polygonPerimeter(points) {
  const r = ringPoints(points);
  if (r.length < 2) return 0;
  let p = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length];
    p += Math.hypot(x2 - x1, y2 - y1);
  }
  return p;
}

function polygonBboxArea(points) {
  const r = ringPoints(points);
  if (r.length < 3) return 0;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of r) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
}

function convexHull(points) {
  const p = ringPoints(points).map(([x, y]) => [x, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length <= 2) return p;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const pt of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], pt) <= 0) lo.pop();
    lo.push(pt);
  }
  for (let i = p.length - 1; i >= 0; i--) {
    const pt = p[i];
    while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], pt) <= 0) hi.pop();
    hi.push(pt);
  }
  lo.pop();
  hi.pop();
  return lo.concat(hi);
}

const VISIT_STUB_RE = /passes through .+ during|\breaches .+ \(|\bmarks this stage of\b|\banchors .+ along\b/i;
const VISIT_CAP_SPAN_RE = /(?<![\p{L}\p{N}])\p{Lu}[\p{L}\p{N}’'-]*(?:(?:\s+(?:of|the|and|in|on|at|to|for|de|da|von|van|le|la|du|&))*\s+\p{Lu}[\p{L}\p{N}’'-]*)*/gu;
const VISIT_NUM_SPAN_RE = /(?<![\p{L}\p{N}])\d+(?:[.,:–—/-]\d+)*(?:st|nd|rd|th)?(?![\p{L}\p{N}])/gi;

function visitNoteSkeleton(note) {
  return normSpace(note)
    .replace(VISIT_CAP_SPAN_RE, "<X>")
    .replace(VISIT_NUM_SPAN_RE, "<N>")
    .replace(/\([^()]*\)/g, "(<X>)")
    .replace(/(?:<X>\s*){2,}/g, "<X> ")
    .trim();
}

function boilerplateVisits(w) {
  // On a timeline a stop may leave the telling to its event. Then there is no note to compare.
  const visits = (w.books || []).flatMap(b => (b.routes || []).flatMap(r => r.visits || [])).filter(v => v.note !== "");
  if (visits.length < 10) {
    return { total: visits.length, flaggedCount: 0, share: 0, flagged: new Set(), topSkeleton: null, topCount: 0 };
  }
  const bySkel = new Map();
  for (const v of visits) {
    const sk = visitNoteSkeleton(v.note);
    let bucket = bySkel.get(sk);
    if (!bucket) bySkel.set(sk, bucket = []);
    bucket.push(v);
  }
  const flagged = new Set();
  let topSkeleton = null;
  let topCount = 0;
  for (const [sk, bucket] of bySkel.entries()) {
    const distinctNotes = new Set(bucket.map(v => normSpace(v.note))).size;
    const distinctPlaces = new Set(bucket.map(v => v.place || "")).size;
    if (bucket.length >= 4 && (distinctNotes >= 2 || distinctPlaces >= 2)) {
      for (const v of bucket) flagged.add(v);
      if (bucket.length > topCount) {
        topCount = bucket.length;
        topSkeleton = sk;
      }
    }
  }
  for (const v of visits) {
    if (VISIT_STUB_RE.test(v.note || "")) flagged.add(v);
  }
  return {
    total: visits.length,
    flaggedCount: flagged.size,
    share: flagged.size / visits.length,
    flagged,
    topSkeleton,
    topCount,
  };
}

function duplicateVisits(w) {
  const items = [];
  const books = w.books || [];
  for (let bi = 0; bi < books.length; bi++) {
    const routes = books[bi]?.routes || [];
    for (let ri = 0; ri < routes.length; ri++) {
      const rKey = `${bi}:${ri}`;
      for (const v of routes[ri]?.visits || []) {
        const note = normSpace(v?.note);
        if (!note) continue;
        items.push({ v, note, rKey, place: normSpace(v?.place) });
      }
    }
  }
  if (items.length < 10) {
    return { total: items.length, dupCount: 0, share: 0, diffStopCount: 0, diffStopShare: 0, topNote: null, topCount: 0 };
  }
  const byNote = new Map();
  for (const item of items) {
    let bucket = byNote.get(item.note);
    if (!bucket) byNote.set(item.note, bucket = []);
    bucket.push(item);
  }
  let dupCount = 0;
  let diffStopCount = 0;
  let topNote = null;
  let topCount = 0;
  for (const [note, bucket] of byNote.entries()) {
    if (bucket.length < 2) continue;
    const distinctRoutes = new Set(bucket.map(x => x.rKey)).size;
    const distinctPlaces = new Set(bucket.map(x => x.place)).size;
    if (distinctRoutes >= 2 || distinctPlaces >= 2) {
      dupCount += bucket.length;
      if (distinctPlaces >= 2) diffStopCount += bucket.length;
      if (bucket.length > topCount) {
        topCount = bucket.length;
        topNote = note;
      }
    }
  }
  return {
    total: items.length,
    dupCount,
    share: dupCount / items.length,
    diffStopCount,
    diffStopShare: diffStopCount / items.length,
    topNote,
    topCount,
  };
}

function duplicateGenealogyNotes(w) {
  const g = w.geography || {};
  if (g.chart !== "genealogy") return { total: 0, matched: 0, share: 0 };
  const nodeNotes = new Set((g.nodes || []).map(n => normSpace(n?.note)).filter(Boolean));
  const visits = (w.books || []).flatMap(b => (b.routes || []).flatMap(r => r.visits || []));
  if (!nodeNotes.size || !visits.length) return { total: visits.length, matched: 0, share: 0 };
  const matched = visits.filter(v => v?.note && nodeNotes.has(normSpace(v.note))).length;
  return { total: visits.length, matched, share: matched / visits.length };
}

function coastPolygonMetrics(pts, index = 0) {
  const r = ringPoints(pts);
  if (r.length < 3) return null;
  const area = polygonArea(r);
  const perimeter = polygonPerimeter(r);
  const hullArea = polygonArea(convexHull(r));
  const Q = perimeter > 0 ? (4 * Math.PI * area) / (perimeter * perimeter) : 0;
  const S = hullArea > 0 ? area / hullArea : 0;
  const N = new Set(r.map(([x, y]) => `${x},${y}`)).size;
  const isEdge = ([x, y]) => x <= 10 || x >= 1390 || y <= 10 || y >= 950;
  const edgeFrac = r.filter(isEdge).length / r.length;
  let edgePerim = 0;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    if (isEdge(a) && isEdge(b)) edgePerim += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  const edgePerimFrac = perimeter > 0 ? edgePerim / perimeter : 0;
  return {
    index,
    area,
    perimeter,
    Q,
    S,
    N,
    edgeFrac,
    edgePerimFrac,
    floating: edgeFrac < 0.05 && edgePerimFrac < 0.05,
  };
}

function floatingBlobCoastStats(w) {
  const g = w.geography || {};
  if ((g.chart || "land") !== "land" || g.survey) return null;
  const large = [];
  const coasts = w.land?.coast || [];
  for (let i = 0; i < coasts.length; i++) {
    const stats = coastPolygonMetrics(coasts[i], i);
    if (stats && stats.area > 30000) large.push(stats);
  }
  if (!large.length) return null;
  const isBlob = s => s.floating && s.Q >= 0.70 && s.S >= 0.93;
  const bySeverity = (a, b) => {
    const aFail = isBlob(a) && a.N >= 100 ? 2 : isBlob(a) ? 1 : 0;
    const bFail = isBlob(b) && b.N >= 100 ? 2 : isBlob(b) ? 1 : 0;
    return bFail - aFail || b.area - a.area;
  };
  large.sort(bySeverity);
  return large[0];
}

function pebbleIslandCoastStats(w) {
  const g = w.geography || {};
  if ((g.chart || "land") !== "land" || g.survey) return { smallCount: 0, pebbleCount: 0, share: 0 };
  let smallCount = 0;
  let pebbleCount = 0;
  const coasts = w.land?.coast || [];
  for (let i = 0; i < coasts.length; i++) {
    const stats = coastPolygonMetrics(coasts[i], i);
    if (!stats || !stats.floating || stats.area > 2000) continue;
    smallCount++;
    if (stats.Q >= 0.72 && stats.S >= 0.93 && stats.N >= 16) pebbleCount++;
  }
  return {
    smallCount,
    pebbleCount,
    share: smallCount ? pebbleCount / smallCount : 0,
  };
}

function rectangularBiomeStats(w) {
  const g = w.geography || {};
  if ((g.chart || "land") !== "land" || g.survey) return { total: 0, rectCount: 0, share: 0 };
  const biomes = [...(w.land?.forests || []), ...(w.land?.deserts || [])];
  if (biomes.length < 2) return { total: biomes.length, rectCount: 0, share: 0 };
  let rectCount = 0;
  for (const pts of biomes) {
    const r = ringPoints(pts);
    if (r.length < 3) continue;
    const area = polygonArea(r);
    const bbox = polygonBboxArea(r);
    const hullArea = polygonArea(convexHull(r));
    const rectFill = bbox > 0 ? area / bbox : 0;
    const S = hullArea > 0 ? area / hullArea : 0;
    if (rectFill >= 0.80 && S >= 0.88) rectCount++;
  }
  return { total: biomes.length, rectCount, share: rectCount / biomes.length };
}

function countZoomedPlaces(w) {
  let n = 0;
  for (const v of Object.values(w.places?.settlements || {})) {
    const mz = Array.isArray(v) ? v[5] : v?.minZoom;
    if (Number.isFinite(mz) && mz > 1) n++;
  }
  for (const v of Object.values(w.places?.details || {})) {
    const mz = Array.isArray(v) ? (v.length >= 3 ? v[2] : 2) : (v?.minZoom ?? 2);
    if (Number.isFinite(mz) && mz > 1) n++;
  }
  return n;
}

function redundantRegionalLandCheck(w, groupWorlds) {
  const g = w.geography || {};
  if ((g.chart || "land") !== "land" || g.survey) return null;
  if (g.epoch || g.scaleJump) return null;
  const lands = (groupWorlds || []).filter(x => (x.geography?.chart || "land") === "land" && !x.geography?.survey);
  if (lands.length < 2) return null;
  const placeTotal = x =>
    Object.keys(x.places?.settlements || {}).length +
    Object.keys(x.places?.details || {}).length +
    Object.keys(x.places?.estimates || {}).length;
  const parent = [...lands].sort((a, b) =>
    placeTotal(b) - placeTotal(a) ||
    Object.keys(b.places?.settlements || {}).length - Object.keys(a.places?.settlements || {}).length ||
    String(a.id || "").localeCompare(String(b.id || "")),
  )[0];
  if (!parent || parent.id === w.id) return null;
  const parentPlaces = new Set([
    ...Object.keys(parent.places?.settlements || {}),
    ...Object.keys(parent.places?.details || {}),
    ...Object.keys(parent.places?.estimates || {}),
  ]);
  const settlements = Object.keys(w.places?.settlements || {});
  if (!settlements.length) return null;
  const overlap = settlements.filter(name => parentPlaces.has(name)).length;
  const share = overlap / settlements.length;
  if (share >= 0.60 && countZoomedPlaces(w) === 0) {
    return `craft: redundant regional land map (${overlap}/${settlements.length} settlements overlap ${parent.id} with 0 minZoom>1 places)`;
  }
  return null;
}

function genealogyOrphans(g) {
  const nodes = g.nodes || [];
  if (nodes.length <= 1) return [];
  const connected = new Set();
  for (const u of g.unions || []) {
    const members = [...(u.partners || []), ...(u.children || [])];
    if (members.length > 1) for (const id of members) connected.add(id);
  }
  for (const e of g.edges || []) {
    if (e.from && e.to && e.from !== e.to) {
      connected.add(e.from);
      connected.add(e.to);
    }
  }
  const byCapsule = new Map();
  for (const n of nodes) {
    if (!n.capsule) continue;
    const list = byCapsule.get(n.capsule) || [];
    list.push(n.id);
    byCapsule.set(n.capsule, list);
  }
  for (const members of byCapsule.values()) {
    if (members.length > 1) for (const id of members) connected.add(id);
  }
  return nodes.filter(n => !connected.has(n.id) && !/deliberately isolated/i.test(n.note || ""));
}

function craftChecks(w) {
  const findings = [];
  const g = w.geography || {};
  const chart = g.chart || "land";

  // 1. Anti-micro-primitive check (elevation): catch genuine tiny-rect stuffing
  // without penalizing crisp architectural masonry, 2-point pen strokes, or synthetic curves.
  if (chart === "elevation" && g.structures?.length) {
    const st = g.structures;
    let micro = 0, microRect4 = 0, rect4 = 0, large = 0;
    for (const s of st) {
      const { area, vertices } = polygonStats(s.points);
      const isPen = s.kind === "pen";
      if (area <= 625) {
        micro++;
        if (vertices === 4 && !isPen) microRect4++;
      }
      if (area >= 2000) large++;
      if (vertices === 4 && !isPen) rect4++;
    }
    const microPct = micro / st.length;
    const microRect4Pct = microRect4 / st.length;
    const rect4Pct = rect4 / st.length;
    if (microRect4Pct > 0.45 || (microRect4Pct > 0.35 && large < 25) || (microPct > 0.50 && large < 15) || (microPct > 0.35 && rect4Pct > 0.60 && large < 20)) {
      findings.push(
        `craft: micro-primitive stuffing (${Math.round(microPct * 100)}% <= 625 sq, ${Math.round(microRect4Pct * 100)}% 4-vertex micro-rects)`,
      );
    }
  }

  // 2. Anti-duplicate-note & anti-fake-preset checks (timelines)
  if (chart === "timeline") {
    const evs = g.events || [];
    const routes = (w.books || []).flatMap(b => b.routes || []);
    if (routes.length >= 2 && evs.length) {
      const evNotes = new Set(evs.map(e => (e.note || "").trim()).filter(Boolean));
      const visits = routes.flatMap(r => r.visits || []);
      const matched = visits.filter(v => v.note && evNotes.has(v.note.trim())).length;
      if (visits.length >= 4 && matched / visits.length > 0.25) {
        findings.push(`craft: duplicate route/timeline notes (${matched}/${visits.length})`);
      }
    }
    const presets = g.dynamic?.presets || [];
    if (evs.length && presets.length) {
      const withWorldT = evs.filter(e => e.worldT !== undefined);
      const anyWorldDiff = withWorldT.some(e => e.worldT !== e.t) || evs.some(e => e.properT !== undefined && e.properT !== e.t);
      const byT = [...evs].sort((a, b) => (a.t ?? 0) - (b.t ?? 0)).map(e => e.id);
      const byRO = [...evs].sort((a, b) => (a.readingOrder ?? a.t ?? 0) - (b.readingOrder ?? b.t ?? 0)).map(e => e.id);
      const readingMatchesT = byT.every((id, i) => byRO[i] === id);
      for (const p of presets) {
        const claimsUnrolled = /\b(unroll\w*|story[- ]?order|diegetic)\b/i.test((p.id || "") + " " + (p.label || "")) ||
          p.projection === "unrolled";
        if (!claimsUnrolled) continue;
        if (!anyWorldDiff && (withWorldT.length > 0 || readingMatchesT)) {
          findings.push(`craft: fake unrolled preset ${p.id} (worldT === t on 100% of events)`);
        }
      }
    }
  }

  // 3. Anti-orphan & anti-duplicate-note checks (genealogy & testimony diagrams)
  if (chart === "genealogy") {
    const orphans = genealogyOrphans(g);
    if (orphans.length) {
      findings.push(`craft: ${orphans.length} orphaned node${orphans.length === 1 ? "" : "s"} (${orphans.slice(0, 3).map(n => n.id).join(", ")})`);
    }
    const dg = duplicateGenealogyNotes(w);
    if (dg.total >= 4 && dg.share > 0.25) {
      findings.push(`craft: duplicate route/genealogy notes (${dg.matched}/${dg.total})`);
    }
  }
  if (chart === "diagram" && g.archetype === "testimony" && g.spec) {
    const sp = g.spec;
    const carriers = sp.carriers || [];
    const actions = sp.actions || [];
    const attributions = sp.attributions || [];
    const carrierProps = new Set(carriers.flatMap(c => [c.contentKey, c.proposition, ...(c.propositions || []), c.propId].filter(Boolean)));
    const actionProps = new Set(actions.flatMap(a => [a.contentKey, a.proposition, ...(a.propositions || []), a.propId].filter(Boolean)));
    const orphanProps = (sp.propositions || []).filter(p =>
      !carrierProps.has(p.id) && !carrierProps.has(p.key) &&
      !actionProps.has(p.id) && !actionProps.has(p.key) &&
      !/deliberately isolated/i.test(p.note || p.summary || ""),
    );
    if (orphanProps.length) {
      findings.push(`craft: ${orphanProps.length} zero-carrier proposition${orphanProps.length === 1 ? "" : "s"} (${orphanProps.map(p => p.id).join(", ")})`);
    }
    const activeWitnesses = new Set([
      ...actions.flatMap(a => [a.actor, a.witness, a.from, a.to, a.agent, a.recipient, ...(a.actors || [])].filter(Boolean)),
      ...attributions.flatMap(a => [a.witness, a.actor, a.agent, a.witnessId].filter(Boolean)),
    ]);
    const orphanWitnesses = (sp.witnesses || []).filter(wt =>
      !activeWitnesses.has(wt.id) && !activeWitnesses.has(wt.name) && !/deliberately isolated/i.test(wt.note || ""),
    );
    if (orphanWitnesses.length) {
      findings.push(`craft: ${orphanWitnesses.length} disconnected witness${orphanWitnesses.length === 1 ? "" : "es"} (${orphanWitnesses.map(wt => wt.id).join(", ")})`);
    }
  }

  // 4. Anti-templated & anti-duplicate visit notes (all charts)
  const bp = boilerplateVisits(w);
  if (bp.total >= 10 && bp.share >= 0.40) {
    findings.push(`craft: templated visit notes (${bp.flaggedCount}/${bp.total}, ${Math.round(bp.share * 100)}%)`);
  }
  const dv = duplicateVisits(w);
  if (dv.total >= 10 && dv.share >= 0.40) {
    findings.push(`craft: duplicate visit notes across routes/stops (${dv.dupCount}/${dv.total}, ${Math.round(dv.share * 100)}%)`);
  }

  // 5. Anti-blob coastline, anti-pebble-island, & anti-rectangular biome checks (non-survey land)
  if (chart === "land" && !g.survey) {
    const blob = floatingBlobCoastStats(w);
    if (blob && blob.floating && blob.Q >= 0.70 && blob.S >= 0.93 && blob.N >= 100) {
      findings.push(
        `craft: over-subdivided blob coastline (Q=${blob.Q.toFixed(2)}, S=${blob.S.toFixed(2)}, N=${blob.N})`,
      );
    }
    const peb = pebbleIslandCoastStats(w);
    if (peb.pebbleCount >= 12 && peb.share >= 0.40) {
      findings.push(
        `craft: pebble-island oval clusters (${peb.pebbleCount}/${peb.smallCount}, ${Math.round(peb.share * 100)}%)`,
      );
    }
    const biome = rectangularBiomeStats(w);
    if (biome.total >= 2 && biome.share >= 0.90) {
      findings.push(
        `craft: rectangular biome patches (${biome.rectCount}/${biome.total}, ${Math.round(biome.share * 100)}%)`,
      );
    }
  }

  return findings;
}

function scopeCoverage(w, m, group) {
  const failed = [];
  const g = w.geography || {};
  // A volume-wide title may have a much narrower reading than the count implies.
  if (w.id === "war-and-peace-roads") {
    const visits = w.books.flatMap(b => b.routes.flatMap(r => r.visits || []));
    const books = new Set(visits.flatMap(v => [...v.locator.matchAll(/\bBook (\d+),/gi)].map(match => +match[1])));
    const absent = Array.from({ length: 15 }, (_, i) => i + 1).filter(n => !books.has(n));
    if (absent.length) failed.push("scope: no located visits for book " + absent.join(", "));
  }
  const isSorcerersCorrespondence = group === "sorcerers-house" && g.chart === "diagram" && g.archetype === "board";
  if (isSorcerersCorrespondence) {
    const texts = (g.spec || []).flatMap(mk => [mk.locator, mk.label, mk.title, mk.name, mk.text, mk.note].filter(Boolean));
    const letters = distinct(texts.flatMap(s => [...String(s).matchAll(/\bLetter\s+(\d+)\b/gi)].map(match => +match[1]))
      .filter(n => n >= 1 && n <= 44));
    if (letters.length < 44) failed.push("letter coverage: only " + letters.length + " of 44");
    if (!texts.some(s => /\bcompiler[’']?s?\s+note\b/i.test(String(s)))) {
      failed.push("letter coverage: missing Compiler’s Note");
    }
  }
  return failed;
}

function directoryBytes(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += directoryBytes(full);
    else if (entry.isFile() && entry.name.endsWith(".json")) total += fs.statSync(full).size;
  }
  return total;
}
function measureAll(worlds, data) {
  return worlds.map(w => measure(w, directoryBytes(path.join(data, w.id))));
}
// A new map must have no fault before it is registered.
function checkNewMap(spec) {
  const [w] = compile({ spec, reliefTier: "none" }).worlds;
  const row = measure(w, directoryBytes(path.dirname(spec)));
  const { deficits } = classify(row, "new", null, { failed: [...craftChecks(w), ...unlocated(w)] });
  if (deficits.length) throw Error("Depth check failed for " + w.id + " — " + deficits.join(", "));
}
// Freeze the original IDs and the file sizes observed in the cold audit.
// The two snapshots differ: some original directories were edited on main.
function reference(spec, cohort) {
  const root = path.dirname(cohort);
  const ids = new Set(fs.readdirSync(root).filter(id => fs.existsSync(path.join(root, id, "map.json"))));
  const { worlds } = compile({ reliefTier: "none", spec });
  const sheets = measureAll(worlds.filter(w => ids.has(w.id)), path.dirname(spec))
    .map(({ sheet, chart, metrics }) => ({ sheet, chart, metrics }));
  if (ids.size !== 288 || sheets.length !== ids.size) throw Error("Expected the 288 original sheets");
  return { revision: original, measuredAt: "e7d32d1c82a5c706284426cb67a9fdc733ef08c3", sheets };
}
function owners(works, data) {
  const groups = new Map(works.entries.map(w => [w.id, w.group]));
  const titles = new Map(read(path.join(data, "taxonomy.json")).collections.map(c => [c.title, c.id]));
  const known = new Set(groups.values());
  return { groups, owner: w => {
    const group = w.companion || titles.get(w.title);
    if (!known.has(group)) throw Error("No research group for " + w.id);
    return group;
  } };
}
function plateFindings(data, groups) {
  const plates = [];
  const dir = path.join(data, "plates");
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort()) {
    for (const [work, plate] of Object.entries(read(path.join(dir, file)))) {
      const weak = distinct((plate.sources || []).flatMap(([label, url]) => [...weakLinks(label), ...weakLinks(url)])).sort();
      if (!weak.length) continue;
      if (!groups.has(work)) throw Error("Unowned plate " + work);
      plates.push({ group: groups.get(work), file: "data/plates/" + file, work, weak, priority: "P2",
        deficits: citationFailures(weak) });
    }
  }
  return plates;
}
function citationFailures(weak) {
  return distinct(weak.map(weakDomain)).sort().map(domain => "weak_citation: " + domain);
}
function summary(rows) {
  const count = priority => rows.filter(r => r.status !== "pass" && r.priority === priority).length;
  return { sheets: rows.length, pass: rows.filter(r => r.status === "pass").length,
    P0: count("P0"), P1: count("P1"), P2: count("P2") };
}
function report(rows) {
  return Object.fromEntries(Object.entries(Object.groupBy(rows, r => r.chart)).map(([name, items]) =>
    [name, { sheets: items.length, ...medians(items) }]));
}

// A chapter can contain dozens of scenes. Keep known gaps open even when
// those scenes are enough to satisfy the numeric checks.
function coverage(text, ids) {
  const table = text.split("## Open narrative coverage")[1]?.split(/\n## /)[0];
  if (!table) throw Error("Missing open narrative coverage section");
  const gaps = new Map();
  for (const row of table.split("\n").filter(line => line.startsWith("|")).slice(2)) {
    const cells = row.split("|").map(s => s.trim());
    if (cells.length !== 4 || !cells[2]) throw Error("Invalid coverage row " + row);
    for (const key of cells[1].split(/,\s*/)) {
      const id = /^`([a-z0-9-]+)`$/.exec(key)?.[1];
      if (!ids.has(id) || gaps.has(id)) throw Error("Unknown or repeated coverage entry " + key);
      gaps.set(id, cells[2]);
    }
  }
  return gaps;
}

// How full a sheet is says nothing about how good it is, and a number to reach only
// teaches authors to pad. So counts and bytes are told and never fail a sheet. What
// fails it is a fault a reader meets: a note said twice, a fact with no place in the
// book, a person tied to no one, a part of the book left out, a source not worth citing.
const isCount = line => / < \d/.test(line);

// Facts that say something and do not say where the book says it.
function unlocated(w) {
  const g = w.geography, says = /\b(?:ch(?:ap(?:ter)?)?s?|pp?|bk|vol|no|sect?)\.\s*[\divxlc]|\b(?:book|chapter|part|act|scene|canto|letters?|prologue|epilogue|preface|appendix)\b/i;
  const kinds = { visit: w.books.flatMap(b => b.routes.flatMap(r => r.visits || [])), event: g.events, span: g.spans, link: g.links, person: g.nodes, tie: [...(g.edges || []), ...(g.unions || [])], mark: Array.isArray(g.spec) ? g.spec : [] };
  return Object.entries(kinds).flatMap(([kind, rows]) => {
    const lost = (rows || []).filter(r => r?.note && !r.locator && !r.refs?.length && !says.test(r.note));
    return lost.length ? [`locator: ${lost.length} ${kind}${lost.length === 1 ? " has" : "s have"} a note and no locator, such as ${JSON.stringify((lost[0].name || lost[0].label || lost[0].id || lost[0].note).slice(0, 50))}`] : [];
  });
}

// origin and limits place a sheet among the 288 first ones. They do not judge it.
function classify(row, origin, limits, { failed, depthScore }) {
  const { metrics: m, weak } = row;
  const band = !limits ? undefined : m.dirBytes < limits.p10 ? "belowP10" : m.dirBytes < limits.p25 ? "belowP25" : "atOrAboveP25";
  const faults = failed.filter(line => !isCount(line)), warnings = failed.filter(isCount), copied = faults.some(line => /^craft: (?:duplicate|templated)/.test(line));
  const deficits = [...faults, ...citationFailures(weak)];
  return { status: deficits.length ? "fail" : "pass", priority: copied ? "P0" : faults.length ? "P1" : "P2", depthScore, band, deficits, warnings };
}

// The works and sheets of one group, without compiling the library.
const worksIn = data => ({ entries: read(path.join(data, "works/index.json")).subjects.flatMap(s => read(path.join(data, "works", s.file))) });
function groupOf(name, data) {
  const works = worksIn(data);
  const { owner } = owners(works, data), all = discoverMaps(path.join(data, "collection.json")).map(ref => ({ id: path.dirname(ref), ...read(path.join(data, ref)) }));
  const ids = all.filter(m => owner(m) === name).map(m => m.id);
  if (!ids.length) throw Error("No sheet belongs to the group " + name);
  return { works, ids, all: all.map(m => m.id) };
}

function audit(model, data = path.dirname(defaultSpec), baseline = read(referenceFile), known = model.worlds.map(w => w.id)) {
  const { worlds, works } = model;
  const { groups, owner } = owners(works, data);
  const byGroup = Object.groupBy(worlds, owner);
  const access = path.resolve(data, "../research/volume-review/reading-access.md");
  // A data-only historical export does not have the later reading notes.
  const gaps = data === path.dirname(defaultSpec) || fs.existsSync(access) ?
    coverage(fs.readFileSync(access, "utf8"), new Set(known)) : new Map();
  const orig = new Set(baseline.sheets.map(r => r.sheet));
  if (orig.size !== 288 || baseline.revision !== original) throw Error("Invalid reference population");
  const thresholdsByFamily = thresholds(baseline.sheets);
  const sheets = measureAll(worlds, data).map((row, i) => {
    const { sheet, chart, archetype, metrics: m } = row;
    const w = worlds[i], group = owner(w);
    const origin = orig.has(sheet) ? "orig" : "new";
    const required = floors(archetype, m), result = evaluate(m, required);
    const { failed } = result;
    failed.push(...integrity(w, m, required));
    failed.push(...craftChecks(w));
    if (w.geography.standard === 3) failed.push(...unlocated(w));
    const redundant = redundantRegionalLandCheck(w, byGroup[group]);
    if (redundant) failed.push(redundant);
    if (gaps.has(sheet)) failed.push("reading access: " + gaps.get(sheet));
    failed.push(...scopeCoverage(w, m, group));
    const { status, priority, ...details } = classify(row, origin, thresholdsByFamily[chart], result);
    return { ...row, group, origin, status, priority, required, ...details };
  });
  const plates = plateFindings(data, groups);
  return { reference: baseline.revision, measuredAt: baseline.measuredAt, thresholds: thresholdsByFamily, counts: summary(sheets),
    medians: { original: report(baseline.sheets), current: report(sheets) }, sheets, plates };
}

function format(result) {
  // Keep each sheet on one line so a group patch has a small, reviewable diff.
  const list = rows => rows.map(row => "    " + JSON.stringify(row)).join(",\n");
  const { sheets, plates, ...rest } = result;
  return JSON.stringify(rest, null, 2).slice(0, -2) + ',\n  "sheets": [\n' + list(sheets) +
    '\n  ]' + (plates ? ',\n  "plates": [\n' + list(plates) + '\n  ]' : "") + '\n}\n';
}

// One line for each sheet with something to say, faults first.
function lines(rows) {
  const out = rows.filter(r => r.status !== "pass").map(r => `  FIX  ${r.sheet || r.file + " " + r.work}: ${r.deficits.join("; ")}`);
  return out.concat(rows.filter(r => r.warnings?.length).map(r => `  LOOK ${r.sheet} holds less than its form usually does: ${r.warnings.join("; ")}`));
}

function main() {
  const { values } = parseArgs({ options: { write: { type: "string" }, reference: { type: "string" }, group: { type: "string" },
    spec: { type: "string", default: defaultSpec }, check: { type: "boolean" } } });
  if (values.reference) return fs.writeFileSync(referenceFile, format(reference(path.resolve(values.spec), path.resolve(values.reference))));
  if (values.group && (values.write || values.check)) throw Error("--group reads one group and cannot be used with --write or --check");
  const spec = path.resolve(values.spec), data = path.dirname(spec), one = values.group ? groupOf(values.group, data) : null;
  const model = compile({ spec, reliefTier: "none", ...(one ? { ids: one.ids } : {}) });
  const result = audit(one ? { ...model, works: one.works } : model, data, undefined, one?.all);
  const { sheets } = result, plates = result.plates.filter(p => !one || p.group === values.group);
  if (!sheets.length) throw Error("There is no sheet to check");
  const { pass, P0, P1, P2 } = summary(sheets);
  if (values.group || !values.write && !values.check) for (const line of lines([...sheets, ...plates])) console.log(line);
  console.log(sheets.length, "sheets,", pass, "pass,", sheets.length - pass, "failing,", { P0, P1, P2 }, sheets.filter(r => r.warnings.length).length, "below the usual counts,", plates.length, "flagged plates");
  if (values.write) fs.writeFileSync(values.write, format(result));
  if (values.check && format(result) !== fs.readFileSync(manifestFile, "utf8"))
    throw Error("Stale depth audit. Review the changes and run node tools/depth.js --write research/depth-audit.json");
  if (!values.write && !values.check && (pass !== sheets.length || plates.length)) process.exitCode = 1;
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { audit, boilerplateVisits, checkNewMap, classify, countZoomedPlaces, coverage, craftChecks, directoryBytes, duplicateGenealogyNotes, duplicateVisits, evaluate, floatingBlobCoastStats, floors, genealogyComponents, genealogyOrphans, groupOf, integrity, pebbleIslandCoastStats, rectangularBiomeStats, redundantRegionalLandCheck, scopeCoverage, trackBSources, unionLinkCount, unlocated, visitNoteSkeleton, worksIn, measure, medians, report, summary, format, thresholds, pct, family };
