const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["outer-dark", "outer-dark-testimony", "outer-dark-timeline"];
const { worlds } = compile({ ids });
const sheet = id => worlds.find(w => w.id === id);

test("Culla and Rinthy reach the same clearing at different times", () => {
  const { events } = sheet("outer-dark-timeline").geography;
  const visits = sheet("outer-dark").books[0].routes.flatMap(r => r.visits);
  const atFire = who => {
    const visit = visits.find(v => v.id === who + "/clearing");
    assert.equal(visit.place, "The Clearing");
    return events.find(e => visit.links.some(l => l.hash === "#outer-dark-timeline?event=" + e.id));
  };
  const culla = atFire("culla"), rinthy = atFire("rinthy");
  assert.equal(culla.id, "od-infant-slain");
  assert.equal(rinthy.id, "od-charred-bones");
  assert.ok(culla.t < rinthy.t);
  assert.match(rinthy.date, /interval unknown/);
});

test("Rinthy’s search includes the empty grave and refusal but excludes the rescue", () => {
  const w = sheet("outer-dark-testimony");
  const dynamicView = w.geography.dynamic.presets.find(p => p.id === "rinthy-search-provenance");
  const scene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const rinthy = scene.hits.find(h => h.id === dynamicView.focusId);
  assert.equal(rinthy.title, "Rinthy Holme");
  assert.ok(rinthy.relatedIds.includes("act-03-empty-grave"));
  assert.ok(rinthy.relatedIds.includes("act-08-tinker-refusal"));
  assert.ok(!rinthy.relatedIds.includes("act-04-tinker-rescue"));
});

test("all three Outer Dark sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
