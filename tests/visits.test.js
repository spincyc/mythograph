const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { compile, library } = require("../tools/data");
const { renderHTML } = require("../tools/build");
const cite = require("../atlas/reader/cite");
const map = require("../atlas/cartography");
const journeys = require("../atlas/journeys");

test("a visit is bound to a place and local source, not its current ordinal", t => {
  const root = path.resolve(__dirname, "../.scratch");
  fs.mkdirSync(root, { recursive: true });
  const dir = fs.mkdtempSync(path.join(root, "visits-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const spec = path.join(dir, "map.json");
  fs.cpSync(path.resolve(__dirname, "../data/piranesi"), dir, { recursive: true });
  const source = path.join(dir, "piranesi.json");
  const original = JSON.parse(fs.readFileSync(source, "utf8"));
  function read(change) {
    const book = structuredClone(original);
    change(book.routes.find(r => r.visits));
    fs.writeFileSync(source, JSON.stringify(book));
    return compile({ spec }).worlds[0];
  }
  const mr = {};
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/visits"), "utf8"), { _MR: mr });
  const world = read(() => {});
  const { index, route, book } = mr.findVisit(world, "pages/return");
  assert.equal(index, 2);
  assert.equal(route.stops[index], route.stops[0]);
  assert.equal(mr.findVisit(world, "pages/missing"), null);
  assert.match(book.sources[route.visits[1].refs[0]], /timesofindia/);
  assert.equal(mr.findVisit(read(r => {
    r.stops.unshift(r.stops[0]);
    r.visits.unshift({ ...r.visits[0], id: "pages/prologue" });
  }), "pages/return").index, 3);
  assert.throws(() => read(r => r.visits.pop()), /length 3/);
  assert.throws(() => read(r => r.visits[2].id = r.visits[0].id), /duplicate/);
  assert.throws(() => read(r => r.visits[1].place = r.stops[0]), /visit must match/);
  assert.throws(() => read(r => r.visits[1].refs[0] = 999), /bad visit source/);
  assert.throws(() => read(r => r.visits[2].links[0].hash = "/elsewhere"), /an event, an item or a visit/);
  assert.throws(() => read(r => r.visits[2].links[0].hash = "#piranesi?visit=pages"), /an event, an item or a visit/);
  assert.doesNotThrow(() => read(r => r.visits[2].links[0].hash = "#piranesi?visit=pages%2Fdeparture"));
  assert.throws(() => read(r => r.visits[2].links[0].hash = [r.visits[2].links[0].hash]), /hash: expected nonempty text/);
});

test("dynamic callouts distinguish repeat visits and use each tour’s own book sources", () => {
  const visit = (id, place) => ({ id, label: id, place, locator: "I", note: "A & B", refs: [0], links: [] });
  const book = (source, visits) => ({ sources: [source], routes: [{ name: "Reading", visits }] });
  const mr = {
    esc: map.esc, capital: (s) => s, link: source => map.esc(source), formatHashRoute: (id, { visit }) => "#" + id + "?visit=" + visit,
    data: { id: "book", books: [
      book("First edition", [visit("a", "Home"), visit("b", "Sea"), visit("c", "Home")]),
      book("Second edition", [visit("d", "Home")]),
    ] },
  };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/visits"), "utf8"), { _MR: mr });
  const person = { name: "Home" };
  const { top, foot, rest, told } = mr.tourReadings({ node: person, visitId: "c" });
  assert.match(top, /3 of 3<\/span>[\s\S]*?<strong>c<\/strong>[\s\S]*?A &amp; B/, "the way on and the story come first");
  assert.match(top, /rel="prev" href="#book\?visit=b" title="Previous · Sea"/);
  assert.doesNotMatch(top, /rel="next"|First edition/);
  assert.match(foot, /First edition/);
  assert.equal(told, true);
  assert.match(rest, /<strong>a<\/strong>[\s\S]*?<strong>d<\/strong>[\s\S]*?Second edition/);
  assert.doesNotMatch(top + rest, /<strong>b<\/strong>/);
  assert.equal(mr.tourReadings({ event: person }).top, "");
  assert.equal(Object.values(mr.tourReadings({ event: { name: "Mountain" } })).join(""), "false");
});

test("the return can be printed and cited independently of the departure", () => {
  const model = library({ ids: ["piranesi"], vectorOnly: true });
  const world = { ...model.worlds[0], assets: model.shared };
  const route = world.books[0].routes.find(r => r.visits);
  const visit = route.visits.at(-1);
  const svg = journeys.sheet(world, map.plate(world, "ink"), journeys.bounds(world, [route]),
    visit.label, [route], 1400);
  assert.match(svg, /Return · reconstruction/i);
  assert.match(svg, /Second Northern Hall/i);
  const record = { id: world.id, title: world.title, locator: visit.locator,
    revision: "1".repeat(40), route: "#piranesi?visit=pages%2Freturn", contentDigest: true };
  const publicCitation = cite(record);
  assert.match(publicCitation.csl[0].note, /Content digest/);
  assert.ok(publicCitation.bibtex.includes(record.route));
  assert.equal(publicCitation.csl[0].URL, publicCitation.permalink);
  const privateCitation = cite({ ...record, publicLinks: false });
  assert.equal(privateCitation.csl[0].URL, undefined);
  assert.doesNotMatch(privateCitation.bibtex, /github|https?:/);
  assert.throws(() => cite({ ...record, route: record.route + "&item=x" }));
  assert.throws(() => cite({ ...record, route: "#piranesi?visit=..%2Freturn" }));
});

test("the content digest changes when only a cited credit changes", () => {
  const model = library({ ids: ["ulysses"], vectorOnly: true });
  const version = () => JSON.parse(renderHTML(model).match(/id="atlas-data">([^<]+)<\/script>/)[1]);
  const before = version();
  const url = Object.keys(before.citations)[0];
  model.citations[url].label += " (revised)";
  assert.notEqual(version().revision, before.revision);
  assert.equal(before.publicLinks, true);
  assert.equal(JSON.parse(renderHTML(library({ spec: "examples/collection.json", engine: "examples/custom-engine",
    vectorOnly: true })).match(/id="atlas-data">([^<]+)<\/script>/)[1]).publicLinks, false);
});
