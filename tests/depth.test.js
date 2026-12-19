const assert = require("node:assert/strict");
const { test } = require("node:test");
const { floors, evaluate, measure, pct, thresholds } = require("../tools/depth");
const { weakDomain, weakLinks } = require("../tools/citation-domains");
const reference = require("../research/depth-reference.json");

test("the depth report counts failing sheets once and rejects a moving reference", () => {
  const { report } = require("../tools/depth-report");
  const current = require("../research/depth-audit.json");
  const { sheets, pass, P0, P1, P2 } = current.counts;
  const same = report(current, current, current);
  assert.ok(same.includes(`| Current inventory | ${sheets} | ${pass} | ${sheets - pass} | ${P0} | ${P1} | ${P2} |`));
  assert.ok(!same.includes("## Changed sheets"));
  assert.equal(P0 + P1 + P2 + pass, sheets);
  const changed = structuredClone(current);
  changed.sheets[0].metrics.stops++;
  assert.ok(report(current, current, changed).includes("`" + changed.sheets[0].sheet + "`"));
  assert.throws(() => report(current, current, { ...current, thresholds: {} }), /Different reference/);
});

test("historical comparisons use the frozen 288 and floor indices", () => {
  assert.equal(pct([6, 1, 9, 2], 0.25), 2);
  assert.equal(pct([], 0.25), 0);
  assert.equal(pct([4], 1), 4);
  assert.deepEqual(Object.values(thresholds(reference.sheets)).map(t => [t.count,t.p10,t.p25]),
    [[82,47096,74602], [28,37642,40861], [58,46292,53907], [72,17006,23148], [38,80717,203295], [10,24204,42365]]);
});

test("high values cannot compensate for a missing layer or hide a box coastline", () => {
  const land = { routes: 80, stops: 40, passages: 18, sources: 5, relief: 0, coastVertices: [20,4] };
  const result = evaluate(land, floors("land", land));
  assert.deepEqual(result.failed, ["relief: 0 < 6", "coastVertices: 4 < 5"]);
  assert.equal(result.depthScore, 4.8 / 6);
  assert.deepEqual(evaluate(land, floors("land", { survey: true })).failed, ["stops: 40 < 60", "passages: 18 < 30"]);
  assert.equal(evaluate({ ...land, relief: 6, coastVertices: [] }, floors("land", land)).depthScore, 1);
});

test("braids use strands, and either timeline journey floor suffices", () => {
  const clock = { events: 28, tracks: 3, links: 4, sources: 6, routes: 4, stops: 40, strands: 2 };
  assert.equal(evaluate(clock, floors("timeline:clock")).depthScore, 1);
  assert.deepEqual(evaluate(clock, floors("timeline:braid")).failed, ["strands: 2 < 3"]);
  assert.equal(evaluate({ ...clock, stops: 39 }, floors("timeline")).failed.length, 1);
  assert.equal(evaluate({ ...clock, stops: 39, routes: 5 }, floors("timeline")).depthScore, 1);
});

test("every family floor counts, including the layers inside analytical diagrams", () => {
  for (const chart of ["stars", "elevation", "genealogy", "diagram:board"]) {
    const limits = floors(chart);
    assert.equal(evaluate(limits, limits).depthScore, 1);
    for (const key of Object.keys(limits))
      assert.equal(evaluate({ ...limits, [key]: limits[key] - 1 }, limits).failed.length, 1);
  }
  const w = { id: "sample", geography: { chart: "diagram", archetype: "itinerary",
    sources: ["A","B","C","D"], spec: { stations: [1,2,3], travelers: [1], panels: [1] } },
    books: [{ routes: [], sources: ["https://sparknotes.com/guide"] }] };
  const row = measure(w, 30000);
  assert.deepEqual(row.weak, w.books[0].sources);
  assert.deepEqual(evaluate(row.metrics, floors(row.archetype, row.metrics)).failed,
    ["layers.stations: 3 < 4", "layers.samples: 0 < 1"]);
});

test("a compact genealogy must match the original lower decile on every graph dimension", () => {
  const rows = reference.sheets.filter(s => s.chart === "genealogy");
  const graph = Object.fromEntries(["nodes", "unions", "houses", "edges"].map(k =>
    [k, pct(rows.map(s => s.metrics[k]), 0.1)]));
  const metrics = { dirBytes: 27000, edgeKinds: 2, ...graph };
  assert.deepEqual(floors("genealogy", metrics), { nodes: graph.nodes, edges: graph.edges, edgeKinds: 2, sources: 6, ...graph });
  assert.equal(floors("genealogy", { ...metrics, unions: graph.unions - 1 }).dirBytes, 28672);
});

test("citation exclusions respect DNS boundaries, paths and primary author posts", () => {
  assert.equal(weakDomain("https://www.Goodreads.com./en/book%2Fshow/23"), "goodreads.com/book/show/");
  assert.equal(weakDomain("https://www.goodreads.com/author_blog_posts/123"), null);
  assert.equal(weakDomain("https://notreddit.com/?site=reddit.com"), null);
  assert.equal(weakDomain("First edition, book II"), null);
  assert.deepEqual(weakLinks("Preface https://example.org/a with https://reddit.com/b and https://sparknotes.com/c"),
    ["https://reddit.com/b", "https://sparknotes.com/c"]);
  assert.deepEqual(weakLinks("See (en.wikipedia.org), old.reddit.com/r/books and //SparkNotes.com/novel"),
    ["en.wikipedia.org", "old.reddit.com/r/books", "//SparkNotes.com/novel"]);
  assert.deepEqual(weakLinks("goodreads.com/book/show/5 and goodreads.com/author_blog_posts/46"),
    ["goodreads.com/book/show/5"]);
  assert.equal(weakDomain("(see notes)"), null);
  assert.equal(weakLinks("(https://reddit.com)").length, 1);
  assert.deepEqual(weakLinks("https://example.org/?site=reddit.com, notgradesaver.com, editor@reddit.com, reddit.com.example.io"), []);
});

test("priority combines capped structural scores, historical bands and explicit stub rules", () => {
  const { classify } = require("../tools/depth");
  function rank(ch, values, origin = "new", weak = []) {
    const metrics = { dirBytes: 100000, survey: false, ...values };
    const row = { chart: ch.split(":")[0], archetype: ch, metrics, weak };
    return classify(row, origin, { p10: 1000, p25: 2000 }, evaluate(metrics, floors(ch, metrics)));
  }
  const board = { spec: 50, sources: 4 };
  assert.equal(rank("diagram:board", board).status, "pass");
  assert.equal(rank("diagram:board", { ...board, dirBytes: 999 }).priority, "P0");
  assert.equal(rank("diagram:board", { ...board, dirBytes: 1000 }).priority, "P1");
  assert.equal(rank("diagram:board", { ...board, dirBytes: 2000 }).status, "pass");
  assert.equal(rank("diagram:board", { ...board, sources: 3 }, "orig").priority, "P2");
  assert.equal(rank("diagram:board", { ...board, sources: 2 }, "orig").priority, "P1");
  assert.equal(rank("diagram:board", { ...board, spec: 24 }).priority, "P0");
  assert.equal(rank("diagram:board", board, "new", ["https://www.reddit.com/r/books"]).priority, "P2");
  assert.equal(rank("genealogy", { routes: 0, stops: 0, nodes: 18, edges: 11, edgeKinds: 3, sources: 6 }).status, "pass");
  assert.equal(rank("land", { routes: 2, survey: true, stops: 60, passages: 30, sources: 5 }).priority, "P0");
  assert.equal(rank("stars", { routes: 10, stops: 45, passages: 0, sources: 0 }).priority, "P1");
  assert.equal(rank("stars", { routes: 10, stops: 44, passages: 0, sources: 0 }).priority, "P0");
});

test("padding a floor with repeated routes, unlocated hops, sources or identical marks fails", () => {
  const { integrity } = require("../tools/depth");
  const route = { stops: ["a", "b", "c"] };
  const w = { geography: { sources: ["Book one", "Book one"] },
    books: [{ routes: [route, route, { stops: ["b", "c"] }] }] };
  const required = { sources: 2, routes: 3, stops: 8 };
  assert.deepEqual(integrity(w, required, required),
    ["distinct sources: 1 < 2", "distinct routes: 1 < 3", "distinct stops: 3 < 8"]);
  w.geography.spec = Array(50).fill({ mark: "dot" });
  assert.equal(integrity(w, { spec: 50 }, { spec: 50 }).length, 2);
});

test("repeating a journey across volumes counts only with separate evidence", () => {
  const { integrity } = require("../tools/depth");
  const trip = chapter => ({ stops: ["port", "road", "court"],
    visits: [1, 2, 3].map(page => ({ locator: chapter + ", p. " + page })) });
  const w = { geography: { sources: [] }, books: [
    { routes: [trip("Book I")] }, { routes: [trip("Book I")] },
  ] };
  const counts = { routes: 2, stops: 6 };
  assert.deepEqual(integrity(w, counts, counts), ["distinct routes: 1 < 2", "distinct stops: 3 < 6"]);
  assert.deepEqual(integrity(w, counts, { routesOrStops: [2, 6] }), ["distinct journeys: 1 < 2 and stops: 3 < 6"]);
  w.books[1].routes[0] = trip("Book II");
  assert.deepEqual(integrity(w, counts, counts), []);
});

test("a short-story reduction needs evidence for exactly one complete story below 15,000 words", () => {
  const { storyFloors } = require("../tools/depth");
  const proof = { work: "tale", form: "short story", words: 14999, edition: "Example edition",
    evidence: "Word count of the complete text", minimum: { routes: 3 } };
  const attempt = (entry, ids = ["tale"], sheets = 1) => storyFloors({ ...proof, ...entry },
    { id: "sheet", books: [{}] }, ids.map(id => ({ id })), sheets, { routes: 8, sources: 5 });
  assert.deepEqual(attempt({}), { routes: 3, sources: 5 });
  for (const invalid of [{ words: 15000 }, { words: 0 }, { form: "novel" }, { evidence: "" },
    { evidence: "https://reddit.com/r/books" }, { minimum: { sources: 1 } }])
    assert.throws(() => attempt(invalid), /Invalid short-story/);
  assert.throws(() => attempt({}, ["tale", "sequel"]), /Invalid short-story/);
  assert.throws(() => attempt({}, ["tale"], 2), /Invalid short-story/);
  const limits = { p10: 47096, p25: 74602 };
  for (const [dirBytes, status] of [[47095, "stub"], [74601, "thin"], [74602, "pass"]]) {
    const metrics = { routes: 3, sources: 5, dirBytes };
    const row = { chart: "land", archetype: "land", metrics, weak: [] };
    const ranked = require("../tools/depth").classify(row, "new", limits, evaluate(metrics, attempt({})), proof);
    assert.equal(ranked.depthScore, 1);
    assert.equal(ranked.status, status);
  }
});

test("known reading gaps keep even a well-populated sample open for review", () => {
  const { coverage, classify } = require("../tools/depth");
  const table = "## Open narrative coverage\n| Sheets | Missing |\n| --- | --- |\n| `sample`, `map` | Chapter 2 onward |";
  const ids = new Set(["sample", "map"]);
  const gaps = coverage(table, ids);
  const metrics = { spec: 72, sources: 9, dirBytes: 60000 };
  const result = evaluate(metrics, floors("diagram:board"));
  result.failed.push("reading access: " + gaps.get("sample"));
  const row = { chart: "diagram", archetype: "diagram:board", weak: [], metrics };
  const recorded = classify(row, "new", { p10: 17006, p25: 23148 }, result);
  assert.equal(recorded.depthScore, 1);
  assert.equal(recorded.status, "thin");
  assert.deepEqual(recorded.deficits, ["reading access: Chapter 2 onward"]);
  assert.throws(() => coverage(table, new Set(["map"])), /Unknown/);
  assert.throws(() => coverage(table.replace("`map`", "`sample`"), ids), /repeated/);
});

test("recursive directoryBytes includes nested books/*.json files", () => {
  const path = require("node:path");
  const { directoryBytes } = require("../tools/depth");
  const blueGreen = path.resolve(__dirname, "../data/solar-blue-green");
  assert.ok(directoryBytes(blueGreen) > 130000, "solar-blue-green includes books/*.json");
});

test("scopeCoverage accepts a diagram:board covering all 44 letters and Compiler’s Note", () => {
  const { scopeCoverage } = require("../tools/depth");
  const marks = Array.from({ length: 44 }, (_, i) => ({ mark: "dot", locator: "Letter " + (i + 1) }));
  marks.push({ mark: "card", title: "Compiler’s Note", locator: "Compiler’s Note" });
  const board = { id: "sorcerers-house-letters", geography: { chart: "diagram", archetype: "board", spec: marks }, books: [] };
  assert.deepEqual(scopeCoverage(board, {}, "sorcerers-house"), []);
  const missingNote = { ...board, geography: { ...board.geography, spec: marks.slice(0, 44) } };
  assert.deepEqual(scopeCoverage(missingNote, {}, "sorcerers-house"), ["letter coverage: missing Compiler’s Note"]);
  const missingLetters = { ...board, geography: { ...board.geography, spec: marks.slice(0, 20) } };
  assert.ok(scopeCoverage(missingLetters, {}, "sorcerers-house").some(d => d.includes("20 < 44")));
});

test("semantic craftChecks catch micro-primitives, duplicate notes, fake presets, and orphans", () => {
  const { craftChecks, floors, classify, evaluate } = require("../tools/depth");
  const tinyRect = { points: [[0, 0], [10, 0], [10, 10], [0, 10]] };
  const elev = { geography: { chart: "elevation", structures: Array(20).fill(tinyRect) }, books: [] };
  assert.ok(craftChecks(elev).some(f => f.includes("micro-primitive")));
  const briefFloors = floors("elevation", { brief: true });
  assert.equal(briefFloors.structures, undefined);
  const briefRow = { chart: "elevation", archetype: "elevation", metrics: { brief: true, routes: 4, stops: 16, passages: 8, sources: 5, dirBytes: 12000 }, weak: [] };
  assert.equal(classify(briefRow, "new", { p10: 80000, p25: 200000 }, evaluate(briefRow.metrics, briefFloors)).status, "pass");

  const dupTl = {
    geography: {
      chart: "timeline",
      events: [{ id: "e1", t: 1, worldT: 1, note: "Same note." }, { id: "e2", t: 2, worldT: 2, note: "Other note." }],
      dynamic: { presets: [{ id: "unrolled", label: "Diegetic Story Order (Unrolled)", projection: "unrolled" }] },
    },
    books: [
      { routes: [{ stops: ["e1", "e2"], visits: [{ note: "Same note." }, { note: "Other note." }] }] },
      { routes: [{ stops: ["e1", "e2"], visits: [{ note: "Same note." }, { note: "Other note." }] }] },
    ],
  };
  const tlFindings = craftChecks(dupTl);
  assert.ok(tlFindings.some(f => f.includes("duplicate route/timeline notes")));
  assert.ok(tlFindings.some(f => f.includes("fake unrolled preset")));

  const gen = {
    geography: {
      chart: "genealogy",
      nodes: [{ id: "a" }, { id: "b" }, { id: "c", note: "Unlinked." }, { id: "d", note: "Deliberately isolated." }],
      edges: [{ from: "a", to: "b", kind: "parent" }],
    },
    books: [],
  };
  assert.deepEqual(craftChecks(gen), ["craft: 1 orphaned node (c)"]);
});
