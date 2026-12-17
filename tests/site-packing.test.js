const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const { readFileSync } = require("node:fs");
const { siteJSON, siteThumb, renderThumbSVG } = require("../tools/build");
const context = vm.createContext({
  Cartography: require("../atlas/render/base"), AtlasLabels: {}, Journeys: {}, AtlasCanvas: {},
  document: { getElementById: () => null }, atob, Blob, DecompressionStream, Response,
});
vm.runInContext(readFileSync(require.resolve("../atlas/reader/state"), "utf8"), context);

test("hosted previews round-trip the full SVG and plain sites keep standalone images", async () => {
  const { compile } = require("../engine/spec");
  const [world] = compile({ spec: "data/earthsea-timeline/map.json", reliefTier: "none" }).worlds;
  const svg = renderThumbSVG(world);
  assert.equal(siteThumb(world, {}), svg);
  const envelope = siteThumb(world, { pack: true });
  assert.ok(Buffer.byteLength(envelope) < Buffer.byteLength(svg));
  assert.deepEqual(await context._MR.unpack(JSON.parse(envelope)), { svg });
});

test("the site reader recovers nested fields without changing Unicode, numbers or addresses", async () => {
  const record = { id: "city", _url: "data/city.json", chapters: [{ n: 4.25, city: "Łódź" }], routes: ["旅", "Δ"] };
  for (const pack of [false, true]) {
    const value = JSON.parse(siteJSON(record, { pack }, ["chapters", "routes", "omitted"]));
    assert.equal(value._url, record._url);
    assert.equal(!!value._gzip, pack);
    assert.deepEqual(await context._MR.unpack(value), record);
  }
});

test("a corrupt compressed sheet can be reloaded", async () => {
  const record = { id: "city", _url: "data/city.json" };
  const payload = { places: {}, books: [] };
  const reader = context._MR;
  let count = 0;
  context.fetch = async () => ({ ok: true, json: async () => ++count === 1
    ? { _gzip: "AAA=" } : JSON.parse(siteJSON(payload, { pack: true }, ["places", "books"])) });
  await assert.rejects(reader.ensureWorldLoaded(record));
  assert.equal(record._url, "data/city.json");
  assert.ok((await reader.ensureWorldLoaded(record))._loaded);
  assert.equal(count, 2);
});

test("the hosted Bible packs one recoverable corpus and the standalone page keeps plain JSON", async () => {
  const { renderBible } = require("../tools/bible");
  const books = { books: [{ name: "Test", verses: ["á < & > </script>"] }], travels: { stages: [] } };
  const corpus = html => JSON.parse(html.match(/id="corpus">(.+?)<\/script>/)[1]);
  const packed = corpus(renderBible(books, "", data => siteJSON(data, { pack: true }, Object.keys(data))));
  assert.deepEqual(Object.keys(packed), ["_gzip"]);
  assert.deepEqual(await context._MR.unpack(packed), books);
  assert.deepEqual(corpus(renderBible(books, "")), books);
});
