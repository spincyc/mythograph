const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [board, halls] = require("./companion")("made-things", "made-things", "made-things-land");

test("Rosso weighs the find and Effl warns Arc about its danger", () => {
  const reader = loadReader();
  checkRoute(reader, board, "#made-things?item=golem", "golem");
  const g = board.geography, geometry = diagram.prepare(g, {});
  diagram.buildScene({}, g, geometry, board, { dynamicView: {} });
  const item = id => geometry.hitById.get(id);
  for (const m of g.spec.filter(m => m.note)) {
    assert.ok(item(m.id), m.id);
    assert.ok(m.refs.length && m.locator && m.books.length === 1, m.id);
  }
  const golem = item("golem");
  assert.deepEqual(golem.relatedIds.sort(), ["arc", "danger", "rosso", "weight"]);
  for (const [id, page, terms] of [["rosso", "PT55", ["golem"]], ["arc", "PT61", ["golem", "Arc", "Shallis"]]]) {
    assert.equal(item(id).locator, page);
    const refs = item(id).refs.map(i => new URL(g.sources[i]).searchParams);
    assert.deepEqual(refs.map(r => r.get("pg")), terms.map(() => page));
    assert.deepEqual(refs.map(r => r.get("vq")), terms);
  }
  assert.match(item("arc").note, /Arc wants to rescue.*Effl the Scrimshander.*warning/);
  assert.match(item("danger").note, /Effl/);
  assert.match(golem.locator, /PT106, PT110/);
  const report = g.spec.find(m => m.id === "delegation");
  assert.deepEqual([report.from, report.to, report.line], ["tef", "envoy", "dashed"]);
  assert.match(g.sources[report.refs[0]], /publishersweekly/);
  assert.match(g.sources[report.refs[1]], /samples.overdrive.com/);
  assert.match(item("tef").locator, /Ch. 2/);
  assert.match(item("tef").note, /five human cities/);
  assert.match(item("council").note, /names no members/);
  assert.match(g.sources[item("council").refs[0]], /Tor.com-Fall-2019/);
});

test("Tam climbs for a day and his daughter rides with a summons to the same Shelf", () => {
  const [, tower] = halls.books;
  const [climb, ride] = tower.routes;
  assert.ok(halls.geography.structures.length >= 120);
  assert.equal(halls.places.settlements.Shelf[1], halls.places.settlements["Shelf school"][1]);
  const offer = climb.visits.at(-1);
  assert.equal(offer.id, "tam/offer");
  assert.match(offer.locator, /145–146/);
  assert.equal(offer.links[0].hash, "#made-things?item=bargain");
  const reader = loadReader();
  checkRoute(reader, board, offer.links[0].hash, "bargain");
  const { params } = reader.parseHashRoute("#made-things-land?visit=liat%2Flift");
  const found = reader.findVisit(halls, params.visit);
  assert.equal(found.route, ride);
  assert.equal(found.index, 0);
  assert.equal(ride.visits[0].links[0].hash, offer.links[0].hash);
  assert.match(ride.visits[0].note, /already called for Liat/);
  assert.match(tower.limits, /day.*year.*untimed/);
});

test("The crew passes the crypts and dry sewers before entering the workshop from below", () => {
  const [city] = halls.books;
  const [crew, escape, pair, arrival] = city.routes;
  assert.deepEqual(crew.stops, ["Meeting place", "Palace wall", "Cellars", "Chapel crypts",
    "Dry sewers", "Fissure", "Vaults", "Grate", "Red lamps", "Golem"]);
  assert.deepEqual(crew.visits.map(v => v.id), ["crew/meeting", "crew/wall", "crew/cellars", "crew/crypts",
    "crew/sewers", "crew/leap", "crew/vault", "crew/grate", "crew/bench", "crew/golem"]);
  const pages = v => v.refs.map(i => new URL(city.sources[i]).searchParams.get("pg"));
  assert.deepEqual(crew.visits.map(pages), [["PT45"], ["PT50"], ["PT50", "PT1", "PT1"],
    ["PT50"], ["PT50"], ["PT50"], ["PT50"], ["PT1", "PT1"], ["PT1", "PT52", "PT1", "PT1"],
    ["PT55", "PT61", "PT61"]]);
  assert.ok(crew.visits.slice(1, 3).every(v => v.locator === "PT50"));
  for (const visit of crew.visits.slice(3, 7)) {
    assert.match(visit.locator, /^PT50/);
    assert.equal(new URL(city.sources[visit.refs[0]]).searchParams.get("vq"), "sewer");
  }
  const through = (from, to) => halls.passages.find(p => p.from === from && p.to === to);
  assert.ok(through("Fissure", "Vaults").via.length);
  assert.ok(through("Vaults", "Grate").break);
  assert.ok(through("Grate", "Red lamps").via.length);
  assert.ok(through("Red lamps", "Golem").break);
  assert.deepEqual(escape.stops.slice(1, 4), ["Redfountain Square", "Lancemill Alley bridge", "Barrio"]);
  assert.deepEqual(pair.stops.slice(-2), ["Attic", "Beetle Chamber"]);
  assert.deepEqual(arrival.stops.slice(0, 3), ["Forest Tower", "Orvenizzo", "Siderea"]);
  assert.match(arrival.visits[1].locator, /Ch. 2/);
});

test("The rescue uses a different entrance and returns to the colony’s hoard", () => {
  const [city] = halls.books;
  const [, , , , work, captive, scouts, second, closing] = city.routes;
  const reader = loadReader();
  const at = id => {
    const match = reader.findVisit(halls, id);
    return match.route.visits[match.index];
  };
  assert.deepEqual(work.stops.slice(0, 3), ["Beetle Chamber", "Blue Lantern", "Workbench"]);
  assert.deepEqual(captive.stops.slice(-3), ["Cell", "Golem", "Metal wrist"]);
  assert.match(at("captive/name").note, /claims to have made itself/);
  assert.match(at("captive/wrist").note, /magic spreads into the hand/);
  assert.deepEqual(scouts.stops.slice(-4), ["Gilded door", "Hidden door", "Crossroads", "Arrow"]);
  assert.match(at("scouts/council").note, /Arc wants to rescue.*Effl fears/);
  assert.equal(at("scouts/council").links[0].hash, "#made-things?item=arc");
  assert.deepEqual(second.stops, ["Gilt table", "Wall top", "Gilded door", "Hidden door", "Prisoners"]);
  assert.match(at("second/bolt").locator, /PT62/);
  assert.match(at("end/firmin").note, /impostor/);
  assert.equal(at("end/head").place, "Fallen head");
  assert.ok(halls.passages.find(p => p.from === "Siderea" && p.to === "Studio")?.break);
  assert.deepEqual(closing.stops.slice(-4), ["Studio", "New vessels", "Blue Lantern", "Metal head"]);
  assert.match(at("end/vessels").note, /metal/);
  assert.match(at("end/lantern").note, /raven/);
  assert.match(at("end/face").locator, /PT110.*PT122/);
});

test("The coin, the breach and the final proposal keep separate addresses and routes", () => {
  const reader = loadReader();
  const at = id => {
    const found = reader.findVisit(halls, id);
    return found.route.visits[found.index];
  };
  assert.equal(at("spy/pouch").place, "Belt pouch");
  assert.match(at("spy/pouch").locator, /153/);
  assert.match(at("watch/loss").locator, /156/);
  assert.match(at("entry/steps").locator, /157–158/);
  assert.equal(at("ward/gear").place, "Abandoned gear");
  assert.match(at("ward/council").locator, /158–159/);
  assert.equal(at("ward/council").links[0].hash, "#made-things?item=council");
  assert.ok(halls.passages.find(p => p.to === "Second council")?.break);
  for (const book of halls.books) for (const route of book.routes) {
    assert.ok(route.stops.length >= 3);
    assert.deepEqual(route.visits.map(v => v.place), route.stops);
    for (const visit of route.visits) assert.ok(visit.refs.length && visit.locator && visit.note, visit.id);
    route.stops.slice(1).forEach((to, i) => {
      const from = route.stops[i];
      assert.ok(halls.passages.some(p => (p.from === from && p.to === to) ||
        (!p.directed && p.from === to && p.to === from)), from + " to " + to);
    });
  }
});
