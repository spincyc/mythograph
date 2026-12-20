// Writes a sheet folder: map, geography, land, places, passages and books.
// Obvious mistakes stop it before anything reaches the disk, with every one named.
const fs = require("node:fs");
const path = require("node:path");
const { round, dist } = require("./shapes");
const { sources: validateSources } = require("../../engine/geography");

// The largest plate the library takes for each kind of chart, in KB of SVG.
// Illustrated land sheets (with structures or lines) receive 128 KB, synced with tools/build.js plateLimit().
const LIMIT = { land: 48, landIllustrated: 128, genealogy: 96, timeline: 96, diagram: 224, stars: 224, elevation: 320 };

// JSON that a person can read: points and short records stay on one line.
function text(v, indent = 0) {
  const pad = " ".repeat(indent);
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  const wrap = (cells) => {
    const rows = [""];
    for (const c of cells) {
      if (rows.at(-1) && rows.at(-1).length + c.length + indent > 112) rows.push("");
      rows[rows.length - 1] += (rows.at(-1) && " ") + c + ",";
    }
    rows[rows.length - 1] = rows.at(-1).slice(0, -1);
    return rows.length === 1 ? "[" + rows[0] + "]" : "[\n" + rows.map((r) => pad + "  " + r).join("\n") + "\n" + pad + "]";
  };
  if (Array.isArray(v)) {
    if (v.every((x) => x === null || typeof x !== "object")) return v.join("").length < 160 || v.every(Number.isFinite) ? wrap(v.map((x) => JSON.stringify(x))) : "[\n" + v.map((x) => pad + "  " + JSON.stringify(x)).join(",\n") + "\n" + pad + "]";
    if (v.every((p) => Array.isArray(p) && p.length < 4 && p.every(Number.isFinite))) return wrap(v.map((p) => "[" + p.join(",") + "]"));
    return "[\n" + v.map((x) => pad + "  " + text(x, indent + 2)).join(",\n") + "\n" + pad + "]";
  }
  const cells = Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => JSON.stringify(k) + ": " + text(x, indent + 2));
  const one = "{ " + cells.join(", ") + " }";
  if (!cells.length) return "{}";
  return indent && !one.includes("\n") && one.length + indent < 118 ? one : "{\n" + cells.map((c) => pad + "  " + c).join(",\n") + "\n" + pad + "}";
}
const writeJSON = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text(value) + "\n");
};

// ---- economy ----
const span = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); };
const points = (pts, closed) => {
  const out = [];
  for (const [x, y] of pts) { const p = [round(x), round(y)]; if (!out.length || out.at(-1)[0] !== p[0] || out.at(-1)[1] !== p[1]) out.push(p); }
  if (closed && out.length > 1 && dist(out[0], out.at(-1)) === 0) out.pop();
  return out;
};
// b joined to a when an end of one rests on an end of the other.
function join(a, b) {
  for (const q of [b, [...b].reverse()]) {
    if (dist(a.at(-1), q[0]) < 0.75) return [...a, ...q];
    if (dist(a[0], q.at(-1)) < 0.75) return [...q, ...a];
  }
}
// Rounds a part to tenths, drops what is too small to draw, runs touching strokes
// together and leaves specks for the close view. Do this once, to the whole scene.
function tidy(part) {
  const lines = [];
  for (const l of part.lines) {
    const p = points(l.points), weight = Math.max(0.2, round(l.weight ?? 1));
    if (p.length < 2) p.push([round(p[0][0] + 0.1), p[0][1]]);
    const size = span(p), small = size < 40 && weight <= 0.4 || size < 9 && weight <= 0.6 || size < 5.5 && weight <= 0.8 || size < 4 && weight < 1;
    const next = { ...l, points: p, weight, ...(!l.minZoom && small && { minZoom: 1.5 }) };
    const mate = lines.slice(-6).find((k) => k.kind === next.kind && k.minZoom === next.minZoom && Math.abs(k.weight - weight) < 0.1 && k.points.length + p.length < 90 && join(k.points, p));
    if (mate) mate.points = join(mate.points, p);
    else lines.push(next);
  }
  return { structures: part.structures.map((s) => ({ ...s, points: points(s.points, true) })).filter((s) => s.points.length > 2 && span(s.points) > 0.4), lines };
}

// ---- the sheet ----
// The compiler accepts unlinked print references. Ask for enough detail
// here to distinguish a citation like “Author, Title” from a placeholder.
function checkSource(value) {
  try {
    validateSources([value], "sources");
  } catch {
    return false;
  }
  return /^https?:\/\//.test(value) || /\S.*[,·]\s*\S/u.test(value);
}

// Everything wrong with a sheet that can be seen without drawing it.
function faults({ id, name, note, sources = [], anchors = {}, geography = {}, places = {}, passages = [], books = [] }) {
  const out = [], say = (ok, what) => ok || out.push(what);
  say(/^[a-z][a-z0-9-]*$/.test(id || ""), "id: use lowercase letters, digits and hyphens");
  say(name, "name: the sheet needs one");
  say(note, "note: say what is known, what is estimated and what is invented");
  const bibliography = geography.sources ?? sources;
  say(bibliography.length, "sources: list at least one");
  for (const s of bibliography) say(checkSource(s), `sources: ${s} is not a web address or a printed citation`);
  const spots = { ...places.settlements, ...places.estimates };
  const resolveAt = (v) => {
    if (typeof v === "string") return anchors[v];
    const raw = Array.isArray(v) ? v : v?.at;
    if (typeof raw === "string") return anchors[raw];
    return Array.isArray(raw) && raw.length >= 2 && Number.isFinite(raw[0]) && Number.isFinite(raw[1]) ? raw : null;
  };
  const minZoomOf = (v) => (Array.isArray(v) ? Number(v[5]) || 1 : Number(v?.minZoom) || 1);
  const stops = new Set([...Object.keys(spots), ...(geography.nodes || []).map((n) => n.name), ...(geography.events || []).map((e) => e.name), ...(geography.stops || []).map((s) => s.name)]);
  for (const k of Object.keys(places.settlements || {})) say(!places.estimates || !(k in places.estimates), `places: ${k} is both a settlement and an estimate`);
  for (const [k, v] of [...Object.entries(spots), ...Object.entries(places.titles || {})]) {
    const pt = resolveAt(v);
    if (!pt) {
      const ref = typeof v === "string" ? v : v?.at;
      say(false, `places: ${k} has an unknown anchor or invalid coordinate (${ref})`);
      continue;
    }
    const [x, y] = pt;
    say(x > 14 && x < 1386 && y > 14 && y < 946, `places: ${k} at ${round(x)}, ${round(y)} is outside the frame`);
  }
  const near = Object.entries(spots)
    .map(([k, v]) => [k, v, resolveAt(v)])
    .filter(([, v, pt]) => pt && !(minZoomOf(v) > 1));
  near.forEach(([a, , p], i) => near.slice(i + 1).forEach(([b, , q]) => say(dist(p, q) > 9, `places: ${a} and ${b} stand on top of each other`)));
  const legs = new Set(passages.flatMap((p) => [p.from + " → " + p.to, ...(p.directed ? [] : [p.to + " → " + p.from])])), walked = new Set();
  for (const p of passages) say(p.break || p.via?.length, `passages: ${p.from} → ${p.to} needs via, with at least one bend`);
  for (const p of passages) for (const k of [p.from, p.to]) say(stops.has(k), `passages: no place called ${k}`);
  books.forEach((b, i) => {
    say(b.title, `books[${i}]: needs a title`);
    for (const r of b.routes || []) {
      say(b.sources?.length ? r.refs?.length : true, `${r.name}: refs should point into the book’s sources`);
      for (const n of r.refs || []) say(Number.isInteger(n) && n >= 0 && n < (b.sources || []).length, `${r.name}: there is no source ${n}`);
      for (const s of r.stops) say(stops.has(s), `${r.name}: no place called ${s}`);
      r.stops.slice(1).forEach((s, j) => {
        const leg = r.stops[j] + " → " + s;
        walked.add(leg);
        say(s !== r.stops[j], `${r.name}: stops twice running at ${s}`);
        if (geography.chart === "elevation") say(legs.has(leg), `${r.name}: ${leg} needs a passage, or the trail will cut through the walls`);
      });
    }
  });
  for (const p of passages) say(walked.has(p.from + " → " + p.to) || (!p.directed && walked.has(p.to + " → " + p.from)), `passages: no route goes ${p.from} → ${p.to}`);
  return out;
}

// sheet: id, name, title, author, category, preview, layout, anchors, lead, levels, allLevels, preferDark, note, sources, geography,
// scene (a part, for an elevation sheet), land, places, passages, books.
// Returns { dir, spec, bytes, limit }.
function writeSheet(dir, sheet) {
  const { scene, land, places = {}, passages = [], books = [], note, sources } = sheet, chart = sheet.geography?.chart || "land";
  const geography = {
    chart,
    note,
    sources,
    ...(sheet.preferDark !== undefined ? { preferDark: sheet.preferDark } : {}),
    ...sheet.geography,
  };
  if (scene) {
    const drawn = tidy(scene);
    geography.structures = [...(geography.structures || []), ...drawn.structures];
    geography.lines = [...(geography.lines || []), ...drawn.lines];
  }
  const wrong = faults({ ...sheet, geography });
  if (wrong.length) throw Error("The sheet was not written.\n  " + wrong.join("\n  "));
  const files = { "geography.json": geography, ...(land && { "land.json": land }), "places.json": places, ...(passages.length && { "passages.json": passages }) };
  books.forEach((b, i) => { files[`book-${String(i + 1).padStart(2, "0")}.json`] = b; });
  const keep = ["title", "author", "category", "companion", "preview", "layout", "anchors", "lead", "levels", "allLevels"].filter((k) => sheet[k] !== undefined);
  const map = { version: 1, id: sheet.id, name: sheet.name, ...Object.fromEntries(keep.map((k) => [k, sheet[k]])), ...Object.fromEntries(Object.keys(files).filter((f) => !f.startsWith("book")).map((f) => [f.slice(0, -5), f])), books: Object.keys(files).filter((f) => f.startsWith("book")) };
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (/^book-\d\d\.json$/.test(f) && !files[f]) fs.rmSync(path.join(dir, f));
  for (const [name, value] of Object.entries({ "map.json": map, ...files })) writeJSON(path.join(dir, name), value);
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")) };
}
function sheetLimit(world) {
  const geo = world.geography || {};
  const chart = geo.chart || "land";
  if (chart === "land" && (geo.structures?.length || geo.lines?.length)) return LIMIT.landIllustrated * 1024;
  return LIMIT[chart] * 1024;
}
function defaultStyle(world) {
  if (world.geography?.preferDark) {
    if (world.styles.relief) return "relief";
    const darkKey = Object.keys(world.styles).find((k) => world.styles[k]?.dark);
    if (darkKey) return darkKey;
  }
  return Object.keys(world.styles)[0];
}
// Compiles the sheet and weighs the plate the library would show.
function weigh(spec) {
  const { worlds } = require("../data").compile({ spec });
  const bytes = Buffer.byteLength(require("../build").renderThumbSVG(worlds[0]));
  return { bytes, limit: sheetLimit(worlds[0]) };
}
// The whole sheet as the reader first draws it, with its words, as one SVG to look at.
// more is SVG to lay over it.
function picture(spec, more = "") {
  const { worlds, shared } = require("../data").library({ spec: path.resolve(spec), vectorOnly: true }), w = worlds[0];
  const plate = require("../../atlas/cartography").plate({ ...w, assets: shared }, defaultStyle(w));
  const body = (plate.ground + plate.labelsAt([0, 0, 1400, 960], 1)).replace(/&(?!amp;|lt;|gt;|quot;|#)/g, "&amp;");
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1400 960" width="1400" height="960"><style>${shared.font}text{font-family:Cartographer,Georgia,serif}</style>${body}${more}</svg>`;
}
// The last line of a generator: node examples/kit/NAME.js [folder]. It writes the sheet
// and picture.svg beside it, and says how much of the plate's budget it takes.
function finish(sheet) {
  const { dir, spec, bytes, limit } = writeSheet(process.argv[2] || path.join(".scratch/kit", sheet.id), sheet);
  fs.writeFileSync(path.join(dir, "picture.svg"), picture(spec));
  console.log(`${spec}\nThe plate takes ${Math.round(bytes / 1024)} KB of ${limit / 1024}.${bytes > limit ? " That is too much: use fewer dressed figures, or minZoom on small lines." : ""}`);
}

module.exports = { LIMIT, text, writeJSON, tidy, faults, writeSheet, weigh, picture, finish };
