const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { geometry } = require("../engine/geography");
const { facts, sheet, person, tie, stops, printed } = require("./painted")("wuthering-heights", { title: "Wuthering Heights", count: 5 });

const union = (id) => facts.byId.unions?.get(id) || facts.entities.unions.find((u) => u.id === id);
const children = (id) => union(id).child_ids || [];

test("the Earnshaws and the Lintons are two bloodlines, and nobody knows Heathcliff's", () => {
  assert.deepEqual(children("union-old-earnshaws"), ["first-heathcliff", "hindley-earnshaw", "catherine-earnshaw"]);
  assert.deepEqual(children("union-old-lintons"), ["edgar-linton", "isabella-linton"]);
  assert.deepEqual(children("union-hindley-frances"), ["hareton-earnshaw"]);
  assert.deepEqual(children("union-edgar-catherine"), ["cathy-linton"]);
  assert.deepEqual(children("union-heathcliff-isabella"), ["linton-heathcliff"]);
  assert.ok(!facts.entities.unions.some((u) => u.child_ids?.includes("heathcliff")));
  assert.equal(tie("rel-earnshaw-adopt-heathcliff").certainty, "canonical");
  assert.equal(tie("rel-earnshaw-halfbrother").certainty, "disputed");
  assert.equal(facts.byId.epistemic_threads.get("ep-heathcliff-origin").certainty, "disputed");
  assert.ok(printed("wuthering-heights").includes("Nobody knows where he comes from"));
});

test("the two Catherines and the hand at the window stay three", () => {
  assert.match(person("catherine-earnshaw").dates, /1784$/);
  assert.match(person("cathy-linton").dates, /20 Mar 1784/, "she is born on the day on which her mother dies");
  assert.equal(person("catherine-apparition").certainty, "disputed");
  assert.equal(facts.byId.epistemic_threads.get("ep-ghost-ambiguity").certainty, "disputed");
  // The book ends before the wedding, so the ring is open and the day is still to come.
  assert.equal(union("union-hareton-cathy").certainty, "inferred");
  assert.ok(printed("wuthering-heights").includes("to be married"));
});

test("the moor falls from the Heights to the Grange", () => {
  const { settlements } = sheet("wuthering-heights-moors").places, height = (name) => settlements[name][1];
  assert.ok(height("Wuthering Heights") < height("Thrushcross Grange"));
  assert.ok(printed("wuthering-heights-moors").some((t) => /four miles/i.test(t)));
});

test("the years run from the harvest of 1771 to September 1802, and Lockwood hears them in another order", () => {
  const names = sheet("wuthering-heights-timeline").books[0].routes.map((r) => r.name);
  assert.ok(names.includes("In the order in which Lockwood hears it"));
  assert.equal(stops("wuthering-heights-timeline", "Three moons").length, 4);
  const words = printed("wuthering-heights-timeline").join(" | ");
  for (const year of ["1771", "1784", "1801", "1802"]) assert.match(words, new RegExp(year));
});

test("drawings on a family tree use the board's path words and name their evidence", () => {
  const spec = path.resolve(__dirname, "../data/wuthering-heights/map.json");
  const read = (mark, refs = [0]) => geometry({ geography: {
    chart: "genealogy", sources: sheet("wuthering-heights").geography.sources,
    vignettes: [{ name: "House", note: "The name above the door.", locator: "Ch. I", refs, marks: [mark] }],
  } }, spec);
  const shape = { path: "M20 30L40 60", stroke: "pen" };
  assert.throws(() => read(shape, []), /at least 1/);
  assert.throws(() => read({ ...shape, stroke: "url(#unknown)" }), /hex color/);
  assert.throws(() => read({ ...shape, path: "M20 30L-50 0" }), /expected a number/);
  assert.throws(() => read({ text: "Heights", at: [90, 30], size: 8 }), /expected a number/);
});
