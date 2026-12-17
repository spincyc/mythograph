const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [street, timeline, kin, score] = require("./companion")(
  "written-on-the-dark", "written-on-the-dark", "written-on-the-dark-timeline",
  "written-on-the-dark-kin", "written-on-the-dark-score",
);

test("The descent ends at a scene break. The two tavern names leave Silvy’s address open.", () => {
  const [walk, signs, watch, provost, guard, orders] = street.books[0].routes;
  assert.deepEqual(walk.stops, ["Silvy’s room", "Stairs", "The Lamb", "Mounting place", "Towards the river", "Old Bridge", "Street of the Linenmakers"]);
  assert.deepEqual(signs.stops, ["The Mule", "The Lamb", "Anni and Eudes’s bed", "Silvy’s room"]);
  assert.match(signs.visits[0].note, /dice.*no certain address/);
  assert.deepEqual(street.passages.filter(p => p.via).map(p => [p.from, p.to]), [
    ["Silvy’s room","Stairs"], ["Anni and Eudes’s bed","Hinged shutters"], ["Hinged shutters","Anni and Eudes’s bed"],
    ["The Lamb","Mounting place"], ["Mounting place","Towards the river"], ["Old Bridge","Street of the Linenmakers"],
  ]);
  assert.deepEqual(watch.stops.slice(-2), ["Hinged shutters", "Anni and Eudes’s bed"]);
  assert.deepEqual(provost.stops.slice(2,4), ["Front door", "The Lamb"]);
  assert.equal(guard.stops.at(-1), "Uphill");
  assert.equal(orders.stops.at(-1), "Opposite shop");
  for (const r of street.books[0].routes) {
    assert.ok(r.stops.length >= 4);
    for (const [i,v] of r.visits.entries()) {
      assert.match(v.locator,/^Chapter(s)? I/);
      assert.equal(v.place, r.stops[i]);
      assert.ok(v.refs.length && v.refs.every(n => r.refs.includes(n)));
    }
  }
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
  assert.deepEqual(events.slice(9,14).map(e => e.id), ["why", "pause", "laugh", "admission", "hope"]);
  assert.equal(byId.jingle.t, byId.waiting.t);
  assert.equal(byId.shutters.t, byId.opening.t);
  assert.ok(byId.jingle.readingOrder > byId.hope.readingOrder);
  assert.deepEqual(links.map(l => [l.from,l.to]), [
    ["body","war"], ["strain","why"], ["admission","hope"], ["offer","mount"],
    ["hearing","plans"], ["archers","ransom"], ["graves","workshop"], ["bequest","dagger"],
  ]);
  assert.deepEqual(links.filter(l => l.to === "hope").map(l => l.from), ["admission"]);
  assert.ok(events.length >= 54);
  assert.ok(byId.walls.t > byId.seressa.t);
  assert.ok(byId.walls.readingOrder < byId.seressa.readingOrder);
  assert.match(byId.reckoning.locator, /p\. 300/);
  assert.equal(timeline.geography.ribbons.length, 7);
  for (const [i,r] of timeline.books[0].routes.entries()) {
    const actor=timeline.geography.ribbons[i].id;
    const route=sessions.filter(x=>x.members.includes(actor)).sort((a,b)=>a.t0-b.t0);
    assert.deepEqual(r.stops, route.map(s=>byId[s.eventId].name));
  }
  for (const row of [...events.slice(0,14), ...links.slice(0,3)]) {
    assert.match(row.locator, /^Chapter I · unit/);
    assert.deepEqual(row.refs, [0]);
  }
  for (const row of [...events, ...links]) {
    assert.deepEqual(row.books, ["Written on the Dark"]);
    assert.match(row.locator, /^(Chapter I|pp?\. |Epilogue)/);
    assert.ok(row.refs.length && row.refs.every(i => sources[i] && !sources[i].includes("publishersweekly")));
  }
  assert.match(chronology.uncertainty, /no clock hour/);
  assert.match(chronology.uncertainty, /Neither.*dates his departure/);
  assert.deepEqual(chronology.refs.map(i => new URL(sources[i]).hostname),
    ["www.penguinrandomhouseretail.com","www.everand.com","books.google.com","books.google.com",
     "www2.publishersweekly.com","books.google.com","books.google.com","books.google.com","books.google.com"]);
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
  assert.match(hits.get("watcher").note, /jingle/);
  assert.match(hits.get("departure").note, /river/);
  assert.equal(g.sources.length,4);
});

test("The stepfather’s tie and the provost’s knowledge of the family stay distinct from descent", () => {
  const { edges, nodes, unions } = kin.geography;
  const toPoet = kind => edges.filter(e => e.kind === kind && e.to === "villar").map(e => e.from);
  assert.deepEqual(toPoet("parent"), ["rochon","mother"]);
  assert.deepEqual(toPoet("kin"), []);
  assert.deepEqual(toPoet("adoptive"), ["husband"]);
  assert.equal(nodes.find(n=>n.id==="husband").name,"Ambroise Villar");
  assert.deepEqual(toPoet("bond"), ["silvy","vaux","medor"]);
  assert.deepEqual(unions[0].partners, ["mother","husband"]);
  assert.ok(!unions[0].children?.length);
  assert.deepEqual(unions.find(u=>u.partners.includes("roch")).children, ["girald"]);
  assert.deepEqual(edges.filter(e=>e.from==="laurent" && e.kind==="parent").map(e=>e.to), ["arnoul","guiart"]);
  assert.ok(!unions.some(u=>u.partners.includes("eudes")));
  assert.equal(unions.find(u=>u.partners.includes("anni")).kind,"liaison");
  assert.equal(kin.books[0].routes.length,6);
  for (const r of kin.books[0].routes) {
    assert.ok(r.visits.length >= 4);
    for(const v of r.visits) assert.ok(v.refs.every(i=>r.refs.includes(i)));
  }
  assert.match(nodes.find(n => n.id === "mother").note, /imagines/);
});

test("The four views fit the library", () => {
  for (const w of [street, timeline, kin, score])
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
});
