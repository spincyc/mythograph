const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { version, vocabulary, collections, heritageLinks } = require("../data/taxonomy.json");
const { maps } = require("../data/collection.json");
const source = require("../research/unification-v3/corpus-taxonomy.json");
const live = new Map(source.collections.filter((c) => c.roles.includes("live")).map((c) => [c.id, c]));

test("each live collection opens on its first registered sheet and lists its actual visual forms", () => {
  // A title groups sheets even when their IDs have no common prefix, as with Urth and the Solar Cycle.
  const shelves = new Map();
  for (const file of maps) {
    const filename = path.join(__dirname, "../data", file);
    const { id, title, geography, companion } = require(filename);
    if (companion) continue;
    const { chart = "land", archetype } = require(path.join(path.dirname(filename), geography));
    if (!shelves.has(title)) shelves.set(title, { worldId: id, forms: new Set() });
    const { forms } = shelves.get(title);
    forms.add(chart);
    if (archetype) forms.add(archetype);
  }

  assert.equal(version, 1);
  assert.equal(collections.length, 58);
  assert.deepEqual(collections.map((c) => c.id).sort(), [...live.keys()].sort());
  assert.deepEqual(collections.map((c) => c.title).sort(), [...shelves.keys()].sort());
  for (const { id, title, worldId, visualForms } of collections) {
    const shelf = shelves.get(title);
    assert.equal(worldId, live.get(id).sheets[0].id, id);
    assert.equal(worldId, shelf.worldId, id);
    assert.deepEqual(visualForms, [...shelf.forms].sort(), id);
  }
});

test("facets preserve the catalogue's editorial labels and use only the live vocabulary", () => {
  assert.deepEqual(vocabulary.era, source.vocabulary.era);
  assert.deepEqual(vocabulary.spatialScale, source.vocabulary.scale);
  assert.deepEqual(vocabulary.temporalGeometry, source.vocabulary.time);
  for (const { id, tradition, era, spatialScale, temporalGeometry, visualForms } of collections) {
    const original = live.get(id);
    assert.match(tradition, /\S/, id);
    assert.equal(tradition, original.tradition, id);
    for (const facet of [spatialScale, temporalGeometry, visualForms]) {
      assert.ok(Array.isArray(facet) && facet.length > 0 && new Set(facet).size === facet.length, id);
    }
    assert.equal(era, original.era, id);
    assert.deepEqual(spatialScale, original.scale, id);
    assert.deepEqual(temporalGeometry, original.time, id);
  }
  for (const field of ["era", "spatialScale", "temporalGeometry", "visualForms"]) {
    const used = new Set(collections.flatMap((c) => c[field]));
    assert.deepEqual([...used].sort(), [...vocabulary[field]].sort(), field);
  }
});

test("heritage links retain both passage references and evidence only for live pairs", () => {
  const pairs = source.heritage.filter(({ from, to }) => live.has(from) && live.has(to));
  const ids = new Set(collections.map(c => c.id));
  assert.equal(new Set(heritageLinks.map(link => link.id)).size, 7);
  for (const { id, from, to } of heritageLinks) {
    assert.ok(from !== to && ids.has(from) && ids.has(to), id);
  }
  assert.deepEqual(heritageLinks, pairs);
});
