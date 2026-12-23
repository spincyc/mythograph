const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const S = require("../tools/kit/source");
const { loadSchemas } = require("../tools/kit/schema");
const { checkSources, makeLocatorReader, documentRecords, isValidCitation } = require("../tools/check-sources");

const ROOT = path.resolve(__dirname, "..");
const groups = Object.keys(S.loadRegistry().groups);

// ---- a private copy of one group, with one error planted -------------------------

const G = "coldfire";
const FIRST = "coldfire";
const CLOCK = "coldfire-timeline";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

function copy(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sources-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const entry = S.loadRegistry().groups[G];
  const at = { sourcesDir: path.join(dir, "sources"), dataDir: path.join(dir, "data"), generatorsDir: path.join(dir, "tools/generators") };
  fs.mkdirSync(at.generatorsDir, { recursive: true });
  fs.cpSync(path.join(ROOT, "sources", G), path.join(at.sourcesDir, G), { recursive: true });
  fs.writeFileSync(path.join(at.sourcesDir, "registry.json"), JSON.stringify({ version: 1, groups: { [G]: entry } }));
  for (const id of entry.sheets) fs.cpSync(path.join(ROOT, "data", id), path.join(at.dataDir, id), { recursive: true });
  for (const name of [`${G}.js`, G]) fs.cpSync(path.join(ROOT, "tools/generators", name), path.join(at.generatorsDir, name), { recursive: true });
  // The generators ask for these by relative path.
  for (const name of ["tools/kit", "engine", "atlas"]) fs.symlinkSync(path.join(ROOT, name), path.join(dir, name));
  const edit = (base) => (name, fn) => {
    const file = path.join(base, `${name}.json`);
    const doc = read(file);
    fn(doc);
    fs.writeFileSync(file, JSON.stringify(doc, null, 2) + "\n");
  };
  return { ...at, source: edit(path.join(at.sourcesDir, G)), sheet: edit(at.dataDir), check: (more) => checkSources({ ...at, group: G, generate: false, ...more }) };
}

const journey = (d) => d.itineraries[0].visits;

// What the review planted, and the words the checker must answer with.
const PLANTED = [
  ["a citation that does not exist", (c) => c.source("entities", (d) => (d.entities[0].refs = ["nope"])), /"nope", which is not in citations/],
  ["a sheet shows an unknown place", (c) => c.source(`sheets/${FIRST}`, (d) => d.scope.place_ids.push("nope")), /"nope", which is not in places/],
  ["a coordinate on a place", (c) => c.source("geography", (d) => (d.places[0].x = 12)), /forbidden visual key "x"/],
  ["a colour in a field", (c) => c.source("geography", (d) => (d.places[0].tone = "#aa3322")), /hex color/],
  ["a visit to no place", (c) => c.source("itineraries", (d) => (journey(d)[0].place_id = "atlantis")), /unknown places "atlantis"/],
  ["a visit that names its place", (c) => c.source("itineraries", (d) => (journey(d)[0].place = "Atlantis")), /place is not a field/],
  ["a way from no place", (c) => c.source("geography", (d) => (d.connections[0].from_id = "atlantis")), /unknown places "atlantis"/],
  ["a place in no theatre", (c) => c.source("geography", (d) => (d.places[0].theater_id = "nowhere")), /"nowhere", which is not in theaters/],
  ["a place inside itself", (c) => c.source("geography", (d) => (d.places[0].within_id = d.places[0].id)), /leads back to/],
  ["two places inside each other", (c) => c.source("geography", (d) => ([d.places[0].within_id, d.places[1].within_id] = [d.places[1].id, d.places[0].id])), /leads back to/],
  ["a region with an unknown place", (c) => c.source("geography", (d) => d.regions[0].place_ids.push("nope")), /"nope", which is not in places/],
  ["a journey by nobody", (c) => c.source("itineraries", (d) => (d.itineraries[0].traveler_ids = ["nobody"])), /"nobody", which is not in entities/],
  ["a person of no house", (c) => c.source("entities", (d) => (d.entities[0].house_id = "nohouse")), /"nohouse", which is not in houses/],
  ["a tie to nobody", (c) => c.source("entities", (d) => (d.relationships[0].to_id = "nobody")), /"nobody", which is not in entities/],
  ["a marriage to nobody", (c) => c.source("entities", (d) => (d.unions[0].partner_ids[0] = "nobody")), /"nobody", which is not in entities/],
  ["an event on no track", (c) => c.source("chronology", (d) => (d.events[0].track_id = "notrack")), /"notrack", which is not in tracks/],
  ["an event in no era", (c) => c.source("chronology", (d) => (d.events[0].era_id = "noera")), /"noera", which is not in eras/],
  ["an event with a stranger", (c) => c.source("chronology", (d) => (d.events[0].people = [{ entity_id: "nobody" }])), /"nobody", which is not in entities/],
  ["an event of another book", (c) => c.source("chronology", (d) => (d.events[0].work_ids = ["war-and-peace"])), /unknown volumes "war-and-peace"/],
  ["an event named by title", (c) => c.source("chronology", (d) => (d.events[0].books = ["War and Peace"])), /books is not a field/],
  ["a link to no event", (c) => c.source("chronology", (d) => (d.links[0].to_id = "noevent")), /"noevent", which is not in events/],
  ["a frame in a unit that is not there", (c) => c.source("chronology", (d) => (d.frame_interruptions[0].unit = "u999")), /do not cite its unit u999/],
  ["a frame that interrupts nothing", (c) => c.source("chronology", (d) => (d.frame_interruptions[0].interrupts_event_id = "noevent")), /"noevent", which is not in events/],
  ["a link to no item", (c) => c.source("structures", (d) => (d.links[0].to_id = "noitem")), /"noitem", which is not in items/],
  ["an item under no reading", (c) => c.source("structures", (d) => (d.items[0].hypothesis_ids = ["nohyp"])), /"nohyp", which is not in hypotheses/],
  ["an owner without a record", (c) => c.source("structures", (d) => (d.custody_chains[0].transitions[0].from = { id: "nobody", label: "Nobody" })), /"nobody", which is not in entities/],
  ["an owner who is only a name", (c) => c.source("structures", (d) => (d.custody_chains[0].transitions[0].from = { label: "Somebody" })), /fits none of/],
  ["a link to no sheet", (c) => c.source("itineraries", (d) => (journey(d)[0].links = [{ label: "x", hash: "#nosheet?event=nope" }])), /leads to no sheet/],
  ["a link to a missing event", (c) => c.source("itineraries", (d) => (journey(d)[0].links = [{ label: "x", hash: `#${CLOCK}?event=nope` }])), /leads to no event/],
  ["two visits with one id", (c) => c.source("itineraries", (d) => { journey(d)[1].id = journey(d)[0].id; journey(d)[1].place_id = journey(d)[0].place_id; }), /is used twice/],
  ["two ways with one id", (c) => c.source("geography", (d) => (d.connections[1].id = d.connections[0].id)), /is used twice/],
  ["two ties with one id", (c) => c.source("entities", (d) => (d.relationships[1].id = d.relationships[0].id)), /is used twice/],
  ["two places with one name", (c) => c.source("geography", (d) => (d.places[1].name = d.places[0].name)), /rename one or list it in shared_names/],
  ["a chapter that is not in the book", (c) => c.source("itineraries", (d) => (journey(d)[0].locator = "Ch. 999, pp. 9000–9001")), /Ch\. 999 is not in/],
  ["a page of another chapter", (c) => { c.source("manifest", (d) => d.volumes.forEach((v) => (v.units[0].pages = [1, 9]))); c.source("itineraries", (d) => (journey(d)[0].locator = "Ch. 1, p. 200")); }, /page 200 is not in Ch\. 1/],
  ["a page of an edition without printed pages", (c) => c.source("itineraries", (d) => (journey(d)[0].locator = "Ch. 1, p. 20")), /page 20 cannot be checked/],
  ["a visit that cites another book", (c) => c.source("itineraries", (d) => (journey(d)[0].refs = [d.itineraries.at(-1).visits.at(-1).refs[0]])), /name different units|cites nothing in/],
  ["one story order for every scene", (c) => { for (const [file, list] of [["scenes", "scenes"], ["chronology", "events"]]) c.source(file, (d) => d[list].forEach((e) => (e.story_order = 1))); }, /share story_order 1/],
  ["an event out of step with its scene", (c) => c.source("chronology", (d) => (d.events[0].story_order += 50)), /differs from its scene/],
  ["coverage typed in", (c) => c.source("citations", (d) => (d.unit_coverage = { u1: { covered: true } })), /unit_coverage is not a field/],
  ["chapters nobody cites", (c) => { const extra = Array.from({ length: 9 }, (_, i) => `extra-${i}`); c.source("citations", (d) => { const [first] = Object.values(d.sources); extra.forEach((id) => (d.sources[id] = `${first} ${id}`)); }); c.source("manifest", (d) => extra.forEach((id) => d.volumes[0].units.push({ unit: id, label: `Extra ${id}`, title: "Extra", cite_id: id }))); }, /records cite 24 of 33 units/],
  ["all units but one gone", (c) => c.source("manifest", (d) => (d.volumes[0].units = d.volumes[0].units.slice(0, 1))), /is not in/],
  ["a volume without units", (c) => c.source("manifest", (d) => (d.volumes[0].units = [])), /is not in/],
  ["unlisted coordinates", (c) => c.source("geography", (d) => Object.assign(d.places[0], { cx: 12, coords: [12, 30] })), /cx is not a field/],
  ["unlisted colours", (c) => c.source("geography", (d) => Object.assign(d.places[0], { ink: "rebeccapurple", tone: "oklch(60% .1 30)" })), /ink is not a field/],
  ["a polyline", (c) => c.source("geography", (d) => (d.places[0].outline = "120,40 180,60 220,95")), /outline is not a field/],
  ["a misspelled field", (c) => c.source("entities", (d) => (d.relationships[0].locater = "Ch. 1")), /locater is not a field/],
  ["a tie without evidence", (c) => c.source("entities", (d) => { for (const key of ["refs", "locator", "note"]) delete d.relationships[0][key]; }), /lacks/],
  ["a note on a way without evidence", (c) => c.source("geography", (d) => { const way = d.connections.find((w) => w.note); delete way.refs; delete way.locator; }), /a note needs a locator and refs/],
  ["a way nobody takes and nobody explains", (c) => c.source("geography", (d) => d.connections.push({ id: "new", from_id: d.places[0].id, to_id: d.places.at(-1).id, directed: false })), /no journey takes this way/],
  ["one empty sentence for many ways", (c) => c.source("geography", (d) => { const name = new Map(d.places.map((p) => [p.id, p.name])); d.connections.slice(0, 5).forEach((w) => Object.assign(w, { note: `A road from ${name.get(w.from_id)} to ${name.get(w.to_id)}.`, locator: "NB Ch. 1", refs: ["nb-ch01"] })); }), /leave the note out/],
  ["a scene without a place or a reason", (c) => c.source("scenes", (d) => { const s = d.scenes.find((one) => one.place_ids); delete s.place_ids; }), /names no place/],
  ["a local path", (c) => c.source("entities", (d) => (d.entities[0].note = "Read from /home/someone/books.")), /a local path/],
  ["an ebook file name", (c) => c.source("entities", (d) => (d.entities[0].note = "Read from night-born.epub.")), /an ebook file name/],
  ["a sheet that prints a new fact", (c) => c.sheet(`${CLOCK}/geography`, (d) => Object.assign(d.events[0], { note: "A fact found nowhere in sources.", name: "Invented event name" })), /prints "Invented event name"/],
  ["a new place on a map", (c) => c.sheet(`${FIRST}/places`, (d) => (d.settlements.Atlantis = { at: [1, 1] })), /draws "Atlantis"/],
  ["a new place the sheet file allows", (c) => { c.sheet(`${FIRST}/places`, (d) => (d.settlements.Atlantis = { at: [1, 1] })); c.source(`sheets/${FIRST}`, (d) => (d.scope.place_names = ["Atlantis"])); }, /place_names is not a field/],
  ["a new road on the terrain", (c) => c.sheet(`${FIRST}/land`, (d) => (d.roads[0].name = "Highway of Atlantis")), /prints "Highway of Atlantis"/],
  ["a fact typed into a renderer", (c) => fs.appendFileSync(path.join(c.generatorsDir, G, "timeline.js"), '\nconst NOTE = { name: "Duel at Dawn", note: "The hero dies at dawn beside the northern gate." };\n'), /types "Duel at Dawn"/],
  ["a renderer that never loads sources", (c) => fs.writeFileSync(path.join(c.generatorsDir, G, "extra.js"), "module.exports = { places: {} };\n"), /extra\.js: never loads sources/],
  ["a missing sheet", (c) => fs.rmSync(path.join(c.dataDir, CLOCK), { recursive: true }), /the sheet is missing/],
];

for (const [name, plant, answer] of PLANTED) {
  test(`check-sources catches ${name}`, (t) => {
    const c = copy(t);
    plant(c);
    const report = c.check();
    assert.equal(report.ok, false);
    assert.match(report.errors.join("\n"), answer);
  });
}

test("the untouched copy passes, and its generator writes the same bytes", (t) => {
  const c = copy(t);
  const report = c.check({ generate: true });
  assert.deepEqual(report.errors, []);
  for (const [what, n] of Object.entries(report.results[0].counts)) assert.ok(n > 0, `${what} is ${n}`);
});

test("a sheet edited by hand, even with words from sources, differs from its generator", (t) => {
  const c = copy(t);
  c.sheet(`${CLOCK}/geography`, (d) => ([d.events[0].note, d.events[1].note] = [d.events[1].note, d.events[0].note]));
  assert.deepEqual(c.check().errors, []);
  assert.match(c.check({ generate: true }).errors.join("\n"), /geography\.json: differs from what the generator writes/);
});

test("a check that looked at nothing fails", (t) => {
  const c = copy(t);
  fs.writeFileSync(path.join(c.sourcesDir, "registry.json"), JSON.stringify({ version: 1, groups: {} }));
  assert.match(checkSources({ sourcesDir: c.sourcesDir, generate: false }).errors.join(), /no group was checked/);
});

test("an event in a year its people did not live warns", (t) => {
  const c = copy(t);
  c.source("entities", (d) => (d.entities.find((e) => e.id === "damien-vryce").dates = "1200–1250"));
  c.source("chronology", (d) => { const e = d.events.find((one) => one.people?.some((p) => p.entity_id === "damien-vryce" && !p.role)); e.calendar_date = "Year 1900 A.S."; });
  assert.match(c.check().warnings.join("\n"), /lived 1200–1250; is the role right/);
});

// ---- the schemas -----------------------------------------------------------------

test("every object in the schemas is closed, except ext", () => {
  const dir = path.join(ROOT, "sources/schema");
  const open = [];
  const visit = (node, at) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "object" && node.additionalProperties === undefined) open.push(at);
    for (const [key, value] of Object.entries(node)) visit(value, `${at}/${key}`);
  };
  for (const file of fs.readdirSync(dir)) visit(read(path.join(dir, file)), file);
  assert.deepEqual(open, ["structures.schema.json/$defs/item/properties/ext"]);
});

test("the schema checker reports each problem with its path and refuses unknown keywords", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "schema-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const put = (name, schema) => fs.writeFileSync(path.join(dir, `${name}.schema.json`), JSON.stringify(schema));
  put("base", { $defs: { id: { type: "string", pattern: "^[a-z]+$" } } });
  put("list", {
    type: "object", required: ["items"], additionalProperties: false,
    properties: { items: { type: "array", minItems: 1, uniqueItems: true, items: { $ref: "base.schema.json#/$defs/id" } }, n: { type: "integer", minimum: 1 }, kind: { enum: ["a", "b"] }, one: { anyOf: [{ required: ["x"] }, { required: ["y"] }] } },
  });
  put("odd", { type: "object", patternProperties: {} });
  const validate = loadSchemas(dir);
  assert.deepEqual(validate("list", { items: ["a", "b"], n: 2, kind: "a", one: { y: 1 } }), []);
  assert.deepEqual(validate("list", { items: ["a", "A", "a"], n: 0.5, kind: "c", extra: 1, one: {} }).length, 7);
  assert.match(validate("list", {})[0], /^\$ lacks items$/);
  assert.match(validate("list", { items: ["ok", "NO"] })[0], /^\$\.items\[1\] "NO" does not match/);
  assert.throws(() => validate("odd", {}), /does not know the keyword patternProperties/);
});

test("docs/sources.md lists the records as the schemas have them", () => {
  const text = fs.readFileSync(path.join(ROOT, "docs/sources.md"), "utf8");
  assert.equal(documentRecords(text), text, "run node tools/check-sources.js --write-docs");
  assert.match(text, /^scene: id work_id unit/m);
});

// ---- the loader ------------------------------------------------------------------

const tiny = () => ({
  group: "tiny",
  manifest: { volumes: [
    { work_id: "one", title: "First Book", order: 1, story_order: 2, short_names: ["B1"], units: [{ unit: "c1", label: "Ch. 1", title: "Chapter 1", cite_id: "one-1", pages: [1, 9] }, { unit: "c2", label: "Ch. 2", title: "Chapter 2", cite_id: "one-2", pages: [11, 20] }] },
    { work_id: "two", title: "Second Book", order: 2, story_order: 1, short_names: ["B2"], units: [{ unit: "c1", label: "Ch. 1", title: "Chapter 1", cite_id: "two-1" }, { unit: "end", label: "Epilogue", title: "Epilogue", cite_id: "two-end" }] },
  ] },
});
const indexed = (g) => ({ ...g, byId: { volumes: new Map(g.manifest.volumes.map((v) => [v.work_id, v])) }, unitOf: new Map(g.manifest.volumes.flatMap((v) => v.units.map((u) => [u.cite_id, { ...u, work_id: v.work_id }]))) });

test("reveal: a thing exists from its first volume and its text is safe after its last", () => {
  const g = indexed(tiny());
  assert.deepEqual(S.revealOf(g, { refs: ["two-end", "one-1"] }), { exists: "First Book", text: "Second Book" });
  assert.deepEqual(S.revealOf(g, { refs: ["one-1"] }), { exists: "First Book", text: "First Book" });
  assert.deepEqual(S.revealOf(g, { refs: ["one-1"], reveal_work_id: "two" }), { exists: "First Book", text: "Second Book" });
  assert.equal(S.revealOf(g, { refs: ["elsewhere"] }), null);
  g.manifest.volumes.pop();
  assert.equal(S.revealOf(g, { refs: ["one-1"] }), null, "one volume has nothing to hold back");
});

test("locators are read against the units and pages of their volume", () => {
  const look = makeLocatorReader(tiny());
  const units = (text, works = []) => [...look(text, works).units];
  assert.deepEqual(units("Ch. 1–2, pp. 5–12", ["one"]), ["one-1", "one-2"]);
  assert.deepEqual(units("B1 Ch. 2; B2 Ch. 1, Epilogue", ["one"]), ["one-2", "two-1", "two-end"]);
  assert.deepEqual(look("Ch. 1, p. 10", ["one"]).problems, [], "a blank page after a chapter belongs to it");
  assert.match(look("Ch. 1, p. 12", ["one"]).problems[0], /page 12 is not in Ch\. 1/);
  assert.match(look("Ch. 3", ["one"]).problems[0], /Ch\. 3 is not in one/);
  assert.match(look("Epilogue", ["one"]).problems[0], /Epilogue is not in one/);
  assert.match(look("Ch. 2–1", ["one"]).problems[0], /backwards/);
});

test("a name two places share throws unless it is declared, and then only ids work", (t) => {
  const c = copy(t);
  let ids;
  c.source("geography", (d) => { d.places[1].name = d.places[0].name; ids = [d.places[0].id, d.places[1].id]; });
  const load = () => S.loadSourceGroup(G, { sourcesDir: c.sourcesDir });
  assert.throws(load, /rename one or list it in shared_names/);
  let name;
  c.source("geography", (d) => { name = d.places[0].name; d.shared_names = [{ name, ids }]; });
  assert.throws(() => load().placeByName.get(name), /is shared by .*; use an id/);
});

test("sliceSource keeps one volume and what rests on it", () => {
  const g = S.loadSourceGroup(G);
  const part = S.sliceSource(g, { work_ids: ["dominion"] });
  assert.deepEqual(part.manifest.volumes.map((v) => v.work_id), ["dominion"]);
  assert.ok(part.scenes.scenes.length > 0 && part.scenes.scenes.every((s) => s.work_id === "dominion"));
  assert.ok(part.entities.entities.length > 0 && part.entities.entities.length < g.entities.entities.length);
  assert.throws(() => S.sliceSource(g, { work_ids: ["nope"] }), /unknown work_id/);
});

test("a wrong caption or road id throws", () => {
  const g = S.loadSourceGroup("war-worlds");
  const { say, road } = S.sheetWords(g, "war-worlds");
  assert.equal(road("road-great-northern-railway"), "Great Northern Railway");
  assert.throws(() => say("nope"), /has no "nope"/);
  assert.throws(() => road("nope"), /unknown road/);
});

test("citations resolve in order and an unknown one throws", () => {
  const g = { group: "tiny", citations: { sources: { a: "A. Author, Book (Press, 2001), Ch. 1", b: "A. Author, Book (Press, 2001), Ch. 2" } } };
  const index = S.buildSourceIndex(g, []);
  assert.deepEqual(index.refs(["b", "a", "b"]), [0, 1]);
  assert.deepEqual(index.list, [g.citations.sources.b, g.citations.sources.a]);
  assert.throws(() => index.refs(["nope"]), /Unknown citation/);
  assert.throws(() => S.resolveCitations(g, ["nope"]), /Unknown citation/);
  assert.equal(isValidCitation(g.citations.sources.a), true);
  assert.equal(isValidCitation("Ch. 1"), false);
});

test("the guard finds visual keys, SVG paths and colours, and lets real places through", () => {
  const found = (value) => S.findVisualViolations(value).length;
  assert.equal(found({ places: [{ id: "a", real_geo: { lat: 51.5, lon: -0.1, basis: "London" } }] }), 0);
  assert.ok(found({ at: [1, 2] }));
  assert.ok(found({ note: "M 10 20 L 30 40 Z" }));
  assert.ok(found({ note: "#ffcc00" }));
  assert.ok(found({ real_geo: { lat: 120, lon: 0, basis: "x" } }));
  assert.throws(() => S.validateNonVisualTree({ x: 1 }), /Non-visual source violation/);
});

// ---- what the readers get ----------------------------------------------------------

test("sheets carry the ids and evidence of their records", () => {
  for (const group of groups) {
    const g = S.loadSourceGroup(group);
    const titles = new Set(g.manifest.volumes.map((v) => v.title));
    for (const id of Object.keys(g.sheets)) {
      const geography = read(path.join(ROOT, "data", id, "geography.json"));
      for (const node of geography.nodes || []) assert.equal(node.entity_id, node.id, `${id} ${node.id}`);
      for (const line of [...(geography.unions || []), ...(geography.edges || [])]) {
        assert.ok(line.locator && line.refs.length, `${id}: ${line.note} has no evidence`);
        for (const n of line.refs) assert.ok(geography.sources[n], `${id}: citation ${n}`);
      }
      for (const e of geography.events || []) for (const place of e.place_ids || []) assert.ok(g.byId.places.has(place), `${id} ${e.id} ${place}`);
      const marked = [...(geography.nodes || []), ...(geography.edges || []), ...(geography.events || []), ...(geography.chart === "diagram" ? geography.spec : [])].filter((r) => r.reveal);
      if (titles.size > 1 && (geography.nodes || geography.events)) assert.ok(marked.length, `${id} reveals nothing by volume`);
      for (const r of marked) assert.ok(titles.has(r.reveal), `${id}: ${r.reveal} is no volume`);
      if (titles.size === 1) assert.equal(marked.length, 0, `${id} has one volume`);
      const names = read(path.join(ROOT, "data", id, "places.json")).ids || {};
      for (const place of Object.values(names)) assert.ok(g.byId.places.has(place), `${id} ${place}`);
    }
  }
});

test("the engine still reads every tagged sheet", () => {
  const { compile } = require("../tools/data");
  const ids = groups.flatMap((group) => S.loadRegistry().groups[group].sheets);
  const { worlds } = compile({ ids });
  assert.deepEqual(worlds.map((w) => w.id).sort(), [...ids].sort());
});

// ---- the way here from version 1 -----------------------------------------------------

test("the migration joins names to ids, and stops at a name two places share or a field it does not know", () => {
  const { migrate } = require("../tools/migrate-sources");
  const place = (id, name) => ({ id, name, theater: "land", kind: "town", estimated: false, visited_in_text: true, note: "A town.", locator: "Ch. 1", refs: ["c1"] });
  const person = (id, name) => ({ id, name, kind: "person", note: "A person.", locator: "Ch. 1", refs: ["c1"] });
  const v1 = () => ({
    manifest: { version: 1, group: "tiny", subject: "memory", title: "Tiny", author: "A. Author", volumes: [{ work_id: "one", title: "One", unit_count: 1 }], sheets: [{ sheet_id: "tiny", chart: "map", name: "Tiny", file: "tiny/map.json" }] },
    citations: { version: 1, sources: { c1: "A. Author, One (Press, 2001), Ch. 1" } },
    entities: { version: 1, houses: [], entities: [person("ann", "Ann"), person("bob", "Bob")], unions: [], relationships: [{ id: "r1", from: "ann", to: "bob", kind: "bond", label: "friends", note: "They are friends.", locator: "Ch. 1", refs: ["c1"] }] },
    geography: { version: 1, theaters: [], places: [place("a", "Ayton"), place("b", "Beeton")], connections: [{ id: "w1", from: "Ayton", to: "Beeton", directed: false }], regions: [] },
    itineraries: { version: 1, books: [] },
    chronology: { version: 1, refs: ["c1"], calendar_basis: "None.", uncertainty_note: "None.", eras: [], tracks: [], spans: [], events: [], links: [] },
    structures: { version: 1, custody_chains: [], epistemic_threads: [], hypotheses: [], systems_and_motifs: [] },
    sheets: { tiny: { version: 1, sheet_id: "tiny", group: "tiny", title: "Tiny", name: "Tiny", scope: {} } },
  });
  const units = { volumes: [{ work_id: "one", author: "A. Author", order: 1, story_order: 1, units: [{ unit: "ch01", label: "Ch. 1", title: "Chapter 1", cite_id: "c1" }] }] };
  const out = migrate(v1(), units);
  assert.deepEqual([out.geography.connections[0].from_id, out.geography.connections[0].to_id], ["a", "b"]);
  assert.deepEqual([out.entities.relationships[0].from_id, out.entities.relationships[0].to_id], ["ann", "bob"]);
  assert.equal(out.manifest.volumes[0].units[0].cite_id, "c1");
  const twins = v1();
  twins.geography.places.push(place("a-two", "Ayton"));
  assert.throws(() => migrate(twins, units), /Ayton/);
  const odd = v1();
  odd.geography.places[0].surprise = 1;
  assert.throws(() => migrate(odd, units), /surprise/);
});
