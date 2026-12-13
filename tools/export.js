// Self-contained sheets remain useful after extraction, without the reader.
const fs = require("node:fs");
const path = require("node:path");
const { openWorld, shared, collection } = require("./data");
const map = require("../atlas/cartography");
const journeys = require("../atlas/journeys");
const folder = process.argv[2] || "sheets";
const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const seen = new Set();
const hashes = {};
function save(file, content) {
  if (seen.has(file)) throw Error("Duplicate output " + file);
  seen.add(file);
  if (folder === "--hash") {
    hashes[file.slice(folder.length + 1)] = require("node:crypto")
      .createHash("sha256")
      .update(content)
      .digest("hex");
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}
const ids = process.argv.length > 3 ? process.argv.slice(3) : collection.map((w) => w.id);
for (const id of ids) {
  const data = { ...openWorld(id), assets: shared };
  for (const style of Object.keys(map.styles)) {
    const p = map.plate(data, style);
    const draw = (box, name, routes) => journeys.sheet(data, p, box, name, routes);
    const root = folder + "/" + id + "/" + slug(map.stylesFor(data)[style]) + "/";
    save(root + "world.svg", draw(map.world, data.name));
    for (const [name, box] of Object.entries(data.places.regions)) {
      save(root + "regions/" + slug(name) + ".svg", draw(box, name));
    }
    data.books.forEach((book, i) => {
      const prefix = root + String(i + 1).padStart(2, "0") + "-" + slug(book.title) + "/";
      for (const r of book.routes) {
        const file = prefix + (r.members ? "groups/" : "individuals/") + slug(r.name) + ".svg";
        save(file, draw(journeys.bounds(data, [r]), book.title, [r]));
      }
    });
  }
}
if (folder === "--hash") console.log(JSON.stringify(hashes));
else console.log(seen.size + " sheets written to " + folder);
