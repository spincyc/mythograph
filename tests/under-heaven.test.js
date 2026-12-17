const assert = require("node:assert/strict");
const { test } = require("node:test");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const [lake, time, kin, letter] = require("./companion")("under-heaven",
  "under-heaven", "under-heaven-timeline", "under-heaven-kin", "under-heaven-letter");
const routes = lake.books[0].routes;
const index = records => Object.fromEntries(records.filter(r => r.id).map(r => [r.id, r]));
const visits = index(routes.flatMap(r => r.visits));
const events = index(time.geography.events);
const marks = index(letter.geography.spec);

test("Under Heaven · the forts alternate, the two repairs stay", () => {
  const [south, east, friends, ice, boat] = routes;
  assert.deepEqual([south.time, east.time], ["Full moon", "Morning after new moon"]);
  assert.deepEqual(south.stops, ["Taguran fort", "Lakeshore", "Tai’s cabin"]);
  assert.deepEqual(east.stops, ["Iron Gate", "Ravine", "Tai’s cabin"]);
  assert.match(visits["tagur/chimney"].note, /stone chimney/);
  assert.match(visits["kitai/planks"].note, /Kitan soldiers have laid the flooring/);
  assert.deepEqual(friends.stops, east.stops);
  assert.notEqual(friends.time, east.time);
  assert.deepEqual([ice.stops.at(-1), boat.stops.at(-1)], ["Island", "Open water"]);
  assert.match(visits["boat/offering"].note, /weather permits/);
});

test("Under Heaven · the passes open onto the lake from the east and south", () => {
  const { ridges, rivers } = lake.land;
  const { Ravine: [east, floor], "Iron Gate": [gate], "Taguran fort": [south, fort],
    Lakeshore: [, shore], "Tai’s cabin": [cabin, home] } = lake.places.settlements;
  const spans = (line, left, right) => line.some(([x]) => x < left) && line.some(([x]) => x > right);
  assert.ok(ridges.some(line => spans(line, cabin, cabin) && line.every(([, y]) => y < home)));
  // The eastern track lies between cliffs. The Wai River belongs to the distant estate.
  assert.equal(rivers.length, 0);
  for (const side of [-1, 1]) {
    assert.ok(ridges.some(line => spans(line, east, gate) && line.every(([, y]) => (y - floor) * side > 0)));
    assert.ok(ridges.some(line => line.every(([x, y]) => (x - south) * side > 0 && y > shore) &&
      line.some(([, y]) => y < fort) && line.some(([, y]) => y > fort)));
  }
  const { via } = lake.passages.find(p => p.from === "Taguran fort");
  assert.ok(via.slice(1, -1).some(([x], i) => x < via[i][0] && x < via[i + 2][0]), "southern switchback");
  assert.match(visits["tagur/shore"].note, /looks north/);
});

test("Under Heaven · the riders appear before Yan recalls his journey", () => {
  assert.ok(events.strangers.t < events.news.t && events.news.t < events.estate.t);
  assert.ok(events.estate.t < events.gate.t && events.gate.t < events.meadow.t);
  assert.equal(events.advice.date, "Three nights advised");
  assert.equal(events.meadow.date, "Third afternoon");
  assert.match(events.greeting.note, /Iron Gate and Jade Gate/);
  assert.equal(visits["yan/greeting"].links[0].hash, "#under-heaven-timeline?event=greeting");
  assert.deepEqual(time.books[0].routes[0].stops, time.geography.events.map(e => e.name));
});

test("Under Heaven · the princess belongs to two courts and sends a grant", () => {
  const { edges, unions, nodes } = kin.geography;
  assert.deepEqual(edges.filter(e => e.from === "gao" && e.kind === "parent").map(e => e.to), ["liu", "tai", "chao", "mei"]);
  assert.match(index(nodes).mei.note, /no birth order/);
  assert.ok(edges.some(e => e.from === "taizu" && e.to === "cheng" && e.kind === "parent"));
  assert.deepEqual(unions[0].partners, ["cheng", "lion"]);
  assert.ok(edges.some(e => e.from === "cheng" && e.to === "tai" && e.kind === "bond"));
  assert.equal(visits["tagur/chimney"].links[0].hash, "#under-heaven-letter?item=letter");
  assert.equal(marks.count.path.match(/M/g).length, 250);
  assert.match(marks.letter.note, /Tai holds the letter/);
  assert.match(marks.horse.note, /already owns/);
  assert.match(marks.terms.note, /in person.*date of collection remains open/);
  assert.match(letter.geography.sources[marks.terms.refs[0]], /penguinrandomhouse/);
});

test("Under Heaven · each scene opens a cited reading within the plate limit", () => {
  const reader = loadReader();
  for (const visit of Object.values(visits)) {
    assert.ok(visit.note && visit.locator && visit.refs.length);
    for (const { hash } of visit.links) {
      const { worldId, params } = reader.parseHashRoute(hash);
      const target = [time, letter].find(w => w.id === worldId);
      checkRoute(reader, target, hash, params.event ?? params.item);
    }
  }
  checkRoute(reader, kin, "#under-heaven-kin?node=cheng", "cheng");
  for (const w of [lake, time, kin, letter]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
    const g = w.geography;
    for (const entry of [...g.events || [], ...g.links || [], ...g.nodes || [], ...g.vignettes || [],
      ...(g.spec || []).filter(m => m.id)]) {
      assert.ok(entry.note && entry.locator && entry.refs.length, entry.name);
      for (const ref of entry.refs) assert.match(g.sources[ref], /^https:\/\//);
      if (["timeline", "diagram"].includes(g.chart)) assert.deepEqual(entry.books, ["Under Heaven"]);
    }
  }
});
