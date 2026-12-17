const { test } = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { checkRoute, loadReader } = require("./reader-route");
const [cutting, testimony] = require("./companion")("signal-man","signal-man","signal-man-testimony");
const { spec } = testimony.geography;
const action = id => spec.actions.find(a => a.id === id);

test("The unnamed man is rehearsing. The morning warning reaches the visitor only after the identification", () => {
  const reader = loadReader();
  const visit = id => reader.findVisit(cutting, "third/" + id);
  const { route, index } = visit("wave");
  assert.doesNotMatch(route.visits[index].note, /Tom/);
  assert.match(route.visits[index].note, /light is still out/);
  assert.match(route.visits[visit("name").index].note, /Tom/);
  const { links, locator } = route.visits[visit("warning").index];
  assert.match(locator, /2159–2186/);
  assert.equal(links[0].hash, "#signal-man-testimony?item=closing");
  checkRoute(reader, testimony, links[0].hash, "closing");
  assert.ok(action("rehearsal").order < action("name").order && action("name").order < action("warning").order);
  assert.equal(action("warning").transmission, "delayed");
});

test("The visitor alone joins the reported cry and his unspoken words in the coda", () => {
  assert.equal(action("gloss").actor, "Visitor");
  assert.equal(action("gloss").recipient, undefined);
  assert.deepEqual(spec.actions.filter(a => a.output).map(a => [a.actor, a.carrier, a.output]), [
    ["Visitor", "voice", "closing"], ["Visitor", "thought", "closing"],
  ]);
  const g = testimony.geography;
  const geometry = diagram.prepare(g, {});
  diagram.buildScene({}, g, geometry, testimony, {dynamicView:{focusId:"closing"}});
  for (const rows of [spec.propositions, spec.witnesses, spec.carriers, spec.actions, spec.attributions]) {
    for (const row of rows) {
      assert.ok(geometry.hitById.has(row.id), row.id);
      assert.match(row.locator, /^PG 1289 · lines /);
      assert.deepEqual(row.refs, [0]);
    }
  }
  assert.match(geometry.hitById.get("closing").subtitle, /Look out!.*clear the way!.*Visitor/);
  assert.match(action("dawn").claim, /both hands.*No cry and no wave/);
});

test("The two pauses remain disputed after the shared view from the door", () => {
  const bell = spec.actions.filter(a => a.carrier === "pauses");
  assert.deepEqual(bell.map(a => [a.actor, a.evidence]), [["Visitor","disputed"],["Signal-man","disputed"]]);
  assert.equal(action("empty").carrier, "view");
  assert.equal(action("ordinary").carrier, "messages");
  const reader = loadReader();
  for (const lens of ["visitor","keeper"]) checkRoute(reader, testimony, "#signal-man-testimony?lens=" + lens + "&item=pauses", "pauses");
  checkRoute(reader, testimony, "#signal-man-testimony?mode=disputed-highlight&item=pauses", "pauses");
});
