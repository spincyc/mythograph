const test = require("node:test");
const assert = require("node:assert/strict");

function load(id) {
  const map = require(`../data/${id}-timeline/map.json`);
  const geography = require(`../data/${id}-timeline/${map.geography}`);
  const books = map.books.map((file) => require(`../data/${id}-timeline/${file}`));
  const events = Object.fromEntries(geography.events.map((e) => [e.id, e]));
  return { geography, books, events };
}

for (const id of ["odyssey", "divine-comedy", "journey-to-the-west", "moby-dick", "ulysses", "mrs-dalloway", "zafon"]) {
  test(`${id} gives every event a source and a location in the work`, () => {
    const { geography, books } = load(id);
    for (const entry of [geography.chronology, ...geography.events, ...geography.links]) {
      if (entry !== geography.chronology) assert.ok(entry.locator, entry.id || entry.label);
      assert.ok(entry.refs.length);
      for (const index of entry.refs) assert.match(geography.sources[index], /^https:\/\//);
    }
    for (const book of books) {
      const events = geography.events.filter((e) => e.books.includes(book.title));
      assert.deepEqual(new Set(book.routes[0].stops), new Set(events.map((e) => e.name)), book.title);
    }
  });
}

test("Scheria interrupts the tale of Hades and the two returns to Ithaca overlap", () => {
  const { events: e } = load("odyssey");
  assert.ok(e["od-nekyia"].order < e["od-interlude"].order);
  assert.ok(e["od-interlude"].order < e["od-shades"].order);
  assert.ok(e["od-shades"].t < e["od-interlude"].t);
  assert.match(e["od-return-telemachus"].date, /35–36/);
  assert.match(e["od-day36-38-reunion"].date, /Day 37/);
  assert.match(e["od-day41-peace"].date, /Day 40/);
});

test("Dante changes local clocks, then sleeps three nights before reaching Eden", () => {
  const { events: e } = load("divine-comedy");
  assert.ok(e["dc-antipodal-flip"].t > e["dc-cocytus-lucifer"].t);
  assert.match(e["dc-antipodal-flip"].date, /morning/);
  assert.ok(e["dc-lucia-gate"].t < e["dc-siren"].t);
  assert.ok(e["dc-siren"].t < e["dc-leah"].t);
  assert.ok(e["dc-leah"].t < e["dc-eden-beatrice"].t);
});

test("Guanyin’s numerical reckoning remains distinct from the court calendar", () => {
  const { events: e } = load("journey-to-the-west");
  assert.equal(e["jttw-sanzang-birth"].certainty, "disputed");
  assert.match(e.eight.note, /5,040.*eight.*5,048/);
  assert.ok(e.eight.t < e["jttw-81st-trial"].t && e["jttw-81st-trial"].t < e.court.t);
});

test("the Town-Ho disaster, report and retelling are distinct times", () => {
  const { events: e } = load("moby-dick");
  assert.ok(e.radney.t < e["md-gam2-townho"].t);
  assert.ok(e["md-epilogue"].t < e.lima.t);
  assert.equal(e["md-epilogue"].date, "Second day afloat");
});

test("all nineteen sections in Wandering Rocks retain their shared time window", () => {
  const { geography, books } = load("ulysses");
  const arc = books[3].routes[0].stops;
  assert.equal(arc.length, 19);
  arc.forEach((stop, i) => {
    const event = geography.events.find((e) => e.name === stop);
    assert.equal(event.locator, `Episode 10 · Section ${i + 1}`);
    if (i) assert.deepEqual(event.tRange, [895, 960]);
  });
});

test("Rezia counts six after Septimus dies and the ambulance remains uncertain", () => {
  const { events: e, geography } = load("mrs-dalloway");
  assert.equal(e["mdal-quarter"].t, 705);
  assert.ok(e["mdal-1800-suicide"].t < e["mdal-six"].t);
  const link = geography.links.find((l) => l.to === "mdal-1805-ambulance");
  assert.equal(link.certainty, "inferred");
  assert.equal(link.kind, "convergence");
});

test("Zafón’s nested reports and recurring clue survive publication order", () => {
  const { events: e } = load("zafon");
  assert.ok(e["zf-1957-salgado"].order < e["zf-montjuic"].order);
  assert.ok(e["zf-1957-salgado"].t > e["zf-montjuic"].t);
  assert.equal(e["zf-angel"].t, e["zf-address"].t);
  assert.notEqual(e["zf-angel"].orderSegment, e["zf-address"].orderSegment);
  assert.match(e["zf-sisters"].note, /Victoria Ubach.*Sonia.*Mercedes/);
  assert.ok(e["zf-report"].t < e["zf-1960-elpinar"].t);
});
