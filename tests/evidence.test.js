const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { sourceTable, auditReferences, pilot, validate, excerpt, rizalPassages, rizalScene } = require("../tools/evidence");
const cases = pilot();

test("reversing each local table preserves every atlas and Wave 41 destination", () => {
  const stats = auditReferences();
  assert.equal(stats["atlas-v1"].tables, 1085);
  assert.ok(stats["atlas-v1"].references > 43000);
  assert.deepEqual(stats["wave-41"], { tables: 235, slots: 1764, rows: 1706, references: 3232 });
  validate(cases);
});

test("a reference carries its schema, owner, role and exact URL fragment through reordering", () => {
  const a = "https://example.org/text#first", b = "https://example.org/text#second";
  const local = sourceTable("atlas-v1", "map", [a, b]);
  const research = sourceTable("wave-41", "group", [{ url: a, kind: "text" }, { url: b, kind: "guide" }]);
  const other = sourceTable("atlas-v1", "another-map", [a, b]);
  const named = sourceTable("named", "book", { first: a, second: b });
  assert.equal(local.resolve([1])[0].url, b);
  assert.equal(research.resolve([1])[0].url, a);
  assert.equal(research.resolve([2])[0].role, "guide");
  assert.equal(named.resolve(["second"])[0].url, b);
  assert.deepEqual(sourceTable("atlas-v1", "map", [b, a]).emit(local.resolve([1, 0])), [0, 1]);
  assert.throws(() => local.resolve([2]), /Unresolved reference/);
  assert.throws(() => research.resolve([0]), /Unresolved reference/);
  assert.throws(() => named.resolve(["third"]), /Unresolved reference/);
  assert.throws(() => local.emit(other.resolve([1])), /Foreign or changed/);
  assert.throws(() => sourceTable("atlas-v1", "map", [b, b]), /Ambiguous source/);
});

test("swapping two valid Woolf indices points at the wrong witness", () => {
  const broken = structuredClone(cases);
  const bell = broken.woolf.sequence[2];
  const file = "data/mrs-dalloway-timeline/geography.json";
  const table = sourceTable("atlas-v1", file, require("../" + file).sources);
  bell.refs.reverse();
  bell.sources = table.resolve(bell.refs);
  assert.throws(() => validate(broken), /Woolf: wrong bell passage/);
});

test("the two Derbyshire novels preserve 33 changed and 35 unchanged selectors", () => {
  const { rizal } = cases;
  const passages = Object.values(rizal.passages);
  assert.equal(passages.filter(p => p.source.sha256 !== p.checkedSha256).length, 33);
  assert.equal(passages.filter(p => p.source.sha256 === p.checkedSha256).length, 35);
  assert.deepEqual(rizalScene(rizal, "swimmer").passage.original, [18655, 18662]);
  assert.deepEqual(rizalScene(rizal, "swimmer").passage.checked, [18657, 18664]);
  assert.equal(rizalScene(rizal, "pursuit").swimmer, null);
  assert.equal(rizalScene(rizal, "recognition").alias, undefined);
  assert.equal(rizalScene(rizal, "avowal").alias, "Simoun");
  const collation = structuredClone(require("../research/verification-v6/collation.json"));
  collation.moves[0].current[0]++;
  assert.throws(() => rizalPassages(require("../research/expansion-v4/rizal.json"), collation), /Relocation mismatch/);
});

test("mismatched file or passage digests leave the locator available without an excerpt", () => {
  const sha = text => createHash("sha256").update(text).digest("hex");
  const bytes = Buffer.from("heading\r\nfirst\r\nlast\r\n");
  const passage = {
    source: { url: "https://example.org/edition" }, chapter: "I", checked: [2, 3],
    checkedSha256: sha(bytes), lineHash: sha("first\nlast"),
  };
  const { text, locator } = excerpt(passage, bytes);
  assert.equal(text, "first\nlast");
  assert.deepEqual(excerpt(passage, Buffer.from("new heading\nfirst\nlast")), { locator });
  assert.deepEqual(excerpt({ ...passage, lineHash: sha("first") }, bytes), { locator });
});

for (const [reason, damage] of [
  ["Woolf: unsupported passenger", c => c.woolf.passenger = "Septimus"],
  ["Woolf: reversed clock sequence", c => c.woolf.sequence.reverse()],
  ["Odyssey: flattened telling", c => c.odyssey.tellings[2].voices.shift()],
  ["Odyssey: lost or duplicated event", c => c.odyssey.tellings[3].event = "another-death"],
  ["Rizal: report mistaken for a swim", c => c.rizal.accounts[1].basis = "direct narration"],
  ["Rizal: identity disclosed outside confession", c => c.rizal.identity.discloseAt = "recognition"],
  ["Rizal: unsupported location", c => c.rizal.unplaced[0].coordinates = [14, 121]],
  ["Frankenstein: parentage crossed editions", c => c.elizabeth.original.parents = c.elizabeth.revised.parents],
  ["Osee: witnesses conflated", c => c.osee.bundled = c.osee.bundled.replace("core", "corn")],
  ["Deuteronomy: contested burial site asserted", c => c.aaron.site = "Mosera"],
  ["Pillow Book: reconstruction replaced printed year", c => c.pillow.printed.year = c.pillow.reconstruction],
  ["Kay: listing cannot establish publication", c => c.kay.published = c.kay.scheduled],
  ["Kay: listing cannot establish publication or contents", c => c.kay.contents = ["Home and Away"]],
]) {
  test("reject " + reason, () => {
    const copy = structuredClone(cases);
    damage(copy);
    assert.throws(() => validate(copy), new RegExp(reason));
  });
}
