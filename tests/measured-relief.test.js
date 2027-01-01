const { test } = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { relief, hillshade, shade } = require("../tools/kit/relief");
const { getReliefAsset, reliefCacheKey } = require("../engine/relief");
const { compose } = require("../tools/print");
const { printLayout } = require("../engine/print-layout");
const { loadSheetSource } = require("../tools/kit/source");
const { plate } = require("../atlas/cartography");

const id = "treasure-island";
const base = require("../tools/generators/treasure-island/base/island.json");
const [w] = compile({ ids: [id], reliefTier: "none" }).worlds;

test("level ground is lightest and equal slopes darken away from the north-west", () => {
  assert.equal(shade(0, 0), 0);
  assert.ok(0 < shade(0.2, 0.2) && shade(0.2, 0.2) < shade(-0.2, 0.2));
  assert.ok(shade(-0.2, 0.2) < shade(-0.2, -0.2));
  assert.ok(shade(-0.2, -0.2) < shade(-0.4, -0.4));
});

test("the clearing line crosses the same slopes in section and shade", () => {
  const spec = w.geography.measuredRelief;
  assert.equal(spec?.base, "island");
  const { origin: [ox, oy], scale } = spec;
  const pixels = hillshade(base, spec, 1400, 960);
  const model = relief(base, { draw: false });
  const [a, b] = base.lines[0];
  let tested = 0;
  for (let j = 1; j < 100; j++) {
    const [x, y] = a.map((v, i) => Math.floor([ox, oy][i] + scale * (v + (b[i] - v) * j / 100)));
    const z = (u, v) => model.height((x + 0.5 + u - ox) / scale, (y + 0.5 + v - oy) / scale);
    if (z(0, 0) < 10) continue;
    const grade = (u, v) => (z(u, v) - z(-u, -v)) * scale / (2 * base.verticalPerUnit);
    const expected = shade(grade(1, 0), grade(0, 1));
    assert.ok(Math.abs(pixels[y * 1400 + x] - expected) < 14, "slope at station " + j);
    tested++;
  }
  assert.ok(tested > 50);
  assert.equal(pixels[300 * 1400 + 45], 0);
});

test("the export uses the measured asset, with no raster on the other two plates", () => {
  const options = { tier: "web", webSize: "1400x960" };
  const asset = getReliefAsset(w, options);
  assert.ok(asset);
  assert.equal(asset.key, reliefCacheKey(w, options));
  assert.notEqual(asset.key, reliefCacheKey(w, { tier: "print" }));
  const data = { ...w, relief: asset.uri, assets: { font: "", grain: "" } };
  const at = style => plate(data, style, { zoomRatio: 2.4 }).ground;
  assert.ok(at("relief").includes(asset.uri));
  for (const style of ["parchment", "ink"]) assert.ok(!at(style).includes(asset.uri));
});

test("the press samples the art rectangle at 300 dpi, independent of the reader asset", () => {
  const { html } = compose(w, loadSheetSource(id, id), { style: "relief", format: "A3" });
  const image = html.match(/<image [^>]*href="data:image\/webp;base64,([^"]+)/);
  assert.ok(image);
  const data = Buffer.from(image[1], "base64");
  assert.equal(data.toString("ascii", 12, 16), "VP8L");
  const sizes = data.readUInt32LE(21);
  assert.deepEqual([1 + (sizes & 16383), 1 + ((sizes >>> 14) & 16383)],
    printLayout("A3").layoutMm.art.slice(2).map(n => Math.ceil(300 * n / 25.4)));
});
