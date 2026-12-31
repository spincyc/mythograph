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
