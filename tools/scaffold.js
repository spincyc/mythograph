// Translate research data only. Never run an embedded selfCheck or infer a
// journey from the order of entries in a gazetteer.
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { compile } = require("./data");
const { WORLD_W, WORLD_H } = require("../engine/config");
const { expect, list, string, unique } = require("../engine/validation");

const usage = "node tools/scaffold.js --starter FILE --out EMPTY_DIR --id SLUG [--timeline] [--genealogy]";
const draft = "Draft layout in starter order. Review placeholder positions before publication.";
const label = item => typeof item === "string" ? item : item.name ?? item.label ?? item.title ?? item.ancient?.title ?? item.id;
const certainty = item => item.certainty ?? (item.evidence === "disputed" ? "disputed" : "inferred");
const locator = item => item.locator ?? (Array.isArray(item.lines) ? "lines " + item.lines.join("–") : undefined);

// Preserve authored array order. Give keyed dictionaries a stable order even
// when the input JSON has been reformatted.
function records(input, field) {
  if (Array.isArray(input)) return input;
  expect(input && typeof input === "object", field, "expected an array or dictionary");
  return Object.keys(input).sort().map(id => {
    const value = input[id];
    return typeof value === "string" ? { id, [field]: value } : { ...value, id };
  });
}

function grid(i, count) {
  const cols = Math.round(Math.sqrt(count * WORLD_W / WORLD_H));
  return [
    Math.round(WORLD_W * (i % cols + 1) / (cols + 1)),
    Math.round(WORLD_H * (Math.floor(i / cols) + 1) / (Math.ceil(count / cols) + 1)),
  ];
}

function bibliography(starter) {
  const input = starter.sources ?? starter.citations ?? starter.editions
    ?? starter.edition?.volumes ?? [starter.source ?? starter.edition];
  const docs = records(input, "url");
  const sources = list(docs, "sources", 1).map((doc, i) =>
    string(typeof doc === "string" ? doc : doc?.url, "sources[" + i + "]"));
  unique(docs.map(d => d.id).filter(id => id !== undefined), "source IDs");
  function refs(item) {
    if (item.refs !== undefined) return list(item.refs, "refs");
    const keys = item.sources ?? (item.source !== undefined && [item.source]);
    if (keys) return [...new Set(list(keys, "source IDs").map(key => {
      const i = docs.findIndex(doc => doc.id === key);
      expect(i >= 0, "source IDs", "unknown source " + key);
      return i;
    }))];
    return sources.length === 1 ? [0] : [];
  }
  return { sources, refs };
}

// The workbench's normalized travel fixture has one itinerary, keyed dates
// and explicit parent-child pairs. Its control IDs alone cannot locate stops.
function travelFixture(input) {
  if (!input.root || !input.route || !input.people || !input.relations) return input;
  return {
    title: input.title ?? input.root,
    source: input.source,
    routes: [input.route],
    events: records(input.events, "date"),
    genealogy: {
      nodes: Object.keys(input.people).sort().map(id => ({ id, name: id, at: input.people[id] })),
      edges: input.relations.map(([from, to]) => ({ from, to, kind: "parent" })),
    },
  };
}

function scaffold(starter, { id, timeline, genealogy }) {
  expect(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id), "--id", "expected a lowercase slug starting with a letter");
  const title = string(starter.title, "starter.title");
  const author = starter.author ?? starter.source?.author ?? starter.edition?.author;
  const category = starter.category ?? "Drafts";
  const { sources, refs } = bibliography(starter);
  const anchors = new Map();
  for (const a of starter.anchors ?? []) {
    expect(!anchors.has(a.id), "anchors", "duplicate anchor " + a.id);
    anchors.set(a.id, a);
  }
  function anchor(key) {
    expect(anchors.has(key), "anchors", "unknown anchor " + key);
    return anchors.get(key);
  }

  const files = new Map();
  const maps = [];
  function sheet(chart, geography, parts = {}) {
    const key = chart === "land" ? id : id + "-" + chart;
    const file = key + "/map.json";
    maps.push(file);
    files.set(file, {
      version: 1, id: key, title, author, category, name: title + " · " + chart,
      geography: "geography.json", places: "places.json", books: [], ...parts,
    });
    files.set(key + "/geography.json", { chart, sources, note: draft, ...geography });
    files.set(key + "/places.json", {});
  }

  // The travel dossiers carry parallel routeKeys and routeEvidence arrays.
  // Older starters put names, stops and source indices on each route.
  const plate = starter.plates?.find(p => p.grammar === "map" && p.routes);
  const routes = [];
  const names = new Set();
  for (const [i, row] of (plate?.routes ?? starter.routes ?? []).entries()) {
    // Event IDs and interrupted step lists are not stop names. Leave their
    // reconstruction to the author and fall back to individual place pins.
    if (!row.stops && (row.events || row.steps)) {
      console.error("routes[" + i + "] omitted. Resolve event or step IDs into named stops before importing this route.");
      continue;
    }
    const stops = list(Array.isArray(row) ? row : row.stops, "routes[" + i + "].stops", 1);
    for (const stop of stops) names.add(string(stop, "stop"));
    const evidence = plate?.routeEvidence?.[i]?.map(key => locator(anchor(key))).join(", ");
    const note = [row.evidence, locator(row), row.note, evidence].filter(Boolean).join(" · ");
    routes.push({
      name: row.name ?? plate?.routeKeys?.[i] ?? "Route " + (i + 1),
      stops, refs: refs(row), note: note || undefined,
    });
  }
  if (!routes.length) {
    // A place repeated in separate passage anchors gets one pin per witness.
    const places = starter.places ?? starter.gazetteer?.places ?? starter.gazetteer
      ?? starter.controls ?? starter.geo?.controls ?? starter.geography?.controls;
    const pins = places ? records(places, "name") : [...anchors.values()].filter(a => typeof a.place === "string");
    for (const pin of list(pins, "places or gazetteer", 1)) {
      const stop = string(places ? label(pin) : pin.place, "place name");
      names.add(stop);
      routes.push({ name: places ? stop : pin.id, stops: [stop], note: locator(pin), refs: refs(pin) });
    }
  }
  sheet("land", { allEstimated: true }, { land: "land.json", passages: "passages.json", books: ["vol-01.json"] });
  files.set(id + "/land.json", { coast: [] });
  files.set(id + "/passages.json", []);
  const settlements = Object.fromEntries([...names].map((name, i) => [name, grid(i, names.size)]));
  files.set(id + "/places.json", { settlements });
  files.set(id + "/vol-01.json", {
    title: routes.every(r => r.stops.length === 1) ? "Place index" : "Routes", unit: "overview", limits: draft,
    sources: routes.some(r => r.refs.length) ? sources : [], routes,
  });

  if (timeline) {
    const rows = starter.timeline?.events ?? starter.events ?? (Array.isArray(starter.chronology) ? starter.chronology : []);
    const events = rows.map((row, i) => {
      const event = !row.id && row.anchor ? anchor(row.anchor) : row;
      const date = row.localTime ?? event.date;
      return {
        id: event.id, name: event.name ?? event.label ?? row.localTime ?? event.id,
        at: grid(i, rows.length),
        date: Array.isArray(date) ? date.map(part => part ?? "?").join("-") : date?.toString(),
        locator: locator(event), refs: refs(event), note: event.report ?? event.claim ?? event.note,
        certainty: certainty(event),
      };
    });
    sheet("timeline", { calendar: starter.timeline?.calendar ?? "Starter order", events });
  }
  if (genealogy) {
    // Mixed casts can include cities. Import only explicit family relations
    // and their participants unless a genealogy provides its own node list.
    const edges = [];
    for (const row of starter.genealogy?.edges ?? starter.links ?? starter.relations ?? []) {
      const relation = row.relation ?? row.kind;
      const kind = ["mother", "father"].includes(relation) ? "parent" : relation === "spouse" ? "marriage" : relation;
      if (!["parent", "kin", "marriage", "adoptive", "foster"].includes(kind)) continue;
      edges.push({
        from: row.from ?? row.start ?? row.subject, to: row.to ?? row.end ?? row.object,
        kind, certainty: certainty(row),
        note: locator(row) ?? (row.anchor ? locator(anchor(row.anchor)) : undefined),
      });
    }
    const family = new Set(edges.flatMap(e => [e.from, e.to]));
    const people = starter.genealogy?.nodes ?? records(starter.cast ?? [], "name").filter(p => family.has(p.id ?? p));
    const nodes = people.map((person, i) => {
      const p = typeof person === "string" ? { id: person } : person;
      return {
        id: p.id, name: label(p), at: p.at ?? grid(i, people.length),
        locator: locator(p), refs: refs(p), status: p.status ?? certainty(p),
      };
    });
    sheet("genealogy", { nodes, edges });
  }
  files.set("collection.json", { version: 1, maps });
  return files;
}

function write(files, out) {
  // Compile the staged tree before publishing it. Never merge with an
  // existing collection, follow a directory symlink or write into live data.
  const parent = path.dirname(out);
  for (let dir = out; dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const stat = fs.lstatSync(dir, { throwIfNoEntry: false });
    expect(!stat || stat.isDirectory(), "--out", "expected a directory without symlinks");
    expect(!["data", "research"].some(name => dir === path.resolve(__dirname, "..", name)), "--out", "protected directory");
  }
  expect(!fs.existsSync(out) || !fs.readdirSync(out).length, "--out", "directory must be empty");
  fs.mkdirSync(parent, { recursive: true });
  const stage = fs.mkdtempSync(path.join(parent, ".scaffold-"));
  try {
    for (const [name, data] of files) {
      const file = path.join(stage, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
    }
    compile({ spec: path.join(stage, "collection.json") });
    fs.renameSync(stage, out);
  } catch (error) {
    fs.rmSync(stage, { recursive: true, force: true });
    throw error;
  }
}

try {
  const arg = { type: "string" }, flag = { type: "boolean" };
  const { values } = parseArgs({ options: { starter: arg, out: arg, id: arg, timeline: flag, genealogy: flag, help: flag } });
  if (values.help) {
    console.log(usage);
    console.log("Use a starter with a title, web sources and named routes or places.");
    console.log("Writes collection.json and a directory per sheet. Positions are draft placeholders.");
    console.log("node tools/scaffold.js --starter research/expansion-v5/mandeville.json --out .scratch/pilot --id pilot --timeline --genealogy");
  } else {
    if (!values.starter || !values.out || !values.id) throw Error(usage);
    // Research allows nulls. The staged v1 files go through the engine's strict reader.
    const starter = JSON.parse(fs.readFileSync(values.starter, "utf8"));
    write(scaffold(travelFixture(starter), values), path.resolve(values.out));
    console.log(path.join(values.out, "collection.json"));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
