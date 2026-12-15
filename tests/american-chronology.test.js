const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const names = ["blood-meridian", "border-trilogy", "suttree", "outer-dark",
  "gravitys-rainbow", "mason-dixon", "vineland", "inherent-vice"];
const worlds = compile({ ids: names.map((name) => name + "-timeline") }).worlds;
const timeline = (name) => worlds.find((w) => w.id === name + "-timeline").geography;
function sequence(name, ...ids) {
  const events = ids.map((id) => timeline(name).events.find((e) => e.id === id));
  for (const [i, e] of events.entries()) {
    assert.ok(e, ids[i]);
    if (i) assert.ok(e.t > events[i - 1].t, ids.join(" before "));
  }
  return events;
}
test("Each part opens with an overview of its own scenes and every event has evidence", () => {
  for (const { geography: g, books } of worlds) {
    for (const entry of [g.chronology, ...g.events, ...g.links]) {
      assert.ok(entry.refs.length && entry.refs.every((i) => g.sources[i]), JSON.stringify(entry));
      if (entry !== g.chronology) assert.ok(entry.locator);
    }
    for (const book of books) {
      const order = (e) => e.order ?? e.t;
      const expected = g.events.filter((e) => e.books.includes(book.title)).sort((a, b) => order(a) - order(b));
      assert.deepEqual(book.routes[0].stops, expected.map((e) => e.name), book.title);
    }
  }
});
test("Tobin looks back and the Gileño attack precedes the July return", () => {
  sequence("blood-meridian", "bm-malpais", "bm-trias-contract", "bm-jacksons", "bm-tobin", "bm-gilenos", "bm-chihuahua-return");
  assert.ok(timeline("blood-meridian").links.some((l) => l.from === "bm-tobin" && l.to === "bm-malpais"));
});
test("The wolf and the false dawn precede the other novels in story time", () => {
  const [, dawn, , first, dreams] = sequence("border-trilogy", "bt-wolf-trapped", "bt-trinity-1945", "bt-light", "bt-grandfather-dies", "bt-dream");
  assert.equal(dawn.certainty, "disputed");
  assert.ok(first.order < dawn.order && dawn.order < dreams.order);
});
test("Suttree’s workhouse flashback and two returns stay separate", () => {
  sequence("suttree", "sut-workhouse", "sut-bridge-suicide", "sut-return", "sut-mussel-camp", "sut-settle", "sut-joyce-affair", "sut-repair");
});
test("Outer Dark distinguishes reported months, encounters and the empty clearing", () => {
  const [birth, , doctor, refusal, , remains] = sequence("outer-dark", "od-birth", "od-wet-nurse", "od-cheatham-doctor", "od-refusal", "od-infant-slain", "od-charred-bones");
  assert.match(birth.date, /March/);
  assert.match(doctor.date, /Six/);
  assert.match(refusal.date, /eight/);
  assert.deepEqual(timeline("outer-dark").sessions.find((s) => s.eventId === remains.id).members, ["rb-2"]);
});
test("Gravity’s Rainbow places the newspaper in Part IV without asserting a flight across decades", () => {
  const [launch, , headline, next, , cinema] = sequence("gravitys-rainbow", "gr-rocket-00000", "gr-marvy", "gr-hiroshima", "gr-rocket-00001", "gr-bridge-hex", "gr-orpheus-theatre");
  assert.deepEqual(launch.books, headline.books);
  assert.match(headline.books[0], /Part IV/);
  assert.match(next.note, /in pieces/);
  assert.match(cinema.date, /unstated/);
});
test("Mason reports the missing days in America and Dixon recounts his own journey later", () => {
  const [, gap, telling] = sequence("mason-dixon", "md-eleven-days", "md-lost-eleven-detour", "md-winter", "md-dunkard-halt", "md-baltimore-slave", "md-transit-1769", "md-north", "md-visit");
  assert.deepEqual(gap.books, telling.books);
  assert.match(gap.locator, /Ch. 56/);
  assert.equal(gap.certainty, "disputed");
});
test("Prairie reads files before the film screening and sees her mother before Vond", () => {
  sequence("vineland", "vl-dl-japan", "vl-prep", "vl-vibrating-palm", "vl-kunoichi-archive", "vl-screening", "vl-anderson-reunion", "vl-claim", "vl-budget-cut");
});
test("Inherent Vice covers 21 chapters and preserves both dating problems", () => {
  const [, , gap, extra] = sequence("inherent-vice", "iv-jade", "iv-coy-topanga", "iv-gap", "iv-file", "iv-shasta-returns", "iv-prussia-shootout");
  assert.equal(gap.certainty, "disputed");
  assert.equal(extra.certainty, "disputed");
  for (let ch = 1; ch <= 21; ch++) assert.ok(timeline("inherent-vice").events.some((e) => e.locator.startsWith("Ch. " + ch + " ")));
});
