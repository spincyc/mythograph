const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { discoverMaps } = require("../engine/spec");
const { deriveTaxonomy } = require("../tools/library");
const rawTaxonomy = require("../data/taxonomy.json");

const maps = discoverMaps();
const liveWorlds = maps.map((file) => {
  const filename = path.join(__dirname, "../data", file);
  const spec = require(filename);
  const geo = require(path.join(path.dirname(filename), spec.geography));
  return { ...spec, geography: geo };
});
const { version, vocabulary, collections, heritageLinks, companions } = deriveTaxonomy(liveWorlds, rawTaxonomy);

test("each live collection opens on its lead sheet and derives its actual visual forms dynamically", () => {
  const shelves = new Map();
  for (const w of liveWorlds) {
    if (w.companion) continue;
    const { chart = "land", archetype } = w.geography;
    if (!shelves.has(w.title)) shelves.set(w.title, { worldId: w.id, forms: new Set() });
    const { forms } = shelves.get(w.title);
    forms.add(chart);
    if (archetype) forms.add(archetype);
  }

  assert.equal(version, 1);
  assert.ok(collections.length > 0);
  for (const { id, title, worldId, visualForms } of collections) {
    const shelf = shelves.get(title);
    assert.ok(shelf, id);
    assert.equal(worldId, shelf.worldId, id);
    assert.deepEqual(visualForms, [...shelf.forms].sort(), id);
  }
});

test("derived facets use only vocabulary present in live collections", () => {
  for (const { id, tradition, spatialScale, temporalGeometry, visualForms } of collections) {
    assert.match(tradition, /\S/, id);
    for (const facet of [spatialScale, temporalGeometry, visualForms]) {
      assert.ok(Array.isArray(facet) && facet.length > 0 && new Set(facet).size === facet.length, id);
    }
  }
  for (const field of ["era", "spatialScale", "temporalGeometry", "visualForms"]) {
    const used = new Set(collections.flatMap((c) => c[field]));
    assert.deepEqual([...used].sort(), [...vocabulary[field]].sort(), field);
  }
});

test("heritage links connect distinct live collections", () => {
  const ids = new Set(collections.map((c) => c.id));
  assert.equal(new Set(heritageLinks.map((link) => link.id)).size, heritageLinks.length);
  for (const { id, from, to } of heritageLinks) {
    assert.ok(from !== to && ids.has(from) && ids.has(to), id);
  }
});

test("derived companions group every live companion view cleanly", () => {
  const views = liveWorlds.filter((m) => m.companion);
  assert.deepEqual(companions.flatMap((c) => c.sheets).sort(), views.map((m) => m.id).sort());
  assert.equal(new Set(companions.map((c) => c.id)).size, companions.length);
  for (const entry of companions) {
    const members = views.filter((m) => m.companion === entry.id);
    assert.deepEqual(entry.sheets, members.map((m) => m.id).sort(), entry.id);
    assert.ok(entry.sheets.length && members.every((m) => m.category === entry.category), entry.id);
  }
});
