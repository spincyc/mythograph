const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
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
  assert.deepEqual(section.passages.filter(p => p.break).map(p => p.to), ["Street of echoes", "Shared grave"]);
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
