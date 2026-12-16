const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const vm = require("node:vm");
const review = require("../research/expansion-v6/story-of-an-hour.json");
const passage = require("../tools/passage");
const sha256 = s => createHash("sha256").update(s).digest("hex");

test("all story marks round trip to the reviewed paragraph, source and archival line", async () => {
  assert.equal(passage.entries.length, review.anchors.length);
  for (const { id, lines, paragraph, paragraphSha256 } of review.anchors) {
    const entry = passage.resolve("#" + id);
    assert.equal(entry.source, review.source.url);
    assert.equal(entry.n, paragraph);
    assert.equal(entry.locator, "Society text · ¶ " + paragraph + " · archived HTML line " + lines[0]);
    assert.equal(passage.resolve(entry.read), entry);
    assert.equal(passage.resolve(entry.read).mark, "#" + id);
    const result = await passage.open(paragraph);
    if (paragraph === 18) {
      assert.equal(result.status, "verified");
      assert.equal(sha256(result.text), paragraphSha256);
    } else {
      assert.equal(result.status, "reference");
      assert.equal(result.text, null);
    }
  }
});

test("a passage link cannot replace its mark, edition, type or path", async () => {
  const { read } = passage.resolve("#answer");
  for (const invalid of [
    read + "/", read.replace("society", "vogue"), read.replace("item", "event"),
    read.replace("answer", "keyhole"), read.replace("18", "17"), read.replace("%3A", "%253A"),
    read.replace("%3A", ":"), read.replace("the-door", ".."), read + "%FF", "#" + "x".repeat(513),
  ]) assert.equal(passage.resolve(invalid), undefined);
  await assert.rejects(passage.open(24), RangeError);
});

test("a changed excerpt or body withholds prose while retaining the old reference", async () => {
  const original = await passage.open(18);
  const script = fs.readFileSync(require.resolve("../tools/passage"), "utf8");
  const changed = vm.runInNewContext(script.replace(original.text, "An altered reply.") + "\nDoorPassage",
    { crypto, TextEncoder });
  for (const item of [await changed.open(18), await passage.open(18, "<p>Other text</p>")]) {
    assert.equal(item.status, "changed");
    assert.equal(item.text, null);
    assert.equal(item.mark, original.mark);
    assert.equal(item.locator, original.locator);
    assert.equal(item.source, original.source);
  }
});

// Replay the private full-text check with CHOPIN_SOURCES/chopin as in
// research/expansion-v6/story-of-an-hour.json. No download is required for CI.
if (process.env.CHOPIN_SOURCES) test("the story survives a page furniture change, but not a changed word", async () => {
  const html = fs.readFileSync(require("node:path").join(process.env.CHOPIN_SOURCES, "chopin"), "utf8");
  for (const { paragraph, paragraphSha256 } of review.anchors) {
    const item = await passage.open(paragraph, html + "\n<!-- New footer -->");
    assert.equal(sha256(item.text), paragraphSha256);
  }
  const reply = await passage.open(18);
  const drift = await passage.open(19, html.replace(reply.text, "An altered reply."));
  assert.equal(drift.status, "changed");
  assert.equal(drift.text, null);
  assert.equal(drift.locator, passage.resolve("#years").locator);
});
