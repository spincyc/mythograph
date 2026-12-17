const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const { compile } = require("../tools/data");
const { buildCompactSearch, companions } = require("../tools/build");

// Exercise the reader's own folding, v5 decoder, ranking and first-page rendering.
// Stub the network and the finder controls.
const { worlds } = compile();
test("single-use names stay literal while repeated stops, book and alias references share the table", () => {
  const item = { name: "Bay", title: "Bay", geography: {}, places: { regions: {}, settlements: {} }, books: [
    { title: "Crossing", routes: [
      { name: "Guide", aliases: ["Pilot"], stops: ["Hill", "0"] },
      { name: "Return", stops: ["Hill", "Gate"] },
    ] },
  ] };
  const { t, r, g, a } = buildCompactSearch([item]);
  const hill = t.indexOf("Hill");
  assert.ok(hill >= 0);
  assert.deepEqual(g, [[hill, "0"], [hill, "Gate"]]);
  assert.equal(t.includes("Gate"), false);
  assert.deepEqual(r.at(-1), [0, [t.indexOf("Guide"), "Return"], 4, t.indexOf("Crossing")]);
  assert.deepEqual(a[0].slice(1).map(i => t[i]), ["Crossing", "Guide", "Pilot"]);
});

const comparisons = require("../data/comparisons.json");
const index = buildCompactSearch(worlds, comparisons);
assert.equal(index.v, 5);
const dom = { query: {}, matches: { classList: { remove() {} }, insertAdjacentHTML() {} } };
const context = vm.createContext({
  Cartography: require("../atlas/render/base"), AtlasLabels: {}, Journeys: {}, AtlasCanvas: {},
  document: { getElementById: (id) => dom[id] },
  fetch: async () => ({ ok: true, json: async () => index }),
});
for (const name of ["state", "search"]) {
  const filename = require.resolve("../atlas/reader/" + name);
  vm.runInContext(readFileSync(filename, "utf8"), context, { filename });
}
const MR = context._MR;
MR.worlds = worlds.map(({ id, name, title }) => ({ id, name, title }));
MR.atlasData = { _searchUrl: "data/search.json", ...companions({ bible: true, studies: true }) };

async function lookup(query) {
  dom.query.value = query;
  await MR.search();
  return MR.searchMatches;
}

test("the compact index round-trips every searchable visit in encounter order", async () => {
  const hits = (await MR.ensureSearchIndex()).filter(hit => hit.type === "Visit");
  let i = 0;
  for (const world of worlds) for (const book of world.books) for (const route of book.routes) {
    for (const stop of new Set(route.stops)) {
      const hit = hits[i++];
      assert.deepEqual([hit.item.id, hit.bookTitle, hit.routeName, hit.label, hit.stop],
        [world.id, book.title, route.name, stop, stop]);
    }
  }
  assert.equal(hits.length, i);
});

test("exact people, places and works lead the full index and Saul precedes Paul's alias", async () => {
  const [saul, paul] = await lookup("Saul");
  assert.equal(saul.track, "saul");
  assert.equal(paul.track, "paul");
  assert.equal(paul.matchedName, "via Saul");
  for (const [name, type, sheet] of [
    ["Fëanor", "Person", "middle-earth-genealogy"],
    ["Titus Groan", "Person", "gormenghast-genealogy"],
    ["Finis Africae", "Visit", "name-of-the-rose"],
    ["Ithaca", "Detail", "aeneid"],
    ["Gormenghast", "Collection", "gormenghast"],
    ["Titus Alone", "Book", "gormenghast"],
  ]) {
    const [top] = await lookup(name);
    assert.deepEqual([top.label, top.type, top.item.id], [name, type, sheet], name);
  }
  const aliases = await lookup("Ingoldo");
  assert.deepEqual(Array.from(aliases, (hit) => hit.label), ["Finarfin", "Finrod Felagund"]);
});

test("folding ligatures, accents and punctuation preserves ranked results and display names", async () => {
  for (const [query, spelling, label] of [
    ["Aegypt", "Ægypt", "The Ægypt Cycle"],
    ["Melnibone", "Melniboné", "Elric of Melniboné"],
    ["  GORMENGHAST. ", "Gormenghast", "Gormenghast"],
    ["Finis-Africae", "Finis Africae", "Finis Africae"],
    ["Kings Landing", "King’s Landing", "King's Landing"],
  ]) {
    const hits = await lookup(query);
    assert.ok(hits.some((hit) => hit.label === label), query);
    assert.deepEqual(hits, await lookup(spelling), query);
  }
});

test("Douay-Rheims addresses canonicalize leading zeros and respect verse bounds", async () => {
  for (const [query, expected] of [
    ["Gen 01:01", "GEN/1:1"],
    ["4 Kings 6:24", "2KI/6:24"],
    ["ACT 27:44", "ACT/27:44"],
  ]) {
    const [top] = await lookup(query);
    assert.equal(top.type, "Bible");
    assert.equal(top.code + "/" + top.cv, expected, query);
  }
  for (const bad of ["ACT 27:45", "Psalm 118:177", "Gen 00:01", "Gen 01:00"]) {
    assert.equal((await lookup(bad)).length, 0, bad);
  }
});

test("all eight Visual Studies rank first by title alongside the full catalogue", async () => {
  assert.equal(MR.atlasData.studies.length, 8);
  assert.equal(new Set(MR.atlasData.studies.map(([id]) => id)).size, 8);
  for (const [id, title] of MR.atlasData.studies) {
    const [top] = await lookup(title);
    assert.deepEqual([top.type, top.studyId, top.label], ["Study", id, title]);
  }
});

test("global search finds every comparative atlas by title and domain without loading witnesses", async () => {
  assert.equal(index.c.length, comparisons.atlases.length);
  assert.ok(Buffer.byteLength(JSON.stringify(index)) < 1_200_000);
  assert.equal(buildCompactSearch([]).c, undefined);
  for (const [i, { id, title, domain, question }] of comparisons.atlases.entries()) {
    assert.deepEqual(index.c[i], [id, title, index.d.indexOf(domain), question]);
    const [top] = await lookup(title);
    assert.deepEqual([top.type, top.compareId, top.label, top.item.name], ["Comparison", id, title, domain]);
  }
  for (const domain of comparisons.domains) {
    const expected = comparisons.atlases.filter(a => a.domain === domain).map(a => a.id);
    for (const query of [domain, ...domain.match(/[a-z]+/gi)]) {
      const page = (await lookup(query)).slice(0, 40);
      for (const id of expected) assert.ok(page.some(hit => hit.compareId === id), query + " / " + id);
    }
  }
  assert.ok((await lookup("duration of an enclosure")).some(hit => hit.compareId === "siege"));
  MR.searchFilterTitle = "Malazan";
  assert.ok(!(await lookup("time")).some(hit => hit.compareId));
  MR.searchFilterTitle = "";
});

test("selecting a comparison closes the finder and opens the lens without hydrating a sheet", async () => {
  let closed = false, opened;
  Object.assign(dom, { findScope: {}, searchAll: {}, searchWorld: {}, finder: { close() { closed = true; } } });
  MR.openCompare = id => { opened = id; };
  MR.bindSearchEvents();
  await lookup("Letters That Arrive Too Late");
  await dom.matches.onclick({ target: { closest: () => ({ dataset: { hit: "0" } }) } });
  assert.ok(closed);
  assert.equal(opened, "late-letters");
});

test("single-word and multi-word searches stay within the warm lookup budget", async (t) => {
  const queries = ["Saul", "Ithaca", "Gormenghast", "Feanor", "Finis Africae", "The Aeneid", "Moby Dick", "Names in shadow"];
  for (const query of queries) await lookup(query);
  const times = [], elapsed = [];
  for (let round = 0; round < 6; round++) {
    for (let i = 0; i < queries.length; i++) {
      const query = queries[(round + i) % queries.length];
      // Exclude time descheduled while other test files run in parallel.
      const start = process.threadCpuUsage();
      const before = performance.now();
      const hits = await lookup(query);
      elapsed.push(performance.now() - before);
      const { user, system } = process.threadCpuUsage(start);
      times.push((user + system) / 1000);
      assert.ok(hits.length, query);
    }
  }
  times.sort((a, b) => a - b);
  elapsed.sort((a, b) => a - b);
  const p95 = times[Math.ceil(0.95 * times.length) - 1];
  // The research scorer targets 15 ms. Allow 2× for CI variability and
  // this full reader path, including formatting the first page of hits.
  t.diagnostic(`Warm lookup median ${elapsed[elapsed.length / 2].toFixed(2)} ms, p95 CPU ${p95.toFixed(2)} ms`);
  assert.ok(p95 < 30, `warm lookup p95 exceeded 30 ms (${p95.toFixed(2)} ms)`);
});
