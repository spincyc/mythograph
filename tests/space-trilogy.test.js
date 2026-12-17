const { test } = require("node:test");
const assert = require("node:assert/strict");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { lintCanon } = require("../tools/lint-canon");
const [sky, time, signs] = require("./companion")(
  "space-trilogy", "space-trilogy", "space-trilogy-timeline", "space-trilogy-signs");
const byId = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const scenes = byId(sky.books.flatMap(b => b.routes.flatMap(r => r.visits)));
const events = byId(time.geography.events);
const marks = byId(signs.geography.spec);

test("Ransom finds Mars where the fourth orbit meets the landscape", () => {
  const { core, orbits, bodies } = sky.geography;
  const mars = bodies.find(b => b.name === "Malacandra");
  assert.equal(orbits.length, 4);
  assert.deepEqual([mars.at[0], mars.at[1] - mars.r], [core[0], core[1] + orbits[3].ry]);
  assert.equal(scenes["carving/rings"].place, "Meldilorn");
  assert.equal(scenes["carving/rings"].links[0].hash, "#space-trilogy-signs?item=rings");
  assert.ok(events.sunrise.order < events["fourth-ring"].order);
  assert.match(marks.rings.note, /no little planet/);
  assert.match(marks.furrow.note, /myth.*or a record/);
  assert.ok(!sky.books[0].routes[0].stops.some(s => /mine/i.test(s)));
  assert.match(sky.passages.find(p => p.from === "Meldilorn").break, /following day/);
});

test("Tinidril can visit the rock, and the offer remains a proposal", () => {
  assert.match(marks.visit.note, /land and walk.*sleep and waking/);
  assert.equal(marks.house.line, "dashed");
  assert.equal(marks.keeping.onFocus, "mirror");
  assert.equal(marks.keeping.to, "tomorrow");
  assert.equal(scenes["waves/rock"].links[0].hash, "#space-trilogy-signs?item=mirror");
  assert.match(sky.passages.find(p => p.to === "Caverns").break, /loses consciousness/);
  assert.ok(events.walk.order < events.offer.order && events.offer.order < events.tomorrow.order);
});

test("The return precedes the injury in reading order alone", () => {
  assert.equal(scenes["waves/case"].links[0].hash, "#space-trilogy-timeline?event=return");
  assert.ok(events.return.order < events.ocean.order && events.ocean.order < events.teeth.order);
  assert.ok(events.teeth.t < events.circuit.t && events.circuit.t < events.return.t);
  assert.match(events.teeth.locator, /215–216/);
  assert.match(events.healing.note, /no sight/);
  assert.match(time.geography.chronology.uncertainty, /whole absence.*only the gathering/);
});

test("Jane’s route ends at the lodge and never enters the laboratory", () => {
  assert.deepEqual(sky.books[2].routes.find(r => r.name === "Jane Studdock").stops,
    ["Edgestow", "St. Anne’s", "Greenhouse", "Lodge"]);
  assert.equal(scenes["latch/dream"].links[0].hash, "#space-trilogy-signs?item=shoes");
  assert.equal(scenes["latch/sleeve"].links[0].hash, "#space-trilogy-signs?item=sleeve");
  assert.match(marks.shoes.note, /gait, his shoes and his voice/);
  assert.match(marks.latch.note, /reunion beyond the door/);
  assert.equal(time.geography.events.at(-1).id, "latch");
});

test("Every scene and comparison points into the appropriate novel", () => {
  const worlds = [sky, time, signs];
  assert.deepEqual(lintCanon({ worlds, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  const titles = ["Out of the Silent Planet", "Perelandra", "That Hideous Strength"];
  assert.deepEqual(sky.books.map(b => b.title), titles);
  for (const w of worlds) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  for (const row of [...Object.values(events), ...time.geography.links, ...Object.values(marks)]) {
    assert.ok(row.locator && row.note);
    assert.deepEqual(row.refs.map(i => titles[i]), row.books);
  }
  sky.books.forEach((book, i) => {
    assert.deepEqual(book.sources, [sky.geography.sources[i]]);
    for (const r of book.routes) {
      assert.deepEqual(r.stops, r.visits.map(v => v.place));
      for (const visit of r.visits) {
        assert.ok(visit.locator && visit.note);
        assert.deepEqual(visit.refs, [0]);
      }
      r.stops.slice(1).forEach((to, j) =>
        assert.ok(sky.passages.some(p => p.from === r.stops[j] && p.to === to)));
    }
  });
});
