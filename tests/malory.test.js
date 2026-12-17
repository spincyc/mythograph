const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [books, shores, time, kin] = require("./companion")(
  "malory", "malory", "malory-shores", "malory-timeline", "malory-kin",
);

const index = rows => Object.fromEntries(rows.map(row => [row.id, row]));
const marks = index(books.geography.spec.filter(m => m.id));
const events = index(time.geography.events);
const visits = index(shores.books[0].routes.flatMap(route => route.visits));
const linksTo = (items, id) => items.filter(m => m.to === id).map(m => m.from);

test("Launcelot reports what he read and heard before the clerks record what he saw", () => {
  const items = Object.values(marks);
  assert.deepEqual(linksTo(items, "first"), ["letter", "son"]);
  assert.deepEqual(linksTo(items, "clerks"), ["seen", "bors"]);
  assert.deepEqual(linksTo(items, "salisbury"), ["clerks"]);
  assert.equal(marks["letter-first"].line, "dotted");
  assert.equal(marks["seen-clerks"].line, "solid");
  assert.match(marks.letter.note, /Percivale/);
  assert.match(marks.first.locator, /XVII\.17/);
  assert.match(marks.clerks.locator, /XVII\.23/);
  assert.equal(visits["father/home"].links[0].hash, "#malory?item=first");
  assert.equal(visits["bors/home"].links[0].hash, "#malory?item=clerks");
});

test("The second Carbonek group reaches Sarras and only Bors returns from there", () => {
  assert.deepEqual(events.sleep.actors, ["launcelot"]);
  assert.ok(events.sleep.t < events.home.t && events.home.t < events.castle.t);
  assert.deepEqual(events.castle.actors, ["galahad", "percivale", "bors"]);
  assert.deepEqual(events.sarras.actors, events.castle.actors);
  assert.deepEqual(events.home.actors, ["launcelot"]);
  assert.deepEqual(events.archive.actors, ["bors", "launcelot"]);
  assert.ok(events.burial.t < events.archive.t && events.archive.t < events.greeting.t);
  assert.deepEqual(linksTo(time.geography.links, "home"), ["read", "father"]);
  assert.deepEqual(linksTo(time.geography.links, "greeting"), ["salute"]);
  for (const scene of time.geography.sessions) {
    assert.deepEqual(scene.members, events[scene.eventId].actors);
    assert.equal((scene.t0 + scene.t1) / 2, events[scene.eventId].t);
  }
  const [father, three, bors, written] = shores.books[0].routes;
  assert.ok(!father.stops.includes("Sarras"));
  assert.equal(three.stops.at(-1), "Sarras");
  assert.deepEqual(bors.stops, ["Sarras", "Logris", "Camelot"]);
  assert.deepEqual(written.stops, ["Camelot", "Salisbury"]);
  assert.deepEqual(shores.passages.filter(p => p.break).map(p => [p.from, p.to]),
    [["Vagon", "Mortoise"], ["Vagon", "Carbonek"], ["Camelot", "Salisbury"]]);
  assert.ok(shores.passages.every(p => p.directed && (p.break ? !p.via && !p.mode : p.via && p.mode)));
  assert.equal(visits["father/castle"].links[0].hash, "#malory-timeline?event=sleep");
  assert.equal(visits["three/castle"].links[0].hash, "#malory-timeline?event=castle");
});

test("The mountain river reaches Mortoise by inference, apart from Camelot’s river", () => {
  const { rivers, ridges, coast } = shores.land;
  const { Mortoise, Camelot } = shores.places.settlements;
  const atLanding = ([x, y]) => x === Mortoise[0] && y === Mortoise[1];
  const river = rivers.find(points => atLanding(points.at(-1)));
  assert.ok(river && coast.some(bank => bank.some(atLanding)));
  assert.ok(rivers.some(other => other !== river && other.some(([x, y]) =>
    Math.hypot(x - Camelot[0], y - Camelot[1]) < 150)));
  const [x, y] = river[0];
  assert.ok(ridges.some(ridge => ridge.some(([u, v]) => Math.hypot(u - x, v - y) < 60)));
  assert.equal(shores.geography.allEstimated, true);
  assert.match(shores.books[0].limits, /XV\.6.*Mortoise.*inference/);
});

test("Bors carries greetings from both families", () => {
  const { edges, unions } = kin.geography;
  assert.deepEqual(unions, []);
  const byKind = kind => edges.filter(e => e.kind === kind);
  assert.deepEqual(linksTo(byKind("parent"), "galahad"), ["elaine", "launcelot"]);
  assert.deepEqual(linksTo(byKind("parent"), "sister"), ["pellinore"]);
  assert.deepEqual(linksTo(byKind("kin"), "bors"), ["launcelot"]);
  assert.deepEqual(linksTo(byKind("bond"), "bors"), ["galahad", "percivale"]);
  assert.ok(edges.every(e => e.note.includes("Volume II")));
});

test("All four views cite the same Gutenberg text and every visit link resolves", () => {
  for (const view of [books, shores, time, kin]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    assert.deepEqual(view.geography.sources, ["https://www.gutenberg.org/cache/epub/1252/pg1252.txt"]);
    assert.deepEqual(view.books[0].sources, view.geography.sources);
    assert.ok(view.books[0].limits);
  }
  for (const item of [...Object.values(marks), ...Object.values(visits), ...time.geography.events,
    ...time.geography.links, ...kin.geography.nodes, ...kin.geography.vignettes]) {
    assert.match(item.locator, /^Volume II · X[IVX]+\.\d+.* · L\d+–\d+/);
    assert.deepEqual(item.refs, [0]);
    assert.ok(item.note);
  }
  for (const item of [...time.geography.events, ...time.geography.links]) assert.deepEqual(item.books, [books.title]);
  for (const visit of Object.values(visits)) {
    for (const { hash } of visit.links || []) {
      const [sheet, kind, id] = hash.slice(1).split(/[?=]/);
      assert.equal(sheet, kind === "event" ? time.id : books.id);
      assert.ok((kind === "event" ? events : marks)[id]);
    }
  }
});
