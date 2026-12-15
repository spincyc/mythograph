const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync, readdirSync } = require("node:fs");
const path = require("node:path");
const { collection, checkGuide } = require("../tools/bible");
const register = require("../data/bible/register.json");

const root = path.join(__dirname, "../data/bible");
const { books, entities, kin } = collection();
const byCode = new Map(books.map((book) => [book.code, book]));
// The reader and name register count verses in Catholic canon order. The
// source file groups several deuterocanonical books together after Malachias.
const offsets = new Map();
for (const { code, chapters } of books) {
  chapters.forEach((chapter, c) => chapter.forEach((_, v) => {
    offsets.set(`${code} ${c + 1}:${v + 1}`, offsets.size);
  }));
}
const validOffset = (n) => Number.isInteger(n) && n >= 0 && n < offsets.size;

test("the reader preserves every 1899 Douay-Rheims verse in the 73-book canon", () => {
  const source = readFileSync(path.join(root, "dra.txt"));
  assert.equal(createHash("sha256").update(source).digest("hex"),
    "f2d88fa8f8c5bf4939f6eba25ff406b6c196e8e3b8e9c0f029e57b2082300dc0");
  const lines = new Set(source.toString().trimEnd().split("\n"));
  const order = (
    "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH TOB JDT EST " +
    "JOB PSA PRO ECC SOL WIS SIR ISA JER LAM BAR EZE DAN HOS JOE AMO OBA JON MIC " +
    "NAH HAB ZEP HAG ZEC MAL 1MA 2MA MAT MAR LUK JOH ACT ROM 1CO 2CO GAL EPH PHI " +
    "COL 1TH 2TH 1TI 2TI TIT PHM HEB JAM 1PE 2PE 1JO 2JO 3JO JUD REV"
  ).split(" ");
  assert.deepEqual(books.map((b) => b.code), order);
  assert.deepEqual(readdirSync(path.join(root, "books")).filter((f) => f.endsWith(".json")).sort(),
    order.map((code) => code + ".json").sort());
  assert.equal(books.length, 73);
  assert.equal(books.flatMap((b) => b.chapters).length, 1334);
  assert.equal(offsets.size, 35811);
  for (const { code, chapters, start } of books) {
    assert.equal(start, offsets.get(code + " 1:1"), code);
    chapters.forEach((chapter, c) => chapter.forEach((text, v) => {
      const address = `${code} ${c + 1}:${v + 1}`;
      assert.ok(lines.delete(address + " " + text), address);
    }));
  }
  assert.equal(lines.size, 0);
});

test("Douay titles, psalm divisions and additions to Esther and Daniel survive assembly", () => {
  assert.deepEqual(["1SA", "2SA", "1KI", "2KI", "1CH", "2CH", "SIR", "REV"].map((id) => byCode.get(id).name),
    ["1 Kings", "2 Kings", "3 Kings", "4 Kings", "1 Paralipomenon", "2 Paralipomenon", "Ecclesiasticus", "Apocalypse"]);
  const verse = (code, c, v) => byCode.get(code).chapters[c - 1][v - 1];
  assert.match(verse("PSA", 9, 22), /retired afar off/);
  assert.match(verse("PSA", 113, 9), /^Not to us/);
  assert.match(verse("PSA", 118, 176), /sheep that is lost/);
  assert.match(verse("PSA", 146, 2), /buildeth up Jerusalem/);
  assert.match(verse("EST", 11, 2), /Mardochai/);
  assert.match(verse("EST", 16, 24), /province and city/);
  assert.match(verse("DAN", 3, 24), /midst of the flame/);
  assert.match(verse("DAN", 3, 91), /Nabuchodonosor/);
  assert.match(verse("DAN", 13, 2), /Susanna/);
  assert.match(verse("DAN", 14, 22), /dragon/);
});

test("every chapter opens a section, with all subsequent sections in reading order", () => {
  for (const { code, chapters, sections, relations } of books) {
    const starts = sections.map(([cv]) => cv);
    assert.deepEqual(starts.filter((cv) => cv.endsWith(":1")), chapters.map((_, i) => (i + 1) + ":1"), code);
    let previous = -1;
    for (const cv of starts) {
      const current = offsets.get(code + " " + cv);
      assert.ok(current > previous, code + " " + cv);
      previous = current;
    }
    assert.ok(relations.length, code);
    for (const [cv] of relations) assert.ok(offsets.has(code + " " + cv), code + " " + cv);
  }
});

test("guide validation rejects missing chapter openings, bad locators, malformed rows and placeholders", () => {
  const chapters = [["a", "b"], ["c", "d"]];
  const section = (cv, kind = "account") => [cv, "Heading", "Note", kind];
  const guide = {
    basis: "In reading order.", uncertainty: "Two voices.",
    sections: [section("1:1"), section("2:1")],
    relations: [["1:1", "A", "calls", "B", "B answers."]],
    journeys: [["B", "A return.", [["2:1", "Here"], ["2:2", "There"]]]],
  };
  const check = (patch) => checkGuide("GEN", chapters, { ...guide, ...patch });
  assert.deepEqual(check({}), guide);
  assert.throws(() => check({ sections: [section("1:2"), section("2:1")] }), /start at 1:1/);
  assert.throws(() => check({ sections: [section("1:1"), section("2:2")] }), /chapter 2/);
  assert.throws(() => check({ sections: [...guide.sections, section("2:1")] }), /out of sequence/);
  assert.throws(() => check({ sections: [section("1:1", "other")] }), /unknown kind/);
  assert.throws(() => check({ sections: [section("1:1"), section("2:3")] }), /unknown verse/);
  assert.throws(() => check({ relations: [["1:1", "A"]] }), /malformed entry/);
  assert.throws(() => check({ relations: [["3:1", "A", "calls", "B", "Note"]] }), /unknown verse/);
  assert.throws(() => check({ journeys: [["A", "Note", [["1:1", "Here"]]]] }), /two stops/);
  assert.throws(() => check({ journeys: [["A", "Note", [["1:1", "Here"], ["2:0", "There"]]]] }), /unknown verse/);
  assert.throws(() => check({ uncertainty: "TODO" }), /missing text/);
});

test("each journey retains a station for every stop, including gaps without coordinates", () => {
  for (const { code, journeys, stations } of books) {
    assert.equal(stations.length, journeys.length, code);
    journeys.forEach(([name, , stops], i) => {
      assert.equal(stations[i].length, stops.length, name);
      stops.forEach(([cv, label], j) => {
        assert.ok(offsets.has(code + " " + cv), name);
        const id = stations[i][j];
        if (id === null) return;
        assert.ok(Number.isInteger(id) && entities[id]?.place && entities[id].at, code + " " + label);
      });
    });
  }
});

test("index identities are unique and their ordered references include the editorial corrections", () => {
  const index = new Map(entities.map((e) => [e.key, e]));
  assert.equal(index.size, entities.length);
  for (const { key, name, aliases, refs, place, at } of entities) {
    assert.ok(key.trim() && name.trim(), key);
    assert.equal(new Set([name, ...aliases]).size, aliases.length + 1, key);
    refs.forEach((v, i) => assert.ok(validOffset(v) && (!i || refs[i - 1] < v), key));
    if (at) {
      assert.ok(place && at.length === 2 && at.every(Number.isFinite), key);
      assert.ok(Math.abs(at[0]) <= 180 && Math.abs(at[1]) <= 90, key);
    }
  }
  for (const { key, also } of register.entries) {
    const entry = index.get(key);
    assert.ok(entry, key);
    for (const ref of also || []) assert.ok(entry.refs.includes(offsets.get(ref)), key + " " + ref);
  }
  for (const [key, removed] of Object.entries(register.suppress)) {
    for (const ref of removed) {
      assert.ok(offsets.has(ref), ref);
      assert.ok(!index.get(key)?.refs.includes(offsets.get(ref)), key + " " + ref);
    }
  }
});

test("family links join people, retain cited evidence and omit superseded relationships", () => {
  const linked = new Set();
  const edges = new Map();
  const edgeKey = (a, b, kind) => {
    if (["siblings", "partners", "cousins", "kin"].includes(kind) && a > b) [a, b] = [b, a];
    return JSON.stringify([a, b, kind]);
  };
  for (const [a, b, kind, proof] of kin) {
    assert.ok(a !== b && Number.isInteger(a) && Number.isInteger(b) && entities[a] && entities[b]);
    assert.ok(!entities[a].place && !entities[b].place && kind.trim());
    assert.ok(proof === undefined || proof === "?" || validOffset(proof));
    const key = edgeKey(entities[a].key, entities[b].key, kind);
    assert.ok(!edges.has(key), key);
    edges.set(key, proof);
    if (entities[a].refs.length) linked.add(b);
    if (entities[b].refs.length) linked.add(a);
  }
  entities.forEach((e, i) => assert.ok(e.place || e.refs.length || linked.has(i), e.key));
  for (const [a, b, kind, ref] of register.kin) {
    assert.ok(offsets.has(ref), ref);
    assert.equal(edges.get(edgeKey(a, b, kind)), offsets.get(ref), ref);
  }
  for (const edge of register.suppressKin) assert.ok(!edges.has(edgeKey(...edge)), edge.join(" "));
});
