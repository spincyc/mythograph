const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { compile } = require("../engine/spec");
const { chapterLengths } = require("../tools/bible");
const { parameterError } = require("../tools/lint-canon");
const AtlasTimelineLayout = require("../atlas/render/timeline-layout");
const AtlasGenealogy = require("../atlas/render/genealogy");
const AtlasDiagram = require("../atlas/render/diagram");
const { version, tours } = require("../data/tours.json");
const { atlases } = require("../data/comparisons.json");
const entries = atlases.flatMap((atlas) => atlas.entries);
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

test("every tour stop and comparison card declares its evidence and destination type", () => {
  assert.equal(atlases.length, 40);
  assert.equal(entries.length, 402);
  const evidence = new Set(["primary", "secondary", "inferred", "disputed"]);
  for (const card of entries) {
    assert.ok(evidence.has(card.evidence), card.deepLinkHash);
    assert.equal(card.chart === "bible", !!card.bibleRef, card.deepLinkHash);
  }
  for (const stop of stops) {
    assert.ok(evidence.has(stop.source.evidence), stop.id);
    assert.equal(stop.kind === "bible", !!stop.bibleRef, stop.id);
  }
});

// A tour can join several ranges. Its deep link can land inside any of them.
function tourVerses(locator, code, name, lengths) {
  const [citation] = locator.split(". Compare ");
  const header = /^Douay-Rheims(?: 1899)?, (.+?) (\d+:.+)$/.exec(citation);
  assert.ok(header, locator);
  const [, book, ranges] = header;
  assert.ok([name, code, name + " (" + code + ")"].includes(book), locator);
  const citations = [];
  let chapter;
  for (const part of ranges.split(/, | and /)) {
    const span = /^(?:([1-9]\d*):)?([1-9]\d*)(?:–([1-9]\d*))?$/.exec(part);
    assert.ok(span, locator);
    const [, c, start, end = start] = span;
    chapter = c ?? chapter;
    assert.ok(+start <= +end && +end <= lengths[chapter - 1], locator);
    for (let v = +start; v <= +end; v++) citations.push(chapter + ":" + v);
  }
  return citations;
}

test("all 190 Bible links land in the printed Douay-Rheims passages", () => {
  const lengths = chapterLengths();
  const books = new Map(require("../data/bible/canon.json").map(({ code, name }) => [code, name]));
  const lines = fs.readFileSync(path.join(__dirname, "../data/bible/dra.txt"), "utf8").split("\n");
  assert.equal(books.size, 73);
  assert.equal(Object.keys(lengths).length, 73);
  const cards = entries.filter((s) => s.chart === "bible");
  const verses = stops.filter((s) => s.kind === "bible");
  assert.equal(cards.length, 151);
  assert.equal(verses.length, 39);
  for (const entry of [...cards, ...verses]) {
    const { bibleRef: { code, cv }, worldId, deepLinkHash, id } = entry;
    assert.ok(books.has(code), deepLinkHash);
    assert.equal(deepLinkHash, `#bible/${code}/${cv}`, deepLinkHash);
    assert.match(cv, /^[1-9]\d*:[1-9]\d*$/, deepLinkHash);
    const [chapter, verse] = cv.split(":").map(Number);
    assert.ok(verse <= lengths[code]?.[chapter - 1], deepLinkHash);
    if (entry.chart === "bible") {
      assert.equal(worldId, "engDRA", deepLinkHash);
      assert.equal(entry.locator, books.get(code) + " " + cv, deepLinkHash);
      assert.equal(entry.targetLabel.split(" · ")[0], entry.locator, deepLinkHash);
      continue;
    }
    assert.equal(worldId, undefined, id);
    assert.equal(`bible.html#${code}/${cv}`, steps.get(id).route, id);
    assert.ok(lines[steps.get(id).line - 1].startsWith(`${code} ${cv} `), id);
    const cited = tourVerses(entry.source.locator, code, books.get(code), lengths[code]);
    assert.ok(cited.includes(cv), id);
    const last = Math.max(...cited.map((ref) => Number(ref.split(":")[0])));
    assert.deepEqual(entry.readingThreshold, { [`engDRA.${code}`]: last }, id);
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

test("every sheet link in all 40 atlases and 14 tours resolves in the compiled reader", () => {
  const reader = loadReader();
  const atlas = stops.filter((s) => s.kind !== "bible");
  const cards = entries.filter((e) => e.chart !== "bible");
  const ids = [...new Set([...atlas, ...cards].map((s) => s.worldId))];
  assert.equal(cards.length, 251);
  assert.equal(atlas.length, 93);
  for (const id of ids) assert.ok(maps.has(`${id}/map.json`), id);
  const worlds = new Map(compile({ ids }).worlds.map((w) => [w.id, w]));
  for (const { chart, worldId, deepLinkHash } of cards) {
    const world = worlds.get(worldId);
    assert.ok(world, worldId);
    assert.equal(world.geography.chart, chart, deepLinkHash);
    checkRoute(reader, world, deepLinkHash);
  }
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
  // Exercise selectors that have no live example, and catch parameters that
  // would otherwise be ignored while the rest of a valid link still opens.
  const check = (hash) => checkRoute(reader, worlds.get(reader.parseHashRoute(hash).worldId), hash);
  check("#odyssey-itinerary?item=scheria-sighting");
  check("#odyssey-timeline?proj=story&event=od-day32-nausicaa");
  for (const hash of [
    "#odyssey-itinerary?item=missing",
    "#odyssey-itinerary?item=scheria-sighting&preset=missing",
    "#odyssey-itinerary?item=scheria-sighting&lens=missing",
    "#odyssey-timeline?event=missing",
    "#odyssey-timeline?event=missing&event=od-day32-nausicaa",
    "#odyssey-timeline?proj=&event=od-day32-nausicaa",
    "#odyssey-timeline?proj=missing&event=od-day32-nausicaa",
    "#odyssey-timeline?event=od-day32-nausicaa&mode=cone",
    "#odyssey-genealogy?node=missing",
    "#odyssey-genealogy?mode=missing&node=nausicaa",
    "#odyssey-genealogy?mode=cone&focus=missing&node=nausicaa",
    "#odyssey-genealogy?mode=cone&focus=nausicaa&depth=9&node=nausicaa",
    "#mrs-dalloway-mandala?step=9999",
    "#mrs-dalloway-mandala?step=931",
  ]) assert.throws(() => check(hash), assert.AssertionError, hash);
});
