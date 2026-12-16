const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { collection } = require("../tools/bible");
const { generate, readGuides, bibleCounts } = require("../tools/guide");

const docs = readGuides();
const model = compile();
const bible = collection();

test("the public guides agree with the current release, including reviewed shelf identities", () => {
  const next = generate(docs, model, bible);
  for (const key of Object.keys(docs)) assert.equal(next[key], docs[key], "Run node tools/guide.js for " + key);
  assert.match(next.readme, /651 works.*reading list of 43.*32 subjects.*235 research groups.*261 works.*18 open a companion map.*73 open Bible books.*317.*10 forms/);
  assert.match(next.readme, /318 distinct selections.*709 local records/);
  assert.match(next.readme, /14 guided tours.*132 stops.*40 comparisons.*402 entries/);
  assert.match(next.readme, /\*\*8,561\*\*.*\*\*1,865\*\*.*\*\*28,488\*\*/);
  assert.match(next.bible, /173 itineraries.*1,709 visits.*1,301 proposed locations/);
  assert.match(next.readme, /173 itineraries and 425 shorter passage journeys/);
  assert.equal(next.representations.match(/^\| `/gm).length, 14);
});

test("the directory links every work to the reader, its JSON row and its own evidence", () => {
  const { entries, subjects } = model.works;
  const rows = docs.works.split("\n").filter(line => line.startsWith("| ["));
  assert.equal(rows.length, entries.length);
  assert.match(docs.works, /\| Timeline \| 651 \| [\d,]+ \|/);
  assert.match(docs.works, /\| Route maps \| 279 \| 8,561 \|/);
  assert.match(docs.works, /\| Concordance \| 83 \| [\d,]+ \|/);
  const byId = new Map(rows.map(line => [
    line.match(/\(https:\/\/spincyc\.github\.io\/mythograph\/#work\/([\w-]+)\)/)[1], line,
  ]));
  const listed = entries.filter(w => w.basis);
  for (const w of listed) assert.match(byId.get(w.id), /\| Reading list · (?:records|notices) \| — \| — \|/, w.id);
  const marks = entries.reduce((total, w) => total + (!w.basis && w.marks?.length || 0), 0);
  const total = marks.toLocaleString("en-US") + " selectable marks";
  assert.ok(docs.works.includes(total) && docs.readme.includes(total));
  for (const id of Object.keys(subjects)) {
    assert.ok(docs.works.includes(`](#subject-${id})`) && docs.works.includes(`<a id="subject-${id}"></a>`), id);
    const json = fs.readFileSync(path.join(__dirname, "../data/works", id + ".json"), "utf8").split("\n");
    const notes = fs.readFileSync(path.join(__dirname, "../docs/readings", id + ".md"), "utf8");
    for (const work of entries.filter(w => w.subject === id)) {
      const line = byId.get(work.id);
      assert.ok(line?.includes(`| ${work.author} |`), work.id);
      const [, file, n] = line.match(/\[Record\]\(\.\.\/data\/works\/([\w-]+)\.json#L(\d+)\)/);
      assert.equal(file, id);
      assert.ok(json[n - 1].includes(`"${work.id}"`), work.id);
      const anchor = "reading-" + String(work.guide).padStart(3, "0");
      const label = work.checks.length ? "Evidence" : "Group only";
      assert.ok(line.includes(`[${label}](readings/${id}.md#${anchor})`), work.id);
      assert.ok(notes.includes(`<a id="${anchor}"></a>`), work.id);
    }
  }
  assert.match(byId.get("reynard-triumphant"), /Reading list · records/);
  assert.doesNotMatch(byId.get("dead-souls"), /Bibliography only/);
});

test("each sheet has its own guide entry, and every timeline has a linked reading note", () => {
  for (const { id, geography: g } of model.worlds) {
    if (g.chart === "timeline") {
      const anchor = id.replace(/-timeline$/, "");
      assert.ok(docs.chronology.includes(`](#${anchor})`), id);
      assert.ok(docs.chronology.includes(`<a id="${anchor}"></a>`), id);
      assert.ok(docs.chronology.includes(`../data/${id}/geography.json`), id);
    }
    if (g.chart === "diagram") {
      // Both the form table and the collection index link the plate.
      assert.equal(docs.representations.split(`../data/${id}/map.json`).length, 3, id);
    } else if (["genealogy", "timeline"].includes(g.chart)) {
      assert.ok(docs.representations.includes(`../data/${id}/geography.json`), id);
    } else {
      assert.ok(docs.readme.includes(`data/${id}/map.json`), id);
    }
  }
});

test("regeneration repairs damaged counts but keeps local map captions and editorial directions", () => {
  const edited = {
    ...docs,
    readme: docs.readme.replace("28,005", "9").replace("Land (Polar)", "Land (polar view)"),
    works: "",
    representations: docs.representations.replace("2,524 events", "9 events"),
    bible: docs.bible.replace("173 itineraries", "9 itineraries"),
  };
  const note = "Silmaril & Rings of Power Provenance Graph";
  edited.representations = edited.representations.replace(note, "Editorial question");
  const result = generate(edited, model, bible);
  assert.equal(result.works, docs.works);
  assert.equal(result.readme, docs.readme.replace("Land (Polar)", "Land (polar view)"));
  assert.equal(result.representations, docs.representations.replace(note, "Editorial question"));
  assert.equal(result.bible, docs.bible);
  assert.throws(() => generate({ ...docs, chronology: docs.chronology.replace('id="iliad"', 'id="lost"') },
    model, bible), /chronology notes/);
});

test("a Bible journey needs consecutive distinct sites without a gap to draw a line", () => {
  const example = {
    books: [{ code: "A", chapters: [["a", "b"]], sections: [], relations: [], stations: [[0, null]] }],
    comparisons: [], entities: [{ at: [1, 2] }, { at: [1, 2] }, { at: [3, 4] }],
    travels: [[0, 1], [0, null, 2], [1, 2], [0, 2]].map((sites, j) => ({
      sections: [], stops: sites.map((site, i) => [0, "visit", site, "", j === 2 && i === 1 ? "gap" : undefined]),
    })),
  };
  const counts = bibleCounts(example);
  assert.equal(counts.unconnected, 3);
  assert.equal(counts.located, 1);
  assert.equal(counts.placed, 8);
});
