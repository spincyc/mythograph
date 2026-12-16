// Rebuild the modern coastline used for geographic context in volume maps.
// node tools/work-land.js path/to/ne_50m_land.geojson > assets/work-land.json
const fs = require("node:fs");
const { createHash } = require("node:crypto");
const { strict: assert } = require("node:assert");

const raw = fs.readFileSync(process.argv[2]);
assert.equal(createHash("sha256").update(raw).digest("hex"),
  "e874b27a51d146452be360cafb3cc50c86001074a67d534113e6534682f9826b");
const land = JSON.parse(raw);
const rings = [];
for (const { geometry } of land.features) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polygons) for (const ring of polygon) {
    const delta = [];
    let x = 0, y = 0;
    for (const [lon, lat] of ring) {
      const a = Math.round(lon * 100), b = Math.round(lat * 100);
      if (a !== x || b !== y) delta.push(a - x, b - y);
      x = a;
      y = b;
    }
    if (delta.length >= 8) rings.push(delta);
  }
}
console.log("[\n" + rings.map(r => JSON.stringify(r)).join(",\n") + "\n]");
