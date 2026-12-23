const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");

const [land, sheen, time] = require("./companion")(
  "war-worlds", "war-worlds", "war-worlds-sheen", "war-worlds-timeline",
);
const { events, links, spans } = time.geography;
const landVisits = land.books[0].routes.flatMap(r => r.visits);
const sheenVisits = sheen.books[0].routes.flatMap(r => r.visits);
const event = id => events.find(e => e.id === id);

test("Wells splits Sunday across Surrey and London, and Thunder Child fights off Foulness", () => {
  const london = event("ev-london-sunday");
  const halliford = event("ev-halliford-smoke");
  const thunder = event("ev-thunder-child");
  const sheenHit = event("ev-cyl5-sheen");
  assert.ok(london && halliford && thunder && sheenHit);
  assert.equal(london.track, "brother-exodus");
  assert.equal(halliford.track, "martian-advance");
  // Book I reaches Wednesday off Foulness before Book II jumps back to Sunday/Monday at Sheen.
  assert.ok(halliford.t < sheenHit.t && sheenHit.t < thunder.t);
  assert.match(thunder.note, /Foulness.*Ostend/);
  assert.doesNotMatch(thunder.note, /River Crouch/i);
  assert.ok(links.some(l => l.from === "ev-cyl5-sheen" || l.to === "ev-cyl5-sheen"));
  // Brother sails toward Ostend off the eastern map margin (estimated sea-lane terminus, never a fabricated coastline).
  assert.ok("Ostend" in land.places.estimates && !("Ostend" in land.places.settlements));
  assert.ok(land.books[0].routes.some(r => r.name === "Narrator’s Brother" && r.stops.includes("Blackwater Estuary")));
  const reader = loadReader();
  checkRoute(reader, time, "#war-worlds-timeline?event=ev-thunder-child", "ev-thunder-child");
  checkRoute(reader, time, "#war-worlds-timeline?event=ev-cyl5-sheen", "ev-cyl5-sheen");
});

test("The Sheen elevation cutaway grounds fifteen days inside the ruined house and crater", () => {
  assert.equal(sheen.geography.chart, "elevation");
  assert.equal(sheen.books[0].title, "The War of the Worlds");
  assert.ok(sheen.books[0].routes.length >= 3);
  assert.ok(sheenVisits.length >= 25);
  const placeNames = Object.keys(sheen.places.settlements);
  assert.ok(placeNames.some(p => /Crater|Pit/i.test(p)));
  assert.ok(placeNames.some(p => /Coal Cellar/i.test(p)));
  assert.ok(placeNames.some(p => /Scullery/i.test(p)));
  assert.ok(placeNames.some(p => /Peep-Hole/i.test(p)));
  // Sheen imprisonment span runs 15 days across Days 5–19.
  assert.ok(spans.some(s => s.t1 - s.t0 >= 13.8 && /Sheen|fifteen/i.test(s.label + " " + (s.note || ""))));
  assert.match(event("ev-sheen-escape").date, /Day 15/);
});

test("Carver’s bacteria hypothesis stays unproved and Lessing’s Venus leaves reprieve open", () => {
  const hill = event("ev-primrose-hill");
  const epilogue = event("ev-epilogue");
  assert.ok(hill && epilogue);
  assert.equal(events.at(-1).id, "ev-epilogue");
  assert.match(hill.note, /Primrose Hill.*dead Martians/i);
  assert.match(epilogue.note, /Carver.*germ|probable/i);
  assert.match(epilogue.note, /Venus/i);
});

test("All three sheets cover 28/28 units, cite Track B primary sources, fit plate budgets, and stay pure renderers", () => {
  const { loadSourceGroup, unitCoverage } = require("../tools/kit/source");
  const covered = unitCoverage(loadSourceGroup("war-worlds")).flatMap((volume) => volume.units).filter((unit) => unit.cited_in.length);
  assert.equal(covered.length, 28);
  for (const e of events) assert.deepEqual(e.books, ["The War of the Worlds"]);
  for (const w of [land, sheen, time]) {
    assert.equal(w.title, "The War of the Worlds");
    assert.equal(w.companion, "war-worlds");
    assert.ok(w.geography.sources.length >= 1);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), `${w.id} exceeds plate budget`);
  }
  // Zero-anchoring: pure generators never read legacy data/war-worlds* outputs.
  const genDir = path.join(__dirname, "../tools/generators/war-worlds");
  for (const fn of fs.readdirSync(genDir).filter(f => f.endsWith(".js"))) {
    const src = fs.readFileSync(path.join(genDir, fn), "utf8");
    assert.doesNotMatch(src, /data\/war-worlds|companions-v3/, `${fn} must not read legacy data`);
  }
});
