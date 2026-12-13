const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { getRelief } = require("../engine/relief");
const land = require("../data/urth/land.json");

const root = path.join(__dirname, "..");
const stock = fs.readFileSync(path.join(root, "assets/urth.jpg"));
const offline = { python: "no-python-for-this-test" };
const missingPython = /Install requirements\.txt and set PYTHON/;

// Isolate renderer changes and damaged cache entries from the real assets.
function fixture(t) {
  const scratch = path.join(root, ".scratch/terrain_cache");
  fs.mkdirSync(scratch, { recursive: true });
  const dir = fs.mkdtempSync(path.join(scratch, "case-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const file of ["engine/relief.js", "tools/relief.py", "requirements.txt", "assets/relief-cache.json"])
    fs.cpSync(path.join(root, file), path.join(dir, file));
  return { dir, render: require(path.join(dir, "engine/relief")).getRelief };
}

test("flat land needs no raster, and vector layers do not invalidate terrain", () => {
  assert.equal(getRelief({ ridges: [], rivers: [] }, offline), null);
  assert.deepEqual(getRelief({ rivers: land.rivers, ridges: land.ridges }, offline), stock);
});

test("cached relief requires matching geometry, renderer and JPEG bytes", (t) => {
  const { dir, render } = fixture(t);
  const image = path.join(dir, "assets/urth.jpg");
  assert.throws(() => render(land, offline), missingPython);
  fs.writeFileSync(image, stock.subarray(0, 32));
  assert.throws(() => render(land, offline), missingPython);
  fs.writeFileSync(image, stock);
  assert.deepEqual(render(land, offline), stock);
  for (const layer of ["ridges", "rivers"]) {
    const changed = structuredClone(land);
    changed[layer][0][0][0] += 1;
    assert.throws(() => render(changed, offline), missingPython);
    assert.throws(() => render({ [layer]: land[layer] }, offline), missingPython);
  }
  const pins = path.join(dir, "requirements.txt");
  fs.appendFileSync(pins, "\nPillow==0\n");
  assert.throws(() => render(land, offline), missingPython);
  fs.copyFileSync(path.join(root, "requirements.txt"), pins);
  fs.appendFileSync(path.join(dir, "tools/relief.py"), "\n# renderer change\n");
  assert.throws(() => render(land, offline), missingPython);
});

test(
  "fresh renders match the prebuilt JPEG and repair the local cache",
  {
    skip: !process.env.PYTHON && "Set PYTHON to an interpreter with requirements.txt installed",
  },
  (t) => {
    const { dir, render } = fixture(t);
    const cacheDir = path.join(dir, "generated");
    const bytes = render(land, { cacheDir });
    assert.deepEqual(bytes, stock);
    assert.deepEqual(render(land, { cacheDir, ...offline }), bytes);
    const file = fs.readdirSync(cacheDir).find((file) => file.endsWith(".jpg"));
    fs.writeFileSync(path.join(cacheDir, file), "corrupt");
    assert.throws(() => render(land, { cacheDir, ...offline }), missingPython);
    fs.writeFileSync(path.join(dir, "assets/urth.jpg"), stock);
    assert.throws(() => render(land, { cacheDir, rebuild: true, ...offline }), missingPython);
    assert.deepEqual(render(land, { cacheDir, rebuild: true }), bytes);
    fs.unlinkSync(path.join(dir, "assets/urth.jpg"));
    assert.deepEqual(render(land, { cacheDir, ...offline }), bytes);
  },
);
