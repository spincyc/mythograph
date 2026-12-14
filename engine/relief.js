const { spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const script = path.join(root, "tools", "relief.py");
const assets = path.join(root, "assets");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

// A generated <key>.jpg and its .sha256 supply the key and checksum for a
// prebuilt manifest entry. Paths and map names never participate in the key.
function cacheKey(input) {
  const source = fs.readFileSync(script, "utf8").replaceAll("\r\n", "\n");
  const dependencies = fs
    .readFileSync(path.join(root, "requirements.txt"), "utf8")
    .split(/\r?\n/)
    .filter((line) => /^(numpy|pillow)==/i.test(line));
  return sha256(JSON.stringify([source, dependencies, input]));
}

function read(file, encoding) {
  try {
    return fs.readFileSync(file, encoding);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

function verified(file, expected) {
  if (!expected) return;
  const bytes = read(file);
  if (bytes && sha256(bytes) === expected) return bytes;
}

function render(input, python) {
  const { error, status, signal, stdout, stderr } = spawnSync(python, [script], {
    input,
    maxBuffer: 32 * 1024 * 1024,
  });
  if (error || status !== 0) {
    const reason = error?.message || stderr.toString().trim() || signal || "exit " + status;
    throw new Error(
      "Cannot render relief. Install requirements.txt and set PYTHON to the interpreter.\n" + reason,
    );
  }
  if (
    stdout.length < 4 ||
    stdout.readUInt16BE() !== 0xffd8 ||
    stdout.readUInt16BE(stdout.length - 2) !== 0xffd9
  )
    throw new Error("The relief renderer did not return a complete JPEG.");
  return stdout;
}

// Ridges, hills and rivers drive elevation; optional coastlines, lakes, biomes
// (deserts, marshes) and climate profile shape coastal tapering, basins and tinting.
// Forests and vector linework are drawn above the raster by the SVG/Canvas renderers.
function getRelief({ ridges = [], rivers = [], coast = [], lakes = [], hills = [], deserts = [], marshes = [] }, options = {}) {
  if (!ridges.length && !rivers.length && !hills.length) return null;
  const climate = options.climate ?? "north";
  const input = JSON.stringify({
    ridges,
    rivers,
    ...(coast?.length ? { coast } : {}),
    ...(lakes?.length ? { lakes } : {}),
    ...(hills?.length ? { hills } : {}),
    ...(deserts?.length ? { deserts } : {}),
    ...(marshes?.length ? { marshes } : {}),
    ...(climate && climate !== "north" ? { climate } : {}),
  });
  const key = cacheKey(input);
  const cacheDir = options.cacheDir ?? path.join(root, ".scratch", "relief-cache");
  const file = path.join(cacheDir, key + ".jpg");
  if (!options.rebuild) {
    const manifest = read(path.join(assets, "relief-cache.json"), "utf8");
    const entry = manifest && JSON.parse(manifest)[key];
    const stock = entry && verified(path.join(assets, entry.file), entry.sha256);
    if (stock) return stock;
    const generated = verified(file, read(file + ".sha256", "utf8")?.trim());
    if (generated) return generated;
  }
  const bytes = render(input, options.python ?? (process.env.PYTHON || "python3"));
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(file, bytes);
  fs.writeFileSync(file + ".sha256", sha256(bytes) + "\n");
  return bytes;
}

module.exports = { getRelief };
