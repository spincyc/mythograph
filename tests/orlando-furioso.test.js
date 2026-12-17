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

test("the ring makes a round trip for Astolpho before Angelica recognizes it", () => {
  assert.deepEqual(["brunello", "bradamant", "melissa", "finger", "loan", "restored", "return"]
    .map(id => marks[id].title), ["Brunello", "Bradamant", "Melissa", "Rogero", "Melissa", "Rogero", "Angelica"]);
  assert.deepEqual([marks.loan, marks.restored, marks.return].map(m => m.locator),
    ["VIII.XVI–XVIII", "X.CVIII", "X.CIX · XI.VI"]);
  assert.match(marks.hand.note, /horses/);
  assert.match(marks.lips.note, /follows/);
  assert.match(marks.beach.note, /stirrups/);
});

test("the pursuit divides and the journey to Biserta has a gap", () => {
  const [ferrau, search, lovers, proof, rescue, crossing, retreat] = chase.books[0].routes.slice(3);
  assert.deepEqual(ferrau.stops.slice(0, 3), lovers.stops.slice(0, 3));
  assert.equal(search.stops[2], "Left vale");
  assert.equal(ferrau.stops[2], "Shaded spring");
  assert.deepEqual(proof.stops.slice(0, 3), lovers.stops.slice(5, 8));
  assert.equal(rescue.stops.at(-1), "Steel castle");
  assert.ok(!rescue.stops.includes("Golden gate"));
  assert.equal(crossing.stops.at(-1), "Lampedosa");
  assert.equal(retreat.stops.at(-1), "Lampedosa");
  const gap = chase.passages.find(p => p.from === "Near Ceuta");
  assert.equal(gap.to, "Siege camp");
  assert.match(gap.break, /XXX\.XV/);
  for (const { stops } of chase.books[0].routes) {
    for (const [i, from] of stops.slice(0, -1).entries()) {
      const to = stops[i + 1];
      assert.ok(chase.passages.some(p => (from === p.from && to === p.to) ||
        (!p.directed && from === p.to && to === p.from)), from + " → " + to);
    }
  }
});

test("a son in prophecy and a grandson with no named father", () => {
  assert.deepEqual(kin.geography.unions.find(u => u.partners.includes("bradamant")).children, ["son"]);
  assert.equal(kin.geography.edges.find(e => e.to === "hubert").kind, "kin");
  assert.equal(kin.geography.edges.find(e => e.to === "hercules").kind, "ancestor");
  assert.equal(kin.geography.edges.find(e => e.to === "leo").from, "constantine");
  assert.equal(kin.geography.edges.find(e => e.to === "argalia").from, "galaphron");
  assert.equal(kin.geography.edges.find(e => e.to === "astolpho" && e.kind === "parent").from, "otho");
  assert.deepEqual(kin.books[0].routes[1].stops.slice(0, 4), ["Galaphron", "Argalia", "Astolpho", "Bradamant"]);
  assert.deepEqual(kin.geography.unions.find(u => u.partners.includes("aymon")).children,
    ["rinaldo", "richardetto", "bradamant"]);
  assert.deepEqual(kin.books[0].routes.map(r => r.stops.at(-1)), ["Medoro", "Leo", "Rogero", "Rogero", "Hippolitus"]);
});

test("the song reaches all 46 cantos in order, including the postponed crossings", () => {
  const cantos = time.geography.events.map(e => Number(e.date.split(".")[0]));
  assert.deepEqual([...new Set(cantos)], Array.from({ length: 46 }, (_, i) => i + 1));
  assert.deepEqual(cantos, [...cantos].sort((a, b) => a - b));
  assert.equal(events.descent.t, events.font.t);
  assert.ok(events.leap.t < events.descent.t && events.descent.t < events.cure.t);
  assert.ok(events.cut.t < events.pause.t && events.pause.t < events.river.t && events.river.t < events.shore.t);
  assert.equal(events.kings.locator, "XLII.VII–XI");
  assert.ok(time.geography.links.some(l => l.from === "pause" && l.to === "river" && l.kind === "foreshadow"));
  assert.ok(time.geography.links.some(l => l.from === "challenge" && l.to === "camps" && l.kind === "causal"));
});

test("every passage opens a cited reading of Rose, with each cross-link naming a real target", () => {
  const byView = [
    [chase, chase.books[0].routes.flatMap(r => r.visits)],
    [time, [...Object.values(events), ...time.geography.links]],
    [kin, [...kin.geography.nodes, ...kin.geography.vignettes, ...kin.books[0].routes.flatMap(r => r.visits)]],
    [ring, Object.values(marks)],
  ];
  for (const [view, items] of byView) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    const { sources } = view.geography;
    assert.equal(sources[0], "https://www.gutenberg.org/cache/epub/615/pg615.txt");
    assert.deepEqual(view.books[0].sources, sources);
    assert.equal(new Set(sources).size, sources.length);
    const used = new Set();
    for (const item of items) {
      assert.ok(item.note);
      assert.match(item.locator, /^[IVXL]+\.[IVXLCD]+/);
      const cantos = [...item.locator.matchAll(/\b([IVXL]+)\./g)].map(m => m[1]);
      const expected = sources.flatMap((source, i) => i === 0 ||
        cantos.some(canto => new RegExp("\\b" + canto + "\\.(?:[IVXLCD]|Argument)").test(source)) ? [i] : []);
      assert.ok(expected.length > 1, item.locator);
      assert.deepEqual(item.refs, expected, item.locator);
      for (const i of item.refs) used.add(i);
    }
    assert.equal(used.size, sources.length);
    for (const source of sources.slice(1))
      assert.match(source, /^Ludovico Ariosto, Orlando Furioso, trans\. William Stewart Rose, Gutenberg 615 \(1996\), [IVXL]+\./);
  }
  for (const { links } of byView[0][1]) for (const { hash } of links) {
    const [sheet, select, id] = hash.slice(1).split(/[?=]/);
    assert.equal(sheet, select === "item" ? ring.id : time.id);
    assert.ok((select === "item" ? marks : events)[id], hash);
  }
  const claims = [...Object.values(events), ...Object.values(marks), ...time.geography.links];
  for (const item of claims) assert.deepEqual(item.books, ["Orlando Furioso"]);
});
