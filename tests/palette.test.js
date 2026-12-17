// Keep rendered group order, keyboard order and compact index targets in sync.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { buildCompactSearch } = require("../tools/build");
const { tours } = require("../data/tours.json");

function palette({ standalone = false } = {}) {
  const index = buildCompactSearch([], null, tours);
  const nodes = {};
  function control() {
    const attrs = {};
    return {
      dataset: {}, attrs,
      setAttribute(name, value) { attrs[name] = String(value); },
      removeAttribute(name) { delete attrs[name]; },
      classList: { add() {}, remove() {} },
      scrollIntoView() {},
      insertAdjacentHTML(where, html) { this.innerHTML += html; },
    };
  }
  const query = nodes.query = control();
  const matches = nodes.matches = control();
  const opened = [];
  nodes.finder = { open: true, close() { this.open = false; } };
  for (const id of ["searchAll", "searchWorld", "findScope"]) nodes[id] = control();
  if (standalone) nodes["tours-data"] = { textContent: JSON.stringify({ tours }) };
  const context = vm.createContext({
    Cartography: require("../atlas/render/base"), AtlasLabels: {}, Journeys: {}, AtlasCanvas: {},
    document: { getElementById: id => nodes[id], createElement: control },
    fetch: async () => ({ ok: true, json: async () => index }),
  });
  for (const name of ["state", "search"]) {
    const filename = require.resolve("../atlas/reader/" + name);
    vm.runInContext(fs.readFileSync(filename, "utf8"), context, { filename });
  }
  const reader = context._MR;
  reader.atlasData = standalone ? {} : { _searchUrl: "search.json" };
  reader.openTour = id => opened.push(id);
  reader.bindSearchEvents();
  async function lookup(value) {
    query.value = value;
    await reader.search();
    return reader.searchMatches;
  }
  return { reader, nodes, matches, lookup, index, opened, control };
}

test("tour titles and themes work in both editions without fetching the stops", async () => {
  for (const standalone of [false, true]) {
    const { reader, lookup, index, matches, opened } = palette({ standalone });
    assert.deepEqual(index.tours, tours.map(t => [t.id, t.title, t.theme]));
    for (const tour of tours) {
      const [first] = await lookup(tour.title);
      assert.equal(first.tourId, tour.id);
      assert.match(matches.innerHTML, /<h4[^>]*>Tours<\/h4>/);
      assert.ok((await lookup(tour.theme)).some(hit => hit.tourId === tour.id));
    }
    assert.equal((await lookup("guided tours")).length, tours.length);
    const [selected] = await lookup("The American Shadow-Atlas");
    await matches.onclick({ target: { closest: () => ({ dataset: { hit: "0" } }) } });
    assert.deepEqual(opened, [selected.tourId]);
    reader.searchFilterTitle = "Middle-earth";
    assert.equal((await lookup(selected.label)).length, 0);
  }
});

test("group by first-ranked hit and follow the visible order with the keyboard", async () => {
  const { reader, lookup, matches, nodes, index, control } = palette();
  reader.worlds = [{ id: "ship", title: "The crossing", name: "A chart" }];
  index.t = ["Shore", "Shore crew", "Shore party", "Shore birds"];
  index.v = 3; // Old indexes store one scalar label per row.
  index.r = [[0, 0, 7], [0, 1, 5], [0, 2, 3], [0, 3, 8]];
  index.c = [["coasts", "Along the shore", 0, "A landing?"]];
  index.d = ["Journeys"];
  const hits = await lookup("shore");
  const sections = Array.from(matches.innerHTML.matchAll(/<h4[^>]*>(.*?)<\/h4>/g), m => m[1]);
  assert.deepEqual(sections, ["Places", "People &amp; Groups", "Works", "Comparisons", "Tours"]);
  const buttons = Array.from(matches.innerHTML.matchAll(/data-hit="(\d+)"/g), ([, hit]) => ({
    ...control(), id: "result-" + hit, dataset: { hit },
  }));
  assert.deepEqual(buttons.map(b => hits[b.dataset.hit].label).slice(0, 4),
    ["Shore", "Shore birds", "Shore crew", "Shore party"]);
  matches.querySelectorAll = () => buttons;
  matches.querySelector = () => buttons[reader.searchKbIndex];
  const press = key => nodes.query.onkeydown({ key, target: nodes.query, preventDefault() {} });
  const current = () => nodes.query.attrs["aria-activedescendant"];
  assert.equal(current(), "result-0");
  await press("ArrowDown");
  assert.equal(current(), "result-3");
  await press("Home");
  await press("ArrowUp");
  assert.equal(current(), buttons.at(-1).id);
  await press("ArrowDown");
  assert.equal(current(), "result-0");
});

test("companion buttons preserve shelf identity including repeated kinds", () => {
  const { reader, nodes } = palette();
  const group = nodes.companions = { replaceChildren(...buttons) { this.children = buttons; } };
  reader.chartKeyFor = w => w.chart;
  reader.shelfItems = ["land", "timeline", "genealogy", "diagram", "diagram"].map((chart, id) =>
    ({ chart, id: String(id), name: "Reading " + id }));
  reader.data = reader.shelfItems[0];
  reader.selectCompanion = target => { reader.data = target; reader.renderCompanions(); };
  reader.renderCompanions();
  const last = group.children.at(-1);
  last.onclick();
  assert.equal(reader.data, reader.shelfItems.at(-1));
  assert.equal(group.children.at(-1), last);
  assert.equal(last.attrs["aria-pressed"], "true");
  assert.equal(group.children[0].attrs["aria-pressed"], "false");
  reader.shelfItems = [reader.data];
  reader.renderCompanions();
  assert.equal(group.hidden, true);
});

test("search ranges preserve order across base-36 boundaries, empty paths and literal labels", async () => {
  const { reader, lookup, index } = palette();
  reader.worlds = [{ id: "crossing", name: "Coast", title: "Coast" }];
  index.t = Array.from({ length: 42 }, (_, i) => "Name " + i);
  index.t.splice(35, 5, "Landing A", "Landing B", "Landing C", "Landing D", "Landing E");
  index.r = [[0, { ids: "2:2" }, 4, 1], [0, "z:1", 4, 1]];
  index.g = ["z:2 13", [], "12 z", ["Landing F", 36]];
  const hits = await lookup("Landing");
  assert.deepEqual(Array.from(hits, h => [h.routeName, h.stop]), [
    ["Name 2", "Landing A"], ["Name 2", "Landing B"], ["Name 2", "Landing C"], ["Name 2", "Landing E"],
    ["Name 4", "Landing D"], ["Name 4", "Landing A"], ["z:1", "Landing F"], ["z:1", "Landing B"],
  ]);
});

test("packed consecutive routes keep their book and stop order across empty paths", async () => {
  const { reader, lookup, index } = palette();
  index.v = 4;
  reader.worlds = [{ id: "island", name: "Ferry", title: "Island" }];
  index.t = ["First book", "Second book", "Empty", "South", "Return", "Landing"];
  index.r = [[0, [0, 1], 3], [0, [2, 3], 4, 0], [0, 4, 5, 1]];
  index.g = [[], [5], [5]];
  const hits = await lookup("Landing");
  assert.deepEqual(Array.from(hits, h => [h.bookTitle, h.routeName, h.stop]), [
    ["First book", "South", "Landing"], ["Second book", "Return", "Landing"],
  ]);
});
