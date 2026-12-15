const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { compile } = require("../engine/spec");
const { chapterLengths } = require("../tools/bible");
const AtlasTimelineLayout = require("../atlas/render/timeline-layout");
const AtlasGenealogy = require("../atlas/render/genealogy");
const AtlasDiagram = require("../atlas/render/diagram");
const { version, tours } = require("../data/tours.json");
const maps = new Set(require("../data/collection.json").maps);
const stops = tours.flatMap((tour) => tour.stops);

// The two original tours use shared fixture and citation IDs. Later tours
// carry their own ordered stops. Read both as data, without running their checks.
const ux = require("../research/ux-v2/tours-and-bookmarks.json");
const fixtures = new Map(ux.fixtures.map((s) => [s.id, s]));
const citations = new Map(ux.citations.map((s) => [s.id, s.url]));
const dossiers = [
  "sea", "news", "campaigns", "honour", "archives", "enclosure",
  "loops", "shadow", "days", "futures", "deep-time", "vertical",
];
const originals = [
  ...ux.tours.map((tour) => ({ ...tour, steps: tour.steps.map((id) => fixtures.get(id)) })),
  ...dossiers.map((id) => require(`../research/tours-v2/${id}.json`)),
];
const steps = new Map(originals.flatMap((tour) => tour.steps.map((s) => [s.id, s])));

test("all fourteen tours keep their ordered stops, sources and inclusive reading thresholds", () => {
  assert.equal(version, 1);
  assert.equal(tours.length, 14);
  assert.equal(stops.length, 132);
  assert.equal(new Set(stops.map((s) => s.id)).size, 132);
  assert.deepEqual(tours.map((t) => t.id).sort(), originals.map((t) => t.id).sort());
  for (const tour of tours) {
    const original = originals.find((t) => t.id === tour.id);
    assert.equal(tour.title, original.title);
    assert.equal(tour.summary, original.summary);
    assert.match(tour.theme, /\S/);
    assert.deepEqual(tour.stops.map((s) => s.id), original.steps.map((s) => s.id), tour.id);
  }
  for (const { id, kind, prompt, source, readingThreshold } of stops) {
    const step = steps.get(id);
    const [url, atlasUrl] = step.sources ? step.sources.map((key) => citations.get(key)) : [step.url, step.source];
    assert.equal(kind, step.chart === "land" ? "map" : step.chart, id);
    assert.match(prompt, /\S/, id);
    assert.equal(source.locator, step.locator, id);
    assert.equal(source.evidence, step.evidence, id);
    assert.equal(source.url, url, id);
    assert.equal(new URL(source.url).protocol, "https:", id);
    assert.equal(source.atlasUrl ?? source.url, atlasUrl, id);
    assert.deepEqual(readingThreshold, step.requires, id);
    assert.ok(Object.keys(readingThreshold).length, id);
    for (const n of Object.values(readingThreshold)) assert.ok(Number.isInteger(n) && n > 0, id);
  }
});

test("Bible stops resolve to the cited verses in the bundled 73-book Douay-Rheims", () => {
  const lengths = chapterLengths();
  const lines = fs.readFileSync(path.join(__dirname, "../data/bible/dra.txt"), "utf8").split("\n");
  assert.equal(Object.keys(lengths).length, 73);
  const verses = stops.filter((s) => s.kind === "bible");
  assert.equal(verses.length, 39);
  for (const { id, bibleRef, worldId, deepLinkHash, readingThreshold } of verses) {
    const { code, cv } = bibleRef;
    assert.equal(worldId, undefined, id);
    assert.equal(deepLinkHash, `#bible/${code}/${cv}`, id);
    assert.equal(`bible.html#${code}/${cv}`, steps.get(id).route, id);
    assert.ok(lines[steps.get(id).line - 1].startsWith(`${code} ${cv} `), id);
    assert.match(cv, /^[1-9]\d*:[1-9]\d*$/, id);
    const [chapter, verse] = cv.split(":").map(Number);
    assert.ok(verse <= lengths[code]?.[chapter - 1], id);
    assert.deepEqual(readingThreshold, { [`engDRA.${code}`]: chapter }, id);
  }
});

// Exercise the reader's real route codec and preset application without a DOM.
function loadReader() {
  const context = vm.createContext({
    Cartography: {}, AtlasCanvas: {}, AtlasLabels: {}, Journeys: {},
    AtlasTimelineLayout, AtlasGenealogy, AtlasDiagram, URLSearchParams,
    document: { getElementById: () => null },
  });
  for (const file of ["state.js", "dynamic-ui.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../atlas/reader", file), "utf8"), context);
  }
  return context._MR;
}

function checkRoute(reader, world, hash, target) {
  const { worldId, params, hasParams } = reader.parseHashRoute(hash);
  assert.equal(worldId, world.id, hash);
  assert.equal(reader.formatHashRoute(worldId, params), hash);
  reader.data = world;
  if (!reader.isDynamicChart()) return assert.equal(hasParams, false, hash);
  assert.equal(params.event ?? params.node ?? params.item ?? params.preset, target, hash);
  reader.dynamicView = null;
  reader.dynamicControls = reader.describeDynamicControls();
  assert.ok(reader.applyDynamicParams(params, { fromHash: true }), hash);
  const g = world.geography;
  const view = reader.dynamicView;
  if (params.preset) {
    const matches = reader.dynamicControls.presets.filter((p) => p.id === params.preset);
    assert.equal(matches.length, 1, hash);
    const { id, label, note, ...settings } = matches[0];
    for (const [key, value] of Object.entries(settings)) {
      assert.deepEqual(structuredClone(view[key]), value, hash + " / " + key);
    }
  }
  if (params.lens) {
    assert.ok(reader.dynamicControls.lenses.some((l) => l.id === params.lens), hash);
    assert.equal(view.lens, params.lens, hash);
  }
  if (g.chart === "timeline") {
    assert.ok(AtlasTimelineLayout.prepare(g, view).eventById.has(params.event), hash);
  } else if (g.chart === "genealogy") {
    const { nodeById } = AtlasGenealogy.prepare(g, view);
    assert.ok(nodeById.size && (params.node || params.preset), hash);
    if (params.node) assert.ok(nodeById.has(params.node), hash);
    if (params.focus) assert.equal(view.focusId, params.focus, hash);
    if (view.focusId) assert.ok(nodeById.has(view.focusId), hash);
  } else {
    const scene = AtlasDiagram.prepare(g, view);
    AtlasDiagram.buildScene({}, g, scene, world, { dynamicView: view });
    assert.ok(scene.hitById.size && (params.item || params.preset), hash);
    if (params.item) assert.ok(scene.hitById.has(params.item), hash);
  }
}

test("every sheet stop opens an existing map, event, node or preset in the live collection", () => {
  const reader = loadReader();
  const atlas = stops.filter((s) => s.kind !== "bible");
  const ids = [...new Set(atlas.map((s) => s.worldId))];
  assert.equal(atlas.length, 93);
  for (const id of ids) assert.ok(maps.has(`${id}/map.json`), id);
  const worlds = new Map(compile({ ids }).worlds.map((w) => [w.id, w]));
  for (const { id, kind, bibleRef, worldId, deepLinkHash } of atlas) {
    const world = worlds.get(worldId);
    const step = steps.get(id);
    assert.ok(world, id);
    assert.equal(bibleRef, undefined, id);
    assert.equal(worldId, step.sheet, id);
    assert.equal(deepLinkHash, step.route, id);
    const chart = world.geography.chart;
    assert.equal(kind, ["land", "stars", "elevation"].includes(chart) ? "map" : chart, id);
    checkRoute(reader, world, deepLinkHash, step.target);
    // A map hash opens the sheet. The prompt guides the reader to the visit.
    if (step.visit) {
      const { book, routeIndex, routeName, stopIndex, placeKey } = step.visit;
      const index = require(`../data/${worldId}/map.json`).books.indexOf(book);
      assert.ok(index >= 0, id);
      const route = world.books[index].routes[routeIndex];
      assert.equal(route.name, routeName, id);
      assert.equal(route.stops[stopIndex], placeKey, id);
    }
  }
  const itinerary = worlds.get("odyssey-itinerary");
  checkRoute(reader, itinerary, "#odyssey-itinerary?item=scheria-sighting", "scheria-sighting");
  assert.throws(() => checkRoute(reader, itinerary, "#odyssey-itinerary?item=missing", "missing"), /item=missing/);
});
