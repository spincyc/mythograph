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
  const parts = reckoning.geography.spec.filter(m => m.mark === "shape" && !m.id);
  assert.deepEqual(parts.map(p => p.tint), Array.from({length: 17}, (_, i) => i % 2 ? "teal" : "red"));
  assert.deepEqual(roads.passages.filter(p => p.break).map(p => [p.from, p.to]),
    [["Dundalk", "Dublin"], ["Dublin", "Belfast"]]);
});

test("Dartmoor’s coach leads to a proposal with no stated sum", () => {
  const route = roads.books[2].routes[0];
  assert.deepEqual(route.stops, ["Dartmoor", "Woodstock"]);
  assert.equal(route.visits.at(-1).links[0].hash, "#baroque-cycle-reckoning?item=balance");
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
  assert.equal(unions.find(u => u.kind === "marriage").children, undefined);
});

test("Every visit link opens a cited scene in the same volume", () => {
  const worlds = [roads, time, family, reckoning];
  assert.deepEqual(lintCanon({ worlds, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  for (const book of roads.books) {
    for (const visit of book.routes[0].visits) {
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
