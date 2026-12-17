const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");

const [board, kin, land] = require("./companion")("pan-tadeusz", "pan-tadeusz", "pan-tadeusz-kin", "pan-tadeusz-land");

const { readingIndex, source } = require("../research/expansion-v6/pan-tadeusz.json");
const chapters = new Map(readingIndex.map(book => [book.heading.match(/^BOOK ([IVX]+)/)[1], book.lines]));

function checkCitation(view, claim) {
  const sources = view.geography.sources;
  const expected = new Set([0]);
  const citations = [...claim.locator.matchAll(/\b([IVX]+) · ([0-9–, ]+)/g)];
  assert.ok(citations.length, claim.locator);
  for (const [, book, spans] of citations) {
    const index = sources.findIndex(text => text.includes("Book " + book + ","));
    assert.ok(index > 0, claim.locator);
    expected.add(index);
    const [start, end] = chapters.get(book);
    for (const span of spans.trim().replace(/,$/, "").split(", ")) {
      const [first, last] = span.split("–").map(Number);
      assert.ok(start <= first && first <= last && last <= end, claim.locator);
    }
  }
  assert.deepEqual(claim.refs, [...expected].sort((a,b) => a - b), claim.locator);
}

test("The interrupted proclamation and the toasts give the villagers different roles", () => {
  const marks = board.geography.spec;
  const get = id => marks.find(m => m.id === id);
  const leads = id => marks.filter(m => m.from === id).map(m => m.to);
  assert.match(get("list").text, /peasants/);
  assert.deepEqual(leads("list"), ["objection", "villagers"]);
  assert.equal(get("list-villagers").line, "dotted");
  assert.deepEqual(leads("objection"), ["order"]);
  assert.deepEqual(leads("order"), []);
  assert.deepEqual(leads("sophia"), ["arms", "priest"]);
  assert.deepEqual(leads("arms"), []);
  assert.deepEqual(leads("priest"), ["villagers"]);
  assert.deepEqual(leads("villagers"), ["equals"]);
  assert.equal(get("villagers").title, "“our masters!”");
  assert.equal(get("equals").title, "“our equals!”");
  assert.match(get("equals").locator, /XII · 9670–9681/);
  assert.match(get("commission").note, /No deed/);
  assert.deepEqual(["tax", "dinner", "marshal"].map(id => get(id).title), [
    "IV · A peasant", "V · Protazy", "XI · The Marshal",
  ]);
  assert.ok(marks.find(mark => mark.mark === "key").items.some(item => item.line === "dotted"));
  checkRoute(loadReader(), board, "#pan-tadeusz?item=equals", "equals");
  for (const mark of marks.filter(m => m.id)) {
    assert.ok(mark.note && mark.locator, mark.id);
    checkCitation(board, mark);
  }
});

test("Eva’s daughter is Telimena’s ward and the future wife of Jacek’s son", () => {
  checkRoute(loadReader(), kin, "#pan-tadeusz-kin?node=sophia", "sophia");
  const { nodes, unions, edges } = kin.geography;
  assert.ok(nodes.find(n => n.id === "sophia").aliases.includes("Zosia"));
  assert.deepEqual(unions.map(u => [u.partners, u.children]), [
    [["mother", "jacek"], ["thaddeus"]],
    [["eva", "wojewoda"], ["sophia"]],
    [["lady", "pantler"], ["eva"]],
    [["chamberlain", "wife"], ["elder", "younger"]],
  ]);
  const ties = edges.filter(e => e.to === "sophia").map(e => [e.from, e.kind, e.label]);
  assert.deepEqual(ties, [
    ["jacek", "bond", "Paid for her care"],
    ["telimena", "foster", "Guardian"],
    ["thaddeus", "bond", "Betrothed"],
  ]);
  for (const tie of [...unions, ...edges]) assert.match(tie.note, /^Noyes · /);
});

test("The Count’s branch meets the Pantler through a maternal uncle", () => {
  const { nodes, unions, edges } = kin.geography;
  const chain = ["castellan", "second", "grandmother", "mistress", "count"];
  for (const [i, from] of chain.slice(0, -1).entries()) {
    assert.ok(edges.find(e => e.from === from && e.to === chain[i+1] && e.kind === "parent"));
  }
  assert.ok(edges.find(e => e.from === "sister" && e.to === "castellan" && e.kind === "kin"));
  assert.ok(edges.find(e => e.from === "sister" && e.to === "pantler" && e.kind === "parent"));
  assert.equal(nodes.find(n => n.id === "elder").status, "disputed");
  assert.deepEqual(edges.filter(e => e.label === "Betrothed").map(e => [e.from, e.to]), [
    ["thaddeus", "sophia"], ["judge", "marta"], ["assessor", "tekla"], ["telimena", "notary"],
  ]);
  assert.ok(unions.every(u => !u.partners.includes("thaddeus")));
  for (const claim of [...nodes, ...kin.geography.vignettes]) checkCitation(kin, claim);
});

test("The hungry gentry and Protazy take separate paths on the estate", () => {
  const [raid, escape] = land.books[0].routes;
  assert.ok(land.geography.allEstimated);
  assert.deepEqual(raid.stops, ["River bridge", "The mansion", "Farmhouse kitchen", "Horeszko castle", "The yard"]);
  assert.deepEqual(escape.stops, ["The yard", "Garden fence", "Cabbage patch", "Dark hemp", "Hop patch"]);
  assert.match(escape.visits.at(-1).note, /leaves him here/);
  const reader = loadReader();
  const hash = "#pan-tadeusz-land?visit=escape%2Fhemp";
  const { params } = reader.parseHashRoute(hash);
  const target = reader.findVisit(land, params.visit);
  assert.equal(target.route, escape);
  assert.equal(target.index, 3);
  for (const route of [raid, escape]) for (const visit of route.visits) {
    assert.match(visit.locator, /VIII/);
    checkCitation(land, visit);
    for (const { hash } of visit.links || []) checkRoute(reader, board, hash, reader.parseHashRoute(hash).params.item);
  }
});

test("Every route indexes its scenes and every path on the farm has a passage", () => {
  const reader = loadReader();
  for (const view of [kin, land]) {
    const routes = view.books[0].routes;
    assert.equal(routes.length, view === kin ? 6 : 12);
    const used = new Set();
    for (const route of routes) {
      assert.ok(route.stops.length >= 4, route.name);
      assert.deepEqual(route.stops, route.visits.map(visit => visit.place));
      assert.deepEqual(route.refs, [...new Set(route.visits.flatMap(v => v.refs))]);
      for (const [i, visit] of route.visits.entries()) {
        checkCitation(view, visit);
        visit.refs.forEach(ref => used.add(ref));
        if (view === land && i) {
          assert.ok(land.passages.some(p => p.from === route.stops[i-1] && p.to === visit.place && p.via.length), visit.id);
        }
        for (const { hash } of visit.links) checkRoute(reader, board, hash, reader.parseHashRoute(hash).params.item);
      }
    }
    assert.equal(used.size, chapters.size + 1);
  }
});

test("The two pond outlets join before the brook crosses the plain", () => {
  const { rivers, lakes, marshes, hills } = land.land;
  assert.equal(lakes.length, 2);
  assert.ok(lakes.every(bank => bank.length > 5));
  assert.deepEqual(rivers[0].at(-1), rivers[2][0]);
  assert.deepEqual(rivers[1].at(-1), rivers[2][0]);
  assert.equal(marshes.length, 2);
  assert.equal(hills.length, 3);
});

test("The three Pan Tadeusz readings fit the library and cite the Noyes translation", () => {
  for (const view of [board, kin, land]) {
    assert.equal(view.books[0].title, "Pan Tadeusz");
    assert.match(view.books[0].limits, /George Rapall Noyes/);
    assert.equal(source.url, "https://www.gutenberg.org/cache/epub/28240/pg28240.txt");
    assert.equal(view.geography.sources[0], source.url);
    assert.deepEqual(view.geography.sources, view.books[0].sources);
    const cited = view === board ? ["IV", "V", "VIII", "XI", "XII"] : [...chapters.keys()];
    assert.deepEqual(view.geography.sources.slice(1).map(text =>
      text.match(/^Adam Mickiewicz, Pan Tadeusz \(tr\. G\. R\. Noyes, 1917\), Book ([IVX]+),/)[1]), cited);
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
