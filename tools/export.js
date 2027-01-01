// Plan every file before starting a render. The browser and this exporter both
// use the same plate, route overlays and sheet layout.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { cli } = require("./cli");
const { compile } = require("./data");
const { slug } = require("../engine/styles");
const { sharedAssets, attachRelief } = require("../engine/assets");
const { unique } = require("../engine/validation");
const map = require("../atlas/cartography");
const journeys = require("../atlas/journeys");
const hash = (content) => createHash("sha256").update(content).digest("hex");
const filename = (name) => slug(name) || "item-" + hash(name).slice(0, 12);

function sheets(world, options = {}) {
  const rows = [{ file: "world.svg", box: map.world, title: world.name }];
  if (options.worldOnly) return rows;
  for (const [name, box] of Object.entries(world.places.regions)) {
    rows.push({ file: "regions/" + filename(name) + ".svg", box, title: name });
  }
  world.books.forEach((book, i) => {
    const prefix = String(i + 1).padStart(2, "0") + "-" + filename(book.title) + "/";
    for (const r of book.routes) {
      const file = prefix + (r.members ? "groups/" : "individuals/") + filename(r.name) + ".svg";
      rows.push({ file, box: journeys.bounds(world, [r]), title: book.title, routes: [r] });
    }
  });
  unique(
    rows.map((r) => r.file),
    world.id + " exports",
  );
  return rows;
}

function worldPlan(world, size, rows) {
  const styles = Object.entries(world.styles).map(([id, s]) => ({
    id,
    folder: slug(s.label),
    format: s.format,
    ink: Boolean(s.ink),
  }));
  return { id: world.id, styles, size, sheets: styles.length * rows.length };
}

function plan(model, options = {}) {
  return model.worlds.map((world) => worldPlan(world, model.sizes[0], sheets(world, options)));
}

function exportMaps(options) {
  if (process.env.MYTHOGRAPH_RELEASE === "1") {
    const editions = require("./site-books").selection()?.editions || {};
    const pinned = new Set(Object.values(editions).flatMap(e => e.sheets));
    options = { ...options, readWorld: (id, make) => pinned.has(id)
      ? JSON.parse(fs.readFileSync(path.join(__dirname, "../.build/editions", id + ".json"), "utf8"))
      : make() };
  }
  const model = compile(options);
  const rowsByWorld = model.worlds.map((world) => sheets(world, options));
  const plans = model.worlds.map((world, i) => worldPlan(world, model.sizes[0], rowsByWorld[i]));
  if (options.plan) return console.log(JSON.stringify(plans));
  const assets = sharedAssets(),
    hashes = {};
  const reliefOpts = { ...options, reliefTier: options.reliefTier ?? "print" };
  for (const [i, world] of model.worlds.entries()) {
    const data = { ...attachRelief(world, reliefOpts), assets };
    const rows = rowsByWorld[i];
    for (const { id, folder } of plans[i].styles) {
      const p = map.plate(data, id);
      for (const row of rows) {
        const file = world.id + "/" + folder + "/" + row.file;
        const content = journeys.sheet(data, p, row.box, row.title, row.routes, plans[i].size);
        if (options.hash) hashes[file] = hash(content);
        else {
          const dest = path.join(options.out, file);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.writeFileSync(dest, content);
        }
      }
    }
  }
  if (options.hash) console.log(JSON.stringify(hashes));
  else console.log(plans.reduce((n, p) => n + p.sheets, 0) + " sheets written to " + options.out);
}
if (require.main === module) cli("export", exportMaps);
module.exports = { plan, sheets, exportMaps };
