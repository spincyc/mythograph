const fs = require("node:fs");
const zlib = require("node:zlib");
const path = require("node:path");
const { getRelief } = require("./relief");
const read = (file, enc) => fs.readFileSync(path.join(__dirname, "..", file), enc);
const uri = (mime, buffer) => "data:" + mime + ";base64," + buffer.toString("base64");

// Periodic value noise on four spatial scales. Smooth organic paper fibers for SVG exports.
function grain() {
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
  return uri(
    "image/png",
    Buffer.concat([
      Buffer.from("89504e470d0a1a0a", "hex"),
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(bytes)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}

function sharedAssets() {
  const bold = uri("font/woff2", read("assets/Bold.woff2"));
  const italic = uri("font/woff2", read("assets/SemiBoldItalic.woff2"));
  const font =
    `@font-face{font-family:Cartographer;src:url(${bold}) format("woff2");font-weight:400 900;font-style:normal}` +
    `@font-face{font-family:Cartographer;src:url(${italic}) format("woff2");font-weight:400 900;font-style:italic}` +
    "/* " +
    read("assets/OFL.txt", "utf8").replaceAll("\r\n", "\n") +
    " */";
  return { font, grain: grain() };
}

function attachRelief(world, options) {
  const buffer =
    Object.values(world.styles).some((style) => style.usesRelief) &&
    getRelief(world.land, { ...options, climate: world.geography?.climate });
  return { ...world, relief: buffer ? uri("image/jpeg", buffer) : null };
}
module.exports = { sharedAssets, attachRelief };
