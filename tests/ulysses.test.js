const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const { worlds } = compile({ ids: ["ulysses", "ulysses-timeline", "ulysses-matrix", "ulysses-score"] });
const sheet = id => worlds.find(world => world.id === id);

test("Bloom and Stephen pass at the library and meet at Holles Street before returning to Eccles Street", () => {
  const day = sheet("ulysses").books[0];
  const stops = name => day.routes.find(r => r.name === name).stops;
  const crossings = ["National Library", "Holles Street Hospital", "Cabman’s Shelter", "7 Eccles Street"];
  for (const name of ["Leopold Bloom", "Stephen Dedalus"]) {
    const route = stops(name);
    assert.deepEqual(route.slice(route.indexOf(crossings[0])).filter(place => crossings.includes(place)), crossings);
  }
  const events = sheet("ulysses-timeline").geography.events;
  assert.match(events.find(e => e.id === "ul-ep9").note, /passes between Stephen and Mulligan/);
  assert.match(events.find(e => e.id === "ul-ep14").note, /finds Stephen/);
  assert.deepEqual(stops("Molly Bloom"), ["7 Eccles Street"]);
});

test("a telephone call and a visit recalled later leave gaps in the street routes", () => {
  const { passages } = sheet("ulysses");
  const gap = (from, to) => passages.find(p => p.from === from && p.to === to)?.break;
  assert.match(gap("Thornton’s", "D’Olier Street (Boylan’s Office)"), /telephone/);
  assert.match(gap("Barney Kiernan’s", "9 Newbridge Avenue"), /Ithaca/);
  assert.match(gap("9 Newbridge Avenue", "Sandymount Strand"), /Nausicaa/);
});

test("selecting the tuning fork recalls the earlier cane tap without replaying it", () => {
  const score = sheet("ulysses-score").geography;
  function render(dynamicView = {}) {
    const geom = diagram.prepare(score, dynamicView);
    diagram.buildScene({}, score, geom, {}, { dynamicView });
    return geom;
  }
  const fork = render().hitById.get("tuning-fork");
  assert.ok(fork.relatedIds.includes("tie:stripling-tap->tuning-fork"));
  const { readout } = render(fork.meta.clickPatch).meta;
  assert.deepEqual(readout.activeCueIds, ["tuning-fork"]);
  assert.match(readout.subtitle, /Ep\. 10 · Section 17/);
});

test("all four Ulysses views pass the visual review", () => {
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must"), []);
});
