// One plate at a time. Compose in physical units, then ask Chromium to keep
// the paths and type in the PDF. Make the raster proof from that same PDF.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { parseArgs } = require("node:util");
const { compile } = require("../engine/spec");
const { printFontsCSS, attachRelief } = require("../engine/assets");
const { printLayout, printDepth } = require("../engine/print-layout");
const { groupOfSheet, loadSheetSource } = require("./kit/source");
const { strokes } = require("./review/geometry");
const { plate, world, esc } = require("../atlas/cartography");
const { palette, visible } = require("../atlas/render/engraving");
const { renderSVG } = require("../atlas/render/overlays");

const usage = `node tools/print.js SHEET [--format A3|A2|A1|24x36] [--style ink|parchment|relief]
                          [--set ID | --base] [--out DIR]

Print in ink on the planned paper with the planned set, if any. Use --base
to omit all layers. Writes a PDF and a 300 dpi PNG in .scratch/print.
Requires Python 3 with Pillow, Chromium and pdftoppm (Poppler).`;

// Consecutive chapters share a range. An omitted chapter splits it.
function editions({ sheet, group }) {
  const cited = new Set(sheet.sources);
  const entries = [];
  for (const book of group.manifest.volumes) {
    const ranges = [];
    let last;
    for (const u of book.units) {
      if (!cited.has(u.cite_id) || u.label === book.title) {
        last = null;
        continue;
      }
      if (!last) ranges.push(last = [u.label]);
      else last[1] = u.label;
    }
    if (ranges.length || book.units.some(u => cited.has(u.cite_id))) {
      entries.push([book.edition, ...ranges.map(r => r.join("–"))].join(", "));
    }
  }
  return entries;
}

// Use the citations behind these bases, including measures nested in a
// section's tables. Other findings for the same book may belong to a
// different plate. One printed authority per finding fits in the colophon.
function authorities({ sheet, group, citations }) {
  const refs = new Set(sheet.sources);
  function collect(row) {
    if (!row || typeof row !== "object") return;
    for (const id of row.refs || []) refs.add(id);
    for (const child of Object.values(row)) collect(child);
  }
  for (const id of sheet.plate.base.ids || []) {
    if (!/^[a-z][a-z0-9-]*$/.test(id)) throw Error("Invalid base " + id);
    const file = path.join(__dirname, "generators", sheet.group, "base", id + ".json");
    collect(JSON.parse(fs.readFileSync(file, "utf8")));
  }
  // Chapters already printed in an edition range cannot also serve as
  // the outside authority for a finding. Keep citations unique when the
  // same survey underlies more than one part of the plate.
  const chapters = new Set(group.manifest.volumes.flatMap(b => b.units.map(u => u.cite_id))
    .filter(id => sheet.sources.includes(id)));
  const sources = new Set();
  for (const finding of group.research?.findings || []) {
    const matches = finding.refs.filter(id => refs.has(id) && !chapters.has(id)).map(id => citations[id]);
    const source = matches.find(s => /https?:\/\//.test(s)) || matches[0];
    if (source) sources.add(source);
  }
  return [...sources];
}

// Let the painter make the sample, including its dashes, hatch or marker,
// with the same pen and at the same physical size as the layer itself.
function layerSample(c, layer, zoomRatio) {
  const sample = { id: layer.id, kind: layer.kind, color: layer.color, dash: layer.dash, defaultOn: true };
  const first = rows => rows?.find(r => visible(r, zoomRatio));
  const line = first(layer.lines), area = first(layer.polygons), mark = first(layer.markers);
  if (line) sample.lines = [{ ...line, points: [[1, 5], [39, 5]], label: "", closed: false }];
  else if (area) sample.polygons = [{ ...area, points: [[1, 1], [39, 1], [39, 9], [1, 9]], label: "", smooth: false }];
  else if (mark) sample.markers = [{ ...mark, at: [20, 5], label: "" }];
  else return "";
  return renderSVG(c, [sample], { zoomRatio }).replaceAll("ovHatch_", "key_" + layer.id + "_");
}

// Median line width by approximate area on paper. Counting paths would
// give a string of tiny rocks more say than the whole coastline.
function samplePen(rows) {
  if (rows.every(r => r.sw === rows[0].sw)) return rows[0];
  const pens = rows.map(row => {
    let length = 0;
    for (const line of strokes(row.d)) {
      for (let i = 1; i < line.length; i++) {
        length += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      }
    }
    return { row, area: length * row.sw };
  }).sort((a, b) => a.row.sw - b.row.sw);
  let remaining = pens.reduce((sum, pen) => sum + pen.area, 0) / 2;
  return pens.find(pen => (remaining -= pen.area) <= 0).row;
}

function keyEntry(label, svg) {
  return svg
    ? `<div class="pen"><svg viewBox="0 0 40 10">${svg}</svg>${esc(label)}</div>`
    : `<b>${esc(label)}</b>`;
}

function baseKey(geo, sheet, c, zoom) {
  if (sheet.plate.print.engraved_key) return [];
  const marks = [], pens = palette(c);
  const roles = {
    cut: "In section", beyond: "Beyond the cut", hidden: "Hidden", assumed: "Assumed",
    level: "Level", shore: "Shore", contour: "Contour", index: "Index contour",
  };
  const byRole = Object.groupBy((geo.engraving || []).filter(r =>
    r.d && r.stroke && r.sw > 0 && r.opacity !== 0 && visible(r, zoom) && Object.hasOwn(roles, r.role)), r => r.role);
  for (const [role, label] of Object.entries(roles)) {
    if (!byRole[role]) continue;
    const row = samplePen(byRole[role]);
    const pattern = row.dash ? ` stroke-dasharray="${row.dash.join(" ")}"` : "";
    marks.push(keyEntry(label, `<path d="M1 5H39" stroke="${pens[row.stroke]}" stroke-width="${row.sw}"
      opacity="${row.opacity ?? 1}"${pattern}/>`));
  }
  const words = sheet.wording?.captions?.["print-key"];
  if (words) marks.push(`<p>${esc(words)}</p>`);
  if (marks.length) marks.unshift("<h2>Key</h2>");
  return marks;
}

function key(geo, sheet, c, zoom, set) {
  const marks = baseKey(geo, sheet, c, zoom);
  if (set) {
    marks.push(`<h2>${esc(set.label)}</h2>`);
    for (const id of set.layer_ids) {
      const layer = geo.overlays.find(ov => ov.id === id);
      if (!layer) throw Error("Set names missing layer " + id);
      marks.push(keyEntry(layer.label, layerSample(c, layer, zoom)));
      const note = layer.note || sheet.plate.layers?.find(ov => ov.id === id)?.note;
      if (note) marks.push(`<p>${esc(note)}</p>`);
    }
  }
  return marks.join("");
}

function compose(data, source, { format, style = "ink", set, base } = {}) {
  const { sheet } = source, plan = sheet.plate, geo = data.geography;
  if (!plan || geo.standard !== 4) throw Error("Expected a planned standard 4 plate");
  if (base && set !== undefined) throw Error("Choose either --base or --set");
  const wanted = base ? undefined : set ?? plan.print.set_id;
  const selection = geo.sets?.find(s => s.id === wanted);
  if (wanted !== undefined && !selection) throw Error("Unknown set " + wanted);
  const page = printLayout(format ?? plan.print.format);
  const zoomRatio = printDepth(page, plan.depth);
  const activeOverlays = selection?.layer_ids || [];
  if (geo.measuredRelief && data.styles[style]?.usesRelief) {
    const size = page.layoutMm.art.slice(2).map(mm => Math.ceil(300 * mm / 25.4)).join("x");
    data = attachRelief(data, { tier: "print", size });
  }
  const p = plate({ ...data, assets: { font: printFontsCSS() } }, style, { zoomRatio, activeOverlays });
  const { c } = p;
  const art = p.ground + p.labelsAt(world, 1, { zoomRatio });
  const cited = authorities(source);
  const models = plan.references.filter(r => !cited.some(s => s.includes(r.url)));
  const references = models.length ? `<section><h2>Reference plates</h2>${models.map(r =>
    `<p>${esc(r.title)}</p>`).join("")}</section>` : "";
  const sources = [...editions(source), ...cited].map(s =>
    esc(s.replace(/,?\s+https?:\/\/\S+$/, "").replace(/\.$/, ""))).join(" · ");
  const [w, h] = page.trimMm;
  const { title, art: drawing, legend, footer } = page.layoutMm;
  const bounds = ([x, y, width, height]) =>
    `left:${x}mm;top:${y}mm;width:${width}mm;height:${height}mm`;
  const body = Math.max(9, legend[2] / 7);
  // A ruler against this length detects any fit-to-page scaling by the printer.
  const bar = geo.scale?.width && geo.scale.label
    ? `<p>${esc(geo.scale.label)} · ${(geo.scale.width * page.mmPerSceneUnit).toFixed(1)} mm on paper</p>` : "";
  const byline = [sheet.author, sheet.name !== sheet.title && sheet.title].filter(Boolean).join(" · ");
  // Inspect only the visible lettering at the depth going to press. An
  // engraved title supplies the title of the print, including in a cartouche.
  const normal = s => s.replace(/\s+/g, " ").trim().toLowerCase();
  const titled = [...art.matchAll(/<text\b[^>]*>(.*?)<\/text>/gs)]
    .some(m => normal(m[1].replace(/<[^>]+>/g, "")) === normal(esc(sheet.name)));
  const head = titled
    ? `<header class="running">${esc(byline)}</header>`
    : `<header><h1>${esc(sheet.name)}</h1>${esc(byline)}</header>`;
  const html = `<!doctype html><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">
    <title>${esc(sheet.name)}</title>
    <style>${p.font}
    @page { size:${w}mm ${h}mm; margin:0 }
    body { margin:0; color:${c.pen}; background:${c.paper}; print-color-adjust:exact;
      font-family:CartographerText; line-height:1.32; font-synthesis:none }
    header,main,aside,footer { position:absolute; box-sizing:border-box }
    header { ${bounds(title)}; text-align:center; font-size:${body}pt; border-bottom:0.2mm solid }
    header.running { display:flex; align-items:center; justify-content:center;
      text-transform:uppercase; letter-spacing:0.18em }
    header.running,h1,h2,b,main text { font-family:Cartographer,CartographerText }
    h1,h2,b { font-weight:bold; margin:0 }
    h1 { font-size:2.6em; line-height:1.22; letter-spacing:0.12em; text-transform:uppercase }
    h2 { font-size:1.08em; margin:1.4em 0 0.6em; letter-spacing:0.09em }
    main { ${bounds(drawing)} }
    main svg { width:100%; height:100%; display:block }
    aside { ${bounds(legend)}; font-size:${body}pt; display:flex; flex-direction:column;
      justify-content:space-between; padding:1em 0 1em 0.6em }
    aside section { flex:none }
    p { margin:0 0 0.55em }
    .pen { display:flex; align-items:center; gap:0.7em; margin:0.3em 0 }
    .pen svg { width:${40 * page.mmPerSceneUnit}mm; flex:none }
    footer { ${bounds(footer)}; font-size:${Math.max(8, body * 0.85)}pt;
      border-top:0.2mm solid; display:flex; gap:3em; padding-top:0.85em }
    address { margin-left:auto; text-align:right; white-space:nowrap; font-style:normal }
    </style>
    ${head}
    <main><svg viewBox="${world.join(" ")}" xmlns="http://www.w3.org/2000/svg">${art}</svg></main>
    <aside><section><p>${esc(sheet.note)}</p>
      <h2>Scale</h2><p>${esc(plan.base.scale)}</p>${bar}
      ${key(geo, sheet, c, zoomRatio, selection)}</section>${references}</aside>
    <footer><div><b>Sources</b> ${sources}</div>
      <address>Mythograph · ${new Date().getFullYear()}<br>${esc(c.label)} · ${page.id}</address></footer>`;
  const name = [data.id, style, page.id, selection?.id].filter(Boolean).join("-");
  return { name, html, zoomRatio, pixels: page.trimMm.map(mm => Math.round(mm * 300 / 25.4)) };
}

function print(args) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
    format: { type: "string" }, style: { type: "string" }, set: { type: "string" },
    base: { type: "boolean" }, out: { type: "string", default: ".scratch/print" }, help: { type: "boolean", short: "h" },
  } });
  if (values.help) return console.log(usage);
  const [id] = positionals;
  if (positionals.length !== 1 || !/^[a-z][a-z0-9-]*$/.test(id)) throw Error(usage);
  const spec = path.join(__dirname, "..", "data", id, "map.json");
  const [data] = compile({ spec, reliefTier: "none" }).worlds;
  const page = compose(data, loadSheetSource(groupOfSheet(id, data), id), values);
  fs.mkdirSync(values.out, { recursive: true });
  const dest = path.join(values.out, page.name);
  const job = spawnSync(process.env.PYTHON || "python3", ["-B", path.join(__dirname, "print.py"), dest],
    { input: JSON.stringify(page), stdio: ["pipe", "inherit", "inherit"], timeout: 180000 });
  if (job.error) throw job.error;
  if (job.status !== 0) throw Error("Printing failed");
  console.log(`${dest}.pdf and .png · ${page.pixels.join(" × ")} · depth ${page.zoomRatio}`);
}

if (require.main === module) {
  try { print(process.argv.slice(2)); }
  catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { compose };
