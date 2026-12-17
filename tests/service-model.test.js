const assert = require("node:assert/strict");
const { describe, test } = require("node:test");
const companion = require("./companion");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");

function hits(world, focusId) {
  const view = { focusId };
  const g = world.geography;
  const layout = diagram.prepare(g, view);
  diagram.buildScene({}, g, layout, world, { dynamicView: view });
  return layout.hitById;
}

function checkMarks(world, target) {
  checkRoute(loadReader(), world, "#" + world.id + "?item=" + target, target);
  const visible = hits(world);
  const marks = {};
  for (const m of world.geography.spec.filter(m => m.id)) {
    const scene = m.onFocus ? hits(world, m.onFocus) : visible;
    const mark = scene.get(m.id);
    assert.ok(mark?.note && mark.locator, m.id);
    assert.deepEqual(mark.refs, [0]);
    assert.deepEqual(m.books, [world.books[0].title]);
    if (m.onFocus) assert.equal(visible.has(m.id), false, m.id);
    marks[m.id] = m;
  }
  return marks;
}

describe("Service Model", () => {
  const [ledger, cycle] = companion("service-model", "service-model", "service-model-schedule");

  test("two checks of one day and two different standing orders", () => {
    const m = checkMarks(ledger, "fresh");
    assert.deepEqual(Object.values(m).filter(x => x.to === "today").map(x => x.from), ["evening", "morning"]);
    assert.equal(m.today.title, "No journeys");
    assert.equal(m.repeat.title, "Two years ago");
    assert.deepEqual([m["check-order"].from, m["check-order"].onFocus], ["repeat", "morning"]);
    assert.deepEqual([m["suit-order"].from, m["suit-order"].onFocus], ["clothes", "fresh"]);
    assert.equal(m.home.title, "2,230 days at home");
    assert.equal(m.clothes.title, "2,235 days ago");
    assert.match(m.clothes.note, /unexplained/);
    assert.deepEqual([m.twin.from, m.twin.to, m.next.from, m.next.to], ["return", "fresh", "fresh", "tablet"]);
  });

  test("the cycle deletes the daily record and leaves the order in force", () => {
    const m = checkMarks(cycle, "cancel");
    const links = Object.values(m).filter(x => x.mark === "link");
    const steps = ["file", "erase", "empty", "fault", "barred", "orders", "file"];
    for (const [i, to] of steps.slice(1).entries()) assert.ok(links.some(x => x.from === steps[i] && x.to === to));
    assert.ok(!links.some(x => [x.from, x.to].includes("cancel")));
    assert.match(m.erase.note, /after filing/);
    assert.match(m.delivery.note, /undelivered/);
  });
});

describe("Human Resources", () => {
  const [register] = companion("service-model", "service-model-register");

  test("one dismissal round and the room count stay separate from Selma’s answer", () => {
    const m = checkMarks(register, "everyone");
    assert.equal(m.done.path.split("Z").length - 1, 9);
    assert.equal(m.pending.path.split("Z").length - 1, 11);
    assert.match(m.chair.note, /thirty chairs/);
    assert.match(m.delegates.note, /virtually/);
    assert.deepEqual([m.notice.from, m.notice.to], ["interviewer", "pearson"]);
    assert.deepEqual([m.wider.from, m.wider.to, m.yes.to], ["home", "leave", "everyone"]);
    assert.deepEqual([m.result.onFocus, m.result.to, m.result.label], ["everyone", "stock", "One human"]);
    assert.match(m.everyone.note, /Tim Stock.*23.*18 months/);
    assert.match(m.witness.note, /Selma says.*watch.*remains open/);
  });
});
