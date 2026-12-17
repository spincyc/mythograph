const assert = require("node:assert/strict");
const { test } = require("node:test");
const { contains } = require("../atlas/render/base");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const [land, time, family, faces] = require("./companion")(
  "tigana", "tigana", "tigana-timeline", "tigana-kin", "tigana-faces",
);
const { anchors } = require("../data/tigana/map.json");
const { hearing } = require("../research/kay/tigana.json");
const byId = rows => Object.fromEntries(rows.filter(m => m.id).map(m => [m.id, m]));
const matrix = byId(faces.geography.spec);
const events = byId(time.geography.events);
const [dianora, merchants, boys] = land.books[0].routes;

test("At the window the soldiers lose the name but read the faces", () => {
  for (const [group, marks] of Object.entries({
    traders: ["wager", "traders", "aside"],
    soldiers: ["command", "forget", "see"],
    residents: ["bystanders", "keep", "windows"],
  })) {
    const { repeat, retain, recognizeReaction } = hearing[group];
    const answers = [repeat, retain, recognizeReaction].map(v => v === null ? "ring" : v ? "circle" : "cross");
    assert.deepEqual(marks.map(id => matrix[id].shape), answers, group);
  }
  assert.equal(matrix.forget.shape, "cross");
  assert.equal(matrix.see.shape, "circle");
  assert.equal(matrix.see.locator, "Chapter 8 · ¶46–47");
  assert.deepEqual([matrix.pride.from, matrix.pride.to, matrix.pride.arrow], ["keep", "see", "end"]);
  assert.equal(matrix.forget.at[0], matrix.see.at[0]);
  assert.ok(matrix.forget.at[1] < matrix.see.at[1]);
});

test("The four traders and the two boys have separate routes. The window does not move", () => {
  assert.deepEqual(dianora.stops, ["Dianora’s window"]);
  assert.deepEqual(merchants.stops, ["Harbour", "The square"]);
  assert.deepEqual(boys.stops, ["The square", "Street corner"]);
  assert.equal(boys.visits.at(-1).locator, "Chapter 8 · ¶50–52");
  assert.equal(boys.visits.at(-1).id, "boys/corner");
  assert.ok(anchors.harbour[0] < anchors.square[0] && anchors.square[0] < anchors.corner[0]);
  for (const [i, route] of [merchants, boys].entries()) {
    const { from, to, via } = land.passages[i];
    const point = place => land.places.settlements[place].slice(0, 2);
    assert.deepEqual([from, to], route.stops);
    assert.deepEqual(land.land.roads[i].points, [point(from), ...via, point(to)]);
  }
});

test("Only the traders’ approach from the harbour climbs a hill", () => {
  const { coast, hills, ridges, rivers } = land.land;
  assert.ok(coast[0].some(([x, y]) => x === anchors.harbour[0] && y === anchors.harbour[1]));
  assert.equal(ridges.length + rivers.length, 0);
  const [slope, ...flanks] = hills;
  assert.ok(flanks.some(line => line.every(([, y]) => y < anchors.hill[1])));
  assert.ok(flanks.some(line => line.every(([, y]) => y > anchors.harbour[1])));
  for (const [x, y] of hills.flat()) {
    assert.ok(x > anchors.harbour[0] && x < anchors.square[0]);
    assert.ok(contains(coast[0], x, y));
  }
  assert.ok(slope[0][0] < anchors.hill[0] && slope.at(-1)[0] > anchors.hill[0]);
  for (const [i, [x, y]] of slope.entries()) {
    if (i) assert.ok(x > slope[i-1][0] && y < slope[i-1][1]);
  }
});

test("The square opens the soldiers’ answer and all visit links have real destinations", () => {
  const reader = loadReader();
  assert.equal(reader.formatHashRoute(land.id, { visit: "boys/cry" }), "#tigana?visit=boys%2Fcry");
  assert.equal(reader.findVisit(land, "boys/cry").route, boys);
  assert.equal(boys.visits[0].links[0].hash, "#tigana-faces?item=see");
  for (const route of land.books[0].routes) for (const visit of route.visits) {
    for (const { hash } of visit.links || []) {
      const { worldId, params } = reader.parseHashRoute(hash);
      checkRoute(reader, worldId === time.id ? time : faces, hash, params.event || params.item);
    }
  }
  checkRoute(reader, family, "#tigana-kin?node=rhun", "rhun");
});

test("The same cry reaches two audiences. The later discovery belongs to the reader", () => {
  assert.ok(events.lower.t < events.failure.t && events.failure.t < events.cry.t);
  assert.equal(events.retain.t, events.cry.t);
  assert.ok(time.geography.links.some(l => l.from === "retain" && l.to === "faces"));
  assert.equal(time.geography.scale.segments[0].breakAfter, true);
  assert.notEqual(events.curtains.segment, events.baerd.segment);
  assert.ok(events.affinity.t < events.reader.t);
  assert.doesNotMatch(events.affinity.note, /Valentin/);
  assert.match(events.reader.note, /Alessan never learns/);
  const { nodes, edges } = family.geography;
  const people = byId(nodes);
  assert.equal(people.baerd.name, "Her brother");
  assert.deepEqual(people.baerd.forms[0].refs.map(i => family.geography.sources[i]), ["https://brightweavings.com/webbtigana/"]);
  assert.equal(people.rhun.forms[0].name, "Valentin");
  assert.match(people.alessan.note, /never learns/);
  assert.deepEqual(edges.map(e => [e.from, e.to, e.kind]), [
    ["brandin", "stevan", "parent"], ["sculptor", "dianora", "parent"], ["sculptor", "baerd", "parent"],
    ["sculptor", "naddo", "bond"], ["rhun", "alessan", "parent"],
  ]);
});

test("The four Tigana views fit the library and keep the evidence with each reading", () => {
  for (const view of [land, time, family, faces]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view), view.id);
    assert.deepEqual(view.books.map(b => b.title), ["Tigana"]);
    assert.equal(view.geography.sources[0], "https://brightweavings.com/tigana/");
    assert.deepEqual(view.books[0].sources, view.geography.sources);
  }
  for (const item of [...Object.values(events), ...time.geography.links, ...Object.values(matrix)])
    assert.deepEqual(item.books, ["Tigana"]);
  for (const item of [...Object.values(events), ...time.geography.links, ...Object.values(matrix),
    ...family.geography.nodes, ...family.geography.vignettes, ...land.books[0].routes.flatMap(r => r.visits)])
    assert.ok(item.locator && item.note && item.refs?.length, item.id);
});
