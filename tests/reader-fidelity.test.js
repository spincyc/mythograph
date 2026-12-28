const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { library } = require("../tools/data");
const { renderHTML } = require("../tools/build");
const { shelfCounts } = require("../tools/inventory");
const layout = require("../atlas/render/timeline-layout");

test("shelves count titles once, distinguish seasons, keep overviews apart and cite only their own sources", () => {
  const data = library({
    vectorOnly: true,
    ids: ["earthsea", "earthsea-timeline", "dark-winden", "dark-timeline", "ulysses", "ulysses-timeline"],
  });
  const model = JSON.parse(renderHTML(data).match(/id="atlas-data">([^<]+)<\/script>/)[1]);
  const counts = shelfCounts(data.worlds);
  assert.deepEqual(counts.Earthsea, { book: 6 });
  assert.deepEqual(counts.Dark, { season: 3 });
  assert.deepEqual(counts.Ulysses, { overview: 1, part: 5 });
  const sources = model.worlds.flatMap((w) => [w.geography.sources, ...w.books.map((b) => b.sources)]).flat();
  assert.ok(Object.keys(model.citations).length > 0);
  assert.ok(Object.keys(model.citations).every((url) => sources.includes(url)));
  assert.ok(Object.values(model.citations).some((c) => c.type === "primary" && /Ulysses, episode 18/.test(c.label)));
});

test("every timeline stop resolves to a scene with an indexable volume, part or season", () => {
  const data = path.join(__dirname, "../data");
  for (const id of fs.readdirSync(data).filter((s) => s.endsWith("-timeline"))) {
    const read = (file) => JSON.parse(fs.readFileSync(path.join(data, id, file), "utf8"));
    const books = read("map.json").books.map(read);
    const titles = new Set(books.map((b) => b.title));
    const geo = read("geography.json");
    if (!geo.events) {
      for (const book of books) {
        for (const route of book.routes) {
          for (const visit of route.visits || []) {
            assert.ok(visit.locator && visit.refs?.length, id + " / " + visit.id);
          }
        }
      }
      continue;
    }
    const events = new Map(geo.events.map((e) => [e.name, e]));
    for (const book of books) {
      if (book.unit === "overview") {
        assert.ok(geo.events.every((e) => e.books.includes(book.title)), id);
        assert.deepEqual(new Set(book.routes[0].stops), new Set(events.keys()), id);
      }
      for (const route of book.routes) {
        for (const stop of route.stops) {
          assert.ok(events.get(stop)?.books?.some((title) => titles.has(title)), id + " / " + stop);
        }
      }
    }
    if (geo.archetype !== "braid") continue;
    for (const thread of layout.prepare(geo).ribbons) {
      for (let i = 1; i < thread.pts.length; i++) {
        assert.ok(thread.pts[i][0] >= thread.pts[i - 1][0], id + " / " + thread.id + " goes backwards");
      }
    }
  }
});

test("diagram notes have no clipped text or unresolvable bibliography links", () => {
  const data = path.join(__dirname, "../data");
  const { discoverMaps } = require("../engine/spec");
  for (const file of discoverMaps()) {
    const dir = path.dirname(path.join(data, file));
    const read = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    const spec = read("map.json");
    for (const part of [spec.geography, ...spec.books]) {
      const page = read(part);
      if (!/-(genealogy|timeline)\//.test(file)) continue;
      assert.doesNotMatch(JSON.stringify(page), /(?:…|\.\.\.)"/, file + " / " + part);
      for (const entry of page.events || page.nodes || page.routes || []) {
        for (const i of entry.refs || []) assert.ok(page.sources[i], file + " / " + entry.name);
      }
    }
  }
});

test("every published event, link and identity has a passage and source in its own sheet", () => {
  const { compile, discoverMaps } = require("../engine/spec");
  const maps = discoverMaps();
  const ids = maps.map((p) => p.split("/")[0]).filter((id) => /-(timeline|genealogy)$/.test(id));
  const diagrams = compile({ ids }).worlds;
  const orderIds = maps.map((p) => p.split("/")[0]).filter((id) => /-(timeline|letters)$/.test(id));
  const orders = new Set(compile({ ids: orderIds }).worlds
    .filter((w) => w.geography.chart === "timeline" || w.geography.chart === "elevation" || w.geography.archetype === "board").map((w) => w.title));
  for (const w of diagrams) {
    const g = w.geography;
    assert.ok(orders.has(w.title), w.title);
    if (g.chart === "timeline") {
      assert.ok(g.chronology.basis && g.chronology.uncertainty && g.chronology.refs.length, w.id);
      const books = new Set(w.books.map((b) => b.title));
      for (const item of [...g.events, ...(g.links || []), ...(g.spans || [])]) {
        for (const book of item.books || []) assert.ok(books.has(book), w.id + " / " + book);
      }
    }
    for (const item of [...(g.nodes || []), ...(g.events || []), ...(g.links || [])]) {
      const context = w.id + " / " + (item.id || item.from);
      if (g.chart === "genealogy" && item.era) assert.doesNotMatch(item.era, /^[a-z0-9]+(?:[-_][a-z0-9]+)+$/, context);
      assert.ok(item.locator && item.refs?.length, context);
      for (const ref of item.refs) assert.ok(g.sources[ref], context);
      for (const form of item.forms || []) {
        assert.ok(form.name && form.kind && form.context, context);
        for (const ref of form.refs || []) assert.ok(g.sources[ref], context);
      }
    }
  }
});

test("name changes remain searchable without joining hosts or borrowed identities", () => {
  const vm = require("node:vm");
  const { compile } = require("../engine/spec");
  const { buildCompactSearch } = require("../tools/build");
  const AtlasGenealogy = require("../atlas/render/genealogy");
  const { worlds } = compile({ ids: ["malazan-genealogy", "malazan"] });
  const index = buildCompactSearch(worlds);
  const aliases = index.a.map(([, ...ids]) => ids.map((id) => index.t[id]));
  assert.ok(aliases.some(([book, name, alias]) => book === "House of Chains" && name === "Crokus Younghand" && alias === "Cutter"));
  const names = index.p.map(([, ...ids]) => ids.map((id) => index.t[id]));
  assert.ok(names.find(([name]) => name === "Dancer / Cotillion").includes("Dorin Rav"));
  const mr = { cycles: [], activeSeries: "" };
  const src = fs.readFileSync(path.join(__dirname, "../atlas/reader/journeys-ui.js"), "utf8");
  vm.runInNewContext(src, { _MR: mr, AtlasGenealogy });
  const volume = (name) => ({ title: name, routes: [{ name, stops: [name] }] });
  mr.cycles = ["Dancer", "Cotillion", "Apsalar"].map(volume);
  mr.indexPeople(worlds);
  const joined = mr.buildMergedCatalog(mr.cycles);
  assert.equal(joined.routes.length, 2);
  assert.deepEqual(Array.from(joined.routes[0]._stopNames), ["Dancer", "Cotillion"]);
  assert.equal(joined.routes[1].name, "Apsalar");
  const nodes = [{ id: "a", name: "A", aliases: ["B"] }, { id: "b", name: "B" }];
  const edge = { from: "a", to: "b", kind: "identity", certainty: "disputed" };
  mr.cycles = ["A", "B"].map(volume);
  for (const certainty of ["disputed", "canonical"]) {
    mr.indexPeople([{ geography: { chart: "genealogy", nodes, edges: [{ ...edge, certainty }] } }]);
    assert.equal(mr.buildMergedCatalog(mr.cycles).routes.length, certainty === "canonical" ? 1 : 2);
  }
});
