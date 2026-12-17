// The true width of a line of type, from the two fonts in assets/. The
// renderers estimate it, and run from 14% under to 25% over.
const fs = require("node:fs");
const path = require("node:path");
const { brotliDecompressSync } = require("node:zlib");

const tags = ("cmap head hhea hmtx maxp name OS/2 post cvt fpgm glyf loca prep CFF VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE " +
  "GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx " +
  "opbd prop trak Zapf Silf Glat Gloc Feat Sill").split(" ");

// WOFF2 keeps every table in one Brotli stream, behind a directory.
// https://www.w3.org/TR/WOFF2/
function tables(file) {
  const b = fs.readFileSync(file), found = {};
  let at = 48, start = 0;
  const size = () => {
    let n = 0, byte;
    do n = n * 128 + ((byte = b[at++]) & 127); while (byte & 128);
    return n;
  };
  for (let i = b.readUInt16BE(12); i--;) {
    const flags = b[at++], own = (flags & 63) === 63;
    const tag = own ? b.toString("latin1", at, at += 4) : tags[flags & 63];
    const version = flags >> 6, packed = tag === "glyf" || tag === "loca" ? version !== 3 : version !== 0;
    const full = size(), length = packed ? size() : full;
    found[tag] = { start, end: start += length, packed };
  }
  const data = brotliDecompressSync(b.subarray(at, at + b.readUInt32BE(20)));
  return Object.fromEntries(Object.entries(found).map(([tag, t]) => [tag, { data: data.subarray(t.start, t.end), packed: t.packed }]));
}

// Character code to width in ems.
function widths(file) {
  const { head, hhea, hmtx, cmap: { data: cmap } } = tables(file);
  const em = head.data.readUInt16BE(18), count = hhea.data.readUInt16BE(34), out = new Map();
  const advance = glyph => {
    const i = Math.min(glyph, count - 1);
    return hmtx.data.readUInt16BE(hmtx.packed ? 1 + 2 * i : 4 * i) / em;
  };
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const t = cmap.subarray(cmap.readUInt32BE(8 + 8 * i));
    if (t.readUInt16BE(0) !== 4) continue;
    const n = t.readUInt16BE(6);
    for (let s = 0; s < n; s += 2) {
      const last = t.readUInt16BE(14 + s), first = t.readUInt16BE(16 + n + s);
      const delta = t.readUInt16BE(16 + 2 * n + s), at = 16 + 3 * n + s, jump = t.readUInt16BE(at);
      for (let c = first; c <= last && c < 0xffff; c++) {
        const glyph = jump ? t.readUInt16BE(at + jump + 2 * (c - first)) : c;
        if (glyph) out.set(c, advance((glyph + delta) & 0xffff));
      }
    }
  }
  return out;
}

const faces = {};
const face = name => faces[name] ||= widths(path.join(__dirname, "../assets", name + ".woff2"));

function typeWidth(text, size, italic = false, tracking = 0) {
  const own = face(italic ? "SemiBoldItalic" : "Bold");
  let width = 0; // A letter the font lacks comes from another, about an em wide.
  for (const letter of text) width += (own.get(letter.codePointAt(0)) ?? 1) * size + tracking;
  return width;
}

module.exports = { typeWidth };
