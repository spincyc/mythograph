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

test("The only drawn journey is the freight train, and each return has its own address", () => {
  assert.deepEqual(map.passages.filter(p => !p.break).map(p => [p.from, p.to]), [["Chicago", "Washington"]]);
  assert.match(map.passages.find(p => p.from === "Sausalito").break, /eleven weeks/);
  const reader = loadReader();
  for (const route of [dawn, dispatches]) {
    for (const [i, v] of route.visits.entries()) {
      assert.equal(reader.findVisit(map, v.id).index, i);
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
