const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { getRelief } = require("../engine/relief");
const land = require("../data/urth/land.json");

const root = path.join(__dirname, "..");
// Keep failures small. A byte-by-byte assertion diff for a multi-megabyte
// Buffer can exhaust a CI runner before it reports the mismatch.
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const offline = { python: "no-python-for-this-test" };
const missingPython = /Install requirements\.txt and set PYTHON/;
const fakeJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]);

function expectedKey(dir, payload) {
  const source = fs.readFileSync(path.join(dir, "tools/relief.py"), "utf8").replaceAll("\r\n", "\n");
  const dependencies = fs
    .readFileSync(path.join(dir, "requirements.txt"), "utf8")
    .split(/\r?\n/)
    .filter((line) => /^(numpy|pillow)==/i.test(line));
  return sha256(JSON.stringify([source, dependencies, JSON.stringify(payload)]));
}

// Isolate renderer changes, manifests and damaged cache entries from real assets.
function fixture(t) {
  const scratch = path.join(root, ".scratch/terrain_cache");
  fs.mkdirSync(scratch, { recursive: true });
  const dir = fs.mkdtempSync(path.join(scratch, "case-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const file of ["engine/relief.js", "tools/relief.py", "requirements.txt"])
    fs.cpSync(path.join(root, file), path.join(dir, file));
  fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
  fs.writeFileSync(path.join(dir, "assets/relief-cache.json"), "{}\n");
  return { dir, render: require(path.join(dir, "engine/relief")).getRelief };
}

test("flat land needs no raster, and vector layers / default options normalize cleanly", (t) => {
  assert.equal(getRelief({ ridges: [], rivers: [] }, offline), null);
  assert.equal(getRelief({ ridges: [], rivers: [], coast: land.coast, lakes: land.lakes }, offline), null);

  const { dir, render } = fixture(t);
  const simplePayload = { ridges: land.ridges, rivers: land.rivers };
  const key = expectedKey(dir, simplePayload);
  fs.writeFileSync(path.join(dir, "assets/simple.jpg"), fakeJpeg);
  fs.writeFileSync(
    path.join(dir, "assets/relief-cache.json"),
    JSON.stringify({ [key]: { file: "simple.jpg", sha256: sha256(fakeJpeg) } }),
  );
  assert.equal(sha256(render({ rivers: land.rivers, ridges: land.ridges }, offline)), sha256(fakeJpeg));
  assert.equal(
    sha256(
      render(
        { ridges: land.ridges, rivers: land.rivers, coast: [], lakes: [], forests: land.forests },
        { ...offline, climate: "north" },
      ),
    ),
    sha256(fakeJpeg),
  );
});

test("cached relief requires matching geometry, climate, renderer, pins and JPEG bytes", (t) => {
  const { dir, render } = fixture(t);
  const fullPayload = {
    ridges: land.ridges,
    rivers: land.rivers,
    coast: land.coast,
    lakes: land.lakes,
  };
  const key = expectedKey(dir, fullPayload);
  fs.writeFileSync(
    path.join(dir, "assets/relief-cache.json"),
    JSON.stringify({ [key]: { file: "urth.jpg", sha256: sha256(fakeJpeg) } }),
  );
  const image = path.join(dir, "assets/urth.jpg");

  // Missing or truncated cached JPEG forces a render.
  assert.throws(() => render(land, offline), missingPython);
  fs.writeFileSync(image, fakeJpeg.subarray(0, 4));
  assert.throws(() => render(land, offline), missingPython);

  // Intact manifest entry satisfies offline reads (default and explicit north).
  fs.writeFileSync(image, fakeJpeg);
  assert.equal(sha256(render(land, offline)), sha256(fakeJpeg));
  assert.equal(sha256(render(land, { ...offline, climate: "north" })), sha256(fakeJpeg));

  // Mutating any terrain-shaping geometry layer invalidates the cache key.
  for (const layer of ["ridges", "rivers", "coast", "lakes"]) {
    const changed = structuredClone(land);
    changed[layer][0][0][0] += 1;
    assert.throws(() => render(changed, offline), missingPython);
  }
  assert.throws(() => render({ ridges: land.ridges, rivers: land.rivers }, offline), missingPython);

  // Non-default climate profiles produce distinct cache keys.
  for (const climate of ["south", "bipolar", "none"]) {
    assert.throws(() => render(land, { ...offline, climate }), missingPython);
  }

  // Only numpy and Pillow pins affect the terrain cache key (not scipy or playwright).
  const pins = path.join(dir, "requirements.txt");
  fs.appendFileSync(pins, "\nplaywright==0.0.0\nscipy==0.0.0\n");
  assert.equal(sha256(render(land, offline)), sha256(fakeJpeg));
  fs.appendFileSync(pins, "\nPillow==0\n");
  assert.throws(() => render(land, offline), missingPython);
  fs.copyFileSync(path.join(root, "requirements.txt"), pins);

  // Editing relief.py invalidates the cache key.
  fs.appendFileSync(path.join(dir, "tools/relief.py"), "\n# renderer change\n");
  assert.throws(() => render(land, offline), missingPython);
});

test(
  "pure-NumPy relief.py renders deterministically and repairs the local cache",
  {
    skip: !process.env.PYTHON && "Set PYTHON to an interpreter with requirements.txt installed",
  },
  (t) => {
    const { dir, render } = fixture(t);
    const cacheDir = path.join(dir, "generated");
    const bytes = render(land, { cacheDir, climate: "south" });
    assert.ok(bytes.length > 500_000, `expected full JPEG, got ${bytes.length} bytes`);
    assert.equal(bytes.readUInt16BE(0), 0xffd8);
    assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9);
    const expectedHash = sha256(bytes);

    // Local cache serves the verified JPEG offline.
    assert.equal(sha256(render(land, { cacheDir, climate: "south", ...offline })), expectedHash);

    // Corrupting the cached JPEG invalidates the local entry.
    const file = fs.readdirSync(cacheDir).find((name) => name.endsWith(".jpg"));
    fs.writeFileSync(path.join(cacheDir, file), "corrupt");
    assert.throws(() => render(land, { cacheDir, climate: "south", ...offline }), missingPython);

    // Rebuilding produces bit-for-bit identical output and repairs the cache.
    const rebuilt = render(land, { cacheDir, climate: "south", rebuild: true });
    assert.equal(sha256(rebuilt), expectedHash);
    assert.equal(sha256(render(land, { cacheDir, climate: "south", ...offline })), expectedHash);
  },
);

test(
  "coast tapering, lake basins, and climate profiles (north, south, bipolar, none) behave as specified",
  {
    skip: !process.env.PYTHON && "Set PYTHON to an interpreter with requirements.txt installed",
  },
  () => {
    const script = `
import json, sys
import numpy as np
sys.path.insert(0, ${JSON.stringify(path.join(root, "tools"))})
import relief

# 1. Exactness of pure-NumPy Felzenszwalb-Huttenlocher EDT vs brute force.
rng = np.random.default_rng(7)
mask = (rng.random((64, 80)) > 0.04).astype(np.uint8)
got = relief.edt(mask)
fy, fx = np.nonzero(mask == 0)
yy, xx = np.mgrid[:64, :80]
ref = np.sqrt(((yy[:, :, None] - fy[None, None, :]) ** 2 + (xx[:, :, None] - fx[None, None, :]) ** 2).min(axis=2)).astype(np.float32)
assert float(np.max(np.abs(got - ref))) == 0.0, "EDT mismatch"

# 2. Coast and lake tapering tests on synthetic ridge crossing shoreline and lake.
base = {
    "ridges": [[[300, 480], [900, 480]]],
    "rivers": [[[700, 200], [700, 760]]],
}
with_coast = {
    **base,
    "coast": [[[500, 100], [1300, 100], [1300, 860], [500, 860]]],
}
with_lake = {
    **with_coast,
    "lakes": [[[760, 420], [880, 420], [880, 540], [760, 540]]],
}

z_base, s_base = relief.terrain(base, np.random.default_rng(2026))
z_coast, _ = relief.terrain(with_coast, np.random.default_rng(2026))
z_lake, _ = relief.terrain(with_lake, np.random.default_rng(2026))

# z is at 2 px per map unit (2800x1920): shoreline is x=500 -> col 1000, ridge y=480 -> row 960.
coastal_without = float(z_base[940:980, 990:1010].mean())
coastal_with = float(z_coast[940:980, 990:1010].mean())
inland_without = float(z_base[940:980, 1280:1320].mean())
inland_with = float(z_coast[940:980, 1280:1320].mean())
assert coastal_with < coastal_without * 0.45, f"coast did not taper ridge: {coastal_with} vs {coastal_without}"
assert inland_with > inland_without * 0.90, f"coast overly attenuated inland ridge: {inland_with} vs {inland_without}"

# Lake spans x=[760,880], y=[420,540] -> cols [1520,1760], rows [840,1080].
lake_without = float(z_coast[920:1000, 1580:1700].mean())
lake_with = float(z_lake[920:1000, 1580:1700].mean())
assert lake_with < lake_without * 0.35, f"lake did not flatten basin: {lake_with} vs {lake_without}"

# 3. Climate modes on painted output (small size for fast pixel verification).
def band_blue_minus_red(img):
    arr = np.asarray(img, dtype=np.float32)
    h = arr.shape[0]
    top = arr[:h // 6]
    mid = arr[5 * h // 12 : 7 * h // 12]
    bot = arr[5 * h // 6 :]
    cool = lambda b: float((b[:, :, 2] - b[:, :, 0]).mean())
    bright = lambda b: float(b.mean())
    return cool(top), cool(mid), cool(bot), bright(top), bright(bot)

imgs = {
    c: relief.paint(z_base, s_base, np.random.default_rng(2026), climate=c, size=(700, 480))
    for c in ("north", "south", "bipolar", "none")
}
nt, nm, nb, nbt, nbb = band_blue_minus_red(imgs["north"])
st, sm, sb, sbt, sbb = band_blue_minus_red(imgs["south"])
bt, bm, bb, bbt, bbb = band_blue_minus_red(imgs["bipolar"])
zt, zm, zb, zbt, zbb = band_blue_minus_red(imgs["none"])

assert nt > nb + 8 and nbt > nbb + 8, f"north frost not stronger at top: {(nt, nb, nbt, nbb)}"
assert sb > st + 8 and sbb > sbt + 8, f"south frost not stronger at bottom: {(st, sb, sbt, sbb)}"
assert bt > bm + 5 and bb > bm + 5, f"bipolar frost not stronger at both poles: {(bt, bm, bb)}"
assert abs(zt - zb) < 6 and abs(zbt - zbb) < 6, f"none climate should lack latitude frost: {(zt, zb, zbt, zbb)}"

print("OK")
`;
    const python = process.env.PYTHON || "python3";
    const res = spawnSync(python, ["-c", script], { encoding: "utf8" });
    assert.equal(res.status, 0, res.stderr || res.stdout);
    assert.equal(res.stdout.trim(), "OK");
  },
);
