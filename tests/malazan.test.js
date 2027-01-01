const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const depth = require("../tools/depth");

const ROOT = path.resolve(__dirname, "..");

const ALL_MALAZAN_IDS = [
  "malazan-timeline",
  "malazan",
  "kharkanas",
  "malazan-darujhistan",
  "malazan-malaz-city",
  "malazan-letheras",
  "malazan-li-heng",
  "malazan-moons-spawn",
  "malazan-genealogy",
  "malazan-houses",
  "malazan-cosmology",
  "malazan-relics",
];

const URBAN_SURVEY_IDS = [
  "malazan-darujhistan",
  "malazan-malaz-city",
  "malazan-letheras",
  "malazan-li-heng",
];

const RETIRED_IDS = [
  "malazan-capustan",
  "malazan-yghatan",
  "malazan-chain-flow",
  "kharkanas-genealogy",
  "kharkanas-schism",
  "necromancers",
];

const { worlds } = compile({ ids: ALL_MALAZAN_IDS, reliefTier: "none" });
const byId = id => worlds.find(w => w.id === id);

test("Duiker sees the refugees into Aren before the Seventh falls outside", () => {
  const map = byId("malazan");
  const routes = map.books.find(b => b.title === "Deadhouse Gates").routes;
  const stops = name => routes.find(r => r.name === name).stops;
  assert.deepEqual(stops("Duiker").slice(-3), ["Aren Way", "Aren", "Aren Way"]);
  assert.equal(stops("Coltaine").at(-1), "Aren");
  const duikerAren = routes.find(r => r.name === "Duiker").visits.find(v => v.id === "fallen-02-duiker/s9-aren-way");
  assert.match(duikerAren.locator, /Ch\. 20/);
  assert.match(duikerAren.note, /refugees through the gates/i);
});

test("Stonewielder Blues route, theater regions, aliases, urban surveys, and Moon’s Spawn cutaway hold", () => {
  for (const w of worlds) {
    assert.equal(w.title, "Malazan", w.id);
    assert.equal(w.geography.standard, 3, `${w.id} must be standard 3`);
  }
  const worldMap = byId("malazan");
  const sw = worldMap.books.find(b => b.title === "Stonewielder");
  const blues = sw.routes.find(r => r.name === "Blues");
  assert.deepEqual(blues.stops, ["Stratem", "Stormwall", "Sky Tower"]);

  for (const region of ["Seven Cities", "Genabackis", "Quon Tali", "Lether & Kolanse"]) {
    assert.ok(worldMap.places.regions[region], `region missing on malazan: ${region}`);
  }

  // Retired continent-duplicate and superseded sheet IDs redirect cleanly in collection.json
  const collection = require("../data/collection.json");
  assert.equal(collection.aliases["malazan-seven-cities"], "malazan/r:Seven%20Cities");
  assert.equal(collection.aliases["malazan-genabackis"], "malazan/r:Genabackis");
  assert.equal(collection.aliases["malazan-quon-tali"], "malazan/r:Quon%20Tali");
  assert.equal(collection.aliases["malazan-lether-kolanse"], "malazan/r:Lether%20%26%20Kolanse");
  for (const id of RETIRED_IDS) {
    assert.equal(fs.readFileSync(path.join(ROOT, "data", id, "STAGE"), "utf8").trim(), "off", `${id} must be retired`);
    assert.ok(collection.aliases[id], `${id} must have a redirect alias`);
  }

  // Four scale-jump urban surveys (survey: true) and one vertical cutaway (elevation)
  for (const id of URBAN_SURVEY_IDS) {
    const r = byId(id);
    assert.equal(r.geography.chart || "land", "land", id);
    assert.equal(r.geography.survey, true, `${id} must be an urban survey`);
    const totalRoutes = r.books.reduce((n, b) => n + b.routes.length, 0);
    const totalStops = r.books.reduce((n, b) => n + b.routes.reduce((m, rt) => m + rt.stops.length, 0), 0);
    assert.ok(totalRoutes >= 10, `${id} routes=${totalRoutes}`);
    assert.ok(totalStops >= 35, `${id} stops=${totalStops}`);
    assert.ok(r.passages.length >= 15, `${id} passages=${r.passages.length}`);
  }
  const spawn = byId("malazan-moons-spawn");
  assert.equal(spawn.geography.chart, "elevation");
  assert.ok(spawn.geography.structures.length >= 350);
});

test("Malazan Tier 3 trees (genealogy and houses) are zero-orphan and preserve Silverfox preset", () => {
  const gen = byId("malazan-genealogy");
  const g = gen.geography;
  assert.deepEqual(depth.genealogyOrphans(gen), []);
  assert.equal(g.dynamic.presets.some(p => p.id === "silverfox-composite-cone"), true);
  assert.ok(g.nodes.some(n => n.id === "raest"), "Raest included");
  assert.ok(g.nodes.some(n => n.id === "felisin-younger"), "Felisin Younger included");
  assert.ok(g.nodes.some(n => n.id === "laseen"), "Laseen included");
  assert.equal(g.edges.some(e => e.from === "lady-envy" && (e.to === "nimander" || e.to === "phaed")), false);

  const houses = byId("malazan-houses");
  assert.deepEqual(depth.genealogyOrphans(houses), []);
  assert.ok(houses.geography.nodes.length >= 40);
  assert.ok(houses.geography.edges.length >= 50);
});

test("Malazan timeline covers 31 available corpus volumes with zoom-LOD event density", () => {
  const tl = byId("malazan-timeline");
  const g = tl.geography;
  assert.equal(tl.books.length, 31);
  assert.ok(g.events.length >= 16000, `events=${g.events.length}`);
  const tier1 = g.events.filter(e => !e.minZoom || e.minZoom <= 1);
  const tier2 = g.events.filter(e => e.minZoom && e.minZoom > 1);
  assert.ok(tier1.length >= 12 && tier1.length <= 70, `tier1=${tier1.length}`);
  assert.ok(tier2.length >= 15000, `tier2=${tier2.length}`);
  assert.ok(g.events.some(e => (e.books || []).includes("The God Is Not Willing")));
  assert.ok(g.events.some(e => (e.books || []).includes("Legacies of Betrayal")));
});

test("Malazan Tier 4 boards (cosmology and relics) are Standard-3 boards without workshop jargon", () => {
  for (const id of ["malazan-cosmology", "malazan-relics"]) {
    const w = byId(id);
    assert.equal(w.geography.chart, "diagram", id);
    assert.equal(w.geography.archetype, "board", id);
    const serialized = JSON.stringify(w.geography);
    assert.doesNotMatch(serialized, /\b(?:Ontology|Matrix)\b/, id);
  }
});

test("all twelve canonical Malazan sheets clear blocking review, depth floors, craft checks, and zero weak links", () => {
  for (const w of worlds) {
    const blocking = review(w).filter(f => f.level === "must");
    assert.deepEqual(blocking, [], `blocking review findings on ${w.id}`);
    const row = depth.measure(w, depth.directoryBytes(path.join(ROOT, "data", w.id)));
    assert.equal(row.weak.length, 0, `weak links on ${w.id}`);
    const req = depth.floors(row.archetype, row.metrics);
    const res = depth.evaluate(row.metrics, req);
    res.failed.push(...depth.integrity(w, row.metrics, req));
    res.failed.push(...depth.craftChecks(w));
    res.failed.push(...depth.scopeCoverage(w, row.metrics, "malazan"));
    assert.deepEqual(res.failed, [], `depth deficits on ${w.id}`);
  }
});

test("the Malazan ruler locates sourced events on the story clock", () => {
  const { axis } = byId("malazan-timeline").geography;
  const view = require("../sources/malazan/sheets/malazan-timeline.json");
  const { events, eras } = require("../sources/malazan/chronology.json");
  assert.ok(eras.every(e => e.clock === "order"));
  assert.equal(axis.measures, view.axis_title);
  assert.match(axis.measures, /story order/i);
  assert.equal(axis.ticks.length, view.axis_marks.length);
  for (const tick of axis.ticks) {
    const mark = view.axis_marks.find(m => m.label === tick.label && m.t === tick.t);
    const scene = events.find(e => e.id === mark.id);
    assert.equal(scene.t, mark.t, mark.id);
    assert.equal(scene.era_id, mark.era_id);
    assert.ok(mark.refs.length && mark.refs.every(ref => scene.refs.includes(ref)), mark.id);
  }
});
