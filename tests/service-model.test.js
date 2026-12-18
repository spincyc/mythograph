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

// Keep every hit tied to the specific episode that supports it. The chapter
// and story locators follow the publisher links in each sheet’s source list.
function checkMarks(world, target, episodes) {
  assert.equal(episodes.length, world.geography.sources.length);
  assert.deepEqual(world.books[0].sources, world.geography.sources);
  const expected = new Map(episodes.flatMap((ids, ref) => ids.split(" ").map(id => [id, ref])));
  checkRoute(loadReader(), world, "#" + world.id + "?item=" + target, target);
  const visible = hits(world);
  const marks = {};
  for (const m of world.geography.spec.filter(m => m.id)) {
    const scene = m.onFocus ? hits(world, m.onFocus) : visible;
    const mark = scene.get(m.id);
    assert.ok(mark?.note && mark.locator, m.id);
    assert.ok(expected.has(m.id), m.id);
    assert.deepEqual(mark.refs, [expected.get(m.id)], m.id);
    expected.delete(m.id);
    assert.deepEqual(m.books, [world.books[0].title]);
    if (m.onFocus) assert.equal(visible.has(m.id), false, m.id);
    marks[m.id] = m;
  }
  assert.equal(expected.size, 0, [...expected.keys()].join(", "));
  return marks;
}

describe("Service Model", () => {
  const [ledger, cycle] = companion("service-model", "service-model", "service-model-schedule");

  test("two checks of one day and two different standing orders", () => {
    const m = checkMarks(ledger, "fresh", [
      "today home evening evening-result morning morning-result repeat check-order",
      "clothes return fresh suit-order twin", "tablet next laundry", "leather razor garage trace",
      "hearse restart", "farm service", "shirt air-tea",
    ]);
    assert.deepEqual(Object.values(m).filter(x => x.to === "today").map(x => x.from), ["evening", "morning"]);
    assert.equal(m.today.title, "No journeys");
    assert.equal(m.repeat.title, "Two years ago");
    assert.deepEqual([m["check-order"].from, m["check-order"].onFocus], ["repeat", "morning"]);
    assert.deepEqual([m["suit-order"].from, m["suit-order"].onFocus], ["clothes", "fresh"]);
    assert.equal(m.home.title, "2,230 days at home");
    assert.equal(m.clothes.title, "2,235 days ago");
    assert.match(m.clothes.note, /unexplained/);
    assert.match(m.hearse.note, /2,231/);
    assert.match(m.farm.note, /no travel plans/);
    assert.equal(m["air-tea"].to, "shirt");
    assert.match(m.shirt.locator, /Epilogue/);
    assert.deepEqual([m.twin.from, m.twin.to, m.next.from, m.next.to], ["return", "fresh", "fresh", "tablet"]);
  });

  test("the cycle deletes the daily record and leaves the order in force", () => {
    const m = checkMarks(cycle, "cancel", [
      "empty fault barred turn-3 turn-4", "file erase orders turn-1 turn-2 turn-5 turn-6 record cancel",
      "send mail request delivery", "override", "disconnect voice refuse advice", "aerials range",
    ]);
    const links = Object.values(m).filter(x => x.mark === "link");
    const steps = ["file", "erase", "empty", "fault", "barred", "orders", "file"];
    for (const [i, to] of steps.slice(1).entries()) assert.ok(links.some(x => x.from === steps[i] && x.to === to));
    assert.ok(!links.some(x => [x.from, x.to].includes("cancel")));
    assert.match(m.erase.note, /after filing/);
    assert.match(m.delivery.note, /undelivered/);
    assert.deepEqual([m.refuse, m.advice, m.range].map(({ from, to }) => [from, to]),
      [["override", "disconnect"], ["disconnect", "voice"], ["voice", "aerials"]]);
    assert.match(m.disconnect.locator, /Chapter 31/);
    assert.match(m.aerials.note, /still speak/);
  });
});

describe("Human Resources", () => {
  const [register] = companion("service-model", "service-model-register");

  test("one dismissal round and the room count stay separate from Selma’s answer", () => {
    const m = checkMarks(register, "everyone", [
      "pearson interviewer notice", "done pending", "training counselling alert", "chair attendance delegates",
      "office", "stock home leave everyone wider yes result", "eye witness",
    ]);
    assert.equal(m.done.path.split("Z").length - 1, 9);
    assert.equal(m.pending.path.split("Z").length - 1, 11);
    assert.deepEqual([m.alert.from, m.alert.to], ["training", "counselling"]);
    assert.match(m.chair.note, /thirty chairs/);
    assert.match(m.delegates.note, /virtually/);
    assert.deepEqual([m.notice.from, m.notice.to], ["interviewer", "pearson"]);
    assert.deepEqual([m.wider.from, m.wider.to, m.yes.to], ["home", "leave", "everyone"]);
    assert.deepEqual([m.result.onFocus, m.result.to, m.result.label], ["everyone", "stock", "One human"]);
    assert.match(m.everyone.note, /Tim Stock.*23.*18 months/);
    assert.match(m.witness.note, /Selma says.*watch.*remains open/);
  });
});
