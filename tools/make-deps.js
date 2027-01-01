// Print the Make rules which depend on the contents of the catalogue.
const fs = require("node:fs");
const path = require("node:path");
const { slug } = require("../engine/styles");
const { resolvePart } = require("../engine/validation");
const { loadEngine } = require("../engine/config");
const { discoverMaps } = require("../engine/spec");
const { selection } = require("./site-books");
const engine = loadEngine();
const { execFileSync } = require("node:child_process");
const root = "data/collection.json";
const stage = process.env.STAGE || "live";
function part(owner, name) {
  const file = path.relative(".", resolvePart(owner, name, owner));
  if (!/^[\w./-]+$/.test(file)) throw Error("Unsafe Make dependency " + file);
  return file;
}

function sheet(ref, commit) {
  const read = f => JSON.parse(commit
    ? execFileSync("git", ["show", commit + ":" + f], { encoding: "utf8", maxBuffer: 64 << 20 })
    : fs.readFileSync(f, "utf8"));
  const file = part(root, ref);
  const m = read(file);
  const deps = new Set([file]);
  function input(value, owner = file) {
    if (typeof value !== "string") return value;
    const f = part(owner, value);
    deps.add(f);
    return read(f);
  }
  const geo = input(m.geography);
  if (geo.levels) input(geo.levels, typeof m.geography === "string" ? part(file, m.geography) : file);
  for (const field of [m.books, m.places, m.passages, m.levels].flat()) if (typeof field === "string") deps.add(part(file, field));
  const land = [m.land].flat().filter(Boolean).map(f => input(f));
  const relief = land.some(l => ["ridges", "rivers", "hills"].some(k => l[k]?.length)) &&
    Object.values(engine.styles[geo.chart || "land"]).some(s => s.usesRelief);
  if (!/^[a-z][a-z0-9-]*$/.test(m.id) || file !== "data/" + m.id + "/map.json") throw Error("Unexpected sheet path " + file);
  return { id: m.id, deps: [...deps], relief, title: m.title || m.name, layout: m.layout || engine.defaultLayout };
}
// Source checks depend on the working files. The site's terrain, layout and
// collection membership come from the sheets that will actually be served.
const shown = selection();
const revisions = new Map(Object.values(shown?.editions || {}).flatMap(e => e.sheets.map(id => [id, e.commit])));
const sheets = discoverMaps(root, { stage }).map(ref => {
  const working = sheet(ref), commit = revisions.get(working.id);
  return commit ? { ...sheet(ref, commit), deps: working.deps } : working;
});
const collections = Object.entries(Object.groupBy(sheets, s => s.title)).map(([title, rows]) => [slug(title), rows]);
if (new Set(collections.map(([key]) => key)).size !== collections.length) throw Error("Duplicate collection slug");
const ids = rows => rows.map(s => s.id).join(" ");
console.log("# stage:", stage);
console.log("SHEETS :=", ids(sheets));
console.log("EDITION_SHEETS :=", [...revisions.keys()].join(" "));
const site = sheets.filter(s => !shown || shown.sheets.includes(s.id));
console.log("LAND_SHEETS :=", ids(sheets.filter(s => s.relief)));
console.log("SITE_SHEETS :=", ids(site));
console.log("SITE_LAND_SHEETS :=", ids(site.filter(s => s.relief)));
console.log("COLLECTIONS :=", collections.map(([key]) => key).join(" "));
const layouts = Object.entries(Object.groupBy(site, s => s.layout));
console.log("DEFAULT_LAYOUT :=", layouts.length ? layouts.sort((a, b) => b[1].length - a[1].length)[0][0] : engine.defaultLayout);
for (const { id, deps } of sheets) console.log("$(BUILD)/worlds/" + id + ".json:", deps.join(" "));
for (const [name, rows] of collections) {
  console.log("dist/offline-" + name + ".html: IDS :=", ids(rows));
  console.log("dist/offline-" + name + ".html:", rows.map(s => "$(BUILD)/" + (revisions.has(s.id) ? "editions" : "worlds") + "/" + s.id + ".json").join(" "));
}
