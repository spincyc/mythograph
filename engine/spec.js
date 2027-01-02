// Version 1 compiles a standalone map or ordered collection. This is the only
// code that understands source file structure. It neither renders nor writes.
const fs = require("node:fs");
const path = require("node:path");
const { expect, record, list, string, boolean, unique, readJSON, document } = require("./validation");
const { nightStyles, paintedStyles, isPainted } = require("./styles");
const { geometry, box, sources, color, told } = require("./geography");
const { loadEngine, WORLD_W, WORLD_H } = require("./config");

const defaultSpec = path.join(__dirname, "..", "data", "collection.json");
const idPattern = /^[a-z][a-z0-9-]*$/;
// A stop can lead on to an event of a timeline, to a thing on a diagram, or to a stop of a tour on a painted sheet.
const visitTargetPattern = /^#([a-z][a-z0-9-]*)\?(?:(event|item)=[a-z][a-z0-9-]*|visit=[a-z][a-z0-9-]*%2F[a-z][a-z0-9-]*)$/;
const STAGES = ["note", "wip", "beta", "live", "off"];
const BUILD_STAGES = {
  live: new Set(["live"]),
  beta: new Set(["beta", "live"]),
  wip: new Set(["wip", "beta", "live"]),
};

function readStage(dir) {
  const file = path.join(dir, "STAGE");
  if (!fs.existsSync(file)) return null;
  const value = fs.readFileSync(file, "utf8").trim();
  expect(
    STAGES.includes(value),
    file,
    `unknown stage ${JSON.stringify(value)} (expected one of ${STAGES.join(", ")})`,
  );
  return value;
}

function listStages(dataDir = path.dirname(defaultSpec)) {
  const dir = path.resolve(dataDir);
  const groups = { live: [], beta: [], wip: [], note: [], off: [], unstaged: [] };
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const sub = path.join(dir, entry.name);
    const stage = readStage(sub);
    if (stage) groups[stage].push(entry.name);
    else if (fs.existsSync(path.join(sub, "map.json"))) groups.unstaged.push(entry.name);
  }
  return groups;
}

const CANONICAL_TIERS = ["timeline", "atlas", "relations", "structure"];
const TIER_RANK = { timeline: 1, atlas: 2, relations: 3, structure: 4, canonical: 2 };
const CHART_TIER_RANK = { timeline: 1, land: 2, stars: 2, elevation: 2, genealogy: 3, diagram: 4 };

function tierRank(meta, chart) {
  if (meta.tier && Object.hasOwn(TIER_RANK, meta.tier)) return TIER_RANK[meta.tier];
  if (chart && Object.hasOwn(CHART_TIER_RANK, chart)) return CHART_TIER_RANK[chart];
  return 2;
}

function discoverMaps(specFile = defaultSpec, { stage } = {}) {
  const file = path.resolve(specFile);
  const root = readJSON(file);
  if (Array.isArray(root.maps)) return root.maps;
  if (root.maps !== undefined) {
    expect(root.maps === "*/map.json", file + ".maps", 'expected map list or "*/map.json"');
  }
  const wanted = stage ?? process.env.STAGE ?? "live";
  expect(
    Object.hasOwn(BUILD_STAGES, wanted),
    "STAGE",
    `unknown build stage ${JSON.stringify(wanted)} (expected live, beta, or wip)`,
  );
  const allowed = BUILD_STAGES[wanted];
  const dir = path.dirname(file);
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const sub = path.join(dir, entry.name);
    const itemStage = readStage(sub);
    if (!itemStage || !allowed.has(itemStage)) continue;
    const mapFile = path.join(sub, "map.json");
    expect(fs.existsSync(mapFile), mapFile, `stage ${itemStage} requires map.json`);
    const meta = readJSON(mapFile);
    const lead = meta.lead === undefined ? false : boolean(meta.lead, mapFile + ".lead");
    const companion = Boolean(meta.companion);
    let chart;
    if (!meta.tier && meta.geography) {
      const gPath = path.join(sub, meta.geography);
      if (fs.existsSync(gPath)) chart = readJSON(gPath)?.chart;
    }
    const rank = tierRank(meta, chart);
    const group = String(meta.companion || meta.title || entry.name);
    found.push({ ref: entry.name + "/map.json", id: entry.name, companion, rank, group, lead });
  }
  found.sort((a, b) =>
    Number(a.companion) - Number(b.companion)
    || a.group.localeCompare(b.group)
    || a.rank - b.rank
    || (a.lead === b.lead ? a.id.localeCompare(b.id) : a.lead ? -1 : 1));
  return found.map((item) => item.ref);
}
const version = (obj, at) => expect(obj?.version === 1, at + ".version", "expected map spec version 1");
function book(source, at, title, places, chart, companion, overlays) {
  record(source, at, ["title", "series", "unit", "limits", "sources", "routes"]);
  if (source.unit !== undefined)
    expect(["book", "part", "season", "overview"].includes(source.unit), at + ".unit", "unknown catalogue unit");
  const b = {
    title: string(source.title, at + ".title"),
    ...(source.unit ? { unit: source.unit } : {}),
    series: string(source.series ?? title, at + ".series"),
    sources: sources(source.sources ?? [], at + ".sources"),
    limits: source.limits === undefined ? "" : string(source.limits, at + ".limits"),
  };
  // A non-spatial companion can identify its volume without inventing a journey.
  const optional = companion && ["diagram", "genealogy"].includes(chart);
  b.routes = list(source.routes, at + ".routes", optional ? 0 : 1).map((route, i) => {
    const loc = at + ".routes[" + i + "]";
    record(route, loc, ["name", "stops", "refs", "note", "time", "members", "aliases", "visits", "major", "tint", "entity_id", "layer_ids"]);
    const name = string(route.name, loc + ".name");
    const stops = list(route.stops, loc + ".stops", 1);
    for (const [j, k] of stops.entries()) {
      string(k, loc + ".stops[" + j + "]");
      expect(
        Object.hasOwn(places.settlements, k) || Object.hasOwn(places.estimates, k),
        loc + ".stops[" + j + "]",
        name + " visits unknown stop " + k,
      );
    }
    // A timeline may cite particular events without a source for the
    // editorial sequence. An explicit [] distinguishes that from omission.
    const uncitedTour = chart === "timeline" && Array.isArray(route.refs);
    const refs = unique(list(route.refs ?? [], loc + ".refs", b.sources.length && !uncitedTour ? 1 : 0), loc + ".refs");
    for (const index of refs)
      expect(
        Number.isInteger(index) && index >= 0 && index < b.sources.length,
        loc + ".refs",
        "bad source index " + index,
      );
    const entry = {
      name,
      stops,
      ...(route.layer_ids === undefined ? {} : {
        layer_ids: unique(list(route.layer_ids, loc + ".layer_ids", 1).map(id => {
          expect(overlays?.some(layer => layer.id === id), loc + ".layer_ids", "unknown journey layer " + id);
          return id;
        }), loc + ".layer_ids"),
      }),
      ...(route.major === undefined ? {} : { major: boolean(route.major, loc + ".major") }),
      ...(route.tint === undefined ? {} : { tint: color(route.tint, loc + ".tint") }),
      note: route.note === undefined ? "" : string(route.note, loc + ".note"),
      refs,
      // The person, or for a pair the people, in the source layer.
      ...(route.entity_id === undefined ? {} : {
        entity_id: Array.isArray(route.entity_id)
          ? unique(list(route.entity_id, loc + ".entity_id", 2).map((v, j) => string(v, loc + ".entity_id[" + j + "]")), loc + ".entity_id")
          : string(route.entity_id, loc + ".entity_id"),
      }),
    };
    // A stop name identifies a place. An optional visit identifies this
    // occurrence, even if a new stop is inserted before it in a later edition.
    if (route.visits !== undefined) {
      entry.visits = list(route.visits, loc + ".visits", stops.length, stops.length).map((visit, j) => {
        const field = loc + ".visits[" + j + "]";
        record(visit, field, ["id", "place", "label", "locator", "note", "refs", "links", "told", "certainty"]);
        const { id, place, label, locator, certainty } = visit;
        if (certainty !== undefined) expect(["canonical", "inferred", "disputed", "false-belief"].includes(certainty), field + ".certainty", "unknown visit certainty " + certainty);
        // On a timeline a stop is an event, and the event tells what happened. The stop needs a
        // note only when the tour adds something to that.
        const note = chart === "timeline" ? visit.note ?? "" : visit.note;
        expect(/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(string(id, field + ".id")), field, "expected route/visit");
        expect(place === stops[j], field + ".place", "visit must match its stop");
        for (const key of ["label", "locator"]) string(visit[key], field + "." + key);
        if (note !== "" || visit.note === "") string(note, field + ".note");
        const refs = unique(list(visit.refs, field + ".refs", 1), field + ".refs");
        for (const index of refs) expect(Number.isInteger(index) && index >= 0 && index < b.sources.length,
          field + ".refs", "bad visit source index " + index);
        const links = list(visit.links ?? [], field + ".links").map((link, k) => {
          const dest = field + ".links[" + k + "]";
          record(link, dest, ["label", "hash"]);
          string(link.label, dest + ".label");
          expect(visitTargetPattern.test(string(link.hash, dest + ".hash")), dest, "expected a link to an event, an item or a visit");
          return link;
        });
        return { id, place, label, locator, note, refs, links, ...(certainty === undefined ? {} : { certainty }), ...(visit.told === undefined ? {} : { told: told(visit.told, field + ".told") }) };
      });
    }
    if (route.aliases !== undefined) {
      const field = loc + ".aliases";
      expect(route.members === undefined, field, "use aliases only for individuals");
      entry.aliases = unique(list(route.aliases, field, 1).map((a, i) => string(a, field + "[" + i + "]")), field);
    }
    if (Object.hasOwn(route, "time")) entry.time = string(route.time, loc + ".time");
    if (Object.hasOwn(route, "members")) {
      entry.members = unique(
        list(route.members, loc + ".members").map((m) => string(m, loc + ".members")),
        loc + ".members",
      );
    }
    return entry;
  });
  const byName = new Map(b.routes.map((r) => [r.name, r]));
  unique(
    b.routes.map((r) => r.name),
    at + ".routes",
  );
  for (const [i, r] of b.routes.entries())
    for (const n of r.members || []) {
      expect(byName.has(n), at + ".routes[" + i + "].members", "unknown individual " + n);
      expect(n !== r.name, at + ".routes[" + i + "].members", "group cannot include itself");
    }
  // Reject cyclic nested group memberships while allowing sub-groups.
  const state = new Map();
  function checkCycle(name, loc) {
    if (state.get(name) === 2) return;
    expect(state.get(name) !== 1, loc, "cyclic group membership at " + name);
    state.set(name, 1);
    for (const m of byName.get(name)?.members || []) checkCycle(m, loc);
    state.set(name, 2);
  }
  for (const [i, r] of b.routes.entries()) if (r.members) checkCycle(r.name, at + ".routes[" + i + "].members");
  return b;
}

function compileMap(input, at, owner, engine, options = {}) {
  record(input, at, [
    "version",
    "id",
    "name",
    "title",
    "author",
    "category",
    "preview",
    "layout",
    "lead",
    "companion",
    "kind",
    "tier",
    "former",
    "standard",
    "geography",
    "anchors",
    "land",
    "places",
    "passages",
    "books",
    "levels",
    "allLevels",
  ]);
  version(input, at);
  const id = string(input.id, at + ".id");
  expect(idPattern.test(id), at + ".id", "use lowercase letters, digits and hyphens starting with a letter");
  const name = string(input.name, at + ".name"),
    title = string(input.title ?? name, at + ".title");
  const category = string(input.category ?? engine.defaultCategory, at + ".category");
  const author = input.author === undefined ? "" : string(input.author, at + ".author");
  const layout = string(input.layout ?? engine.defaultLayout, at + ".layout");
  expect(Object.hasOwn(engine.layouts, layout), at + ".layout", "unknown layout " + layout);
  if (input.lead !== undefined) boolean(input.lead, at + ".lead");
  // A companion sheet illustrates one research group's works and stays out
  // of the reviewed collections.
  const companion = input.companion === undefined ? undefined : string(input.companion, at + ".companion");
  expect(companion === undefined || idPattern.test(companion), at + ".companion", "invalid research group");
  // One word for the tab and the library card, where the way it is drawn says another.
  const kind = input.kind === undefined ? undefined : string(input.kind, at + ".kind");
  expect(kind === undefined || /^[A-Z][a-z]{2,11}$/.test(kind), at + ".kind", "give one short word with a capital");
  const tier = input.tier === undefined ? undefined : string(input.tier, at + ".tier");
  expect(
    tier === undefined || CANONICAL_TIERS.includes(tier) || tier === "canonical",
    at + ".tier",
    "expected one of timeline, atlas, relations, structure (or legacy canonical); speculative visuals are disallowed",
  );
  // The volumes of the sheet before it was drawn again. Old shared links count positions in this list.
  const former = input.former === undefined ? undefined : list(input.former, at + ".former").map((title, i) => string(title, at + ".former[" + i + "]"));
  // A sheet drawn to a numbered standard opts in to stricter drawing and review.
  // Renderers read it as geography.standard.
  expect(input.standard === undefined || [3, 4].includes(input.standard), at + ".standard", "expected drawing standard 3 or 4");
  const preview = box(input.preview ?? [0, 0, WORLD_W, WORLD_H], at + ".preview");
  const shape = geometry(input, owner, at, {
    allLevels: options.allLevels,
    defaultAllLevels: Boolean(engine.elevation?.allLevels),
  });
  if (input.standard) shape.geography.standard = input.standard;
  const books = list(input.books ?? [], at + ".books").map((value, i) => {
    const [b, loc] = document(owner, value, at + ".books[" + i + "]");
    return book(b, loc, title, shape.places, shape.geography.chart, companion, shape.geography.overlays);
  });
  unique(
    books.map((b) => JSON.stringify([b.series, b.title])),
    at + ".books",
  );
  unique(books.flatMap(b => b.routes.flatMap(r => (r.visits || []).map(v => v.id))), at + ".visits");
  if (shape.geography.archetype === "board") {
    const titles = new Set(books.map(b => b.title));
    for (const [i, mark] of shape.geography.spec.entries())
      for (const title of mark.books || [])
        expect(titles.has(title), at + ".geography.spec[" + i + "].books", "unknown volume " + title);
  }
  const travelers = new Set(books.flatMap((b) => b.routes.map((r) => r.name)));
  // A mark belongs to a journey, to one stop of it, or to the volume that first tells of it.
  const volumes = new Set(books.map((b) => b.title)), visits = new Set(books.flatMap((b) => b.routes.flatMap((r) => (r.visits || []).map((v) => v.id))));
  for (const n of shape.geography.owners || []) expect(travelers.has(n) || visits.has(n) || volumes.has(n), at + ".geography.structures", "a mark belongs to " + n + ", which is no journey, no stop and no volume of this sheet");
  for (const [label, owners] of Object.entries(shape.places.titleOwners || {}))
    for (const n of owners)
      expect(travelers.has(n) || visits.has(n) || volumes.has(n), at + ".places.titles." + label, "a caption belongs to " + n + ", which is no journey, no stop and no volume of this sheet");
  for (const [i, p] of shape.passages.entries())
    for (const n of p.names || []) {
      expect(travelers.has(n), at + ".passages[" + i + "].names", "unknown traveler " + n);
    }
  const styles = isPainted(shape.geography) ? paintedStyles(engine.styles) : engine.styles[shape.geography.chart];
  expect(Object.keys(styles).length, at, "no styles for " + shape.geography.chart);
  return {
    id,
    name,
    title,
    author,
    category,
    ...(companion ? { companion } : {}),
    ...(kind ? { kind } : {}),
    ...(tier ? { tier } : {}),
    ...(former ? { former } : {}),
    preview,
    ...shape,
    books,
    styles: shape.geography.night ? nightStyles(styles) : styles,
    layout: engine.layouts[layout],
    journeys: engine.journeys,
  };
}

// An optional collection bibliography describes links shared across maps,
// routes and diagrams. A single map always retains its own usable URLs.
function bibliography(file, value) {
  const [items, at] = document(file, value, file + ".citations");
  const pairs = list(items, at).map((item, i) => {
    const loc = at + "[" + i + "]";
    record(item, loc, ["url", "type", "label"]);
    const [url] = sources([item.url], loc + ".url", true);
    expect(["primary", "research", "secondary"].includes(item.type), loc + ".type", "unknown source type");
    return [url, { type: item.type, label: string(item.label, loc + ".label") }];
  });
  unique(pairs.map(([url]) => url), at);
  return Object.fromEntries(pairs);
}

// ids picks sheets for one reader. only narrows the whole catalogue, with its register, to some sheets.
function compile({ spec = defaultSpec, engine: directory, ids = [], only, stage, allLevels, readWorld } = {}) {
  if (allLevels !== undefined) boolean(allLevels, "allLevels");
  const engine = loadEngine(directory);
  const file = path.resolve(spec);
  const root = readJSON(file);
  version(root, file);
  const collection = !Object.hasOwn(root, "id");
  const explicitMaps = collection && Array.isArray(root.maps);
  if (collection) record(root, file, ["version", "maps", "citations", "works", "aliases"]);
  let refs = collection ? (explicitMaps ? list(root.maps, file + ".maps", 1) : discoverMaps(file, { stage })) : null;
  if (only) {
    const known = new Set(refs.map((r) => r.split("/")[0]));
    for (const id of only) expect(known.has(id), file, "unknown map " + id);
    refs = refs.filter((r) => only.includes(r.split("/")[0]));
  }
  if (collection && !explicitMaps && ids.length) {
    const known = new Set(refs.map((r) => r.split("/")[0]));
    const dir = path.dirname(file);
    for (const id of ids) {
      if (known.has(id) || !idPattern.test(id)) continue;
      const sub = path.join(dir, id);
      const itemStage = fs.existsSync(sub) ? readStage(sub) : null;
      if ((itemStage === "wip" || itemStage === "beta") && fs.existsSync(path.join(sub, "map.json"))) {
        refs = [...refs, id + "/map.json"];
        known.add(id);
      }
    }
  }
  const items = collection ? refs : [root];
  const maps = items.map((v, i) => {
    const [source, at] = document(file, v, collection ? file + ".maps[" + i + "]" : file);
    return { source, at, owner: typeof v === "string" ? at : file };
  });
  unique(
    maps.map((m) => string(m.source?.id, m.at + ".id")),
    file + ".maps",
  );
  unique(ids, "map selection");
  for (const id of ids)
    expect(
      maps.some((m) => m.source.id === id),
      file,
      "unknown map " + id,
    );
  const selected = ids.length ? ids.map((id) => maps.find((m) => m.source.id === id)) : maps;
  const worlds = selected.map(m => {
    const make = () => compileMap(m.source, m.at, m.owner, engine, { allLevels });
    if (!readWorld) return make();
    const world = readWorld(m.source.id, make);
    expect(world.id === m.source.id, m.at, "wrong cached sheet");
    return world;
  });
  const categories = new Map();
  for (const w of worlds) {
    if (categories.has(w.title))
      expect(categories.get(w.title) === w.category, w.id, "inconsistent category within " + w.title);
    categories.set(w.title, w.category);
  }
  let aliases;
  if (collection && root.aliases !== undefined) {
    expect(root.aliases && typeof root.aliases === "object" && !Array.isArray(root.aliases), file + ".aliases", "expected aliases object");
    const activeIds = new Set(maps.map((m) => m.source.id));
    aliases = {};
    for (const [oldId, target] of Object.entries(root.aliases)) {
      string(oldId, file + ".aliases");
      expect(idPattern.test(oldId), file + ".aliases." + oldId, "invalid alias id");
      expect(!activeIds.has(oldId), file + ".aliases." + oldId, "alias shadows active map " + oldId);
      const dest = string(target, file + ".aliases." + oldId);
      const baseId = dest.replace(/^#\/?/, "").split(/[?/@]/)[0];
      if (!activeIds.has(baseId)) {
        if (explicitMaps) expect(false, file + ".aliases." + oldId, "unknown alias target " + baseId);
        continue;
      }
      aliases[oldId] = dest.replace(/^#\/?/, "");
    }
  }
  const { title, subtitle, sizes } = engine;
  const citations = root.citations === undefined ? undefined : bibliography(file, root.citations);
  const works = root.works !== undefined && !ids.length
    ? require("./works").compileWorks(file, root.works, worlds, { allowMissing: !explicitMaps })
    : null;
  return { title, subtitle, sizes, worlds, ...(aliases ? { aliases } : {}), ...(citations ? { citations } : {}), ...(works ? { works } : {}) };
}
module.exports = { compile, defaultSpec, discoverMaps, listStages, readStage, STAGES, BUILD_STAGES, visitTargetPattern };
