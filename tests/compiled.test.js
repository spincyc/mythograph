// The kept sheets of tools/compiled.js: equal to fresh ones, never old, and made again when damaged.
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const { compile } = require("../engine/spec"), { kept, key } = require("../tools/compiled"), tools = require("../tools/data");
const root = path.join(__dirname, ".."), id = "piranesi", home = path.join(root, ".build", "compiled");
const plain = value => JSON.parse(JSON.stringify(value));

test("a kept sheet is the sheet that a fresh compile gives", () => {
  const [fresh] = compile({ ids: [id] }).worlds;
  assert.deepEqual(plain(tools.compile({ ids: [id] }).worlds[0]), plain(fresh));
  assert.equal(kept(id, () => assert.fail("it was kept and compiled again")).id, id);
});

test("a changed file of the sheet gives another key", t => {
  const file = path.join(root, "data", id, "compiled-test.json"), before = key(id);
  t.after(() => fs.rmSync(file, { force: true }));
  fs.writeFileSync(file, "{}");
  assert.notEqual(key(id), before);
  fs.rmSync(file);
  assert.equal(key(id), before);
});

test("a damaged copy is compiled again", () => {
  const file = path.join(home, `${id}.${key(id)}.json`), whole = fs.readFileSync(file, "utf8");
  fs.writeFileSync(file, whole.slice(0, 900));
  let made = 0;
  kept(id, () => { made++; return compile({ ids: [id] }).worlds[0]; });
  assert.equal(made, 1);
  assert.equal(fs.readFileSync(file, "utf8"), whole);
});

test("a compile with its own engine, levels or register is never kept", () => {
  const world = compile({ ids: [id] }).worlds[0], file = path.join(home, `${id}.${key(id)}.json`), whole = fs.readFileSync(file, "utf8");
  fs.writeFileSync(file, JSON.stringify({ ...plain(world), name: "from the kept copy" }));
  try {
    assert.equal(tools.compile({ ids: [id] }).worlds[0].name, "from the kept copy");
    assert.equal(tools.compile({ ids: [id], allLevels: true }).worlds[0].name, world.name);
    assert.equal(tools.compile({ spec: path.join(root, "data", id, "map.json") }).worlds[0].name, world.name);
  } finally {
    fs.writeFileSync(file, whole);
  }
});
