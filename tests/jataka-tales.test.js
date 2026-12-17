const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [board, pond] = require("./companion")("jataka-tales", "jataka-tales", "jataka-tales-pond");
const marks = new Map(board.geography.spec.filter(m => m.id).map(m => [m.id, m]));
const arcs = [...marks.values()].filter(m => m.mark === "link");
const tales = [1, 2, 3, 20];

function checkPassage(item, sources) {
  assert.match(item.locator, /^No\. (1|2|3|20) · L\d+–\d+(, \d+–\d+)*$/);
  const n = Number(item.locator.split(" ")[1]);
  assert.deepEqual(item.refs, [0, tales.indexOf(n) + 1], item.id);
  assert.equal(sources[0], "https://www.gutenberg.org/cache/epub/51880/pg51880.txt");
  assert.equal(sources[item.refs[1]], "https://ancient-buddhist-texts.net/English-Texts/Jataka/" +
    String(n).padStart(3, "0") + ".htm");
  return n;
}

test("Only the monk in No. 2 receives an earlier role", () => {
  const links = to => arcs.filter(m => m.to === to).map(m => [m.line, m.from, m.locator]);
  assert.deepEqual(links("monk"), [["solid", "page", "No. 2 · L8058–8062"]]);
  assert.deepEqual(links("listener"), [["dotted", "loser", "No. 3 · L8081–8089, 8194–8197"]]);
  assert.deepEqual(links("rival"), [["solid", "loser", "No. 3 · L8204–8206"]]);
  assert.equal(marks.get("rival").title, "Devadatta");
  const reader = loadReader();
  for (const id of ["page-return", "warning", "loser-return"]) {
    checkRoute(reader, board, "#jataka-tales?item=" + id, id);
  }
});

test("Four companies join the eight individual identifications", () => {
  const identities = arcs.filter(m => m.line === "solid");
  assert.equal(identities.length, 12);
  const targets = ["first", "second", "men", "troop"].map(id => {
    const edge = identities.find(m => m.from === id);
    return marks.get(edge.to).title;
  });
  assert.deepEqual(targets, ["Devadatta’s followers", "Buddha’s attendants", "Buddha’s attendants", "Buddha’s retinue"]);
  const g = board.geography;
  const geometry = diagram.prepare(g, {});
  diagram.buildScene({}, g, geometry, board, { dynamicView: {} });
  for (const [id, m] of marks) {
    assert.ok(geometry.hitById.has(id), id);
    checkPassage(m, g.sources);
  }
});

test("The carts circle back to camp and the monkeys never enter the pond", () => {
  assert.deepEqual(arcs.filter(m => m.line === "dashed").map(m => [m.from, m.to]),
    [["camp", "road"], ["road", "camp"]]);
  const [troop] = pond.books[0].routes;
  assert.deepEqual(troop.stops, ["Forest", "Dry bank", "Forest"]);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#jataka-tales-pond?visit=troop/drink");
  const visit = reader.findVisit(pond, params.visit);
  assert.equal(visit.route, troop);
  assert.equal(visit.index, 1);
  assert.match(troop.visits[1].locator, /10536–10540/);
  for (const v of troop.visits) {
    const [target] = v.links;
    checkRoute(reader, board, target.hash, reader.parseHashRoute(target.hash).params.item);
  }
});

test("Every visit opens a claim in its own tale and the insets share no roads", () => {
  const reader = loadReader();
  const [book] = pond.books;
  assert.deepEqual(book.sources, pond.geography.sources);
  assert.deepEqual(book.sources, board.geography.sources);
  const byStop = new Map();
  for (const route of book.routes) {
    for (const [index, v] of route.visits.entries()) {
      assert.equal(reader.findVisit(pond, v.id).index, index);
      const tale = checkPassage(v, book.sources);
      assert.deepEqual(route.refs, v.refs);
      if (byStop.has(v.place)) assert.equal(byStop.get(v.place), tale, v.place);
      byStop.set(v.place, tale);
      const [target] = v.links;
      const { item } = reader.parseHashRoute(target.hash).params;
      checkRoute(reader, board, target.hash, item);
      assert.equal(checkPassage(marks.get(item), board.geography.sources), tale, v.id);
    }
  }
  assert.deepEqual([...new Set(byStop.values())].sort((a, b) => a - b), tales);
  for (const {from, to} of pond.passages) assert.equal(byStop.get(from), byStop.get(to), from);
});

test("The first train ends at the carts, the two descents reach one rock, only the buyer boards", () => {
  const routes = Object.fromEntries(pond.books[0].routes.map(r => [r.visits[0].id.split("/")[0], r]));
  assert.equal(routes.first.stops.at(-1), "Abandoned carts");
  assert.deepEqual(routes.second.stops.slice(-3), ["Abandoned carts", "Mart", "Benares"]);
  assert.deepEqual(routes.pilot.stops.slice(0, 3), ["Yesterday’s camp", "Night road", "Yesterday’s camp"]);
  assert.deepEqual(routes.well.visits.filter(v => v.place === "Rock").map(v => v.id), ["well/listen", "well/blow"]);
  assert.equal(routes.rival.stops.at(-1), "Riverbank");
  assert.deepEqual(routes.fair.stops.slice(-2), ["Riverbank", "Departing boat"]);
  assert.equal(routes.king.stops.at(-1), "Forest");
  assert.match(routes.king.visits.at(-1).note, /sorrow.*rage/);
});
