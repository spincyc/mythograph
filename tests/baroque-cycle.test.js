const assert = require("node:assert/strict");
const { test } = require("node:test");
const { lintCanon } = require("../tools/lint-canon");
const [roads, time, family, reckoning] = require("./companion")(
  "baroque-cycle", "baroque-cycle", "baroque-cycle-timeline", "baroque-cycle-kin", "baroque-cycle-reckoning",
);
const event = id => time.geography.events.find(e => e.id === id);
const item = id => reckoning.geography.spec.find(m => m.id === id);

test("Ben reaches the decade before the heading gives the year", () => {
  assert.match(event("boston").name, /10:33:52/);
  assert.deepEqual(time.geography.events.slice(0, 5).map(e => e.date),
    ["12 Oct 1713", "1648", "1649", "1654", "1655"]);
  assert.equal(item("ben").title, "Mid-1650s");
  assert.equal(item("heading").title, event("grantham").date);
  assert.deepEqual(roads.books[0].routes[0].stops, ["London", "Oxford", "Grantham"]);
});

test("The Thames reaches Oxford before London and the coach starts in the Dartmoor uplands", () => {
  const { rivers, hills, coast } = roads.land;
  const { Oxford, London, Dartmoor } = roads.places.settlements;
  const near = ([x, y], radius) => ([u, v]) => Math.hypot(x - u, y - v) < radius;
  const thames = rivers.find(line => line.some(near(Oxford, 6)));
  assert.ok(thames);
  assert.ok(thames.findIndex(near(London, 6)) > thames.findIndex(near(Oxford, 6)));
  for (const river of rivers) {
    assert.ok(coast.some(shore => shore.some(near(river.at(-1), 1))), "each river meets its estuary");
  }
  assert.ok(hills.some(line => line.some(near(Dartmoor, 15))));
});

test("Bob’s letter follows Jack in print and precedes him by date", () => {
  const bob = event("dundalk"), jack = event("jack");
  assert.ok(bob.order > jack.order && bob.t < jack.t);
  assert.equal(bob.date, "6 Sep 1689");
  assert.equal(jack.date, "Oct 1689");
  assert.deepEqual([item("earlier").to, item("later").to], ["september", "october"]);
  const parts = reckoning.geography.spec.filter(m => m.mark === "shape" && /^part-/.test(m.id));
  for (const [i,part] of parts.entries()) {
    assert.equal(part.id, "part-" + (i + 1));
    assert.match(part.locator, new RegExp("^Book " + (i % 2 ? 5 : 4) + " .*section " + (1 + Math.floor(i / 2))));
    assert.ok(part.refs.every(ref => reckoning.geography.sources[ref]));
  }
  assert.deepEqual(parts.map(p => p.tint), Array.from({length: 17}, (_, i) => i % 2 ? "teal" : "red"));
  assert.deepEqual(roads.passages.filter(p => p.break).map(p => [p.from, p.to]),
    [["Dundalk", "Dublin"], ["Dublin", "Belfast"]]);
});

test("Dartmoor’s coach leads to a proposal with no stated sum", () => {
  const route = roads.books[2].routes[0];
  assert.deepEqual(route.stops, ["Plymouth", "Lostwithiel", "Dartmoor", "Woodstock", "Windsor", "London"]);
  assert.equal(route.visits.find(v => v.id === "coach/woodstock").links[0].hash, "#baroque-cycle-reckoning?item=balance");
  assert.equal(item("balance").text, "Daniel’s proposal");
  assert.equal(item("paper").text, "What Daniel sees");
  assert.deepEqual(["outward", "return"].map(id => [item(id).arrow, item(id).line]),
    [["end", "dotted"], ["start", "dotted"]]);
});

test("The tutor crosses households and the child descends from the earlier liaison", () => {
  const { edges, unions } = family.geography;
  assert.equal(edges.find(e => e.to === "charles").kind, "bond");
  assert.equal(edges.find(e => e.to === "will").kind, "parent");
  const liaison = unions.find(u => u.kind === "liaison");
  assert.deepEqual(liaison.partners, ["eliza", "rossignol"]);
  assert.deepEqual(liaison.children, ["child"]);
  const marriage = unions.find(u => u.kind === "marriage" && u.partners.includes("eliza"));
  assert.deepEqual(marriage.partners, ["etienne", "eliza"]);
  assert.deepEqual(marriage.children, ["lucien", "louis"]);
  assert.ok(!unions.some(u => u.kind === "marriage" && u.children?.includes("child")));
  assert.deepEqual(edges.filter(e => e.kind === "parent" && e.to === "adelaide").map(e => e.from), ["eliza"]);
  assert.equal(edges.find(e => e.to === "child" && e.from === "lothar").kind, "foster");
});

test("Every visit link opens a cited scene in the same volume", () => {
  const worlds = [roads, time, family, reckoning];
  assert.deepEqual(lintCanon({ worlds, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  for (const book of roads.books) {
    for (const visit of book.routes.flatMap(route => route.visits)) {
      for (const {hash} of visit.links) {
        const [world, key, id] = hash.slice(1).split(/[?=]/);
        const target = key === "event" ? event(id) : item(id);
        assert.equal(world, key === "event" ? time.id : reckoning.id);
        assert.deepEqual(target.books, [book.title]);
        assert.ok(target.locator && target.refs.length, hash);
      }
    }
  }
});

test("All eight books have tours through their own dated scenes", () => {
  const { events, tracks, sources } = time.geography;
  assert.equal(tracks.length, 8);
  assert.deepEqual(time.books.map(book => book.routes.length), [3, 2, 3]);
  for (const book of time.books) {
    const scenes = events.filter(e => e.books.includes(book.title));
    assert.ok(scenes.length >= 25, book.title);
    assert.deepEqual(book.routes.flatMap(r => r.stops).sort(), scenes.map(e => e.name).sort());
    for (const scene of scenes) {
      assert.ok(scene.locator && scene.refs.length && scene.refs.every(i => sources[i]));
    }
  }
  assert.ok(event("teak").order < event("notes").order && event("teak").t > event("notes").t);
  assert.ok(event("pyx").order < event("jury").order && event("verdict").order < event("trianon").order);
});

test("The two Thames voyages reverse course while Bob’s regiment marches inland", () => {
  const trip = id => roads.books.flatMap(b => b.routes).find(r => r.visits[0].id.startsWith(id + "/"));
  assert.deepEqual(trip("brig").stops.slice(1).reverse(), trip("atalanta").stops.slice(0, -1));
  assert.deepEqual(trip("ginkel").stops, ["Limerick", "Mullingar", "Ballymore", "Athlone", "Aughrim"]);
  assert.deepEqual(trip("sledge").stops, ["Newgate", "Holborn", "St Giles", "Tyburn"]);
  for (const {routes, sources} of roads.books) for (const {stops, visits} of routes) {
    assert.deepEqual(stops, visits.map(v => v.place));
    for (const visit of visits) assert.ok(visit.locator && visit.refs.length && visit.refs.every(i => sources[i]));
    for (const [i, to] of stops.slice(1).entries()) {
      assert.ok(roads.passages.some(p => p.from === stops[i] && p.to === to));
    }
  }
});

test("The travellers reach the Leipzig fair by way of Joachimsthal, and Bonanza continues across the Pacific", () => {
  const journeys = roads.books.flatMap(book => book.routes);
  const stops = id => journeys.find(route => route.visits[0].id.startsWith(id + "/")).stops;
  assert.deepEqual(stops("fair"), ["Vienna", "Bohemia", "Joachimsthal", "Leipzig", "Harz", "Amsterdam"]);
  assert.deepEqual(stops("saxony"), ["Hamburg", "Pretzsch", "Leipzig"]);
  assert.deepEqual(stops("bonanza"), ["Algiers", "Gulf of Cadiz", "Malta", "Rosetta", "Cairo"]);
  assert.deepEqual(stops("minerva"), ["Ahmadabad", "Broach road", "Teak clearing", "Malabar", "Japan"]);
  assert.deepEqual(stops("pacific"), ["Japan", "Golden Gate", "Port Marqués", "Mexico City", "Guanajuato", "Qwghlm"]);
  assert.equal(stops("flight").at(-1), "Kit-Cat");
  assert.equal(stops("phaethon").at(-1), "Hay Market");
  assert.match(event("farm").locator, /Black Dogg of Newgate/);
});
