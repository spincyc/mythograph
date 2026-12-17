const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { fitProjection } = require("../tools/fit-projection");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, timeline, names] = require("./companion")(
  "bomb-light", "bomb-light", "bomb-light-timeline", "bomb-light-names",
);
const event = id => timeline.geography.events.find(e => e.id === id);
const mark = id => names.geography.spec.find(m => m.id === id);
const [dawn, dispatches] = map.books.map(b => b.routes[0]);

test("Bob remembers a sound, and the explanation for the newspaper comes later", () => {
  assert.equal(dawn.stops[0], "Sausalito");
  assert.deepEqual([mark("sound").from, mark("sound").to], ["aurora", "avrora"]);
  assert.equal(mark("earlier").from, "father");
  assert.match(mark("avrora").note, /sound of the v/);
  assert.deepEqual(mark("paper").refs, [0]);
  assert.ok(!mark("escape").refs.includes(0));
  assert.ok(event("escape").t < event("diner").t);
  assert.ok(event("escape").order > event("diner").order);
  assert.ok(!timeline.geography.events.some(e => e.kind === "death"));
  checkRoute(loadReader(), names, "#bomb-light-names?item=avrora", "avrora");
});

test("Owen needs an explanation before he expects his readers to get the byline", () => {
  assert.deepEqual(["lesson", "proposal", "expected"].map(id => [mark(id).from, mark(id).to]), [
    ["experts", "owen"], ["owen", "neutron"], ["neutron", "readers"],
  ]);
  assert.equal(mark("proposal").line, "dotted");
  assert.equal(mark("neutron").title, "Neutron");
  assert.match(mark("neutron").text, /proposed/);
  assert.match(names.geography.sources[mark("neutron").refs[0]], /overdrive/);
  assert.match(names.geography.sources[mark("fleming").refs[0]], /peter-fleming/);
  assert.ok(!dispatches.stops.includes("Rio"));
  assert.match(mark("marriage").note, /no wedding date/);
  checkRoute(loadReader(), names, "#bomb-light-names?item=neutron", "neutron");
});

test("The second prologue jumps past polo, then Part One turns back six years", () => {
  assert.equal(timeline.geography.warp.mode, "narrative");
  assert.deepEqual(dispatches.stops.slice(0, 2), ["Oslo", "Moscow"]);
  assert.equal(event("oslo").date, "5 March 1940");
  assert.ok(event("katya").order < event("oslo").order && event("oslo").order < event("posting").order);
  assert.ok(event("posting").t < event("oslo").t);
  assert.equal(event("pact").t, event("katya").t);
  assert.equal(timeline.geography.links.find(l => l.from === "oslo").kind, "retrograde");
  for (const item of [...timeline.geography.events, ...timeline.geography.links]) {
    assert.ok(item.locator && item.refs.length && item.books.length);
  }
  checkRoute(loadReader(), timeline, "#bomb-light-timeline?event=oslo", "oslo");
});

test("The two voyages have different companions and the Pacific stays open at both edges", () => {
  const [, pacific] = map.books[0].routes;
  assert.deepEqual(pacific.stops, ["Petrograd", "Vladivostok", "Seattle", "Eastern Montana", "Sausalito", "Vladivostok", "Magnitogorsk"]);
  assert.match(pacific.visits[1].note, /father/);
  assert.match(pacific.visits[5].locator, /Chapter 17/);
  assert.ok(!map.books[0].routes.some(r => r.stops.includes("Yokohama")));
  for (const [from, to] of [["Vladivostok", "Seattle"], ["Sausalito", "Vladivostok"], ["Front gate", "Inlet"]]) {
    assert.ok(map.passages.find(p => p.from === from && p.to === to)?.break);
  }
  assert.ok(event("port").order > event("scaffold").order && event("port").t < event("scaffold").t);
});

test("The same balloon goes up twice and the first book ends with a proposal about letters", () => {
  for (const name of ["Avrora", "Dawn Glendive", "Svetlana", "Katya"]) assert.ok(dawn.aliases.includes(name));
  assert.equal(event("proton").t, event("ascent").t);
  assert.ok(event("tea").order < event("ascent").order && event("tea").t > event("ascent").t);
  assert.ok(event("katya").order < event("letters").order && event("letters").order < event("island").order);
  assert.match(event("letters").locator, /chapter 21/);
  assert.deepEqual(dispatches.stops.slice(-3), ["Paris", "Oslo", "Norway"]);
  assert.equal(event("oslo").t, event("allier").t);
  assert.ok(event("oslo").order < event("allier").order);
  assert.ok(event("occupation").t > event("oslo").t);
  assert.deepEqual(map.books[0].routes.find(r => r.name.includes("Gronsky")).stops,
    ["Moscow", "Bryansk", "Kyiv", "Odesa", "Zagreb", "Chicago"]);
});

test("Only the two rail journeys and the flight join surveyed pins, and every return has an address", () => {
  const legs = map.passages.filter(p => !p.break);
  const sceneTop = Math.min(...map.geography.structures[0].points.map(([, y]) => y));
  const survey = legs.filter(p => map.places.settlements[p.from][1] < sceneTop);
  assert.deepEqual(survey.map(p => [p.from, p.to, p.mode]), [
    ["Chicago", "Fort Wayne", "land"], ["Fort Wayne", "Washington", "land"],
    ["Magnitogorsk", "Kazan", "air"], ["Kazan", "Moscow", "air"], ["Moscow", "Bryansk", "land"],
  ]);
  for (const p of legs) {
    assert.ok(p.directed && p.via.length);
    assert.equal(map.places.settlements[p.from][1] < sceneTop, map.places.settlements[p.to][1] < sceneTop);
  }
  assert.match(map.passages.find(p => p.from === "Sausalito").break, /eleven weeks/);
  const reader = loadReader();
  for (const w of [timeline, map]) for (const book of w.books) for (const route of book.routes) {
    assert.deepEqual(route.visits.map(v => v.place), route.stops);
    for (const [i, v] of route.visits.entries()) {
      assert.ok(v.locator && v.note && v.refs.length && v.refs.every(j => book.sources[j]));
      assert.equal(reader.findVisit(w, v.id).index, i);
      if (w === timeline) continue;
      assert.ok(!i || map.passages.some(p => p.directed && p.from === route.stops[i - 1] && p.to === v.place));
      for (const link of v.links) {
        const { worldId, params } = reader.parseHashRoute(link.hash);
        checkRoute(reader, worldId === timeline.id ? timeline : names, link.hash, params.item || params.event);
      }
    }
  }
  for (const w of [map, timeline, names]) {
    assert.deepEqual(w.books.map(b => b.title), ["Polostan", "D: Heavy Water"]);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  }
});

test("The Ural and Lake Michigan line up with the city pins and stay clear of the illustrations", () => {
  const data = require("../data/volume-locations.json");
  const locations = { ...data.polostan, ...data["d-heavy-water"], Oslo: [10.74609, 59.91273] };
  const controls = Object.entries(locations).map(([id, [lon, lat]]) =>
    ({ id, lon, lat, at: map.places.settlements[id === "Leningrad" ? "Petrograd" : id].slice(0, 2) }));
  const fit = fitProjection({ kind: "equirectangular", controls });
  assert.ok(fit.maxResidual < .1);
  assert.deepEqual(fit.inversions, []);

  const { coast, lakes, rivers, ridges, hills } = map.land;
  const { Chicago, Magnitogorsk } = map.places.settlements;
  const near = ([x, y], radius) => points => points.some(([a, b]) => Math.hypot(a - x, b - y) < radius);
  assert.ok(lakes.some(near(Chicago, 2)));
  const ural = rivers.find(near(Magnitogorsk, 1));
  assert.ok(ural && lakes.some(near(ural.at(-1), 4)), "The Ural reaches the Caspian");
  assert.ok(ridges.some(near(Magnitogorsk, 15)));
  const [paper] = map.geography.structures;
  const sceneTop = Math.min(...paper.points.map(([, y]) => y));
  for (const layer of [coast, lakes, rivers, ridges, hills]) {
    assert.ok(layer.every(points => points.every(([, y]) => y <= sceneTop)));
  }
});
