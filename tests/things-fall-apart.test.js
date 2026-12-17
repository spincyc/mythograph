const { test } = require("node:test");
const assert = require("node:assert/strict");
const { checkRoute, loadReader } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [board, kin, land] = require("./companion")(
  "things-fall-apart", "things-fall-apart", "things-fall-apart-kin", "things-fall-apart-land"
);

const mark = id => board.geography.spec.find(m => m.id === id);

test("Achebe’s 25 chapters stay beside both of the Commissioner’s estimates", () => {
  assert.equal(board.books[0].title, "Things Fall Apart");
  for (let i = 1; i <= 25; i++) {
    const ch = mark("ch-" + i);
    assert.equal(ch.locator, "Part " + (i <= 13 ? "I" : i <= 19 ? "II" : "III") + ", chapter " + i);
    assert.ok(ch.refs.length && ch.note);
    if (i > 1) assert.ok(ch.box[1] > mark("ch-" + (i-1)).box[1]);
  }
  const bout = mark("ch-6");
  assert.match(bout.note, /Obierika’s son Maduka/);
  const maduka = kin.geography.nodes.find(n => n.id === "maduka");
  const sources = bout.refs.map(i => board.geography.sources[i]);
  assert.deepEqual(maduka.refs.map(i => kin.geography.sources[i]), sources);
  assert.ok(sources.some(url => url.includes("penguinrandomhouse.com")));
  assert.ok(sources.some(url => url.includes("asq.africa.ufl.edu")));
  assert.match(mark("chapter").note, /plans to write/);
  assert.equal(mark("chapter").locator, mark("paragraph").locator);
  assert.match(mark("rebuke").note, /blames the Commissioner/);
  assert.ok(mark("paragraph").refs.some(ref => board.geography.sources[ref].includes("#page=186")));
  checkRoute(loadReader(), board, "#things-fall-apart?item=paragraph", "paragraph");
});

test("Obierika tells two listeners about Abame and then becomes a listener himself", () => {
  const reader = loadReader();
  const { routes } = land.books[0];
  assert.equal(land.geography.allEstimated, true);
  assert.ok(!routes.some(r => r.stops.includes("Abame")));
  assert.deepEqual(board.geography.spec.filter(m => m.mark === "link" && m.line === "dotted").map(m => [m.from, m.to]),
    [["abame","uchendu"], ["abame","okonkwo"], ["mother","sighting"]]);
  assert.match(mark("abame-uchendu").note, /could not understand/);
  assert.match(mark("okonkwo").note, /armed/);
  const first = reader.findVisit(land, "first/abame");
  assert.deepEqual(first.route.stops, ["Umuofia", "Mbanta", "Uchendu’s obi"]);
  assert.match(first.route.visits[1].locator, /second year of exile/);
  const { worldId, params } = reader.parseHashRoute("#things-fall-apart-land?visit=second%2Fmother");
  assert.equal(worldId, land.id);
  const { route, index } = reader.findVisit(land, params.visit);
  assert.equal(route.visits[index].place, "Mbanta");
  assert.match(route.visits[index].locator, /nearly two years later/);
  checkRoute(reader, board, route.visits[index].links[0].hash, "mother");
  for (const r of routes) for (const v of r.visits) {
    assert.ok(v.locator && v.refs.length && v.note);
    for (const link of v.links) assert.ok(mark(reader.parseHashRoute(link.hash).params.item)?.refs.length, link.hash);
  }
});

test("The empty pots attest to exclusion, the men repeat opposing claims", () => {
  const { routes } = land.books[0];
  assert.deepEqual(routes.find(r => r.visits[0].id === "water/whips").stops, ["Mbanta stream", "Forest church"]);
  assert.equal(routes.find(r => r.visits[0].id === "spirits/enoch").stops[1], "Umuofia church");
  assert.match(mark("water").note, /empty pots/);
  assert.equal(mark("charge").title, "One man");
  assert.equal(mark("denial").title, "Another man");
  assert.match(mark("denial").note, /denied the charge/);
  assert.match(mark("ch-18").note, /Neither offers eyewitness/);
});

test("One Nwoye, three marriages, distinct ties of care and descent", () => {
  const { nodes, edges, unions } = kin.geography;
  assert.equal(nodes.filter(n => n.name === "Isaac" || n.name === "Nwoye").length, 1);
  assert.ok(nodes.find(n => n.id === "nwoye").aliases.includes("Isaac"));
  assert.equal(unions.filter(u => u.partners.includes("okonkwo")).length, 3);
  assert.deepEqual(unions.find(u => u.partners.includes("mother")).children, ["nwoye"]);
  assert.ok(!unions.some(u => u.children?.includes("ikemefuna")));
  assert.ok(edges.some(e => e.kind === "foster" && e.from === "mother" && e.to === "ikemefuna"));
  checkRoute(loadReader(), kin, "#things-fall-apart-kin?node=nwoye", "nwoye");
  for (const world of [board, kin, land]) assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
});
