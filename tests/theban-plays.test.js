const { test } = require("node:test");
const assert = require("node:assert/strict");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [board, kin, land] = require("./companion")(
  "theban-plays", "theban-plays", "theban-plays-kin", "theban-plays-land",
);
const byId = marks => Object.fromEntries(marks.filter(m => m.id).map(m => [m.id, m]));
const marks = byId(board.geography.spec);
const [king, colonus, antigone] = land.books.map(book => book.routes);

test("Three departures · the plays occupy separate stages on paper", () => {
  const { panels, structures } = land.geography;
  assert.deepEqual(land.land.coast, []);
  assert.ok(structures.length >= 120);
  assert.equal(panels.y.length, land.books.length - 1);
  const bounds = [0, ...panels.y, 960];
  for (const [i, book] of land.books.entries()) {
    const top = bounds[i], bottom = bounds[i + 1];
    assert.deepEqual(land.places.regions[book.title], [0, top, 1400, bottom - top]);
    for (const place of book.routes.flatMap(r => r.stops)) {
      const [, y, , , , , kind] = land.places.settlements[place];
      assert.equal(kind, "illustrated");
      assert.ok(y > top && y < bottom, place);
    }
  }
  for (const edge of panels.y) for (const { points } of structures) {
    assert.ok(points.every(([, y]) => y < edge) || points.every(([, y]) => y > edge));
  }
});

test("Oedipus the King · the man summoned about Laius answers about the child", () => {
  const questions = board.geography.spec.filter(m => m.to === "herdsman");
  assert.deepEqual(questions.map(m => m.from), ["creon", "jocasta", "memory"]);
  assert.match(marks.creon.text, /one survivor/);
  assert.match(marks.memory.text, /no survivors/);
  assert.match(marks.jocasta.locator, /1538–1566/);
  assert.match(marks.herdsman.note, /Pity/);
  assert.deepEqual([marks.pity.from, marks.pity.to, marks.gift.from, marks.gift.to],
    ["herdsman", "corinthian", "corinthian", "polybus"]);
  assert.deepEqual(king.map(r => r.stops), [["Corinth", "Delphi", "Three roads"], ["Mount Cithaeron", "Corinth"]]);
  assert.equal(king[1].visits[0].links[0].hash, "#theban-plays?item=herdsman");
});

test("Oedipus at Colonus · the guide changes and the trail stops at the stairs", () => {
  const direction = id => [marks[id].from, marks[id].to].map(end => marks[end].title);
  assert.deepEqual(direction("first-guide"), ["Antigone", "Oedipus"]);
  assert.deepEqual(direction("last-guide"), ["Oedipus", "His daughters"]);
  assert.deepEqual(colonus[0].stops, ["Sacred grove", "Brazen stairs"]);
  assert.equal(colonus[0].visits.at(-1).links[0].hash, "#theban-plays?item=glance");
  assert.match(marks.glance.note, /already gone/);
  assert.match(marks.glance.note, /guesses/);
  assert.match(marks.refusal.note, /chosen heir/);
  assert.ok(!Object.keys(land.places.settlements).some(s => /tomb|grave/i.test(s)));
});

test("Antigone · two possible sisters at the first rite, one identified at the second", () => {
  const claims = board.geography.spec.filter(m => m.to === "dust");
  assert.deepEqual(claims.map(m => [m.from, m.line]), [["vow", "dotted"], ["offer", "dotted"]]);
  assert.equal(marks.arrest.to, "seen");
  assert.match(marks.seen.note, /three libations/);
  assert.equal(antigone[0].visits[0].links[0].hash, "#theban-plays?item=seen");
  assert.deepEqual(antigone[1].visits.map(v => v.id),
    ["creon/advice", "creon/mound", "creon/cry", "creon/return"]);
  assert.match(antigone[1].visits[2].note, /Haemon alive/);
  assert.deepEqual(land.passages.filter(p => p.break).map(p => [p.from,p.to]),
    [["Edge of the plain", "Palace gates"], ["Rock chamber", "Palace gates"]]);
});

test("The Theban Plays · Jocasta is mother to the father and to both daughters", () => {
  const { nodes, unions, edges } = kin.geography;
  assert.equal(nodes.filter(n => n.id === "oedipus").length, 1);
  const mothers = unions.filter(u => u.partners.includes("jocasta"));
  assert.deepEqual(mothers.map(u => u.children), [["oedipus"], ["ismene", "antigone"]]);
  assert.ok(mothers[1].partners.includes("oedipus"));
  assert.equal(mothers[1].kind, "incest");
  assert.deepEqual(edges.filter(e => e.to === "oedipus" && e.kind === "foster").map(e => e.from),
    ["merope","polybus"]);
  assert.equal(edges.find(e => e.from === "haemon" && e.to === "antigone").kind, "bond");
  assert.ok(!unions.some(u => u.partners.includes("haemon")));
});

test("The Theban Plays · every visit opens the right play, and the plates fit", () => {
  assert.deepEqual(board.books.map(b => b.title), ["Oedipus the King","Oedipus at Colonus","Antigone"]);
  for (const view of [board,kin,land]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    for (const book of view.books) assert.ok(book.limits);
  }
  for (const claim of [...Object.values(marks), ...kin.geography.nodes, ...kin.geography.vignettes]) {
    assert.match(claim.locator, /Storr · lines/);
    assert.deepEqual(claim.refs, [0]);
  }
  for (const book of land.books) for (const route of book.routes) {
    assert.ok(route.note);
    assert.deepEqual(route.refs, [0]);
    for (const visit of route.visits) {
      assert.match(visit.locator, /Storr · lines/);
      assert.deepEqual(visit.refs, [0]);
      for (const { hash } of visit.links) {
        const [sheet, id] = hash.split("?item=");
        assert.equal(sheet, "#theban-plays");
        assert.deepEqual(marks[id].books, [book.title]);
      }
    }
  }
});
