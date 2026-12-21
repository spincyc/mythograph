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

function makeOval(cx, cy, rx, ry, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

function makeIndentedCoast(cx, cy, r, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    const mod = 1 + 0.42 * Math.sin(5 * a) + 0.25 * Math.cos(9 * a);
    return [cx + r * mod * Math.cos(a), cy + r * 0.7 * mod * Math.sin(a)];
  });
}

function makeOrganicBiome(x, y, s) {
  // Strongly non-convex C-shaped woodland patch (low rectFill and low solidity).
  return [
    [x, y], [x + 120 * s, y], [x + 120 * s, y + 28 * s],
    [x + 32 * s, y + 28 * s], [x + 32 * s, y + 92 * s],
    [x + 120 * s, y + 92 * s], [x + 120 * s, y + 120 * s], [x, y + 120 * s],
  ];
}

test("Gate 1: templated visit notes fail craftChecks and lose Track B print-citation credit", () => {
  const { craftChecks, trackBSources } = require("../tools/depth");
  const places = ["Aren", "Hissar", "Ehrlitan", "Pale", "Capustan", "Darujhistan", "Unta", "Malaz", "Letheras", "Kolanse"];
  const templatedVisits = places.map((pl, i) => ({
    place: pl,
    locator: `Ch. ${i + 1}`,
    refs: [0],
    note: i < 5
      ? `Fiddler passes through ${pl} during Chapter ${i + 1}.`
      : `Kalam reaches ${pl} (Book ${i + 1}).`,
  }));
  const bad = {
    id: "bad-visits",
    geography: { chart: "land", sources: ["Author, Novel (Press, 2000)"] },
    books: [{ sources: ["Author, Novel (Press, 2000)"], routes: [{ stops: places, refs: [0], visits: templatedVisits }] }],
  };
  assert.ok(craftChecks(bad).some(f => f.includes("templated visit notes")));
  // Boilerplate >= 40% visits earn zero per-visit print citation credit, leaving only the 1 bare edition.
  assert.equal(trackBSources(bad), 1);

  // Mixed sheet (6 boilerplate + 4 authored = 60%): boilerplate visits are excluded while authored visits still count.
  const authoredNotes = [
    "She burns the dispatches before the harbour watch boards the brig.",
    "The bridge collapses under the siege train during the spring thaw.",
    "He bargains with the toll-keeper for mules and winter boots.",
    "At dusk the garrison surrenders the outer gate without firing.",
  ];
  const mixed = structuredClone(bad);
  for (let i = 0; i < 4; i++) mixed.books[0].routes[0].visits[i].note = authoredNotes[i];
  assert.ok(craftChecks(mixed).some(f => f.includes("templated visit notes")));
  assert.equal(trackBSources(mixed), 4);

  // Clean authored visits pass craftChecks and earn full Track B print citation credit.
  const goodNotes = [
    ...authoredNotes,
    "They shelter in the ruined mill until the cavalry patrol rides east.",
    "The ferryman refuses coin and demands the sealed iron ring instead.",
    "Smoke rises from the granaries as the southern vanguard enters the valley.",
    "Two scouts retrieve the cached map from beneath the limestone cairn.",
    "Rain floods the causeway and forces the column onto the chalk ridge.",
    "The envoy delivers the treaty terms to the council at dawn.",
  ];
  const good = structuredClone(bad);
  good.books[0].routes[0].visits.forEach((v, i) => { v.note = goodNotes[i]; });
  assert.deepEqual(craftChecks(good), []);
  assert.equal(trackBSources(good), 10);

  // Co-located verbatim prose reused at the same place across acts is not flagged as a template.
  const colocated = structuredClone(good);
  for (let i = 0; i < 5; i++) {
    colocated.books[0].routes[0].visits[i].place = "Deep Nook";
    colocated.books[0].routes[0].visits[i].note = "Ariel hides the royal ship in the narrow inlet while the crew sleeps below hatches.";
  }
  assert.deepEqual(craftChecks(colocated), []);
});

test("Gate 2 & Gate 3: craftChecks catch over-subdivided floating blob coasts and rectangular biome patches", () => {
  const { craftChecks } = require("../tools/depth");
  const blobCoast = makeOval(700, 480, 320, 220, 140);
  const organicCoast = makeIndentedCoast(700, 480, 260, 140);
  const rectBiomes = [
    [[200, 200], [340, 200], [340, 310], [200, 310]],
    [[500, 300], [660, 300], [660, 420], [500, 420]],
  ];
  const organicBiomes = [makeOrganicBiome(200, 200, 1), makeOrganicBiome(500, 300, 1)];

  // Bad floating blob + rectangular biomes fail both checks.
  const badLand = {
    geography: { chart: "land" },
    land: { coast: [blobCoast], forests: rectBiomes, deserts: [] },
    books: [],
  };
  const badFindings = craftChecks(badLand);
  assert.ok(badFindings.some(f => f.includes("over-subdivided blob coastline")));
  assert.ok(badFindings.some(f => f.includes("rectangular biome patches")));

  // Good organic indented coastline + irregular biomes pass cleanly.
  const goodLand = {
    geography: { chart: "land" },
    land: { coast: [organicCoast], forests: organicBiomes, deserts: [] },
    books: [],
  };
  assert.deepEqual(craftChecks(goodLand), []);

  // Urban survey maps are exempt from both non-survey land geometry checks.
  const surveyLand = { ...badLand, geography: { chart: "land", survey: true } };
  assert.deepEqual(craftChecks(surveyLand), []);

  // Frame-bleeding continents (border edge >= 5% of perimeter) are not floating blobs.
  const frameBleed = [
    [350, -10], [1410, -10], [1410, 880],
    ...Array.from({ length: 120 }, (_, i) => {
      const t = i / 119;
      const a = Math.PI * 0.5 + t * Math.PI * 0.5;
      return [1410 + 1060 * Math.cos(a), -10 + 890 * Math.sin(a)];
    }),
  ];
  const bleedLand = { geography: { chart: "land" }, land: { coast: [frameBleed], forests: organicBiomes }, books: [] };
  assert.deepEqual(craftChecks(bleedLand), []);

  // Low-vertex oval (< 100 vertices) does not fail depth craftChecks.
  const lowVertOval = { geography: { chart: "land" }, land: { coast: [makeOval(700, 480, 320, 220, 40)], forests: organicBiomes }, books: [] };
  assert.deepEqual(craftChecks(lowVertOval), []);
});

test("Gate 4: redundantRegionalLandCheck flags duplicate same-group land sheets with 0 minZoom>1 places", () => {
  const { redundantRegionalLandCheck } = require("../tools/depth");
  const parent = {
    id: "world-main",
    geography: { chart: "land" },
    places: {
      settlements: { A: [100, 100, 9, 4, 1, 1], B: [200, 200, 9, 4, 1, 1], C: [300, 300, 9, 4, 0, 1.8], D: [400, 400, 9, 4] },
      details: { E: [150, 150, 2.2, "town"] },
      estimates: { F: [250, 250] },
    },
  };
  const redundantChild = {
    id: "world-region",
    geography: { chart: "land" },
    places: {
      settlements: { A: [100, 100, 9, 4, 1, 1], B: [200, 200, 9, 4, 1, 1], C: [300, 300, 9, 4], NewTown: [500, 500, 9, 4] },
      details: {},
      estimates: {},
    },
  };
  // 3/4 (75% >= 60%) overlap + 0 minZoom>1 places -> flagged.
  const hit = redundantRegionalLandCheck(redundantChild, [parent, redundantChild]);
  assert.ok(hit && hit.includes("redundant regional land map") && hit.includes("world-main"));
  // Parent itself is never flagged.
  assert.equal(redundantRegionalLandCheck(parent, [parent, redundantChild]), null);

  // Adding a compact-tuple minZoom > 1 settlement or detail clears the check.
  const withTupleZoom = structuredClone(redundantChild);
  withTupleZoom.places.settlements.NewTown = [500, 500, 9, 4, 0, 1.9];
  assert.equal(redundantRegionalLandCheck(withTupleZoom, [parent, withTupleZoom]), null);

  const withDetailZoom = structuredClone(redundantChild);
  withDetailZoom.places.details = { Ridge: [520, 520, 2.1, "pass"] };
  assert.equal(redundantRegionalLandCheck(withDetailZoom, [parent, withDetailZoom]), null);

  // Object-form minZoom > 1 also clears the check.
  const withObjZoom = structuredClone(redundantChild);
  withObjZoom.places.settlements.NewTown = { at: [500, 500], minZoom: 1.8 };
  assert.equal(redundantRegionalLandCheck(withObjZoom, [parent, withObjZoom]), null);

  // Distinct epoch / scaleJump rationale or urban survey exempts the child.
  const epochChild = { ...structuredClone(redundantChild), geography: { chart: "land", epoch: "First Age" } };
  assert.equal(redundantRegionalLandCheck(epochChild, [parent, epochChild]), null);
  const scaleChild = { ...structuredClone(redundantChild), geography: { chart: "land", scaleJump: "10x bay" } };
  assert.equal(redundantRegionalLandCheck(scaleChild, [parent, scaleChild]), null);
  const surveyChild = { ...structuredClone(redundantChild), geography: { chart: "land", survey: true } };
  assert.equal(redundantRegionalLandCheck(surveyChild, [parent, surveyChild]), null);

  // Low overlap (< 60%) passes cleanly (e.g., distinct continent or world).
  const distinctChild = {
    id: "world-other",
    geography: { chart: "land" },
    places: { settlements: { A: [100, 100, 9, 4], X: [200, 200, 9, 4], Y: [300, 300, 9, 4], Z: [400, 400, 9, 4] }, details: {}, estimates: {} },
  };
  assert.equal(redundantRegionalLandCheck(distinctChild, [parent, distinctChild]), null);
});

test("Loophole A: parenthetical boilerplate templates and stub phrases fail craftChecks", () => {
  const { boilerplateVisits, craftChecks, trackBSources, visitNoteSkeleton } = require("../tools/depth");
  const sk1 = visitNoteSkeleton("Siege of Pale (1163 BS) marks this stage of Gardens of the Moon · Ch. 2.");
  const sk2 = visitNoteSkeleton("Fall of Capustan (1164 BS, winter) marks this stage of Memories of Ice · Ch. 14.");
  assert.equal(sk1, sk2, "parenthetical clauses collapse into (<X>) without double-wrapping");
  assert.ok(sk1.includes("(<X>)") && !sk1.includes("(<<X>>)"), sk1);

  const stageVisits = Array.from({ length: 10 }, (_, i) => ({
    place: `Stage ${i + 1}`,
    locator: `Ch. ${i + 1}`,
    refs: [0],
    note: `Event ${i + 1} (Year ${1160 + i} BS, note ${i}) marks this stage of Volume One · Ch. ${i + 1}.`,
  }));
  const stageSheet = {
    id: "stage-template",
    geography: { chart: "timeline", sources: ["Author, Saga (Press, 2000)"] },
    books: [{ sources: ["Author, Saga (Press, 2000)"], routes: [{ stops: stageVisits.map(v => v.place), refs: [0], visits: stageVisits }] }],
  };
  assert.equal(boilerplateVisits(stageSheet).flaggedCount, 10);
  assert.ok(craftChecks(stageSheet).some(f => f.includes("templated visit notes")));
  assert.equal(trackBSources(stageSheet), 1);

  const anchorVisits = Array.from({ length: 10 }, (_, i) => ({
    place: `Beat ${i + 1}`,
    locator: `Ch. ${i + 1}`,
    refs: [0],
    note: `Beat ${i + 1} (c. ${1680 + i}): Unique lead ${i} anchors Ch. ${i + 1}, pp. ${10 + i} along the two-century cycle.`,
  }));
  const anchorSheet = {
    id: "anchor-template",
    geography: { chart: "timeline", sources: ["Author, Novel (Press, 2007)"] },
    books: [{ sources: ["Author, Novel (Press, 2007)"], routes: [{ stops: anchorVisits.map(v => v.place), refs: [0], visits: anchorVisits }] }],
  };
  assert.equal(boilerplateVisits(anchorSheet).flaggedCount, 10);
  assert.ok(craftChecks(anchorSheet).some(f => f.includes("templated visit notes")));
});

test("Loophole B: cross-route duplicate visits and genealogy node-note copy-paste fail craftChecks", () => {
  const { craftChecks, duplicateGenealogyNotes, duplicateVisits } = require("../tools/depth");
  const sharedNotes = [
    "Early death at the treeline proves the forest turns fear into flesh.",
    "Total eclipse strips away torchlight and exposes the living currents.",
    "They bargain with the harbour captain for a winter crossing east.",
    "The vault door yields only after the priest surrenders the silver seal.",
    "Ash drifts across the harbor as the rebel brig slips past the boom.",
  ];
  const uniqueNotes = [
    "She burns the ledgers before the watch breaks down the attic door.",
    "Two scouts retrieve the surveyor’s rod from the dry cistern.",
    "He crosses the salt flats on foot after the pack mule founders.",
    "The council splits over whether to open the sluice gates at dawn.",
    "Rain washes out the mountain road and strands the artillery train.",
  ];
  // 5 notes duplicated verbatim across 2 routes (10/15 = 67% >= 40%) -> fails craftChecks.
  const dupSheet = {
    id: "dup-routes",
    geography: { chart: "timeline", events: [] },
    books: [{
      routes: [
        { stops: sharedNotes.map((_, i) => `e${i}`), visits: sharedNotes.map((note, i) => ({ place: `e${i}`, note })) },
        {
          stops: [...sharedNotes, ...uniqueNotes].map((_, i) => `e${i}`),
          visits: [...sharedNotes, ...uniqueNotes].map((note, i) => ({ place: `e${i}`, note })),
        },
      ],
    }],
  };
  const dv = duplicateVisits(dupSheet);
  assert.equal(dv.total, 15);
  assert.equal(dv.dupCount, 10);
  assert.ok(craftChecks(dupSheet).some(f => f.includes("duplicate visit notes across routes/stops")));

  // Genealogy visits copying nodes[*].note verbatim (> 25% on >= 4 visits) -> fails craftChecks.
  const genNodes = [
    { id: "n1", name: "Alpha", note: "Founder of the northern line who forged the iron treaty." },
    { id: "n2", name: "Beta", note: "Second heir who broke the pact during the siege." },
    { id: "n3", name: "Gamma", note: "Youngest sibling exiled beyond the frozen strait." },
    { id: "n4", name: "Delta", note: "Adopted ward who recovered the broken standard." },
  ];
  const badGen = {
    id: "dup-gen",
    geography: {
      chart: "genealogy",
      nodes: genNodes,
      edges: [{ from: "n1", to: "n2", kind: "parent" }, { from: "n2", to: "n3", kind: "parent" }, { from: "n3", to: "n4", kind: "adoptive" }],
    },
    books: [{
      routes: [{
        stops: ["n1", "n2", "n3", "n4"],
        visits: genNodes.map(n => ({ place: n.id, note: n.note })),
      }],
    }],
  };
  assert.equal(duplicateGenealogyNotes(badGen).matched, 4);
  assert.ok(craftChecks(badGen).some(f => f.includes("duplicate route/genealogy notes")));

  const goodGen = structuredClone(badGen);
  goodGen.books[0].routes[0].visits.forEach((v, i) => { v.note = `Scene-specific action ${i + 1} during chapter ${i + 2}.`; });
  assert.equal(duplicateGenealogyNotes(goodGen).matched, 0);
  assert.deepEqual(craftChecks(goodGen), []);
});

test("Loophole C: inset rectangles cannot hide floating blobs, and pebble-island oval clusters fail craftChecks", () => {
  const { craftChecks, floatingBlobCoastStats, pebbleIslandCoastStats } = require("../tools/depth");
  // Large 4-vertex inset rectangle (area = 300,000, Q = 0.78? No, 600x500 -> Q = 0.779, S = 1, N = 4 < 100)
  // plus a smaller (area ~ 80,000) N=120 floating blob landmass: blob MUST still be caught!
  const insetRect = [[100, 100], [700, 100], [700, 600], [100, 600]];
  const hiddenBlob = makeOval(1050, 500, 180, 140, 120);
  const maskedLand = {
    geography: { chart: "land" },
    land: { coast: [insetRect, hiddenBlob], forests: [], deserts: [] },
    books: [],
  };
  const stats = floatingBlobCoastStats(maskedLand);
  assert.ok(stats && stats.N === 120 && stats.floating && stats.Q >= 0.70 && stats.S >= 0.93);
  assert.ok(craftChecks(maskedLand).some(f => f.includes("over-subdivided blob coastline")));

  // 14 tiny floating smooth ovals (area ~ 450, N = 20) -> caught by pebbleIslandCoastStats & craftChecks.
  const pebbles = Array.from({ length: 14 }, (_, i) =>
    makeOval(150 + (i % 7) * 140, 200 + Math.floor(i / 7) * 200, 14, 10, 20),
  );
  const pebbleLand = {
    geography: { chart: "land" },
    land: { coast: [makeIndentedCoast(700, 650, 240, 140), ...pebbles], forests: [], deserts: [] },
    books: [],
  };
  const pStats = pebbleIslandCoastStats(pebbleLand);
  assert.equal(pStats.pebbleCount, 14);
  assert.equal(pStats.share, 1);
  assert.ok(craftChecks(pebbleLand).some(f => f.includes("pebble-island oval clusters")));

  // Small angular islands (N = 8 < 16) are NOT flagged as over-subdivided oval pebbles.
  const angularIslets = Array.from({ length: 14 }, (_, i) =>
    makeOval(150 + (i % 7) * 140, 200 + Math.floor(i / 7) * 200, 14, 10, 8),
  );
  const cleanIslets = {
    geography: { chart: "land" },
    land: { coast: [makeIndentedCoast(700, 650, 240, 140), ...angularIslets], forests: [], deserts: [] },
    books: [],
  };
  assert.equal(pebbleIslandCoastStats(cleanIslets).pebbleCount, 0);
  assert.deepEqual(craftChecks(cleanIslets), []);
});
