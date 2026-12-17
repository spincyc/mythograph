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
  // A gap is deliberate at each change of scale or reported jump.
  assert.deepEqual(aix.passages.filter(p => p.break && !p.via).map(p => [p.from, p.to]), [
    ["The villa", "Aix cathedral"], ["Aix cathedral", "Market square"],
    ["Aix cathedral", "Baptistery"], ["Town hall", "Café table"], ["Round tower", "The villa"],
    ["The villa", "Ring road"], ["Ring road", "South road"], ["Market square", "Vauvenargues road"],
    ["Vauvenargues road", "The villa"], ["The villa", "Forest path"], ["Boar field", "Stadium"],
    ["Stadium", "Outer wall"], ["Van", "Ring road"], ["Ring road", "The villa"], ["The villa", "Van"],
    ["Ring road", "Villa road"], ["The villa", "Nîmes"], ["Béziers", "The villa"], ["Les Baux", "Market"],
    ["Main street", "Cours Mirabeau"], ["Cours Mirabeau", "Alyscamps"], ["The villa", "Barrier"],
    ["Aix cathedral", "Café door"], ["Café door", "Cours Mirabeau"], ["Cours Mirabeau", "Cloister"],
    ["Carving", "The villa"], ["Villa road", "Trailhead"],
  ]);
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

test("The three scales lead to the ending without assigning the child a father", () => {
  assert.ok(marks.some(m => m.mark === "key"));
  assert.equal(marks.filter(m => m.mark === "band").length, 4);
  assert.match(item("cave").locator, /Chapter 19/);
  assert.deepEqual(family.geography.unions.map(u => u.partners), [["dave", "kim"], ["meghan", "father"]]);
  const parents = family.geography.edges.filter(e => e.to === "child" && e.kind === "parent");
  assert.deepEqual(parents.map(e => e.from), ["ysabel"]);
  assert.ok(family.geography.edges.some(e => e.kind === "possession" && e.to === "melanie"));
  assert.match(event("cup").note, /water.*wine/);
  assert.ok(event("child").t < event("back").t && event("back").t < event("hands").t);
  assert.deepEqual(time.books[0].routes[0].stops, time.geography.events.map(e => e.name));
});

test("The illustrated routes and the chronicle cover all nineteen chapters", () => {
  const visits = aix.books[0].routes.flatMap(r => r.visits);
  for (const rows of [visits, time.geography.events]) {
    const chapters = rows.map(row => Number(/chapter (\d+)/i.exec(row.locator)?.[1])).filter(Boolean);
    assert.deepEqual([...new Set(chapters)].sort((a, b) => a - b), Array.from({length: 19}, (_, i) => i + 1));
  }
  for (const v of visits) {
    assert.ok(v.note && v.locator && v.refs.length, v.id);
    for (const link of v.links) assert.ok(event(link.hash.split("?event=")[1]), v.id);
  }
  for (const w of [clocks, aix, time, family]) {
    const printed = w.geography.sources.filter(s => !s.startsWith("https://"));
    assert.equal(printed.length, 8);
    for (const source of printed) assert.match(source, /Ibragimova.*chapter.*checked against an unofficial Russian transcription/);
  }
});

test("The four Ysabel plates fit the library", () => {
  for (const w of [clocks, aix, time, family]) {
    assert.deepEqual(w.books.map(b => b.title), ["Ysabel"]);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  }
});
