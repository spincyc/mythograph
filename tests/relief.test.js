const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { getRelief, getReliefAsset, reliefCacheKey } = require("../engine/relief");
const { sharedAssets, attachRelief, fontsCSS, fontFiles, grainPNG } = require("../engine/assets");
const land = require("../data/urth/land.json");

const root = path.join(__dirname, "..");
// Keep failures small. A byte-by-byte assertion diff for a multi-megabyte
// Buffer can exhaust a CI runner before it reports the mismatch.
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const offline = { python: "no-python-for-this-test" };
const missingPython = /Install requirements\.txt and set PYTHON/;
const fakeJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]);
const fakeWebp = Buffer.from("524946461a00000057454250565038200e0000003001009d012a0100010002003425a400037000fe", "hex");

function expectedKey(dir, payload, size) {
  const source = fs.readFileSync(path.join(dir, "tools/relief.py"), "utf8").replaceAll("\r\n", "\n");
  const terrainPins = path.join(dir, "requirements-terrain.txt");
  const pinsPath = fs.existsSync(terrainPins) ? terrainPins : path.join(dir, "requirements.txt");
  const dependencies = fs
    .readFileSync(pinsPath, "utf8")
    .split(/\r?\n/)
    .filter((line) => /^(numpy|pillow)==/i.test(line));
  const tuple = size && size !== "5600x3840" ? [source, dependencies, JSON.stringify(payload), size] : [source, dependencies, JSON.stringify(payload)];
  return sha256(JSON.stringify(tuple));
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
  const mod = require(path.join(dir, "engine/relief"));
  return {
    dir,
    render: mod.getRelief,
    getAsset: mod.getReliefAsset,
    cacheKey: mod.reliefCacheKey,
  };
}

test("flat land needs no raster, hills trigger relief, and default options normalize cleanly", (t) => {
  assert.equal(getRelief({ ridges: [], rivers: [] }, offline), null);
  assert.equal(getRelief({ ridges: [], rivers: [], coast: land.coast, lakes: land.lakes }, offline), null);
  assert.equal(reliefCacheKey({ ridges: [], rivers: [] }), null);
  assert.equal(getReliefAsset(land, { ...offline, tier: "none" }), null);

  // Hills-only terrain requires relief even with no ridges or rivers.
  const hillsOnly = { hills: [[[200, 300], [600, 340]]] };
  assert.ok(reliefCacheKey(hillsOnly));
  assert.throws(() => getRelief(hillsOnly, offline), missingPython);

  const { dir, render, cacheKey } = fixture(t);
  const simplePayload = { ridges: land.ridges, rivers: land.rivers };
  const key = expectedKey(dir, simplePayload);
  assert.equal(cacheKey(simplePayload), key);
  fs.writeFileSync(path.join(dir, "assets/simple.jpg"), fakeJpeg);
  fs.writeFileSync(
    path.join(dir, "assets/relief-cache.json"),
    JSON.stringify({ [key]: { file: "simple.jpg", sha256: sha256(fakeJpeg) } }),
  );
  assert.equal(sha256(render({ rivers: land.rivers, ridges: land.ridges }, offline)), sha256(fakeJpeg));
  assert.equal(
    sha256(
      render(
        { ridges: land.ridges, rivers: land.rivers, coast: [], lakes: [], hills: [], deserts: [], marshes: [], forests: land.forests },
        { ...offline, climate: "north" },
      ),
    ),
    sha256(fakeJpeg),
  );
});

test("cached relief requires matching geometry (including hills/deserts/marshes), climate, renderer, pins, and strict tier hashes", (t) => {
  const { dir, render, getAsset } = fixture(t);
  const richLand = {
    ridges: land.ridges,
    rivers: land.rivers,
    coast: land.coast,
    lakes: land.lakes,
    hills: [[[320, 400], [580, 420]]],
    deserts: [[[720, 500], [920, 500], [920, 680], [720, 680]]],
    marshes: [[[400, 600], [560, 600], [560, 720], [400, 720]]],
  };
  const key = expectedKey(dir, richLand);
  fs.writeFileSync(
    path.join(dir, "assets/relief-cache.json"),
    JSON.stringify({ [key]: { file: "urth.jpg", sha256: sha256(fakeJpeg), webp: sha256(fakeWebp) } }),
  );
  const jpgPath = path.join(dir, "assets/urth.jpg");
  const webpPath = path.join(dir, "assets/urth.webp");

  // Missing or truncated cached JPEG forces a render on print tier.
  assert.throws(() => render(richLand, offline), missingPython);
  fs.writeFileSync(jpgPath, fakeJpeg.subarray(0, 4));
  assert.throws(() => render(richLand, offline), missingPython);

  // Web tier reads ONLY urth.webp without needing urth.jpg to be valid!
  fs.writeFileSync(webpPath, fakeWebp);
  const webAsset = getAsset(richLand, { ...offline, tier: "web" });
  assert.equal(webAsset.key, key);
  assert.equal(webAsset.mime, "image/webp");
  assert.equal(webAsset.ext, "webp");
  assert.equal(sha256(webAsset.bytes), sha256(fakeWebp));
  assert.ok(webAsset.uri.startsWith("data:image/webp;base64,"));

  // Print tier reads ONLY urth.jpg without needing urth.webp to exist!
  fs.rmSync(webpPath);
  fs.writeFileSync(jpgPath, fakeJpeg);
  const printAsset = getAsset(richLand, { ...offline, tier: "print" });
  assert.equal(printAsset.mime, "image/jpeg");
  assert.equal(sha256(printAsset.bytes), sha256(fakeJpeg));
  assert.equal(sha256(render(richLand, { ...offline, climate: "north" })), sha256(fakeJpeg));

  // Restore webp for stale-WebP prevention check: a custom map reusing stock id "urth"
  // with modified terrain MUST NEVER receive stock assets/urth.webp or assets/urth.jpg!
  fs.writeFileSync(webpPath, fakeWebp);
  const customWorldSameId = {
    id: "urth",
    geography: { climate: "north" },
    styles: { relief: { usesRelief: true } },
    land: { ...richLand, hills: [[[321, 400], [580, 420]]] },
  };
  assert.throws(() => getAsset(customWorldSameId, { ...offline, tier: "web" }), missingPython);
  assert.throws(() => getAsset(customWorldSameId, { ...offline, tier: "print" }), missingPython);

  // Mutating any of the 7 terrain-shaping geometry layers invalidates the cache key.
  for (const layer of ["ridges", "rivers", "coast", "lakes", "hills", "deserts", "marshes"]) {
    const changed = structuredClone(richLand);
    changed[layer][0][0][0] += 1;
    assert.throws(() => render(changed, offline), missingPython, `mutating ${layer} must invalidate cache`);
  }
  assert.throws(() => render({ ridges: land.ridges, rivers: land.rivers }, offline), missingPython);

  // Non-default climate profiles produce distinct cache keys.
  for (const climate of ["south", "bipolar", "none"]) {
    assert.throws(() => render(richLand, { ...offline, climate }), missingPython);
  }

  // Only numpy and Pillow pins affect the terrain cache key (not scipy or playwright).
  const pins = path.join(dir, "requirements.txt");
  fs.appendFileSync(pins, "\nplaywright==0.0.0\nscipy==0.0.0\n");
  assert.equal(sha256(render(richLand, offline)), sha256(fakeJpeg));
  fs.appendFileSync(pins, "\nPillow==0\n");
  assert.throws(() => render(richLand, offline), missingPython);
  fs.copyFileSync(path.join(root, "requirements.txt"), pins);
  assert.equal(sha256(render(richLand, offline)), sha256(fakeJpeg));

  // requirements-terrain.txt overrides requirements.txt when present.
  const terrainPins = path.join(dir, "requirements-terrain.txt");
  fs.writeFileSync(terrainPins, "numpy==9.9.9\nPillow==9.9.9\n");
  assert.throws(() => render(richLand, offline), missingPython);
  fs.rmSync(terrainPins);
  assert.equal(sha256(render(richLand, offline)), sha256(fakeJpeg));

  // Editing relief.py invalidates the cache key.
  fs.appendFileSync(path.join(dir, "tools/relief.py"), "\n# renderer change\n");
  assert.throws(() => render(richLand, offline), missingPython);
});

test("engine/assets exposes fontsCSS, fontFiles, grainPNG, and tiered attachRelief cleanly", () => {
  const inlineCss = fontsCSS();
  assert.match(inlineCss, /data:font\/woff2;base64,/);
  assert.match(inlineCss, /font-family:Cartographer/);
  const linkedCss = fontsCSS({ baseUrl: "fonts/" });
  assert.match(linkedCss, /url\("fonts\/Bold\.woff2"\)/);
  assert.match(linkedCss, /url\("fonts\/SemiBoldItalic\.woff2"\)/);
  assert.doesNotMatch(linkedCss, /base64/);

  const files = fontFiles();
  assert.deepEqual(files.map((f) => f.name), ["Bold.woff2", "SemiBoldItalic.woff2", "OFL.txt"]);
  for (const f of files) assert.ok(Buffer.isBuffer(f.bytes) && f.bytes.length > 0);

  const grain = grainPNG();
  assert.match(grain, /^data:image\/png;base64,/);
  assert.deepEqual(sharedAssets(), { font: inlineCss, grain });

  const flatWorld = {
    id: "flat",
    styles: { relief: { usesRelief: true } },
    land: { ridges: [], rivers: [] },
  };
  assert.equal(attachRelief(flatWorld, offline).relief, null);
  const vectorWorld = {
    id: "vec",
    styles: { ink: { usesRelief: false } },
    land,
  };
  assert.equal(attachRelief(vectorWorld, offline).relief, null);
  const skippedTier = attachRelief(
    { id: "urth", styles: { relief: { usesRelief: true } }, land },
    { ...offline, reliefTier: "none" },
  );
  assert.equal(skippedTier.relief, null);
});

test(
  "hosted HD caching uses the master and encoder bytes, preserves either winner, and repairs damage",
  { skip: !process.env.PYTHON && "Set PYTHON to an interpreter with requirements.txt installed" },
  (t) => {
    const { writeSheet } = require("../tools/build");
    const { dir } = fixture(t);
    const script = path.join(root, "tools/site-relief.py");
    const cacheDir = path.join(dir, "generated");
    const reliefCache = path.join(dir, "assets/relief-cache.json");
    const siteReliefCacheDir = path.join(dir, "site-relief-cache");
    fs.mkdirSync(cacheDir);
    fs.mkdirSync(path.join(dir, "data"));
    const world = { id: "sample", land };
    function emit(options) {
      writeSheet(world, dir, {}, { cacheDir, reliefCache, siteReliefCacheDir, pack: true, skipThumb: true, requireHD: true, ...options });
      return fs.readFileSync(path.join(dir, "relief-hd/sample.webp"));
    }

    // Same terrain key, different verified masters. A lossless one-pixel WebP
    // is smaller than the hosted encoding, a quality-100 WebP is larger.
    for (const lossless of [true, false]) {
      const source = execFileSync(process.env.PYTHON, ["-c",
        "from PIL import Image; import sys; Image.new('RGB', (1, 1), (0, 1, 8)).save(" +
        "sys.stdout.buffer, 'WEBP', lossless=sys.argv[1]=='true', quality=100)", String(lossless)]);
      for (const tier of ["print", "web"]) {
        const file = path.join(cacheDir, reliefCacheKey(world) + "-" + tier + ".webp");
        fs.writeFileSync(file, source);
        fs.writeFileSync(file + ".sha256", sha256(source));
      }
      const expected = execFileSync(process.env.PYTHON, [script], { input: source });
      assert.equal(expected.equals(source), lossless);
      assert.deepEqual(emit({ pack: false, ...offline }), source);
      assert.throws(() => emit(offline), { code: "ENOENT" });
      assert.deepEqual(emit(), expected);
      assert.deepEqual(emit(offline), expected);

      const key = sha256(Buffer.concat([source, fs.readFileSync(script)]));
      const file = path.join(siteReliefCacheDir, key + ".webp");
      assert.deepEqual(fs.readFileSync(file), expected);
      fs.writeFileSync(file, "corrupt");
      assert.throws(() => emit(offline), { code: "ENOENT" });
      assert.deepEqual(emit(), expected);
      assert.deepEqual(emit(offline), expected);
    }
  },
);

test(
  "pure-NumPy relief.py renders dual-res WebP/JPEG deterministically, honors CLI flags, and repairs cache",
  {
    skip: !process.env.PYTHON && "Set PYTHON to an interpreter with requirements.txt installed",
  },
  (t) => {
    const { dir, render, getAsset } = fixture(t);
    const cacheDir = path.join(dir, "generated");

    // 1. Fast small-size dual-tier WebP render verifies deterministic rebuild, corruption recovery,
    //    and single-pass generation of both print + web tiers without re-rendering full 5600x3840 twice.
    const smallOpts = { cacheDir, climate: "south", size: "700x480", webSize: "350x240" };
    const printAsset = getAsset(land, { ...smallOpts, tier: "print" });
    assert.equal(printAsset.mime, "image/webp");
    assert.equal(printAsset.ext, "webp");
    assert.equal(printAsset.bytes.subarray(0, 4).toString("ascii"), "RIFF");
    assert.equal(printAsset.bytes.subarray(8, 12).toString("ascii"), "WEBP");
    const printHash = sha256(printAsset.bytes);

    // Web tier was already emitted by the same single Python invocation and serves offline!
    const webAsset = getAsset(land, { ...smallOpts, tier: "web", ...offline });
    assert.equal(webAsset.mime, "image/webp");
    assert.ok(webAsset.bytes.length < printAsset.bytes.length, "web tier should be smaller than print tier");
    const webHash = sha256(webAsset.bytes);

    // Verify exact pixel dimensions of both generated WebP outputs via Pillow.
    const python = process.env.PYTHON || "python3";
    const dimCheck = spawnSync(
      python,
      [
        "-c",
        `from PIL import Image; print(Image.open(${JSON.stringify(printAsset.file)}).size, Image.open(${JSON.stringify(webAsset.file)}).size)`,
      ],
      { encoding: "utf8" },
    );
    assert.equal(dimCheck.status, 0, dimCheck.stderr);
    assert.equal(dimCheck.stdout.trim(), "(700, 480) (350, 240)");

    const pack = () => spawnSync(python, [path.join(root, "tools/site-relief.py")], { input: printAsset.bytes });
    const hd = pack();
    assert.equal(hd.status, 0, hd.stderr.toString());
    assert.ok(hd.stdout.length <= printAsset.bytes.length);
    assert.equal(sha256(pack().stdout), sha256(hd.stdout));
    const dimensions = spawnSync(python, ["-c",
      "from PIL import Image; import sys; print(Image.open(sys.stdin.buffer, formats=['WEBP']).size)"],
      { input: hd.stdout, encoding: "utf8" });
    assert.equal(dimensions.stdout.trim(), "(700, 480)");
    assert.equal(sha256(fs.readFileSync(printAsset.file)), printHash);

    // Corrupting the cached WebP invalidates the local entry offline.
    fs.writeFileSync(printAsset.file, "corrupt");
    assert.throws(() => getAsset(land, { ...smallOpts, tier: "print", ...offline }), missingPython);

    // Rebuilding produces bit-for-bit identical output for BOTH tiers and repairs the cache.
    const rebuilt = getAsset(land, { ...smallOpts, tier: "print", rebuild: true });
    assert.equal(sha256(rebuilt.bytes), printHash);
    assert.equal(sha256(getAsset(land, { ...smallOpts, tier: "web", ...offline }).bytes), webHash);

    // Legacy reliefFormat: "jpg" emits a valid JPEG alongside the web WebP.
    const jpgBytes = render(land, { ...smallOpts, reliefFormat: "jpg" });
    assert.equal(jpgBytes.readUInt16BE(0), 0xffd8);
    assert.equal(jpgBytes.readUInt16BE(jpgBytes.length - 2), 0xffd9);
    assert.equal(sha256(render(land, { ...smallOpts, reliefFormat: "jpg", ...offline })), sha256(jpgBytes));

    // 2. Full-scale (5600x3840 + 2800x1920) pipeline verification (single render pass!).
    const fullPrint = getAsset(land, { cacheDir, climate: "south", tier: "print" });
    const fullWeb = getAsset(land, { cacheDir, climate: "south", tier: "web", ...offline });
    assert.ok(fullPrint.bytes.length > 200_000, `expected full-res WebP, got ${fullPrint.bytes.length} bytes`);
    assert.ok(fullWeb.bytes.length > 50_000 && fullWeb.bytes.length < fullPrint.bytes.length);
    const fullDim = spawnSync(
      python,
      [
        "-c",
        `from PIL import Image; print(Image.open(${JSON.stringify(fullPrint.file)}).size, Image.open(${JSON.stringify(fullWeb.file)}).size)`,
      ],
      { encoding: "utf8" },
    );
    assert.equal(fullDim.status, 0, fullDim.stderr);
    assert.equal(fullDim.stdout.trim(), "(5600, 3840) (2800, 1920)");
  },
);

test(
  "EDT exactness, float32 sampling, coast/lake/biome shaping, and climate profiles behave as specified",
  {
    skip: !process.env.PYTHON && "Set PYTHON to an interpreter with requirements.txt installed",
  },
  () => {
    const script = `
import json, sys
import numpy as np
sys.path.insert(0, ${JSON.stringify(path.join(root, "tools"))})
import relief

# 1. Exactness of pure-NumPy Felzenszwalb-Huttenlocher EDT vs brute force across diverse masks.
rng = np.random.default_rng(7)
cases = [
    (rng.random((64, 80)) > 0.04).astype(np.uint8),
    (rng.random((80, 48)) > 0.55).astype(np.uint8),  # dense H > W with interior 0-pixels
    np.zeros((24, 32), dtype=np.uint8),              # all features
    np.ones((24, 32), dtype=np.uint8),               # no features
]
# Border-only feature mask (tests boundary pruning along image edges)
border = np.ones((40, 60), dtype=np.uint8)
border[0, 10:25] = 0
border[-1, 35:50] = 0
border[10:20, 0] = 0
cases.append(border)

for idx, mask in enumerate(cases):
    got = relief.edt(mask)
    assert got.dtype == np.float32, f"case {idx} dtype {got.dtype}"
    h, w = mask.shape
    fy, fx = np.nonzero(mask == 0)
    if fy.size == 0:
        ref = np.full((h, w), float(h + w), dtype=np.float32)
    else:
        yy, xx = np.mgrid[:h, :w]
        ref = np.sqrt(((yy[:, :, None] - fy[None, None, :]) ** 2 + (xx[:, :, None] - fx[None, None, :]) ** 2).min(axis=2)).astype(np.float32)
    assert float(np.max(np.abs(got - ref))) == 0.0, f"EDT mismatch on case {idx}"

# 2. sample_fields stays strictly float32 (no silent float32 - int32 -> float64 promotion) and matches exact bilinear math.
f1 = rng.standard_normal((300, 400), dtype=np.float32)
f2 = rng.standard_normal((300, 400), dtype=np.float32)
yy = rng.uniform(-5, 305, size=(300, 400)).astype(np.float32)
xx = rng.uniform(-5, 405, size=(300, 400)).astype(np.float32)
s1, s2 = relief.sample_fields((f1, f2), yy, xx)
assert s1.dtype == np.float32 and s2.dtype == np.float32, (s1.dtype, s2.dtype)
yc = np.clip(yy, 0, 299)
xc = np.clip(xx, 0, 399)
y0, x0 = np.floor(yc).astype(int), np.floor(xc).astype(int)
y1, x1 = np.minimum(y0 + 1, 299), np.minimum(x0 + 1, 399)
wy, wx = yc - y0, xc - x0
ref1 = ((f1[y0, x0] * (1 - wx) + f1[y0, x1] * wx) * (1 - wy) + (f1[y1, x0] * (1 - wx) + f1[y1, x1] * wx) * wy).astype(np.float32)
assert float(np.max(np.abs(s1 - ref1))) < 1e-5, "sample_fields accuracy mismatch"

# 3. Coast, lake, hills, desert, and marsh shaping tests on synthetic terrain.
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
with_biomes = {
    **with_coast,
    "hills": [[[600, 250], [850, 250]]],
    "deserts": [[[950, 620], [1220, 620], [1220, 820], [950, 820]]],
    "marshes": [[[580, 640], [740, 640], [740, 780], [580, 780]]],
}

z_base, s_base = relief.terrain(base, np.random.default_rng(2026))
assert z_base.dtype == np.float32 and s_base.dtype == np.float32
z_coast, _ = relief.terrain(with_coast, np.random.default_rng(2026))
z_lake, _ = relief.terrain(with_lake, np.random.default_rng(2026))
rng_b = np.random.default_rng(2026)
biomes = relief.biome_fields(with_biomes, rng_b)
assert biomes[0] is not None and biomes[1] is not None
assert biomes[0].dtype == np.float32 and biomes[1].dtype == np.float32
z_biomes, s_biomes = relief.terrain(with_biomes, rng_b, biomes=biomes)
assert float(z_biomes[480:520, 1300:1600].mean()) > float(z_coast[480:520, 1300:1600].mean()) + 0.5, "hills did not elevate terrain"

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

# 4. Climate modes on painted output (small size for fast pixel verification).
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
