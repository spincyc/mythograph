const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [stage, accounts] = require("./companion")("hindoo-tales", "hindoo-tales", "hindoo-tales-testimony");

const { actions, attributions, propositions, witnesses, carriers } = accounts.geography.spec;
const action = id => actions.find(a => a.id === id);

test("Mânasâra agrees to a performance and sees his daughter without recognising her", () => {
  const king = actions.filter(a => a.actor === "Mânasâra");
  assert.deepEqual(king.map(a => a.id), ["admission", "assent", "sight"]);
  assert.equal(action("assent").carrier, "offer");
  assert.match(action("assent").locator, /L1368–1376/);
  assert.equal(action("sight").carrier, action("rites").carrier);
  assert.match(action("sight").claim, /without recognising her/);
  assert.equal(action("rites").actor, "Vidyeswara");
  assert.equal(attributions.find(a => a.id === "consent").status, "excluded");
});

test("The messenger gets the instructions but her delivery is left open", () => {
  assert.equal(action("confided").evidence, "primary");
  assert.equal(action("messenger").evidence, "primary");
  assert.equal(action("delivery").evidence, "inferred");
  assert.equal(action("entrance").evidence, "primary");
  const reader = loadReader();
  checkRoute(reader, accounts, "#hindoo-tales-testimony?mode=disputed-highlight&item=delivery", "delivery");
  checkRoute(reader, accounts, "#hindoo-tales-testimony?lens=father&item=sight", "sight");
});

test("The wedding visit takes the reader straight to the king’s view of the bride", () => {
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#hindoo-tales?visit=bride%2Fwedding");
  const { route, index } = reader.findVisit(stage, params.visit);
  assert.equal(route.visits[index].place, "Avantisundari");
  assert.match(route.visits[index].locator, /L1378–1387/);
  checkRoute(reader, accounts, route.visits[index].links[0].hash, "sight");

  const g = accounts.geography;
  const scene = diagram.prepare(g, {});
  diagram.buildScene({}, g, scene, accounts, { dynamicView: {} });
  for (const item of [...actions, ...attributions, ...propositions, ...witnesses, ...carriers]) {
    assert.ok(scene.hitById.has(item.id), item.id);
    assert.deepEqual(item.refs, [0]);
    assert.match(item.locator, /L\d+–\d+/);
  }
  for (const journey of stage.books[0].routes) for (const visit of journey.visits) {
    const target = reader.parseHashRoute(visit.links[0].hash);
    assert.equal(target.worldId, accounts.id);
    assert.ok(scene.hitById.has(target.params.item), visit.id);
  }
});
