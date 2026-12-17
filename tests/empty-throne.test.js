const assert = require("node:assert/strict");
const { test } = require("node:test");
const [section, timeline, kin, claims] = require("./companion")(
  "empty-throne", "empty-throne", "empty-throne-timeline", "empty-throne-kin", "empty-throne-claims",
);
const [bas] = section.books[0].routes;
const [seed, calla] = section.books[1].routes;
const mark = id => claims.geography.spec.find(m => m.id === id);
const event = id => timeline.geography.events.find(e => e.id === id);

test("Bas predicts settlement after either outcome, while Mykhailo refuses", () => {
  const predictions = claims.geography.spec.filter(m => m.to === "settlers");
  assert.deepEqual(predictions.map(m => m.from), ["victory", "defeat"]);
  for (const m of predictions) {
    assert.equal(m.line, "dashed");
    assert.match(claims.geography.sources[m.refs[0]], /LyjLBgAAQBAJ&pg=PT22$/);
  }
  assert.equal(mark("passage").arrow, "both");
  assert.match(mark("refused").note, /rejects/);
  assert.deepEqual(bas.stops, ["Western Army camp", "South road", "Plain between camps"]);
  assert.equal(bas.visits.at(-1).links[0].hash, "#empty-throne-claims?item=settlers");
  assert.equal(mark("settlers").title, "Aelerian settlers");
});

test("the chamber is below the Fifth and the two currents face opposite ways", () => {
  const levels = section.geography.levels.levels;
  assert.deepEqual(levels.map(l => l.level), [1, 2, 3, 4, 5]);
  assert.ok(section.places.settlements["Meeting chamber"][1] > levels.at(-1).yBottom);
  assert.deepEqual(seed.stops, ["Near the docks", "Pumphouse", "Meeting chamber"]);
  assert.deepEqual(calla.stops, ["Basalt walls", "Eastern quay"]);
  assert.match(seed.visits[1].note, /lift water from the bay/);
  const chamber = seed.visits.at(-1);
  assert.equal(chamber.id, "seed/chamber");
  assert.match(chamber.note, /towards the bay/);
  assert.equal(chamber.links[0].hash, "#empty-throne-claims?item=thistle");
  assert.deepEqual(["pyre", "thistle", "reply"].map(id => mark(id).title), ["Pyre", "Thistle", "Pyre"]);
  assert.match(section.books[1].sources[chamber.refs[1]], /WKPDCQAAQBAJ&pg=PT14$/);
});

test("the visit comes before the memory of the commission in reading order", () => {
  assert.ok(event("crossing").t < event("summons").t);
  assert.equal(event("summons").narrativeRole, "flashback");
  assert.equal(calla.visits[0].links[0].hash, "#empty-throne-timeline?event=summons");
  assert.match(timeline.geography.chronology.uncertainty, /within the eighteen months/);
  assert.notEqual(event("refusal").segment, event("legion").segment);
  for (const row of [...timeline.geography.events, ...timeline.geography.links]) {
    assert.ok(row.locator && row.refs.length);
    assert.ok(row.refs.every(i => timeline.geography.sources[i]));
    assert.equal(row.books.length, 1);
  }
});

test("one speaker, two kin terms, and only two participants in the warning", () => {
  const { nodes, edges, sources } = kin.geography;
  assert.deepEqual(nodes.filter(n => n.name === "Pyre" || n.aliases?.includes("Pyre")).map(n => n.id), ["thistle"]);
  assert.deepEqual(edges.filter(e => e.kind === "parent").map(e => [e.from, e.to]), [["bohdan", "hetman"]]);
  assert.deepEqual(edges.filter(e => e.kind === "kin").map(e => [e.from, e.to, e.label]), [
    ["eudokia", "general", "stepson"], ["eudokia", "general", "nephew"],
  ]);
  const warning = edges.filter(e => e.note.includes("276"));
  assert.deepEqual(warning.map(e => [e.from, e.to]), [["eudokia", "calla"]]);
  const source = sources.findIndex(s => s.includes("reactormag.com/book-reviews-those-below"));
  assert.deepEqual(nodes.filter(n => n.refs.includes(source)).map(n => n.id), ["eudokia", "calla"]);
});
