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

function sheets(world) {
  const rows = [{ file: "world.svg", box: map.world, title: world.name }];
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
function plan(model) {
  return model.worlds.map((world) => {
    const styles = Object.entries(world.styles).map(([id, s]) => ({
      id,
      folder: slug(s.label),
      format: s.format,
    }));
    return { id: world.id, styles, size: model.sizes[0], sheets: styles.length * sheets(world).length };
  });
}
function exportMaps(options) {
  const model = compile(options);
  const plans = plan(model);
  if (options.plan) return console.log(JSON.stringify(plans));
  const assets = sharedAssets(),
    hashes = {};
  for (const [i, world] of model.worlds.entries()) {
    const data = { ...attachRelief(world, options), assets };
    const rows = sheets(world);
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
