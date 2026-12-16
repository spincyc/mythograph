const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compileWorks, forms, work } = require("../engine/works");
const { library } = require("../tools/data");
const { markKey, packWorks } = require("../tools/works");
const { readerCitations } = require("../tools/build");
const { cli } = require("../tools/cli");
const cite = require("../atlas/reader/cite");

const { corpus, worlds } = library({ vectorOnly: true });
const { index, sections } = corpus;
const records = Object.values(sections).flatMap(s => Object.values(s.records));
const byId = new Map(records.map(r => [r.id, r]));
const sheets = new Map(worlds.map(w => [w.id, w]));

test("every numbered guide has one work, in subject order, including late companions", () => {
  assert.equal(index.version, 1);
  assert.equal(Object.keys(index.subjects).length, 32);
  assert.deepEqual(Object.keys(sections), Object.keys(index.subjects));
  assert.equal(byId.size, 694);
  assert.deepEqual(index.entries.map(e => e.id), records.map(r => r.id));
  assert.equal(new Set(records.map(r => r.guide)).size, 694);
  assert.equal(records.filter(r => r.atlas).length, 261);
  assert.equal(records.filter(r => r.marks).length, 360);
  assert.equal(records.filter(r => !r.checks.length).length, 9);
  assert.deepEqual(new Set(index.entries.map(e => e.form)), new Set([...forms, "atlas", "bible", "listed"]));
  const roots = new Map(require("../data/taxonomy.json").collections.map(c => [c.id, c.title]));
  for (const r of records.filter(r => r.atlas)) assert.equal(sheets.get(r.atlas).title, roots.get(r.group), r.id);
  const canon = require("../data/bible/canon.json");
  assert.deepEqual(records.filter(r => r.bible).map(r => r.bible), canon.map(b => b.code));
  for (const [subject, section] of Object.entries(sections)) {
    const text = fs.readFileSync(path.join(__dirname, "../docs/readings", subject + ".md"), "utf8");
    const pages = text.split('<a id="reading-').slice(1);
    const rows = Object.values(section.records);
    assert.deepEqual(rows.map(r => r.guide), pages.map(p => Number(p.split('"')[0])), subject);
    for (const [i, r] of rows.entries()) {
      if (r.marks) assert.doesNotMatch(r.opening, /\b(?:dossier|blueprint|wave 42)\b/i, r.id);
      const anchor = subject + ".md#reading-" + pages[i].split('"')[0];
      assert.ok(r.guideUrl.endsWith("/docs/readings/" + anchor), r.id);
      for (const part of [r.title, ...r.field, ...(r.marks ? [r.question] : [])])
        assert.ok(pages[i].includes(part), anchor + " " + part);
    }
  }
  for (const entry of index.entries) {
    const r = sections[entry.subject].records[entry.id];
    for (const key of ["title", "author", "edition", "group", "atlas", "bible", "heading"])
      assert.equal(entry[key], r[key], entry.id + "." + key);
    assert.equal(entry.theme, r.field[0], entry.id);
    assert.equal(entry.form, r.basis ? "listed" : r.form || (r.atlas ? "atlas" : "bible"), entry.id);
    assert.ok(!("marks" in entry || "checks" in entry), entry.id);
    if (r.plate) assert.ok(corpus.studies[r.plate[0]], entry.id);
  }
});

test("every group keeps its original numbered evidence and its later decisions on the same checks", () => {
  const groups = Object.assign({}, ...Object.values(sections).map(s => s.groups));
  const early = require("../research/verification-v6/register.json");
  const late = require("../research/verification-v7/register.json");
  const originals = early.targets.flatMap(f => require("../" + f).works || []);
  const reviews = late.targets.flatMap(f => require("../" + f).reviews);
  assert.equal(Object.keys(index.groups).length, 235);
  assert.equal(Object.values(groups).flatMap(g => g.checks).length, 1383);
  assert.equal(Object.values(groups).flatMap(g => g.checks).filter(c => c.review).length, 565);
  for (const { id, title, checks, sources, target, readings } of originals) {
    const group = groups[id];
    assert.equal(index.groups[id], title, id);
    assert.ok(group.dossier.endsWith("/" + target), id);
    assert.deepEqual(group.sources, sources, id);
    assert.deepEqual(group.readings, readings, id);
    assert.equal(group.checks.length, checks.length, id);
    checks.forEach((check, i) => {
      for (const key of ["at", "finding", "refs", "verses"])
        assert.deepEqual(group.checks[i][key], check[key], id + "/" + (i + 1));
    });
  }
  for (const { id, check, at, decision, evidence, resolution, sources } of reviews) {
    const item = groups[id].checks[check - 1];
    assert.equal(item.at, at);
    assert.deepEqual(item.review, { decision, evidence, resolution, sources }, id + "/" + check);
  }
  for (const r of records) {
    const group = sections[r.subject].groups[r.group];
    for (const n of r.checks) {
      const item = group.checks[n - 1];
      assert.ok(item.refs.every(ref => group.sources[ref - 1]), r.id);
      if (r.bible) assert.ok(item.verses.every(v => v.startsWith(r.bible + " ")), r.id);
    }
  }
});

test("the schema rejects ambiguous identities, mixed destinations and malformed evidence", () => {
  const reading = require("../data/works/pilgrims.json")[0];
  const native = require("../data/works/memory.json").find(w => w.id === "piranesi");
  const [first, second] = reading.marks;
  const validate = patch => work({ ...reading, ...patch }, "example", sheets);
  assert.throws(() => validate({ id: "a/b" }), /invalid id/);
  assert.throws(() => validate({ form: "anything" }), /unknown reading form/);
  assert.throws(() => validate({ basis: "rumour" }), /unknown reading basis/);
  assert.throws(() => validate({ atlas: "piranesi" }), /unknown field/);
  assert.throws(() => validate({ checks: [0] }), /invalid check/);
  assert.throws(() => validate({ field: ["Topic", "Source", "file:///private"] }), /invalid field source/);
  assert.throws(() => validate({ marks: [first] }), /at least 2/);
  assert.throws(() => validate({ marks: [first, second.slice(0, 3)] }), /length 4/);
  assert.throws(() => validate({ marks: [first, [...second.slice(0, 3), "assumed"]] }), /unknown evidence/);
  assert.throws(() => validate({ marks: [first, [...first.slice(0, 2), "Reworded.", "reported"]] }), /duplicate/);
  assert.throws(() => work({ ...native, visit: "pages/missing" }, "example", sheets), /unknown visit/);
  assert.throws(() => work({ ...native, book: "Missing" }, "example", sheets), /missing or ambiguous book/);
  for (const [field, change] of [["id", { guide: 2 }], ["guide", { id: "other" }]]) {
    const subjects = [reading, { ...reading, ...change }].map((row, i) =>
      ({ id: "subject-" + i, label: "Example", file: [row] }));
    assert.throws(() => compileWorks("inline", { version: 1, subjects }, []), new RegExp(field + ": duplicate"));
  }
});

test("packing rejects missing works, stale check assignments and mismatched Bible books", () => {
  const single = r => ({ subjects: index.subjects, entries: [r] });
  const book = byId.get("bible-tob");
  const misdirected = { ...byId.get("the-hobbit"), atlas: "piranesi", book: "Piranesi" };
  assert.throws(() => packWorks(single(misdirected), { single: true, worlds }), /wrong atlas/);
  assert.throws(() => packWorks(single(book)), /incomplete corpus/);
  assert.throws(() => packWorks(single({ ...book, checks: [17] }), { single: true }), /assignment differs/);
  assert.throws(() => packWorks(single({ ...book, bible: "GEN" }), { single: true }), /wrong scripture/);
});

test("a mark address survives insertion and copy edits and round-trips through public citations", () => {
  for (const r of records.filter(r => r.marks)) {
    assert.deepEqual(r.keys, r.marks.map(markKey), r.id);
    assert.equal(new Set(r.keys).size, r.marks.length, r.id);
    for (const key of r.keys) assert.match(key, /^[a-z0-9-]+$/);
  }
  const r = byId.get("neuromancer");
  const [first, ...rest] = r.marks;
  const key = r.keys[0];
  assert.equal(key, "chapter-1-reverie-c556dff214");
  const addition = [first[0], "Another witness", first[2], first[3]];
  const marks = [addition, [...first.slice(0, 2), "Revised text.", "reported"], ...rest];
  const changed = packWorks({ subjects: index.subjects, entries: [{ ...r, marks }] }, { single: true });
  const keys = changed.sections.pilgrims.records[r.id].keys;
  assert.deepEqual(keys.slice(1), r.keys);
  assert.notEqual(keys[0], key);
  const route = "#work/" + r.id + "?mark=" + key;
  const item = { id: r.id, title: r.title, locator: first[0], revision: "1".repeat(40), route };
  assert.equal(cite(item).permalink, "https://spincyc.github.io/mythograph/" + route);
  for (const suffix of ["&step=1", "#other", "/private", "%2F"])
    assert.throws(() => cite({ ...item, route: route + suffix }), /citation route/);
});

test("--work keeps only one work, its native destination or figure, and any companion plate", t => {
  const select = id => {
    const argv = t.mock.property(process, "argv", [process.execPath, "build", "--work", id, "--vector-only"]);
    let options;
    cli("build", args => { options = args; });
    argv.mock.restore();
    assert.equal(options.work, id);
    const data = library(options);
    const { index, sections } = data.corpus;
    const r = byId.get(id);
    assert.deepEqual(index.entries.map(e => e.id), [id]);
    assert.deepEqual(Object.keys(index.subjects), [r.subject]);
    assert.deepEqual(Object.keys(index.groups), [r.group]);
    assert.deepEqual(Object.keys(sections), [r.subject]);
    assert.deepEqual(Object.keys(sections[r.subject].records), [id]);
    assert.deepEqual(sections[r.subject].records[id], r);
    assert.deepEqual(Object.keys(data.corpus.studies), r.plate ? [r.plate[0]] : []);
    return data;
  };
  const atlas = select("piranesi");
  assert.deepEqual(atlas.worlds.map(w => w.id), worlds.filter(w => w.title === sheets.get("piranesi").title).map(w => w.id));
  assert.equal(atlas.corpus.sections.memory.records.piranesi.visit, "pages/departure");
  const bible = select("bible-tob");
  assert.deepEqual(bible.worlds, []);
  assert.equal(bible.bible, true);
  assert.equal(bible.comparisons, false);
  assert.deepEqual(bible.corpus.sections.scripture.records["bible-tob"].checks, [40]);
  const play = select("hamlet");
  assert.deepEqual(play.worlds, []);
  assert.ok(!play.bible && !play.tours);
  assert.match(play.corpus.studies.hamlet, /<!doctype html>/i);
  assert.equal(library({ ids: ["piranesi"], vectorOnly: true }).corpus, undefined);
  assert.throws(() => library({ work: "piranesi", ids: ["piranesi"] }), /--work requires/);
  for (const work of ["", " ", false, null]) assert.throws(() => library({ work }), /--work requires/);
  assert.throws(() => library({ work: "missing-work", vectorOnly: true }), /Unknown work/);
});

test("a correction or mark edit alone changes the reader revision", () => {
  const r = byId.get("jipi-and-the-paranoid-chip");
  const one = packWorks({ subjects: index.subjects, entries: [r] }, { single: true });
  const revision = payload => readerCitations({ worlds: [], corpus: payload }, []).revision;
  const original = revision(one);
  const copy = structuredClone(one);
  assert.equal(revision(copy), original);
  const section = copy.sections[r.subject];
  const correction = section.groups[r.group].checks[r.checks[0] - 1].review;
  assert.equal(correction.decision, "correct");
  correction.resolution += " Revised.";
  assert.notEqual(revision(copy), original);
  const figure = structuredClone(one);
  figure.sections[r.subject].records[r.id].marks[0][2] += " Revised.";
  assert.notEqual(revision(figure), original);
});
