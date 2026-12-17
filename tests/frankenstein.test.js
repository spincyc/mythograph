const test = require("node:test");
const assert = require("node:assert/strict");
const { spec } = require("../data/frankenstein/geography.json");
const pursuit = require("../data/frankenstein-pursuit/book-01.json");
const places = require("../data/frankenstein-pursuit/places.json");
const passages = require("../data/frankenstein-pursuit/passages.json");
const mark = id => spec.find(m => m.id === id);

test("the Creature has chapters 11–16 inside Victor’s week, then reaches Walton directly", () => {
  // Gutenberg 84, including headings. An apostrophe inside a word does not split it.
  const ruler = spec.find(m => m.mark === "axis");
  assert.deepEqual(ruler.range, [0, 75200]);
  assert.equal(ruler.ticks.length, 4 + 24 + 1);
  const starts = ruler.ticks.map(([n]) => n);
  const at = n => ruler.from[0] + (ruler.to[0] - ruler.from[0]) * n / ruler.range[1];
  for (const [id, start, end] of [["walton", 0, 75200], ["victor", 5568, 69933], ["creature", 31141, 46250]]) {
    const [x, , width] = mark(id).box;
    assert.ok(Math.abs(x - at(start)) < 1 && Math.abs(x + width - at(end)) < 1, id);
  }
  assert.equal(starts[4 + 10], 31141);
  assert.equal(starts[4 + 16], 46250);
  assert.equal(starts.at(-1), 69933);
  const [x, y, w] = mark("safie").box;
  assert.ok(x > at(starts[4 + 13]) && x + w < at(starts[4 + 14]));
  assert.equal(y, mark("creature").box[1] + mark("creature").box[3]);
  assert.equal(mark("offer").from, "copies");
  assert.equal(mark("offer").to, "promise");
  assert.equal(mark("letters").from, "promise");
  assert.equal(mark("letters").to, "shown");
  assert.equal(mark("letters").line, "dashed");
  assert.match(mark("shown").locator, /26 August/);
  const speech = mark("creature-aboard");
  assert.ok(speech.box[0] > at(starts.at(-1)) && speech.box[1] < mark("victor").box[1]);
  assert.match(speech.locator, /12 September/);
});

test("the two sledges and Walton meet only beyond the unnamed shore", () => {
  const [chase, earlier, walton] = pursuit.routes;
  assert.deepEqual(chase.stops, [
    "Geneva", "Mouth of the Rhone", "North shore of the Black Sea", "Shore hamlet", "Victor’s floe", "Walton’s ship",
  ]);
  assert.deepEqual(walton.stops, ["St. Petersburgh", "Archangel", "Walton’s ship"]);
  assert.deepEqual(earlier.stops.slice(-6), ["An Orkney island", "Ireland", "Havre", "Paris", "Geneva", "Évian"]);
  for (const name of [...chase.stops.slice(1), "An Orkney island", "Ireland"]) {
    assert.ok(places.estimates[name], name);
    for (const visit of pursuit.routes.flatMap(r => r.visits).filter(v => v.place === name))
      assert.match(visit.note, /guess/);
  }
  const crossing = passages.find(p => p.from === "Mouth of the Rhone");
  assert.equal(crossing.mode, "sea");
  assert.ok(Math.max(...crossing.via.map(([, y]) => y)) > places.settlements.Naples.at[1]);
  const north = chase.stops.slice(2).map(name => places.estimates[name][1]);
  assert.ok(north.slice(1).every((y, i) => y < north[i]));
});
