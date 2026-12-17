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
    const span = /^ll\. (\d{4})–(\d{4})$/.exec(visit.locator);
    assert.ok(span, visit.id);
    const [, from, to] = span.map(Number);
    assert.ok(from >= 1259 && from <= to && to <= 1395, visit.id);
    if ([caller, bearer, cyclist].includes(route)) assert.ok(from >= 1360, visit.id);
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
  const last = spec.bookmarkStepIds.indexOf("cemetery");
  assert.equal(last, 10);
  checkRoute(loadReader(), accounts, "#open-window-testimony?item=cemetery&mode=disputed-highlight&lens=household&step=" + last, "cemetery");
});

test("Vera’s two stories have no continuous route to or from the house", () => {
  const told = new Set(["Departure", "Coat over arm", "Moor", "Bog", "Pack", "Ganges graveyard"]);
  const cuts = cut.passages.filter(({ from, to }) => told.has(from) !== told.has(to));
  assert.deepEqual(cuts.map(p => [p.from, p.to]), [
    ["Open at the visit", "Departure"], ["Coat over arm", "Open at the visit"],
    ["Vera speaks", "Pack"], ["Ganges graveyard", "Vera speaks"],
  ]);
  assert.ok(cuts.every(p => p.break && !p.via));
  const visits = cut.books[0].routes.flatMap(r => r.visits);
  assert.equal(visits.find(v => v.id === "visit/wait").locator, "ll. 1259–1266");
  assert.equal(visits.find(v => v.id === "reply/last").locator, "ll. 1393–1395");
});

test("The expanded visit keeps old step addresses and cites its print pages", () => {
  const reader = loadReader();
  const { dynamic, sources } = accounts.geography;
  const old = ["sister", "date", "bog", "heard", "mud", "anniversary", "look", "flight", "question", "ghost", "cemetery"];
  assert.deepEqual(spec.bookmarkStepIds.slice(0, old.length), old);
  assert.deepEqual(spec.bookmarkStepIds.toSorted(), spec.actions.map(a => a.id).toSorted());
  for (const [step, id] of spec.bookmarkStepIds.entries()) {
    checkRoute(reader, accounts, "#open-window-testimony?step=" + step);
    assert.equal(dynamic.scrubber.stops[reader.dynamicView.step].id, id);
  }
  for (const { id } of dynamic.presets) checkRoute(reader, accounts, "#open-window-testimony?preset=" + id, id);
  const drawing = diagram.prepare(accounts.geography, {});
  diagram.buildScene({}, accounts.geography, drawing, accounts, { dynamicView: {} });
  for (const layer of [spec.propositions, spec.carriers, spec.witnesses, spec.actions, spec.attributions]) {
    for (const item of layer) {
      assert.ok(drawing.hitById.has(item.id), item.id);
      assert.ok(item.locator && item.refs[0] === 0 && item.refs.length >= 2 && item.refs.every(i => sources[i]), item.id);
    }
  }
  const comparison = spec.attributions.find(a => a.id === "coat");
  assert.deepEqual(comparison.refs.slice(1).map(i => sources[i].match(/p\. (\d+)/)[1]), ["52", "54"]);
});
