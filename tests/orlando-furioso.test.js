const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [chase, time, kin, ring] = require("./companion")("orlando-furioso",
  "orlando-furioso", "orlando-furioso-timeline", "orlando-furioso-kin", "orlando-furioso-ring");
const keyed = items => Object.fromEntries(items.filter(m => m.id).map(m => [m.id, m]));
const marks = keyed(ring.geography.spec);
const events = keyed(time.geography.events);
const [orlando, rogero, angelica] = chase.books[0].routes;

test("one apparition in XII.XX has two names and no power to place either woman", () => {
  assert.deepEqual(ring.geography.spec.filter(m => m.to === "lure").map(m => [m.from, m.label]),
    [["orlando", "Angelica"], ["rogero", "Bradamant"]]);
  assert.equal(marks.lure.locator, "XII.XX");
  assert.equal(events.image.t, events.other.t);
  assert.equal(events.turn.track, "voice");
  assert.equal(events.hidden.track, "angelica");
  assert.ok(events.image.t < events.turn.t && events.turn.t < events.hidden.t && events.hidden.t < events.visible.t);
  assert.deepEqual([marks.turn, marks.hidden, marks.show].map(m => m.locator), ["XII.XXIII", "XII.XXVI", "XII.XXVIII"]);
  assert.deepEqual(ring.geography.spec.filter(m => m.from === "show").map(m => marks[m.to].title),
    ["Sacripant", "Ferrau", "Orlando"]);
  assert.ok(marks["show-sacripant"].weight > marks["show-roland"].weight);
});

test("the window brings both knights back and Angelica follows the pursuers", () => {
  assert.deepEqual(orlando.stops.slice(0, 5), rogero.stops);
  assert.deepEqual(rogero.stops.slice(2), ["Golden gate", "Meadow", "Golden gate"]);
  assert.deepEqual(angelica.stops, ["Golden gate", "Forest", "Single path"]);
  assert.equal(angelica.visits[0].id, "angelica/hidden");
  assert.deepEqual(angelica.visits[0].links.map(l => l.hash),
    ["#orlando-furioso-ring?item=hidden", "#orlando-furioso-timeline?event=turn"]);
  assert.equal(angelica.visits.at(-1).locator, "XII.XXXVII");
  assert.equal(orlando.visits.at(-1).locator, "XII.XXXVIII");
  assert.match(angelica.visits.at(-1).note, /follows/);
});

test("the name Medoro, the twins and the verdict for Leo stay distinct from the marriages", () => {
  const marriage = kin.geography.unions.map(u => u.partners);
  assert.ok(marriage.some(([a, b]) => a === "medoro" && b === "angelica"));
  assert.ok(marriage.some(([a, b]) => a === "bradamant" && b === "rogero"));
  assert.ok(!marriage.flat().some(id => id === "leo" || id === "orlando"));
  assert.deepEqual(kin.geography.unions.find(u => u.partners.includes("galaciella")).children,
    ["rogero", "marphisa"]);
  assert.ok(events.wedding.t < events.guess.t && events.guess.t < events.proof.t);
  assert.ok(events.proxy.t < events.award.t && events.award.t < events.unmask.t && events.unmask.t < events.feast.t);
  assert.equal(events.end.locator, "XLVI.CXL");
});

test("the narrator leaves Astolpho with John before Orlando gets his reason back", () => {
  assert.ok(events.own.t < events.carry.t && events.carry.t < events.leap.t && events.leap.t < events.cure.t);
  assert.deepEqual([events.own, events.carry, events.leap, events.cure].map(e => e.track),
    ["astolpho", "astolpho", "voice", "orlando"]);
  assert.match(events.carry.note, /Orlando’s/);
  assert.equal(time.geography.links.find(l => l.from === "carry").to, "cure");
  assert.equal(events.cure.locator, "XXXIX.LVII");
});

test("every passage opens a cited reading of Rose, with each cross-link naming a real target", () => {
  for (const view of [chase, time, kin, ring]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    assert.deepEqual(view.geography.sources, ["https://www.gutenberg.org/cache/epub/615/pg615.txt"]);
    assert.deepEqual(view.books[0].sources, view.geography.sources);
  }
  const visits = chase.books[0].routes.flatMap(r => r.visits);
  for (const { links } of visits) for (const { hash } of links) {
    const [sheet, select, id] = hash.slice(1).split(/[?=]/);
    assert.equal(sheet, select === "item" ? ring.id : time.id);
    assert.ok((select === "item" ? marks : events)[id], hash);
  }
  const claims = [...Object.values(events), ...Object.values(marks), ...time.geography.links];
  for (const item of claims) assert.deepEqual(item.books, ["Orlando Furioso"]);
  for (const item of [...claims, ...visits, ...kin.geography.nodes, ...kin.geography.vignettes]) {
    assert.deepEqual(item.refs, [0]);
    assert.ok(item.note);
    assert.match(item.locator, /^[IVXL]+\.[IVXLCD]+/);
  }
});
