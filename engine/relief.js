const { spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const script = path.join(root, "tools", "relief.py");
const assets = path.join(root, "assets");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

// Stat-keyed file memo avoids repeated disk reads and JSON parses across worlds
// while immediately noticing any mutation, overwrite, or copy-back in tests.
const fileMemo = new Map();

function readMemoized(file, encoding, parse) {
  let stat;
  try {
    stat = fs.statSync(file);
  } catch (error) {
    if (error.code === "ENOENT") {
      fileMemo.delete(file);
      return undefined;
    }
    throw error;
  }
  const stamp = `${stat.ino}:${stat.size}:${stat.mtimeMs}:${stat.ctimeMs}:${encoding || "bin"}`;
  const hit = fileMemo.get(file);
  if (hit && hit.stamp === stamp) return hit.value;
  const raw = fs.readFileSync(file, encoding);
  const value = parse ? parse(raw) : raw;
  fileMemo.set(file, { stamp, value });
  return value;
}

function read(file, encoding) {
  try {
    return fs.readFileSync(file, encoding);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

function readRendererSource() {
  return readMemoized(script, "utf8", (s) => s.replaceAll("\r\n", "\n"));
}

function readDependencies() {
  const terrainPins = path.join(root, "requirements-terrain.txt");
  const pinsFile = fs.existsSync(terrainPins) ? terrainPins : path.join(root, "requirements.txt");
  return readMemoized(pinsFile, "utf8", (text) =>
    text.split(/\r?\n/).filter((line) => /^(numpy|pillow)==/i.test(line)),
  );
}

function readManifest(manifestPath) {
  return readMemoized(manifestPath, "utf8", (text) => JSON.parse(text));
}

function normalizeTarget(target, options = {}) {
  if (!target || typeof target !== "object") return null;
  let land = target;
  let climate = options.climate;
  let survey = options.survey;
  if (target.land && typeof target.land === "object") {
    // Never infer a second set of heights from the ridges of an engraving.
    if (target.geography?.standard === 4 && target.geography.engraving) return null;
    if (target.styles && !Object.values(target.styles).some((style) => style.usesRelief)) {
      return null;
    }
    land = target.land;
    if (climate === undefined) climate = target.geography?.climate;
    if (survey === undefined) survey = Boolean(target.geography?.survey);
  }
  const {
    ridges = [],
    rivers = [],
    coast = [],
    lakes = [],
    hills = [],
    deserts = [],
    marshes = [],
  } = land;
  if (!ridges.length && !rivers.length && !hills.length) return null;
  const normClimate = climate ?? "north";
  return JSON.stringify({
    ridges,
    rivers,
    ...(coast?.length ? { coast } : {}),
    ...(lakes?.length ? { lakes } : {}),
    ...(hills?.length ? { hills } : {}),
    ...(deserts?.length ? { deserts } : {}),
    ...(marshes?.length ? { marshes } : {}),
    ...(normClimate && normClimate !== "north" ? { climate: normClimate } : {}),
    ...(survey ? { survey: true } : {}),
  });
}

// Paths and map names never participate in the content-addressed cache key.
function computeKey(input, size) {
  const source = readRendererSource();
  const dependencies = readDependencies();
  const tuple = size && size !== "5600x3840" ? [source, dependencies, input, size] : [source, dependencies, input];
  return sha256(JSON.stringify(tuple));
}

function measuredGroup(target) {
  if (target?.companion !== undefined) return target.companion;
  const reg = readManifest(path.join(root, "sources/registry.json"));
  const found = reg && Object.entries(reg.groups || {}).find(([, g]) => Array.isArray(g.sheets) && g.sheets.includes(target?.id));
  return found?.[0];
}

// Only the wash is a raster. The geography carries the same projection
// as the coast, without shipping the height model in every reader.
function measuredInput(target, options) {
  const spec = target?.geography?.measuredRelief;
  if (!spec || !Object.values(target.styles || {}).some(s => s.usesRelief)) return null;
  const group = measuredGroup(target);
  for (const slug of [group, spec.base])
    if (typeof slug !== "string" || !/^[a-z][a-z0-9-]*$/.test(slug)) throw Error("Invalid measured relief source");
  const base = readManifest(path.join(root, "tools/generators", group, "base", spec.base + ".json"));
  if (!base) throw Error("Missing base for measured relief: " + spec.base);
  const web = (options.tier ?? options.reliefTier) === "web";
  const size = web ? options.webSize ?? "2800x1920" : options.size ?? "5600x3840";
  const [width, height] = String(size).split("x").map(Number);
  if (size !== width + "x" + height || ![width, height].every(n => Number.isInteger(n) && n > 0 && n <= 16383))
    throw Error("Invalid measured relief size: " + size);
  const sources = ["relief.js", "terrain.js", "shapes.js"].map(f => readMemoized(path.join(root, "tools/kit", f), "utf8"));
  const key = sha256(JSON.stringify([sources, encodeShade, base, spec, width, height]));
  return { key, width, height, base, spec };
}

// Pillow only encodes the transparent wash. It neither invents terrain
// nor resizes the print from the reader's pixels.
const encodeShade = `
import sys
from PIL import Image
size = tuple(map(int, sys.argv[1:]))
im = Image.new("RGBA", size, (34, 57, 53, 0))
im.putalpha(Image.frombytes("L", size, sys.stdin.buffer.read()))
im.save(sys.stdout.buffer, "WEBP", lossless=True, method=3)
`;

function measuredAsset({ key, width, height, base, spec }, options) {
  const dir = options.cacheDir ?? path.join(root, ".scratch", "relief-cache");
  const file = path.join(dir, key + "-shade.webp");
  let bytes = !options.fresh && !options.rebuild && verified(file, read(file + ".sha256", "utf8")?.trim());
  if (!bytes) {
    const { hillshade } = require("../tools/kit/relief");
    const input = hillshade(base, spec, width, height);
    const run = spawnSync(options.python ?? process.env.PYTHON ?? "python3",
      ["-c", encodeShade, String(width), String(height)], { input, maxBuffer: 64 * 1024 * 1024 });
    if (run.error) throw run.error;
    if (run.status || !isValidWebp(run.stdout)) throw Error("Encoding the relief failed: " + run.stderr);
    bytes = run.stdout;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, bytes);
    fs.writeFileSync(file + ".sha256", sha256(bytes) + "\n");
  }
  return assetRecord(key, file, bytes, "image/webp");
}

function reliefCacheKey(target, options = {}) {
  const measured = measuredInput(target, options);
  if (measured) return measured.key;
  const input = normalizeTarget(target, options);
  if (!input) return null;
  return computeKey(input, options.size);
}

function verified(file, expected) {
  if (!expected) return;
  const bytes = read(file);
  if (bytes && sha256(bytes) === expected) return bytes;
}

function isValidJpeg(bytes) {
  return (
    bytes &&
    bytes.length >= 4 &&
    bytes.readUInt16BE(0) === 0xffd8 &&
    bytes.readUInt16BE(bytes.length - 2) === 0xffd9
  );
}

function isValidWebp(bytes) {
  return (
    bytes &&
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

function mimeForFile(file, bytes) {
  if (file.toLowerCase().endsWith(".webp") || isValidWebp(bytes)) return "image/webp";
  return "image/jpeg";
}

function assetRecord(key, file, bytes, mime) {
  const ext = mime === "image/webp" ? "webp" : "jpg";
  return {
    key,
    mime,
    ext,
    file,
    bytes,
    uri: "data:" + mime + ";base64," + bytes.toString("base64"),
  };
}

function renderPair(input, { python, format, webFile, size, webSize }) {
  const args = [script];
  if (format === "webp") args.push("--webp");
  if (size) args.push("--size", size);
  args.push("--web-out", webFile);
  if (webSize) args.push("--web-size", webSize);
  const { error, status, signal, stdout, stderr } = spawnSync(python, args, {
    input,
    maxBuffer: 32 * 1024 * 1024,
  });
  if (error || status !== 0) {
    const reason = error?.message || stderr?.toString().trim() || signal || "exit " + status;
    throw new Error(
      "Cannot render relief. Install requirements.txt and set PYTHON to the interpreter.\n" + reason,
    );
  }
  if (format === "webp") {
    if (!isValidWebp(stdout)) throw new Error("The relief renderer did not return a complete WebP.");
  } else if (!isValidJpeg(stdout)) {
    throw new Error("The relief renderer did not return a complete JPEG.");
  }
  const webBytes = read(webFile);
  if (!isValidWebp(webBytes)) {
    throw new Error("The relief renderer did not write a complete web-tier WebP.");
  }
  return { printBytes: stdout, webBytes };
}

// Strict content-hash keyed dual-tier relief resolver.
// Supports tiers: "print" (5600x3840), "web" (2800x1920 WebP), and "none".
// Never matches stock assets by world.id alone; manifest lookup requires an exact cacheKey match.
function getReliefAsset(target, options = {}) {
  const tier = options.tier ?? options.reliefTier ?? "print";
  if (tier !== "print" && tier !== "web" && tier !== "none") {
    throw new Error("Unknown relief tier " + JSON.stringify(tier));
  }
  if (tier === "none") return null;
  const measured = measuredInput(target, options);
  if (measured) return measuredAsset(measured, options);

  const format = options.reliefFormat ?? options.format ?? "webp";
  if (format !== "webp" && format !== "jpg") {
    throw new Error("Unknown relief format " + JSON.stringify(format));
  }

  const input = normalizeTarget(target, options);
  if (!input) return null;

  const key = computeKey(input, options.size);
  const cacheDir = options.cacheDir ?? path.join(root, ".scratch", "relief-cache");
  const printFile = path.join(cacheDir, format === "jpg" ? key + ".jpg" : key + "-print.webp");
  const webFile = path.join(cacheDir, key + "-web.webp");
  const printMime = format === "webp" ? "image/webp" : "image/jpeg";

  if (!options.rebuild && !options.fresh) {
    const manifestPath = options.reliefCache ?? path.join(assets, "relief-cache.json");
    const manifest = readManifest(manifestPath);
    const entry = manifest && Object.hasOwn(manifest, key) ? manifest[key] : null;
    if (entry) {
      const assetsBase = path.dirname(manifestPath);
      if (tier === "web") {
        const webpName = entry.webpFile || (entry.file ? entry.file.replace(/\.(?:jpe?g|webp)$/i, ".webp") : null);
        const stockWeb = webpName && verified(path.join(assetsBase, webpName), entry.webp);
        if (stockWeb) return assetRecord(key, path.join(assetsBase, webpName), stockWeb, "image/webp");
      } else {
        const stockPrint = entry.file && verified(path.join(assetsBase, entry.file), entry.sha256);
        if (stockPrint) {
          const full = path.join(assetsBase, entry.file);
          return assetRecord(key, full, stockPrint, mimeForFile(full, stockPrint));
        }
      }
    }

    if (tier === "web") {
      const generatedWeb = verified(webFile, read(webFile + ".sha256", "utf8")?.trim());
      if (generatedWeb) return assetRecord(key, webFile, generatedWeb, "image/webp");
    } else {
      const generatedPrint = verified(printFile, read(printFile + ".sha256", "utf8")?.trim());
      if (generatedPrint) return assetRecord(key, printFile, generatedPrint, printMime);
    }
  }

  fs.mkdirSync(cacheDir, { recursive: true });
  const { printBytes, webBytes } = renderPair(input, {
    python: options.python ?? (process.env.PYTHON || "python3"),
    format,
    webFile,
    size: options.size,
    webSize: options.webSize,
  });
  fs.writeFileSync(printFile, printBytes);
  fs.writeFileSync(printFile + ".sha256", sha256(printBytes) + "\n");
  fs.writeFileSync(webFile + ".sha256", sha256(webBytes) + "\n");

  return tier === "web"
    ? assetRecord(key, webFile, webBytes, "image/webp")
    : assetRecord(key, printFile, printBytes, printMime);
}

// Backward-compatible Buffer API returning raw image bytes (or null when no raster is needed).
function getRelief(target, options = {}) {
  const asset = getReliefAsset(target, options);
  return asset ? asset.bytes : null;
}

module.exports = { getRelief, getReliefAsset, reliefCacheKey };
