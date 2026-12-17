const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["blood-meridian", "blood-meridian-flow", "blood-meridian-timeline"];
const { worlds } = compile({ ids });

test("the three fugitives survive Yuma but their trails end in different places", () => {
  const flow = worlds.find(w => w.id === "blood-meridian-flow");
  const dynamicView = { item: "strand_fugitives" };
  const geometry = diagram.prepare(flow.geography, dynamicView);
  diagram.buildScene(flow.styles.parchment, flow.geography, geometry, flow, { dynamicView });
  const fugitives = geometry.hitById.get(dynamicView.item);
  assert.match(fugitives.title, /Kid, Toadvine & Tobin/);
  const routes = worlds.find(w => w.id === "blood-meridian").books[0].routes;
  for (const [name, end] of [
    ["The Kid (The Man)", "Fort Griffin"],
    ["Louis Toadvine", "Los Angeles"],
    ["Ben Tobin (The Expriest)", "San Diego"],
    ["John Joel Glanton", "Yuma Crossing"]
  ]) {
    const { stops } = routes.find(r => r.name === name);
    assert.ok(stops.includes("Yuma Crossing"), name);
    assert.equal(stops.at(-1), end, name);
  }
});

test("the Blood Meridian map, flow and timeline clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
