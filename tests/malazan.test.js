const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const depth = require("../tools/depth");
const diagram = require("../atlas/render/diagram");

const ALL_MALAZAN_IDS = [
  "malazan",
  "malazan-darujhistan",
  "malazan-capustan",
  "malazan-yghatan",
  "malazan-malaz-city",
  "malazan-moons-spawn",
  "malazan-genealogy",
  "malazan-timeline",
  "malazan-chain-flow",
  "malazan-cosmology",
];

const URBAN_SURVEY_IDS = [
  "malazan-darujhistan",
  "malazan-capustan",
  "malazan-yghatan",
  "malazan-malaz-city",
];

const { worlds } = compile({ ids: ALL_MALAZAN_IDS });
const byId = id => worlds.find(w => w.id === id);

test("Duiker gets the refugees inside Aren before the Seventh falls outside", () => {
  const map = byId("malazan");
  const routes = map.books.find(b => b.title === "Deadhouse Gates").routes;
  const stops = name => routes.find(r => r.name === name).stops;
  assert.deepEqual(stops("Duiker").slice(-3), ["Aren Way", "Aren", "Aren Way"]);
  assert.equal(stops("Coltaine").at(-1), "Aren Way");

  const flow = byId("malazan-chain-flow");
  const { hits } = diagram.buildScene(flow.styles.parchment, flow.geography, null, flow);
  const entry = hits.find(h => h.id === "stage_tathimon");
  const barrow = hits.find(h => h.id === "stage_aren-barrow");
  assert.match(entry.subtitle, /Ch\. 20.*troops 1,100/);
  assert.match(entry.note, /Duiker.*refugees into Aren/);
  assert.match(barrow.subtitle, /Ch\. 21.*troops 0/);
  assert.ok(entry.meta.step < barrow.meta.step);
});

test("Chain of Dogs flow plate enforces primary-text figures and preserves deep-link preset", () => {
  const flow = byId("malazan-chain-flow");
  const g = flow.geography;
  const s = g.spec;
  assert.match(g.subtitle, /Four hundred leagues/i);
  assert.equal(g.dynamic.presets.some(p => p.id === "refugee-sanctuary-arc"), true);

  // Non-monotonic refugee ribbon: 10k -> 40k -> 30k -> 50k -> Vathar cliff (-20k+) -> 30k
  const prof = s.secondaryRibbon.profile;
  assert.equal(prof.find(p => p.stage === "hissar").value, 10000);
  assert.equal(prof.find(p => p.stage === "batrol-dryj").value, 40000);
  assert.equal(prof.find(p => p.stage === "sekala").value, 30000);
  assert.equal(prof.find(p => p.stage === "samon-patha").value, 50000);
  const vathar = prof.find(p => p.stage === "vathar-crossing");
  assert.equal(vathar.beforeValue, 48000);
  assert.equal(vathar.value, 28000);
  assert.equal(vathar.cliff, true);
  assert.equal(prof.find(p => p.stage === "sanimon-geleen").value, 30000);

  // Submerged wagon bridge at Sekala Crossing (Ch. 10), not Vathar
  const sekala = s.stages.find(st => st.id === "sekala");
  assert.match(sekala.note, /underwater bridge/i);
  assert.ok(s.casualties.some(c => c.stage === "sekala" && /Sekala submerged bridge/i.test(c.title)));

  // Rebel host 50–60k combined (Ch. 15) and Sanimon ~5,000 soldiers + 41,000 jakatas (Ch. 20)
  const sanimon = s.stages.find(st => st.id === "sanimon-geleen");
  assert.equal(sanimon.strength, 5000);
  assert.match(sanimon.note, /41,000/);
  assert.ok(JSON.stringify(s.ledger).includes("50–60,000"));
});

test("Stonewielder Blues route, harvested world-map zoom places, aliases, and scale-jump locales hold", () => {
  for (const w of worlds) {
    assert.equal(w.title, "Malazan", w.id);
  }
  const worldMap = byId("malazan");
  const sw = worldMap.books.find(b => b.title === "Stonewielder");
  const blues = sw.routes.find(r => r.name === "Blues");
  assert.equal(blues.stops.length, 3);
  assert.equal(blues.stops[2], "Sky Tower");

  // All 16 harvested regional landmarks live on the canonical zoomed world map
  const harvested = [
    "Anibar Forest", "Samon Valley", "Sanimon Valley", "Tathimon Ridge",
    "Teblor Escarpment", "Nathii Plain", "Mourning",
    "Kynarl", "Dariyal (Nap)",
    "Hiroth Villages", "Kaschan Inlet", "Refugium", "Barghast Camps",
    "Nah’ruk Battleground", "Kolanse Spire", "First Shore",
  ];
  for (const place of harvested) {
    assert.ok(worldMap.places.details[place], `harvested detail missing on malazan: ${place}`);
  }
  assert.ok(worldMap.places.regions["Seven Cities"]);
  assert.ok(worldMap.places.regions["Genabackis"]);
  assert.ok(worldMap.places.regions["Quon Tali"]);
  assert.ok(worldMap.places.regions["Lether & Kolanse"]);

  // Retired continent-duplicate IDs redirect cleanly to theater zoom presets on malazan
  const collection = require("../data/collection.json");
  assert.equal(collection.aliases["malazan-seven-cities"], "malazan/r:Seven%20Cities");
  assert.equal(collection.aliases["malazan-genabackis"], "malazan/r:Genabackis");
  assert.equal(collection.aliases["malazan-quon-tali"], "malazan/r:Quon%20Tali");
  assert.equal(collection.aliases["malazan-lether-kolanse"], "malazan/r:Lether%20%26%20Kolanse");

  // Four scale-jump urban surveys (survey: true) and one vertical cutaway (elevation)
  for (const id of URBAN_SURVEY_IDS) {
    const r = byId(id);
    assert.equal(r.geography.chart || "land", "land", id);
    assert.equal(r.geography.survey, true, `${id} must be an urban survey`);
    const totalRoutes = r.books.reduce((n, b) => n + b.routes.length, 0);
    const totalStops = r.books.reduce((n, b) => n + b.routes.reduce((m, rt) => m + rt.stops.length, 0), 0);
    assert.ok(totalRoutes >= 12, `${id} routes=${totalRoutes}`);
    assert.ok(totalStops >= 70, `${id} stops=${totalStops}`);
    assert.ok(r.passages.length >= 30, `${id} passages=${r.passages.length}`);
  }
  const spawn = byId("malazan-moons-spawn");
  assert.equal(spawn.geography.chart, "elevation");
  assert.ok(spawn.geography.structures.length >= 350);
});

test("Malazan genealogy is zero-orphan, preserves silverfox preset, and integrates World Era lineages", () => {
  const gen = byId("malazan-genealogy");
  const g = gen.geography;
  assert.deepEqual(depth.genealogyOrphans(gen), []);
  assert.equal(g.dynamic.presets.some(p => p.id === "silverfox-composite-cone"), true);

  const node = id => g.nodes.find(n => n.id === id);
  assert.match(node("house-paran-parents").note, /Felisin/);
  assert.ok(node("raest"), "Raest included");
  assert.ok(g.edges.some(e => e.from === "gothos" && e.to === "raest"), "Gothos -> Raest");
  assert.match(node("quick-ben").note, /Hasten Thenu/);
  assert.match(node("felisin-younger").note, /Va’Shaik/);
  assert.ok(node("captain-dunsparrow"), "Captain Dunsparrow included");
  assert.match(node("laseen").note, /Sureth/);
  assert.ok(node("orjin-samarr"), "Orjin Samarr included");
  assert.ok(node("iko-shimmer"), "Iko / Shimmer included");
  assert.equal(g.edges.some(e => e.from === "envy" && (e.to === "nimander-golit" || e.to === "phaed")), false);
});

test("Malazan timeline preserves comparison event IDs, 32 volumes, Witness anchor, and multi-scale tiering", () => {
  const tl = byId("malazan-timeline");
  const g = tl.geography;
  assert.equal(tl.books.length, 32);
  assert.ok(g.events.some(e => e.id === "mal-midnight-tides"));
  assert.ok(g.events.some(e => e.id === "mal-trull-shorn"));
  const tier1 = g.events.filter(e => !e.minZoom || e.minZoom <= 1);
  const tier2 = g.events.filter(e => e.minZoom && e.minZoom > 1);
  assert.ok(tier1.length >= 25 && tier1.length <= 42, `tier1=${tier1.length}`);
  assert.ok(tier2.length >= 30, `tier2=${tier2.length}`);
  assert.ok(g.events.some(e => /1181 BS/.test(e.date)), "c. 1181 BS Witness anchor");
  assert.ok(g.events.some(e => e.id === "mal-urusander-slain" && /Renarr/.test(e.name)));
});

test("Malazan cosmology spans World Era with Quick Ben, Bidithal, Tennes, Elder Holds, and New Warrens", () => {
  const cos = byId("malazan-cosmology");
  const g = cos.geography;
  const s = g.spec;
  const serialized = JSON.stringify(g);
  assert.match(serialized, /World Era/);
  assert.match(serialized, /Quick Ben/);
  assert.match(serialized, /Magus of Dark \(DoD\)/);
  assert.match(serialized, /Bidithal/);
  assert.match(serialized, /Claimed \/ Slain \(HoC\)/);
  assert.ok(s.astrolabe.nodes.some(n => n.name === "Tennes"));
  assert.ok(s.astrolabe.nodes.some(n => /New Warrens/.test(n.name)));
  assert.ok(s.spine.steps.some(st => /Elder Holds/.test(st.label)));
  assert.doesNotMatch(serialized, /\b(?:Ontology|Matrix)\b/);
});

test("all ten Malazan sheets clear visual review, depth floors, craft checks, and zero weak links", () => {
  for (const w of worlds) {
    assert.deepEqual(review(w), [], `review findings on ${w.id}`);
    const row = depth.measure(w, depth.directoryBytes(path.resolve(__dirname, "../data", w.id)));
    assert.equal(row.weak.length, 0, `weak links on ${w.id}`);
    const req = depth.floors(row.archetype, row.metrics);
    const res = depth.evaluate(row.metrics, req);
    res.failed.push(...depth.integrity(w, row.metrics, req));
    res.failed.push(...depth.craftChecks(w));
    res.failed.push(...depth.scopeCoverage(w, row.metrics, "malazan"));
    assert.deepEqual(res.failed, [], `depth deficits on ${w.id}`);
  }
});
