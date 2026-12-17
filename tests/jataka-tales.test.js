const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [board, pond] = require("./companion")("jataka-tales", "jataka-tales", "jataka-tales-pond");
const marks = new Map(board.geography.spec.filter(m => m.id).map(m => [m.id, m]));
const arcs = [...marks.values()].filter(m => m.mark === "link");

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
    assert.deepEqual(m.refs, [0]);
    assert.match(m.locator, /^No\. (1|2|3|20) · L\d+–\d+/);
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
