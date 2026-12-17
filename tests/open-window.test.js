const assert = require("node:assert/strict");
const { test } = require("node:test");
const diagram = require("../atlas/render/diagram");
const { loadReader, checkRoute } = require("./reader-route");
const [cut, accounts] = require("./companion")("open-window", "open-window", "open-window-testimony");
const { spec } = accounts.geography;

test("Framton takes the door and the coat bearer takes the window", () => {
  const [caller, bearer, cyclist] = cut.books[0].routes;
  assert.deepEqual(caller.stops, ["Receiving room", "Hall door", "Gravel drive", "Front gate"]);
  assert.deepEqual(bearer.stops, ["Lawn", "French window", "Receiving room"]);
  assert.deepEqual(cyclist.stops, ["Road", "Hedge"]);
  const reader = loadReader();
  const gate = reader.findVisit(cut, "caller/gate");
  const link = gate.route.visits[gate.index].links[0];
  checkRoute(reader, accounts, link.hash, "cemetery");
  for (const route of cut.books[0].routes) for (const visit of route.visits) {
    assert.match(visit.locator, /^ll\. 13\d\d–13\d\d$/);
    assert.deepEqual(visit.refs, [0]);
    for (const target of visit.links) checkRoute(reader, accounts, target.hash);
  }
});

test("The brown spaniel changes roles after the first listener leaves", () => {
  const { bog, look, flight, cemetery } = Object.fromEntries(spec.actions.map(a => [a.id, a]));
  assert.equal(bog.recipient, "Framton");
  assert.equal(cemetery.recipient, "Household");
  assert.ok(bog.order < look.order && look.order < flight.order && flight.order < cemetery.order);
  for (const story of [bog, cemetery]) {
    assert.equal(story.actor, "Vera");
    assert.equal(story.evidence, "disputed");
    assert.match(story.claim, /spaniel/);
  }
  assert.equal(look.evidence, "primary");
  assert.match(look.claim, /brown spaniel/);
  const byId = Object.fromEntries(spec.attributions.map(a => [a.id, a]));
  assert.match(byId.coat.note, /arm.*shoulders/);
  assert.equal(byId.refrain.status, "inferred");
  assert.equal(byId.answer.status, "unknown");
});

// Check the drawing as well as the URL. A dimmed action is still selectable.
function shown(view) {
  const geo = accounts.geography;
  const geometry = diagram.prepare(geo, view);
  const scene = diagram.buildScene({}, geo, geometry, accounts, { dynamicView: view });
  return spec.actions.filter(({ id }) => {
    const hit = geometry.hitById.get(id);
    const card = scene.cmds.find(c => c.op === "rect" && c.x === hit.x && c.y === hit.y);
    assert.ok(card, id);
    return (card.opacity ?? 1) === 1;
  }).map(a => a.id);
}
test("Vera’s audience and the standing of her claims can be examined separately", () => {
  assert.deepEqual(shown({ lens: "household" }), ["cemetery"]);
  assert.ok(!shown({ lens: "framton" }).includes("cemetery"));
  assert.ok(shown({ lens: "framton" }).includes("bog"));
  assert.deepEqual(shown({ mode: "disputed-highlight" }), ["bog", "cemetery"]);
  assert.ok(shown({ mode: "firsthand-only" }).includes("look"));
  const last = spec.actions.length - 1;
  checkRoute(loadReader(), accounts, "#open-window-testimony?item=cemetery&mode=disputed-highlight&lens=household&step=" + last, "cemetery");
});
