const assert = require("node:assert/strict");
const { test } = require("node:test");
const diagram = require("../atlas/render/diagram");
const { checkRoute, loadReader } = require("./reader-route");
const [bridge, voices] = require("./companion")("owl-creek", "owl-creek", "owl-creek-testimony");
const [wish, escape, body] = bridge.books[0].routes;

test("the hand and creek exchange places, and the return has a break", () => {
  const start = route => route.visits.slice(0, 2).map(v => v.id.split("/")[1]);
  assert.deepEqual(start(wish), ["hands", "water"]);
  assert.deepEqual(start(escape), ["water", "hands"]);
  const cuts = bridge.passages.filter(p => p.break);
  assert.equal(cuts.length, 1);
  const [cut] = cuts;
  assert.deepEqual([cut.from, cut.to, cut.directed], ["Road", "Gate", true]);
  assert.ok(!cut.via && !cut.mode);
  assert.match(cut.break, /III · 386–398/);
  assert.deepEqual(body.stops, ["On the plank", "Between ties", "Below the bridge"]);
  assert.match(body.visits.at(-1).locator, /408–409.*716–717/);
});

test("the narrator identifies the scout and closes the story, leaving the rope break to Farquhar", () => {
  const g = voices.geography;
  assert.equal(g.archetype, "testimony");
  function visible(dynamicView) {
    const geo = diagram.prepare(g, dynamicView);
    const scene = diagram.buildScene({}, g, geo, voices, { dynamicView });
    for (const row of ["propositions", "carriers", "witnesses", "actions", "attributions"]) {
      for (const mark of g.spec[row]) {
        assert.ok(mark.locator && mark.refs.length && geo.hitById.get(mark.id)?.note, mark.id);
      }
    }
    return g.spec.actions.filter(({ id, kind }) => {
      const hit = geo.hitById.get(id);
      const label = scene.cmds.find(c => c.text === kind && c.x === hit.at[0]);
      return (label.opacity ?? 1) === 1;
    }).map(a => a.id);
  }
  assert.deepEqual(visible({ lens: "voice" }), ["scout", "end"]);
  assert.deepEqual(visible({ mode: "disputed-highlight" }), ["broken", "gap"]);
  assert.deepEqual(visible({ lens: "peyton", mode: "firsthand-only" }), ["wish", "read-order", "ask", "splash", "hands", "embrace"]);
  assert.deepEqual(visible({ lens: "water", step: 5 }), ["splash", "broken"]);
});

test("the submerged hands lead to the same passage in the testimony", () => {
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#owl-creek?visit=escape%2Fhands");
  const { route, index } = reader.findVisit(bridge, params.visit);
  assert.equal(route, escape);
  const visit = route.visits[index];
  assert.equal(visit.locator, "III · 235–251");
  const hash = visit.links[0].hash;
  assert.equal(hash, "#owl-creek-testimony?item=hands");
  checkRoute(reader, voices, hash, "hands");
  const action = voices.geography.spec.actions.find(a => a.id === "hands");
  assert.deepEqual([action.actor, action.carrier, action.locator], ["Farquhar", "water", visit.locator]);
  for (const preset of voices.geography.dynamic.presets) {
    checkRoute(reader, voices, "#owl-creek-testimony?preset=" + preset.id, preset.id);
  }
});
