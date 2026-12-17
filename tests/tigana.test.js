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
  const window = dianora.visits.filter(v => v.locator.startsWith("Chapter 8 · ¶"));
  assert.deepEqual(window.map(v => v.place), ["Dianora’s window"]);
  assert.equal(window[0].id, "window/ledge");
  assert.ok(land.passages.find(p => p.from === window[0].place && p.to === dianora.stops[1])?.break);
  assert.deepEqual(dianora.stops.slice(-6), ["King’s Garden", "Chiara", "Farsaro", "Landing beach", "Brandin’s hill", "Sea path"]);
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

test("In the square inset only the traders’ approach from the harbour climbs a hill", () => {
  const { coast, hills, ridges, rivers } = land.land;
  assert.ok(coast[0].some(([x, y]) => x === anchors.harbour[0] && y === anchors.harbour[1]));
  const [split] = land.geography.panels.x;
  for (const feature of [...ridges, ...rivers]) assert.ok(feature.every(([x]) => x > split));
  assert.ok(ridges.length && rivers.length);
  const local = hills.filter(line => line.some(([x]) => x < split));
  assert.equal(local.length, 4);
  const [slope, ...flanks] = local;
  assert.ok(flanks.some(line => line.every(([, y]) => y < anchors.hill[1])));
  assert.ok(flanks.some(line => line.every(([, y]) => y > anchors.harbour[1])));
  for (const [x, y] of local.flat()) {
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
  const { nodes, edges, unions } = family.geography;
  const people = byId(nodes);
  assert.equal(people.baerd.name, "Her brother");
  assert.deepEqual(people.baerd.forms[0].refs.map(i => family.geography.sources[i]), ["https://brightweavings.com/webbtigana/"]);
  assert.equal(people.rhun.forms[0].name, "Valentin");
  assert.match(people.alessan.note, /never learns/);
  assert.deepEqual(edges.map(e => [e.from, e.to, e.kind]), [
    ["sculptor", "naddo", "bond"], ["sandre", "gianno", "parent"], ["sandre", "tomasso", "parent"],
    ["sandre", "taeri", "parent"], ["gianno", "herado", "parent"], ["edinio", "catini", "parent"],
    ["catini", "selvena", "bond"], ["alienor", "elena", "bond"], ["herado", "alberico", "bond"],
  ]);
  assert.deepEqual(unions.map(u => [u.partners, u.children || []]), [
    [["dorotea", "brandin"], ["girald", "stevan"]],
    [["sculptor", "mother"], ["baerd", "dianora"]],
    [["rhun", "pasithea"], ["corsin", "loredan", "alessan"]],
    [["garin", "micaela"], ["povar", "nico", "devin"]],
    [["rovigo", "alix"], ["selvena", "alais"]],
    [["fisher", "keeper"], ["brothers", "catriana"]],
    [["adaon", "first"], ["rahal"]],
    [["cornaro", "alienor"], []],
  ]);
});

test("The Palm, the divided company and the three riders stay in the same book", () => {
  for (const { name, stops } of land.books[0].routes) {
    for (const [i, to] of stops.entries()) {
      if (!i) continue;
      const from = stops[i-1];
      const legs = land.passages.filter(p => p.from === from && p.to === to || !p.directed && p.to === from && p.from === to);
      assert.equal(legs.length, 1, name + " · " + from + " to " + to);
    }
  }
  assert.equal(events.rescue.t, events.baerd.t);
  assert.ok(events.tribute.t < events.duke.t);
  assert.ok(events.riders.t > events.reader.t);
  assert.ok(events.riders.locator.startsWith("Epilogue"));
  assert.deepEqual([matrix.reunion.from, matrix.reunion.to], ["reunion-before", "reunion-after"]);
  assert.ok(matrix.release.locator.startsWith("Chapter 20"));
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
    ...family.geography.nodes, ...family.geography.vignettes, ...[land, family, time].flatMap(view => view.books[0].routes.flatMap(r => r.visits))])
    assert.ok(item.locator && item.note && item.refs?.length, item.id);
});
