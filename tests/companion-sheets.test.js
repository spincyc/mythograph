const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { packWorks } = require("../tools/works");
const { work } = require("../engine/works");
const { tables } = require("../atlas/reader/volume-figure");

const { worlds, works } = compile();
const companions = worlds.filter(w => w.companion);
const sheet = worlds.find(w => w.id === "narnia");
const { settlements, estimates } = sheet.places;
const at = name => settlements[name] || estimates[name];
const [x, y] = [name => at(name)[0], name => at(name)[1]];

test("a companion sheet stays out of the taxonomy, and every volume on it opens from one work", () => {
  assert.deepEqual(companions.map(w => w.id), ["narnia"]);
  const roots = new Set(require("../data/taxonomy.json").collections.map(c => c.title));
  for (const w of companions) {
    assert.ok(!roots.has(w.title), w.id);
    const members = works.entries.filter(e => e.sheet === w.id);
    assert.ok(members.every(e => e.group === w.companion && !e.atlas && e.marks.length), w.id);
    assert.deepEqual(members.map(e => e.book).sort(), w.books.map(b => b.title).sort());
  }
});

test("the seven works lead with their own volume’s journeys and keep their reading", () => {
  const { records } = packWorks(works, { worlds }).sections.pilgrims;
  for (const r of Object.values(records).filter(r => r.sheet)) {
    const data = tables(r.aid);
    assert.deepEqual(new Set(data.paths.map(p => sheet.books[p.bi].title)), new Set([r.title]));
    assert.ok(data.timeline.length && r.question && !data.chronology, r.id);
    assert.deepEqual(r.aid.sheets, [["narnia", sheet.name]]);
  }
});

test("a sheet from another group, a missing volume and a volume without a sheet are rejected", () => {
  const { subject, ...row } = works.entries.find(e => e.id === "prince-caspian");
  const maps = new Map(worlds.map(w => [w.id, w]));
  work(row, "row", maps);
  assert.throws(() => work({ ...row, group: "sprawl" }, "row", maps), /no companion sheet/);
  assert.throws(() => work({ ...row, sheet: "earthsea" }, "row", maps), /no companion sheet/);
  assert.throws(() => work({ ...row, book: "The Dark Tower" }, "row", maps), /ambiguous book/);
  const { sheet: _, ...loose } = row;
  assert.throws(() => work(loose, "row", maps), /book without a sheet/);
});

// Only the order and direction of places come from the books. A redrawn coast
// may move any of them as long as these relations hold.
test("Narnia keeps the directions and sequences the books give", () => {
  const west = ["Western Garden", "Caldron Pool", "Lamp-post", "Beavers’ Dam", "Beruna", "Cair Paravel"];
  const voyage = ["Cair Paravel", "Galma", "Terebinthia", "Seven Isles", "Felimath", "Narrowhaven", "Dragon Island",
    "Burnt Island", "Deathwater Island", "Duffers’ Island", "Dark Island", "Ramandu’s Island", "Silver Sea", "World’s End", "Aslan’s Country"];
  for (const list of [west, voyage]) assert.deepEqual([...list].sort((a, b) => x(a) - x(b)), list);
  const north = ["Harfang", "Ruined City", "Giant Bridge", "Marsh-wiggles’ Marsh", "Beruna", "Stone Table", "Stormness Pass",
    "Anvard", "Hermit’s House", "Tombs of the Ancient Kings", "Tashbaan", "Azim Balda"];
  assert.deepEqual([...north].sort((a, b) => y(a) - y(b)), north);
  const crew = sheet.books[2].routes.find(r => r.name === "Reepicheep").stops;
  assert.deepEqual(crew, voyage);
});

test("every Narnian place is on land unless its name says otherwise", () => {
  const inside = ([px, py], shape) => shape.reduce((odd, [ax, ay], i) => {
    const [bx, by] = shape.at(i - 1);
    return (ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax ? !odd : odd;
  }, false);
  const wet = Object.keys({ ...settlements, ...estimates }).filter(n => !sheet.land.coast.some(c => inside(at(n), c)));
  assert.deepEqual(wet.sort(), ["Glasswater Creek", "Silver Sea", "Where the Picture Opens", "World’s End"]);
});

test("the sheet says that its layout is its own", () => {
  assert.equal(sheet.geography.allEstimated, true);
  assert.match(sheet.geography.note, /this atlas’s own.*not copied from Pauline Baynes/);
});
