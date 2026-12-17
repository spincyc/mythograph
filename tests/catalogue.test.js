const test = require("node:test");
const assert = require("node:assert/strict");
const { curate } = require("../tools/library");
const { subjects } = require("../data/works/index.json");

// The catalogue needs only the public sheet headings and work register.
const worlds = require("../data/collection.json").maps.map(file => require("../data/" + file));
const entries = subjects.flatMap(({ id, file }) => require("../data/works/" + file).map(w => ({ ...w, subject: id })));
const source = { entries, subjects: Object.fromEntries(subjects.map(s => [s.id, s.label])) };
const offered = curate(source, worlds, { bible: true, studies: true, tours: true, taxonomy: true });

test("the opening page counts live collections and supplies a reading question for every plate", () => {
  const { catalogue, links } = offered;
  assert.equal(catalogue.works, entries.length);
  assert.equal(catalogue.tours, require("../data/tours.json").tours.length);
  assert.equal(catalogue.themes, require("../data/taxonomy.json").collections.length);
  assert.equal(catalogue.comparisons, require("../data/comparisons.json").atlases.length);
  assert.deepEqual(new Set(Object.keys(catalogue.questions)), new Set(worlds.map(w => w.title)));
  for (const e of offered.entries) assert.ok(e.question, e.id);
  for (const title of ["The Wire", "War and Peace"]) {
    const feature = offered.entries.find(e => e.title === title);
    assert.equal(feature.question, entries.find(w => w.id === feature.works[0][0]).question);
  }
  assert.match(catalogue.questions.Piranesi, /pages.*House/i);
  assert.equal(catalogue.questions.Piranesi, entries.find(w => w.id === "piranesi").question);
  assert.equal(catalogue.register, undefined);
  assert.equal(links.register.length, entries.length);
});

test("the on-demand list retains each work and question without shipping research commentary", () => {
  const { register, works } = offered.links;
  assert.deepEqual(register.map(r => r.id), entries.map(w => w.id));
  for (const [i, record] of register.entries()) {
    const work = entries[i];
    assert.equal(record.title, work.title);
    assert.equal(record.question, work.question);
    assert.equal(record.sheet, work.atlas || work.sheet);
    assert.ok(record.author && record.category);
    assert.ok(Object.keys(record).every(k => ["id", "title", "question", "author", "category", "sheet"].includes(k)));
    if (works[record.id]?.notes) assert.equal(record.sheet, undefined);
  }
  const selected = curate({ ...source, entries: [entries[0]] }, worlds);
  assert.equal(selected.catalogue, undefined);
  assert.equal(selected.links.register, undefined);
});

test("collection prompts travel with every companion title while individual works keep their own questions", () => {
  const prompts = require("../data/questions.json");
  assert.deepEqual(new Set(Object.keys(prompts)), new Set(entries.map(w => w.group)));
  for (const id of ["bible", "mahabharata"]) assert.equal(offered.entries.find(e => e.id === id).question, prompts[id]);
  assert.match(prompts["editorial-and-screen"], /Kay.*\?$/);
  const { companions, collections } = require("../data/taxonomy.json");
  for (const { id } of [...collections, ...companions]) assert.match(prompts[id], /\?$/, id);
  for (const w of worlds.filter(w => w.companion)) {
    assert.equal(offered.catalogue.questions[w.title], prompts[w.companion], w.id);
  }
  const holmes = entries.find(w => w.group === "sherlock-holmes");
  assert.notEqual(holmes.question, prompts[holmes.group]);
  assert.equal(offered.links.register.find(r => r.id === holmes.id).question, holmes.question);
});
