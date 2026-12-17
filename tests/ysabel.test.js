const assert = require("node:assert/strict");
const {test} = require("node:test");
const {loadReader, checkRoute} = require("./reader-route");
const {plateLimit, renderThumbSVG} = require("../tools/build");
const [clocks, aix, time, family] = require("./companion")(
  "ysabel", "ysabel", "ysabel-aix", "ysabel-timeline", "ysabel-kin",
);
const marks = clocks.geography.spec;
const item = id => marks.find(m => m.id === id);
const event = id => time.geography.events.find(e => e.id === id);

test("Ned measures the same loss in two lives and races a three-day deadline", () => {
  const reader = loadReader();
  checkRoute(reader, clocks, "#ysabel?item=ned", "ned");
  assert.match(item("silence").locator, /287/);
  assert.equal(item("silence").path.match(/M/g).length, 25);
  assert.equal(item("deadline").path.match(/M/g).length, 3);
  assert.deepEqual(marks.filter(m => m.to === "ned").map(m => m.from), ["silence", "rivals", "deadline"]);
  assert.match(item("deadline-ned").note, /save Melanie/);
  for (const [id, title, location] of [
    ["twenty-five", "25 centuries", /two stories/],
    ["twenty-six", "26 centuries", /time/],
  ]) {
    checkRoute(reader, clocks, "#ysabel?item=" + id, id);
    const estimate = item(id);
    assert.equal(estimate.title, title);
    assert.match(estimate.locator, location);
    assert.match(clocks.geography.sources[estimate.refs[0]], /ysabelguide/);
    assert.equal(item(id + "-rivals").to, "rivals");
  }
});

test("Aix frames the westward view above a separate café cutaway", () => {
  const {panels, structures} = aix.geography;
  assert.deepEqual(aix.land.coast, []);
  assert.equal(panels.y.length, 1);
  const [cut] = panels.y;
  assert.ok(structures.length >= 120);
  for (const {points} of structures) {
    assert.ok(points.every(([, y]) => y < cut) || points.every(([, y]) => y > cut));
  }
  const {settlements, titles} = aix.places;
  const [tower, town] = settlements["Aix cathedral"], [villa, lawn] = settlements["The villa"];
  assert.ok(tower < villa && villa < titles.Cypresses[0] && titles.Cypresses[0] < titles["Oak woods"][0]);
  assert.ok(lawn < town && town < cut && cut < settlements["Café table"][1]);
  assert.ok(titles.Phelan[0] < titles["Le Monde"][0] && titles["Le Monde"][0] < titles.Ned[0]);
});

test("A view across Aix and a jump to chapter 5 leave no invented walk", () => {
  const [dawn, ned, man] = aix.books[0].routes;
  assert.deepEqual(dawn.stops, ["The villa", "Aix cathedral"]);
  assert.deepEqual(ned.stops, ["Aix cathedral", "Market square", "Café door", "Café table"]);
  assert.deepEqual(man.stops, ["Café table", "The street"]);
  assert.deepEqual(aix.passages.filter(p => p.break && !p.via).map(p => p.to), ["Aix cathedral", "Market square"]);
  const visit = ned.visits.find(v => v.id === "ned/return");
  assert.equal(visit.links[0].hash, "#ysabel-timeline?event=door");
  checkRoute(loadReader(), time, visit.links[0].hash, "door");
  assert.ok(event("door").t < event("square").t);
  const back = time.geography.links.find(l => l.from === "square");
  assert.equal(back.kind, "retrograde");
  assert.equal(back.to, "door");
  assert.match(event("warning").locator, /Chapter 5/);
  assert.match(event("call").locator, /Gobble/);
  assert.ok(event("warning").t < event("dogs").t && event("dogs").t < event("call").t);
  for (const e of [...time.geography.events, ...time.geography.links]) {
    assert.deepEqual(e.books, ["Ysabel"]);
    assert.ok(e.locator && e.refs.length);
  }
});

test("Gobble names one distant ancestor and neither rival", () => {
  const {edges, nodes} = family.geography;
  const from = kind => edges.filter(e => e.kind === kind && e.to === "ned").map(e => e.from);
  assert.deepEqual(from("parent"), ["meghan", "father"]);
  assert.deepEqual(from("ancestor"), ["ysabel"]);
  assert.deepEqual(from("kin"), ["dave", "kim"]);
  assert.match(nodes.find(n => n.id === "ysabel").locator, /Gobble/);
  assert.match(item("rivals-ned").note, /unnamed/);
  checkRoute(loadReader(), family, "#ysabel-kin?node=ysabel", "ysabel");
});

test("The four Ysabel plates fit the library", () => {
  for (const w of [clocks, aix, time, family]) {
    assert.deepEqual(w.books.map(b => b.title), ["Ysabel"]);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  }
});
