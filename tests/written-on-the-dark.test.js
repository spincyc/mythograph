const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [street, timeline, kin, score] = require("./companion")(
  "written-on-the-dark", "written-on-the-dark", "written-on-the-dark-timeline",
  "written-on-the-dark-kin", "written-on-the-dark-score",
);

test("Only the descent is drawn. The two tavern names leave Silvy’s address open.", () => {
  const [walk, signs] = street.books[0].routes;
  assert.deepEqual(walk.stops, ["Silvy’s room", "Stairs", "The Lamb"]);
  assert.deepEqual(signs.stops, ["The Mule", "The Lamb"]);
  assert.match(signs.visits[0].note, /dice.*no certain address/);
  assert.deepEqual(street.passages.filter(p => p.via).map(p => p.to), ["Stairs"]);
  for (const from of ["Stairs", "The Mule"]) {
    const gap = street.passages.find(p => p.from === from);
    assert.ok(gap.directed && gap.break && !gap.mode);
    assert.equal(gap.to, "The Lamb");
  }
  const reader = loadReader();
  const visit = reader.findVisit(street, "villar/door");
  assert.equal(visit.route.stops[visit.index], "The Lamb");
  const [laugh, answer] = walk.visits[visit.index].links;
  checkRoute(reader, score, laugh.hash, "laugh");
  checkRoute(reader, timeline, answer.hash, "admission");
});

test("The bells align before the paths meet. The silence precedes the laugh and the admission gives hope.", () => {
  const { events, sessions, links, chronology, sources } = timeline.geography;
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  assert.equal(byId.awake.t, byId.waiting.t);
  assert.ok(byId.stairs.readingOrder < byId.waiting.readingOrder);
  assert.equal(sessions.find(s => s.members.length === 2).eventId, "opening");
  assert.deepEqual(events.slice(-5).map(e => e.id), ["why", "pause", "laugh", "admission", "hope"]);
  assert.deepEqual(links.map(l => [l.from,l.to]), [["admission","hope"]]);
  for (const row of [...events, ...links]) {
    assert.deepEqual(row.books, ["Written on the Dark"]);
    assert.match(row.locator, /^Chapter I · unit/);
    assert.deepEqual(row.refs, [0]);
  }
  assert.match(chronology.uncertainty, /no clock hour/);
  assert.match(chronology.uncertainty, /Neither.*dates his departure/);
  assert.deepEqual(chronology.refs.map(i => new URL(sources[i]).hostname),
    ["www.penguinrandomhouseretail.com","books.google.com","www.reddit.com","www2.publishersweekly.com"]);
});

test("Selecting the laugh compares both audiences. Only the admission strikes the string.", () => {
  const view = { focusId: "laugh" }, g = score.geography;
  const geom = diagram.prepare(g, view);
  diagram.buildScene({}, g, geom, score, { dynamicView: view });
  const hits = geom.hitById;
  for (const audience of ["taverns", "riders"]) assert.ok(hits.get("laugh").relatedIds.includes(audience));
  assert.ok(!hits.get("laugh").relatedIds.includes("hope"));
  assert.ok(hits.get("admission").relatedIds.includes("hope"));
  for (const [id, unit] of [["laugh", 63], ["admission", 64], ["hope", 65]]) {
    assert.equal(hits.get(id).locator, "Chapter I · unit " + unit);
  }
  assert.match(hits.get("fear").note, /imagination/);
});

test("The stepfather’s tie and the provost’s knowledge of the family stay distinct from descent", () => {
  const { edges, nodes, unions } = kin.geography;
  const toPoet = kind => edges.filter(e => e.kind === kind && e.to === "villar").map(e => e.from);
  assert.deepEqual(toPoet("parent"), ["rochon","mother"]);
  assert.deepEqual(toPoet("kin"), ["husband"]);
  assert.deepEqual(toPoet("bond"), ["silvy","vaux"]);
  assert.ok(!unions[0].children?.length);
  assert.match(nodes.find(n => n.id === "mother").note, /imagines/);
});

test("The four views fit the library", () => {
  for (const w of [street, timeline, kin, score])
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
});
