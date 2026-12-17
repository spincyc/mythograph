const assert = require("node:assert/strict");
const { test } = require("node:test");
const { contains } = require("../atlas/render/base");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, time, kin, voices] = require("./companion")(
  "fionavar", "fionavar", "fionavar-timeline", "fionavar-kin", "fionavar-voices",
);
const byId = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const marks = byId(voices.geography.spec);
const events = byId(time.geography.events);

test("The vow reaches both animals, but only the wolf looks up", () => {
  const dog = map.books[0].routes.find(r => r.name === "Grey dog");
  assert.deepEqual(dog.stops, ["The glade", "Summer Tree"]);
  assert.equal(dog.visits[0].id, "dog/duel");
  assert.equal(dog.visits[0].links[0].hash, "#fionavar-voices?item=heard");
  assert.match(marks.heard.note, /Too weak to lift its head/);
  assert.equal(marks["vow-heard"].line, "dashed");
  assert.equal(marks["vow-glance"].to, "glance");
  assert.equal(events.heard.t, events.cry.t);
  assert.ok(events.look.order < events.heard.order && events.look.t > events.heard.t);
});

test("Kevin turns before the warning, revealed after Dave blacks out", () => {
  assert.ok(events.turn.t < events.warning.t && events.turn.order > events.blackout.order);
  assert.equal(events.dive.t, events.slip.t);
  assert.equal(marks["turn-collision"].to, marks["dive-collision"].to);
  assert.match(marks.turn.note, /Diarmuid/);
  assert.match(marks.collision.note, /injured arm slips/);
  const gap = map.passages.find(p => p.from === "First attack");
  assert.match(gap.break, /bearings/);
  assert.equal(gap.via, undefined);
});

test("The Latham stays in the hunt and the coastal slopes frame the bay at Anor Lisen", () => {
  const { coast, rivers, hills } = map.land;
  const [wood] = map.places.regions.Latham;
  const [shore] = map.places.regions["Anor Lisen"];
  const [, water] = map.places.settlements["Still water"];
  assert.equal(rivers.length, 6);
  assert.ok(rivers.slice(1).flat().every(([x]) => x < map.geography.panels.x[0]));
  assert.ok(rivers[0].every(([x]) => x > wood && x < shore));
  assert.ok(hills.flat().every(([x, y]) => x > shore && contains(coast[2], x, y)));
  assert.ok(hills.some(line => line.every(([, y]) => y < water)));
  assert.ok(hills.some(line => line.every(([, y]) => y > water)));
});

test("The wreck belongs to both tellings, Liranan’s reply to Paul alone", () => {
  assert.ok(events.sight.order > events.swim.order && events.sight.t < events.impact.t);
  assert.equal(events.crash.t, events.impact.t);
  assert.match(events.crash.note, /cannot name the source/);
  assert.equal(marks["gift-impact"].to, "impact");
  assert.ok(!marks["gift-rocks"]);
  assert.deepEqual(map.books[2].routes.map(r => r.stops), [
    ["Prydwen", "Southern rocks"], ["Still water", "The beach"],
    ["Ysanne’s lake", "Tower strand", "Sacred grove", "Starkadh"],
    ["Khath Meigol", "Ysanne’s lake", "The beach", "Seithr’s Hall", "Calor Diman",
      "Andarien", "Ysanne’s lake"],
    ["Celidon", "Gwynir scouts", "Andarien", "Third tribe", "Cave of the Sleepers"],
    ["Taerlindel", "Tower strand", "The beach", "Andarien"],
    ["Tower strand", "Cliffs of Rhudh", "Sennett Strand", "Celyn mouth"],
  ]);
});

test("Kinship, addressing Paul and Darien’s understanding of Finn stay distinct", () => {
  const { edges, unions } = kin.geography;
  assert.deepEqual(edges.filter(e => e.kind === "parent" && e.to === "darien").map(e => e.from),
    ["jennifer", "rakoth"]);
  assert.deepEqual(unions.map(u => u.partners), [
    ["vae", "shahar"], ["ivor", "leith"], ["liane", "torc"], ["ama", "lisen"],
  ]);
  assert.deepEqual(unions[0].children, ["finn"]);
  assert.deepEqual(unions[1].children, ["levon", "tabor", "liane"]);
  assert.equal(edges.find(e => e.to === "darien" && e.kind === "foster").from, "vae");
  assert.equal(edges.find(e => e.to === "aileron").kind, "kin");
  assert.equal(edges.find(e => e.to === "paul").kind, "bond");
  assert.equal(edges.find(e => e.to === "finn").kind, "bond");
});

test("The crossings and third night recur before the two later volumes run to their endings", () => {
  assert.equal(events.crossing.t, events.dave.t);
  assert.equal(events.rain.t, events.forest.t);
  assert.ok(events.release.order < events["snow-game"].order);
  assert.ok(events.spring.order < events.departure.order);
  assert.deepEqual(time.books.map(b => b.routes.at(-1).stops.at(-1)),
    [events.return.name, events.departure.name, events.friday.name]);
  for (const book of map.books) for (const route of book.routes) {
    for (let i = 1; i < route.stops.length; i++) {
      const from = route.stops[i - 1], to = route.stops[i];
      assert.ok(map.passages.some(p => (p.from === from && p.to === to)
        || (!p.directed && p.from === to && p.to === from)), route.name);
    }
  }
});

test("All visits lead into the same volume, and every replay cites its chapter", () => {
  for (const book of map.books) for (const route of book.routes) for (const visit of route.visits) {
    assert.ok(visit.locator && visit.refs.length);
    for (const { hash } of visit.links) {
      const item = marks[hash.split("?item=")[1]];
      assert.deepEqual(item.books, [book.title]);
      assert.equal(voices.geography.sources[item.refs[0]], book.sources[visit.refs[0]]);
    }
  }
  const replays = new Set(time.books.flatMap(book => book.routes[0].stops));
  assert.equal(replays.size, 28);
  let replayCount = 0;
  for (const event of [...time.geography.events, ...time.geography.links]) {
    const book = time.books.find(b => b.title === event.books[0]);
    assert.ok(event.refs.length && event.refs.every(i => book.sources.includes(time.geography.sources[i])),
      event.locator);
    if (replays.has(event.name) ||
        (event.from && replays.has(events[event.from].name) && replays.has(events[event.to].name))) {
      assert.match(event.locator, /Chapter (8|11|6)/);
      assert.equal(time.geography.sources[event.refs[0]], book.sources[0]);
      replayCount++;
    } else {
      assert.match(event.locator, /PT\d+/);
    }
  }
  assert.equal(replayCount, 31);
  for (const view of [map, time, kin, voices]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
