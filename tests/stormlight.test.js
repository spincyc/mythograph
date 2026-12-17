const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const companion = require("./companion");

function visitsToTime(map, time) {
  const geo = time.geography;
  const events = new Map(geo.events.map(e => [e.id, e]));
  test(map.title + " links every visit to its own passage", () => {
    for (const item of [...geo.events, ...geo.links]) {
      assert.ok(item.locator && item.refs.length && item.refs.every(i => geo.sources[i]));
      assert.ok(item.books.length);
    }
    for (const book of map.books) for (const route of book.routes) for (const visit of route.visits) {
      const event = events.get(visit.id.split("/")[1]);
      assert.deepEqual(event.books, [book.title]);
      assert.equal(visit.links[0].hash, "#" + time.id + "?event=" + event.id);
      assert.equal(event.locator, visit.locator);
      assert.deepEqual(visit.refs.map(i => book.sources[i]), event.refs.map(i => geo.sources[i]));
    }
  });
  return id => events.get(id);
}

describe("The five treaty prologues", () => {
  const [map, time, kin, accounts] = companion("stormlight", "stormlight", "stormlight-timeline", "stormlight-kin", "stormlight-accounts");
  const event = visitsToTime(map, time);
  const spec = accounts.geography.spec;
  const mark = id => spec.find(m => m.id === id);
  test("nine weapons, nine statues and a separate likeness in beads", () => {
    const shapes = spec.filter(m => m.mark === "shape");
    assert.equal(shapes.filter(m => m.tint === "blue").length, 7);
    assert.equal(shapes.filter(m => m.tint === "red").length, 2);
    assert.equal(shapes.filter(m => m.tint === "teal" && m.points.length === 12).length, 9);
    assert.match(mark("blades").name, /Taln/);
    assert.match(mark("statues").name, /Shalash/);
    assert.match(mark("statue").text, /Talenelat’Elin/);
    assert.ok(event("kalak").t < event("seven").t && event("seven").t < event("taln").t);
    assert.ok(event("floor").t < event("image").t);
    assert.ok(map.passages.find(p => p.to === "Roofless hall").break);
  });
  test("a remembered vote, a proposed room and a documented shared day", () => {
    assert.ok(event("report").t < event("vote").t && event("vote").t < event("tears").t);
    assert.ok(event("vote").readingOrder > event("tears").readingOrder);
    assert.deepEqual(map.books[3].routes[0].stops, ["Hallway turn", "Navani’s study"]);
    assert.equal(event("hunt").t, event("recovery").t);
    const pair = time.geography.links.find(l => l.from === "hunt");
    assert.deepEqual(pair.refs.map(i => time.geography.sources[i]), ["https://www.brandonsanderson.com/blogs/blog/oathbringers-timeline"]);
  });
  test("one hand takes the sphere while the plea goes elsewhere", () => {
    const destinations = spec.filter(m => m.from === "sphere").map(m => [m.to, m.line]);
    assert.deepEqual(destinations, [["hand", "solid"], ["refusal", "dotted"]]);
    assert.equal(event("appeal").t, event("hand").t);
    const last = map.books[4].routes[0].visits.at(-1);
    assert.equal(last.links[0].hash, "#stormlight-timeline?event=appeal");
    assert.match(last.note, /Stormfather refuses/);
    assert.equal(kin.geography.nodes.length, 6);
    assert.deepEqual(kin.geography.unions[0].children, ["jasnah", "elhokar"]);
    assert.deepEqual(kin.geography.edges.map(e => [e.from, e.to, e.kind]), [["dalinar", "gavilar", "kin"]]);
  });
});
describe("Edgedancer", () => {
  const [map, time] = companion("stormlight", "stormlight-edgedancer", "stormlight-edgedancer-timeline");
  const event = visitsToTime(map, time);
  test("the hill above Yeddaw and the mound inside its trenches", () => {
    const { land, places, geography, passages } = map;
    assert.equal(land.coast.length, 0);
    assert.equal(land.hills.length, 2);
    const crosses = ([x, y]) => line => line.some(([u, v]) => u === x && v === y);
    const hill = land.hills.find(crosses(places.settlements.Hilltop));
    const mound = land.hills.find(crosses(places.titles.Yeddaw));
    assert.ok(hill && mound && hill !== mound);
    assert.ok(geography.structures.length >= 120);
    const outward = passages.find(p => p.from === "Yeddaw gate" && p.to === "Orphanage");
    const homeward = passages.find(p => p.from === "Orphanage" && p.to === "Yeddaw gate");
    assert.deepEqual(homeward.via, outward.via.toReversed());
    for (const side of ["Alley", "Roof"]) {
      assert.ok(passages.find(p => p.from === "Orphanage" && p.to === side)?.break);
      assert.ok(passages.find(p => p.from === side && p.to === "Orphanage")?.break);
    }
  });
  test("a single orphanage and two healers", () => {
    const { visits } = map.books[0].routes[0];
    assert.deepEqual(visits.filter(v => v.place === "Orphanage").map(v => v.id), ["lift/children", "lift/chase", "lift/heal"]);
    assert.equal(visits.find(v => v.id === "lift/roof").links[0].hash, "#stormlight-edgedancer-timeline?event=roof");
    assert.ok(event("mik").t < event("alley").t && event("alley").t < event("refugees").t);
    assert.equal(event("mik").track, "stump");
    assert.equal(event("refugees").track, "lift");
    assert.equal(visits.at(-1).place, "Yeddaw gate");
  });
});
describe("Dawnshard", () => {
  const [map, time] = companion("stormlight", "stormlight-dawnshard", "stormlight-dawnshard-timeline");
  const event = visitsToTime(map, time);
  test("one swim, followed by transfer, bargain and a possible retelling", () => {
    const route = map.books[0].routes[0];
    assert.deepEqual(route.stops, ["Wandersail", "Submerged tunnel", "Cavern", "Mural chamber", "Wandersail"]);
    assert.ok(map.passages.at(-1).break);
    assert.equal(route.visits[3].links[0].hash, "#stormlight-dawnshard-timeline?event=trade");
    const ranks = ["ship", "tunnel", "room", "transfer", "trade", "terms", "story", "depart"].map(id => event(id).t);
    assert.deepEqual(ranks, ranks.toSorted((a, b) => a - b));
    assert.match(event("trade").locator, /PT168/);
    assert.match(event("story").locator, /PT187/);
    assert.equal(time.geography.links.find(l => l.from === "story").to, "tunnel");
  });
});
