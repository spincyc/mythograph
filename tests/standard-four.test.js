const assert = require("node:assert/strict");
const { test } = require("node:test");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const { compile } = require("../engine/spec");

test("a fourth-standard sheet opts in explicitly and the painter receives its standard", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "plate-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(__dirname, "../data/treasure-island"), dir, { recursive: true });
  const spec = path.join(dir, "map.json");
  const map = JSON.parse(fs.readFileSync(spec, "utf8"));
  const read = (standard) => {
    fs.writeFileSync(spec, JSON.stringify({ ...map, standard }));
    return compile({ spec }).worlds[0].geography.standard;
  };
  assert.equal(read(4), 4);
  for (const other of [5, "4", 2]) assert.throws(() => read(other), /standard 3 or 4/);
});

test("a fourth-standard ruler takes its unit and its cited ticks from the book", () => {
  const { geometry } = require("../engine/geography");
  const file = path.resolve(__dirname, "../data/treasure-island-timeline/map.json");
  const geography = structuredClone(require("../data/treasure-island-timeline/geography.json"));
  const read = () => geometry({ ...require(file), geography, standard: 4 }, file).geography;
  for (const era of geography.eras) era.clock = "order";
  geography.axis.measures = "Story order · no time scale";
  delete geography.scale;
  geography.events.forEach((event, i) => { event.name = String(i + 1); });
  for (const tick of geography.axis.ticks) tick.refs = [0];
  assert.equal(read().eras[0].clock, "order");
  assert.deepEqual(read().axis.ticks[0].refs, [0]);
  geography.eras[0].clock = "chapters";
  assert.throws(read, /unit of time/);
  geography.eras[0].clock = "order";
  geography.axis.ticks[0].refs = [geography.sources.length];
  assert.throws(read, /source index/);
});

test("sets address existing, distinct layers of this sheet only", () => {
  const { geometry } = require("../engine/geography");
  const file = path.resolve(__dirname, "../data/treasure-island/map.json");
  const geography = structuredClone(require("../data/treasure-island/geography.json"));
  const read = () => geometry({ ...require(file), geography, standard: 4 }, file).geography;
  const [a, b] = geography.overlays;
  const set = { id: "both", label: "Both", layer_ids: [b.id, a.id] };
  geography.sets = [set];
  assert.deepEqual(read().sets, [set]);
  set.layer_ids.push("another-plate");
  assert.throws(read, /unknown layer/);
  set.layer_ids[2] = b.id;
  assert.throws(read, /duplicate/);
});

test("principal names have room to lead an open table, without resizing older cards", () => {
  const { geometry } = require("../engine/geography");
  const file = path.resolve(__dirname, "../data/treasure-island-company/map.json");
  const geography = structuredClone(require("../data/treasure-island-company/geography.json"));
  const read = () => geometry({ ...require(file), geography, standard: 4 }, file).geography;
  geography.nodes[0].size = 32;
  assert.equal(read().nodes[0].size, 32);
  geography.nodes[0].size = 33;
  assert.throws(read, /size/);
});
