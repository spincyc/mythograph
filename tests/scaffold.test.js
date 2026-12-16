const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { compile } = require("../tools/data");
const { geometry } = require("../engine/geography");

const root = path.resolve(__dirname, "..");
const travel = path.join(root, "research/expansion-v5/mandeville.json");
const read = file => fs.readFileSync(file, "utf8");

function workspace(t) {
  const scratch = path.join(root, ".scratch");
  fs.mkdirSync(scratch, { recursive: true });
  const dir = fs.mkdtempSync(path.join(scratch, "scaffold-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function run(starter, out, id, ...flags) {
  return spawnSync(process.execPath, [
    path.join(root, "tools/scaffold.js"), "--starter", starter, "--out", out, "--id", id, ...flags,
  ], { encoding: "utf8" });
}

test("a travel starter compiles independently and gives byte-identical drafts after JSON key reordering", t => {
  const dir = workspace(t);
  const live = path.join(root, "data/collection.json");
  const before = read(live);
  const reordered = path.join(dir, "reordered.json");
  const input = JSON.parse(read(travel));
  input.selfCheck = 'throw new Error("do not run starter checks")';
  fs.writeFileSync(reordered, JSON.stringify(input, (_, value) =>
    value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).reverse()) : value));

  const out = path.join(dir, "first");
  const again = path.join(dir, "second");
  fs.mkdirSync(out);
  for (const [file, dest] of [[travel, out], [reordered, again]]) {
    const result = run(file, dest, "pilot", "--timeline", "--genealogy");
    assert.equal(result.status, 0, result.stderr);
  }
  assert.equal(read(live), before);
  const snapshot = folder => Object.fromEntries(fs.globSync("**/*.json", { cwd: folder }).map(name => [name, read(path.join(folder, name))]));
  const files = snapshot(out);
  assert.deepEqual(snapshot(again), files);
  for (const name of ["map", "geography", "places", "land", "passages", "vol-01"]) {
    assert.ok(files["pilot/" + name + ".json"].endsWith("\n"));
  }
  const { worlds } = compile({ spec: path.join(out, "collection.json") });
  assert.deepEqual(worlds.map(w => w.id), ["pilot", "pilot-timeline", "pilot-genealogy"]);
  const [land, time, family] = worlds;
  const shape = geometry(JSON.parse(files["pilot/map.json"]), path.join(out, "pilot/map.json"));
  assert.deepEqual(shape.places, land.places);
  assert.equal(land.geography.allEstimated, true);
  const route = land.books[0].routes[2];
  assert.deepEqual(route.stops, input.plates[0].routes[2]);
  assert.equal(land.books[0].sources[route.refs[0]], input.source.url);
  assert.match(route.note, /1848–1855.*1924–1937/);
  assert.equal(time.geography.events.find(e => e.id === "depart").date, "St Michael 1322");
  assert.deepEqual(family.geography.edges.filter(e => e.kind === "parent" && e.from === "rachel").map(e => e.to),
    ["joseph", "benjamin"]);
  assert.ok(!family.geography.nodes.some(n => n.id === "jaffa"));
});

test("the normalized workbench itinerary retains dates and directed family pairs", t => {
  const dir = workspace(t);
  const file = path.join(dir, "fixture.json");
  const out = path.join(dir, "draft");
  const { fixture } = require("../research/ux-v3/authoring-workbench.json");
  fs.writeFileSync(file, JSON.stringify(fixture));
  const result = run(file, out, fixture.root, "--timeline", "--genealogy");
  assert.equal(result.status, 0, result.stderr);
  const [land, time, family] = compile({ spec: path.join(out, "collection.json") }).worlds;
  assert.deepEqual(land.books[0].routes[0].stops, fixture.route);
  assert.deepEqual(time.geography.events.map(e => e.date), ["1322", "1356"]);
  assert.deepEqual(family.geography.edges.map(e => [e.from, e.to]), fixture.relations);
  assert.deepEqual(family.geography.nodes.find(n => n.id === "rachel").at, fixture.people.rachel);
});

test("a gazetteer without an itinerary yields independent pins and only a land sheet by default", t => {
  const out = path.join(workspace(t), "draft");
  const starter = path.join(root, "research/expansion-v3/king-lear.json");
  const result = run(starter, out, "lear");
  assert.equal(result.status, 0, result.stderr);
  const { worlds } = compile({ spec: path.join(out, "collection.json") });
  assert.equal(worlds.length, 1);
  const book = worlds[0].books[0];
  assert.deepEqual(book.routes.map(r => r.stops), JSON.parse(read(starter)).places.map(p => [p.label]));
  assert.deepEqual(book.routes[0].refs, [0]);
});

test("a return visit survives route import and keyed sources resolve to local book indices", t => {
  const dir = workspace(t);
  const file = path.join(dir, "starter.json");
  const out = path.join(dir, "draft");
  const stops = ["Île", "Port", "Île"];
  const source = "https://example.org/text";
  fs.writeFileSync(file, JSON.stringify({
    title: "A return", sources: { text: source, commentary: "https://example.org/notes" },
    routes: [{ name: "Homecoming", stops, sources: ["text"] }],
    events: [{ id: "arrival", name: "Arrival", date: [null, 4, 19], sources: ["text"] }],
  }));
  const result = run(file, out, "return-1", "--timeline");
  assert.equal(result.status, 0, result.stderr);
  const [world, time] = compile({ spec: path.join(out, "collection.json") }).worlds;
  assert.equal(time.geography.events[0].date, "?-4-19");
  const [book] = world.books;
  assert.deepEqual(book.routes[0].stops, stops);
  assert.deepEqual(book.routes[0].refs, [1]);
  assert.equal(book.sources[1], source);
  assert.equal(Object.keys(world.places.settlements).length, 2);
});

test("invalid slugs, occupied paths, symlinks and unresolved references leave no partial drafts", t => {
  const dir = workspace(t);
  const out = path.join(dir, "draft");
  const file = path.join(dir, "starter.json");
  const link = path.join(dir, "link");
  const invalid = JSON.stringify({ title: "Test", source: "https://example.org/",
    routes: [{ name: "Return", stops: ["A", "B", "A"], refs: [1] }] });
  fs.writeFileSync(file, invalid);
  fs.symlinkSync(dir, link, "dir");
  for (const [result, error] of [
    [run(travel, out, "../escape"), /--id/],
    [run(travel, dir, "pilot"), /empty/],
    [run(travel, path.join(link, "draft"), "pilot"), /symlink/],
    [run(file, out, "pilot"), /bad source index 1/],
  ]) {
    assert.equal(result.status, 1);
    assert.match(result.stderr, error);
  }
  assert.equal(read(file), invalid);
  assert.deepEqual(fs.readdirSync(dir).sort(), ["link", "starter.json"]);
});
