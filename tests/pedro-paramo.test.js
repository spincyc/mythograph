const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const { breakBefore } = require("../atlas/journeys");
const { normalizeSpec, computeChainBFS } = require("../atlas/render/diagram-11-testimony");

const [section, testimony] = require("./companion")("pedro-paramo", "pedro-paramo", "pedro-paramo-testimony");
const g = testimony.geography;
const voices = normalizeSpec(g.spec, g, testimony);

test("Juan meets the guide before the descent. A scene break separates the plaza from the telling.", () => {
  const [walk] = section.books[0].routes;
  assert.equal(section.geography.chart, "elevation");
  assert.deepEqual(walk.stops.slice(0, 2), ["Los Encuentros", "Descent to Comala"]);
  assert.deepEqual(walk.stops.slice(-2), ["Plaza", "Shared grave"]);
  assert.match(walk.visits[1].note, /shoulders.*father/);
  assert.deepEqual(walk.visits[1].refs, [0, 1]);
  assert.deepEqual(walk.stops.filter((_, i) => breakBefore(section, walk, i)), ["Street of echoes", "Shared grave"]);
  const reader = loadReader();
  const burial = reader.findVisit(section, "juan/grave");
  const visit = burial.route.visits[burial.index];
  assert.equal(visit.place, "Shared grave");
  assert.match(visit.locator, /54–56/);
  checkRoute(reader, testimony, visit.links[0].hash, "retelling");
  for (const v of walk.visits) {
    for (const link of v.links) checkRoute(reader, testimony, link.hash, link.hash.split("=")[1]);
  }
});

test("Dorotea hears Juan’s retelling. Eduviges likewise hears a name through Juan.", () => {
  const hears = id => voices.actions.filter(a => a.kind === "hear" && a.carrier === id).map(a => a.actor);
  assert.deepEqual(hears("road"), ["Juan Preciado"]);
  assert.deepEqual(hears("grave"), ["Dorotea"]);
  assert.deepEqual(hears("parting"), ["Juan Preciado"]);
  assert.deepEqual(hears("told"), ["Eduviges Dyada"]);
  for (const [origin, telling] of [["road", "grave"], ["parting", "told"]]) {
    assert.equal(voices.carrierById.get(telling).derivedFrom, origin);
    assert.ok(computeChainBFS(voices, origin).downstream.has(telling));
  }
  assert.match(voices.actions.find(a => a.id === "murmurs").claim, /Juan blames the murmurs/);
  assert.equal(voices.actions.find(a => a.id === "doubt").txType, "hearsay");
  assert.equal(voices.attributions.find(a => a.id === "joined").status, "disputed");
  assert.ok(!computeChainBFS(voices, "road").all.has("martinez"));
});

test("The two readings of Abundio, the listener and the degree of certainty have separate controls", () => {
  const reader = loadReader();
  for (const preset of g.dynamic.presets) checkRoute(reader, testimony, "#" + testimony.id + "?preset=" + preset.id, preset.id);
  checkRoute(reader, testimony, "#pedro-paramo-testimony?item=doubt&mode=disputed-highlight", "doubt");
  checkRoute(reader, testimony, "#pedro-paramo-testimony?item=retelling&lens=dorotea", "retelling");
  const view = { mode: "firsthand-only" };
  const geometry = diagram.prepare(g, view);
  diagram.buildScene({}, g, geometry, testimony, { dynamicView: view });
  const claims = ["propositions", "carriers", "actions", "witnesses", "attributions"].flatMap(k => g.spec[k]);
  assert.equal(new Set(claims.map(c => c.id)).size, claims.length);
  for (const claim of claims) {
    assert.ok(geometry.hitById.has(claim.id), claim.id);
    assert.match(claim.locator, /^CEIA · p/);
    assert.ok(claim.refs.length && claim.refs.every(n => g.sources[n]));
  }
});

test("Each reading keeps its own cuts, primary locators and links into the testimony", () => {
  const reader = loadReader();
  const book = section.books[0];
  const used = new Set();
  const visits = book.routes.flatMap(r => r.visits);
  assert.equal(new Set(visits.map(v => v.id)).size, visits.length);
  for (const v of visits) {
    assert.match(v.locator, /^CEIA · pp?\. \d+/);
    assert.ok(v.refs.includes(0));
    for (const n of v.refs) {
      assert.ok(book.sources[n]);
      used.add(n);
    }
    for (const link of v.links) checkRoute(reader, testimony, link.hash, link.hash.split("=")[1]);
  }
  assert.equal(used.size, book.sources.length);
  const cuts = id => {
    const { route, index } = reader.findVisit(section, id);
    return breakBefore(section, route, index);
  };
  assert.equal(cuts("fulgor/names"), null);
  assert.match(cuts("pedro/credit"), /Lucas/);
  assert.match(cuts("susana/rope"), /La Andrómeda/);
  assert.equal(cuts("susana/skull"), null);
  assert.match(cuts("susana/sea"), /location/);
  assert.equal(cuts("abundio/return"), null);
  assert.deepEqual(visits.find(v => v.id === "pedro/fall").refs, [0, 4]);
});

test("The neighbour’s identity and Pedro’s expectation are distinct from a direct hearing", () => {
  assert.equal(voices.carrierById.get("heard-again").derivedFrom, "bed-voice");
  assert.equal(voices.actions.find(a => a.id === "neighbour").txType, "hearsay");
  assert.equal(voices.actions.find(a => a.id === "relay").actor, "Dorotea");
  assert.equal(voices.attributions.find(a => a.id === "sleep").status, "disputed");
  assert.deepEqual(voices.actions.filter(a => a.carrier === "expectation" && a.kind === "hear").map(a => a.id), ["answer"]);
  assert.match(voices.actions.find(a => a.id === "future").claim, /future tense/);
  assert.equal(g.dynamic.scrubber.stops[g.dynamic.presets.find(p => p.id === "correction").step].id, "found");
});
