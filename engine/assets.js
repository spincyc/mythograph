const fs = require("node:fs");
const zlib = require("node:zlib");
const path = require("node:path");
const { getReliefAsset } = require("./relief");

const root = path.join(__dirname, "..");
const read = (file, enc) => fs.readFileSync(path.join(root, file), enc);
const uri = (mime, buffer) => "data:" + mime + ";base64," + buffer.toString("base64");

let cachedGrain = null;
let cachedInlineFonts = null;
let cachedFontFiles = null;

// Periodic value noise on four spatial scales. Smooth organic paper fibers for SVG exports.
function grainPNG() {
  if (cachedGrain) return cachedGrain;
  const size = 256,
    stride = 1 + size * 2,
    bytes = Buffer.alloc(stride * size);
  let seed = 3425;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296 - 0.5;
  function octave(nx, ny = nx) {
    const field = Array.from({ length: nx * ny }, rand);
    const f = (x, y) => field[(x % nx) + nx * (y % ny)];
    return (x, y) => {
      const fx = (x * nx) / size,
        fy = (y * ny) / size;
      const a = Math.floor(fx),
        b = Math.floor(fy);
      const u = fx - a,
        v = fy - b;
      const su = u * u * (3 - 2 * u),
        sv = v * v * (3 - 2 * v);
      return (
        (1 - sv) * ((1 - su) * f(a, b) + su * f(a + 1, b)) +
        sv * ((1 - su) * f(a, b + 1) + su * f(a + 1, b + 1))
      );
    };
  }
  const layers = [
    [octave(5, 5), 1.0],
    [octave(16, 16), 0.72],
    [octave(48, 36), 0.45],
    [octave(96, 128), 0.28],
  ];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let n = 0;
      for (const [fn, w] of layers) n += fn(x, y) * w;
      n += rand() * 0.35;
      const pos = stride * y + 1 + 2 * x;
      bytes[pos] = n > 0 ? 255 : 42;
      bytes[pos + 1] = Math.min(255, Math.round(Math.abs(n) * 24));
    }
  function chunk(type, payload) {
    const buf = Buffer.alloc(payload.length + 12);
    buf.writeUInt32BE(payload.length);
    buf.write(type, 4);
    payload.copy(buf, 8);
    buf.writeUInt32BE(zlib.crc32(buf.subarray(4, -4)), buf.length - 4);
    return buf;
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 4;
  cachedGrain = uri(
    "image/png",
    Buffer.concat([
      Buffer.from("89504e470d0a1a0a", "hex"),
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(bytes)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
  return cachedGrain;
}

function fontFiles() {
  if (cachedFontFiles) return cachedFontFiles;
  const specs = [
    { name: "Bold.woff2", mime: "font/woff2", weight: "400 900", style: "normal" },
    { name: "SemiBoldItalic.woff2", mime: "font/woff2", weight: "400 900", style: "italic" },
    { name: "OFL.txt", mime: "text/plain", license: true },
  ];
  cachedFontFiles = specs.map((spec) => {
    const file = path.join(root, "assets", spec.name);
    return { ...spec, file, bytes: fs.readFileSync(file) };
  });
  return cachedFontFiles;
}

function fontsCSS(options = {}) {
  if (options.baseUrl !== undefined) {
    const prefix = options.baseUrl.endsWith("/") || options.baseUrl === "" ? options.baseUrl : options.baseUrl + "/";
    return (
      `@font-face{font-family:Cartographer;src:url("${prefix}Bold.woff2") format("woff2");font-weight:400 900;font-style:normal;font-display:swap}` +
      `@font-face{font-family:Cartographer;src:url("${prefix}SemiBoldItalic.woff2") format("woff2");font-weight:400 900;font-style:italic;font-display:swap}`
    );
  }
  if (cachedInlineFonts) return cachedInlineFonts;
  const bold = uri("font/woff2", read("assets/Bold.woff2"));
  const italic = uri("font/woff2", read("assets/SemiBoldItalic.woff2"));
  cachedInlineFonts =
    `@font-face{font-family:Cartographer;src:url(${bold}) format("woff2");font-weight:400 900;font-style:normal}` +
    `@font-face{font-family:Cartographer;src:url(${italic}) format("woff2");font-weight:400 900;font-style:italic}` +
    "/* " +
    read("assets/OFL.txt", "utf8").replaceAll("\r\n", "\n") +
    " */";
  return cachedInlineFonts;
}

// Cormorant Garamond v3.609, the same release and OFL as the plate faces.
// Keep Regular and its primes (U+2032–33) out of the site and SVG exports.
// pyftsubset CormorantGaramond-Regular.ttf --unicodes=U+0000-03FF,U+1E00-27FF --flavor=woff2 --output-file=Regular.woff2
function printFontsCSS() {
  const regular = uri("font/woff2", read("assets/Regular.woff2"));
  return fontsCSS() +
    `@font-face{font-family:CartographerText;src:url(${regular}) format("woff2");font-weight:400;font-style:normal}`;
}

function sharedAssets(options = {}) {
  return { font: fontsCSS(options), grain: grainPNG() };
}

function attachRelief(world, options = {}) {
  const asset = getReliefAsset(world, options);
  return { ...world, relief: asset ? asset.uri : null };
}

module.exports = { sharedAssets, attachRelief, fontsCSS, printFontsCSS, fontFiles, grainPNG };
