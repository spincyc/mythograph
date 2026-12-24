// A short mark for what a sheet looks like, for the verdicts. It changes when the picture
// changes and not when a note does that nobody sees, so it is taken from the plate as it
// is drawn at rest in its opening style, and not from the data behind it.
const crypto = require("node:crypto");
const path = require("node:path");
const map = require("../../atlas/cartography");
const { compile } = require("../data");
const { plateStyle } = require("../build");

// The seventh decimal of a renderer is no change. Large numbers are places on the sheet,
// where half a unit cannot be seen, and small ones may be scales and widths.
const number = s => { const n = Math.round(Number(s) * 1e4) / 1e4; return String((Math.abs(n) >= 10 ? Math.round(n) : Math.round(n * 100) / 100) || 0); };

// The same drawing written in one way: no comments, tooltips or hooks for scripts, names
// of parts by their order, attributes in order of the alphabet, and numbers rounded. How
// strong the glow round a caption is belongs to the renderer and makes no other picture.
function plain(svg) {
  const names = new Map(), name = id => { if (!names.has(id)) names.set(id, "p" + names.size); return names.get(id); };
  return svg.replace(/<!--[\s\S]*?-->/g, "").replace(/<(title|desc|metadata)\b[^>]*>[\s\S]*?<\/\1>/g, "").replace(/<([\w:]+)((?:\s+[\w:-]+\s*=\s*"[^"]*")*)\s*(\/?)>/g, (_, tag, attributes, close) => {
    const kept = [...attributes.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)].filter(([, k]) => !/^(?:class|role|tabindex|focusable|xmlns.*|data-.*|aria-.*)$/.test(k) && !(tag === "text" && /^stroke-(?:width|opacity)$/.test(k))).map(([, k, v]) => {
      if (k === "id") return [k, name(v)];
      if (/href$/.test(k) && v[0] === "#") return ["href", name(v.slice(1))];
      // A colour is no number, though "#1e2" reads as one.
      return [k, v.split(/(url\(#[^)]*\)|#[0-9a-fA-F]{3,8}\b)/).map((s, i) => (i % 2 ? (s[0] === "u" ? name(s.slice(5, -1)) : s.toLowerCase()) : s.replace(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi, n => " " + number(n) + " ")).replace(/[\s,]+/g, " ").trim()).join(" ")];
    });
    return `<${tag} ${kept.sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => k + "=" + v).join(";")}${close}>`;
  }).replace(/\s+/g, " ").replace(/> </g, "><").trim();
}

function likeness(world) {
  const plate = map.plate({ ...world, assets: { grain: "", font: "" } }, plateStyle(world));
  // The name and the title stand beside the plate wherever it is shown.
  return crypto.createHash("sha256").update([world.name, world.title, world.author, plain(plate.ground), plain(plate.labels)].join("\0")).digest("hex").slice(0, 16);
}

function pictureOf(sheet, dataDir = path.join(__dirname, "../../data")) {
  const { worlds: [world] } = compile({ spec: path.join(dataDir, sheet, "map.json"), reliefTier: "none" });
  return likeness(world);
}

module.exports = { likeness, pictureOf, plain };
