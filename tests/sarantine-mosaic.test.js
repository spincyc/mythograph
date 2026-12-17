const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, time, kin, gifts] = require("./companion")(
  "sarantine-mosaic", "sarantine-mosaic", "sarantine-mosaic-timeline", "sarantine-mosaic-kin", "sarantine-mosaic-gifts",
);
const index = rows => Object.fromEntries(rows.filter(row => row.id).map(row => [row.id, row]));
const events = index(time.geography.events);
const marks = index(gifts.geography.spec);
const visits = index(map.books.flatMap(b => b.routes.flatMap(r => r.visits)));

test("Varena, the imperial city and Kerakek are separate illustrated panels on paper", () => {
  const { panels, structures } = map.geography;
  const regions = ["Varena", "Imperial city", "Kerakek"].map(name => map.places.regions[name]);
  assert.deepEqual(panels.x, regions.slice(1).map(([x]) => x));
  assert.deepEqual(map.land.coast, []);
  assert.ok(structures.length >= 120);
  for (const { points } of structures) {
    assert.ok(regions.some(([x, , width]) => points.every(([px]) => px >= x && px <= x + width)),
      "an illustration crosses a panel boundary");
  }
  const [left, right] = panels.x;
  for (const [volume, book] of map.books.entries()) {
    const xs = book.routes[0].stops.map(place => map.places.settlements[place][0]);
    const capital = xs.pop();
    assert.ok(capital > left && capital < right);
    assert.ok(xs.every(x => volume === 0 ? x < left : x > right));
  }
});

test("Gisel’s parchment stops with Crispin and the speech still awaits an audience", () => {
  assert.equal(visits["crispin/seal"].links[0].hash, "#sarantine-mosaic-gifts?item=seal");
  assert.match(marks.seal.text, /reward/);
  assert.equal(marks["offer-seal"].arrow, "end");
  assert.equal(gifts.geography.spec.some(mark => mark.from === "seal"), false);
  assert.equal(marks["voice-audience"].line, "dashed");
  assert.equal(marks["voice-audience"].arrow, "none");
  assert.match(marks.voice.text, /marriage/);
  assert.ok(events.speech.t < events.seal.t);
  assert.ok(events.answer.t < events.choice.t && events.choice.t < events.report.t);
  assert.match(events.suspect.note, /no order/);
});

test("Rustem passes the same gate three times and his return ends with Shaski", () => {
  const gate = require("../data/sarantine-mosaic/map.json").anchors.gate;
  const crossings = map.passages.filter(p => p.via?.some(([x, y]) => x === gate[0] && y === gate[1]));
  assert.deepEqual(crossings.map(p => [p.from, p.to]), [
    ["Herb garden", "Dusty road"], ["Dusty road", "Herb garden"], ["Herb garden", "Uphill road"],
  ]);
  assert.equal(visits["rustem/in"].links[0].hash, "#sarantine-mosaic-gifts?item=gift");
  assert.equal(marks.gift.shape, "diamond");
  assert.equal(marks["mat-gift"].onFocus, "gift");
  assert.ok(events.out.t < events.call.t && events.call.t < events.in.t);
  assert.ok(events.in.t < events.gift.t && events.gift.t < events.climb.t);
  assert.ok(time.geography.links.some(link => link.from === "arrow" && link.to === "call"));
  const arrivals = map.passages.filter(p => p.to === "Sarantium");
  assert.equal(arrivals.length, 2);
  for (const leg of arrivals) assert.ok(leg.break && leg.directed && !leg.via);
});

test("The imperial marriage stands apart from Gisel’s proposal and the father’s line is explicit", () => {
  const { edges, unions } = kin.geography;
  assert.deepEqual(unions.find(u => u.partners.includes("valerius")).partners, ["valerius", "empress"]);
  assert.ok(!unions.some(u => u.partners.includes("gisel")));
  assert.deepEqual(unions.find(u => u.partners.includes("crispin")).children, ["daughters"]);
  assert.deepEqual(edges.filter(e => e.kind === "parent" && e.from === "rustem").map(e => e.to), ["shaski", "daughter"]);
  assert.ok(unions.filter(u => u.partners.includes("rustem")).every(u => !u.children));
});

test("The chapter break, local citations and board addresses survive compilation", () => {
  assert.equal(time.geography.scale.segments[0].breakAfter, true);
  for (const target of [...time.geography.events, ...time.geography.links]) {
    const book = time.books.find(b => b.title === target.books[0]);
    assert.match(target.locator, /Chapter I/);
    assert.equal(time.geography.sources[target.refs[0]], book.sources[0]);
  }
  for (const book of map.books) for (const route of book.routes) for (const visit of route.visits) {
    assert.ok(visit.locator && visit.refs.length);
    for (const link of visit.links || []) {
      const mark = marks[link.hash.split("?item=")[1]];
      assert.deepEqual(mark.books, [book.title]);
      assert.equal(gifts.geography.sources[mark.refs[0]], book.sources[visit.refs[0]]);
    }
  }
  for (const view of [map, time, kin, gifts]) assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
});
