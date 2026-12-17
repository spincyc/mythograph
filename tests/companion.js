// Checks for new readings run against their own specs before registration.
// The catalogue tests also check every work address once the wave is merged.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

module.exports = function companion(group, ...ids) {
  const views = ids.map(id => {
    const spec = path.resolve(__dirname, "../data", id, "map.json");
    const [world] = compile({ spec }).worlds;
    assert.equal(world.id, id);
    assert.equal(world.companion, group, id);
    return world;
  });
  test(group + " passes visual review in all its views", () => {
    assert.ok(views.length);
    for (const w of views) {
      assert.deepEqual(review(w).filter(blocking), [], w.id);
      assert.equal(w.title, views[0].title, w.id);
      assert.deepEqual(w.books.map(b => b.title), views[0].books.map(b => b.title), w.id);
    }
  });
  return views;
};
