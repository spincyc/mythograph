const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { parse, check, groups, queue, read } = require("../tools/briefs.js");

const register = groups();
const page = (facts, body) => `# Shelf: briefs\n\n<a id="jane-eyre"></a>\n## Jane Eyre\n\n${facts}\n\n${body}`;
const full = ["The picture", "Composition", "What must be on it", "Words", "Sources", "Traps", "Done when"].map(s => "### " + s + "\n\nText.\n").join("\n");
const good = "**Works** `jane-eyre` · **Sheet** `jane-eyre` new · **Form** cutaway · **Order** A · **Size** L";
const faults = text => parse(text, "britain.md").flatMap(b => check(b, register)).map(f => f.replace(/^.*?: /, ""));

test("every written brief is complete and covers its group", () => {
  const briefs = read([]);
  assert.ok(briefs.length >= 100, `expected at least 100 briefs, got ${briefs.length}`);
  assert.deepEqual(briefs.flatMap(b => check(b, register)), []);
  const ids = briefs.map(b => b.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate brief id");
  for (const b of briefs) {
    assert.ok(register.byGroup[b.id], `unknown group ${b.id}`);
  }
});

test("the queue matches the briefs", () => {
  const text = fs.readFileSync(path.resolve(__dirname, "../docs/briefs/queue.md"), "utf8").replaceAll("\r\n", "\n");
  assert.equal(text, queue(read([]), register));
});

test("a brief that leaves something open is refused", () => {
  assert.deepEqual(faults(page(good, full)), []);
  assert.deepEqual(faults(page(good, full.replace("### Traps", "### Notes"))), ["missing the section “Traps”"]);
  assert.deepEqual(faults(page(good.replace("cutaway", "infographic"), full)).length, 1);
  assert.deepEqual(faults(page(good.replace("`jane-eyre` ·", "`emma` ·"), full)), ["no sheet covers jane-eyre", "emma is not in this group"]);
  assert.deepEqual(faults(page(good, full + "\nDraw trees, hills etc.")), ["says “etc.”. Spell it out"]);
  assert.deepEqual(faults(page(good, full + "\nSee `data/plates/nowhere.json`.")), ["no file data/plates/nowhere.json"]);
});

test("a work that should not be drawn says why", () => {
  const none = good.replace("new · **Form** cutaway · **Order** A · **Size** L", "· **Form** none · **Order** D").replace("**Sheet** `jane-eyre` · ", "");
  assert.deepEqual(faults(page(none, "### Why not\n\nA list of credits.\n")), []);
  assert.deepEqual(faults(page(none, "Nothing.")), ["missing the section “Why not”"]);
});
