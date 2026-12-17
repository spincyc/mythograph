// Checks for new readings run against their own specs before registration.
// The catalogue tests also check every work address once the wave is merged.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const path = require("node:path");
const { compile } = require("../tools/data");
const { lintCanon } = require("../tools/lint-canon");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const { renderThumbSVG, plateLimit } = require("../tools/build");

const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");

// Before a sheet is registered its work link is unavailable, but the reader
// can already resolve individual scenes and visits against the compiled view.
function checkAddress(reader, w) {
  const g = w.geography;
  const route = params => reader.formatHashRoute(w.id, params);
  if (!reader.isDynamicChart(w)) {
    checkRoute(reader, w, route());
    for (const book of w.books) for (const path of book.routes) {
      if (!path.visits?.length) continue;
      const hash = route({ visit: path.visits[0].id });
      const { worldId, params } = reader.parseHashRoute(hash);
      assert.equal(worldId, w.id, hash);
      const visit = reader.findVisit(w, params.visit);
      assert.equal(visit?.book, book, hash);
      assert.equal(visit.route, path, hash);
      assert.equal(visit.index, 0, hash);
    }
    return;
  }
  let key, target;
  if (g.chart === "timeline") [key, target] = ["event", g.events[0].id];
  else if (g.chart === "genealogy") [key, target] = ["node", g.nodes[0].id];
  else {
    const geometry = diagram.prepare(g, {});
    diagram.buildScene({}, g, geometry, w, { dynamicView: {} });
    [key, target] = ["item", geometry.hitById.keys().next().value];
  }
  assert.ok(target, w.id);
  checkRoute(reader, w, route({ [key]: target }), target);
}

// A geographic map needs relief. A full-page illustration or architectural
// plan can instead use the paper as its ground. Some maps also have a
// rectangular panel beside the surveyed coastline.
function checkTerrain({ id, geography, land }) {
  if (geography.chart !== "land") return;
  const frame = polygon => polygon.length === 4 &&
    [0, 1].every(axis => new Set(polygon.map(point => point[axis])).size === 2);
  const illustrated = geography.structures?.length >= 80;
  const relief = land.rivers.length || land.ridges.length || land.hills.length;
  if (land.coast.some(frame)) assert.ok(illustrated, id + " has a rectangular coastline");
  if (!relief) assert.ok(illustrated && land.coast.every(frame), id + " lacks terrain relief");
}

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
    // Check references before registration. A visit may also point to
    // a different work, so the full corpus checks those links at merge.
    const worlds = views.map(({ id, geography }) => ({ id, geography }));
    assert.deepEqual(lintCanon({ worlds, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
    for (const w of views) {
      assert.deepEqual(review(w).filter(blocking), [], w.id);
      checkTerrain(w);
      assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id + " thumbnail budget");
      assert.equal(w.title, views[0].title, w.id);
      assert.deepEqual(w.books.map(b => b.title), views[0].books.map(b => b.title), w.id);
    }
  });
  test(group + " opens its sheets and selections by address", () => {
    const reader = loadReader();
    for (const w of views) checkAddress(reader, w);
  });
  return views;
};
