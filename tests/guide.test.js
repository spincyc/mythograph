const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { collection } = require("../tools/bible");
const { generate, readGuides, bibleCounts } = require("../tools/guide");
const { plan } = require("../tools/export");
const { siteBooks } = require("../tools/site-books");
const { destination } = require("../tools/library");

const docs = readGuides();
const model = compile();
const bible = collection();

test("the public guides agree with the current release, including reviewed shelf identities", () => {
  const next = generate(docs, model, bible);
  for (const key of Object.keys(docs)) assert.equal(next[key], docs[key], "Run node tools/guide.js for " + key);
  for (const w of model.worlds.filter(w => w.companion)) {
    assert.ok(next.readme.includes(`](data/${w.id}/map.json)`), w.id);
  }
  const collections = new Set(model.worlds.map(w => w.title));
  assert.ok(next.readme.includes(`**${collections.size} literary and screen collections**`));
  const places = model.works.entries.map(destination);
  const count = place => places.filter(p => p === place).length;
  assert.ok(next.readme.includes(`covers ${places.length} works in 32 subjects and 235 research groups. ${places.length - count(null)} of them have a drawing here`));
  assert.ok(next.readme.includes(`${count("sheet")} on atlas sheets, ${count("figure")} in individual figures and ${count("bible")} in the Bible reader. The other ${count(null)} `));
  assert.equal(count("study"), 0);
  // The front page links every sheet of the public site, and no other.
  const linked = [...next.readme.matchAll(/github\.io\/mythograph\/#([\w-]+)/g)].map(m => m[1]);
  assert.deepEqual(linked.sort(), [...siteBooks().sheets].sort());
  assert.doesNotMatch(next.readme, /\b0 in studies/);
  const local = model.worlds.reduce((n, w) => n + w.books.length, 0);
  assert.match(next.readme, new RegExp(`672 distinct selections.*${local} local records`));
  assert.match(next.readme, /14 guided tours.*132 stops.*40 comparisons.*399 entries/);
  const spatial = model.worlds.filter(w => ["land", "stars", "elevation"].includes(w.geography.chart));
  const spatialRoutes = spatial.flatMap(w => w.books.flatMap(b => b.routes));
  const spatialEntries = spatialRoutes.length;
  const spatialSingletons = spatialRoutes.filter(r => r.stops.length === 1).length;
  const spatialSheets = plan({ ...model, worlds: spatial }).reduce((n, row) => n + row.sheets, 0);
  assert.ok(spatialEntries >= 9000 && spatialSheets >= 33000);
  const fmt = n => n.toLocaleString("en-US");
  assert.match(next.readme, new RegExp(`\\*\\*Total\\*\\*.*\\*\\*${fmt(spatialEntries)}\\*\\*.*\\*\\*${fmt(spatialSingletons)}\\*\\*.*\\*\\*${fmt(spatialSheets)}\\*\\*`));
  assert.match(next.bible, /173 itineraries.*1,709 visits.*1,301 proposed locations/);
  assert.match(next.readme, /173 itineraries and 425 shorter passage journeys/);
  assert.equal(next.representations.match(/^\| `/gm).length, 15);
});

test("the research index gives every work its record, notes and data, and links only what the library can open", () => {
  const { entries, subjects } = model.works;
  const rows = docs.works.split("\n").filter(line => line.includes("](../data/works/"));
  assert.equal(rows.length, entries.length);
  const byId = new Map(entries.map(w => [w.id, w]));
  const lines = new Map();
  for (const id of Object.keys(subjects)) {
    assert.ok(docs.works.includes(`](#subject-${id})`) && docs.works.includes(`<a id="subject-${id}"></a>`), id);
    const json = fs.readFileSync(path.join(__dirname, "../data/works", id + ".json"), "utf8").split("\n");
    const notes = fs.readFileSync(path.join(__dirname, "../docs/readings", id + ".md"), "utf8");
    for (const line of rows.filter(line => line.includes(`](../data/works/${id}.json#L`))) {
      const [, n] = line.match(/\[Record\]\(\.\.\/data\/works\/[\w-]+\.json#L(\d+)\)/);
      const work = byId.get(json[n - 1].match(/"id": "([^"]+)"/)[1]);
      assert.ok(!lines.has(work.id) && work.subject === id, work.id);
      lines.set(work.id, line);
      assert.ok(line.includes(`| ${work.author} |`), work.id);
      const anchor = "reading-" + String(work.guide).padStart(3, "0");
      const label = work.checks.length ? "Evidence" : "Group only";
      assert.ok(line.includes(`[${label}](readings/${id}.md#${anchor})`), work.id);
      assert.ok(notes.includes(`<a id="${anchor}"></a>`), work.id);
      const open = line.match(/\[([^\]]+)\]\(https:\/\/spincyc\.github\.io\/mythograph\/#work\/([\w-]+)\)/);
      const kind = { figure: "Figure", sheet: "Atlas", study: "Study", bible: "Bible" }[destination(work)];
      // A link leads to the public site, so only a book that is there has one.
      const there = siteBooks().sheets.includes(work.atlas || work.sheet);
      assert.deepEqual(open?.slice(1), there ? [kind, work.id] : undefined, work.id);
      assert.ok(there || line.includes(`| ${kind || "—"}`), work.id);
      for (const [, file] of line.matchAll(/\]\(\.\.\/(data\/(?:plates|figures|bible)\/[^)]+)\)/g))
        assert.ok(fs.existsSync(path.join(__dirname, "..", file)), file);
    }
  }
  assert.match(lines.get("hamlet"), /\| Atlas · Study \|/);
  assert.equal(lines.size, entries.length);
  for (const w of entries.filter(w => w.basis)) assert.match(lines.get(w.id), /\| (?:Records|Notices) \|/, w.id);
});

test("each sheet has its own guide entry, and every timeline has a linked reading note", () => {
  for (const { id, geography: g } of model.worlds) {
    if (g.chart === "timeline") {
      const anchor = g.chronology?.anchor || (id.endsWith("-timeline") ? id.slice(0, -"-timeline".length) : id);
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

test("the chronology and family guides can point to a passage for every event, jump and person", () => {
  for (const { id, geography: g } of model.worlds) {
    const entries = g.chart === "timeline" ? [...g.events, ...(g.links || [])]
      : g.chart === "genealogy" ? g.nodes : [];
    for (const entry of entries) {
      const where = id + " " + (entry.id || entry.from + " to " + entry.to);
      assert.ok(entry.locator?.trim(), where);
      assert.ok(entry.refs?.length, where);
      for (const ref of entry.refs) assert.ok(g.sources[ref], where);
    }
  }
});

test("regeneration repairs damaged counts but keeps local map captions and editorial directions", () => {
  const edited = {
    ...docs,
    readme: docs.readme.replace(/[\d,]+ named regions/, "9 named regions").replace("Land (Polar)", "Land (polar view)"),
    works: "",
    representations: docs.representations.replace(/[\d,]+ events/, "9 events"),
    bible: docs.bible.replace("173 itineraries", "9 itineraries"),
  };
  assert.ok(edited.readme.includes("9 named regions"));
  assert.notEqual(edited.representations, docs.representations);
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

test("companion chronology notes follow their sources without changing the original essays", () => {
  const { companionNotes } = require("../tools/guide");
  const w = { id: "story-timeline", title: "Story", companion: "story", geography: {
    chronology: { basis: "Chapter order.", uncertainty: "Duration unknown.", refs: [1] },
    sources: ["https://example.org/a", "https://example.org/b"],
  } };
  const source = "An essay.\n";
  const text = companionNotes(source, [w]);
  assert.ok(text.startsWith(source));
  assert.match(text, /<a id="story"><\/a>/);
  assert.ok(text.includes("Duration unknown.") && text.includes("[Source 2](<https://example.org/b>)"));
  assert.equal(companionNotes(text, [w]), text);
  w.geography.standard = 4;
  w.geography.sources[0] = "A printed edition, III";
  w.geography.chronology.refs = [0, 1];
  const printed = companionNotes(source, [w]);
  assert.ok(printed.includes("Source 1 — A printed edition, III · [Source 2](<https://example.org/b>)"));
  assert.equal(companionNotes(printed, [w]), printed);
  w.geography.chronology.refs = [];
  assert.throws(() => companionNotes(source, [w]), /Missing chronology evidence/);
});

test("companion timelines may use custom IDs with optional chronology.anchor", () => {
  const { companionNotes, timelineAnchor } = require("../tools/guide");
  const custom = {
    id: "peace-chronology",
    title: "Peace",
    companion: "peace",
    geography: {
      chart: "timeline",
      chronology: { basis: "Memoir recollections.", uncertainty: "Dates inferred.", refs: [0] },
      sources: ["https://example.org/peace"],
    },
  };
  const anchored = {
    id: "latro-mist-scroll",
    title: "Soldier of the Mist",
    companion: "latro",
    geography: {
      chart: "timeline",
      chronology: { anchor: "latro-mist", basis: "Scroll entries.", uncertainty: "Latro forgets daily.", refs: [0] },
      sources: ["https://example.org/latro"],
    },
  };
  assert.equal(timelineAnchor(custom), "peace-chronology");
  assert.equal(timelineAnchor(anchored), "latro-mist");
  const out = companionNotes("Intro.\n", [custom, anchored]);
  assert.match(out, /<a id="peace-chronology"><\/a>\n## \[Peace\]\(\.\.\/data\/peace-chronology\/geography\.json\)/);
  assert.match(out, /<a id="latro-mist"><\/a>\n## \[Soldier of the Mist\]\(\.\.\/data\/latro-mist-scroll\/geography\.json\)/);
});
