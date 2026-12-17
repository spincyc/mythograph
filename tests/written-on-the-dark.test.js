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
    ["Street at night","White Hart"], ["White Hart","Second entrance"],
    ["Edge of the woods","The clearing"], ["The two gates","Under the canopy"],
  ]);
  assert.deepEqual(watch.stops.slice(-2), ["Hinged shutters", "Anni and Eudes’s bed"]);
  assert.deepEqual(provost.stops.slice(2,4), ["Front door", "The Lamb"]);
  assert.equal(guard.stops.at(-1), "Uphill");
  assert.equal(orders.stops.at(-1), "Opposite shop");
  for (const [n,r] of street.books[0].routes.entries()) {
    assert.ok(r.stops.length >= 4);
    for (const [i,v] of r.visits.entries()) {
      if (n<6) assert.match(v.locator,/^Chapter(s)? I/);
      else assert.match(v.locator,/^(Chapter (I|VIII|IX|XVII) · (pp?\. |unit )|Epilogue · pp?\. )\d/);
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

test("A cell, the clearing and the Aven have distinct changes of place and viewpoint", () => {
  const routes = street.books[0].routes;
  const links = new Map(street.passages.map(leg => [leg.from + " → " + leg.to,leg]));
  assert.equal(routes.length,11);
  const [warning,letters,rescue,bridge,east] = routes.slice(6);
  assert.equal(warning.stops.at(-1),letters.stops[0]);
  assert.ok(links.get("De Vaux’s desk → De Thunier’s table").break);
  assert.ok(links.get("The steward → Aurage").break);
  assert.match(letters.visits.at(-1).note,/hot bath/);
  assert.equal(rescue.stops.at(-1),"The clearing");
  assert.match(rescue.visits.at(-2).note,/single file/);
  assert.deepEqual(bridge.stops.slice(-2),["Medor’s dagger","Below the bridge"]);
  assert.ok(links.get(bridge.stops.slice(-2).join(" → ")).break);
  assert.match(east.visits.at(-1).note,/moving heads/);
  for (const r of routes) for (const [i,s] of r.stops.slice(1).entries()) {
    const p = links.get(r.stops[i] + " → " + s);
    assert.ok(p && (!!p.break !== !!p.via));
  }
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
    ["hearing","plans"], ["knife","advice"], ["table","dungeon"], ["arrow","archer"],
    ["archers","ransom"], ["graves","workshop"], ["bequest","dagger"],
  ]);
  assert.deepEqual(links.filter(l => l.to === "hope").map(l => l.from), ["admission"]);
  assert.ok(events.length >= 68);
  const changes = ["plans","stay","knife","advice","flight","table","dungeon","freedom"].map(id=>byId[id]);
  for (const [i,event] of changes.slice(1).entries()) assert.ok(changes[i].t < event.t);
  assert.match(byId.stay.note,/tells the provost/);
  assert.ok(byId.flight.t < byId.escort.t && byId.flight.readingOrder > byId.escort.readingOrder);
  assert.ok(byId.withdrawal.t < byId.pyre.t && byId.pyre.t < byId.archers.t);
  assert.ok(byId.withdrawal.readingOrder > byId.archers.readingOrder);
  assert.match(byId.pyre.note,/Lysbet Guerin/);
  assert.ok(byId.walls.t > byId.seressa.t);
  assert.ok(byId.walls.readingOrder < byId.seressa.readingOrder);
  assert.match(byId.reckoning.locator, /p\. 300/);
  assert.equal(timeline.geography.ribbons.length, 8);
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
     "books.google.com","www2.publishersweekly.com","books.google.com","books.google.com","books.google.com",
     "books.google.com","books.google.com","books.google.com"]);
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
  assert.match(hits.get("first-jingle").locator,/Silvy wakes/);
  assert.match(hits.get("jingle-again").note,/third bell/);
  const supper = { focusId:"listener" };
  const second = diagram.prepare(g, supper);
  diagram.buildScene({}, g, second, score, { dynamicView:supper });
  assert.ok(second.hitById.get("listener").relatedIds.includes("candour"));
  assert.match(hits.get("toys").note,/Silvy dies/);
  assert.match(hits.get("reckoning").locator,/p\. 300/);
  assert.equal(g.sources.length,24);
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
  assert.equal(kin.books[0].routes.length,7);
  assert.equal(unions.length,6);
  assert.ok(unions.some(u=>u.kind==="marriage" && u.partners.join(",")==="peire,mill"));
  assert.ok(unions.some(u=>u.kind==="marriage" && u.partners.join(",")==="queen,hardan"));
  assert.equal(edges.find(e=>e.from==="lysbet" && e.to==="jeanette").kind,"bond");
  assert.match(nodes.find(n=>n.id==="mill").note,/inherit the mill/);
  assert.match(nodes.find(n=>n.id==="eran").note,/cannot tell/);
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
