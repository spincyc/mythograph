const test = require("node:test");
const assert = require("node:assert/strict");
const { legs } = require("../atlas/journeys");
const [shores, time, kin, voices] = require("./companion")("dandelion-dynasty", "dandelion-dynasty",
  "dandelion-dynasty-timeline", "dandelion-dynasty-kin", "dandelion-dynasty-voices");
const mark = id => voices.geography.spec.find(m => m.id === id);
const moment = id => time.geography.events.find(e => e.id === id);

test("the Zudi visit opens one printed refrain spanning the five gaps in six verses", () => {
  const verses = voices.geography.spec.filter(m => m.mark === "card" && /verse \d$/.test(m.locator));
  const gaps = voices.geography.spec.filter(m => m.id?.startsWith("gap-"));
  assert.deepEqual(verses.map(v => v.id), ["faca", "cocru", "amu", "gan", "haan", "rima"]);
  assert.match(verses[1].text, /Kana and Rapa/);
  assert.equal(gaps.length, 5);
  gaps.forEach(({ at, label }, i) => {
    assert.equal(label, "Xana");
    assert.ok(verses[i].box[1] + verses[i].box[3] < at[1] && at[1] < verses[i + 1].box[1]);
  });
  const visit = shores.books[0].routes[0].visits[0];
  assert.equal(visit.links[0].hash, "#dandelion-dynasty-voices?item=xana");
  assert.match(mark("xana").text, /Printed once after Rima/);
});

test("Pan and Ginpen remain separate scenes, and Zomi objects before Atharo’s test", () => {
  const route = shores.books[1].routes[0];
  assert.deepEqual(route.stops, ["Dasu", "Pan", "Ginpen"]);
  assert.equal(legs(shores, route).length, 1);
  assert.match(shores.passages.find(p => p.from === "Pan" && p.to === "Ginpen").break, /excerpt/);
  assert.ok(moment("analogy").t < moment("short-flights").t);
  assert.ok(moment("short-flights").t < moment("float").t);
  assert.match(time.geography.sources[moment("float").refs[0]], /garinafins-excerpt/);
  assert.equal(mark("object-float").to, "float");
});

test("the chapter guide follows the children on the flats and gives the diners two shows", () => {
  assert.equal(moment("kiri").date, moment("flats").date);
  assert.match(moment("flats").note, /escaped children/);
  assert.ok(moment("kiri").t < moment("essay").t && moment("essay").t < moment("carts").t);
  assert.ok(moment("carts").t < moment("flats").t && moment("flats").t < moment("ride").t);
  assert.deepEqual(voices.geography.spec.filter(m => m.to === "diners").map(m => m.from), ["ride", "tiphan"]);
  assert.equal(mark("kinri-ride").from, "kinri");
});

test("the refugees stay west of the range while the boys’ refuge and Araten’s report have different dates", () => {
  const route = shores.books[3].routes[0];
  assert.deepEqual(route.stops, ["Kiri Valley", "Western flank", "Northern camps"]);
  assert.ok(shores.places.estimates["Northern camps"][1] < shores.places.estimates["Western flank"][1]);
  assert.match(route.note, /proposal/);
  const pair = kin.geography.unions.find(u => u.partners.includes("thera"));
  assert.deepEqual(pair.children.map(k => kin.geography.nodes.find(n => n.id === k).epithet), ["Kunilu-tika","Jian-tika"]);
  assert.equal(moment("boys").date, moment("missing").date);
  assert.equal(moment("boys").date, "Departure 9 · 5");
  assert.equal(moment("araten").date, "Departure 9 · 7");
  assert.ok(moment("araten").t < moment("reunion").t);
  for (const r of shores.books.flatMap(b => b.routes)) for (const v of r.visits) for (const link of v.links) {
    const [sheet, query] = link.hash.slice(1).split("?");
    const [key, value] = query.split("=");
    assert.equal(sheet, key === "event" ? time.id : voices.id);
    assert.ok((key === "event" ? moment(value) : mark(value))?.note, link.hash);
  }
});
