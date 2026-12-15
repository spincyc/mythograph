const { test } = require("node:test");
const assert = require("node:assert/strict");
const { collection } = require("../tools/bible");

const { books, entities, kin, comparisons } = collection();
const offsets = new Map();
for (const b of books) {
  b.chapters.forEach((ch, c) =>
    ch.forEach((_, v) => offsets.set(b.code + " " + (c + 1) + ":" + (v + 1), offsets.size)),
  );
}
const person = (key) => {
  const e = entities.find((e) => e.key === key);
  assert.ok(e, key);
  return e;
};
const has = (key, ref) => person(key).refs.includes(offsets.get(ref));
function place(code, label) {
  const b = books.find((b) => b.code === code);
  const ids = b.journeys.flatMap(([, , stops], i) =>
    stops.flatMap(([, name], j) => (label === name ? [b.stations[i][j]] : [])),
  );
  assert.ok(ids.length, code + " " + label);
  assert.equal(new Set(ids).size, 1, label);
  return entities[ids[0]]?.key ?? null;
}

test("local identifications preserve distinct bearers of the same name", () => {
  for (const [key, ref] of [
    ["Joshua@Luk.3.29", "LUK 3:29"],
    ["Joshua@Exo.17.9-Heb", "ACT 7:45"],
    ["Joshua@Exo.17.9-Heb", "HEB 4:8"],
  ]) {
    assert.ok(has(key, ref), ref);
    assert.ok(!has("Jesus@Isa.7.14-Rev", ref), ref);
  }
  assert.ok(has("Judas@Mat.10.3-Act", "JOH 14:22"));
  assert.ok(!has("Judas@Mat.10.4-Act", "JOH 14:22"));
  assert.ok(has("ISA Sargon", "ISA 20:1"));
  assert.ok(!has("Sennacherib@2Ki.18.13-Isa", "ISA 20:1"));
  assert.ok(has("Tiberius@Mat.22.17-Jhn", "LUK 3:1"));
  assert.ok(!has("Augustus@Luk.2.1-Act", "LUK 3:1"));
  assert.ok(has("TOB Tobias the elder", "TOB 1:9"));
  assert.ok(has("TOB Tobias the younger", "TOB 1:9"));
  assert.ok(has("Jehoahaz@2Ki.23.30-2Ch", "JER 22:11"));
  assert.ok(!has("Jehoiachin@2Ki.24.6-Mat", "JER 22:11"));
});

test("the family index preserves distinct ancestry claims and the two frames for Joseph", () => {
  const joseph = entities.indexOf(person("Joseph@Mat.1.16-Jhn"));
  const first = kin.filter(([, child]) => child === joseph).map(([a, , kind, ref]) => [entities[a].name, kind, ref]);
  assert.deepEqual(first, [
    ["Jacob of Mathan", "parent", offsets.get("MAT 1:16")],
    ["Heli", "Luke’s line", offsets.get("LUK 3:23")],
  ]);
  assert.ok(
    kin.some(
      ([a, b, kind, ref]) =>
        a === joseph && entities[b].name === "Jesus" && kind === "as supposed" && ref === offsets.get("LUK 3:23"),
    ),
  );
});

test("map proposals distinguish homonyms and break journeys at unsupported stops", () => {
  assert.notEqual(place("GEN", "Socoth"), place("EXO", "Socoth"));
  assert.equal(place("ACT", "Antioch in Syria"), "Antioch@Act.6.5-Gal");
  assert.equal(place("ACT", "Antioch in Pisidia"), "Antioch@Act.13.14-2Ti");
  assert.equal(place("ACT", "Lystra in Lycia"), "Myra@Act.27.5");
  assert.notEqual(place("ACT", "Lystra in Lycia"), place("ACT", "Lystra"));
  assert.equal(place("ACT", "Appii Forum"), "Forum_of_Appius@Act.28.15");
  assert.equal(place("ACT", "Off Cauda"), null);
  assert.equal(place("GEN", "Salem in Chanaan"), null);
  assert.equal(place("ISA", "Magron"), null);
  assert.equal(place("1MA", "Gazer"), null);
  assert.equal(place("REV", "Heaven"), null);
  assert.ok(!person("REV Symbolic Babylon").at);
});

test("the map distinguishes the two homes in Tobias and leaves doubtful crossings open", () => {
  assert.equal(place("TOB", "Parents’ house"), "Nineveh@Gen.10.11-Luk");
  assert.equal(place("TOB", "Home of Sara’s parents"), "Media@2Ki.17.6-Act");
  for (const code of ["EXO", "NUM", "JOS", "ACT", "HEB"]) assert.equal(place(code,"Red Sea"),null);
  const kings = books.find(b=>b.code==="2KI");
  const jordan = kings.journeys.flatMap(([, , stops],i) =>
    stops.flatMap(([cv, label],j) => label==="Jordan"?[[cv,entities[kings.stations[i][j]]?.key]]:[]));
  assert.deepEqual(jordan,[["2:7",undefined],["2:13",undefined],["5:14","Jordan@Gen.13.10-Jhn"]]);
  for (const label of ["Greece","Adria","Asson","Salmone"]) assert.equal(place("ACT",label),null);
  for(const key of ["Forest_Ephraim@2Sa.18.6","Greece@Isa.66.19-Act","Rithmah@Num.33.18-"]) {
    assert.ok(!person(key).at, key);
  }
});

test("parallel readings resolve in at least two books without coalescing their references", () => {
  const addresses = [...offsets.keys()];
  const compared = new Set(comparisons.flatMap(([,,refs]) => refs.map(i => addresses[i].split(" ")[0])));
  assert.equal(compared.size,books.length);
  for (const [title, , refs] of comparisons) {
    assert.ok(
      refs.every((i) => addresses[i]),
      title,
    );
    assert.ok(new Set(refs.map((i) => addresses[i].split(" ")[0])).size >= 2, title);
  }
  assert.ok(
    comparisons.some(
      ([, , refs]) => refs.includes(offsets.get("LUK 3:23")) && refs.includes(offsets.get("MAT 1:16")),
    ),
  );
});
