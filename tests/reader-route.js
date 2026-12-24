const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { parameterError } = require("../tools/lint-canon");
const AtlasTimelineLayout = require("../atlas/render/timeline-layout");
const AtlasGenealogy = require("../atlas/render/genealogy");
const AtlasDiagram = require("../atlas/render/diagram");

// Exercise the reader's real route codec and preset application without a DOM.
function loadReader() {
  const context = vm.createContext({
    Cartography: {}, AtlasCanvas: {}, AtlasLabels: {}, Journeys: {},
    AtlasTimelineLayout, AtlasGenealogy, AtlasDiagram, URLSearchParams,
    document: { getElementById: () => null },
  });
  for (const file of ["state.js", "dynamic-ui.js", "visits.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../atlas/reader", file), "utf8"), context);
  }
  return context._MR;
}

function checkRoute(reader, world, hash, target) {
  const { worldId, params, hasParams } = reader.parseHashRoute(hash);
  assert.equal(worldId, world.id, hash);
  assert.equal(reader.formatHashRoute(worldId, params), hash);
  reader.data = world;
  if (!reader.isDynamicChart()) {
    // A picture has no view to set. A link to it may name one stop.
    if (!hasParams) return;
    assert.deepEqual(Object.keys(params).filter(k => params[k] !== undefined && k !== "worldId"), ["visit"], hash);
    return assert.ok(world.books.some(b => b.routes.some(r => r.visits?.some(v => v.id === params.visit))), hash);
  }
  if (target !== undefined) assert.equal(params.event ?? params.node ?? params.item ?? params.preset, target, hash);
  const g = world.geography;
  reader.dynamicView = null;
  reader.dynamicControls = reader.describeDynamicControls();
  for (const [key, value] of Object.entries(params)) {
    assert.equal(parameterError(g.chart, key, value, reader.dynamicControls, g.spec), null, hash + " / " + key);
  }
  assert.ok(reader.applyDynamicParams(params, { fromHash: true }), hash);
  const controls = reader.dynamicControls;
  const view = reader.dynamicView;
  if (params.preset) {
    const matches = controls.presets.filter((p) => p.id === params.preset);
    assert.equal(matches.length, 1, hash);
    const { id, label, note, ...settings } = matches[0];
    for (const [key, value] of Object.entries(settings)) {
      assert.deepEqual(structuredClone(view[key]), value, hash + " / " + key);
    }
  }
  // The reader accepts labels and clamps some values. Published links must
  // use exact option IDs and keep all supplied settings after normalization.
  if (params.proj) {
    assert.ok(controls.projections.some((p) => p.id === params.proj), hash);
    assert.equal(view.projection === "default" ? controls.defaultProjection : view.projection, params.proj, hash);
  }
  if (params.mode) {
    assert.ok(controls.modes.some((m) => m.id === params.mode), hash);
    assert.equal(view.mode ?? controls.defaultMode, params.mode, hash);
  }
  if (params.lens) {
    assert.ok(controls.lenses.some((l) => l.id === params.lens), hash);
    assert.equal(g.chart === "genealogy" ? view.edgeLens : view.lens, params.lens, hash);
  }
  if (params.focus) {
    const choices = g.chart === "genealogy" ? g.nodes : controls.entities;
    assert.ok(choices.some((e) => e.id === params.focus), hash);
    assert.equal(view.focusId, params.focus, hash);
  }
  if (params.step) assert.ok(controls.scrubber, hash);
  for (const key of ["step", "depth"]) {
    if (!(key in params)) continue;
    if (key === "step" && g.spec?.bookmarkStepIds) {
      const mark = controls.scrubber.stops.find(stop => stop.value === view.step)?.id ?? view.focusId;
      assert.equal(mark, g.spec.bookmarkStepIds[params.step], hash);
      continue;
    }
    assert.ok(Number.isInteger(view[key]), hash);
    assert.equal(String(view[key]), params[key], hash);
  }
  if (g.chart === "timeline") {
    const { eventById } = AtlasTimelineLayout.prepare(g, view);
    assert.ok(eventById.size && (params.event || params.preset), hash);
    if (params.event) assert.ok(eventById.has(params.event), hash);
  } else if (g.chart === "genealogy") {
    const { nodeById } = AtlasGenealogy.prepare(g, view);
    assert.ok(nodeById.size && (params.node || params.preset), hash);
    if (params.node) assert.ok(nodeById.has(params.node), hash);
    if (view.focusId) assert.ok(nodeById.has(view.focusId), hash);
  } else {
    const scene = AtlasDiagram.prepare(g, view);
    AtlasDiagram.buildScene({}, g, scene, world, { dynamicView: view });
    assert.ok(scene.hitById.size && (params.item || params.preset || params.step), hash);
    if (params.item) assert.ok(scene.hitById.has(params.item), hash);
  }
}

module.exports = { loadReader, checkRoute };
