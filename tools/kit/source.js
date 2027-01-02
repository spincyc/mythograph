// Canonical loader and non-visual guard for Mythograph's sources/<group>/ layer.
// Pure visual renderers (tools/generators/<group>/*.js) read semantic facts only
// through this module; visual layout, coordinates, SVG paths, and styling stay
// strictly inside renderers.
const fs = require("node:fs");
const path = require("node:path");

const REPO_ROOT = path.resolve(__dirname, "../..");
const SOURCES_DIR = path.join(REPO_ROOT, "sources");

const DOMAIN_FILES = Object.freeze([
  "manifest.json",
  "citations.json",
  "entities.json",
  "geography.json",
  "itineraries.json",
  "scenes.json",
  "chronology.json",
  "structures.json",
]);

const FORBIDDEN_VISUAL_KEY_CATEGORIES = Object.freeze({
  coordinates_and_geometry: Object.freeze([
    "at", "box", "x", "y", "x0", "x1", "y0", "y1",
    "xLeft", "xRight", "yTop", "yBottom",
    "w", "h", "width", "height", "left", "right", "top", "bottom",
    "r", "radius", "via", "points", "offset", "angle", "anchors",
  ]),
  svg_paths_and_curves: Object.freeze([
    "d", "path", "curve", "bend", "viewBox", "svg",
  ]),
  cartographic_and_elevation_layers: Object.freeze([
    "coast", "lakes", "forests", "deserts", "marshes",
    "rivers", "ridges", "hills", "roads", "blocks",
    "structures", "lines", "clouds", "vessels", "objects",
    "strata", "ships", "horizon", "scale",
  ]),
  plate_chrome_and_framing: Object.freeze([
    "vignettes", "panels", "bands", "cartouche", "compass",
    "preview", "layout", "styles", "axis", "axisId",
    "ticks", "secondaryTicks", "levels", "allLevels",
    "busY", "cell", "gap", "flip",
  ]),
  color_ink_and_typography: Object.freeze([
    "color", "tint", "fill", "stroke", "weight", "dash",
    "solid", "dotted", "hatch", "size", "font", "fontSize",
    "fontFamily", "opacity", "alpha", "fillOpacity",
    "strokeWidth", "strokeDasharray", "shape", "badge",
    "mark", "arrow", "align",
  ]),
  zoom_theme_and_projection: Object.freeze([
    "minZoom", "symbolScale", "preferDark", "night", "survey",
    "polar", "side", "bridge", "crossRow", "pinLabel", "labelAt",
    "channel", "shortLabel", "orderSegment", "segment", "breakGap",
    "topChannelHeight", "bottomChannelHeight", "logKnee",
    "breakAfter", "onFocus",
  ]),
});

const FORBIDDEN_VISUAL_KEYS = new Set(
  Object.values(FORBIDDEN_VISUAL_KEY_CATEGORIES).flat(),
);

const REAL_GEO_ALLOWED_KEYS = new Set([
  "lat", "lon", "basis", "precision", "note", "locator", "refs",
]);

// Matches inline SVG path command strings such as "M 10 20 L 30 40 Z" or "M0,0C10,20 30,40 50,60".
const SVG_PATH_STRING_RE = /^\s*[Mm]\s*-?\d+(?:\.\d+)?[\s,]+-?\d+(?:\.\d+)?(?:\s*[MLHVQCSATZmlhvqcsatz](?:\s*-?\d+(?:\.\d+)?(?:[\s,]+-?\d+(?:\.\d+)?)*)?)+$/;
const SVG_TAG_RE = /<(?:svg|path|polygon|polyline|circle|rect|ellipse|g)\b/i;
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const CSS_FUNC_COLOR_RE = /^(?:rgba?|hsla?)\(\s*\d/i;

// ext is the one open object, so its values are read more closely than those of named fields:
// a position, a list of points, or a colour by name or function is drawing, not fact.
const POSITION_RE = /^\s*[[(]?\s*-?\d+(?:\.\d+)?(?:px|%)?(?:\s*[,;\s]\s*-?\d+(?:\.\d+)?(?:px|%)?)+\s*[\])]?\s*$/;
const CSS_COLOR_RE = /^(?:(?:rgb|hsl)a?|hwb|lab|lch|oklab|oklch|color|color-mix|var|url)\(/i;
const CSS_COLOR_NAMES = new Set(("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan "
  + "darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue "
  + "firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen "
  + "magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid "
  + "palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen currentcolor transparent").split(" "));

function readJSON(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (err) {
    throw new Error(`Cannot read source JSON ${file}: ${err.message}`);
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${file}: ${err.message}`);
  }
}

function validateRealGeo(value, loc, fileLabel, out) {
  if (value === null || value === undefined) return;
  if (typeof value !== "object" || Array.isArray(value)) {
    out.push(`${fileLabel}: ${loc} must be an object { lat, lon } for real Earth coordinates`);
    return;
  }
  if (typeof value.lat !== "number" || !Number.isFinite(value.lat) || value.lat < -90 || value.lat > 90) {
    out.push(`${fileLabel}: ${loc}.lat must be a finite Earth latitude in [-90, 90]`);
  }
  if (typeof value.lon !== "number" || !Number.isFinite(value.lon) || value.lon < -180 || value.lon > 180) {
    out.push(`${fileLabel}: ${loc}.lon must be a finite Earth longitude in [-180, 180]`);
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_VISUAL_KEYS.has(key)) {
      out.push(`${fileLabel}: ${loc}.${key} uses forbidden visual key "${key}"`);
    } else if (!REAL_GEO_ALLOWED_KEYS.has(key)) {
      out.push(`${fileLabel}: ${loc}.${key} is not an allowed real_geo field (allowed: ${[...REAL_GEO_ALLOWED_KEYS].join(", ")})`);
    }
  }
}

/**
 * Recursively scans a parsed JSON tree and returns all non-visual violations.
 * Never throws; returns [] when clean.
 */
function findVisualViolations(value, fileLabel = "<source>") {
  const out = [];
  const visit = (node, loc, parentKey, open) => {
    if (node === null || node === undefined) return;
    if (typeof node === "string") {
      if (open && POSITION_RE.test(node)) out.push(`${fileLabel}: ${loc} contains a position (${JSON.stringify(node.slice(0, 48))})`);
      if (open && (CSS_COLOR_RE.test(node.trim()) || CSS_COLOR_NAMES.has(node.trim().toLowerCase()))) {
        out.push(`${fileLabel}: ${loc} contains a colour (${JSON.stringify(node.slice(0, 48))})`);
      }
      if (SVG_PATH_STRING_RE.test(node)) {
        out.push(`${fileLabel}: ${loc} contains an inline SVG path string (${JSON.stringify(node.slice(0, 48))})`);
      }
      if (SVG_TAG_RE.test(node)) {
        out.push(`${fileLabel}: ${loc} contains inline SVG markup`);
      }
      if (parentKey !== "hash" && parentKey !== "target_hash" && HEX_COLOR_RE.test(node)) {
        out.push(`${fileLabel}: ${loc} contains a literal hex color value (${JSON.stringify(node)})`);
      }
      if (CSS_FUNC_COLOR_RE.test(node)) {
        out.push(`${fileLabel}: ${loc} contains a literal CSS color value (${JSON.stringify(node)})`);
      }
      return;
    }
    if (Array.isArray(node)) {
      if (open && node.length > 1 && node.every((n) => typeof n === "number")) out.push(`${fileLabel}: ${loc} contains a list of numbers, which reads as a position`);
      for (let i = 0; i < node.length; i++) {
        visit(node[i], `${loc}[${i}]`, parentKey, open);
      }
      return;
    }
    if (typeof node === "object") {
      const words = /^\$\.wording\.\w+$/.test(loc); // here a key only names a text, so it may be called "night"
      for (const [key, val] of Object.entries(node)) {
        const nextLoc = loc ? `${loc}.${key}` : key;
        // The base names its unit or explains what the ruler means in words.
        const measure = nextLoc === "$.plate.base.scale" && typeof val === "string" && /\p{L}/u.test(val);
        if (FORBIDDEN_VISUAL_KEYS.has(key) && !measure && !(words && typeof val === "string")) {
          out.push(`${fileLabel}: ${nextLoc} uses forbidden visual key "${key}"`);
        }
        if (key === "real_geo") {
          validateRealGeo(val, nextLoc, fileLabel, out);
          // Still inspect allowed metadata strings inside real_geo (e.g. note/basis) for SVG/color leaks.
          if (val && typeof val === "object" && !Array.isArray(val)) {
            for (const [rk, rv] of Object.entries(val)) {
              if (rk !== "lat" && rk !== "lon") visit(rv, `${nextLoc}.${rk}`, rk);
            }
          }
          continue;
        }
        visit(val, nextLoc, key, open || key === "ext" || measure);
      }
    }
  };
  visit(value, "$", null, false);
  return out;
}

/**
 * Fail-closed recursive guard rejecting every forbidden visual key, inline SVG
 * path string, inline SVG markup, CSS color literal, and non-Earth real_geo.
 */
function validateNonVisualTree(value, fileLabel = "<source>") {
  const violations = findVisualViolations(value, fileLabel);
  if (violations.length) {
    throw new Error(
      `Non-visual source violation in ${fileLabel} (${violations.length}):\n  - ${violations.join("\n  - ")}`,
    );
  }
  return value;
}

function getSourcesRoot(options = {}) {
  // The variable lets a generator run against a copy, as check-sources.js and its tests do.
  return path.resolve(options.sourcesDir || process.env.MYTHOGRAPH_SOURCES || SOURCES_DIR);
}

function loadRegistry(options = {}) {
  const root = getSourcesRoot(options);
  const file = options.registryPath ? path.resolve(options.registryPath) : path.join(root, "registry.json");
  const reg = readJSON(file);
  if (!reg || typeof reg !== "object" || Array.isArray(reg)) {
    throw new Error(`Registry ${file} must be a JSON object`);
  }
  if (reg.version !== 1) {
    throw new Error(`Registry ${file} must have version: 1`);
  }
  if (!reg.groups || typeof reg.groups !== "object" || Array.isArray(reg.groups)) {
    throw new Error(`Registry ${file} must define a "groups" object`);
  }
  return reg;
}

function indexById(list) {
  return new Map((list || []).map((item) => [item.id, item]));
}

function sheetIdOf(entry) {
  return (typeof entry === "string" ? entry : entry?.sheet_id) || null;
}

// Every list of records in a group, by file. byId has one index for each.
const RECORDS = Object.freeze({
  entities: ["eras", "houses", "entities", "unions", "relationships"],
  geography: ["theaters", "places", "connections", "bearings", "regions", "named_features", "named_roads"],
  itineraries: ["itineraries"],
  scenes: ["scenes"],
  chronology: ["calendar_seams", "eras", "tracks", "spans", "events", "frame_interruptions", "links"],
  structures: ["custody_chains", "epistemic_threads", "hypotheses", "systems_and_motifs", "lenses", "items", "links"],
});

// Lists that share a name in two files get their own index name.
const INDEX_NAMES = { "entities.eras": "reading_eras", "chronology.links": "event_links", "structures.links": "item_links" };

/**
 * Names records answer to. Two records may share a name only when shared_names
 * says so, and then a lookup by that name throws: use the id.
 */
function nameIndex(records, shared, label) {
  const found = new Map();
  for (const record of records || []) {
    for (const name of new Set([record.name, ...(record.aliases || [])])) {
      if (!found.has(name)) found.set(name, []);
      found.get(name).push(record);
    }
  }
  const declared = new Map((shared || []).map((s) => [s.name, [...s.ids].sort().join()]));
  for (const [name, owners] of found) {
    const ids = owners.map((o) => o.id).sort().join();
    if (owners.length > 1 && declared.get(name) !== ids) {
      throw new Error(`${label}: ${JSON.stringify(name)} names ${owners.map((o) => o.id).join(" and ")}; rename one or list it in shared_names`);
    }
  }
  return {
    has: (name) => found.get(name)?.length === 1,
    get: (name) => {
      const owners = found.get(name) || [];
      if (owners.length > 1) throw new Error(`${label}: ${JSON.stringify(name)} is shared by ${owners.map((o) => o.id).join(", ")}; use an id`);
      return owners[0];
    },
  };
}

// The renderers print names, so the ids are resolved once, here, in memory.
function resolveNames(g) {
  const need = (kind, id, where) => g.byId[kind].get(id)
    || (() => { throw new Error(`sources/${g.group}: ${where} points to unknown ${kind} "${id}"`); })();
  for (const c of g.geography.connections || []) {
    c.from = need("places", c.from_id, c.id).name;
    c.to = need("places", c.to_id, c.id).name;
  }
  for (const it of g.itineraries.itineraries || []) {
    need("volumes", it.work_id, it.id);
    for (const v of it.visits) v.place = need("places", v.place_id, v.id).name;
  }
  // The place where a scene mainly happens comes first, so whoever takes one place takes that one.
  for (const s of g.scenes.scenes || []) {
    if (!s.place_ids?.length) continue;
    if (!s.place_id) s.place_id = s.place_ids[0];
    s.place_ids = [s.place_id, ...s.place_ids.filter((id) => id !== s.place_id)];
  }
  for (const e of g.chronology.events || []) {
    // What a scene already says is not said again in its event.
    const scene = e.scene_id && need("scenes", e.scene_id, e.id);
    if (scene) for (const key of ["place_id", "place_ids", "no_place"]) if (!(key in e) && key in scene) e[key] = scene[key];
  }
  const works = (record) => { if (record.work_ids) record.books = record.work_ids.map((id) => need("volumes", id, record.id).title); };
  [g.chronology.events, g.chronology.spans, g.chronology.links, g.structures.items, g.structures.links, g.structures.systems_and_motifs]
    .forEach((records) => (records || []).forEach(works));
}

function loadSourceGroup(group, options = {}) {
  if (typeof group !== "string" || !/^[a-z][a-z0-9-]*$/.test(group)) {
    throw new Error(`Invalid source group ID: ${JSON.stringify(group)}`);
  }
  const dir = path.join(getSourcesRoot(options), group);
  if (!fs.existsSync(dir)) {
    throw new Error(`Source group directory does not exist: ${dir}`);
  }
  const read = (rel) => validateNonVisualTree(readJSON(path.join(dir, rel)), path.posix.join("sources", group, rel));

  const g = { group, dir };
  for (const filename of DOMAIN_FILES) g[filename.slice(0, -5)] = read(filename);
  if (g.manifest.version !== 2) {
    throw new Error(`sources/${group} is version ${g.manifest.version} of the format; run tools/migrate-sources.js`);
  }
  g.research = fs.existsSync(path.join(dir, "research.json")) ? read("research.json") : null;
  g.sheets = Object.create(null);
  for (const entry of g.manifest.sheets || []) {
    const id = sheetIdOf(entry);
    if (!id) throw new Error(`sources/${group}/manifest.json contains a sheet entry without sheet_id`);
    g.sheets[id] = read(entry.file || path.posix.join("sheets", `${id}.json`));
  }

  g.byId = { volumes: new Map(g.manifest.volumes.map((v) => [v.work_id, v])) };
  for (const [file, kinds] of Object.entries(RECORDS)) {
    for (const kind of kinds) g.byId[INDEX_NAMES[`${file}.${kind}`] || kind] = indexById(g[file][kind]);
  }
  // Which unit a citation stands for: { work_id, unit, label, order } with the reading order of its volume.
  g.unitOf = new Map();
  for (const v of g.manifest.volumes) {
    v.units.forEach((u, i) => g.unitOf.set(u.cite_id, { ...u, work_id: v.work_id, position: v.order * 1000 + i }));
  }
  g.placeByName = nameIndex(g.geography.places, g.geography.shared_names, `sources/${group}/geography.json`);
  g.entityByName = nameIndex(g.entities.entities, g.entities.shared_names, `sources/${group}/entities.json`);
  resolveNames(g);
  return g;
}

/** Where a generator writes: --out <dir>, or the first argument, or data/. */
function outBase(argv = process.argv.slice(2)) {
  const at = argv.indexOf("--out");
  const dir = at >= 0 ? argv[at + 1] : argv[0]?.startsWith("-") ? undefined : argv[0];
  if (at >= 0 && !dir) throw new Error("--out needs a directory");
  return dir && path.resolve(dir);
}

const listed = (ids, id) => Boolean(ids && ids.includes(id));

/** settlement, estimate, detail or title: how one sheet draws a place. */
function placeTier(sheet, placeId) {
  return ["title", "settlement", "estimate", "detail"].find((tier) => listed(sheet.scope[`${tier}_place_ids`], placeId));
}

/** The traveller or travellers as entity_id prints them: one id, or a list for a pair. */
function entityTag(ids) {
  return ids.length === 1 ? ids[0] : [...ids];
}

/**
 * The journeys one sheet draws, by book. A journey belongs to a volume, not to a
 * sheet; a sheet names the ones it wants and keeps the visits inside its theatres.
 */
function sheetBooks(g, sheetId) {
  const sheet = g.sheets[sheetId];
  const theaters = new Set(sheet.scope.theater_ids);
  const here = (v) => theaters.has(v.theater_id || g.byId.places.get(v.place_id).theater_id);
  return (sheet.books || []).map((book) => ({
    title: g.byId.volumes.get(book.work_id).title,
    ...book,
    routes: (book.routes || []).map(({ itinerary_id: id, ...own }) => {
      const journey = g.byId.itineraries.get(id);
      if (!journey) throw new Error(`${sheetId}: unknown itinerary "${id}"`);
      return { ...journey, ...own, key: id.split("/")[1], entity_id: entityTag(journey.traveler_ids), visits: journey.visits.filter(here) };
    }),
  }));
}

/** Names of the drawn routes that alone took a leg, for a passage's names. Empty means everyone. */
function legNames(books, connection) {
  const routes = books.flatMap((book) => book.routes);
  const walks = (route, id) => route.traveler_ids.includes(id);
  return [...new Set((connection.traveler_ids || []).map((id) =>
    (routes.find((r) => r.traveler_ids.length === 1 && walks(r, id)) || routes.find((r) => walks(r, id)))?.name))].filter(Boolean);
}

/** The short texts of one sheet by key, from wording.captions, and road names by id. A wrong key throws. */
function sheetWords(g, sheetId) {
  const captions = g.sheets[sheetId].wording?.captions || {};
  return {
    say: (key) => captions[key] ?? (() => { throw new Error(`${sheetId}: wording.captions has no "${key}"`); })(),
    road: (id) => (g.byId.named_roads.get(id) || (() => { throw new Error(`${sheetId}: unknown road "${id}"`); })()).name,
  };
}

/** The reading tours of one sheet, each stop with the name it shows as place. */
function sheetTours(g, sheetId, workId) {
  const name = (stop) => stop.heading
    || (stop.event_id && g.byId.events.get(stop.event_id)?.name)
    || (stop.item_id && g.byId.items.get(stop.item_id)?.name)
    || g.byId.entities.get(stop.entity_id)?.name;
  return (g.sheets[sheetId].tours || [])
    .filter((tour) => !workId || tour.work_id === workId)
    .map((tour) => ({ ...tour, stops: tour.stops.map((stop) => ({ ...stop, place: name(stop) })) }));
}

/** On stage, and not only told about. */
const isPresent = (person) => (person.role || "present") === "present";

/** Who a timeline shows at an event or span, by the keys its actor list uses in addresses. */
function eventActors(g, sheetId, event) {
  const keys = new Map((g.sheets[sheetId].actors || []).map((a) => [a.entity_id, a.id]));
  const ids = event.entity_ids || (event.people || []).filter(isPresent).map((p) => p.entity_id);
  return ids.map((id) => keys.get(id)).filter(Boolean);
}

/** Units cited by at least one fact, by volume. Computed, so it cannot go stale. */
function unitCoverage(g) {
  const cited = new Map();
  const visit = (node, place) => {
    if (Array.isArray(node)) node.forEach((n) => visit(n, place));
    else if (node && typeof node === "object") {
      for (const [key, value] of Object.entries(node)) {
        if (key !== "refs") visit(value, place);
        else for (const ref of value) cited.set(ref, (cited.get(ref) || new Set()).add(place));
      }
    }
  };
  for (const file of Object.keys(RECORDS)) visit(g[file], file);
  return g.manifest.volumes.map((v) => ({
    work_id: v.work_id,
    units: v.units.map((u) => ({ unit: u.unit, label: u.label, cited_in: [...(cited.get(u.cite_id) || [])] })),
  }));
}

/**
 * The part of a group that rests on some of its volumes, for work on one book of a long series.
 * When canonicalOnly is true, strips speculative/interpretive layers (epistemic_threads, hypotheses)
 * and non-canonical certainty records (inferred, disputed, false-belief) — including nested claims
 * inside entities, itineraries, custody chains, and events — while closing contextual ID references
 * and pruning dangling edges so every ID in the returned slice resolves cleanly.
 */
function sliceSource(g, { work_ids: workIds = null, canonicalOnly = false } = {}) {
  const keep = workIds ? new Set(workIds) : null;
  if (keep) for (const id of keep) if (!g.byId.volumes.has(id)) throw new Error(`sliceSource: unknown work_id "${id}"`);

  const isCanon = (r) => !canonicalOnly || !r?.certainty || r.certainty === "canonical";
  const holdsWork = (r) => {
    if (!keep) return true;
    const own = [...(r.work_ids || []), ...(r.work_id ? [r.work_id] : [])];
    const works = own.length ? own : (r.refs || []).map((ref) => g.unitOf.get(ref)?.work_id).filter(Boolean);
    return !works.length || works.some((id) => keep.has(id));
  };
  const isSpeculativeOnly = (r) => canonicalOnly && Boolean(r?.only_hypothesis_id);
  const holds = (r) => isCanon(r) && !isSpeculativeOnly(r) && holdsWork(r);

  const SPECULATIVE_KINDS = new Set(["epistemic_threads", "hypotheses"]);
  const indexNameOf = (file, kind) => INDEX_NAMES[`${file}.${kind}`] || kind;

  const sanitizeRecord = (file, kind, rec, { isStub = false } = {}) => {
    let r = { ...rec };
    if (canonicalOnly && isStub && r.certainty && r.certainty !== "canonical") {
      if (file === "entities" && kind === "entities") {
        r = {
          id: r.id,
          name: r.name,
          kind: r.kind,
          world: r.world,
          ...(r.aliases ? { aliases: [...r.aliases] } : {}),
          ...(r.route_names ? { route_names: [...r.route_names] } : {}),
          ...(r.epithet ? { epithet: r.epithet } : {}),
          ...(r.house_id ? { house_id: r.house_id } : {}),
          ...(r.era_id ? { era_id: r.era_id } : {}),
          role_summary: r.role_summary,
          locator: r.locator,
          refs: [...(r.refs || [])],
        };
      } else if (file === "geography" && kind === "places") {
        r = {
          id: r.id,
          name: r.name,
          theater_id: r.theater_id,
          ...(r.also_theater_ids ? { also_theater_ids: [...r.also_theater_ids] } : {}),
          ...(r.layer_id ? { layer_id: r.layer_id } : {}),
          ...(r.within_id ? { within_id: r.within_id } : {}),
          ...(r.aliases ? { aliases: [...r.aliases] } : {}),
          kind: r.kind,
          estimated: r.estimated,
          visited_in_text: r.visited_in_text,
          ...(r.major !== undefined ? { major: r.major } : {}),
          ...(r.real_geo ? { real_geo: { ...r.real_geo } } : {}),
          note: r.note,
          locator: r.locator,
          refs: [...(r.refs || [])],
        };
      } else if (file === "structures" && kind === "items") {
        r = {
          id: r.id,
          name: r.name,
          category: r.category,
          ...(r.title ? { title: r.title } : {}),
          ...(r.label ? { label: r.label } : {}),
          ...(r.entity_ids ? { entity_ids: [...r.entity_ids] } : {}),
          note: r.note,
          locator: r.locator,
          refs: [...(r.refs || [])],
        };
      } else {
        delete r.certainty;
        delete r.witness;
      }
    }
    if (file === "entities" && kind === "entities") {
      if (Array.isArray(r.forms)) r.forms = r.forms.filter(isCanon).map((f) => ({ ...f }));
      if (Array.isArray(r.volume_states)) {
        r.volume_states = r.volume_states.filter((s) => isCanon(s) && (!keep || keep.has(s.work_id))).map((s) => ({ ...s }));
      }
    }
    if (file === "itineraries" && kind === "itineraries" && Array.isArray(r.visits)) {
      r.visits = r.visits.filter((v) => isCanon(v) && (!keep || !v.work_id || keep.has(v.work_id))).map((v) => ({ ...v }));
    }
    if (file === "structures" && kind === "custody_chains" && Array.isArray(r.transitions)) {
      r.transitions = r.transitions
        .filter((t) => isCanon(t) && (!keep || holdsWork(t)))
        .map((t) => ({ ...t, from: { ...t.from }, to: { ...t.to } }));
    }
    if (((file === "chronology" && kind === "events") || (file === "scenes" && kind === "scenes")) && Array.isArray(r.people)) {
      r.people = r.people.filter(isCanon).map((p) => ({ ...p }));
    }
    if (canonicalOnly && file === "structures") {
      delete r.hypothesis_ids;
      delete r.only_hypothesis_id;
      delete r.hide_hypothesis_id;
      delete r.highlight_hypothesis_id;
      delete r.thread_ids;
    }
    if (keep && Array.isArray(r.work_ids)) {
      const keptWorks = r.work_ids.filter((id) => keep.has(id));
      if (keptWorks.length) {
        r.work_ids = keptWorks;
        if (r.books) r.books = keptWorks.map((id) => g.byId.volumes.get(id).title);
      } else {
        delete r.work_ids;
        delete r.books;
      }
    }
    return r;
  };

  // Phase A: initial record selection per domain list.
  const retained = Object.create(null);
  for (const [file, kinds] of Object.entries(RECORDS)) {
    for (const kind of kinds) {
      const idxName = indexNameOf(file, kind);
      const map = new Map();
      retained[idxName] = map;
      if (!g[file]?.[kind]) continue;
      if (canonicalOnly && SPECULATIVE_KINDS.has(kind)) continue;
      for (const rec of g[file][kind]) {
        if (holds(rec)) map.set(rec.id, sanitizeRecord(file, kind, rec));
      }
    }
  }

  // Phase B: fixed-point contextual ID closure over non-edge records.
  let changed = true;
  const ensure = (file, kind, id) => {
    if (!id) return;
    const idxName = indexNameOf(file, kind);
    const map = retained[idxName];
    if (!map || map.has(id)) return;
    if (canonicalOnly && SPECULATIVE_KINDS.has(kind)) return;
    const orig = g.byId[idxName]?.get(id);
    if (!orig) return;
    map.set(id, sanitizeRecord(file, kind, orig, { isStub: true }));
    changed = true;
  };
  const ensureAll = (file, kind, ids) => {
    for (const id of ids || []) ensure(file, kind, id);
  };

  while (changed) {
    changed = false;
    for (const s of retained.scenes.values()) {
      ensureAll("entities", "entities", s.entity_ids);
      ensure("geography", "places", s.place_id);
      ensureAll("geography", "places", s.place_ids);
      for (const p of s.people || []) ensure("entities", "entities", p.entity_id);
    }
    for (const e of retained.events.values()) {
      for (const p of e.people || []) ensure("entities", "entities", p.entity_id);
      ensure("geography", "places", e.place_id);
      ensureAll("geography", "places", e.place_ids);
      ensure("chronology", "eras", e.era_id);
      ensure("chronology", "tracks", e.track_id);
      ensure("entities", "entities", e.witness);
    }
    for (const sp of retained.spans.values()) {
      ensure("chronology", "tracks", sp.track_id);
      ensure("chronology", "eras", sp.era_id);
      ensureAll("entities", "entities", sp.entity_ids);
    }
    for (const it of retained.itineraries.values()) {
      ensureAll("entities", "entities", it.traveler_ids);
      ensure("entities", "entities", it.lead_id);
      ensure("entities", "entities", it.group_id);
      for (const v of it.visits || []) {
        ensure("geography", "places", v.place_id);
        ensure("geography", "theaters", v.theater_id);
        ensure("entities", "entities", v.witness);
      }
    }
    for (const pl of retained.places.values()) {
      ensure("geography", "places", pl.within_id);
      ensure("geography", "theaters", pl.theater_id);
      ensureAll("geography", "theaters", pl.also_theater_ids);
      ensure("entities", "entities", pl.witness);
    }
    for (const kind of ["regions", "named_features", "named_roads"]) {
      for (const rec of retained[kind].values()) ensure("geography", "theaters", rec.theater_id);
    }
    for (const ent of retained.entities.values()) {
      ensure("entities", "houses", ent.house_id);
      ensure("entities", "eras", ent.era_id);
      ensure("entities", "entities", ent.witness);
      for (const f of ent.forms || []) {
        ensure("entities", "eras", f.era_id);
        ensure("entities", "entities", f.witness);
      }
    }
    for (const h of retained.houses.values()) ensure("entities", "eras", h.era_id);
    for (const ch of retained.custody_chains.values()) {
      for (const t of ch.transitions || []) {
        ensure("entities", "entities", t.from?.id);
        ensure("entities", "entities", t.to?.id);
        ensure("geography", "places", t.from?.place_id);
        ensure("geography", "places", t.to?.place_id);
        ensure("entities", "entities", t.witness);
      }
    }
    for (const item of retained.items.values()) {
      ensureAll("entities", "entities", item.entity_ids);
      ensure("entities", "entities", item.witness);
      ensureAll("structures", "lenses", item.lens_ids);
      ensureAll("structures", "custody_chains", item.custody_chain_ids);
      ensure("structures", "items", item.focus_item_id);
      if (!canonicalOnly) {
        ensureAll("structures", "hypotheses", item.hypothesis_ids);
        ensure("structures", "hypotheses", item.only_hypothesis_id);
        ensure("structures", "hypotheses", item.hide_hypothesis_id);
        ensure("structures", "hypotheses", item.highlight_hypothesis_id);
        ensureAll("structures", "epistemic_threads", item.thread_ids);
      }
    }
    for (const sys of retained.systems_and_motifs.values()) {
      ensureAll("structures", "lenses", sys.lens_ids);
      if (!canonicalOnly) ensureAll("structures", "hypotheses", sys.hypothesis_ids);
    }
    for (const seam of retained.calendar_seams.values()) ensure("entities", "entities", seam.witness);
    if (!canonicalOnly) {
      for (const th of retained.epistemic_threads.values()) ensure("entities", "entities", th.witness);
    }
  }

  // Phase C: prune dangling edges/links and normalize optional references on retained records.
  for (const [id, r] of [...retained.relationships]) {
    if (!retained.entities.has(r.from_id) || !retained.entities.has(r.to_id)) {
      retained.relationships.delete(id);
    } else if (r.witness && !retained.entities.has(r.witness)) {
      delete r.witness;
    }
  }
  for (const [id, u] of [...retained.unions]) {
    if (!(u.partner_ids || []).every((pid) => retained.entities.has(pid))) {
      retained.unions.delete(id);
    } else {
      if (Array.isArray(u.child_ids)) {
        u.child_ids = u.child_ids.filter((cid) => retained.entities.has(cid));
        if (!u.child_ids.length) delete u.child_ids;
      }
      if (u.witness && !retained.entities.has(u.witness)) delete u.witness;
    }
  }
  for (const e of retained.events.values()) if (e.covers && !(e.covers = e.covers.filter((id) => retained.events.has(id))).length) delete e.covers;
  for (const [id, b] of [...retained.bearings]) {
    if (!retained.places.has(b.from_id) || !retained.places.has(b.to_id)) retained.bearings.delete(id);
    else if (b.witness && !retained.entities.has(b.witness)) delete b.witness;
  }
  for (const [id, c] of [...retained.connections]) {
    if (!retained.places.has(c.from_id) || !retained.places.has(c.to_id)) {
      retained.connections.delete(id);
    } else {
      if (Array.isArray(c.traveler_ids)) {
        c.traveler_ids = c.traveler_ids.filter((tid) => retained.entities.has(tid));
        if (!c.traveler_ids.length) delete c.traveler_ids;
      }
      if (c.witness && !retained.entities.has(c.witness)) delete c.witness;
    }
  }
  for (const [id, l] of [...retained.event_links]) {
    if (!retained.events.has(l.from_id) || !retained.events.has(l.to_id)) {
      retained.event_links.delete(id);
    } else if (l.witness && !retained.entities.has(l.witness)) {
      delete l.witness;
    }
  }
  for (const [id, f] of [...retained.frame_interruptions]) {
    if (!retained.events.has(f.interrupts_event_id)) retained.frame_interruptions.delete(id);
  }
  for (const [id, l] of [...retained.item_links]) {
    const hasEnd = (eid) => retained.items.has(eid) || retained.systems_and_motifs.has(eid);
    if (!hasEnd(l.from_id) || !hasEnd(l.to_id)) {
      retained.item_links.delete(id);
    } else {
      if (l.focus_item_id && !retained.items.has(l.focus_item_id)) delete l.focus_item_id;
      if (l.witness && !retained.entities.has(l.witness)) delete l.witness;
      ensureAll("structures", "lenses", l.lens_ids);
      if (!canonicalOnly) {
        ensureAll("structures", "hypotheses", l.hypothesis_ids);
        ensure("structures", "hypotheses", l.only_hypothesis_id);
      }
    }
  }
  for (const ev of retained.events.values()) {
    if (ev.scene_id && !retained.scenes.has(ev.scene_id)) delete ev.scene_id;
  }
  for (const it of retained.itineraries.values()) {
    for (const v of it.visits || []) {
      if (v.scene_id && !retained.scenes.has(v.scene_id)) delete v.scene_id;
    }
  }
  for (const ch of retained.custody_chains.values()) {
    for (const t of ch.transitions || []) {
      if (t.scene_id && !retained.scenes.has(t.scene_id)) delete t.scene_id;
    }
  }
  for (const item of retained.items.values()) {
    if (item.scene_id && !retained.scenes.has(item.scene_id)) delete item.scene_id;
  }
  for (const [id, reg] of [...retained.regions]) {
    if (Array.isArray(reg.place_ids)) {
      const keptPlaces = reg.place_ids.filter((pid) => retained.places.has(pid));
      if (!keptPlaces.length && reg.place_ids.length) retained.regions.delete(id);
      else reg.place_ids = keptPlaces;
    }
  }

  // Assemble sliced domain files preserving deterministic source order.
  const keptVolumes = keep ? g.manifest.volumes.filter((v) => keep.has(v.work_id)) : [...g.manifest.volumes];
  const keptArcIds = new Set(keptVolumes.map((v) => v.arc_id).filter(Boolean));
  const out = {
    ...g,
    manifest: {
      ...g.manifest,
      volumes: keptVolumes,
      ...(g.manifest.arcs ? { arcs: keep ? g.manifest.arcs.filter((a) => keptArcIds.has(a.id)) : [...g.manifest.arcs] } : {}),
    },
  };
  for (const [file, kinds] of Object.entries(RECORDS)) {
    out[file] = { ...g[file] };
    for (const kind of kinds) {
      if (!g[file]?.[kind]) continue;
      const map = retained[indexNameOf(file, kind)];
      out[file][kind] = g[file][kind].filter((r) => map.has(r.id)).map((r) => map.get(r.id));
    }
  }

  // Filter shared_names to retained IDs (only entries that remain ambiguous with >1 ID).
  const filterShared = (list, map) => (list || [])
    .map((entry) => ({ ...entry, ids: (entry.ids || []).filter((id) => map.has(id)) }))
    .filter((entry) => entry.ids.length > 1);
  if (g.entities.shared_names) out.entities.shared_names = filterShared(g.entities.shared_names, retained.entities);
  if (g.geography.shared_names) out.geography.shared_names = filterShared(g.geography.shared_names, retained.places);

  // Filter chronology.refs and chronology.loops to retained volumes/events/links.
  if (keep && Array.isArray(out.chronology.refs)) {
    out.chronology.refs = out.chronology.refs.filter((ref) => {
      const u = g.unitOf.get(ref);
      return !u || keep.has(u.work_id);
    });
  }
  if (g.chronology.loops) {
    const loops = (g.chronology.loops.loops || [])
      .map((lp) => {
        const event_ids = (lp.event_ids || []).filter((eid) => retained.events.has(eid));
        const link_ids = (lp.link_ids || []).filter((lid) => retained.event_links.has(lid) || retained.item_links.has(lid));
        return { ...lp, event_ids, link_ids };
      })
      .filter((lp) => lp.event_ids.length > 0);
    out.chronology.loops = {
      ...g.chronology.loops,
      root_event_ids: (g.chronology.loops.root_event_ids || []).filter((eid) => retained.events.has(eid)),
      loops,
    };
  }

  // Phase D: filter citations strictly to units and refs referenced by the slice.
  const usedCitations = new Set();
  for (const v of out.manifest.volumes) for (const u of v.units || []) if (u.cite_id) usedCitations.add(u.cite_id);
  const collectRefs = (node) => {
    if (Array.isArray(node)) { node.forEach(collectRefs); return; }
    if (!node || typeof node !== "object") return;
    for (const [k, v] of Object.entries(node)) {
      if (k === "refs" && Array.isArray(v)) for (const id of v) usedCitations.add(id);
      else if (k !== "ext" && k !== "allow") collectRefs(v);
    }
  };
  for (const file of Object.keys(RECORDS)) collectRefs(out[file]);
  out.citations = {
    ...g.citations,
    sources: Object.fromEntries(Object.entries(g.citations.sources || {}).filter(([id]) => usedCitations.has(id))),
  };

  // Phase E: rebuild all derived lookup indexes strictly from the sliced arrays.
  out.byId = { volumes: new Map(out.manifest.volumes.map((v) => [v.work_id, v])) };
  for (const [file, kinds] of Object.entries(RECORDS)) {
    for (const kind of kinds) out.byId[indexNameOf(file, kind)] = indexById(out[file][kind]);
  }
  out.unitOf = new Map();
  for (const v of out.manifest.volumes) {
    v.units.forEach((u, i) => out.unitOf.set(u.cite_id, { ...u, work_id: v.work_id, position: v.order * 1000 + i }));
  }
  out.placeByName = nameIndex(out.geography.places, out.geography.shared_names, `sources/${g.group}/geography.json`);
  out.entityByName = nameIndex(out.entities.entities, out.entities.shared_names, `sources/${g.group}/entities.json`);
  return out;
}

/**
 * Organizes itineraries by individual character and by character group (group_id / group_label),
 * giving any visual engine first-class per-character and per-character-group map routes.
 */
function groupItineraries(g, { work_ids: workIds = null, canonicalOnly = false } = {}) {
  const sliced = sliceSource(g, { work_ids: workIds, canonicalOnly });
  const byCharacter = new Map();
  const byGroup = new Map();
  for (const it of sliced.itineraries.itineraries || []) {
    const lead = it.lead_id || it.traveler_ids?.[0] || it.id;
    const ent = sliced.byId.entities.get(lead) || g.byId.entities.get(lead);
    if (!byCharacter.has(lead)) byCharacter.set(lead, { entity_id: lead, name: ent?.name || it.name, itineraries: [] });
    byCharacter.get(lead).itineraries.push(it);
    const gid = it.group_id || (it.group_label ? `group:${plainText(it.group_label).replace(/\s+/g, "-")}` : null);
    if (gid) {
      const gent = it.group_id ? (sliced.byId.entities.get(it.group_id) || g.byId.entities.get(it.group_id)) : null;
      const glabel = it.group_label || gent?.name || gid;
      if (!byGroup.has(gid)) byGroup.set(gid, { id: gid, entity_id: it.group_id || null, label: glabel, itineraries: [] });
      byGroup.get(gid).itineraries.push(it);
    }
  }
  return {
    byCharacter: [...byCharacter.values()],
    byGroup: [...byGroup.values()],
  };
}

/**
 * Where the book tells a record: { from, through }, each a position WORK/UNIT, in reading order.
 * It follows from the citations. A record states its own told only where they give the wrong
 * answer. Outside research tells nothing, so a record that cites nothing else gets null. A list
 * of names in front of a volume tells nothing yet either, unless the record rests on it alone.
 */
function toldOf(g, record) {
  if (record.told) return { ...record.told };
  const cited = (record.refs || []).map((id) => g.unitOf.get(id)).filter(Boolean).sort((a, b) => a.position - b.position);
  if (!cited.length) return null;
  const first = cited.find((u) => u.kind !== "glossary") || cited[0];
  const [from, through] = [first, cited.at(-1)].map((u) => `${u.work_id}/${u.unit}`);
  return from === through ? { from } : { from, through };
}

// Sheets curl their quotes and sources need not, so text is compared without either.
const plainText = (s) => String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

/**
 * Copy the source keys onto a finished sheet, by id: entity_id, place_ids, roles, refs, locator,
 * told and places.ids. It runs last, so citations that already have a number keep it.
 * docs is what a generator is about to write: { geography, places?, books? }.
 */
function tagSheet(g, sheetId, { geography, places, books = [] }) {
  const sheet = g.sheets[sheetId];
  const told = (record) => {
    const at = toldOf(g, record);
    return at ? { told: at } : {};
  };
  // A stop, or a line made from another kind of record, is told where its own citations are. They stand on the sheet as text.
  const idOf = new Map([...g.unitOf.keys()].map((id) => [plainText(getCitationMap(g)[id]), id]));
  const printed = (refs, sources) => told({ refs: (refs || []).map((n) => idOf.get(plainText(sources[n]))) });
  const numbers = new Map((geography.sources || []).map((text, i) => [plainText(text), i]));
  const cite = (ids) => resolveCitations(g, ids).map((text) => {
    const key = plainText(text);
    if (!numbers.has(key)) numbers.set(key, geography.sources.push(text) - 1);
    return numbers.get(key);
  });
  const claim = (r) => ({ ...(r.locator ? { locator: r.locator } : {}), ...(r.refs?.length ? { refs: cite(r.refs) } : {}), ...told(r) });

  for (const node of geography.nodes || []) {
    const entity = g.byId.entities.get(node.id);
    if (!entity) continue;
    Object.assign(node, { entity_id: entity.id }, told(entity));
    // A mask and the face under it are each told in their own place.
    for (const form of node.forms || []) {
      const own = entity.forms?.find((f) => plainText(f.name) === plainText(form.name) && f.kind === form.kind);
      if (own) Object.assign(form, told(own));
    }
  }
  const between = (records, ends, own) => {
    const key = [...ends].sort().join();
    const found = records.filter((r) => [...(r.partner_ids || [r.from_id, r.to_id])].sort().join() === key);
    const one = found.length < 2 ? found[0] : found.find((r) => plainText(r.note) === plainText(own.note));
    if (!one) throw new Error(`${sheetId}: nothing in sources stands behind the line between ${ends.join(" and ")}`);
    return one;
  };
  for (const union of geography.unions || []) {
    Object.assign(union, claim(g.byId.unions.get(union.id) || between(g.entities.unions, union.partners, union)));
  }
  for (const edge of geography.edges || []) {
    // An edge made from another kind of record, such as a deed, brings its own citation.
    Object.assign(edge, edge.refs ? printed(edge.refs, geography.sources) : claim(between(g.entities.relationships, [edge.from, edge.to], edge)));
  }
  for (const event of geography.events || []) {
    const e = g.byId.events.get(event.id);
    if (!e) continue;
    // actors holds the visual timeline filter/lane roster; present_ids holds all canonical present
    // entity_ids (for cross-sheet genealogy linking), and roles holds those who are only told about.
    const presentIds = [...new Set(
      (e.people || [])
        .filter((p) => p.entity_id && isPresent(p) && (!p.certainty || p.certainty === "canonical"))
        .map((p) => p.entity_id),
    )];
    const roles = (e.people || [])
      .filter((p) => p.entity_id && !isPresent(p) && (!p.certainty || p.certainty === "canonical"))
      .map((p) => [p.entity_id, p.role]);
    if (event.actors && !event.actors.length) delete event.actors;
    Object.assign(
      event,
      e.place_ids?.length ? { place_ids: e.place_ids } : {},
      presentIds.length ? { present_ids: presentIds } : {},
      roles.length ? { roles: Object.fromEntries(roles) } : {},
      told(e),
    );
  }
  for (const mark of geography.chart === "diagram" ? geography.spec : []) {
    const item = mark.id && ["items", "item_links", "systems_and_motifs", "hypotheses"].map((kind) => g.byId[kind].get(mark.id)).find(Boolean);
    if (item) Object.assign(mark, item.entity_ids?.length ? { entity_id: entityTag(item.entity_ids) } : {}, told(item));
    else if (mark.id) Object.assign(mark, printed(mark.refs, geography.sources));
  }
  const cast = new Map((sheet.actors || []).map((a) => [a.id, a.entity_id]));
  for (const actor of geography.dynamic?.actors || []) if (cast.get(actor.id)) actor.entity_id = cast.get(actor.id);

  const journeys = sheetBooks(g, sheetId);
  if (journeys.some((book) => book.routes.length)) {
    // A reading tour of the sheet follows records and no traveller, so no itinerary stands behind it.
    const tours = new Set(sheetTours(g, sheetId).map((t) => plainText(t.name)));
    books.forEach((book, i) => book.routes.forEach((route) => {
      const own = journeys[i].routes.find((r) => plainText(r.name) === plainText(route.name));
      if (!own && tours.has(plainText(route.name))) return;
      if (!own) throw new Error(`${sheetId}: no itinerary in sources stands behind the route ${route.name}`);
      route.entity_id = own.entity_id;
    }));
  }
  for (const book of books) for (const visit of book.routes.flatMap((r) => r.visits || [])) Object.assign(visit, printed(visit.refs, book.sources));
  if (sheet.scope.place_ids) {
    const byName = new Map();
    for (const id of sheet.scope.place_ids) {
      const name = plainText(g.byId.places.get(id).name);
      if (byName.has(name)) throw new Error(`${sheetId}: ${byName.get(name)} and ${id} would print the same name`);
      byName.set(name, id);
    }
    const drawn = ["settlements", "estimates", "details", "titles"].flatMap((kind) => Object.keys(places[kind] || {}));
    places.ids = Object.fromEntries(drawn.filter((name) => byName.has(plainText(name))).map((name) => [name, byName.get(plainText(name))]));
  }
  if (geography.nodes || geography.events || geography.chart === "diagram") tellCaptions(g, sheet, places, namedRecords(g, sheet, places)); // those have cards of their own
  else tellNames(g, sheetId, places, books);
}

/**
 * The record behind each printed name, as named { name: id }: from places.ids, from wording.tells
 * { caption key: record id }, or from the name itself, when just one place or person bears it.
 * guessed holds the names of the last kind.
 */
function namedRecords(g, sheet, places) {
  const titles = Object.keys(places.titles || {}), named = { ...places.ids }, guessed = new Set(), credits = [sheet.name, sheet.title, sheet.author].filter(Boolean).map(plainText);
  for (const [key, id] of titles.length ? Object.entries(sheet.wording?.tells || {}) : []) {
    const text = plainText(sheet.wording.captions?.[key] || key), title = titles.find((t) => plainText(t) === text);
    if (!title) throw new Error(`${sheet.sheet_id}: wording.tells names the caption ${key}, which does not stand on the sheet`);
    if (!recordOf(g, id, sheet)) throw new Error(`${sheet.sheet_id}: wording.tells.${key} names ${id}, which no record bears`);
    named[title] = id;
  }
  for (const kind of ["places", "entities"]) for (const t of titles) {
    const plain = plainText(t), found = named[t] || credits.includes(plain) ? [] : [...g.byId[kind].values()].filter((r) => plainText(r.name) === plain || kind === "entities" && r.aliases?.some((a) => plainText(a) === plain));
    if (found.length === 1) named[t] = found[0].id, guessed.add(t);
  }
  return { named, guessed };
}
// A caption may also speak of one stop of a tour of its sheet; then the record is the event told there.
const recordOf = (g, id, sheet) => Object.values(g.byId).map((kind) => kind.get?.(id)).find(Boolean) || g.byId.events.get((sheet?.tours || []).flatMap((tour) => tour.stops).find((stop) => stop.id === id)?.event_id);

/**
 * Where each caption is told, as places.told: where the record it speaks of begins, or else the
 * volume that wording.volumes gives, { volume id: [caption keys, or names as they stand on the sheet] }.
 * That volume also has the last word against a record known only by its name, because the caption
 * may say more of somebody than that they are there.
 */
function tellCaptions(g, sheet, places, { named, guessed }) {
  const texts = Object.keys(places.titles || {}), captions = sheet.wording?.captions || {}, volumes = new Map(), out = {};
  for (const [work, keys] of texts.length ? Object.entries(sheet.wording?.volumes || {}) : []) {
    if (!g.byId.volumes.has(work)) throw new Error(`${sheet.sheet_id}: wording.volumes names ${work}, which is no volume`);
    for (const key of keys) {
      const text = captions[key] || texts.find((t) => t === key);
      if (!text) throw new Error(`${sheet.sheet_id}: wording.volumes names the caption ${key}, which does not exist`);
      volumes.set(plainText(text), work);
    }
  }
  // A caption may be one line of a longer one, and a tree calls people by their first names.
  const whole = (plain) => [...volumes].find(([caption]) => plain.length > 3 && caption.includes(plain))?.[1];
  const person = (plain) => { const found = [...g.byId.entities.values()].filter((e) => e.kind === "person" && plainText(e.name).startsWith(plain + " ")); return found.length === 1 ? found[0] : null; };
  for (const text of texts) {
    const plain = plainText(text), record = named[text] && recordOf(g, named[text], sheet);
    const volume = volumes.get(plain) || (record ? undefined : whole(plain)), from = toldOf(g, record || (!volume && person(plain)) || {})?.from;
    const at = from && !(volume && guessed.has(text) && !from.startsWith(volume + "/")) ? from : volume;
    if (at) out[text] = at;
  }
  if (Object.keys(out).length) places.told = out; else delete places.told;
}

/**
 * What a click on a printed name opens, as places.about: the stop of a tour that shows the scene
 * { stop }, the place under the name that has its mark { place }, or what the sources say of it
 * { note, locator, told, holds }. holds names the drawn places inside it. It also dates the
 * captions, in places.told. Whoever adds to places.ids calls it again.
 */
function tellNames(g, sheetId, places, books = []) {
  const visits = new Set(books.flatMap((b) => b.routes.flatMap((r) => (r.visits || []).map((v) => v.id)))), stops = new Map(), { events, places: spots } = g.byId;
  for (const tour of g.sheets[sheetId].tours || []) for (const stop of tour.stops) {
    const scene = events.get(stop.event_id)?.scene_id;
    if (visits.has(stop.id)) for (const id of [stop.event_id, scene]) if (id && !stops.has(id)) stops.set(id, stop.id);
  }
  // On a map the stop may belong to a journey and not to a tour.
  for (const way of g.byId.itineraries?.values() || []) for (const v of way.visits || []) {
    const id = v.id.replaceAll("_", "-");
    if (visits.has(id) && v.scene_id && !stops.has(v.scene_id)) stops.set(v.scene_id, id);
  }
  const { named, guessed } = namedRecords(g, g.sheets[sheetId], places);
  tellCaptions(g, g.sheets[sheetId], places, { named, guessed });
  const ids = Object.entries(named), marked = (name) => ["settlements", "estimates", "details"].some((kind) => places[kind]?.[name]);
  const inside = (id, whole) => { for (let p = spots.get(id), n = 0; p?.within_id && n < 12; p = spots.get(p.within_id), n++) if (p.within_id === whole) return true; return false; };
  const about = {};
  for (const [name, id] of ids) {
    const drawn = marked(name), scene = events.get(id), stop = !drawn && (visits.has(id) ? id : stops.get(id) || stops.get(scene?.scene_id));
    if (stop) { about[name] = { stop }; continue; }
    const place = spots.get(id), other = !drawn && place && ids.find(([n, i]) => i === id && marked(n))?.[0];
    if (other) { about[name] = { place: other }; continue; }
    const record = (drawn && place) || scene || place || Object.values(g.byId).map((kind) => kind.get?.(id)).find((r) => r?.note || r?.description), note = record?.note || record?.description;
    const holds = place ? ids.filter(([n, i]) => i !== id && marked(n) && inside(i, id)).map(([n]) => n) : [];
    if (note || holds.length) about[name] = { ...(note ? { note, ...(record.locator ? { locator: record.locator } : {}), ...(toldOf(g, record) ? { told: toldOf(g, record) } : {}) } : {}), ...(holds.length ? { holds } : {}) };
  }
  if (Object.keys(about).length) places.about = about; else delete places.about;
}

function getCitationMap(groupData) {
  if (!groupData || typeof groupData !== "object") {
    throw new Error("Expected group data or citations map");
  }
  if (groupData.citations && typeof groupData.citations.sources === "object") {
    return groupData.citations.sources;
  }
  if (groupData.sources && typeof groupData.sources === "object" && !Array.isArray(groupData.sources)) {
    return groupData.sources;
  }
  throw new Error(`Missing citations.sources map in group "${groupData.group || "<unknown>"}"`);
}

function resolveCitations(groupData, refIds) {
  const catalog = getCitationMap(groupData);
  if (!Array.isArray(refIds)) {
    throw new Error("resolveCitations expects an array of citation IDs");
  }
  const seen = new Set();
  const out = [];
  for (const id of refIds) {
    if (typeof id !== "string" || !(id in catalog)) {
      throw new Error(`Unknown citation ID ${JSON.stringify(id)} in group "${groupData.group || "<unknown>"}"`);
    }
    if (!seen.has(id)) {
      seen.add(id);
      out.push(catalog[id]);
    }
  }
  return out;
}

/**
 * Builds a deterministic Track B citation index for one sheet or book file.
 * - Pass explicit `citeIds` to pre-seed `list` in exact order (strict by default).
 * - Omit `citeIds` (or pass `{ autoAdd: true }`) to grow `list` on demand as
 *   `refs(...)` is called, preventing uncited sources in generated outputs.
 */
function buildSourceIndex(groupData, citeIds = [], options = {}) {
  const catalog = getCitationMap(groupData);
  if (!Array.isArray(citeIds)) {
    throw new Error("buildSourceIndex expects citeIds to be an array of citation IDs");
  }
  const autoAdd = options.autoAdd ?? citeIds.length === 0;
  const list = [];
  const index = Object.create(null);

  const add = (citeId) => {
    if (typeof citeId !== "string" || !citeId.trim()) {
      throw new Error(`Invalid citation ID: ${JSON.stringify(citeId)}`);
    }
    if (!(citeId in catalog)) {
      throw new Error(`Unknown citation ID "${citeId}" in group "${groupData.group || "<unknown>"}"`);
    }
    if (!(citeId in index)) {
      index[citeId] = list.length;
      list.push(catalog[citeId]);
    }
    return index[citeId];
  };

  for (const id of citeIds) add(id);

  const refs = (...input) => {
    const ids = input.length === 1 && Array.isArray(input[0]) ? input[0] : input;
    const seen = new Set();
    const out = [];
    for (const id of ids) {
      let idx;
      if (id in index) {
        idx = index[id];
      } else if (autoAdd) {
        idx = add(id);
      } else {
        throw new Error(`Citation ID ${JSON.stringify(id)} is not registered in this source index`);
      }
      if (!seen.has(idx)) {
        seen.add(idx);
        out.push(idx);
      }
    }
    return out;
  };

  return { list, refs, index, add };
}

function groupOfSheet(sheetId, world, options = {}) {
  if (world?.companion) return world.companion;
  const registry = loadRegistry(options);
  const found = Object.entries(registry.groups || {}).find(([, g]) => Array.isArray(g.sheets) && g.sheets.includes(sheetId));
  return found?.[0];
}

function loadSheetSource(groupOrData, sheetId, options = {}) {
  const groupData = typeof groupOrData === "string"
    ? loadSourceGroup(groupOrData, options)
    : groupOrData;
  if (!groupData || !groupData.sheets) {
    throw new Error("loadSheetSource requires a group ID or loaded source group");
  }
  const sheet = groupData.sheets[sheetId];
  if (!sheet) {
    throw new Error(`Sheet source "${sheetId}" not found in group "${groupData.group}"`);
  }
  if (sheet.sheet_id !== sheetId) {
    throw new Error(`Sheet source mismatch: expected sheet_id "${sheetId}", got "${sheet.sheet_id}"`);
  }
  if (sheet.group !== groupData.group) {
    throw new Error(`Sheet "${sheetId}" declares group "${sheet.group}", expected "${groupData.group}"`);
  }
  return {
    group: groupData,
    sheet,
    citations: groupData.citations.sources,
    resolveCitations: (refIds) => resolveCitations(groupData, refIds),
    buildSourceIndex: (citeIds, idxOpts) => buildSourceIndex(groupData, citeIds, idxOpts),
  };
}

function scopeFilter(items, idList, key = "id") {
  if (!Array.isArray(idList)) return Array.isArray(items) ? [...items] : [];
  const map = new Map();
  for (const item of items || []) {
    if (item && typeof item === "object" && item[key] !== undefined) {
      map.set(item[key], item);
    }
  }
  return idList.map((id) => {
    if (!map.has(id)) {
      throw new Error(`Scope filter could not find ${key}=${JSON.stringify(id)}`);
    }
    return map.get(id);
  });
}

module.exports = {
  SOURCES_DIR,
  DOMAIN_FILES,
  FORBIDDEN_VISUAL_KEYS,
  FORBIDDEN_VISUAL_KEY_CATEGORIES,
  findVisualViolations,
  validateNonVisualTree,
  loadRegistry,
  loadSourceGroup,
  groupOfSheet,
  loadSheetSource,
  resolveCitations,
  buildSourceIndex,
  scopeFilter,
  sheetIdOf,
  RECORDS,
  outBase,
  placeTier,
  entityTag,
  sheetBooks,
  sheetTours,
  sheetWords,
  legNames,
  isPresent,
  eventActors,
  unitCoverage,
  sliceSource,
  groupItineraries,
  toldOf,
  plainText,
  tagSheet,
  tellNames,
};
