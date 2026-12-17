const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, time, kin, stairs] = require("./companion")(
  "a-brightness-long-ago", "a-brightness-long-ago", "a-brightness-long-ago-timeline",
  "a-brightness-long-ago-kin", "a-brightness-long-ago-stairs",
);
const indexed = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const events = indexed(time.geography.events);
const marks = indexed(stairs.geography.spec);
const [danio] = map.books[0].routes;

test("Danio takes the court post. Alviso’s bookshop remains a possibility", () => {
  assert.deepEqual(danio.stops, ["Seressa", "Avegna", "Mylasia", "Palace stairs"]);
  assert.deepEqual(map.passages.map(p => [p.from, p.to]), danio.stops.slice(1).map((to, i) => [danio.stops[i], to]));
  assert.ok(map.passages.every(p => p.directed && p.break && !p.via && !p.mode));
  assert.match(events.service.note, /Only in imagination/);
  assert.ok(events.cleric.t < events.school.t && events.school.t < events.guarino.t);
  assert.ok(events.stories.t < events.service.t && events.stories.order > events.service.order);
});

test("Adria sees a servant at the very moment Danio thinks himself unseen", () => {
  const wine = danio.visits.at(-1);
  assert.equal(wine.id, "danio/wine");
  assert.deepEqual(wine.links.map(l => l.hash), [
    "#a-brightness-long-ago-stairs?item=servant", "#a-brightness-long-ago-timeline?event=outline",
  ]);
  assert.equal(events.recognition.t, events.outline.t);
  assert.ok(events.recognition.order < events.execution.order && events.execution.order < events.outline.order);
  assert.ok(events.execution.t > events.outline.t && events.pause.t > events.execution.t);
  assert.equal(marks.missed.line, "dashed");
  assert.equal(marks["missed-outline"].to, "outline");
  assert.equal(marks["outline-servant"].to, "servant");
  assert.equal(marks.servant.locator, "Chapter I · unit 49");
  assert.equal(marks.servant.title, "A servant");
  assert.equal(marks["adria-name"].title, "Adria Ripoli");
  assert.equal(marks["outline-wine"].line, "dashed");
  assert.equal(marks.wine.line, "dashed");
});

test("Danio’s parents, cousin and patrons have distinct ties. Folco is Adria’s uncle", () => {
  const { edges, unions } = kin.geography;
  const kind = (from, to) => edges.find(e => e.from === from && e.to === to)?.kind;
  assert.deepEqual(unions, []);
  assert.deepEqual(edges.filter(e => e.kind === "parent" && e.to === "danio").map(e => e.from), ["tailor", "mother"]);
  assert.equal(kind("alviso", "danio"), "kin");
  assert.equal(kind("folco", "adria"), "kin");
  assert.equal(kind("morani", "children"), "parent");
  assert.equal(kind("morani", "danio"), "bond");
  assert.equal(kind("guarino", "danio"), "bond");
  assert.equal(kind("danio", "adria"), "bond");
  assert.equal(kind("adria", "danio"), undefined);
});

test("Every sighting and every stop resolves to the Chapter I sample", () => {
  const title = "A Brightness Long Ago";
  for (const view of [map, time, kin, stairs]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    assert.match(view.geography.sources[0], /penguinrandomhouseretail\.com\/book\/\?isbn=9780451472991$/);
    assert.deepEqual(view.books[0].sources, view.geography.sources);
  }
  for (const item of [...danio.visits, ...kin.geography.nodes, ...kin.geography.vignettes, ...Object.values(events),
    ...time.geography.links, ...Object.values(marks)]) {
    assert.match(item.locator, /^Chapter I · units? \d+/);
    assert.deepEqual(item.refs, [0]);
    assert.ok(item.note);
  }
  for (const event of [...time.geography.events, ...time.geography.links]) assert.deepEqual(event.books, [title]);
  for (const { links } of danio.visits) for (const link of links) {
    const [sheet, kind, id] = link.hash.slice(1).split(/[?=]/);
    assert.equal(sheet, kind === "event" ? time.id : stairs.id);
    assert.ok((kind === "event" ? events : marks)[id]);
  }
});
