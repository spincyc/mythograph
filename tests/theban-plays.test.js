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
  assert.deepEqual(king.map(r => r.stops), [
    ["Corinth", "Delphi", "Three roads", "Thebes"],
    ["Thebes", "Mount Cithaeron", "Corinth"],
    ["Thebes", "Delphi", "Palace altar"],
    ["Thebes", "Three roads", "Thebes", "Distant pastures", "Thebes"],
    ["Mount Cithaeron", "Corinth", "Thebes"],
    ["Thebes", "Palace altar", "Vestibule", "Bridal chamber"],
    ["Thebes", "Bridal chamber", "Thebes"],
  ]);
  assert.equal(king[1].visits[1].id, "child/mountain");
  assert.equal(king[1].visits[1].links[0].hash, "#theban-plays?item=herdsman");
  assert.match(marks.recognition.locator, /2317–2346/);
  assert.match(marks.recognition.note, /count of attackers untouched/);
});

test("Oedipus at Colonus · the guide changes and the trail stops at the stairs", () => {
  const direction = id => [marks[id].from, marks[id].to].map(end => marks[end].title);
  assert.deepEqual(direction("first-guide"), ["Antigone", "Oedipus"]);
  assert.deepEqual(direction("last-guide"), ["Oedipus", "His daughters"]);
  assert.deepEqual(colonus[0].stops, ["Sacred grove", "Brazen stairs"]);
  assert.equal(colonus[0].visits.at(-1).links[0].hash, "#theban-plays?item=glance");
  assert.match(marks.glance.note, /already gone/);
  assert.match(marks.glance.note, /guesses/);
  assert.match(marks.interval.locator, /3080–3083, 6267–6292/);
  assert.deepEqual(colonus[3].stops, ["Poseidon’s altar", "Sacred grove", "Pack paths", "Sacred grove"]);
  assert.deepEqual(colonus[4].stops, ["Theban home", "Argos", "Poseidon’s altar", "Sacred grove"]);
  assert.deepEqual(colonus[5].stops, ["Rocky basin", "Steep slope", "Rocky basin", "Sacred grove"]);
  assert.match(marks.refusal.note, /chosen heir/);
  assert.ok(!Object.keys(land.places.settlements).some(s => /tomb|grave/i.test(s)));
});

test("Antigone · two possible sisters at the first rite, one identified at the second", () => {
  const claims = board.geography.spec.filter(m => m.to === "dust");
  assert.deepEqual(claims.map(m => [m.from, m.line]), [["vow", "dotted"], ["offer", "dotted"]]);
  assert.equal(marks.arrest.to, "seen");
  assert.match(marks.seen.note, /three libations/);
  assert.equal(antigone[0].visits[0].links[0].hash, "#theban-plays?item=storm");
  assert.equal(antigone[0].visits[1].id, "guard/arrest");
  assert.equal(antigone[0].visits[1].links[0].hash, "#theban-plays?item=seen");
  assert.match(marks.charges.locator, /7306–7313, 7316–7347/);
  assert.deepEqual(antigone[1].visits.map(v => v.id),
    ["creon/advice", "creon/mound", "creon/cry", "creon/return"]);
  assert.match(antigone[1].visits[2].note, /Haemon alive/);
  assert.deepEqual(antigone[2].stops, ["Edge of the plain", "Road to the city", "Palace gates", "Edge of the plain", "Watch ridge"]);
  assert.deepEqual(antigone[6].stops, ["Royal halls", "Palace gates", "Royal halls", "House altar"]);
});

test("Three departures · each leg stays in its play, with gaps for events out of sight", () => {
  const passages = land.passages;
  assert.deepEqual(passages.filter(p => p.break).map(p => [p.from, p.to]), [
    ["Thebes", "Mount Cithaeron"], ["Thebes", "Distant pastures"], ["Distant pastures", "Thebes"],
    ["Theban home", "Sacred grove"], ["Sacred grove", "Living spring"], ["Living spring", "Sacred grove"],
    ["Sacred grove", "Pack paths"], ["Pack paths", "Sacred grove"], ["Argos", "Poseidon’s altar"],
    ["Edge of the plain", "Palace gates"], ["Rock chamber", "Palace gates"],
    ["Palace gates", "Rock chamber"], ["Altars of Thebes", "Palace gates"],
  ]);
  for (const book of land.books) {
    const [, top, , height] = land.places.regions[book.title];
    for (const { stops } of book.routes) for (let i = 1; i < stops.length; i++) {
      const legs = passages.filter(p => p.from === stops[i - 1] && p.to === stops[i]);
      assert.equal(legs.length, 1, stops[i - 1] + " → " + stops[i]);
      const [leg] = legs;
      if (leg.break) assert.match(leg.break, /^Storr [0-9]+–/);
      else assert.ok(leg.via.length && leg.via.every(([, y]) => y > top && y < top + height));
    }
  }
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

test("The Theban Plays · the Argive marriage, the Athenian trust and two readings of the lament", () => {
  const { nodes, unions, edges, sources } = kin.geography;
  assert.deepEqual(kin.books[0].routes[0].stops.slice(0, 5), ["Laius", "Labdacus", "Polydore", "Cadmus", "Agenor"]);
  assert.equal(edges.find(e => e.from === "adrastus" && e.to === "bride").kind, "parent");
  assert.equal(unions.find(u => u.partners.includes("bride")).kind, "marriage");
  assert.equal(unions.find(u => u.partners.includes("bride")).partners[1], "polyneices");
  assert.equal(edges.find(e => e.from === "aegeus" && e.to === "theseus").kind, "parent");
  assert.equal(edges.find(e => e.to === "heir").kind, "bond");
  assert.ok(!unions.some(u => u.children?.includes("heir")));
  const older = nodes.find(n => n.id === "megareus");
  assert.equal(older.status, "inferred");
  assert.match(older.note, /Jebb/);
  assert.match(older.locator, /8782–8784/);
  assert.equal(sources[older.refs.at(-1)], "https://classics.mit.edu/Sophocles/antigone.html");
  assert.deepEqual(kin.books.map(b => b.routes.length), [3, 2, 2]);
  assert.deepEqual(new Set(kin.books.flatMap(b => b.routes.flatMap(r => r.stops))), new Set(nodes.map(n => n.name)));
});

test("The Theban Plays · every visit opens the right play, and the plates fit", () => {
  assert.deepEqual(board.books.map(b => b.title), ["Oedipus the King","Oedipus at Colonus","Antigone"]);
  for (const view of [board,kin,land]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    for (const book of view.books) assert.ok(book.limits);
  }
  const storr = "https://www.gutenberg.org/cache/epub/31/pg31.txt";
  const ranges = [[61,3012],[3051,6589],[6634,8851]];
  function checkLines(claim, [first,last], scene) {
    assert.match(claim.locator, /^Storr · lines \d+(?:–\d+)?(?:, \d+(?:–\d+)?)*$/);
    for (const n of claim.locator.match(/\d+/g)) assert.ok(+n >= first && +n <= last, claim.locator);
    assert.equal(claim.refs[0], 0);
    if (scene) {
      const covered = [...scene.split("file lines ")[1].matchAll(/(\d+)(?:–(\d+))?/g)];
      for (const [,start,end = start] of claim.locator.matchAll(/(\d+)(?:–(\d+))?/g))
        assert.ok(covered.some(([,a,b = a]) => +a <= +start && +end <= +b), claim.id);
    }
  }
  for (const claim of Object.values(marks)) {
    const index = board.books.findIndex(b => b.title === claim.books[0]);
    checkLines(claim, ranges[index], board.geography.sources[index + 1]);
    assert.deepEqual(claim.refs, [0,index + 1]);
    assert.ok(board.geography.sources[index + 1].includes(claim.books[0]));
  }
  for (const claim of [...kin.geography.nodes, ...kin.geography.vignettes]) checkLines(claim, [61,8851]);
  for (const view of [board,kin,land]) assert.equal(view.geography.sources[0], storr);
  for (const view of [kin,land]) for (const [i,book] of view.books.entries()) {
    assert.equal(book.sources[0], storr);
    assert.ok(book.sources.every(s => view.geography.sources.includes(s)));
    for (const route of book.routes) {
      assert.ok(route.note);
      assert.deepEqual(route.refs, [...new Set(route.visits.flatMap(v => v.refs))]);
      assert.ok(book.sources[route.refs[1]].includes(book.title));
      assert.deepEqual(route.visits.map(v => v.place), route.stops);
      for (const visit of route.visits) {
        checkLines(visit, ranges[i], book.sources[route.refs[1]]);
        assert.deepEqual(visit.refs, visit.id === "match/megareus" ? [0,2,3] : [0,route.refs[1]]);
        for (const { hash } of visit.links) {
          const [sheet, id] = hash.split("?item=");
          assert.equal(sheet, "#theban-plays");
          assert.deepEqual(marks[id].books, [book.title]);
        }
      }
    }
  }
});
